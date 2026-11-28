// Demo auth: a cookie holding the chosen demo user id. SERVER ONLY.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { all, get } from "./db";

export type User = { id: string; role: "student" | "teacher"; name: string; color: string };

export async function currentUser(): Promise<User | null> {
  const c = await cookies();
  const id = c.get("mentora_uid")?.value;
  if (!id) return null;
  return (get<User>("SELECT id, role, name, color FROM users WHERE id = ?", id) as User) ?? null;
}

export async function requireUser(role?: "student" | "teacher"): Promise<User> {
  const u = await currentUser();
  if (!u) redirect("/");
  if (role && u.role !== role) redirect(u.role === "teacher" ? "/teacher" : "/student");
  return u;
}

/** For API routes: returns user or throws a Response. */
export async function apiUser(role?: "student" | "teacher"): Promise<User> {
  const u = await currentUser();
  if (!u || (role && u.role !== role)) throw new Response(JSON.stringify({ error: "Not signed in" }), { status: 401 });
  return u;
}

export function studentClassId(studentId: string): string | null {
  const row = get<{ class_id: string }>("SELECT class_id FROM enrollments WHERE student_id = ? ORDER BY joined_at LIMIT 1", studentId);
  return row?.class_id ?? null;
}

export function teacherClasses(teacherId: string) {
  return all<{ id: string; name: string; join_code: string; subject: string }>(
    "SELECT id, name, join_code, subject FROM classes WHERE teacher_id = ? ORDER BY created_at",
    teacherId,
  );
}
