import { run, uid } from "@/lib/db";
import { apiUser } from "@/lib/session";
import { bad, ok, route } from "@/lib/api";
import { requireAssignmentAccess } from "@/lib/assignment-access";

export const POST = route(async (req: Request) => {
  const user = await apiUser("student");
  const { assignmentId, learned, confusing } = await req.json();
  if (assignmentId != null) requireAssignmentAccess(user.id, assignmentId);
  if (!String(learned ?? "").trim() && !String(confusing ?? "").trim()) return bad("Write at least one answer");
  run("INSERT INTO exit_tickets VALUES (?,?,?,?,?,?)", uid("et_"), user.id, assignmentId ?? null, String(learned ?? "").slice(0, 500), String(confusing ?? "").slice(0, 500), Date.now());
  return ok({ ok: true });
});
