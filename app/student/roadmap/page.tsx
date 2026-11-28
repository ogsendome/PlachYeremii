import { get, j } from "@/lib/db";
import { requireUser, studentClassId } from "@/lib/session";
import { studentSkillStates, UNLOCK_THRESHOLD } from "@/lib/queries";
import { MASTERY_THRESHOLD } from "@/lib/mastery";
import { PageHeader, Empty } from "@/components/ui";
import { RoadmapClient } from "./RoadmapClient";

export const dynamic = "force-dynamic";

export default async function Roadmap() {
  const user = await requireUser("student");
  const classId = studentClassId(user.id);
  if (!classId)
    return (
      <div className="mx-auto max-w-3xl">
        <PageHeader title="Roadmap" />
        <Empty title="Join a class to see your roadmap" />
      </div>
    );
  const skills = studentSkillStates(user.id, classId);
  if (!skills.length)
    return (
      <div className="mx-auto max-w-3xl">
        <PageHeader title="Roadmap" />
        <Empty title="No skills in this class yet" text="Your roadmap appears once your teacher adds skills (for example by uploading course material)." />
      </div>
    );
  const rm = get<{ goal: string; target_date: string; plan_json: string; updated_at: number }>("SELECT * FROM roadmaps WHERE student_id = ?", user.id);
  const mastered = skills.filter((s) => s.status === "mastered").length;
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Roadmap"
        subtitle={`${mastered} of ${skills.length} skills mastered. A skill unlocks when its prerequisites reach ${Math.round(UNLOCK_THRESHOLD * 100)}% and counts as mastered at ${Math.round(MASTERY_THRESHOLD * 100)}%.`}
      />
      <RoadmapClient
        skills={skills.map((s) => ({ id: s.id, name: s.name, description: s.description, col: s.col, row: s.row, prereqs: s.prereqs, p: s.p, status: s.status }))}
        plan={rm ? { goal: rm.goal, targetDate: rm.target_date, plan: j(rm.plan_json, null) } : null}
      />
    </div>
  );
}
