// Retrieval-augmented generation: chunking, bge-m3 embeddings, hybrid (vector + keyword) search. SERVER ONLY.
import { all, run } from "./db";
import { embed } from "./ai";

export type Page = { page: number; text: string };
export type Hit = { id: string; materialId: string; title: string; page: number; heading: string | null; content: string; score: number };

const STOP = new Set("a an the and or of to in on for is are was be it this that with as by at from you your i we can do does how what why when which".split(" "));

export function tokens(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9áéíóöőúüű_ ]+/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP.has(t));
}

/** Split pages into ~900 char chunks on paragraph boundaries, with a small overlap. */
export function chunkPages(pages: Page[], target = 900): { page: number; heading: string | null; content: string }[] {
  const out: { page: number; heading: string | null; content: string }[] = [];
  for (const p of pages) {
    const paras = p.text.split(/\n\s*\n|\r\n\s*\r\n/).map((x) => x.replace(/\s+/g, " ").trim()).filter(Boolean);
    let heading: string | null = null;
    let buf = "";
    const flush = () => {
      if (buf.trim().length > 40) out.push({ page: p.page, heading, content: buf.trim() });
      buf = buf.length > 150 ? buf.slice(-150) : "";
    };
    for (const para of paras) {
      if (para.length < 80 && !/[.!?]$/.test(para)) heading = para.replace(/^#+\s*/, "");
      if (buf.length + para.length > target && buf.length > 200) flush();
      buf += (buf ? "\n" : "") + para;
      while (buf.length > target * 1.6) {
        out.push({ page: p.page, heading, content: buf.slice(0, target).trim() });
        buf = buf.slice(target - 150);
      }
    }
    if (buf.trim().length > 40) out.push({ page: p.page, heading, content: buf.trim() });
  }
  return out;
}

export async function embedPending(materialId?: string) {
  const rows = materialId
    ? all<{ id: string; content: string; heading: string | null }>("SELECT id, content, heading FROM chunks WHERE material_id = ? AND embedding IS NULL", materialId)
    : all<{ id: string; content: string; heading: string | null }>("SELECT id, content, heading FROM chunks WHERE embedding IS NULL LIMIT 400");
  if (!rows.length) return 0;
  const vecs = await embed(rows.map((r) => (r.heading ? r.heading + ": " : "") + r.content));
  rows.forEach((r, i) => run("UPDATE chunks SET embedding = ? WHERE id = ?", JSON.stringify(vecs[i].map((x) => +x.toFixed(5))), r.id));
  return rows.length;
}

let warming: Promise<unknown> | null = null;
export function warmEmbeddings() {
  if (!warming) warming = embedPending().catch(() => 0).finally(() => setTimeout(() => (warming = null), 30_000));
  return warming;
}

function cosine(a: number[], b: number[]) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / (Math.sqrt(na) * Math.sqrt(nb) || 1);
}

export async function search(query: string, scope: { classId?: string | null; ownerId?: string | null; materialId?: string | null }, k = 5): Promise<Hit[]> {
  const where: string[] = [];
  const params: unknown[] = [];
  if (scope.materialId) {
    where.push("m.id = ?");
    params.push(scope.materialId);
  } else {
    const ors: string[] = [];
    if (scope.classId) {
      ors.push("m.class_id = ?");
      params.push(scope.classId);
    }
    if (scope.ownerId) {
      ors.push("m.owner_id = ?");
      params.push(scope.ownerId);
    }
    if (!ors.length) return [];
    where.push("(" + ors.join(" OR ") + ")");
  }
  const rows = all<{ id: string; material_id: string; title: string; page: number; heading: string | null; content: string; embedding: string | null }>(
    `SELECT c.id, c.material_id, m.title, c.page, c.heading, c.content, c.embedding FROM chunks c JOIN materials m ON m.id = c.material_id WHERE m.status = 'ready' AND ${where.join(" AND ")}`,
    ...params,
  );
  if (!rows.length) return [];

  // keyword score (BM25-lite)
  const q = tokens(query);
  const N = rows.length;
  const df = new Map<string, number>();
  const docs = rows.map((r) => tokens((r.heading ?? "") + " " + r.content));
  for (const d of docs) for (const t of new Set(d)) df.set(t, (df.get(t) ?? 0) + 1);
  const avg = docs.reduce((a, d) => a + d.length, 0) / N;
  const kw = docs.map((d) => {
    let s = 0;
    for (const t of q) {
      const tf = d.filter((x) => x === t).length;
      if (!tf) continue;
      const idf = Math.log(1 + (N - (df.get(t) ?? 0) + 0.5) / ((df.get(t) ?? 0) + 0.5));
      s += idf * ((tf * 2.2) / (tf + 1.2 * (0.25 + 0.75 * (d.length / avg))));
    }
    return s;
  });
  const kwMax = Math.max(...kw, 1e-9);

  // vector score
  let vec: number[] | null = null;
  if (rows.some((r) => r.embedding)) {
    try {
      [vec] = await embed([query]);
    } catch {
      vec = null;
    }
  } else {
    warmEmbeddings();
  }
  const scored = rows.map((r, i) => {
    const v = vec && r.embedding ? cosine(vec, JSON.parse(r.embedding)) : 0;
    const score = vec ? 0.65 * v + 0.35 * (kw[i] / kwMax) : kw[i] / kwMax;
    return { id: r.id, materialId: r.material_id, title: r.title, page: r.page, heading: r.heading, content: r.content, score };
  });
  return scored.sort((a, b) => b.score - a.score).slice(0, k).filter((h) => h.score > 0.05);
}

export function formatHits(hits: Hit[]) {
  if (!hits.length) return "(no matching class materials)";
  return hits.map((h, i) => `[S${i + 1}] ${h.title}, p.${h.page}${h.heading ? ` — ${h.heading}` : ""}\n${h.content}`).join("\n\n");
}
