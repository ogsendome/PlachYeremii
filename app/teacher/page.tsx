import { teacherContext } from "@/lib/teacher";
import { NoClass } from "@/components/NoClass";
import { classOverview } from "@/lib/queries";
import { PageHeader } from "@/components/ui";
import { get } from "@/lib/db";
import { GetStarted } from "./GetStarted";
import { OverviewClient } from "./OverviewClient";

export const dynamic = "force-dynamic";

export default async function TeacherHome() {
  const { classId, cls } = await teacherContext();
  if (!classId || !cls) return <NoClass />;
  const o = classOverview(classId);
  const avg = o.students.length ? o.students.reduce((a, s) => a + s.avg, 0) / o.students.length : 0;
  return (
    <div>
      <PageHeader eyebrow={`Join code · ${cls.join_code}`} title={cls.name} subtitle={`${o.students.length} students · ${o.activeWeek} active this week · ${o.weekAttempts} answers and code runs in the last 7 days`} />
      {o.students.length === 0 ? (
        <GetStarted
          joinCode={cls.join_code}
          steps={{
            materials: (get<{ c: number }>("SELECT COUNT(*) c FROM materials WHERE class_id = ?", classId)?.c ?? 0) > 0,
            assignments: o.assignments.length > 0,
            questions: (get<{ c: number }>("SELECT COUNT(*) c FROM items WHERE class_id = ?", classId)?.c ?? 0) > 0,
            skills: o.skills.length,
          }}
        />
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
