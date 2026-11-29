import { notFound } from "next/navigation";
import { get } from "@/lib/db";
import { requireUser, studentClassId } from "@/lib/session";
import { assignmentPublic, getMastery } from "@/lib/queries";
import { allowedHint, chatMessages, progressFor } from "@/lib/tutor";
import { Workspace } from "./Workspace";

export const dynamic = "force-dynamic";

export default async function AssignmentPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser("student");
  const { id } = await params;
  const a = assignmentPublic(id);
  if (!a || a.classId !== studentClassId(user.id)) notFound();
  const prog = progressFor(user.id, id);
  const chat = get<{ id: string }>("SELECT id FROM chats WHERE student_id = ? AND assignment_id = ?", user.id, id);
  const skill = get<{ name: string }>("SELECT name FROM skills WHERE id = ? AND class_id = ?", a.skillId, a.classId);
  const help = !!get("SELECT 1 FROM help_requests WHERE student_id = ? AND assignment_id = ? AND status = 'open'", user.id, id);
  return (
    <Workspace
      studentId={user.id}
      a={{ id: a.id, title: a.title, promptMd: a.promptMd, starter: a.starter, tests: a.tests, policy: a.policy, dueAt: a.dueAt, skillId: a.skillId, skillName: skill?.name ?? a.skillId }}
      initialCode={prog?.code ?? a.starter}
      initial={{
        attempts: prog?.attempts ?? 0,
        hintLevelUsed: prog?.hint_level ?? 0,
        allowed: allowedHint(user.id, id),
        completed: prog?.status === "completed",
        mastery: getMastery(user.id, a.skillId),
        helpRequested: help,
      }}
      chatId={chat?.id ?? null}
      messages={chat ? chatMessages(chat.id) : []}
    />
  );
}
