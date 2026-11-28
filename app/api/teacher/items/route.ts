import { get, run } from "@/lib/db";
import { apiUser } from "@/lib/session";
import { bad, ok, route } from "@/lib/api";

/** Approval queue actions: approve / reject / edit AI-generated items. */
export const POST = route(async (req: Request) => {
  const user = await apiUser("teacher");
  const { action, ids, patch } = await req.json();
  const list: string[] = Array.isArray(ids) ? ids : [];
  if (!list.length) return bad("Nothing selected");
  for (const id of list) {
    const it = get<{ owner_id: string; class_id: string | null }>("SELECT owner_id, class_id FROM items WHERE id = ?", id);
    if (!it) continue;
    const owns = it.owner_id === user.id || !!get("SELECT 1 FROM classes WHERE id = ? AND teacher_id = ?", it.class_id, user.id);
    if (!owns) continue;
    if (action === "approve") run("UPDATE items SET approved = 1 WHERE id = ?", id);
    else if (action === "reject") run("DELETE FROM items WHERE id = ?", id);
    else if (action === "update" && patch) {
      run(
        "UPDATE items SET prompt = COALESCE(?, prompt), answer = COALESCE(?, answer), explanation = COALESCE(?, explanation), options_json = COALESCE(?, options_json) WHERE id = ?",
        patch.prompt ?? null, patch.answer ?? null, patch.explanation ?? null, patch.options ? JSON.stringify(patch.options) : null, id,
      );
    }
  }
  return ok({ ok: true });
});
