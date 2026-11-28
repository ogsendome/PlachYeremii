"use client";
import clsx from "clsx";
import { ArrowLeft, ArrowRight, CheckCircle2, CircleHelp, CircleX, Brain, StickyNote } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Markdown } from "./Markdown";
import { Button, Textarea } from "./ui";

export type Slide = {
  kind: "intro" | "content" | "check" | "recall";
  title: string;
  bullets?: string[];
  code?: string | null;
  notes?: string | null;
  question?: { prompt: string; options: string[]; answer: string; explanation: string } | null;
};

export function DeckPlayer({ title, slides, showNotes }: { title: string; slides: Slide[]; showNotes?: boolean }) {
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [texts, setTexts] = useState<Record<number, string>>({});
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});
  const s = slides[i];
  const gated = s?.kind === "check" && !answers[i];
  const keyIdeas = slides.filter((x) => x.kind === "content").map((x) => x.title);

  const go = useCallback((d: number) => setI((x) => Math.max(0, Math.min(slides.length - 1, x + d))), [slides.length]);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "TEXTAREA") return;
      if (e.key === "ArrowRight" && !gated) go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [go, gated]);

  if (!s) return null;
  const score = slides.reduce((a, x, k) => a + (x.kind === "check" && x.question && answers[k] === x.question.answer ? 1 : 0), 0);
  const checks = slides.filter((x) => x.kind === "check").length;

  return (
    <div>
      <div className="mb-4 flex items-center gap-1.5">
        {slides.map((x, k) => (
          <button
            key={k}
            onClick={() => (k <= i || !slides.slice(i, k).some((y, q) => y.kind === "check" && !answers[i + q])) && setI(k)}
            className={clsx("h-1.5 flex-1 rounded-full transition-colors", k === i ? "bg-accent" : k < i ? "bg-accent/40" : x.kind === "check" ? "bg-warn/30" : "bg-surface-3")}
            aria-label={`Slide ${k + 1}`}
          />
        ))}
      </div>

      <div key={i} className="relative min-h-[420px] rounded-3xl border border-line bg-surface p-7 animate-fade-in sm:p-10">
        <div className="mb-4 flex items-center gap-2 text-[11.5px] uppercase tracking-wider text-faint">
          {s.kind === "check" ? (
            <>
              <CircleHelp className="h-3.5 w-3.5 text-warn" /> Check yourself
            </>
          ) : s.kind === "recall" || s.kind === "intro" ? (
            <>
              <Brain className="h-3.5 w-3.5 text-accent-strong" /> {s.kind === "intro" ? "Warm-up" : "Recall"}
            </>
          ) : (
            <>
              {i + 1} / {slides.length}
            </>
          )}
        </div>
        <h2 className="text-[26px] font-semibold leading-tight tracking-tight">{s.title}</h2>

        {s.kind === "content" && (
          <>
            {s.bullets && (
              <ul className="mt-6 space-y-3">
                {s.bullets.map((b, k) => (
                  <li key={k} className="flex gap-3 text-[16px] leading-relaxed text-fg-soft">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <Markdown className="text-[16px]">{b}</Markdown>
                  </li>
                ))}
              </ul>
            )}
            {s.code && (
              <pre className="mt-6 overflow-x-auto rounded-xl border border-line bg-bg-soft p-4 font-mono text-[13px] text-fg-soft">
                <code>{s.code}</code>
              </pre>
            )}
            {s.notes && !showNotes && <div className="mt-6 rounded-xl bg-accent-soft px-4 py-3 text-[13.5px] text-fg-soft">💭 {s.notes}</div>}
          </>
        )}

        {(s.kind === "intro" || s.kind === "recall") && (
          <div className="mt-6 space-y-3">
            {s.bullets?.map((b, k) => (
              <Markdown key={k} className="text-[15px] text-fg-soft">
                {b}
              </Markdown>
            ))}
            <Textarea rows={4} placeholder={s.kind === "intro" ? "Write what you already know (it's fine if it's not much)…" : "Write the key ideas from memory…"} value={texts[i] ?? ""} onChange={(e) => setTexts((t) => ({ ...t, [i]: e.target.value }))} />
            {s.kind === "recall" && (
              <>
                {!revealed[i] ? (
                  <Button variant="secondary" size="sm" disabled={!(texts[i] ?? "").trim()} onClick={() => setRevealed((r) => ({ ...r, [i]: true }))}>
                    Compare with the key ideas
                  </Button>
                ) : (
                  <div className="rounded-xl border border-line bg-bg-soft p-4 animate-fade-in">
                    <div className="mb-2 text-[12px] text-muted">Key ideas from this lesson</div>
                    <ul className="space-y-1 text-[14px]">
                      {keyIdeas.map((k) => (
                        <li key={k}>• {k}</li>
                      ))}
                    </ul>
                    {checks > 0 && (
                      <div className="mt-3 text-[12.5px] text-muted">
                        Check questions: {score}/{checks} correct
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {s.kind === "check" && s.question && (
          <div className="mt-6">
            <Markdown className="text-[16px]">{s.question.prompt}</Markdown>
            <div className="mt-4 space-y-2">
              {s.question.options.map((o) => {
                const picked = answers[i] === o;
                const done = !!answers[i];
                const right = o === s.question!.answer;
                return (
                  <button
                    key={o}
                    disabled={done}
                    onClick={() => setAnswers((a) => ({ ...a, [i]: o }))}
                    className={clsx(
                      "flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-[14.5px] transition-colors",
                      done && right ? "border-good/60 bg-good-soft" : done && picked ? "border-bad/60 bg-bad-soft" : "border-line hover:bg-surface-2",
                    )}
                  >
                    <span className="flex-1">{o}</span>
                    {done && right && <CheckCircle2 className="h-4 w-4 text-good" />}
                    {done && picked && !right && <CircleX className="h-4 w-4 text-bad" />}
                  </button>
                );
              })}
            </div>
            {answers[i] && <p className="mt-4 text-[13.5px] text-muted animate-fade-in">{s.question.explanation}</p>}
          </div>
        )}

        {showNotes && s.notes && (
          <div className="mt-8 flex gap-2 rounded-xl border border-dashed border-line px-4 py-3 text-[13px] text-muted">
            <StickyNote className="mt-0.5 h-4 w-4 shrink-0" /> <span>Speaker notes: {s.notes}</span>
          </div>
        )}
      </div>

      <div className="mt-4 flex items-center justify-between">
        <Button variant="ghost" onClick={() => go(-1)} disabled={i === 0}>
          <ArrowLeft className="h-4 w-4" /> Back
        </Button>
        <span className="text-[12px] text-faint">{gated ? "Answer to continue" : title}</span>
        <Button onClick={() => go(1)} disabled={gated || i === slides.length - 1}>
          Next <ArrowRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
