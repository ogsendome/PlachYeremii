import { apiUser, studentClassId } from "@/lib/session";
import { tutorTurn } from "@/lib/tutor";
import { bad, ok, route } from "@/lib/api";
import type { TutorMode } from "@/lib/mastery";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const POST = route(async (req: Request) => {
  const user = await apiUser("student");
  const b = await req.json();
  const message = String(b.message ?? "").trim();
  if (!message) return bad("Message is empty");
  if (message.length > 8000) return bad("Message is too long");
  const res = await tutorTurn({
    student: user,
    classId: studentClassId(user.id),
    chatId: b.chatId ?? null,
    message,
    displayMessage: b.displayMessage ?? null,
    mode: (b.mode ?? "auto") as TutorMode,
    assignmentId: b.assignmentId ?? null,
    code: b.code ?? null,
    tests: b.tests ?? null,
    skillId: b.skillId ?? null,
  });
  return ok(res);
});
