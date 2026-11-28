"use client";
import clsx from "clsx";
import { Loader2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { createPortal } from "react-dom";

export { clsx };

type BtnVariant = "primary" | "secondary" | "ghost" | "danger" | "good";
const btnBase =
  "inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-150 disabled:opacity-45 disabled:pointer-events-none select-none whitespace-nowrap active:scale-[0.98]";
const btnVariant: Record<BtnVariant, string> = {
  primary: "bg-accent text-white hover:bg-accent-strong shadow-sm border border-accent/20",
  secondary: "bg-white text-fg border border-line hover:bg-surface-3 hover:border-accent/50",
  ghost: "text-fg-soft hover:text-fg hover:bg-surface",
  danger: "bg-bad-soft text-bad border border-bad/25 hover:bg-bad/20",
  good: "bg-good-soft text-good border border-good/25 hover:bg-good/15",
};
const btnSize = { sm: "h-8 px-3 text-[13px]", md: "h-10 px-4 text-sm", lg: "h-12 px-6 text-[15px]", icon: "h-9 w-9" };

export function Button({
  variant = "primary",
  size = "md",
  loading,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: BtnVariant; size?: keyof typeof btnSize; loading?: boolean }) {
  return (
    <button className={clsx(btnBase, btnVariant[variant], btnSize[size], className)} disabled={loading || rest.disabled} {...rest}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

export function LinkButton({ href, variant = "primary", size = "md", className, children }: { href: string; variant?: BtnVariant; size?: keyof typeof btnSize; className?: string; children: ReactNode }) {
  return (
    <Link href={href} className={clsx(btnBase, btnVariant[variant], btnSize[size], className)}>
      {children}
    </Link>
  );
}

export function Card({ className, children, ...rest }: { className?: string; children: ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={clsx("rounded-lg border border-line bg-white", className)} {...rest}>
      {children}
    </div>
  );
}

export function Badge({ tone = "neutral", children, className }: { tone?: "neutral" | "accent" | "good" | "warn" | "bad" | "info"; children: ReactNode; className?: string }) {
  const tones = {
    neutral: "bg-surface-3 text-fg-soft border border-line",
    accent: "bg-good-soft text-accent border border-accent/25",
    good: "bg-good-soft text-good border border-good/25",
    warn: "bg-warn-soft text-warn border border-warn/25",
    bad: "bg-bad-soft text-bad border border-bad/25",
    info: "bg-info-soft text-info border border-info/25",
  };
  return <span className={clsx("inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11.5px] font-medium", tones[tone], className)}>{children}</span>;
}

export function masteryColor(p: number | null | undefined) {
  if (p == null) return "#dcd8d0";
  if (p >= 0.8) return "#2d5a43";
  if (p >= 0.6) return "#5a7f68";
  if (p >= 0.4) return "#b59f39";
  if (p >= 0.2) return "#c77f3d";
  return "#ba1a1a";
}

export function Ring({ value, size = 56, stroke = 5, color, children }: { value: number; size?: number; stroke?: number; color?: string; children?: ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#e5e2dc" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={color ?? masteryColor(v)}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v)}
          style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(.2,.7,.2,1)" }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center text-xs font-semibold">{children}</div>
    </div>
  );
}

export function Bar({ value, color, className }: { value: number; color?: string; className?: string }) {
  return (
    <div className={clsx("h-1.5 w-full overflow-hidden rounded-full bg-surface-3 border border-line", className)}>
      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, background: color ?? masteryColor(value) }} />
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return <Loader2 className={clsx("h-4 w-4 animate-spin text-muted", className)} />;
}

export function Dots() {
  return (
    <span className="inline-flex gap-1">
      {[0, 1, 2].map((i) => (
        <span key={i} className="h-1.5 w-1.5 rounded-full bg-muted animate-pulse-soft" style={{ animationDelay: `${i * 0.18}s` }} />
      ))}
    </span>
  );
}

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!open || !mounted) return null;
  // Portal to <body> so dialogs opened from sticky/transformed containers (e.g. the sidebar) sit above everything.
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 backdrop-blur-sm animate-fade-in sm:items-center sm:p-6" onMouseDown={onClose}>
      <div
        className={clsx("max-h-[92vh] w-full overflow-y-auto rounded-lg border border-line bg-white p-6 shadow-lg animate-rise sm:rounded-lg", wide ? "sm:max-w-3xl" : "sm:max-w-lg")}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="text-lg font-semibold">{title}</div>
          <button onClick={onClose} className="rounded-lg p-1 text-muted hover:bg-surface hover:text-fg" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function PageHeader({ title, subtitle, action, eyebrow }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <div className="mb-1.5 text-[12px] font-medium uppercase tracking-[0.08em] text-muted">{eyebrow}</div>}
        <h1 className="text-[26px] font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-[14.5px] text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function Empty({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line px-6 py-14 text-center">
      {icon && <div className="mb-3 text-faint">{icon}</div>}
      <div className="font-medium">{title}</div>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Segmented<T extends string>({ value, onChange, options, className }: { value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode }[]; className?: string }) {
  return (
    <div className={clsx("inline-flex rounded-lg border border-line bg-surface p-1", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          onClick={() => onChange(o.value)}
          className={clsx("rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors", value === o.value ? "bg-white text-fg border border-line shadow-sm" : "text-muted hover:text-fg")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Avatar({ name, color, size = 32 }: { name: string; color?: string; size?: number }) {
  const initials = name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");
  return (
    <div className="flex shrink-0 items-center justify-center rounded-full font-semibold text-white" style={{ width: size, height: size, background: color ?? "#1b4332", fontSize: size * 0.38 }}>
      {initials}
    </div>
  );
}

export function Stat({ label, value, hint, tone }: { label: string; value: ReactNode; hint?: ReactNode; tone?: "good" | "warn" | "bad" }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <div className="text-[12.5px] text-muted">{label}</div>
      <div className={clsx("mt-1 text-2xl font-semibold tracking-tight", tone === "good" && "text-good", tone === "warn" && "text-warn", tone === "bad" && "text-bad")}>{value}</div>
      {hint && <div className="mt-1 text-[12px] text-faint">{hint}</div>}
    </div>
  );
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={clsx("w-full resize-none rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm text-fg placeholder:text-faint focus:border-accent focus:border-2 focus:outline-none", props.className)}
    />
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={clsx("h-10 w-full rounded-lg border border-line bg-white px-3.5 text-sm text-fg placeholder:text-faint focus:border-accent focus:border-2 focus:outline-none", props.className)}
    />
  );
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={clsx("h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-fg focus:border-accent focus:border-2 focus:outline-none", props.className)}
    />
  );
}

export function Tip({ children }: { children: ReactNode }) {
  return <div className="rounded-lg border border-accent/25 bg-good-soft px-4 py-3 text-[13px] leading-relaxed text-accent">{children}</div>;
}
