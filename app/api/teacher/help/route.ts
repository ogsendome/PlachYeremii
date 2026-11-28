import { get, run } from "@/lib/db";
import { apiUser } from "@/lib/session";
import { bad, ok, route } from "@/lib/api";

export const POST = route(async (req: Request) => {
  const user = await apiUser("teacher");
  const { id } = await req.json();
  const h = get("SELECT 1 FROM help_requests h JOIN enrollments e ON e.student_id = h.student_id JOIN classes c ON c.id = e.class_id WHERE h.id = ? AND c.teacher_id = ?", id, user.id);
  if (!h) return bad("Not found", 404);
  run("UPDATE help_requests SET status = 'resolved' WHERE id = ?", id);
  return ok({ ok: true });
});
