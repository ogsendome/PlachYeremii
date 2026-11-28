import { Shell } from "@/components/Shell";
import { ActivityTracker } from "@/components/ActivityTracker";
import { get } from "@/lib/db";
import { requireUser, studentClassId } from "@/lib/session";
import { dueCount } from "@/lib/queries";
import { warmEmbeddings } from "@/lib/rag";

export const dynamic = "force-dynamic";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("student");
  warmEmbeddings();
  const classId = studentClassId(user.id);
  const cls = classId ? get<{ name: string }>("SELECT name FROM classes WHERE id = ?", classId) : null;
  return (
    <Shell role="student" user={user} badges={{ due: dueCount(user.id) }} className={cls?.name ?? null}>
      <ActivityTracker />
      {children}
    </Shell>
  );
}
