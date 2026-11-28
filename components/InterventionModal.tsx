"use client";
import { CheckCircle2, Clock, Send, Users, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";
import { Badge, Button, Dots, Modal } from "./ui";

type Plan = {
  title: string;
  why_it_happens: string;
  mini_lesson: { minutes: number; step: string; detail: string }[];
  worked_example: { problem: string; steps: string[]; code: string | null };
  contrast_pair: { wrong: string; right: string; question: string };
  exit_ticket: { type: string; prompt: string; options: { text: string; tag: string | null }[]; answer: string; explanation: string }[];
  small_group_tip: string;
  tag: string;
  label: string;
  skillId: string;
  students: string[];
};

export function InterventionModal({ tag, classId, onClose }: { tag: string | null; classId: string; onClose: () => void }) {
  const [plan, setPlan] = useState<Plan | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [pushing, setPushing] = useState(false);
  const [pushed, setPushed] = useState(false);

  useEffect(() => {
    if (!tag) return;
    setPlan(null);
    setErr(null);
    setPushed(false);
    api<Plan>("/api/teacher/intervention", { tag, classId })
      .then(setPlan)
      .catch((e) => setErr(e.message));
  }, [tag, classId]);

  const push = async () => {
    if (!plan) return;
    setPushing(true);
    try {
      await api("/api/teacher/push", { classId, title: `Exit ticket · ${plan.label}`, skillId: plan.skillId, questions: plan.exit_ticket });
      setPushed(true);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setPushing(false);
    }
  };

  const copy = () => {
    if (!plan) return;
    const txt = [
      plan.title,
      "",
      `Why: ${plan.why_it_happens}`,
      "",
      "Mini-lesson:",
      ...plan.mini_lesson.map((s) => `- (${s.minutes} min) ${s.step}: ${s.detail}`),
      "",
      `Worked example: ${plan.worked_example.problem}`,
      ...plan.worked_example.steps.map((s, i) => `${i + 1}. ${s}`),
      "",
      "Exit ticket:",
      ...plan.exit_ticket.map((q, i) => `${i + 1}. ${q.prompt}`),
    ].join("\n");
    navigator.clipboard.writeText(txt);
  };

  return (
    <Modal open={!!tag} onClose={onClose} title={plan?.title ?? "Planning an intervention"} wide>
      {err && <p className="text-sm text-bad">{err}</p>}
      {!plan && !err && (
        <div className="flex flex-col items-center gap-3 py-16 text-[13px] text-muted">
          <Dots /> Designing a mini-lesson from your class data…
        </div>
      )}
      {plan && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="warn">{plan.label}</Badge>
            <span className="inline-flex items-center gap-1 text-[12.5px] text-muted">
              <Users className="h-3.5 w-3.5" /> {plan.students.length} students: {plan.students.slice(0, 6).join(", ")}
              {plan.students.length > 6 ? "…" : ""}
            </span>
          </div>
          <p className="text-[14px] text-fg-soft">{plan.why_it_happens}</p>

          <div>
            <div className="mb-3 text-[12px] font-medium uppercase tracking-[0.08em] text-muted">Mini-lesson · {plan.mini_lesson.reduce((a, s) => a + s.minutes, 0)} min</div>
            <div className="space-y-2">
              {plan.mini_lesson.map((s, i) => (
                <div key={i} className="flex gap-3 rounded-xl border border-line-soft p-3">
                  <span className="inline-flex h-6 shrink-0 items-center gap-1 rounded-md bg-surface-2 px-2 text-[11.5px] text-muted">
                    <Clock className="h-3 w-3" /> {s.minutes}′
                  </span>
                  <div>
                    <div className="text-[13.5px] font-medium">{s.step}</div>
                    <div className="text-[13px] text-muted">{s.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-line-soft p-4">
              <div className="mb-2 text-[12px] font-medium text-muted">Worked example</div>
              <div className="text-[13.5px]">{plan.worked_example.problem}</div>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-[13px] text-fg-soft">
                {plan.worked_example.steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
              {plan.worked_example.code && <pre className="mt-3 overflow-x-auto rounded-lg bg-bg-soft p-3 font-mono text-[12px]">{plan.worked_example.code}</pre>}
            </div>
            <div className="rounded-xl border border-line-soft p-4">
              <div className="mb-2 text-[12px] font-medium text-muted">Contrast pair</div>
              <div className="whitespace-pre-wrap rounded-lg bg-bad-soft p-2.5 font-mono text-[12px]">✗ {plan.contrast_pair.wrong}</div>
              <div className="mt-2 whitespace-pre-wrap rounded-lg bg-good-soft p-2.5 font-mono text-[12px]">✓ {plan.contrast_pair.right}</div>
              <div className="mt-3 text-[13px] text-fg-soft">Ask: “{plan.contrast_pair.question}”</div>
            </div>
          </div>

          <div>
            <div className="mb-3 text-[12px] font-medium uppercase tracking-[0.08em] text-muted">Exit ticket · 3 questions</div>
            <div className="space-y-2">
              {plan.exit_ticket.map((q, i) => (
                <div key={i} className="rounded-xl border border-line-soft p-3 text-[13px]">
                  <div className="font-medium">
                    {i + 1}. {q.prompt}
                  </div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {q.options.map((o) => (
                      <span key={o.text} className={o.text === q.answer ? "rounded-md bg-good-soft px-2 py-0.5 text-good" : "rounded-md bg-surface-2 px-2 py-0.5 text-muted"}>
                        {o.text}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {plan.small_group_tip && <div className="rounded-xl bg-accent-soft px-4 py-3 text-[13px] text-fg-soft">👥 Small group: {plan.small_group_tip}</div>}

          <div className="flex flex-wrap justify-end gap-2 border-t border-line-soft pt-4">
            <Button variant="ghost" onClick={copy}>
              <Copy className="h-4 w-4" /> Copy plan
            </Button>
            {pushed ? (
              <Button variant="good" disabled>
                <CheckCircle2 className="h-4 w-4" /> Sent to students
              </Button>
            ) : (
              <Button onClick={push} loading={pushing}>
                <Send className="h-4 w-4" /> Send exit ticket to class
              </Button>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
