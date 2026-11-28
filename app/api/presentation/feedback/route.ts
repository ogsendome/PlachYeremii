import { chatJSON } from "@/lib/ai";
import { apiUser, studentClassId } from "@/lib/session";
import { sourceText } from "@/lib/content";
import { presentationFeedbackPrompt } from "@/lib/prompts";
import { bad, ok, route } from "@/lib/api";

export const runtime = "nodejs";

/** Student-as-author mode: the AI coaches the student's own slides instead of writing them. */
export const POST = route(async (req: Request) => {
  const user = await apiUser("student");
  const { topic, skillId, slides } = await req.json();
  if (!Array.isArray(slides) || !slides.some((s: { title: string; body: string }) => (s.title + s.body).trim())) return bad("Write at least one slide first");
  const src = await sourceText({ skillId, topic }, { classId: studentClassId(user.id), ownerId: user.id });
  const txt = slides.map((s: { title: string; body: string }, i: number) => `Slide ${i + 1}: ${s.title}\n${s.body}`).join("\n\n");
  const p = presentationFeedbackPrompt(topic || src.label, txt, src.text);
  const res = await chatJSON({ messages: [{ role: "system", content: p.system }, { role: "user", content: p.user }], maxTokens: 1500 });
  return ok(res);
});
