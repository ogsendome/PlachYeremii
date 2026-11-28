import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { all, get } from "@/lib/db";
import { teacherContext } from "@/lib/teacher";
import { studentSkillStates, studentStats } from "@/lib/queries";
import { Avatar } from "@/components/ui";
import { StudentDetail } from "./StudentDetail";

export const dynamic = "force-dynamic";

export default async function StudentPage({ params }: { params: Promise<{ id: string }> }) {
  const { classId } = await teacherContext();
  const { id } = await params;
  if (!classId || !get("SELECT 1 FROM enrollments WHERE class_id = ? AND student_id = ?", classId, id)) notFound();
  const u = get<{ id: string; name: string; color: string }>("SELECT id, name, color FROM users WHERE id = ?", id)!;
  const st = studentStats(id);
  const skills = studentSkillStates(id, classId);
  const progress = all<{ id: string; title: string; status: string | null; attempts: number | null; hint_level: number | null; passed: number | null; total: number | null; code: string | null; skill_id: string }>(
    `SELECT a.id, a.title, a.skill_id, p.status, p.attempts, p.hint_level, p.passed, p.total, p.code FROM assignments a
     LEFT JOIN assignment_progress p ON p.assignment_id = a.id AND p.student_id = ? WHERE a.class_id = ? ORDER BY a.due_at`,
    id, classId,
  );
  const help = all<{ id: string; assignment_id: string; message: string; created_at: number; status: string }>("SELECT id, assignment_id, message, created_at, status FROM help_requests WHERE student_id = ? ORDER BY created_at DESC", id);
  const recent = all<{ kind: string; skill_id: string; correct: number; hint_level: number; misconception: string | null; created_at: number; label: string | null }>(
    `SELECT a.kind, a.skill_id, a.correct, a.hint_level, a.misconception, a.created_at, m.label FROM attempts a LEFT JOIN misconceptions m ON m.tag = a.misconception
     WHERE a.student_id = ? ORDER BY a.created_at DESC LIMIT 12`,
    id,
  );
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8 flex items-center gap-4">
        <Link href="/teacher/students" className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-fg" aria-label="Back">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <Avatar name={u.name} color={u.color} size={44} />
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">{u.name}</h1>
          <div className="text-[13px] text-muted">
            {st.totalAttempts} attempts · {st.minutesWeek} min this week · {st.streak}-day streak
          </div>
        </div>
      </div>
      <StudentDetail
        studentId={id}
        classId={classId}
        stats={{ firstTryAcc: st.firstTryAcc, hintDep: st.hintDep, calibration: st.calibration, retention: st.retention, misc: st.misc, daily: st.daily }}
        skills={skills.map((s) => ({ id: s.id, name: s.name, p: s.p, status: s.status }))}
        progress={progress}
        help={help}
        recent={recent}
      />
    </div>
  );
}
