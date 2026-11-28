/* Runs student Python code + tests in an isolated Web Worker (Pyodide). */
importScripts("https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js");

const ready = loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.4/full/" }).then((py) => {
  self.postMessage({ type: "ready" });
  return py;
});

const RUNNER = `
import json, sys, io, traceback, linecache, ast

__code = __student_code
__tests = json.loads(__tests_json)
__res = {"results": [], "error": None, "stdout": ""}
__buf = io.StringIO()
__old = sys.stdout
sys.stdout = __buf
linecache.cache["solution.py"] = (len(__code), None, __code.splitlines(True), "solution.py")
__ns = {"__name__": "__main__"}
try:
    exec(compile(__code, "solution.py", "exec"), __ns)
except Exception as e:
    tb = traceback.extract_tb(e.__traceback__)
    line = next((f.lineno for f in reversed(tb) if f.filename == "solution.py"), getattr(e, "lineno", None))
    __res["error"] = (type(e).__name__ + ": " + str(e)) + (f" (line {line})" if line else "")

def __describe(test_code, ns):
    try:
        tree = ast.parse(test_code)
        last = tree.body[-1]
        if isinstance(last, ast.Assert) and isinstance(last.test, ast.Compare) and len(last.test.ops) == 1 and isinstance(last.test.ops[0], ast.Eq):
            call = ast.get_source_segment(test_code, last.test.left)
            expected = ast.get_source_segment(test_code, last.test.comparators[0])
            env = dict(ns)
            if len(tree.body) > 1:
                exec(compile(ast.Module(body=tree.body[:-1], type_ignores=[]), "<test>", "exec"), env)
            got = eval(call, env)
            return f"{call}  →  expected {expected}, got {got!r}"
    except Exception:
        pass
    return "Assertion failed"

for t in __tests:
    if __res["error"]:
        __res["results"].append({"name": t["name"], "passed": False, "error": "Code did not run"})
        continue
    try:
        exec(t["code"], dict(__ns))
        __res["results"].append({"name": t["name"], "passed": True})
    except AssertionError:
        __res["results"].append({"name": t["name"], "passed": False, "error": __describe(t["code"], __ns)})
    except Exception as e:
        __res["results"].append({"name": t["name"], "passed": False, "error": type(e).__name__ + ": " + str(e)})

sys.stdout = __old
__res["stdout"] = __buf.getvalue()[:4000]
json.dumps(__res)
`;

self.onmessage = async (e) => {
  const { id, code, tests } = e.data;
  try {
    const py = await ready;
    py.globals.set("__student_code", code);
    py.globals.set("__tests_json", JSON.stringify(tests));
    const out = py.runPython(RUNNER);
    self.postMessage({ type: "result", id, ...JSON.parse(out) });
  } catch (err) {
    self.postMessage({ type: "result", id, error: String(err && err.message ? err.message : err), results: [], stdout: "" });
  }
};
