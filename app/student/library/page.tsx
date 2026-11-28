import { all } from "@/lib/db";
import { requireUser, studentClassId } from "@/lib/session";
import { LibraryClient } from "./LibraryClient";

export const dynamic = "force-dynamic";

export default async function Library() {
  const user = await requireUser("student");
  const classId = studentClassId(user.id);
  const materials = all<{ id: string; title: string; kind: string; pages: number; summary: string | null; class_id: string | null; owner_id: string; created_at: number; status: string }>(
    `SELECT id, title, kind, pages, summary, class_id, owner_id, created_at, status FROM materials WHERE owner_id = ? ${classId ? "OR class_id = ?" : ""} ORDER BY created_at DESC`,
    user.id,
    ...(classId ? [classId] : []),
  );
  const decks = all<{ id: string; title: string; created_at: number }>("SELECT id, title, created_at FROM presentations WHERE owner_id = ? OR (class_id = ? AND class_id IS NOT NULL) ORDER BY created_at DESC", user.id, classId);
  const maps = all<{ id: string; title: string; created_at: number }>("SELECT id, title, created_at FROM concept_maps WHERE owner_id = ? OR (class_id = ? AND class_id IS NOT NULL) ORDER BY created_at DESC", user.id, classId);
  const sets = all<{ id: string; title: string; kind: string; created_at: number }>("SELECT id, title, kind, created_at FROM item_sets WHERE owner_id = ? ORDER BY created_at DESC", user.id);
  const skills = classId ? all<{ id: string; name: string }>("SELECT id, name FROM skills WHERE class_id = ? ORDER BY ord", classId) : [];
  return <LibraryClient userId={user.id} materials={materials} decks={decks} maps={maps} sets={sets} skills={skills} />;
}
