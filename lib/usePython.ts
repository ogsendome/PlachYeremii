"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export type TestResult = { name: string; passed: boolean; error?: string | null };
export type RunOutput = { results: TestResult[]; error: string | null; stdout: string; timedOut?: boolean };

/** Pyodide in a Web Worker. A run that takes too long (e.g. an infinite while loop) kills and restarts the worker. */
export function usePython(timeoutMs = 6000) {
  const worker = useRef<Worker | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "running" | "error">("loading");
  const pending = useRef<{ id: number; resolve: (r: RunOutput) => void; timer: ReturnType<typeof setTimeout> } | null>(null);
  const seq = useRef(0);

  const boot = useCallback(() => {
    worker.current?.terminate();
    setStatus("loading");
    const w = new Worker("/pyodide-worker.js");
    w.onmessage = (e) => {
      const d = e.data;
      if (d.type === "ready") setStatus((s) => (s === "running" ? s : "ready"));
      const p = pending.current;
      if (d.type === "result" && p && p.id === d.id) {
        clearTimeout(p.timer);
        p.resolve({ results: d.results ?? [], error: d.error ?? null, stdout: d.stdout ?? "" });
        pending.current = null;
        setStatus("ready");
      }
    };
    w.onerror = () => setStatus("error");
    worker.current = w;
  }, []);

  useEffect(() => {
    boot();
    return () => worker.current?.terminate();
  }, [boot]);

  const run = useCallback(
    (code: string, tests: { name: string; code: string }[]) =>
      new Promise<RunOutput>((resolve) => {
        if (!worker.current) return resolve({ results: [], error: "Python is not available", stdout: "" });
        const id = ++seq.current;
        setStatus("running");
        const timer = setTimeout(() => {
          pending.current = null;
          resolve({
            results: tests.map((t) => ({ name: t.name, passed: false, error: "Timed out" })),
            error: "Your code ran for too long — is there a loop that never ends?",
            stdout: "",
            timedOut: true,
          });
          boot();
        }, timeoutMs + (status === "loading" ? 25000 : 0));
        pending.current = { id, resolve, timer };
        worker.current.postMessage({ id, code, tests });
      }),
    [boot, timeoutMs, status],
  );

  return { status, run };
}
