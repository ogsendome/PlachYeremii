import { chatJSON } from "@/lib/ai";
import { get } from "@/lib/db";
import { apiUser } from "@/lib/session";
import { recallPrompt } from "@/lib/prompts";
import { ok, route } from "@/lib/api";

export const runtime = "nodejs";

export const POST = route(async (req: Request) => {
  const user = await apiUser("student");
  const { topic } = await req.json();
  let t = String(topic || "").trim();
  if (!t) {
    const last = get<{ skill_id: string; name: string }>(
      "SELECT a.skill_id, s.name FROM attempts a JOIN skills s ON s.id = a.skill_id WHERE a.student_id = ? ORDER BY a.created_at DESC LIMIT 1",
      user.id,
    );
    t = last?.name ?? "Python basics";
  }
  const skill = get<{ description: string }>("SELECT description FROM skills WHERE name = ?", t);
  const p = recallPrompt(t, skill?.description ?? "");
  const res = await chatJSON<{ question: string; answer: string }>({ messages: [{ role: "system", content: p.system }, { role: "user", content: p.user }], maxTokens: 300, temperature: 0.8 });
  return ok({ topic: t, ...res });
});
