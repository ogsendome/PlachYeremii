import { db, resetDb } from "@/lib/db";
import { seed } from "@/lib/seed";
import { warmEmbeddings } from "@/lib/rag";
import { ok, route } from "@/lib/api";

export const POST = route(async () => {
  resetDb();
  seed(db());
  warmEmbeddings();
  return ok({ ok: true });
});
