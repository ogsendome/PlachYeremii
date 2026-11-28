import { chatJSON } from "@/lib/ai";
import { apiUser } from "@/lib/session";
import { photoPrompt } from "@/lib/prompts";
import { bad, ok, route } from "@/lib/api";

export const runtime = "nodejs";

/** Photo → (browser OCR text) → first-error diagnosis or a guided problem session. Never solves. */
export const POST = route(async (req: Request) => {
  await apiUser("student");
  const { kind, text, note } = await req.json();
  const t = String(text ?? "").trim();
  if (t.length < 3) return bad("No text was recognised in the photo. Try a sharper, well-lit photo or type the steps.");
  const p = photoPrompt(kind === "problem" ? "problem" : "work", t.slice(0, 6000), String(note ?? ""));
  const res = await chatJSON({ messages: [{ role: "system", content: p.system }, { role: "user", content: p.user }], maxTokens: 1200, temperature: 0.3 });
  return ok(res);
});
