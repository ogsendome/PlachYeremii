"use client";
import { ArrowUp, Database, RotateCcw, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { streamText } from "@/lib/client";
import { Markdown } from "@/components/Markdown";
import { Dots } from "@/components/ui";

type M = { role: "user" | "assistant"; content: string };

export function AskClient({ classId, className, sampleStudent, initialQ }: { classId: string; className: string; sampleStudent: string; initialQ: string | null }) {
  const [msgs, setMsgs] = useState<M[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const bottom = useRef<HTMLDivElement>(null);
  const asked = useRef(false);

  const suggestions = [
    "What should I re-teach on Monday, and how?",
    "Which students need a small-group session this week?",
    `How is ${sampleStudent} doing?`,
    "Plan a 15-minute activity for the off-by-one misconception",
    "What are students saying in their exit tickets?",
  ];

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [msgs]);

  const ask = async (q?: string) => {
    const question = (q ?? input).trim();
    if (!question || busy) return;
    setInput("");
    setErr(null);
    const history = msgs;
    setMsgs([...history, { role: "user", content: question }, { role: "assistant", content: "" }]);
    setBusy(true);
    try {
      await streamText("/api/teacher/ask", { question, history, classId }, (full) =>
        setMsgs((m) => {
          const c = [...m];
          c[c.length - 1] = { role: "assistant", content: full };
          return c;
        }),
      );
    } catch (e) {
      setErr((e as Error).message);
      setMsgs(history);
      setInput(question);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (initialQ && !asked.current) {
      asked.current = true;
      ask(initialQ);
    }
  }, [initialQ]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="mx-auto flex h-[calc(100dvh-9.5rem)] max-w-3xl flex-col lg:h-[calc(100dvh-4.5rem)]">
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-[12.5px] text-muted">
          <Database className="h-3.5 w-3.5" /> Answers from {className}'s aggregated data: mastery, misconceptions, assignments, exit tickets. Never from raw chats.
        </div>
        {msgs.length > 0 && (
          <button onClick={() => setMsgs([])} className="rounded-lg p-2 text-muted hover:bg-surface-2 hover:text-fg" title="New conversation">
            <RotateCcw className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="-mx-2 flex-1 overflow-y-auto px-2">
        {msgs.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center pb-10 text-center animate-fade-in">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft">
              <Sparkles className="h-6 w-6 text-accent-strong" />
            </div>
            <h2 className="text-2xl font-semibold tracking-tight">Ask about your class</h2>
            <p className="mt-2 max-w-md text-[14.5px] text-muted">Get answers you can act on: who's struggling, why, and what to do about it tomorrow.</p>
            <div className="mt-7 flex w-full max-w-lg flex-col gap-2">
              {suggestions.map((s) => (
                <button key={s} onClick={() => ask(s)} className="rounded-xl border border-line bg-surface px-4 py-3 text-left text-[13.5px] text-fg-soft transition-colors hover:border-accent/40 hover:text-fg">
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-6 py-4">
            {msgs.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="flex justify-end">
                  <div className="max-w-[85%] rounded-2xl rounded-br-md bg-surface-3 px-4 py-2.5 text-[14.5px]">{m.content}</div>
                </div>
              ) : (
                <div key={i} className="flex gap-3">
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-accent-soft">
                    <Sparkles className="h-4 w-4 text-accent-strong" />
                  </div>
                  <div className="min-w-0 flex-1">{m.content ? <Markdown>{m.content}</Markdown> : <Dots />}</div>
                </div>
              ),
            )}
            <div ref={bottom} />
          </div>
        )}
      </div>

      <div className="pt-3">
        {err && <div className="mb-2 rounded-lg bg-bad-soft px-3 py-2 text-[13px] text-bad">{err}</div>}
        <div className="flex items-end gap-2 rounded-2xl border border-line bg-surface p-2 focus-within:border-accent/50">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                ask();
              }
            }}
            rows={1}
            placeholder="Ask anything about your class…"
            className="max-h-40 flex-1 resize-none bg-transparent px-2.5 py-2 text-[14.5px] placeholder:text-faint focus:outline-none"
          />
          <button onClick={() => ask()} disabled={!input.trim() || busy} className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white disabled:bg-surface-3 disabled:text-faint" aria-label="Send">
            <ArrowUp className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>
    </div>
  );
}
