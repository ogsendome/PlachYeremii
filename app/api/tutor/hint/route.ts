import { chat } from "@/lib/ai";
import { all, get, run, uid } from "@/lib/db";
import { apiUser } from "@/lib/session";
import { allowedHint, assignmentSecret, guard } from "@/lib/tutor";
import { hintPrompt } from "@/lib/prompts";
import { bad, ok, route } from "@/lib/api";
import { requireAssignmentAccess } from "@/lib/assignment-access";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const POST = route(async (req: Request) => {
  const user = await apiUser("student");
  const { assignmentId, level, code, tests } = await req.json();
  requireAssignmentAccess(user.id, assignmentId);
  const a = assignmentSecret(assignmentId);
  if (!a) return bad("Assignment not found", 404);
  const lv = Number(level);
  if (![1, 2, 3].includes(lv)) return bad("Invalid hint level");
  const allowed = allowedHint(user.id, a.id);
  if (lv > allowed) return bad(`Hint ${lv} is still locked. Make another attempt first — productive struggle helps you learn.`, 403);

  // chat thread for this assignment (hints live in it too)
  let chatId = get<{ id: string }>("SELECT id FROM chats WHERE student_id = ? AND assignment_id = ?", user.id, a.id)?.id;
  const now = Date.now();
  if (!chatId) {
    chatId = uid("ch_");
    run("INSERT INTO chats VALUES (?,?,?,?,?,?,?)", chatId, user.id, a.title, "socratic", a.id, now, now);
  }
  const previous = all<{ content: string }>("SELECT content FROM messages WHERE chat_id = ? AND meta_json LIKE '%\"hint\":%' ORDER BY created_at", chatId).map((m) => m.content);
  const p = hintPrompt(lv, { title: a.title, promptMd: a.prompt_md, solution: a.solution, notes: a.solution_notes, code: code ?? "", tests: tests ?? "not run yet", previous });
  let text = await chat({ messages: [{ role: "system", content: p.system }, { role: "user", content: p.user }], temperature: 0.5, maxTokens: 700 });
  let regenerated = 0;
  let g = await guard(a.solution, a.prompt_md, text);
  while (g.leak && regenerated < 2) {
    regenerated++;
    text = await chat({
      messages: [
        { role: "system", content: p.system + `\nIMPORTANT: a previous draft leaked the solution (${g.reason}). Be more indirect.` },
        { role: "user", content: p.user },
      ],
      temperature: 0.3,
      maxTokens: 700,
    });
    g = await guard(a.solution, a.prompt_md, text);
  }
  if (g.leak) text = "Look closely at the first test that fails. What value did you expect, and what did your function actually return? Trace your code by hand with that input.";

  run(
    "UPDATE assignment_progress SET hint_level = MAX(hint_level, ?), last_hint_at = ? WHERE student_id = ? AND assignment_id = ?",
    lv, now, user.id, a.id,
  );
  const meta = { hint: lv, guard: { checked: true, leaked: regenerated > 0, regenerated } };
  const id = uid("m_");
  run("INSERT INTO messages VALUES (?,?,?,?,?,?)", uid("m_"), chatId, "user", `💡 Requested hint ${lv}`, JSON.stringify({ hintRequest: lv }), now);
  run("INSERT INTO messages VALUES (?,?,?,?,?,?)", id, chatId, "assistant", text, JSON.stringify(meta), now + 1);
  return ok({ chatId, message: { id, role: "assistant", content: text, meta }, allowed: allowedHint(user.id, a.id) });
});
