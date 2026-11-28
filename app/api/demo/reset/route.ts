import { resetDb } from "@/lib/db";
import { warmEmbeddings } from "@/lib/rag";
import { ok, route } from "@/lib/api";

export const POST = route(async () => {
  resetDb();
  warmEmbeddings();
  return ok({ ok: true });
});
