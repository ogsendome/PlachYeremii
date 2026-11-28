import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { get, j } from "@/lib/db";
import { teacherContext } from "@/lib/teacher";
import { DeckPlayer, type Slide } from "@/components/DeckPlayer";

export const dynamic = "force-dynamic";

export default async function TeacherDeck({ params }: { params: Promise<{ id: string }> }) {
  const { user, classId } = await teacherContext();
  const { id } = await params;
  const p = get<{ title: string; slides_json: string; owner_id: string; class_id: string | null }>("SELECT title, slides_json, owner_id, class_id FROM presentations WHERE id = ?", id);
  if (!p || (p.owner_id !== user.id && p.class_id !== classId)) notFound();
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/teacher/content?tab=lessons" className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-fg" aria-label="Back">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-xl font-semibold tracking-tight">{p.title}</h1>
        <span className="ml-auto text-[12px] text-faint">Students in your class can open it from their Library</span>
      </div>
      <DeckPlayer title={p.title} slides={j<Slide[]>(p.slides_json, [])} showNotes />
    </div>
  );
}
