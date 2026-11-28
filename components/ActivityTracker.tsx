"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const typeFor = (p: string) =>
  p.includes("/tutor") ? "tutor" : p.includes("/assignments/") ? "code" : p.includes("/practice") ? "quiz" : p.includes("/focus") ? "focus" : p.includes("/library") ? "reading" : "other";

/**
 * Active-time detection: a second only counts if the tab is visible and there was
 * input (mouse/keys/scroll) in the last 60 s. Focus mode logs its own sessions.
 */
export function ActivityTracker() {
  const path = usePathname();
  const lastInput = useRef(Date.now());
  const acc = useRef(0);
  const pathRef = useRef(path);
  pathRef.current = path;

  useEffect(() => {
    const bump = () => (lastInput.current = Date.now());
    const evs = ["mousemove", "keydown", "scroll", "pointerdown", "touchstart"];
    evs.forEach((e) => window.addEventListener(e, bump, { passive: true }));
    const tick = setInterval(() => {
      if (document.visibilityState === "visible" && Date.now() - lastInput.current < 60_000 && !pathRef.current.includes("/focus")) acc.current += 1;
    }, 1000);
    const flush = () => {
      if (acc.current < 10) return;
      const seconds = acc.current;
      acc.current = 0;
      const body = JSON.stringify({ type: typeFor(pathRef.current), seconds });
      if (navigator.sendBeacon) navigator.sendBeacon("/api/sessions", new Blob([body], { type: "application/json" }));
      else fetch("/api/sessions", { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true });
    };
    const flushTimer = setInterval(flush, 60_000);
    const onHide = () => document.visibilityState === "hidden" && flush();
    document.addEventListener("visibilitychange", onHide);
    return () => {
      evs.forEach((e) => window.removeEventListener(e, bump));
      clearInterval(tick);
      clearInterval(flushTimer);
      document.removeEventListener("visibilitychange", onHide);
      flush();
    };
  }, []);
  return null;
}
