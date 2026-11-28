import { chatJSON } from "@/lib/ai";
import { all, get, j } from "@/lib/db";
import { apiUser } from "@/lib/session";
import { recordAttempt, scheduleReview } from "@/lib/learning";
import { gradeShortPrompt } from "@/lib/prompts";
import { bad, ok, route } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const POST = route(async (req: Request) => {
  const user = await apiUser("student");
  const { itemId, answer, confidence, kind } = await req.json();
  const item = get<{ id: string; type: string; prompt: string; answer: string; options_json: string | null; explanation: string | null; skill_id: string | null }>(
    "SELECT id, type, prompt, answer, options_json, explanation, skill_id FROM items WHERE id = ?",
    itemId,
  );
  if (!item) return bad("Question not found", 404);
  const given = String(answer ?? "").trim();
  if (!given) return bad("Answer is empty");

  let correct = false;
  let misconception: string | null = null;
  let feedback = item.explanation ?? "";
  if (item.type === "mcq") {
    correct = given === item.answer.trim();
    if (!correct) misconception = j<{ text: string; tag?: string }[]>(item.options_json, []).find((o) => o.text.trim() === given)?.tag ?? null;
  } else {
    const taxonomy = all<{ tag: string; label: string }>("SELECT tag, label FROM misconceptions WHERE skill_id = ? OR ? IS NULL", item.skill_id, item.skill_id);
    const p = gradeShortPrompt({ prompt: item.prompt, answer: item.answer, student: given, taxonomy });
    const g = await chatJSON<{ correct: boolean; score: number; feedback: string; misconception: string | null }>({
      messages: [
        { role: "system", content: p.system },
        { role: "user", content: p.user },
      ],
      temperature: 0.1,
      maxTokens: 400,
    });
    correct = !!g.correct;
    feedback = g.feedback || feedback;
    misconception = g.misconception && taxonomy.some((t) => t.tag === g.misconception) ? g.misconception : null;
  }
  const k = ["pretest", "posttest"].includes(kind) ? kind : "quiz";
  const m = recordAttempt({ studentId: user.id, kind: k, skillId: item.skill_id, correct, confidence: confidence ?? null, misconception, itemId: item.id, answer: given });

  // Hypercorrection: confident errors get an earlier re-test. Missed items join the spaced queue.
  const hyper = !correct && (confidence ?? 0) >= 4;
  if (!correct) scheduleReview(user.id, item.id, hyper ? 4 * 3600_000 : 86_400_000);
  const label = misconception ? get<{ label: string; description: string }>("SELECT label, description FROM misconceptions WHERE tag = ?", misconception) : null;
  return ok({ correct, correctAnswer: item.answer, feedback, misconception: label ? { tag: misconception, ...label } : null, hypercorrection: hyper, mastery: m });
});
