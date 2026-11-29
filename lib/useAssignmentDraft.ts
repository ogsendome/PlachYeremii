"use client";
import { useCallback, useEffect, useRef, useState } from "react";

type SaveState = "saved" | "pending" | "saving" | "error";

/** Persist edits synchronously on this device and serialize acknowledged server saves. */
export function useAssignmentDraft(studentId: string, assignmentId: string, initialCode: string) {
  const key = `mentora:draft:${studentId}:${assignmentId}`;
  const url = `/api/assignments/${assignmentId}/save`;
  const [code, setValue] = useState(initialCode);
  const [status, setStatus] = useState<SaveState>("saved");
  const [localSafe, setLocalSafe] = useState(true);
  const [recovered, setRecovered] = useState(false);
  const current = useRef(initialCode);
  const saved = useRef(initialCode);
  const inFlight = useRef(false);
  const mounted = useRef(false);
  const durable = useRef(true);

  const persist = useCallback((value: string) => {
    try {
      localStorage.setItem(key, JSON.stringify({ code: value }));
      durable.current = true;
    } catch { durable.current = false; }
    if (mounted.current) setLocalSafe(durable.current);
  }, [key]);

  const flush = useCallback(async (keepalive = false) => {
    if (inFlight.current || current.current === saved.current) return;
    inFlight.current = true;
    if (mounted.current) setStatus("saving");
    try {
      // Serialize saves so an older response cannot overwrite a newer edit.
      while (current.current !== saved.current) {
        const snapshot = current.current;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);
        try {
          const response = await fetch(url, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ code: snapshot }), keepalive, signal: controller.signal,
          });
          if (!response.ok || !(await response.json()).ok) throw new Error("Save failed");
          saved.current = snapshot;
        } finally { clearTimeout(timeout); }
        if (mounted.current && current.current === snapshot) {
          // Another tab may have a newer draft: only remove our acknowledged value.
          try {
            if (JSON.parse(localStorage.getItem(key) ?? "null")?.code === snapshot) localStorage.removeItem(key);
          } catch {}
        }
      }
      if (mounted.current) { setStatus("saved"); setRecovered(false); }
    } catch {
      persist(current.current);
      if (mounted.current) setStatus("error");
    } finally { inFlight.current = false; }
  }, [key, url, persist]);

  const setCode = useCallback((value: string) => {
    current.current = value;
    persist(value); // Runs in the editor event, before navigation/unmount can occur.
    setValue(value);
    setStatus(value === saved.current && !inFlight.current ? "saved" : "pending");
  }, [persist]);

  useEffect(() => {
    mounted.current = true;
    try {
      const draft = JSON.parse(localStorage.getItem(key) ?? "null");
      if (typeof draft?.code === "string" && draft.code !== initialCode) {
        current.current = draft.code;
        setValue(draft.code);
        setRecovered(true);
        setStatus("pending");
      } else if (draft?.code === initialCode) {
        localStorage.removeItem(key);
      }
    } catch {}
    const hide = () => { if (document.visibilityState === "hidden") void flush(true); };
    const unload = (event: BeforeUnloadEvent) => {
      if (current.current !== saved.current && !durable.current) {
        event.preventDefault(); event.returnValue = "";
      }
    };
    const pagehide = () => { void flush(true); };
    const online = () => { void flush(); };
    const link = (event: MouseEvent) => {
      if (current.current !== saved.current && !durable.current && (event.target as Element).closest?.("a[href]") && !confirm("Your changes could not be saved on this device. Leave anyway?")) {
        event.preventDefault(); event.stopPropagation();
      }
    };
    document.addEventListener("click", link, true);
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("beforeunload", unload);
    window.addEventListener("pagehide", pagehide);
    window.addEventListener("online", online);
    return () => {
      mounted.current = false;
      document.removeEventListener("click", link, true);
      document.removeEventListener("visibilitychange", hide);
      window.removeEventListener("beforeunload", unload);
      window.removeEventListener("pagehide", pagehide);
      window.removeEventListener("online", online);
      void flush(true); // Local recovery remains available if unload prevents delivery.
    };
  }, [key, initialCode, flush]);

  useEffect(() => {
    if (current.current === saved.current) return;
    const timer = setTimeout(() => { void flush(); }, 1200);
    return () => clearTimeout(timer);
  }, [code, flush]);

  return { code, setCode, status, localSafe, recovered, isCurrent: (snapshot: string) => current.current === snapshot, retry: () => { void flush(); } };
}
