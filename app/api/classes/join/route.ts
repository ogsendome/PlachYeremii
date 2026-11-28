import { get, run } from "@/lib/db";
import { apiUser, setActiveClass } from "@/lib/session";
import { bad, ok, route } from "@/lib/api";

export const POST = route(async (req: Request) => {
  const user = await apiUser("student");
  const { code } = await req.json();
  const c = get<{ id: string; name: string }>("SELECT id, name FROM classes WHERE join_code = ?", String(code ?? "").trim().toUpperCase().replace(/[^A-Z0-9]/g, ""));
  if (!c) return bad("No class found with that code. Check with your teacher.");
  const already = !!get("SELECT 1 FROM enrollments WHERE class_id = ? AND student_id = ?", c.id, user.id);
  if (!already) run("INSERT INTO enrollments VALUES (?,?,?)", c.id, user.id, Date.now());
  setActiveClass(user.id, c.id); // switch to the class you just joined
  return ok({ name: c.name, already });
});
