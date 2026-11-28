// Teacher context helpers. SERVER ONLY.
import { cookies } from "next/headers";
import { get } from "./db";
import { requireUser, teacherClasses } from "./session";

export async function teacherContext() {
  const user = await requireUser("teacher");
  const classes = teacherClasses(user.id);
  const c = await cookies();
  const wanted = c.get("mentora_class")?.value;
  const cls = classes.find((x) => x.id === wanted) ?? classes[0];
  return { user, classes, classId: cls?.id ?? null, cls };
}

export function openHelpCount(classId: string) {
  return (
    get<{ c: number }>(
      "SELECT COUNT(*) c FROM help_requests h JOIN enrollments e ON e.student_id = h.student_id WHERE e.class_id = ? AND h.status = 'open'",
      classId,
    )?.c ?? 0
  );
}

export function pendingApprovals(classId: string) {
  return get<{ c: number }>("SELECT COUNT(*) c FROM items WHERE class_id = ? AND approved = 0", classId)?.c ?? 0;
}
