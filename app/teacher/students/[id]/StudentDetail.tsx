"use client";
import clsx from "clsx";
import { CheckCircle2, ChevronDown, CircleDot, Circle, Hand, Lock, Sparkles, CircleX } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, relTime } from "@/lib/client";
import { Badge, Bar, Button, Card, Dots, Stat } from "@/components/ui";
import { Line } from "@/components/charts";
import { Markdown } from "@/components/Markdown";

type Props = {
  studentId: string;
  classId: string;
  stats: { firstTryAcc: number; hintDep: number; calibration: number; retention: number | null; misc: { tag: string; label: string; c: number }[]; daily: { day: string; date: string; accuracy: number | null; attempts: number }[] };
  skills: { id: string; name: string; p: number; status: string }[];
  progress: { id: string; title: string; status: string | null; attempts: number | null; hint_level: number | null; passed: number | null; total: number | null; code: string | null; skill_id: string }[];
  help: { id: string; assignment_id: string; message: string; created_at: number; status: string }[];
  recent: { kind: string; skill_id: string; correct: number; hint_level: number; misconception: string | null; created_at: number; label: string | null }[];
};

export function StudentDetail(p: Props) {
  const router = useRouter();
  const [summary, setSummary] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [openCode, setOpenCode] = useState<string | null>(p.help.find((h) => h.status === "open")?.assignment_id ?? null);
  const skillName = Object.fromEntries(p.skills.map((s) => [s.id, s.name]));

  const summarize = async () => {
    setBusy(true);
    try {
      setSummary((await api<{ text: string }>("/api/teacher/student-summary", { studentId: p.studentId, classId: p.classId })).text);
    } finally {
      setBusy(false);
    }
  };
  const resolve = async (id: string) => {
    await api("/api/teacher/help", { id });
    router.refresh();
  };
  const cal = p.stats.calibration;

  return (
    <div className="space-y-6">
      {p.help
        .filter((h) => h.status === "open")
        .map((h) => (
          <div key={h.id} className="flex items-start gap-3 rounded-2xl border border-warn/30 bg-warn-soft p-4">
            <Hand className="mt-0.5 h-5 w-5 text-warn" />
            <div className="flex-1">
              <div className="text-[14px] font-medium">Asked for help on {p.progress.find((x) => x.id === h.assignment_id)?.title}</div>
              <div className="mt-0.5 text-[13.5px] text-fg-soft">“{h.message}”</div>
              <div className="mt-1 text-[11.5px] text-faint">{relTime(h.created_at)} · after using all 3 hints. Their code is below.</div>
            </div>
            <Button size="sm" variant="secondary" onClick={() => resolve(h.id)}>
              Resolved
            </Button>
          </div>
        ))}

      <Card className="p-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Sparkles className="h-[18px] w-[18px] text-accent-strong" />
            <div>
              <div className="text-[14.5px] font-medium">AI summary</div>
              <div className="text-[12.5px] text-muted">Strengths, sticking points and a suggestion, from this student's data</div>
            </div>
          </div>
          {!summary && (
            <Button size="sm" variant="secondary" onClick={summarize} loading={busy}>
              Summarize
            </Button>
          )}
        </div>
        {busy && !summary && (
          <div className="mt-4">
            <Dots />
          </div>
        )}
        {summary && <Markdown className="mt-4 border-t border-line-soft pt-4">{summary}</Markdown>}
      </Card>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="First-try accuracy" value={`${Math.round(p.stats.firstTryAcc * 100)}%`} />
        <Stat label="Hints per task" value={p.stats.hintDep.toFixed(1)} tone={p.stats.hintDep > 1.8 ? "warn" : undefined} />
        <Stat label="Confidence" value={cal > 0.12 ? "Overconfident" : cal < -0.12 ? "Underconfident" : "Calibrated"} tone={Math.abs(cal) > 0.12 ? "warn" : "good"} />
        <Stat label="Retention" value={p.stats.retention == null ? "–" : `${Math.round(p.stats.retention * 100)}%`} hint="On spaced reviews" />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <div className="mb-4 text-[14.5px] font-medium">Mastery</div>
          <div className="space-y-3">
            {p.skills.map((s) => (
              <div key={s.id} className="flex items-center gap-3">
                <span className="w-36 shrink-0 truncate text-[13px]">{s.name}</span>
                {s.status === "locked" ? (
                  <span className="flex items-center gap-1 text-[12px] text-faint">
                    <Lock className="h-3 w-3" /> Locked
                  </span>
                ) : (
                  <>
                    <Bar value={s.p} className="flex-1" />
                    <span className="w-9 text-right text-[12px] tabular-nums text-muted">{Math.round(s.p * 100)}%</span>
                  </>
                )}
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <div className="mb-1 text-[14.5px] font-medium">Accuracy trend</div>
          <div className="mb-4 text-[12.5px] text-muted">Last 14 days</div>
          <Line data={p.stats.daily.map((d) => ({ label: d.day, value: d.accuracy, hint: `${d.date} · ${d.attempts} answers` }))} height={120} />
          <div className="mt-5 text-[13px] font-medium">Recurring misconceptions</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {p.stats.misc.length ? p.stats.misc.map((m) => <Badge key={m.tag} tone="warn">{m.label} ×{m.c}</Badge>) : <span className="text-[12.5px] text-muted">None</span>}
          </div>
        </Card>
      </div>

      <Card className="p-5">
        <div className="mb-4 text-[14.5px] font-medium">Assignments</div>
        <div className="divide-y divide-line-soft">
          {p.progress.map((a) => {
            const Icon = a.status === "completed" ? CheckCircle2 : a.status === "in_progress" ? CircleDot : Circle;
            return (
              <div key={a.id} className="py-3">
                <button onClick={() => a.code && setOpenCode(openCode === a.id ? null : a.id)} className="flex w-full items-center gap-3 text-left">
                  <Icon className={clsx("h-4 w-4", a.status === "completed" ? "text-good" : a.status === "in_progress" ? "text-accent-strong" : "text-faint")} />
                  <span className="flex-1 text-[13.5px]">{a.title}</span>
                  <span className="text-[12px] text-muted">
                    {a.status ? `${a.passed ?? 0}/${a.total ?? 0} tests · ${a.attempts ?? 0} runs · hint ${a.hint_level ?? 0}` : "Not started"}
                  </span>
                  {a.code && <ChevronDown className={clsx("h-4 w-4 text-faint transition-transform", openCode === a.id && "rotate-180")} />}
                </button>
                {openCode === a.id && a.code && <pre className="mt-3 overflow-x-auto rounded-xl border border-line bg-bg-soft p-4 font-mono text-[12.5px] text-fg-soft animate-fade-in">{a.code}</pre>}
              </div>
            );
          })}
        </div>
      </Card>

      <Card className="p-5">
        <div className="mb-4 text-[14.5px] font-medium">Recent activity</div>
        <div className="space-y-2">
          {p.recent.map((r, i) => (
            <div key={i} className="flex items-center gap-3 text-[13px]">
              {r.correct ? <CheckCircle2 className="h-4 w-4 text-good" /> : <CircleX className="h-4 w-4 text-bad" />}
              <span className="w-20 capitalize text-muted">{r.kind}</span>
              <span className="flex-1">{skillName[r.skill_id] ?? r.skill_id}</span>
              {r.label && <Badge tone="warn">{r.label}</Badge>}
              {r.hint_level > 0 && <Badge>hint {r.hint_level}</Badge>}
              <span className="w-20 text-right text-[11.5px] text-faint">{relTime(r.created_at)}</span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
