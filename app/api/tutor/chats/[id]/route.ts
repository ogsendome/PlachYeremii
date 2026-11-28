import { get, run } from "@/lib/db";
import { apiUser } from "@/lib/session";
import { chatMessages } from "@/lib/tutor";
import { bad, ok, route } from "@/lib/api";

export const dynamic = "force-dynamic";

export const GET = route(async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const user = await apiUser("student");
  const { id } = await ctx.params;
  const c = get("SELECT id, title, mode FROM chats WHERE id = ? AND student_id = ?", id, user.id);
  if (!c) return bad("Chat not found", 404);
  return ok({ chat: c, messages: chatMessages(id) });
});

export const DELETE = route(async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const user = await apiUser("student");
  const { id } = await ctx.params;
  run("DELETE FROM messages WHERE chat_id IN (SELECT id FROM chats WHERE id = ? AND student_id = ?)", id, user.id);
  run("DELETE FROM chats WHERE id = ? AND student_id = ?", id, user.id);
  return ok({ ok: true });
});
