"use client";
import Link from "next/link";
import { useState } from "react";

/** Sequential single-hue ramp (violet) for mastery magnitude; empty = not started. */
export function heat(p: number | null) {
  if (p == null) return "transparent";
  const a = 0.1 + p * 0.9;
  return `rgba(139,123,255,${a.toFixed(2)})`;
}

export function Heatmap({
  skills,
  students,
}: {
  skills: { id: string; name: string }[];
  students: { id: string; name: string; mastery: Record<string, number | null>; avg: number }[];
}) {
  const [hover, setHover] = useState<{ s: string; k: string } | null>(null);
  const [sort, setSort] = useState<"avg" | "name">("avg");
  const rows = [...students].sort((a, b) => (sort === "avg" ? a.avg - b.avg : a.name.localeCompare(b.name)));
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-[11.5px] text-muted">
          <span>0%</span>
          <div className="h-2 w-28 rounded-full" style={{ background: "linear-gradient(90deg, rgba(139,123,255,.1), rgba(139,123,255,1))" }} />
          <span>100%</span>
          <span className="ml-3 inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[3px] border border-dashed border-line" /> not started
          </span>
        </div>
        <button onClick={() => setSort((s) => (s === "avg" ? "name" : "avg"))} className="text-[12px] text-muted hover:text-fg">
          Sort: {sort === "avg" ? "lowest mastery first" : "name"}
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-separate" style={{ borderSpacing: 2 }}>
          <thead>
            <tr>
              <th className="sticky left-0 z-10 bg-surface" />
              {skills.map((k) => (
                <th key={k.id} className="px-1 pb-2 text-[11px] font-medium text-muted" style={{ minWidth: 64 }}>
                  <div className="truncate">{k.name}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((s) => (
              <tr key={s.id}>
                <td className="sticky left-0 z-10 bg-surface pr-3">
                  <Link href={`/teacher/students/${s.id}`} className="block truncate whitespace-nowrap text-[12.5px] text-fg-soft hover:text-fg" style={{ maxWidth: 150 }}>
                    {s.name}
                  </Link>
                </td>
                {skills.map((k) => {
                  const v = s.mastery[k.id];
                  const on = hover?.s === s.id && hover?.k === k.id;
                  return (
                    <td key={k.id} className="relative p-0" onMouseEnter={() => setHover({ s: s.id, k: k.id })} onMouseLeave={() => setHover(null)}>
                      <div
                        className="flex h-7 items-center justify-center rounded-[5px] text-[10.5px] tabular-nums transition-transform"
                        style={{
                          background: heat(v),
                          border: v == null ? "1px dashed #2a2f3e" : "none",
                          color: v != null && v > 0.55 ? "#fff" : "#7d8599",
                          transform: on ? "scale(1.12)" : undefined,
                        }}
                      >
                        {on && v != null ? Math.round(v * 100) : ""}
                      </div>
                      {on && (
                        <div className="pointer-events-none absolute bottom-full left-1/2 z-20 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-lg border border-line bg-surface-3 px-2.5 py-1.5 text-[11.5px] shadow-xl">
                          <span className="font-medium">{s.name}</span> <span className="text-muted">· {k.name} · {v == null ? "not started" : `${Math.round(v * 100)}%`}</span>
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
