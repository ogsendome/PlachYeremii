import { run, get } from "@/lib/db";
import { apiUser } from "@/lib/session";
import { ok, route } from "@/lib/api";

export const POST = route(async (req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const user = await apiUser("student");
  const { id } = await ctx.params;
  const { code } = await req.json();
  if (!get("SELECT 1 FROM assignments WHERE id = ?", id)) return ok({ ok: false });
  const now = Date.now();
  run(
    "INSERT INTO assignment_progress (student_id, assignment_id, code, status, attempts, hint_level, passed, total, started_at) VALUES (?,?,?,?,0,0,0,0,?) ON CONFLICT(student_id, assignment_id) DO UPDATE SET code = excluded.code",
    user.id, id, String(code ?? "").slice(0, 20000), "in_progress", now,
  );
  return ok({ ok: true });
});
