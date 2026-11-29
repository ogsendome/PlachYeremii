import { Shell } from "@/components/Shell";
import { openHelpCount, pendingApprovals, teacherContext } from "@/lib/teacher";
import { warmEmbeddings } from "@/lib/rag";

export const dynamic = "force-dynamic";

export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  const { user, classes, classId } = await teacherContext();
  warmEmbeddings();
  return (
    <Shell
      role="teacher"
      allowDemoReset={process.env.ENABLE_DEMO_RESET === "true"}
      user={user}
      classes={classes}
      classId={classId}
      badges={{ help: classId ? openHelpCount(classId) : 0, approvals: classId ? pendingApprovals(classId) : 0 }}
    >
      {children}
    </Shell>
  );
}
