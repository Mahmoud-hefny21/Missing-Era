"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

const TRIGGER = 70;

// Pull-to-refresh on touch screens (browser and installed PWA) and Ctrl+Alt+A to open Admin.
export function Gestures() {
  const router = useRouter();
  const [pull, setPull] = useState(0);
  const [busy, setBusy] = useState(false);
  const start = useRef<number | null>(null);
  const distance = useRef(0);

  useEffect(() => {
    const down = (e: TouchEvent) => {
      start.current =
        window.scrollY <= 0 && e.touches.length === 1
          ? e.touches[0].clientY
          : null;
    };
    const move = (e: TouchEvent) => {
      if (start.current === null) return;
      distance.current = Math.min(
        Math.max(0, (e.touches[0].clientY - start.current) * 0.5),
        120,
      );
      setPull(distance.current);
    };
    const up = () => {
      if (start.current === null) return;
      start.current = null;
      if (distance.current >= TRIGGER) {
        setBusy(true);
        location.reload();
      } else setPull(0);
      distance.current = 0;
    };
    // e.code keeps the shortcut working on non-English keyboard layouts.
    const key = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.altKey && e.code === "KeyA") {
        e.preventDefault();
        router.push("/admin");
      }
    };
    const opts = { passive: true };
    window.addEventListener("touchstart", down, opts);
    window.addEventListener("touchmove", move, opts);
    window.addEventListener("touchend", up);
    window.addEventListener("touchcancel", up);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("touchstart", down);
      window.removeEventListener("touchmove", move);
      window.removeEventListener("touchend", up);
      window.removeEventListener("touchcancel", up);
      window.removeEventListener("keydown", key);
    };
  }, [router]);

  const shown = busy ? TRIGGER : pull;
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center"
      style={{
        transform: `translateY(${shown - 48}px)`,
        opacity: Math.min(shown / TRIGGER, 1),
        transition:
          pull && !busy ? "none" : "transform .2s ease, opacity .2s ease",
      }}
    >
      <span
        className={`grid size-11 place-content-center rounded-full border bg-panel text-brand shadow-lg ring-4 ring-brand/10 ${shown >= TRIGGER ? "border-brand/60" : ""}`}
      >
        <RefreshCw
          size={20}
          aria-hidden
          className={busy ? "motion-safe:animate-spin" : ""}
          style={busy ? undefined : { transform: `rotate(${pull * 3}deg)` }}
        />
      </span>
      {busy && <span className="sr-only">Refreshing</span>}
    </div>
  );
}
