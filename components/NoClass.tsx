"use client";
import { School } from "lucide-react";
import { useState } from "react";
import { CreateClassModal } from "./CreateClassModal";
import { Button } from "./ui";

/** Shown on every teacher page until the teacher has a class. */
export function NoClass({ page }: { page?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mx-auto flex max-w-md flex-col items-center py-20 text-center animate-rise">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft">
        <School className="h-7 w-7 text-accent-strong" />
      </div>
      <h1 className="text-2xl font-semibold tracking-tight">Create your first class</h1>
      <p className="mt-2 text-[14.5px] text-muted">
        {page ? `${page} will appear here once you have a class. ` : ""}You'll get a join code to share with students, then you can upload materials and create assignments.
      </p>
      <Button size="lg" className="mt-7" onClick={() => setOpen(true)}>
        Create a class
      </Button>
      <CreateClassModal open={open} onClose={() => setOpen(false)} />
    </div>
  );
}
