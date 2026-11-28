import { teacherContext } from "@/lib/teacher";
import { NoClass } from "@/components/NoClass";
import { classOverview } from "@/lib/queries";
import { all } from "@/lib/db";
import { AssignmentsClient } from "./AssignmentsClient";

export const dynamic = "force-dynamic";

export default async function TeacherAssignments() {
  const { classId } = await teacherContext();
  if (!classId) return <NoClass page="Assignments" />;
  const o = classOverview(classId);
  const skills = all<{ id: string; name: string }>("SELECT id, name FROM skills WHERE class_id = ? ORDER BY ord", classId);
  return (
    <AssignmentsClient
      classId={classId}
      total={o.students.length}
      skills={skills}
      assignments={o.assignments.map((a) => ({ id: a.id, title: a.title, skill: skills.find((s) => s.id === a.skill_id)?.name ?? a.skill_id, policy: a.policy, dueAt: a.due_at, completed: a.completed, inProgress: a.inProgress, stuck: a.stuck, stuckNames: a.stuckNames, avgHint: a.avgHint, avgAttempts: a.avgAttempts }))}
    />
  );
}
