import { chatJSON } from "@/lib/ai";
import { run } from "@/lib/db";
import { apiUser, studentClassId } from "@/lib/session";
import { dueCount, studentSkillStates } from "@/lib/queries";
import { roadmapPrompt } from "@/lib/prompts";
import { bad, ok, route } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

export const POST = route(async (req: Request) => {
  const user = await apiUser("student");
  const { goal, targetDate, minutesPerDay } = await req.json();
  const classId = studentClassId(user.id);
  if (!classId) return bad("Join a class first");
  const today = new Date().toISOString().slice(0, 10);
  if (!targetDate || targetDate <= today) return bad("Pick a date in the future");
  const days = Math.round((new Date(targetDate).getTime() - new Date(today).getTime()) / 86_400_000);
  if (days > 45) return bad("Pick a date within the next 45 days");
  const skills = studentSkillStates(user.id, classId);
  const p = roadmapPrompt({
    goal: String(goal || "Unit test"),
    targetDate,
    today,
    minutesPerDay: Math.max(10, Math.min(180, Number(minutesPerDay) || 30)),
    due: dueCount(user.id),
    skills: skills.map((s) => ({ name: s.name, mastery: Math.round(s.p * 100), locked: s.status === "locked", prereqs: s.prereqs.map((id) => skills.find((x) => x.id === id)?.name ?? id) })),
  });
  const plan = await chatJSON({ messages: [{ role: "system", content: p.system }, { role: "user", content: p.user }], maxTokens: 6000, thinking: false });
  run(
    "INSERT INTO roadmaps VALUES (?,?,?,?,?) ON CONFLICT(student_id) DO UPDATE SET goal = excluded.goal, target_date = excluded.target_date, plan_json = excluded.plan_json, updated_at = excluded.updated_at",
    user.id, String(goal || "Unit test"), targetDate, JSON.stringify(plan), Date.now(),
  );
  return ok({ plan });
});

export const DELETE = route(async () => {
  const user = await apiUser("student");
  run("DELETE FROM roadmaps WHERE student_id = ?", user.id);
  return ok({ ok: true });
});
