"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

const TRIGGER = 70;
const MAX = 130;
const EASE = "transform .35s cubic-bezier(.2,.8,.2,1), opacity .2s ease";

// App-style pull-to-refresh on touch screens (browser and installed PWA) and Ctrl+Alt+A to open Admin.
export function Gestures({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [pull, setPull] = useState(0);
  const [busy, setBusy] = useState(false);
  const [held, setHeld] = useState(false);
  const start = useRef<number | null>(null);
  const distance = useRef(0);

  useEffect(() => {
    const down = (e: TouchEvent) => {
      start.current =
        window.scrollY <= 0 && e.touches.length === 1
          ? e.touches[0].clientY
          : null;
      if (start.current !== null) setHeld(true);
    };
    const move = (e: TouchEvent) => {
      if (start.current === null) return;
      const dy = Math.max(0, e.touches[0].clientY - start.current);
      // Rubber-band resistance: the further you pull, the less it moves.
      const next = MAX * (1 - Math.exp(-dy / 200));
      if (distance.current < TRIGGER && next >= TRIGGER) navigator.vibrate?.(8);
      distance.current = next;
      setPull(next);
    };
    const up = () => {
      if (start.current === null) return;
      start.current = null;
      setHeld(false);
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
  const dragging = held && !busy;
  const transition = dragging ? "none" : EASE;
  return (
    <>
      <div
        role="status"
        className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center"
        style={{
          // Sits centred in the gap the page leaves above itself.
          transform: `translateY(${shown / 2 - 22}px) scale(${0.6 + 0.4 * Math.min(shown / TRIGGER, 1)})`,
          opacity: Math.min(shown / (TRIGGER * 0.7), 1),
          transition,
        }}
      >
        <span
          className={`grid size-11 place-content-center rounded-full border bg-panel text-brand shadow-lg ring-4 ring-brand/10 transition-colors ${shown >= TRIGGER ? "border-brand/60" : ""}`}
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
      {/* No transform at rest, so fixed headers and menus inside keep working normally. */}
      <div
        style={{
          transform: shown ? `translateY(${shown}px)` : undefined,
          transition,
        }}
      >
        {children}
      </div>
    </>
  );
}
