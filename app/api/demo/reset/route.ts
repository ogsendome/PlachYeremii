import { resetDb } from "@/lib/db";
import { warmEmbeddings } from "@/lib/rag";
import { bad, ok, route } from "@/lib/api";
import { apiUser } from "@/lib/session";

export const POST = route(async (req: Request) => {
  await apiUser("teacher");
  if (process.env.ENABLE_DEMO_RESET !== "true") return bad("Demo reset is disabled on this server", 403);
  const origin = req.headers.get("origin");
  if (origin) {
    try {
      const source = new URL(origin);
      if (!["http:", "https:"].includes(source.protocol) || source.host !== req.headers.get("host")) return bad("Invalid request origin", 403);
    } catch { return bad("Invalid request origin", 403); }
  }
  resetDb();
  warmEmbeddings();
  return ok({ ok: true });
});
