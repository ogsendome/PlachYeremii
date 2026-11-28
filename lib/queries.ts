// Read models / analytics shared by pages and API routes. SERVER ONLY.
import { all, get, j } from "./db";
import { DAY } from "./constants";
import { MASTERY_THRESHOLD, confProb } from "./mastery";

export const UNLOCK_THRESHOLD = 0.5;

export type SkillRow = { id: string; name: string; description: string; col: number; row: number; ord: number; prereqs: string[] };

export function getSkills(classId: string): SkillRow[] {
  const skills = all<Omit<SkillRow, "prereqs">>("SELECT id, name, description, col, row, ord FROM skills WHERE class_id = ? ORDER BY ord", classId);
  const edges = all<{ from_id: string; to_id: string }>("SELECT from_id, to_id FROM skill_edges WHERE class_id = ?", classId);
  return skills.map((s) => ({ ...s, prereqs: edges.filter((e) => e.to_id === s.id).map((e) => e.from_id) }));
}

export type SkillState = SkillRow & { p: number; n: number; status: "locked" | "available" | "in_progress" | "mastered" };

export function studentSkillStates(studentId: string, classId: string): SkillState[] {
  const skills = getSkills(classId);
  const m = new Map(all<{ skill_id: string; p: number; n: number }>("SELECT skill_id, p, n FROM mastery WHERE student_id = ?", studentId).map((r) => [r.skill_id, r]));
  return skills.map((s) => {
    const p = m.get(s.id)?.p ?? 0;
    const n = m.get(s.id)?.n ?? 0;
    const prereqOk = s.prereqs.every((pid) => (m.get(pid)?.p ?? 0) >= UNLOCK_THRESHOLD);
    const status = p >= MASTERY_THRESHOLD ? "mastered" : !prereqOk && n === 0 ? "locked" : n > 0 ? "in_progress" : "available";
    return { ...s, p, n, status };
  });
}

export function getMastery(studentId: string, skillId: string): number {
  return get<{ p: number }>("SELECT p FROM mastery WHERE student_id = ? AND skill_id = ?", studentId, skillId)?.p ?? 0.2;
}

export function pastMisconceptions(studentId: string, limit = 4): string[] {
  return all<{ label: string; c: number }>(
    `SELECT m.label, COUNT(*) c FROM attempts a JOIN misconceptions m ON m.tag = a.misconception
     WHERE a.student_id = ? AND a.misconception IS NOT NULL AND a.created_at > ? GROUP BY m.label ORDER BY c DESC LIMIT ?`,
    studentId, Date.now() - 21 * DAY, limit,
  ).map((r) => `${r.label} (${r.c}×)`);
}

export function dueCount(studentId: string) {
  return get<{ c: number }>("SELECT COUNT(*) c FROM reviews WHERE student_id = ? AND due_at <= ?", studentId, Date.now())?.c ?? 0;
}

export function studentStats(studentId: string) {
  const now = Date.now();
  const weekAgo = now - 7 * DAY;
  const attempts = all<{ kind: string; skill_id: string; correct: number; hint_level: number; confidence: number | null; misconception: string | null; created_at: number }>(
    "SELECT kind, skill_id, correct, hint_level, confidence, misconception, created_at FROM attempts WHERE student_id = ? ORDER BY created_at",
    studentId,
  );
  const sessions = all<{ type: string; skill_id: string | null; started_at: number; seconds: number }>("SELECT type, skill_id, started_at, seconds FROM sessions WHERE student_id = ?", studentId);

  const minutesWeek = Math.round(sessions.filter((s) => s.started_at > weekAgo).reduce((a, s) => a + s.seconds, 0) / 60);
  const focusWeek = Math.round(sessions.filter((s) => s.started_at > weekAgo && s.type === "focus").reduce((a, s) => a + s.seconds, 0) / 60);
  const firstTry = attempts.filter((a) => a.kind !== "review");
  const firstTryAcc = firstTry.length ? firstTry.filter((a) => a.correct && a.hint_level === 0).length / firstTry.length : 0;
  const code = attempts.filter((a) => a.kind === "code");
  const hintDep = code.length ? code.reduce((s, a) => s + a.hint_level, 0) / code.length : 0;
  const recentCode = code.filter((a) => a.created_at > weekAgo);
  const olderCode = code.filter((a) => a.created_at <= weekAgo);
  const hintTrend = recentCode.length && olderCode.length ? recentCode.reduce((s, a) => s + a.hint_level, 0) / recentCode.length - olderCode.reduce((s, a) => s + a.hint_level, 0) / olderCode.length : 0;
  const withConf = attempts.filter((a) => a.confidence != null);
  const calibration = withConf.length ? withConf.reduce((s, a) => s + (confProb(a.confidence!) - a.correct), 0) / withConf.length : 0;
  const rev = attempts.filter((a) => a.kind === "review");
  const retention = rev.length ? rev.filter((a) => a.correct).length / rev.length : null;

  // streak
  const days = new Set([...sessions.map((s) => Math.floor(s.started_at / DAY)), ...attempts.map((a) => Math.floor(a.created_at / DAY))]);
  let streak = 0;
  for (let d = Math.floor(now / DAY); days.has(d); d--) streak++;
  if (!streak && days.has(Math.floor(now / DAY) - 1)) for (let d = Math.floor(now / DAY) - 1; days.has(d); d--) streak++;

  // daily activity (last 14 days)
  const daily = Array.from({ length: 14 }, (_, i) => {
    const day = Math.floor(now / DAY) - (13 - i);
    const at = attempts.filter((a) => Math.floor(a.created_at / DAY) === day);
    return {
      day: new Date(day * DAY).toLocaleDateString("en-GB", { weekday: "short" }).slice(0, 2),
      date: new Date(day * DAY).toISOString().slice(0, 10),
      minutes: Math.round(sessions.filter((s) => Math.floor(s.started_at / DAY) === day).reduce((a, s) => a + s.seconds, 0) / 60),
      accuracy: at.length ? Math.round((at.filter((a) => a.correct).length / at.length) * 100) : null,
      attempts: at.length,
    };
  });

  // calibration buckets (confidence 1..4 → accuracy)
  const calib = [1, 2, 3, 4].map((c) => {
    const xs = withConf.filter((a) => a.confidence === c);
    return { confidence: c, expected: Math.round(confProb(c) * 100), actual: xs.length ? Math.round((xs.filter((a) => a.correct).length / xs.length) * 100) : null, n: xs.length };
  });

  const timeBySkill: Record<string, number> = {};
  for (const s of sessions) if (s.skill_id) timeBySkill[s.skill_id] = (timeBySkill[s.skill_id] ?? 0) + s.seconds / 60;

  const misc = all<{ tag: string; label: string; c: number }>(
    `SELECT m.tag, m.label, COUNT(*) c FROM attempts a JOIN misconceptions m ON m.tag = a.misconception WHERE a.student_id = ? GROUP BY m.tag ORDER BY c DESC LIMIT 5`,
    studentId,
  );

  const tests = all<{ skill_id: string; kind: string; score: number }>("SELECT skill_id, kind, score FROM test_results WHERE student_id = ?", studentId);
  const gains = [...new Set(tests.map((t) => t.skill_id))].map((sid) => {
    const pre = tests.filter((t) => t.skill_id === sid && t.kind === "pre").at(-1)?.score ?? null;
    const post = tests.filter((t) => t.skill_id === sid && t.kind === "post").at(-1)?.score ?? null;
    return { skill: sid, pre, post };
  });

  return { minutesWeek, focusWeek, firstTryAcc, hintDep, hintTrend, calibration, retention, streak, daily, calib, timeBySkill, misc, gains, totalAttempts: attempts.length };
}

// ---------------- Teacher ----------------

export function classStudents(classId: string) {
  return all<{ id: string; name: string; color: string }>(
    "SELECT u.id, u.name, u.color FROM enrollments e JOIN users u ON u.id = e.student_id WHERE e.class_id = ? ORDER BY u.name",
    classId,
  );
}

export function classOverview(classId: string) {
  const now = Date.now();
  const skills = getSkills(classId);
  const students = classStudents(classId);
  const ids = students.map((s) => s.id);
  const ph = ids.map(() => "?").join(",") || "''";
  const mastery = all<{ student_id: string; skill_id: string; p: number; n: number }>(`SELECT student_id, skill_id, p, n FROM mastery WHERE student_id IN (${ph})`, ...ids);
  const attempts = all<{ student_id: string; skill_id: string; correct: number; hint_level: number; confidence: number | null; misconception: string | null; created_at: number; kind: string }>(
    `SELECT student_id, skill_id, correct, hint_level, confidence, misconception, created_at, kind FROM attempts WHERE student_id IN (${ph})`,
    ...ids,
  );
  const lastActive = new Map(all<{ student_id: string; t: number }>(`SELECT student_id, MAX(started_at) t FROM sessions WHERE student_id IN (${ph}) GROUP BY student_id`, ...ids).map((r) => [r.student_id, r.t]));

  const matrix = students.map((s) => {
    const row: Record<string, number | null> = {};
    for (const sk of skills) row[sk.id] = mastery.find((m) => m.student_id === s.id && m.skill_id === sk.id)?.p ?? null;
    const vals = Object.values(row).filter((v): v is number => v != null);
    const mine = attempts.filter((a) => a.student_id === s.id);
    const recent = mine.filter((a) => a.created_at > now - 7 * DAY);
    const code = mine.filter((a) => a.kind === "code");
    const hintDep = code.length ? code.reduce((x, a) => x + a.hint_level, 0) / code.length : 0;
    const recentAcc = recent.length ? recent.filter((a) => a.correct).length / recent.length : null;
    const la = lastActive.get(s.id) ?? Math.max(0, ...mine.map((a) => a.created_at));
    const flags: string[] = [];
    if (recentAcc != null && recentAcc < 0.45) flags.push("Low recent accuracy");
    if (hintDep > 1.8) flags.push("High hint dependence");
    if (now - la > 4 * DAY) flags.push("Inactive 4+ days");
    const withConf = mine.filter((a) => a.confidence != null);
    const calib = withConf.length ? withConf.reduce((x, a) => x + (confProb(a.confidence!) - a.correct), 0) / withConf.length : 0;
    if (calib > 0.25) flags.push("Overconfident");
    return { ...s, mastery: row, avg: vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 0, hintDep, recentAcc, lastActive: la, flags, calib };
  });

  const miscRows = all<{ tag: string; label: string; skill_id: string; description: string; c: number; students: number; recent: number }>(
    `SELECT m.tag, m.label, m.skill_id, m.description, COUNT(*) c, COUNT(DISTINCT a.student_id) students,
            SUM(CASE WHEN a.created_at > ? THEN 1 ELSE 0 END) recent
     FROM attempts a JOIN misconceptions m ON m.tag = a.misconception
     WHERE a.student_id IN (${ph}) GROUP BY m.tag ORDER BY recent DESC, c DESC`,
    now - 7 * DAY, ...ids,
  );

  const assignments = all<{ id: string; title: string; skill_id: string; due_at: number; policy: string }>("SELECT id, title, skill_id, due_at, policy FROM assignments WHERE class_id = ? ORDER BY due_at", classId);
  const progress = all<{ student_id: string; assignment_id: string; status: string; attempts: number; hint_level: number; passed: number; total: number }>(
    `SELECT student_id, assignment_id, status, attempts, hint_level, passed, total FROM assignment_progress WHERE student_id IN (${ph})`,
    ...ids,
  );
  const assignmentStats = assignments.map((a) => {
    const ps = progress.filter((p) => p.assignment_id === a.id);
    const completed = ps.filter((p) => p.status === "completed").length;
    const stuck = ps.filter((p) => p.status !== "completed" && (p.hint_level >= 3 || p.attempts >= 5));
    return {
      ...a,
      completed,
      inProgress: ps.filter((p) => p.status === "in_progress").length,
      notStarted: students.length - ps.length,
      stuck: stuck.length,
      stuckNames: stuck.map((p) => students.find((s) => s.id === p.student_id)?.name ?? "?"),
      avgHint: ps.length ? ps.reduce((x, p) => x + p.hint_level, 0) / ps.length : 0,
      avgAttempts: ps.length ? ps.reduce((x, p) => x + p.attempts, 0) / ps.length : 0,
    };
  });

  const help = all<{ id: string; student_id: string; name: string; assignment_id: string; title: string; message: string; created_at: number; status: string }>(
    `SELECT h.id, h.student_id, u.name, h.assignment_id, a.title, h.message, h.created_at, h.status FROM help_requests h JOIN users u ON u.id = h.student_id
     LEFT JOIN assignments a ON a.id = h.assignment_id WHERE h.student_id IN (${ph}) AND h.status = 'open' ORDER BY h.created_at DESC`,
    ...ids,
  );
  const tickets = all<{ name: string; learned: string; confusing: string; created_at: number }>(
    `SELECT u.name, t.learned, t.confusing, t.created_at FROM exit_tickets t JOIN users u ON u.id = t.student_id WHERE t.student_id IN (${ph}) ORDER BY t.created_at DESC LIMIT 40`,
    ...ids,
  );
  const tests = all<{ skill_id: string; kind: string; score: number }>(`SELECT skill_id, kind, score FROM test_results WHERE student_id IN (${ph})`, ...ids);
  const gains = skills
    .map((s) => {
      const pre = tests.filter((t) => t.skill_id === s.id && t.kind === "pre");
      const post = tests.filter((t) => t.skill_id === s.id && t.kind === "post");
      if (!pre.length || !post.length) return null;
      const avg = (xs: { score: number }[]) => xs.reduce((a, b) => a + b.score, 0) / xs.length;
      return { skill: s.name, pre: avg(pre), post: avg(post) };
    })
    .filter(Boolean) as { skill: string; pre: number; post: number }[];

  const skillAvg = skills.map((s) => {
    const vals = matrix.map((m) => m.mastery[s.id]).filter((v): v is number => v != null);
    return { ...s, avg: vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null, mastered: vals.filter((v) => v >= MASTERY_THRESHOLD).length, started: vals.length };
  });

  const weekAttempts = attempts.filter((a) => a.created_at > now - 7 * DAY);
  const activeWeek = new Set(weekAttempts.map((a) => a.student_id)).size;

  return { skills, skillAvg, students: matrix, misconceptions: miscRows, assignments: assignmentStats, help, tickets, gains, activeWeek, weekAttempts: weekAttempts.length };
}

/** Compact, AI-friendly aggregate of the class (no raw chats). */
export function classDataForAI(classId: string) {
  const o = classOverview(classId);
  const cls = get<{ name: string }>("SELECT name FROM classes WHERE id = ?", classId);
  const pct = (x: number | null) => (x == null ? null : Math.round(x * 100));
  return JSON.stringify({
    class: cls?.name,
    students: o.students.length,
    active_this_week: o.activeWeek,
    skills: o.skillAvg.map((s) => ({ skill: s.name, avg_mastery_pct: pct(s.avg), mastered: s.mastered, started: s.started })),
    top_misconceptions: o.misconceptions.slice(0, 8).map((m) => ({ tag: m.tag, label: m.label, skill: m.skill_id, occurrences_total: m.c, last_7_days: m.recent, students_affected: m.students, description: m.description })),
    assignments: o.assignments.map((a) => ({ title: a.title, skill: a.skill_id, due: new Date(a.due_at).toISOString().slice(0, 10), completed: a.completed, in_progress: a.inProgress, not_started: a.notStarted, stuck: a.stuck, stuck_students: a.stuckNames, avg_hint_level: +a.avgHint.toFixed(1) })),
    students_needing_attention: o.students.filter((s) => s.flags.length).map((s) => ({ name: s.name, flags: s.flags, avg_mastery_pct: pct(s.avg) })),
    per_student: o.students.map((s) => ({ name: s.name, avg_mastery_pct: pct(s.avg), weakest: Object.entries(s.mastery).filter(([, v]) => v != null).sort((a, b) => (a[1] as number) - (b[1] as number)).slice(0, 2).map(([k, v]) => `${k} ${pct(v as number)}%`), hint_dependence: +s.hintDep.toFixed(1), recent_accuracy_pct: pct(s.recentAcc) })),
    open_help_requests: o.help.map((h) => ({ student: h.name, assignment: h.title, message: h.message })),
    exit_tickets_recent: o.tickets.slice(0, 15).map((t) => ({ learned: t.learned, confusing: t.confusing })),
    learning_gain: o.gains.map((g) => ({ skill: g.skill, pre_pct: pct(g.pre), post_pct: pct(g.post) })),
  });
}

export function studentDataForAI(studentId: string, classId: string) {
  const u = get<{ name: string }>("SELECT name FROM users WHERE id = ?", studentId);
  const st = studentStats(studentId);
  const skills = studentSkillStates(studentId, classId);
  const prog = all<{ title: string; status: string; attempts: number; hint_level: number; passed: number; total: number }>(
    "SELECT a.title, p.status, p.attempts, p.hint_level, p.passed, p.total FROM assignment_progress p JOIN assignments a ON a.id = p.assignment_id WHERE p.student_id = ?",
    studentId,
  );
  return JSON.stringify({
    name: u?.name,
    skills: skills.map((s) => ({ skill: s.name, mastery_pct: Math.round(s.p * 100), status: s.status })),
    minutes_this_week: st.minutesWeek,
    focus_minutes_this_week: st.focusWeek,
    first_try_accuracy_pct: Math.round(st.firstTryAcc * 100),
    avg_hint_level: +st.hintDep.toFixed(2),
    hint_trend_vs_last_week: +st.hintTrend.toFixed(2),
    calibration_gap: +st.calibration.toFixed(2) + " (positive = overconfident)",
    retention_on_reviews_pct: st.retention == null ? null : Math.round(st.retention * 100),
    streak_days: st.streak,
    misconceptions: st.misc.map((m) => `${m.label} ×${m.c}`),
    assignments: prog,
    due_flashcards: dueCount(studentId),
    learning_gain: st.gains.map((g) => ({ skill: g.skill, pre: g.pre && Math.round(g.pre * 100), post: g.post && Math.round(g.post * 100) })),
  });
}

export function assignmentPublic(id: string) {
  const a = get<any>("SELECT id, class_id, title, skill_id, summary, prompt_md, starter, tests_json, policy, due_at FROM assignments WHERE id = ?", id);
  if (!a) return null;
  return { id: a.id, classId: a.class_id, title: a.title, skillId: a.skill_id, summary: a.summary, promptMd: a.prompt_md, starter: a.starter, tests: j<{ name: string; code: string }[]>(a.tests_json, []), policy: a.policy, dueAt: a.due_at };
}
