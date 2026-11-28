import { chat } from "@/lib/ai";
import { apiUser, studentClassId } from "@/lib/session";
import { studentDataForAI } from "@/lib/queries";
import { studentSummaryPrompt } from "@/lib/prompts";
import { bad, ok, route } from "@/lib/api";

export const runtime = "nodejs";

export const POST = route(async () => {
  const user = await apiUser("student");
  const classId = studentClassId(user.id);
  if (!classId) return bad("Join a class first");
  const p = studentSummaryPrompt(studentDataForAI(user.id, classId), "student");
  const text = await chat({ messages: [{ role: "system", content: p.system }, { role: "user", content: p.user }], maxTokens: 500 });
  return ok({ text });
});
