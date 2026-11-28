import { chat } from "@/lib/ai";
import { get } from "@/lib/db";
import { apiUser } from "@/lib/session";
import { studentDataForAI } from "@/lib/queries";
import { studentSummaryPrompt } from "@/lib/prompts";
import { bad, ok, route } from "@/lib/api";

export const runtime = "nodejs";

export const POST = route(async (req: Request) => {
  const user = await apiUser("teacher");
  const { studentId, classId } = await req.json();
  if (!get("SELECT 1 FROM classes c JOIN enrollments e ON e.class_id = c.id WHERE c.id = ? AND c.teacher_id = ? AND e.student_id = ?", classId, user.id, studentId))
    return bad("Student not found in your class", 404);
  const p = studentSummaryPrompt(studentDataForAI(studentId, classId), "teacher");
  const text = await chat({ messages: [{ role: "system", content: p.system }, { role: "user", content: p.user }], maxTokens: 600 });
  return ok({ text });
});
