import { run } from "@/lib/db";
import { apiUser } from "@/lib/session";
import { bad, ok, route } from "@/lib/api";
import { requireAssignmentAccess } from "@/lib/assignment-access";

export const POST = route(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const user = await apiUser("student");
  const { id } = await ctx.params;
  requireAssignmentAccess(user.id, id);
  const { code } = await req.json();
  if (typeof code !== "string" || code.length > 20000) return bad("Invalid code (maximum 20,000 characters)");
  const now = Date.now();
  run(
    "INSERT INTO assignment_progress (student_id, assignment_id, code, status, attempts, hint_level, passed, total, started_at) VALUES (?,?,?,?,0,0,0,0,?) ON CONFLICT(student_id, assignment_id) DO UPDATE SET code = excluded.code",
    user.id, id, code, "in_progress", now,
  );
  return ok({ ok: true });
});
