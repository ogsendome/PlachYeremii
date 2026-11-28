import { cookies } from "next/headers";
import { get } from "@/lib/db";
import { DEMO_STUDENT_ID, DEMO_TEACHER_ID } from "@/lib/constants";
import { bad, ok, route } from "@/lib/api";

export const POST = route(async (req: Request) => {
  const { role } = await req.json();
  if (role !== "student" && role !== "teacher") return bad("Unknown role");
  const id = role === "teacher" ? DEMO_TEACHER_ID : DEMO_STUDENT_ID;
  const user = get("SELECT id FROM users WHERE id = ?", id);
  if (!user) return bad("Demo user missing", 500);
  (await cookies()).set("mentora_uid", id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return ok({ redirect: role === "teacher" ? "/teacher" : "/student" });
});
