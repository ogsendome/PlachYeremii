import { all } from "@/lib/db";
import { apiUser } from "@/lib/session";
import { ok, route } from "@/lib/api";

export const dynamic = "force-dynamic";

export const GET = route(async () => {
  const user = await apiUser("student");
  const chats = all("SELECT id, title, mode, assignment_id, updated_at FROM chats WHERE student_id = ? AND assignment_id IS NULL ORDER BY updated_at DESC LIMIT 30", user.id);
  return ok({ chats });
});
