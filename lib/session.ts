// Demo auth: a cookie holding the chosen demo user id. SERVER ONLY.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { all, get, run } from "./db";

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

/** All classes a student is enrolled in (oldest first). */
export function studentClasses(studentId: string) {
  return all<{ id: string; name: string; join_code: string; subject: string }>(
    "SELECT c.id, c.name, c.join_code, c.subject FROM enrollments e JOIN classes c ON c.id = e.class_id WHERE e.student_id = ? ORDER BY e.joined_at",
    studentId,
  );
}

/** The class the student is currently working in: their chosen one if still enrolled, else the first. */
export function studentClassId(studentId: string): string | null {
  const pref = get<{ value: string }>("SELECT value FROM user_prefs WHERE user_id = ? AND key = 'active_class'", studentId)?.value;
  if (pref && get("SELECT 1 FROM enrollments WHERE student_id = ? AND class_id = ?", studentId, pref)) return pref;
  const row = get<{ class_id: string }>("SELECT class_id FROM enrollments WHERE student_id = ? ORDER BY joined_at LIMIT 1", studentId);
  return row?.class_id ?? null;
}

export function setActiveClass(userId: string, classId: string) {
  run(
    "INSERT INTO user_prefs VALUES (?, 'active_class', ?) ON CONFLICT(user_id, key) DO UPDATE SET value = excluded.value",
    userId,
    classId,
  );
}

export function teacherClasses(teacherId: string) {
  return all<{ id: string; name: string; join_code: string; subject: string }>(
    "SELECT id, name, join_code, subject FROM classes WHERE teacher_id = ? ORDER BY created_at",
    teacherId,
  );
}
