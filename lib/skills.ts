// Growing a class skill map from uploaded material. SERVER ONLY.
// Takes the database handle explicitly so the db.ts migration can use it too (no import cycle).
import type { DatabaseSync } from "node:sqlite";

type Extracted = { name: string; description?: string; prereqs?: string[] };

const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32) || "skill";

/**
 * Adds skills the class doesn't have yet (matched by name), links prerequisites by name,
 * and places new nodes on the roadmap grid one column after their deepest prerequisite.
 * Returns the names of skills that were added.
 */
export function addSkillsToClass(d: DatabaseSync, classId: string, extracted: Extracted[]): string[] {
  const all = <T,>(sql: string, ...p: (string | number)[]) => (d.prepare(sql).all(...p) as object[]).map((r) => ({ ...r })) as T[];
  const get = (sql: string, ...p: (string | number)[]) => d.prepare(sql).get(...p);
  const run = (sql: string, ...p: (string | number)[]) => d.prepare(sql).run(...p);
  const existing = all<{ id: string; name: string; col: number; row: number; ord: number }>("SELECT id, name, col, row, ord FROM skills WHERE class_id = ?", classId);
  const byName = new Map(existing.map((s) => [s.name.trim().toLowerCase(), s]));
  const taken = new Set(existing.map((s) => `${s.col}:${s.row}`));
  let ord = Math.max(-1, ...existing.map((s) => s.ord)) + 1;
  const suffix = classId.replace(/[^a-z0-9]/gi, "").slice(-4).toLowerCase();
  const added: string[] = [];

  for (const sk of extracted) {
    const name = sk.name?.trim();
    if (!name || byName.has(name.toLowerCase())) continue;
    let id = `${slug(name)}-${suffix}`;
    for (let n = 2; get("SELECT 1 FROM skills WHERE id = ? AND class_id = ?", id, classId); n++) id = `${slug(name)}-${suffix}-${n}`;
    const prereqs = (sk.prereqs ?? []).map((p) => byName.get(p.trim().toLowerCase())).filter((p): p is NonNullable<typeof p> => !!p);
    const col = prereqs.length ? Math.max(...prereqs.map((p) => p.col)) + 1 : 0;
    let row = 0;
    while (taken.has(`${col}:${row}`)) row++;
    taken.add(`${col}:${row}`);
    run("INSERT INTO skills VALUES (?,?,?,?,?,?,?)", id, classId, name.slice(0, 60), (sk.description ?? "").slice(0, 300), col, row, ord++);
    for (const p of prereqs) run("INSERT INTO skill_edges VALUES (?,?,?)", classId, p.id, id);
    const node = { id, name, col, row, ord };
    byName.set(name.toLowerCase(), node);
    added.push(name);
  }
  return added;
}
