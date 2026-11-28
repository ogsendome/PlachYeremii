import { run } from "@/lib/db";
import { apiUser } from "@/lib/session";
import { bad, ok, route } from "@/lib/api";

export const POST = route(async (req: Request) => {
  const user = await apiUser("student");
  const { skillId, kind, score } = await req.json();
  if (!["pre", "post"].includes(kind)) return bad("Invalid kind");
  run("INSERT INTO test_results VALUES (?,?,?,?,?)", user.id, skillId, kind, Math.max(0, Math.min(1, Number(score) || 0)), Date.now());
  return ok({ ok: true });
});
