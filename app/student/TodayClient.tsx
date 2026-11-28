"use client";
import { Sparkles, UserPlus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";
import { Button, Card, Input, Dots } from "@/components/ui";
import { Markdown } from "@/components/Markdown";

export function WeeklySummary() {
  const [text, setText] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const load = async () => {
    setBusy(true);
    setErr(null);
    try {
      setText((await api<{ text: string }>("/api/student/summary", {})).text);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Sparkles className="h-[18px] w-[18px] text-accent-strong" />
          <div>
            <div className="text-[14.5px] font-medium">Your week in review</div>
            <div className="text-[12.5px] text-muted">An AI summary of how you're learning, not just how much</div>
          </div>
        </div>
        {!text && (
          <Button variant="secondary" size="sm" onClick={load} loading={busy}>
            {busy ? "Thinking" : "Generate"}
          </Button>
        )}
      </div>
      {busy && !text && (
        <div className="mt-4">
          <Dots />
        </div>
      )}
      {text && <Markdown className="mt-4 border-t border-line-soft pt-4">{text}</Markdown>}
      {err && <p className="mt-3 text-sm text-bad">{err}</p>}
    </Card>
  );
}

export function JoinClass() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const join = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const r = await api<{ name: string; already?: boolean }>("/api/classes/join", { code });
      setMsg({ ok: true, text: r.already ? `You're already in ${r.name}.` : `Joined ${r.name}!` });
      router.refresh();
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card className="mb-8 p-5">
      <div className="mb-3 flex items-center gap-2 text-[14.5px] font-medium">
        <UserPlus className="h-[18px] w-[18px] text-accent-strong" /> Join a class
      </div>
      <div className="flex gap-2">
        <Input placeholder="Class code, e.g. PY3M8D" value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} className="font-mono tracking-widest" onKeyDown={(e) => e.key === "Enter" && code && join()} />
        <Button onClick={join} loading={busy} disabled={!code.trim()}>
          Join
        </Button>
      </div>
      {msg && <p className={`mt-2 text-sm ${msg.ok ? "text-good" : "text-bad"}`}>{msg.text}</p>}
    </Card>
  );
}
