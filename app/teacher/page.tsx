import { teacherContext } from "@/lib/teacher";
import { classOverview } from "@/lib/queries";
import { Empty, PageHeader } from "@/components/ui";
import { OverviewClient } from "./OverviewClient";

export const dynamic = "force-dynamic";

export default async function TeacherHome() {
  const { classId, cls } = await teacherContext();
  if (!classId || !cls) return <Empty title="Create your first class" text="Use the class switcher in the sidebar." />;
  const o = classOverview(classId);
  const avg = o.students.length ? o.students.reduce((a, s) => a + s.avg, 0) / o.students.length : 0;
  return (
    <div>
      <PageHeader eyebrow={`Join code · ${cls.join_code}`} title={cls.name} subtitle={`${o.students.length} students · ${o.activeWeek} active this week · ${o.weekAttempts} answers and code runs in the last 7 days`} />
      {o.students.length === 0 ? (
        <Empty title="No students yet" text={`Share the join code ${cls.join_code} with your class. Students enter it on their Today page.`} />
      ) : (
        <OverviewClient
          classId={classId}
          avg={avg}
          skills={o.skills.map((s) => ({ id: s.id, name: s.name }))}
          skillAvg={o.skillAvg.map((s) => ({ id: s.id, name: s.name, avg: s.avg, mastered: s.mastered, started: s.started }))}
          students={o.students.map((s) => ({ id: s.id, name: s.name, color: s.color, mastery: s.mastery, avg: s.avg, flags: s.flags, lastActive: s.lastActive }))}
          misconceptions={o.misconceptions.slice(0, 6)}
          help={o.help}
          assignments={o.assignments}
          tickets={o.tickets.slice(0, 6)}
          gains={o.gains}
          activeWeek={o.activeWeek}
        />
      )}
    </div>
  );
}
