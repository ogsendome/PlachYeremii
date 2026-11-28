import { requireUser, studentClassId } from "@/lib/session";
import { studentSkillStates } from "@/lib/queries";
import { TutorClient } from "./TutorClient";

export const dynamic = "force-dynamic";

export default async function TutorPage({ searchParams }: { searchParams: Promise<{ skill?: string; mode?: string; chat?: string; q?: string }> }) {
  const user = await requireUser("student");
  const sp = await searchParams;
  const classId = studentClassId(user.id);
  const skills = classId
    ? studentSkillStates(user.id, classId)
        .filter((s) => s.status !== "locked")
        .map((s) => ({ id: s.id, name: s.name, p: s.p }))
    : [];
  return <TutorClient name={user.name.split(" ")[0]} skills={skills} initialSkill={sp.skill ?? null} initialMode={sp.mode ?? "auto"} initialChat={sp.chat ?? null} initialQ={sp.q ?? null} />;
}
