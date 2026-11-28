import { chatJSON } from "@/lib/ai";
import { all, get, run } from "@/lib/db";
import { apiUser } from "@/lib/session";
import { recordAttempt, scheduleReview } from "@/lib/learning";
import { allowedHint, assignmentSecret, progressFor } from "@/lib/tutor";
import { tagCodePrompt } from "@/lib/prompts";
import { bad, ok, route } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Result = { name: string; passed: boolean; error?: string | null };

export const POST = route(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const user = await apiUser("student");
  const { id } = await ctx.params;
  const a = assignmentSecret(id);
  if (!a) return bad("Assignment not found", 404);
  const { code, results, confidence, durationS } = (await req.json()) as { code: string; results: Result[]; confidence?: number | null; durationS?: number };
  if (typeof code !== "string" || !Array.isArray(results)) return bad("Invalid attempt");

  const now = Date.now();
  const prev = progressFor(user.id, a.id);
  const passed = results.filter((r) => r.passed).length;
  const total = results.length;
  const allPassed = total > 0 && passed === total;
  const wasCompleted = prev?.status === "completed";
  const attemptsNo = (prev?.attempts ?? 0) + 1;

  if (!prev) {
    run("INSERT INTO assignment_progress VALUES (?,?,?,?,?,?,?,?,?,?,?)", user.id, a.id, code, allPassed ? "completed" : "in_progress", 1, 0, null, passed, total, now, allPassed ? now : null);
  } else {
    run(
      "UPDATE assignment_progress SET code = ?, attempts = attempts + 1, passed = ?, total = ?, status = ?, completed_at = COALESCE(completed_at, ?) WHERE student_id = ? AND assignment_id = ?",
      code, passed, total, allPassed || wasCompleted ? "completed" : "in_progress", allPassed ? now : null, user.id, a.id,
    );
  }
  const hintLevel = prev?.hint_level ?? 0;

  // Misconception diagnosis for failing code
  let diagnosis: { misconception: string | null; first_issue: string; question: string } | null = null;
  if (!allPassed) {
    const taxonomy = all<{ tag: string; label: string; description: string }>("SELECT tag, label, description FROM misconceptions");
    const testsTxt = results.map((r) => `${r.passed ? "PASS" : "FAIL"} ${r.name}${r.error ? ` — ${r.error}` : ""}`).join("\n");
    try {
      const p = tagCodePrompt({ title: a.title, promptMd: a.prompt_md, solution: a.solution, code, tests: testsTxt, taxonomy });
      diagnosis = await chatJSON({ messages: [{ role: "system", content: p.system }, { role: "user", content: p.user }], temperature: 0.2, maxTokens: 400 });
      if (diagnosis?.misconception && !taxonomy.some((t) => t.tag === diagnosis!.misconception)) diagnosis.misconception = null;
    } catch {
      diagnosis = null;
    }
  }

  // BKT: update on the first try and on the final success (step-level observations, like cognitive tutors)
  const shouldUpdate = attemptsNo === 1 || (allPassed && !wasCompleted);
  const m = recordAttempt({
    studentId: user.id,
    kind: "code",
    skillId: a.skill_id,
    correct: allPassed,
    hintLevel,
    confidence: confidence ?? null,
    misconception: diagnosis?.misconception ?? null,
    assignmentId: a.id,
    answer: code,
    durationS: durationS ?? null,
    updateMastery: shouldUpdate,
    partial: allPassed ? undefined : total ? passed / total : 0,
  });

  // Hypercorrection: confident errors get an early re-test of a related card
  let hypercorrection = false;
  if (!allPassed && (confidence ?? 0) >= 4) {
    hypercorrection = true;
    const card = get<{ id: string }>("SELECT id FROM items WHERE skill_id = ? AND type = 'flashcard' AND approved = 1 ORDER BY RANDOM() LIMIT 1", a.skill_id);
    if (card) scheduleReview(user.id, card.id, 6 * 3600_000);
  }

  const label = diagnosis?.misconception ? get<{ label: string }>("SELECT label FROM misconceptions WHERE tag = ?", diagnosis.misconception)?.label : null;
  const mastery = m ?? { before: get<{ p: number }>("SELECT p FROM mastery WHERE student_id = ? AND skill_id = ?", user.id, a.skill_id)?.p ?? 0.2, after: null };
  return ok({
    allPassed,
    passed,
    total,
    attempts: attemptsNo,
    firstCompletion: allPassed && !wasCompleted,
    mastery,
    misconception: diagnosis?.misconception ? { tag: diagnosis.misconception, label } : null,
    question: diagnosis?.question ?? null,
    hypercorrection,
    hintAllowed: allowedHint(user.id, a.id),
  });
});
