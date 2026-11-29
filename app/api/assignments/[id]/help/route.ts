import { get, run, uid } from "@/lib/db";
import { apiUser } from "@/lib/session";
import { bad, ok, route } from "@/lib/api";
import { requireAssignmentAccess } from "@/lib/assignment-access";

export const POST = route(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const user = await apiUser("student");
  const { id } = await ctx.params;
  requireAssignmentAccess(user.id, id);
  const a = get<{ skill_id: string }>("SELECT skill_id FROM assignments WHERE id = ?", id);
  if (!a) return bad("Assignment not found", 404);
  const { message } = await req.json();
  const open = get("SELECT 1 FROM help_requests WHERE student_id = ? AND assignment_id = ? AND status = 'open'", user.id, id);
  if (open) return ok({ ok: true, already: true });
  run("INSERT INTO help_requests VALUES (?,?,?,?,?,?,?)", uid("hr_"), user.id, id, a.skill_id, String(message || "I'm stuck after all hints.").slice(0, 1000), "open", Date.now());
  return ok({ ok: true });
});
