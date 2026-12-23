"use client";

import { useEffect, useRef } from "react";
import { watchTheme } from "@/lib/theme";
import { PALETTES, createOrb } from "./orb";

type Star = { x: number; y: number; r: number; a: number; phase: number; speed: number; vx: number; vy: number };

/**
 * A quiet field of stars on a 2D canvas. Stars near the pointer brighten and
 * join into a constellation, with the closest one lit violet like the logo's
 * point. The logo itself, drawn as a turning constellation, holds the empty side.
 * With `chart`, that star is annotated like a reading on a star chart.
 */
export function StarField({ className = "", chart = false }: { className?: string; chart?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lite = window.matchMedia("(max-width: 767px), (pointer: coarse)").matches;

    let w = 0;
    let h = 0;
    let stars: Star[] = [];
    const build = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(lite ? 170 : 420, Math.round((w * h) / (lite ? 2200 : 3200)));
      stars = Array.from({ length: count }, () => {
        const bright = Math.random() < 0.1;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          r: bright ? 1.2 + Math.random() * 0.7 : 0.4 + Math.random() * 0.7,
          a: bright ? 0.65 + Math.random() * 0.3 : 0.18 + Math.random() * 0.4,
          phase: Math.random() * Math.PI * 2,
          speed: 0.4 + Math.random() * 1.2,
          vx: (Math.random() - 0.5) * 0.03,
          vy: -0.01 - Math.random() * 0.03,
        };
      });
    };

    const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-mono").trim() || "monospace";
    const label = { star: null as Star | null, since: 0 };
    const pad = (n: number, l = 2) => String(Math.floor(Math.abs(n))).padStart(l, "0");

    const drawOrb = createOrb();
    let ink = PALETTES.dark;

    const focus = { x: w * 0.7, y: h * 0.4, tx: 0, ty: 0, seen: 0, on: 0, init: false };
    const radius = () => (lite ? 140 : 220);

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);

      // On phones the headline fills the lower half, so the logo sits in the empty sky above it,
      // or half off the right edge when the screen is short
      const r = lite ? Math.min(w * 0.19, h * 0.1) : Math.min(w * 0.135, h * 0.235);
      drawOrb(ctx, lite ? w * (h < 740 ? 0.9 : 0.6) : w * 0.755, lite ? h * 0.205 : h * 0.35, r, reduce ? 4000 : t, ink);

      // Without a pointer nearby, the stars rest
      const awake = focus.seen > 0 && t - focus.seen < 3000 ? 1 : 0;
      focus.on += (awake - focus.on) * 0.04;
      if (!focus.init) {
        focus.x = focus.tx;
        focus.y = focus.ty;
        focus.init = true;
      }
      focus.x += (focus.tx - focus.x) * 0.07;
      focus.y += (focus.ty - focus.y) * 0.07;

      const R = radius();
      const near: { s: Star; k: number }[] = [];
      let closest: Star | null = null;
      let closestD = Infinity;

      for (const s of stars) {
        if (!reduce) {
          s.x += s.vx;
          s.y += s.vy;
          if (s.y < -4) s.y = h + 4;
          if (s.x < -4) s.x = w + 4;
          else if (s.x > w + 4) s.x = -4;
        }
        const d = Math.hypot(s.x - focus.x, s.y - focus.y);
        const k = reduce ? 0 : Math.max(0, 1 - d / R) * focus.on;
        if (k > 0.08) near.push({ s, k });
        if (d < closestD && s.r > 0.8) {
          closestD = d;
          closest = s;
        }
        const twinkle = reduce ? 1 : 0.65 + 0.35 * Math.sin(t * 0.001 * s.speed + s.phase);
        const alpha = Math.min(1, s.a * twinkle + k * 0.75);
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r * (1 + k * 0.7), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${ink.star},${alpha.toFixed(3)})`;
        ctx.fill();
      }

      // Constellation lines between stars inside the focus
      if (near.length > 1) {
        ctx.lineWidth = 0.7;
        const max = Math.min(near.length, 44);
        for (let a = 0; a < max; a++) {
          for (let b = a + 1; b < max; b++) {
            const p = near[a];
            const q = near[b];
            const d = Math.hypot(p.s.x - q.s.x, p.s.y - q.s.y);
            if (d > R * 0.6) continue;
            const o = Math.min(p.k, q.k) * (1 - d / (R * 0.6)) * 0.7;
            ctx.strokeStyle = `rgba(${ink.line},${o.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(p.s.x, p.s.y);
            ctx.lineTo(q.s.x, q.s.y);
            ctx.stroke();
          }
        }
      }

      // The closest bright star becomes the violet point
      if (closest && !reduce && closestD < R) {
        const k = (1 - closestD / R) * focus.on;
        const glow = ctx.createRadialGradient(closest.x, closest.y, 0, closest.x, closest.y, 18);
        glow.addColorStop(0, `rgba(118,87,246,${(0.55 * k).toFixed(3)})`);
        glow.addColorStop(1, "rgba(118,87,246,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(closest.x, closest.y, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(closest.x, closest.y, 2.6, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${ink.point},${(0.4 + 0.6 * k).toFixed(3)})`;
        ctx.fill();

        if (chart) {
          if (label.star !== closest) {
            label.star = closest;
            label.since = t;
          }
          // Fade each new reading in, and only once the focus has settled on it
          const o = Math.min(1, Math.max(0, (t - label.since - 150) / 450)) * Math.min(1, k * 1.6);
          if (o > 0.01) {
            // Point the leader away from the nearest edges so the text always fits
            const up = closest.y > 70;
            const dir = closest.x > w - 230 ? -1 : 1;
            const sx = closest.x + 8 * dir;
            const sy = closest.y + (up ? -8 : 8);
            const ex = closest.x + 34 * dir;
            const ey = closest.y + (up ? -34 : 34);
            const ux = ex + 150 * dir;
            ctx.strokeStyle = `rgba(${ink.line},${(0.5 * o).toFixed(3)})`;
            ctx.lineWidth = 0.75;
            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(ex, ey);
            ctx.lineTo(ux, ey);
            ctx.stroke();
            // Ring around the reading
            ctx.beginPath();
            ctx.arc(closest.x, closest.y, 7, 0, Math.PI * 2);
            ctx.stroke();

            const ra = (closest.x / Math.max(1, w)) * 24;
            const dec = 70 - (closest.y / Math.max(1, h)) * 140;
            const id = stars.indexOf(closest);
            ctx.textBaseline = "alphabetic";
            ctx.textAlign = dir > 0 ? "left" : "right";
            const tx = ex + 2 * dir;
            ctx.font = `500 10px ${mono}`;
            ctx.fillStyle = `rgba(${ink.star},${(0.85 * o).toFixed(3)})`;
            ctx.fillText(`CX-${pad(id, 3)}`, tx, ey - 6);
            ctx.font = `10px ${mono}`;
            ctx.fillStyle = `rgba(${ink.label},${(0.9 * o).toFixed(3)})`;
            const raM = (ra % 1) * 60;
            ctx.fillText(
              `RA ${pad(ra)}H ${pad(raM)}M · DEC ${dec >= 0 ? "+" : "−"}${pad(dec)}°`,
              tx,
              ey + 14,
            );
          }
        }
      }
    };

    build();
    focus.tx = w * 0.7;
    focus.ty = h * 0.4;

    let raf = 0;
    let running = false;
    const loop = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };
    const setRunning = (next: boolean) => {
      if (reduce) return;
      if (next && !running) raf = requestAnimationFrame(loop);
      if (!next) cancelAnimationFrame(raf);
      running = next;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = canvas.getBoundingClientRect();
      focus.tx = e.clientX - rect.left;
      focus.ty = e.clientY - rect.top;
      focus.seen = performance.now();
    };
    const onResize = () => {
      build();
      if (reduce) draw(0);
    };

    let inView = true;
    const sync = () => setRunning(inView && document.visibilityState === "visible");
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    io.observe(canvas);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", sync);
    if (!reduce) sync();
    const unwatch = watchTheme((theme) => {
      ink = PALETTES[theme];
      if (reduce) draw(0);
    });

    return () => {
      cancelAnimationFrame(raf);
      unwatch();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [chart]);

  return <canvas ref={ref} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
