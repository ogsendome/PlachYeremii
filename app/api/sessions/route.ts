import { apiUser } from "@/lib/session";
import { logSession } from "@/lib/learning";
import { ok, route } from "@/lib/api";

const TYPES = new Set(["tutor", "quiz", "review", "focus", "code", "reading", "other"]);

/** Active-time heartbeat: the client only counts seconds with recent input and a visible tab. */
export const POST = route(async (req: Request) => {
  const user = await apiUser();
  if (user.role !== "student") return ok({ ok: true });
  const { type, seconds, skillId } = await req.json();
  const s = Math.max(0, Math.min(3600, Number(seconds) || 0));
  logSession(user.id, TYPES.has(type) ? type : "other", s, skillId ?? null);
  return ok({ ok: true });
});
