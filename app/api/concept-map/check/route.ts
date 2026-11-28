import { chatJSON } from "@/lib/ai";
import { apiUser, studentClassId } from "@/lib/session";
import { sourceText } from "@/lib/content";
import { checkConceptMapPrompt } from "@/lib/prompts";
import { bad, ok, route } from "@/lib/api";

export const runtime = "nodejs";

export const POST = route(async (req: Request) => {
  const user = await apiUser("student");
  const { topic, skillId, nodes, links } = await req.json();
  if (!Array.isArray(nodes) || nodes.length < 2) return bad("Add at least two concepts");
  const src = await sourceText({ skillId, topic }, { classId: studentClassId(user.id), ownerId: user.id });
  const mapTxt = [
    "Concepts: " + nodes.map((n: { label: string }) => n.label).join(", "),
    "Links:",
    ...(links ?? []).map((l: { source: string; target: string; label: string }) => {
      const s = nodes.find((n: { id: string }) => n.id === l.source)?.label;
      const t = nodes.find((n: { id: string }) => n.id === l.target)?.label;
      return `- ${s} --${l.label || "relates to"}--> ${t}`;
    }),
  ].join("\n");
  const p = checkConceptMapPrompt(topic || src.label, mapTxt, src.text);
  const res = await chatJSON({ messages: [{ role: "system", content: p.system }, { role: "user", content: p.user }], maxTokens: 900 });
  return ok(res);
});
