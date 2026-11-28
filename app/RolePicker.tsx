"use client";
import { GraduationCap, Presentation, ArrowRight, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";

export function RolePicker() {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const go = async (role: "student" | "teacher", blank = false) => {
    setBusy(blank ? `blank-${role}` : role);
    setErr(null);
    try {
      const r = await api<{ redirect: string }>("/api/auth/login", { role, blank });
      router.push(r.redirect);
      router.refresh();
    } catch (e) {
      setErr((e as Error).message);
      setBusy(null);
    }
  };
  const opts = [
    { role: "student" as const, icon: GraduationCap, title: "I'm a student", text: "Continue as Alex · Python Foundations" },
    { role: "teacher" as const, icon: Presentation, title: "I'm a teacher", text: "Continue as Ms. Novak · class 10B" },
  ];
  return (
    <div className="mt-10 w-full animate-rise" style={{ animationDelay: "120ms" }}>
      <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
        {opts.map(({ role, icon: Icon, title, text }) => (
          <button
            key={role}
            onClick={() => go(role)}
            disabled={!!busy}
            className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 text-left transition-all hover:-translate-y-0.5 hover:border-accent/50 hover:bg-surface-2 disabled:opacity-60"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-strong">
              <Icon className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-semibold">{title}</div>
              <div className="mt-0.5 truncate text-[13px] text-muted">{text}</div>
            </div>
            {busy === role ? <Loader2 className="h-5 w-5 animate-spin text-muted" /> : <ArrowRight className="h-5 w-5 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-fg" />}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[13px] text-muted">
        <span>Or start from scratch with an empty account:</span>
        {(["student", "teacher"] as const).map((role) => (
          <button
            key={role}
            onClick={() => go(role, true)}
            disabled={!!busy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-fg-soft transition-colors hover:border-accent/50 hover:text-fg disabled:opacity-60"
          >
            {busy === `blank-${role}` && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Blank {role}
          </button>
        ))}
      </div>
      {err && <p className="mt-3 text-sm text-bad">{err}</p>}
      <p className="mt-4 text-xs text-faint">Demo mode: no sign-up needed. The main buttons open accounts with a seeded class; blank accounts have no classes or history.</p>
    </div>
  );
}
