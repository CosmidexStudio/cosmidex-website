"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import { ArrowDown, RotateCcw } from "lucide-react";
import { usePlayEnv } from "@/lib/play";

/** What falls: small labels and tags currently on screen. */
const FALLS = "main .label-mono, main li.rounded-full, main span.rounded-full.border, footer .label-mono";
const COPY = [
  "color", "font-family", "font-size", "font-weight", "letter-spacing", "line-height", "text-transform",
  "white-space", "text-align", "background-color", "border-top-width", "border-right-width",
  "border-bottom-width", "border-left-width", "border-style", "border-color", "border-radius",
  "padding-top", "padding-right", "padding-bottom", "padding-left",
];
const G = 2600; // px/s²
const MAX = 45;

type Body = {
  el: HTMLElement;
  home: HTMLElement;
  homeVisibility: string;
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  held: boolean;
};

/**
 * A ring beside "Products with gravity." Clicking it makes the small labels and
 * tags on screen fall to the bottom, where they can be picked up and flung.
 * Reset (or Escape) puts everything back. Hidden for reduced motion.
 */
export function GravityTrigger({ className = "" }: { className?: string }) {
  const { reduce } = usePlayEnv();
  const [mounted, setMounted] = useState(false);
  const [on, setOn] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted || reduce) return null;

  return (
    <>
      <button
        type="button"
        aria-pressed={on}
        aria-label={on ? "Gravity is on" : "Turn on gravity"}
        onClick={() => setOn(true)}
        disabled={on}
        data-no-gravity
        className={`group inline-flex h-9 w-9 items-center justify-center rounded-full border border-peri/50 text-peri transition-colors duration-300 hover:border-peri hover:bg-peri/10 disabled:opacity-40 motion-safe:animate-[play-bob_4s_ease-in-out_infinite] ${className}`}
      >
        <ArrowDown className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5" />
      </button>
      {on && createPortal(<GravityField onDone={() => setOn(false)} />, document.body)}
    </>
  );
}

function GravityField({ onDone }: { onDone: () => void }) {
  const layerRef = useRef<HTMLDivElement>(null);
  const resetRef = useRef<() => void>(() => {});
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const layer = layerRef.current;
    if (!layer) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    document.documentElement.dataset.gravity = "on";

    // Pick what's visible, keeping only the outermost of nested matches.
    let found = [...document.querySelectorAll<HTMLElement>(FALLS)].filter((el) => {
      const r = el.getBoundingClientRect();
      const visible = el.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) ?? true;
      return (
        visible &&
        r.width > 0 && r.height > 0 && r.width < 420 && r.height < 90 &&
        r.bottom > 0 && r.top < vh && r.right > 0 && r.left < vw &&
        !el.closest("[data-no-gravity], header, [role=dialog]")
      );
    });
    found = found.filter((el) => !found.some((o) => o !== el && o.contains(el))).slice(0, MAX);

    const bodies: Body[] = found.map((home) => {
      const r = home.getBoundingClientRect();
      const cs = getComputedStyle(home);
      const el = home.cloneNode(true) as HTMLElement;
      el.removeAttribute("id");
      el.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
      COPY.forEach((p) => el.style.setProperty(p, cs.getPropertyValue(p)));
      // Plain text gets a tag behind it, so a pile stays readable.
      if (cs.backgroundColor === "rgba(0, 0, 0, 0)") {
        el.style.backgroundColor = "color-mix(in srgb, var(--color-abyss) 92%, transparent)";
        el.style.boxShadow = "0 0 0 1px var(--color-line-2)";
        if (cs.borderRadius === "0px") el.style.borderRadius = "4px";
      }
      Object.assign(el.style, {
        position: "absolute",
        left: "0",
        top: "0",
        margin: "0",
        width: `${r.width}px`,
        height: `${r.height}px`,
        boxSizing: "border-box",
        display: cs.display === "inline" ? "inline-block" : cs.display,
        opacity: "1",
        visibility: "visible",
        cursor: "grab",
        touchAction: "none",
        userSelect: "none",
        pointerEvents: "auto",
        transform: `translate3d(${r.left}px, ${r.top}px, 0)`,
        willChange: "transform",
      });
      layer.appendChild(el);
      const homeVisibility = home.style.visibility;
      home.style.visibility = "hidden";
      return {
        el,
        home,
        homeVisibility,
        x: r.left,
        y: r.top,
        w: r.width,
        h: r.height,
        vx: (Math.random() - 0.5) * 160,
        vy: -Math.random() * 220,
        held: false,
      };
    });

    // Physics: gravity, floor and walls, and boxes pushing each other apart.
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(1 / 30, (now - last) / 1000);
      last = now;
      for (const b of bodies) {
        if (b.held) continue;
        b.vy += G * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
      }
      for (let it = 0; it < 4; it++) {
        for (let i = 0; i < bodies.length; i++) {
          for (let j = i + 1; j < bodies.length; j++) {
            const a = bodies[i];
            const c = bodies[j];
            const ox = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x);
            const oy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y);
            if (ox <= 0 || oy <= 0) continue;
            const aShare = a.held ? 0 : c.held ? 1 : 0.5;
            const cShare = 1 - aShare;
            if (oy < ox) {
              const [top, bot] = a.y + a.h / 2 < c.y + c.h / 2 ? [a, c] : [c, a];
              const topShare = top === a ? aShare : cShare;
              top.y -= oy * topShare;
              bot.y += oy * (1 - topShare);
              if (!top.held && top.vy > bot.vy) top.vy = bot.vy * 0.5;
              top.vx *= 0.92;
            } else {
              const [left, right] = a.x + a.w / 2 < c.x + c.w / 2 ? [a, c] : [c, a];
              const leftShare = left === a ? aShare : cShare;
              left.x -= ox * leftShare;
              right.x += ox * (1 - leftShare);
              const v = (left.vx + right.vx) / 2;
              if (!left.held) left.vx = Math.min(left.vx, v) * 0.6;
              if (!right.held) right.vx = Math.max(right.vx, v) * 0.6;
            }
          }
        }
        for (const b of bodies) {
          if (b.held) continue;
          if (b.y + b.h > vh) {
            b.y = vh - b.h;
            b.vy = Math.abs(b.vy) > 140 ? -b.vy * 0.28 : 0;
            b.vx *= 0.9;
          }
          if (b.y < -400) b.y = -400;
          if (b.x < 0) {
            b.x = 0;
            b.vx = Math.abs(b.vx) * 0.45;
          } else if (b.x + b.w > vw) {
            b.x = vw - b.w;
            b.vx = -Math.abs(b.vx) * 0.45;
          }
        }
      }
      for (const b of bodies) b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0)`;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);

    // Pick up and fling
    const cleanups = bodies.map((b) => {
      let ox = 0;
      let oy = 0;
      let samples: { x: number; y: number; t: number }[] = [];
      const down = (e: PointerEvent) => {
        e.preventDefault();
        b.el.setPointerCapture(e.pointerId);
        b.held = true;
        b.vx = 0;
        b.vy = 0;
        ox = e.clientX - b.x;
        oy = e.clientY - b.y;
        samples = [{ x: e.clientX, y: e.clientY, t: performance.now() }];
        b.el.style.cursor = "grabbing";
        b.el.style.zIndex = "2";
      };
      const move = (e: PointerEvent) => {
        if (!b.held) return;
        b.x = e.clientX - ox;
        b.y = e.clientY - oy;
        samples.push({ x: e.clientX, y: e.clientY, t: performance.now() });
        if (samples.length > 5) samples.shift();
      };
      const up = () => {
        if (!b.held) return;
        b.held = false;
        const s0 = samples[0];
        const s1 = samples[samples.length - 1];
        const dt = Math.max(16, s1.t - s0.t) / 1000;
        const clamp = (v: number) => Math.max(-2600, Math.min(2600, v));
        b.vx = clamp((s1.x - s0.x) / dt);
        b.vy = clamp((s1.y - s0.y) / dt);
        b.el.style.cursor = "grab";
        b.el.style.zIndex = "";
      };
      const click = (e: MouseEvent) => e.preventDefault();
      b.el.addEventListener("pointerdown", down);
      b.el.addEventListener("pointermove", move);
      b.el.addEventListener("pointerup", up);
      b.el.addEventListener("pointercancel", up);
      b.el.addEventListener("click", click, true);
      return () => {
        b.el.removeEventListener("pointerdown", down);
        b.el.removeEventListener("pointermove", move);
        b.el.removeEventListener("pointerup", up);
        b.el.removeEventListener("pointercancel", up);
        b.el.removeEventListener("click", click, true);
      };
    });

    const restore = () => {
      bodies.forEach((b) => {
        b.home.style.visibility = b.homeVisibility;
        b.el.remove();
      });
    };

    // Reset: everything glides back to where it came from.
    let resetting = false;
    let timer = 0;
    resetRef.current = () => {
      if (resetting) return;
      resetting = true;
      cancelAnimationFrame(raf);
      bodies.forEach((b) => {
        const r = b.home.getBoundingClientRect();
        b.el.style.transition = "transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)";
        b.el.style.transform = `translate3d(${r.left}px, ${r.top}px, 0)`;
        b.el.style.pointerEvents = "none";
      });
      timer = window.setTimeout(() => {
        restore();
        doneRef.current();
      }, 850);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && resetRef.current();
    window.addEventListener("keydown", onKey);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      cleanups.forEach((fn) => fn());
      restore();
      delete document.documentElement.dataset.gravity;
    };
  }, []);

  return (
    <>
      <div ref={layerRef} data-no-drop className="pointer-events-none fixed inset-0 z-[75] overflow-hidden" />
      <motion.button
        type="button"
        autoFocus
        data-no-gravity
        onClick={() => resetRef.current()}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="fixed left-1/2 top-24 z-[80] inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-ink py-2.5 pl-4 pr-5 text-sm font-medium text-void shadow-2xl"
      >
        <RotateCcw className="h-4 w-4" />
        Reset gravity
      </motion.button>
    </>
  );
}
