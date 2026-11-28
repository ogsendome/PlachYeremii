import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { get, j } from "@/lib/db";
import { teacherContext } from "@/lib/teacher";
import { Card } from "@/components/ui";
import { ConceptMap } from "@/components/ConceptMap";

export const dynamic = "force-dynamic";

export default async function TeacherMap({ params }: { params: Promise<{ id: string }> }) {
  const { user, classId } = await teacherContext();
  const { id } = await params;
  const m = get<{ title: string; map_json: string; owner_id: string; class_id: string | null }>("SELECT title, map_json, owner_id, class_id FROM concept_maps WHERE id = ?", id);
  if (!m || (m.owner_id !== user.id && m.class_id !== classId)) notFound();
  const data = j<{ nodes: any[]; links: any[] }>(m.map_json, { nodes: [], links: [] });
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Link href="/teacher/content?tab=lessons" className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-fg" aria-label="Back">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-xl font-semibold tracking-tight">{m.title}</h1>
        <span className="ml-auto text-[12px] text-faint">{m.class_id ? "Students in this class see it in their Library" : "Private draft (created before class sharing)"}</span>
      </div>
      <Card className="overflow-hidden p-2">
        <ConceptMap nodes={data.nodes} links={data.links} />
      </Card>
      <p className="mt-3 text-center text-[12.5px] text-faint">Drag concepts to rearrange. Tip: hide some links and ask the class to fill them in.</p>
    </div>
  );
}
