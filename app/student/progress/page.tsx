import { requireUser, studentClassId } from "@/lib/session";
import { studentSkillStates, studentStats } from "@/lib/queries";
import { PageHeader } from "@/components/ui";
import { ProgressClient } from "./ProgressClient";

export const dynamic = "force-dynamic";

export default async function Progress() {
  const user = await requireUser("student");
  const classId = studentClassId(user.id);
  const st = studentStats(user.id);
  const skills = classId ? studentSkillStates(user.id, classId) : [];
  const names = Object.fromEntries(skills.map((s) => [s.id, s.name]));
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Progress" subtitle="How well you're learning, not just how long you spend." />
      <ProgressClient
        stats={{ ...st, timeBySkill: Object.entries(st.timeBySkill).map(([k, v]) => ({ name: names[k] ?? k, minutes: Math.round(v) })).sort((a, b) => b.minutes - a.minutes) }}
        skills={skills.map((s) => ({ id: s.id, name: s.name, p: s.p, status: s.status }))}
        names={names}
      />
    </div>
  );
}
