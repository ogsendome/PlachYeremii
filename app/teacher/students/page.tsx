import Link from "next/link";
import { NoClass } from "@/components/NoClass";
import { ArrowRight, Hand } from "lucide-react";
import { teacherContext } from "@/lib/teacher";
import { classOverview } from "@/lib/queries";
import { Avatar, Badge, Bar, Card, PageHeader } from "@/components/ui";
import { DAY } from "@/lib/constants";

export const dynamic = "force-dynamic";

function ago(t: number) {
  if (!t) return "never";
  const d = Math.floor((Date.now() - t) / DAY);
  return d <= 0 ? "today" : d === 1 ? "yesterday" : `${d} days ago`;
}

export default async function Students() {
  const { classId, cls } = await teacherContext();
  if (!classId) return <NoClass page="Your students" />;
  const o = classOverview(classId);
  const helpBy = new Set(o.help.map((h) => h.student_id));
  const rows = [...o.students].sort((a, b) => Number(helpBy.has(b.id)) - Number(helpBy.has(a.id)) || b.flags.length - a.flags.length || a.name.localeCompare(b.name));
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="Students" subtitle={`${cls?.name} · ${o.students.length} students. Sorted so the ones who need you come first.`} />
      <Card className="overflow-hidden">
        <div className="hidden grid-cols-[minmax(0,1.6fr)_1fr_90px_90px_100px_24px] gap-4 border-b border-line-soft px-5 py-3 text-[11.5px] font-medium uppercase tracking-wider text-faint md:grid">
          <span>Student</span>
          <span>Avg mastery</span>
          <span>Accuracy 7d</span>
          <span>Hints/task</span>
          <span>Last active</span>
          <span />
        </div>
        <div className="divide-y divide-line-soft">
          {rows.map((s) => (
            <Link key={s.id} href={`/teacher/students/${s.id}`} className="group grid grid-cols-[1fr_auto] items-center gap-4 px-5 py-3.5 hover:bg-surface-2 md:grid-cols-[minmax(0,1.6fr)_1fr_90px_90px_100px_24px]">
              <div className="flex min-w-0 items-center gap-3">
                <Avatar name={s.name} color={s.color} size={30} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[14px] font-medium">
                    {s.name}
                    {helpBy.has(s.id) && (
                      <Badge tone="warn">
                        <Hand className="h-3 w-3" /> Help
                      </Badge>
                    )}
                  </div>
                  {s.flags.length > 0 && <div className="truncate text-[11.5px] text-warn">{s.flags.join(" · ")}</div>}
                </div>
              </div>
              <div className="hidden items-center gap-2 md:flex">
                <Bar value={s.avg} className="flex-1" />
                <span className="w-9 text-right text-[12px] tabular-nums text-muted">{Math.round(s.avg * 100)}%</span>
              </div>
              <span className="hidden text-[13px] tabular-nums text-fg-soft md:block">{s.recentAcc == null ? "–" : `${Math.round(s.recentAcc * 100)}%`}</span>
              <span className={`hidden text-[13px] tabular-nums md:block ${s.hintDep > 1.8 ? "text-warn" : "text-fg-soft"}`}>{s.hintDep.toFixed(1)}</span>
              <span className="hidden text-[12.5px] text-muted md:block">{ago(s.lastActive)}</span>
              <ArrowRight className="h-4 w-4 text-faint group-hover:text-fg" />
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}
