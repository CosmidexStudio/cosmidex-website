"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { usePlayEnv } from "@/lib/play";

/** Clicks on or inside these never drop a point: controls, text and the nav. */
const NO_DROP =
  "a,button,input,textarea,select,label,summary,details,form,header,nav,figure,p,h1,h2,h3,h4,h5,h6,li,dt,dd,span,img,video,[role=button],[role=dialog],[data-no-drop]";
const LINK = 260; // px: points closer than this are joined
const MAX = 60;
const TILT = (-24 * Math.PI) / 180; // same tilt as the orbit in the logo

type Point = { id: number; x: number; y: number };

/**
 * Mouse only. A small violet point orbits the cursor on the logo's tilted
 * orbit. Clicking empty space drops a point there; points near each other are
 * joined by lines. Double-click empty space to clear them.
 */
export function Companion() {
  const { finePointer, reduce } = usePlayEnv();
  const pathname = usePathname();
  const [points, setPoints] = useState<Point[]>([]);
  const [hint, setHint] = useState(false);
  const orbitRef = useRef<HTMLSpanElement>(null);

  useEffect(() => setPoints([]), [pathname]);

  // The orbiting point
  useEffect(() => {
    const el = orbitRef.current;
    if (!finePointer || reduce || !el) return;
    let mx = 0;
    let my = 0;
    let cx = 0;
    let cy = 0;
    let angle = 0;
    let visible = false;
    let last = performance.now();
    let raf = 0;

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX;
      my = e.clientY;
      if (!visible) {
        visible = true;
        cx = mx;
        cy = my;
      }
    };
    const leave = () => {
      visible = false;
    };
    const loop = (t: number) => {
      const dt = Math.min(64, t - last) / 1000;
      last = t;
      angle += dt * 2.1;
      const k = Math.min(1, dt * 9);
      cx += (mx - cx) * k;
      cy += (my - cy) * k;
      const ox = Math.cos(angle) * 20;
      const oy = Math.sin(angle) * 6;
      const x = cx + ox * Math.cos(TILT) - oy * Math.sin(TILT);
      const y = cy + ox * Math.sin(TILT) + oy * Math.cos(TILT);
      const front = Math.sin(angle) > 0; // passing in front of the cursor
      el.style.transform = `translate3d(${x - 3}px, ${y - 3}px, 0) scale(${front ? 1 : 0.7})`;
      el.style.opacity = visible ? (front ? "1" : "0.4") : "0";
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("pointermove", move);
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [finePointer, reduce]);

  // Dropping and clearing points
  useEffect(() => {
    if (!finePointer) return;
    const allowed = (t: EventTarget | null) => t instanceof Element && !t.closest(NO_DROP);
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.detail > 1 || e.defaultPrevented || !allowed(e.target)) return;
      if (String(window.getSelection() ?? "").length > 0) return;
      setPoints((p) => [...p.slice(-(MAX - 1)), { id: performance.now(), x: e.pageX, y: e.pageY }]);
    };
    const onDouble = (e: MouseEvent) => {
      if (!allowed(e.target)) return;
      window.getSelection()?.removeAllRanges();
      setPoints([]);
      setHint(false);
    };
    document.addEventListener("click", onClick);
    document.addEventListener("dblclick", onDouble);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("dblclick", onDouble);
    };
  }, [finePointer]);

  // Once per visit, after the third point, say how to clear them.
  useEffect(() => {
    if (points.length !== 3) return;
    try {
      if (sessionStorage.getItem("cosmidex:drop-hint")) return;
      sessionStorage.setItem("cosmidex:drop-hint", "1");
    } catch {
      /* ignore */
    }
    setHint(true);
    const t = window.setTimeout(() => setHint(false), 4000);
    return () => window.clearTimeout(t);
  }, [points.length]);

  const lines: { key: string; a: Point; b: Point; o: number }[] = [];
  for (let i = 0; i < points.length; i++) {
    for (let j = i + 1; j < points.length; j++) {
      const d = Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
      if (d < LINK) lines.push({ key: `${points[i].id}-${points[j].id}`, a: points[i], b: points[j], o: 1 - d / LINK });
    }
  }

  return (
    <>
      {finePointer && !reduce && (
        <span
          ref={orbitRef}
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[65] h-1.5 w-1.5 rounded-full bg-violet opacity-0 shadow-[0_0_10px_rgba(118,87,246,0.9)]"
        />
      )}

      {points.length > 0 && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[35] overflow-hidden">
          <svg className="absolute inset-0 h-full w-full">
            {lines.map((l) => (
              <motion.line
                key={l.key}
                x1={l.a.x}
                y1={l.a.y}
                x2={l.b.x}
                y2={l.b.y}
                stroke="var(--color-peri)"
                strokeWidth={1}
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.15 + l.o * 0.45 }}
                transition={{ duration: 0.6 }}
              />
            ))}
            {points.map((p) => (
              <g key={p.id}>
                <motion.circle
                  cx={p.x}
                  cy={p.y}
                  fill="none"
                  stroke="#7657F6"
                  initial={{ r: 2, opacity: 0.8 }}
                  animate={{ r: 16, opacity: 0 }}
                  transition={{ duration: 0.9, ease: "easeOut" }}
                />
                <motion.circle
                  cx={p.x}
                  cy={p.y}
                  fill="#7657F6"
                  initial={{ r: 0 }}
                  animate={{ r: 3 }}
                  transition={{ duration: 0.4 }}
                  style={{ filter: "drop-shadow(0 0 6px rgba(118,87,246,0.9))" }}
                />
              </g>
            ))}
          </svg>
        </div>
      )}

      <AnimatePresence>
        {hint && (
          <motion.p
            role="status"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="label-mono pointer-events-none fixed bottom-5 left-1/2 z-[60] -translate-x-1/2 rounded-full border border-line-2 bg-abyss/90 px-4 py-2.5 text-mute backdrop-blur"
          >
            Double-click empty space to clear
          </motion.p>
        )}
      </AnimatePresence>
    </>
  );
}
