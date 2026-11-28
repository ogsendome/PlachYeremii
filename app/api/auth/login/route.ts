import { cookies } from "next/headers";
import { get } from "@/lib/db";
import { BLANK_STUDENT_ID, BLANK_TEACHER_ID, DEMO_STUDENT_ID, DEMO_TEACHER_ID } from "@/lib/constants";
import { bad, ok, route } from "@/lib/api";

/** Demo login: a role button picks a seeded account; `blank: true` picks a completely empty one. */
export const POST = route(async (req: Request) => {
  const { role, blank } = await req.json();
  if (role !== "student" && role !== "teacher") return bad("Unknown role");
  const id = role === "teacher" ? (blank ? BLANK_TEACHER_ID : DEMO_TEACHER_ID) : blank ? BLANK_STUDENT_ID : DEMO_STUDENT_ID;
  const user = get("SELECT id FROM users WHERE id = ?", id);
  if (!user) return bad("Demo user missing", 500);
  const c = await cookies();
  c.set("mentora_uid", id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  c.delete("mentora_class"); // don't carry a class selection over from another teacher account
  return ok({ redirect: role === "teacher" ? "/teacher" : "/student" });
});
