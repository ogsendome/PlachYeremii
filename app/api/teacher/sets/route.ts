import { get, j, run } from "@/lib/db";
import { apiUser } from "@/lib/session";
import { bad, ok, route } from "@/lib/api";

/** Assign / unassign a quiz set to the class (only approved items are shown to students). */
export const POST = route(async (req: Request) => {
  const user = await apiUser("teacher");
  const { setId, assigned, approveAll } = await req.json();
  const s = get<{ class_id: string; meta_json: string }>("SELECT s.class_id, s.meta_json FROM item_sets s JOIN classes c ON c.id = s.class_id WHERE s.id = ? AND c.teacher_id = ?", setId, user.id);
  if (!s) return bad("Set not found", 404);
  if (approveAll) for (const id of j<{ itemIds: string[] }>(s.meta_json, { itemIds: [] }).itemIds) run("UPDATE items SET approved = 1 WHERE id = ?", id);
  run("UPDATE item_sets SET assigned = ? WHERE id = ?", assigned ? 1 : 0, setId);
  return ok({ ok: true });
});
