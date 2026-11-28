import { chatJSON } from "@/lib/ai";
import { all, get } from "@/lib/db";
import { apiUser } from "@/lib/session";
import { classStudents } from "@/lib/queries";
import { interventionPrompt } from "@/lib/prompts";
import { bad, ok, route } from "@/lib/api";

export const runtime = "nodejs";
export const maxDuration = 120;

export const POST = route(async (req: Request) => {
  const user = await apiUser("teacher");
  const { tag, classId } = await req.json();
  if (!get("SELECT 1 FROM classes WHERE id = ? AND teacher_id = ?", classId, user.id)) return bad("Class not found", 404);
  const m = get<{ tag: string; label: string; description: string; skill_id: string }>("SELECT * FROM misconceptions WHERE tag = ?", tag);
  if (!m) return bad("Unknown misconception");
  const ids = classStudents(classId).map((s) => s.id);
  const ph = ids.map(() => "?").join(",");
  const students = all<{ name: string }>(
    `SELECT DISTINCT u.name FROM attempts a JOIN users u ON u.id = a.student_id WHERE a.misconception = ? AND a.student_id IN (${ph})`,
    tag, ...ids,
  ).map((r) => r.name);
  const examples = all<{ answer: string }>(`SELECT answer FROM attempts WHERE misconception = ? AND answer IS NOT NULL AND student_id IN (${ph}) ORDER BY created_at DESC LIMIT 3`, tag, ...ids)
    .map((r) => r.answer.slice(0, 600))
    .join("\n---\n");
  const skill = get<{ name: string }>("SELECT name FROM skills WHERE id = ?", m.skill_id);
  const p = interventionPrompt({ misconception: m.label, description: m.description, skill: skill?.name ?? m.skill_id, students, examples: examples || "(no code samples stored)" });
  const res = await chatJSON({ messages: [{ role: "system", content: p.system }, { role: "user", content: p.user }], maxTokens: 4000 });
  return ok({ ...res, tag: m.tag, label: m.label, skillId: m.skill_id, students });
});
