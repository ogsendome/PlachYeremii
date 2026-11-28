import { requireUser, studentClassId } from "@/lib/session";
import { nextTasks } from "@/lib/student";
import { Focus } from "./Focus";

export const dynamic = "force-dynamic";

export default async function FocusPage() {
  const user = await requireUser("student");
  const tasks = nextTasks(user.id, studentClassId(user.id))
    .filter((t) => t.kind !== "join")
    .slice(0, 4)
    .map((t) => ({ title: t.title, href: t.href }));
  return <Focus tasks={tasks} />;
}
