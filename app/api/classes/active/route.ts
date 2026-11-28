import { get } from "@/lib/db";
import { apiUser, setActiveClass } from "@/lib/session";
import { bad, ok, route } from "@/lib/api";

/** Switch which of the student's classes is active. */
export const POST = route(async (req: Request) => {
  const user = await apiUser("student");
  const { classId } = await req.json();
  if (!get("SELECT 1 FROM enrollments WHERE class_id = ? AND student_id = ?", classId, user.id)) return bad("You're not in that class", 404);
  setActiveClass(user.id, classId);
  return ok({ ok: true });
});
