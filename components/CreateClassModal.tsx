"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client";
import { Button, Input, Modal } from "./ui";

/** Create a class, then show its join code. The new class becomes the selected one. */
export function CreateClassModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [template, setTemplate] = useState(true);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [created, setCreated] = useState<string | null>(null);

  const close = () => {
    // Refresh only now: refreshing earlier would re-render the page (e.g. replace the "no class" screen)
    // and unmount this dialog before the join code is shown.
    if (created) router.refresh();
    setName("");
    setCreated(null);
    setErr(null);
    setTemplate(true);
    onClose();
  };
  const create = async () => {
    setBusy(true);
    setErr(null);
    try {
      const r = await api<{ id: string; joinCode: string }>("/api/teacher/classes", { name, subject: "Computer Science", template });
      document.cookie = `mentora_class=${r.id}; path=/; max-age=2592000; samesite=lax`;
      setCreated(r.joinCode);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={close} title={created ? "Class created" : "Create a class"}>
      {created ? (
        <div className="text-center">
          <p className="text-sm text-muted">Share this join code with your students:</p>
          <div className="my-5 font-mono text-4xl font-semibold tracking-[0.25em] text-accent-strong">{created}</div>
          <p className="mb-5 text-[12.5px] text-faint">Students enter it on their Today page or via “Join another class” in the sidebar.</p>
          <Button className="w-full" onClick={close}>
            Done
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <Input autoFocus placeholder="e.g. Python Foundations · 11A" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && name.trim() && create()} />
          <div className="space-y-2">
            <div className="text-[12.5px] text-muted">Skill map</div>
            {[
              { v: true, t: "Start with the Python Foundations skills", d: "8 skills with prerequisites, ready for assignments and the roadmap" },
              { v: false, t: "Start empty", d: "Skills are added from the topics of the materials you upload" },
            ].map((o) => (
              <button
                key={String(o.v)}
                onClick={() => setTemplate(o.v)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors ${template === o.v ? "border-accent/60 bg-accent-soft" : "border-line hover:bg-surface-2"}`}
              >
                <span className={`mt-1 h-3.5 w-3.5 shrink-0 rounded-full border-2 ${template === o.v ? "border-accent bg-accent" : "border-line"}`} />
                <span>
                  <span className="block text-[13.5px] font-medium">{o.t}</span>
                  <span className="block text-[12px] text-muted">{o.d}</span>
                </span>
              </button>
            ))}
          </div>
          {err && <p className="text-sm text-bad">{err}</p>}
          <Button className="w-full" loading={busy} disabled={!name.trim()} onClick={create}>
            Create class
          </Button>
        </div>
      )}
    </Modal>
  );
}
