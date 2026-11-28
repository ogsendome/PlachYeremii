// Document parsing for uploads: PDF, DOCX, PPTX, TXT/MD. Images are OCR'd in the browser. SERVER ONLY.
import type { Page } from "./rag";

export async function parseFile(name: string, buf: Buffer): Promise<{ kind: string; pages: Page[] }> {
  const ext = name.toLowerCase().split(".").pop() ?? "";
  if (ext === "pdf") {
    const { extractText, getDocumentProxy } = await import("unpdf");
    const pdf = await getDocumentProxy(new Uint8Array(buf));
    const { text } = await extractText(pdf, { mergePages: false });
    const arr = Array.isArray(text) ? text : [text];
    return { kind: "pdf", pages: arr.map((t, i) => ({ page: i + 1, text: t })) };
  }
  if (ext === "docx") {
    const mammoth = (await import("mammoth")).default;
    const { value } = await mammoth.extractRawText({ buffer: buf });
    return { kind: "docx", pages: paginate(value) };
  }
  if (ext === "pptx") {
    const JSZip = (await import("jszip")).default;
    const zip = await JSZip.loadAsync(buf);
    const slides = Object.keys(zip.files)
      .filter((f) => /^ppt\/slides\/slide\d+\.xml$/.test(f))
      .sort((a, b) => +a.match(/(\d+)/)![1] - +b.match(/(\d+)/)![1]);
    const pages: Page[] = [];
    for (let i = 0; i < slides.length; i++) {
      const xml = await zip.files[slides[i]].async("string");
      const paras = xml.split(/<\/a:p>/).map((p) => [...p.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((m) => decode(m[1])).join("")).filter(Boolean);
      pages.push({ page: i + 1, text: paras.join("\n\n") });
    }
    return { kind: "pptx", pages };
  }
  if (["txt", "md", "markdown", "csv", "py", "json"].includes(ext)) {
    return { kind: "text", pages: paginate(buf.toString("utf8")) };
  }
  throw new Error(`Unsupported file type: .${ext}. Use PDF, DOCX, PPTX, TXT/MD or an image.`);
}

/** Split long plain text into pseudo-pages (~3000 chars) so citations stay useful. */
export function paginate(text: string, size = 3000): Page[] {
  const paras = text.split(/\n\s*\n/);
  const pages: Page[] = [];
  let buf = "";
  for (const p of paras) {
    if (buf.length + p.length > size && buf) {
      pages.push({ page: pages.length + 1, text: buf });
      buf = "";
    }
    buf += (buf ? "\n\n" : "") + p;
  }
  if (buf.trim()) pages.push({ page: pages.length + 1, text: buf });
  return pages.length ? pages : [{ page: 1, text }];
}

function decode(s: string) {
  return s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'");
}
