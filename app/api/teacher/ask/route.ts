import { chatStream, type Msg } from "@/lib/ai";
import { get } from "@/lib/db";
import { apiUser } from "@/lib/session";
import { classDataForAI } from "@/lib/queries";
import { teacherAskSystem } from "@/lib/prompts";
import { bad, route } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 120;

export const POST = route(async (req: Request) => {
  const user = await apiUser("teacher");
  const { question, history, classId } = await req.json();
  if (!get("SELECT 1 FROM classes WHERE id = ? AND teacher_id = ?", classId, user.id)) return bad("Class not found", 404);
  const q = String(question ?? "").trim();
  if (!q) return bad("Ask a question");
  const msgs: Msg[] = [
    { role: "system", content: teacherAskSystem(classDataForAI(classId)) },
    ...((Array.isArray(history) ? history : []) as Msg[]).slice(-10).map((m) => ({ role: m.role === "assistant" ? ("assistant" as const) : ("user" as const), content: String(m.content).slice(0, 6000) })),
    { role: "user", content: q },
  ];
  const stream = await chatStream({ messages: msgs, temperature: 0.5, maxTokens: 2000 });
  return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-cache" } });
});
