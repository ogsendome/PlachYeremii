import { get, run, uid } from "@/lib/db";
import { apiUser } from "@/lib/session";
import { bad, ok, route } from "@/lib/api";

/** Push generated questions (e.g. an intervention's exit ticket) to the class as an assigned quiz. */
export const POST = route(async (req: Request) => {
  const user = await apiUser("teacher");
  const { classId, title, skillId, questions } = await req.json();
  if (!get("SELECT 1 FROM classes WHERE id = ? AND teacher_id = ?", classId, user.id)) return bad("Class not found", 404);
  if (!Array.isArray(questions) || !questions.length) return bad("No questions to push");
  const now = Date.now();
  const setId = uid("set_");
  const ids: string[] = [];
  for (const q of questions) {
    if (!q?.prompt || !q?.answer) continue;
    const id = uid("it_");
    ids.push(id);
    const isMcq = Array.isArray(q.options) && q.options.length > 1;
    run(
      "INSERT INTO items VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
      id, classId, user.id, setId, skillId ?? null, isMcq ? "mcq" : "short", q.prompt, q.answer,
      isMcq ? JSON.stringify(q.options.map((o: any) => (typeof o === "string" ? { text: o } : { text: o.text, tag: o.tag ?? undefined }))) : null,
      q.explanation ?? null, 2, "apply", 1, "Teacher · intervention", now,
    );
  }
  run("INSERT INTO item_sets VALUES (?,?,?,?,?,?,?,?,?,?)", setId, classId, user.id, String(title || "Exit ticket"), "quiz", skillId ?? null, 1, "teacher", JSON.stringify({ itemIds: ids }), now);
  return ok({ setId, count: ids.length });
});
