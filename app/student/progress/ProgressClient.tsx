"use client";
import { Lock, TrendingDown, TrendingUp } from "lucide-react";
import { useState } from "react";
import { Bar, Card, Segmented, Stat, masteryColor } from "@/components/ui";
import { Bars, Line, PairRows, SERIES } from "@/components/charts";

type Stats = {
  minutesWeek: number;
  focusWeek: number;
  firstTryAcc: number;
  hintDep: number;
  hintTrend: number;
  calibration: number;
  retention: number | null;
  streak: number;
  daily: { day: string; date: string; minutes: number; accuracy: number | null; attempts: number }[];
  calib: { confidence: number; expected: number; actual: number | null; n: number }[];
  timeBySkill: { name: string; minutes: number }[];
  misc: { tag: string; label: string; c: number }[];
  gains: { skill: string; pre: number | null; post: number | null }[];
  totalAttempts: number;
};

const CONF = ["Guessing", "Unsure", "Fairly sure", "Certain"];

function Section({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <Card className="p-5">
      <div className="mb-4">
        <div className="text-[14.5px] font-medium">{title}</div>
        {sub && <div className="mt-0.5 text-[12.5px] text-muted">{sub}</div>}
      </div>
      {children}
    </Card>
  );
}

export function ProgressClient({ stats: s, skills, names }: { stats: Stats; skills: { id: string; name: string; p: number; status: string }[]; names: Record<string, string> }) {
  const [tab, setTab] = useState<"learning" | "habits" | "skills">("learning");
  const calLabel = s.calibration > 0.12 ? "Overconfident" : s.calibration < -0.12 ? "Underconfident" : "Well calibrated";
  const fmtDate = (d: string) => new Date(d).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="First-try accuracy" value={`${Math.round(s.firstTryAcc * 100)}%`} hint="Correct with no hints" />
        <Stat
          label="Hints per task"
          value={
            <span className="inline-flex items-center gap-2">
              {s.hintDep.toFixed(1)}
              {s.hintTrend !== 0 && (s.hintTrend < 0 ? <TrendingDown className="h-5 w-5 text-good" /> : <TrendingUp className="h-5 w-5 text-warn" />)}
            </span>
          }
          hint={s.hintTrend < 0 ? "Falling: you're getting more independent" : s.hintTrend > 0 ? "Rising vs last week" : "Average hint level"}
        />
        <Stat label="Confidence" value={calLabel} tone={calLabel === "Well calibrated" ? "good" : "warn"} hint={`Gap ${s.calibration > 0 ? "+" : ""}${Math.round(s.calibration * 100)} pts`} />
        <Stat label="This week" value={`${s.minutesWeek} min`} hint={`${s.focusWeek} min in focus mode · ${s.streak}-day streak`} />
      </div>

      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { value: "learning", label: "Learning" },
          { value: "skills", label: "Skills" },
          { value: "habits", label: "Time & habits" },
        ]}
      />

      {tab === "learning" && (
        <div className="grid gap-5 md:grid-cols-2">
          <Section title="Accuracy trend" sub="Daily % correct over the last 14 days">
            <Line data={s.daily.map((d) => ({ label: d.day, value: d.accuracy, hint: `${fmtDate(d.date)} · ${d.attempts} answers` }))} />
          </Section>
          <Section title="Learning gain" sub="Pre-test vs post-test per topic">
            {s.gains.length ? (
              <PairRows labels={["Before", "After"]} rows={s.gains.map((g) => ({ label: names[g.skill] ?? g.skill, a: g.pre == null ? null : Math.round(g.pre * 100), b: g.post == null ? null : Math.round(g.post * 100) }))} />
            ) : (
              <p className="text-[13px] text-muted">Take a pre-test in Practice to start measuring.</p>
            )}
          </Section>
          <Section title="Calibration" sub="How often you were right at each confidence level. Matching bars mean you know what you know.">
            <PairRows delta={false} labels={["Expected", "Actual"]} rows={s.calib.map((c) => ({ label: `${CONF[c.confidence - 1]} (${c.n})`, a: c.expected, b: c.actual }))} />
          </Section>
          <Section title="Patterns to watch" sub="Mistakes you've made more than once. The tutor reminds you about these.">
            {s.misc.length ? (
              <div className="space-y-2.5">
                {s.misc.map((m) => (
                  <div key={m.tag} className="flex items-center gap-3">
                    <span className="flex-1 text-[13.5px]">{m.label}</span>
                    <span className="text-[12px] text-muted">{m.c}×</span>
                    <div className="w-24">
                      <Bar value={m.c / Math.max(...s.misc.map((x) => x.c))} color={SERIES[0]} />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[13px] text-muted">No repeated mistakes. Nice!</p>
            )}
            {s.retention != null && (
              <div className="mt-5 border-t border-line-soft pt-4 text-[13px] text-muted">
                Retention on spaced reviews: <span className="font-medium text-fg">{Math.round(s.retention * 100)}%</span> remembered
              </div>
            )}
          </Section>
        </div>
      )}

      {tab === "skills" && (
        <Section title="Mastery by skill" sub="Estimated with Bayesian Knowledge Tracing from every attempt">
          <div className="space-y-3.5">
            {[...skills]
              .sort((a, b) => b.p - a.p)
              .map((k) => (
                <div key={k.id} className="flex items-center gap-4">
                  <span className="w-40 shrink-0 truncate text-[13.5px]">{k.name}</span>
                  {k.status === "locked" ? (
                    <span className="flex flex-1 items-center gap-1.5 text-[12px] text-faint">
                      <Lock className="h-3 w-3" /> Locked
                    </span>
                  ) : (
                    <>
                      <Bar value={k.p} className="h-2 flex-1" />
                      <span className="w-10 text-right text-[12.5px] tabular-nums text-muted">{Math.round(k.p * 100)}%</span>
                      <span className="hidden w-20 text-[11.5px] sm:block" style={{ color: masteryColor(k.p) }}>
                        {k.p >= 0.8 ? "Strong" : k.p >= 0.5 ? "Developing" : "Needs work"}
                      </span>
                    </>
                  )}
                </div>
              ))}
          </div>
        </Section>
      )}

      {tab === "habits" && (
        <div className="grid gap-5 md:grid-cols-2">
          <Section title="Active study time" sub="Minutes per day. Only time with real activity counts.">
            <Bars data={s.daily.map((d) => ({ label: d.day, value: d.minutes, hint: fmtDate(d.date) }))} unit=" min" />
          </Section>
          <Section title="Time by topic" sub="Where your study time went">
            <div className="space-y-3">
              {s.timeBySkill.slice(0, 7).map((t) => (
                <div key={t.name} className="flex items-center gap-3">
                  <span className="w-36 shrink-0 truncate text-[13px]">{t.name}</span>
                  <Bar value={t.minutes / Math.max(1, ...s.timeBySkill.map((x) => x.minutes))} color={SERIES[1]} className="flex-1" />
                  <span className="w-14 text-right text-[12px] tabular-nums text-muted">{t.minutes}m</span>
                </div>
              ))}
            </div>
            <p className="mt-5 text-[12px] text-faint">Time is context, not a score. Mastery and retention show whether the time worked.</p>
          </Section>
        </div>
      )}
    </div>
  );
}
