import { get, run } from "@/lib/db";
import { apiUser } from "@/lib/session";
import { bad, ok, route } from "@/lib/api";

export const DELETE = route(async (_req: Request, ctx: { params: Promise<{ id: string }> }) => {
  const user = await apiUser();
  const { id } = await ctx.params;
  const m = get<{ owner_id: string }>("SELECT owner_id FROM materials WHERE id = ?", id);
  if (!m || m.owner_id !== user.id) return bad("Not found", 404);
  run("DELETE FROM chunks WHERE material_id = ?", id);
  run("DELETE FROM materials WHERE id = ?", id);
  return ok({ ok: true });
});
