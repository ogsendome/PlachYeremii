import { all, j } from "@/lib/db";
import { apiUser, studentClassId } from "@/lib/session";
import { studentSkillStates } from "@/lib/queries";
import { ok, route } from "@/lib/api";

export const dynamic = "force-dynamic";

type Row = { id: string; skill_id: string | null; prompt: string; answer: string; source: string | null };

/** Due cards (interleaved across skills), or new cards to learn from a set / skill. */
export const GET = route(async (req: Request) => {
  const user = await apiUser("student");
  const url = new URL(req.url);
  const setId = url.searchParams.get("set");
  const skill = url.searchParams.get("skill");
  const classId = studentClassId(user.id);
  let cards: Row[] = [];
  let mode: "due" | "new" | "set" = "due";
  if (setId) {
    const set = all<{ meta_json: string }>("SELECT meta_json FROM item_sets WHERE id = ? AND (owner_id = ? OR class_id = ?)", setId, user.id, classId)[0];
    const ids: string[] = j(set?.meta_json, { itemIds: [] as string[] }).itemIds;
    if (ids.length) cards = all<Row>(`SELECT id, skill_id, prompt, answer, source FROM items WHERE type = 'flashcard' AND id IN (${ids.map(() => "?").join(",")})`, ...ids);
    mode = "set";
  } else {
    cards = all<Row>(
      `SELECT i.id, i.skill_id, i.prompt, i.answer, i.source FROM reviews r JOIN items i ON i.id = r.item_id
       WHERE r.student_id = ? AND r.due_at <= ? ORDER BY r.due_at LIMIT 30`,
      user.id,
      Date.now(),
    );
    if (skill) cards = cards.filter((c) => c.skill_id === skill);
    if (!cards.length) {
      mode = "new";
      const unlocked = classId ? studentSkillStates(user.id, classId).filter((s) => s.status !== "locked").map((s) => s.id) : [];
      const pool = skill ? [skill] : unlocked;
      if (pool.length)
        cards = all<Row>(
          `SELECT id, skill_id, prompt, answer, source FROM items WHERE type = 'flashcard' AND approved = 1 AND (class_id = ? OR owner_id = ?)
           AND skill_id IN (${pool.map(() => "?").join(",")}) AND id NOT IN (SELECT item_id FROM reviews WHERE student_id = ?) LIMIT 10`,
          classId,
          user.id,
          ...pool,
          user.id,
        );
    }
  }
  // Interleave by skill (round-robin): interleaved practice
  const groups = new Map<string, Row[]>();
  for (const c of cards) groups.set(c.skill_id ?? "-", [...(groups.get(c.skill_id ?? "-") ?? []), c]);
  const inter: Row[] = [];
  while ([...groups.values()].some((g) => g.length)) for (const g of groups.values()) if (g.length) inter.push(g.shift()!);
  return ok({ mode, cards: inter });
});
