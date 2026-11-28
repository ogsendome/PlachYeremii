import { Shell } from "@/components/Shell";
import { ActivityTracker } from "@/components/ActivityTracker";
import { requireUser, studentClasses, studentClassId } from "@/lib/session";
import { dueCount } from "@/lib/queries";
import { warmEmbeddings } from "@/lib/rag";

export const dynamic = "force-dynamic";

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser("student");
  warmEmbeddings();
  return (
    <Shell role="student" user={user} badges={{ due: dueCount(user.id) }} classes={studentClasses(user.id)} classId={studentClassId(user.id)}>
      <ActivityTracker />
      {children}
    </Shell>
  );
}
