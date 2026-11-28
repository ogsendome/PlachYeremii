import { teacherContext } from "@/lib/teacher";
import { NoClass } from "@/components/NoClass";
import { classStudents } from "@/lib/queries";
import { AskClient } from "./AskClient";

export const dynamic = "force-dynamic";

export default async function Ask({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { classId, cls } = await teacherContext();
  const sp = await searchParams;
  const someone = classId ? classStudents(classId).find((s) => s.name.startsWith("Ben"))?.name ?? classStudents(classId)[0]?.name : null;
  if (!classId) return <NoClass page="Ask AI about your class" />;
  return <AskClient classId={classId} className={cls?.name ?? ""} sampleStudent={someone ?? "a student"} initialQ={sp.q ?? null} />;
}
