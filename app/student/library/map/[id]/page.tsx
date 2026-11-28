import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { all, get, j } from "@/lib/db";
import { requireUser, studentClassId } from "@/lib/session";
import { Card } from "@/components/ui";
import { MapView, MapBuilder } from "./MapClient";

export const dynamic = "force-dynamic";

export default async function MapPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser("student");
  const { id } = await params;
  if (id === "new") {
    const classId = studentClassId(user.id);
    const skills = classId ? all<{ id: string; name: string }>("SELECT id, name FROM skills WHERE class_id = ? ORDER BY ord", classId) : [];
    return <MapBuilder skills={skills} />;
  }
  const m = get<{ title: string; map_json: string; owner_id: string; class_id: string | null }>("SELECT title, map_json, owner_id, class_id FROM concept_maps WHERE id = ?", id);
  if (!m || (m.owner_id !== user.id && (!m.class_id || m.class_id !== studentClassId(user.id)))) notFound();
  const data = j<{ nodes: any[]; links: any[] }>(m.map_json, { nodes: [], links: [] });
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/student/library" className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-fg" aria-label="Back">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-xl font-semibold tracking-tight">{m.title}</h1>
      </div>
      <Card className="overflow-hidden p-2">
        <MapView nodes={data.nodes} links={data.links} />
      </Card>
      <p className="mt-3 text-center text-[12.5px] text-faint">Drag concepts to rearrange. Then cover the screen and try to redraw the map from memory.</p>
    </div>
  );
}
