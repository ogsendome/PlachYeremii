import { chatJSON } from "@/lib/ai";
import { get } from "@/lib/db";
import { apiUser } from "@/lib/session";
import { classOverview } from "@/lib/queries";
import { clusterTicketsPrompt } from "@/lib/prompts";
import { bad, ok, route } from "@/lib/api";

export const runtime = "nodejs";

export const POST = route(async (req: Request) => {
  const user = await apiUser("teacher");
  const { classId } = await req.json();
  if (!get("SELECT 1 FROM classes WHERE id = ? AND teacher_id = ?", classId, user.id)) return bad("Class not found", 404);
  const t = classOverview(classId).tickets;
  if (!t.length) return bad("No exit tickets yet");
  const p = clusterTicketsPrompt(t.map((x) => `LEARNED: ${x.learned} | CONFUSING: ${x.confusing}`).join("\n"));
  const res = await chatJSON({ messages: [{ role: "system", content: p.system }, { role: "user", content: p.user }], maxTokens: 1200 });
  return ok(res);
});
