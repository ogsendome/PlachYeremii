import "server-only";
import { get } from "./db";

/** An enrolled student's access is checked at every write/AI boundary, not only on pages. */
export function requireAssignmentAccess(studentId: string, assignmentId: string) {
  if (typeof assignmentId !== "string" || !get(
    "SELECT 1 FROM assignments a JOIN enrollments e ON e.class_id = a.class_id WHERE a.id = ? AND e.student_id = ?",
    assignmentId, studentId,
  )) throw Response.json({ error: "Assignment not found" }, { status: 404 });
}
