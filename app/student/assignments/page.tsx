import Link from "next/link";
import { ArrowRight, CheckCircle2, Circle, CircleDot, MessageCircleQuestion } from "lucide-react";
import { requireUser, studentClassId } from "@/lib/session";
import { studentAssignments } from "@/lib/student";
import { all } from "@/lib/db";
import { DAY } from "@/lib/constants";
import { Badge, Card, Empty, PageHeader } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function Assignments() {
  const user = await requireUser("student");
  const classId = studentClassId(user.id);
  const list = classId ? studentAssignments(user.id, classId) : [];
  const skills = new Map(classId ? all<{ id: string; name: string }>("SELECT id, name FROM skills WHERE class_id = ?", classId).map((s) => [s.id, s.name]) : []);
  const todo = list.filter((a) => a.status !== "completed");
  const done = list.filter((a) => a.status === "completed");

  const Row = ({ a }: { a: (typeof list)[number] }) => {
    const days = Math.ceil((a.due_at - Date.now()) / DAY);
    const Icon = a.status === "completed" ? CheckCircle2 : a.status === "in_progress" ? CircleDot : Circle;
    return (
      <Link href={`/student/assignments/${a.id}`} className="group flex items-center gap-4 px-5 py-4 transition-colors first:rounded-t-2xl last:rounded-b-2xl hover:bg-surface-2">
        <Icon className={`h-5 w-5 shrink-0 ${a.status === "completed" ? "text-good" : a.status === "in_progress" ? "text-accent-strong" : "text-faint"}`} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[15px] font-medium">{a.title}</span>
            {a.policy === "socratic-only" && (
              <Badge tone="info">
                <MessageCircleQuestion className="h-3 w-3" /> Socratic only
              </Badge>
            )}
          </div>
          <div className="mt-0.5 truncate text-[13px] text-muted">{a.summary}</div>
        </div>
        <div className="hidden text-right sm:block">
          <div className="text-[12px] text-faint">{skills.get(a.skill_id)}</div>
          {a.status === "completed" ? (
            <div className="text-[12.5px] text-good">Done</div>
          ) : (
            <div className={`text-[12.5px] ${days <= 1 ? "text-warn" : "text-muted"}`}>{days <= 0 ? "Due today" : days === 1 ? "Due tomorrow" : `Due in ${days} days`}</div>
          )}
        </div>
        <ArrowRight className="h-4 w-4 text-faint transition-transform group-hover:translate-x-0.5 group-hover:text-fg" />
      </Link>
    );
  };

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Assignments" subtitle="Coding exercises with automatic tests. The tutor helps with questions and hints, never with the answer." />
      {list.length === 0 ? (
        <Empty title="No assignments yet" text="When your teacher assigns exercises they'll show up here." />
      ) : (
        <div className="space-y-8">
          {todo.length > 0 && (
            <section>
              <div className="mb-3 text-[12px] font-medium uppercase tracking-[0.08em] text-muted">To do · {todo.length}</div>
              <Card className="divide-y divide-line-soft">
                {todo.map((a) => (
                  <Row key={a.id} a={a} />
                ))}
              </Card>
            </section>
          )}
          {done.length > 0 && (
            <section>
              <div className="mb-3 text-[12px] font-medium uppercase tracking-[0.08em] text-muted">Completed · {done.length}</div>
              <Card className="divide-y divide-line-soft">
                {done.map((a) => (
                  <Row key={a.id} a={a} />
                ))}
              </Card>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
