// Student "what to do next" logic. SERVER ONLY.
import { all, j } from "./db";
import { DAY } from "./constants";
import { dueCount, studentSkillStates } from "./queries";

export type NextTask = { kind: "review" | "quiz" | "assignment" | "tutor" | "join"; title: string; detail: string; href: string; minutes: number; tone?: "accent" | "warn" };

export function assignedSets(studentId: string, classId: string) {
  const sets = all<{ id: string; title: string; skill_id: string | null; meta_json: string; created_at: number }>(
    "SELECT id, title, skill_id, meta_json, created_at FROM item_sets WHERE class_id = ? AND assigned = 1 ORDER BY created_at DESC",
    classId,
  );
  return sets.map((s) => {
    const ids = j<{ itemIds: string[] }>(s.meta_json, { itemIds: [] }).itemIds;
    const done = ids.length
      ? all<{ item_id: string }>(`SELECT DISTINCT item_id FROM attempts WHERE student_id = ? AND item_id IN (${ids.map(() => "?").join(",")})`, studentId, ...ids).length
      : 0;
    return { id: s.id, title: s.title, skillId: s.skill_id, total: ids.length, done, createdAt: s.created_at };
  });
}

export function studentAssignments(studentId: string, classId: string) {
  return all<{ id: string; title: string; skill_id: string; summary: string; due_at: number; policy: string; status: string | null; attempts: number | null; passed: number | null; total: number | null; hint_level: number | null }>(
    `SELECT a.id, a.title, a.skill_id, a.summary, a.due_at, a.policy, p.status, p.attempts, p.passed, p.total, p.hint_level
     FROM assignments a LEFT JOIN assignment_progress p ON p.assignment_id = a.id AND p.student_id = ?
     WHERE a.class_id = ? ORDER BY a.due_at`,
    studentId,
    classId,
  );
}

export function nextTasks(studentId: string, classId: string | null): NextTask[] {
  if (!classId) return [{ kind: "join", title: "Join your class", detail: "Enter the code your teacher gave you", href: "/student?join=1", minutes: 1 }];
  const tasks: NextTask[] = [];
  const due = dueCount(studentId);
  if (due > 0) tasks.push({ kind: "review", title: `Review ${due} flashcard${due > 1 ? "s" : ""}`, detail: "Spaced repetition keeps what you learned from fading", href: "/student/practice/review", minutes: Math.max(2, Math.round(due * 0.6)), tone: "accent" });
  for (const s of assignedSets(studentId, classId)) {
    if (s.done < s.total) tasks.push({ kind: "quiz", title: s.title, detail: `Assigned by your teacher · ${s.total - s.done} question${s.total - s.done > 1 ? "s" : ""} left`, href: `/student/practice/quiz/${s.id}`, minutes: Math.max(3, s.total - s.done) });
  }
  for (const a of studentAssignments(studentId, classId)) {
    if (a.status === "completed") continue;
    const days = Math.ceil((a.due_at - Date.now()) / DAY);
    tasks.push({
      kind: "assignment",
      title: a.title,
      detail: `${a.status === "in_progress" ? `${a.passed ?? 0}/${a.total ?? "?"} tests passing · ` : ""}due ${days <= 0 ? "today" : days === 1 ? "tomorrow" : `in ${days} days`}`,
      href: `/student/assignments/${a.id}`,
      minutes: 15,
      tone: days <= 1 ? "warn" : undefined,
    });
  }
  const weak = studentSkillStates(studentId, classId)
    .filter((s) => s.status === "in_progress")
    .sort((a, b) => a.p - b.p)[0];
  if (weak) tasks.push({ kind: "tutor", title: `Strengthen ${weak.name}`, detail: `A short tutor session at your level (${Math.round(weak.p * 100)}% mastery)`, href: `/student/tutor?skill=${weak.id}`, minutes: 10 });
  return tasks;
}
