"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { animate, useInView, useMotionValue, useMotionValueEvent } from "motion/react";
import { usePlayEnv } from "@/lib/play";

type V2 = [number, number];
type V3 = [number, number, number];
type Face = { pts: V2[]; parent?: number; hinge?: [V2, V2]; depth: number };
/** solid: how large the turning solid is drawn, relative to one edge of the net. */
type Shape = { name: string; facts: string; solid: number; verts: V3[]; edges: [number, number][]; faces: Face[] };

const S3 = Math.sqrt(3) / 2;
const TETRA = 0.354; // scales the (±1,±1,±1) tetrahedron to edge length 1
const PH = 0.8; // slant height of the pyramid's sides
const PY = Math.sqrt(PH * PH - 0.25); // the pyramid's height

/* Nets are drawn flat in units of one edge. Face 0 stays put; every other face
   hinges on an edge of its parent and folds up out of the page. */
const SHAPES: Record<"cube" | "tetra" | "pyramid", Shape> = {
  cube: {
    name: "Cube",
    facts: "6 faces · 12 edges · 8 vertices",
    solid: 1.7,
    verts: [-0.5, 0.5].flatMap((x) => [-0.5, 0.5].flatMap((y) => [-0.5, 0.5].map((z) => [x, y, z] as V3))),
    edges: [
      [0, 1], [2, 3], [4, 5], [6, 7],
      [0, 2], [1, 3], [4, 6], [5, 7],
      [0, 4], [1, 5], [2, 6], [3, 7],
    ],
    faces: [
      { pts: [[0, 0], [1, 0], [1, 1], [0, 1]], depth: 0 },
      { pts: [[0, -1], [1, -1], [1, 0], [0, 0]], parent: 0, hinge: [[0, 0], [1, 0]], depth: 1 },
      { pts: [[0, 1], [1, 1], [1, 2], [0, 2]], parent: 0, hinge: [[0, 1], [1, 1]], depth: 1 },
      { pts: [[-1, 0], [0, 0], [0, 1], [-1, 1]], parent: 0, hinge: [[0, 0], [0, 1]], depth: 1 },
      { pts: [[1, 0], [2, 0], [2, 1], [1, 1]], parent: 0, hinge: [[1, 0], [1, 1]], depth: 1 },
      { pts: [[0, 2], [1, 2], [1, 3], [0, 3]], parent: 2, hinge: [[0, 2], [1, 2]], depth: 2 },
    ],
  },
  tetra: {
    name: "Tetrahedron",
    facts: "4 faces · 6 edges · 4 vertices",
    solid: 1.25,
    verts: [
      [1, 1, 1],
      [1, -1, -1],
      [-1, 1, -1],
      [-1, -1, 1],
    ].map((v) => v.map((c) => c * TETRA) as V3),
    edges: [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]],
    faces: [
      { pts: [[0, 0], [1, 0], [0.5, S3]], depth: 0 },
      { pts: [[0, 0], [1, 0], [0.5, -S3]], parent: 0, hinge: [[0, 0], [1, 0]], depth: 1 },
      { pts: [[1, 0], [0.5, S3], [1.5, S3]], parent: 0, hinge: [[1, 0], [0.5, S3]], depth: 1 },
      { pts: [[0.5, S3], [0, 0], [-0.5, S3]], parent: 0, hinge: [[0.5, S3], [0, 0]], depth: 1 },
    ],
  },
  pyramid: {
    name: "Square pyramid",
    facts: "5 faces · 8 edges · 5 vertices",
    solid: 1.45,
    verts: [
      [-0.5, PY / 2, -0.5],
      [0.5, PY / 2, -0.5],
      [0.5, PY / 2, 0.5],
      [-0.5, PY / 2, 0.5],
      [0, -PY / 2, 0],
    ],
    edges: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 4], [2, 4], [3, 4]],
    faces: [
      { pts: [[0, 0], [1, 0], [1, 1], [0, 1]], depth: 0 },
      { pts: [[0, 0], [1, 0], [0.5, -PH]], parent: 0, hinge: [[0, 0], [1, 0]], depth: 1 },
      { pts: [[0, 1], [1, 1], [0.5, 1 + PH]], parent: 0, hinge: [[0, 1], [1, 1]], depth: 1 },
      { pts: [[0, 0], [0, 1], [-PH, 0.5]], parent: 0, hinge: [[0, 0], [0, 1]], depth: 1 },
      { pts: [[1, 0], [1, 1], [1 + PH, 0.5]], parent: 0, hinge: [[1, 0], [1, 1]], depth: 1 },
    ],
  },
};

const MARGIN = 26;
const ease = (x: number) => 1 - Math.pow(1 - x, 3);

/** Flattens point p towards the hinge line by s (0 = folded flat onto it, 1 = open). */
function foldAbout(p: V2, [a, b]: [V2, V2], s: number): V2 {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u: V2 = [(b[0] - a[0]) / len, (b[1] - a[1]) / len];
  const d: V2 = [p[0] - a[0], p[1] - a[1]];
  const along = d[0] * u[0] + d[1] * u[1];
  const perp: V2 = [d[0] - along * u[0], d[1] - along * u[1]];
  return [a[0] + along * u[0] + s * perp[0], a[1] + along * u[1] + s * perp[1]];
}

/**
 * A small wireframe solid turning slowly in 3D. Clicking it unfolds the solid
 * into its flat net, with the net's size measured; clicking again folds it back.
 */
export function Specimen({
  shape: kind,
  fig,
  size = 168,
  className = "",
}: {
  shape: keyof typeof SHAPES;
  fig: string;
  /** Drawn at 1:1, so the measurements are true pixels. */
  size?: number;
  className?: string;
}) {
  const shape = SHAPES[kind];
  const { reduce } = usePlayEnv();
  const wrapRef = useRef<HTMLDivElement>(null);
  const inView = useInView(wrapRef, { margin: "100px" });
  const lineRefs = useRef<(SVGLineElement | null)[]>([]);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const t = useMotionValue(0);
  const [tv, setTv] = useState(0);
  useMotionValueEvent(t, "change", setTv);

  // Fit the unfolded net in the box; the turning solid is drawn at its centre.
  const layout = useMemo(() => {
    const all = shape.faces.flatMap((f) => f.pts);
    const xs = all.map((p) => p[0]);
    const ys = all.map((p) => p[1]);
    const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const k = (size - MARGIN * 2) / Math.max(maxX - minX, maxY - minY);
    const ox = (size - (maxX - minX) * k) / 2 - minX * k;
    const oy = (size - (maxY - minY) * k) / 2 - minY * k;
    return { minX, maxX, minY, maxY, k, ox, oy };
  }, [shape, size]);

  // Turning wireframe, drawn straight into the SVG each frame.
  useEffect(() => {
    if (open) return;
    let ay = 0.6;
    let time = 0;
    let raf = 0;
    let last = performance.now();
    const draw = () => {
      const ax = 0.45 + Math.sin(time * 0.3) * 0.25;
      const p = shape.verts.map(([x, y, z]) => {
        const x1 = x * Math.cos(ay) + z * Math.sin(ay);
        const z1 = -x * Math.sin(ay) + z * Math.cos(ay);
        const y2 = y * Math.cos(ax) - z1 * Math.sin(ax);
        const z2 = y * Math.sin(ax) + z1 * Math.cos(ax);
        const r = layout.k * shape.solid;
        return [size / 2 + x1 * r, size / 2 + y2 * r, z2] as const;
      });
      shape.edges.forEach(([i, j], n) => {
        const el = lineRefs.current[n];
        if (!el) return;
        el.setAttribute("x1", p[i][0].toFixed(2));
        el.setAttribute("y1", p[i][1].toFixed(2));
        el.setAttribute("x2", p[j][0].toFixed(2));
        el.setAttribute("y2", p[j][1].toFixed(2));
        el.setAttribute("stroke-opacity", ((p[i][2] + p[j][2]) / 2 > 0 ? 0.35 : 0.95).toString());
      });
    };
    draw();
    if (reduce || !inView) return;
    const loop = (now: number) => {
      const dt = Math.min(64, now - last) / 1000;
      last = now;
      time += dt;
      ay += dt * 0.55;
      draw();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [open, reduce, inView, shape, layout, size]);

  const toggle = async () => {
    if (busy) return;
    setBusy(true);
    if (!open) {
      setOpen(true);
      await animate(t, 1, { duration: reduce ? 0 : 1.3, delay: reduce ? 0 : 0.25, ease: "linear" });
    } else {
      await animate(t, 0, { duration: reduce ? 0 : 0.9, ease: "linear" });
      setOpen(false);
    }
    setBusy(false);
  };

  const maxDepth = Math.max(...shape.faces.map((f) => f.depth));
  const faceS = (f: Face) => ease(Math.min(1, Math.max(0, tv * maxDepth - (f.depth - 1))));
  const place = (p: V2, i: number): V2 => {
    let q = p;
    let f = shape.faces[i];
    while (f.parent !== undefined && f.hinge) {
      q = foldAbout(q, f.hinge, faceS(f));
      i = f.parent;
      f = shape.faces[i];
    }
    return [layout.ox + q[0] * layout.k, layout.oy + q[1] * layout.k];
  };

  const { minX, maxX, minY, maxY, k, ox, oy } = layout;
  const w = Math.round((maxX - minX) * k);
  const h = Math.round((maxY - minY) * k);
  const bottom = oy + maxY * k + 10;
  const right = ox + maxX * k + 10;
  const measured = open && tv >= 1 && !busy;

  return (
    <div ref={wrapRef} className={`motion-safe:animate-[play-bob_6s_ease-in-out_infinite] ${className}`}>
      <button
        type="button"
        onClick={toggle}
        aria-pressed={open}
        aria-label={open ? `Fold the ${shape.name.toLowerCase()} back up` : `Unfold the ${shape.name.toLowerCase()}`}
        className="group block rounded-2xl outline-none focus-visible:ring-1 focus-visible:ring-peri"
        style={{ width: size, height: size }}
      >
        <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden="true" className="overflow-visible">
          {/* Solid */}
          <g className="transition-opacity duration-300" style={{ opacity: open ? 0 : 1 }}>
            {shape.edges.map((_, n) => (
              <line
                key={n}
                ref={(el) => {
                  lineRefs.current[n] = el;
                }}
                stroke="#A5B4FC"
                strokeWidth={1.1}
                strokeLinecap="round"
                className="transition-[stroke] duration-300 group-hover:stroke-[#C9C6FF]"
              />
            ))}
          </g>

          {/* Net */}
          <g className="transition-opacity duration-300" style={{ opacity: open ? 1 : 0 }}>
            {shape.faces.map((f, i) => (
              <polygon
                key={i}
                points={f.pts.map((p) => place(p, i).join(",")).join(" ")}
                fill={i === 0 ? "rgba(118,87,246,0.22)" : "rgba(118,87,246,0.08)"}
                stroke="#A5B4FC"
                strokeWidth={1}
                strokeLinejoin="round"
              />
            ))}
          </g>

          {/* Measurements */}
          <g
            className="transition-opacity duration-500"
            style={{ opacity: measured ? 1 : 0 }}
            stroke="#5C5F75"
            strokeWidth={0.75}
            fill="#8B8DA3"
            fontFamily="var(--font-geist-mono), ui-monospace, monospace"
            fontSize={7.5}
            letterSpacing={0.6}
          >
            <line x1={ox + minX * k} y1={bottom} x2={ox + maxX * k} y2={bottom} />
            <line x1={ox + minX * k} y1={bottom - 3} x2={ox + minX * k} y2={bottom + 3} />
            <line x1={ox + maxX * k} y1={bottom - 3} x2={ox + maxX * k} y2={bottom + 3} />
            <text x={ox + ((minX + maxX) / 2) * k} y={bottom + 11} textAnchor="middle" stroke="none">
              {w} PX
            </text>
            <line x1={right} y1={oy + minY * k} x2={right} y2={oy + maxY * k} />
            <line x1={right - 3} y1={oy + minY * k} x2={right + 3} y2={oy + minY * k} />
            <line x1={right - 3} y1={oy + maxY * k} x2={right + 3} y2={oy + maxY * k} />
            <text
              x={right + 11}
              y={oy + ((minY + maxY) / 2) * k}
              textAnchor="middle"
              stroke="none"
              transform={`rotate(90 ${right + 11} ${oy + ((minY + maxY) / 2) * k})`}
            >
              {h} PX
            </text>
          </g>
        </svg>
      </button>
      <p className="label-mono mt-2 text-center leading-relaxed text-dim" aria-live="polite">
        <span className="block">{open ? shape.name : `Fig. ${fig} — ${shape.name}`}</span>
        {open && <span className="block text-[10px] text-mute">{shape.facts}</span>}
      </p>
    </div>
  );
}
