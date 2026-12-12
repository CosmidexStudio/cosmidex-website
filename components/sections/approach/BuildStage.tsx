"use client";

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";

/**
 * A product built in front of the reader, one step at a time: a room-booking app.
 * Discover: research notes snap together into the problem.
 * Define:   the problem becomes the brief and the screen's wireframe draws itself.
 * Engineer: code types out in an editor; each component slides out of it into its slot.
 * Evolve:   it goes live, fills up with bookings, and a phone version is pulled out of it.
 * `progress` runs 0 → 1 across the four steps. Drawn on a 640 × 520 board, scaled to fit.
 */

const W = 640;
const H = 520;
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeBack = (t: number) => {
  const c1 = 1.5;
  return 1 + (c1 + 1) * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};
/** Progress through [a, b] of step k, where each step owns a quarter and rests at its end. */
const at = (k: number, a: number, b: number) => (v: number) => clamp01(((v * 4 - k) / 0.85 - a) / (b - a));

type Rect = [number, number, number, number]; // x, y, w, h
const rectPath = ([x, y, w, h]: Rect, r = 8) =>
  `M ${x + r} ${y} H ${x + w - r} Q ${x + w} ${y} ${x + w} ${y + r} V ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} H ${x + r} Q ${x} ${y + h} ${x} ${y + h - r} V ${y + r} Q ${x} ${y} ${x + r} ${y} Z`;

// ── Discover ────────────────────────────────────────────────────────────
const NOTES = [
  { tag: "Interview", text: "Booking a room takes a chain of emails", from: [14, 30, -6], to: [16, 92] },
  { tag: "Pain point", text: "Nobody knows which rooms are free", from: [400, 8, 5], to: [438, 66] },
  { tag: "Goal", text: "Book a space in two taps", from: [482, 214, -4], to: [458, 318] },
  { tag: "Constraint", text: "Must work on mobile", from: [36, 352, 5], to: [18, 330] },
  { tag: "Success", text: "No more double bookings", from: [258, 430, -5], to: [238, 414] },
] as const;
const NOTE_W = 164;
const PROBLEM: Rect = [196, 196, 248, 104];
const BRIEF = { x: 0, y: 0, scale: 0.66 };

// ── The product ─────────────────────────────────────────────────────────
const WIN: Rect = [212, 40, 428, 340];
const CHROME = 26;
const PARTS: { label: string; r: Rect; code: [string, string] }[] = [
  { label: "Top bar", r: [12, CHROME + 8, 404, 30], code: ["<TopBar", "  date={today} />"] },
  { label: "Rooms", r: [12, 74, 118, 214], code: ["<RoomList", "  rooms={available} />"] },
  { label: "Schedule", r: [140, 74, 276, 214], code: ["<Schedule", "  slots={week} />"] },
  { label: "Book", r: [140, 298, 276, 32], code: ["<BookButton", "  onTap={book} />"] },
];
const TESTS = ["no double bookings", "books in two taps"];

// ── Engineer: the editor ────────────────────────────────────────────────
const ED: Rect = [0, 92, 196, 300];
const LINE_H = 17;
const lineY = (row: number) => ED[1] + 34 + row * LINE_H;
// Component i is typed over `type`, then slides out over `slide` (both in Engineer's 0–1)
const timing = (i: number) => {
  const a = 0.1 + i * 0.19;
  return { type: [a, a + 0.11] as const, slide: [a + 0.11, a + 0.2] as const };
};

export function BuildStage({ progress }: { progress: MotionValue<number> }) {
  return (
    <Fit>
      <Links progress={progress} />
      {NOTES.map((_, i) => (
        <Note key={i} i={i} progress={progress} />
      ))}
      <Problem progress={progress} />
      <Window progress={progress} />
      <Editor progress={progress} />
      {PARTS.map((_, i) => (
        <Part key={i} i={i} progress={progress} />
      ))}
      <Phone progress={progress} />
      <Toast progress={progress} />
    </Fit>
  );
}

/** Scales the fixed-size board to the width it's given. */
function Fit({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(1.15, el.clientWidth / W)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="relative w-full" style={{ aspectRatio: `${W} / ${H}`, maxHeight: H * 1.15 }}>
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{ width: W, height: H, transform: `scale(${scale || 0.0001})`, opacity: scale ? 1 : 0 }}
      >
        {children}
      </div>
    </div>
  );
}

// ── Discover ────────────────────────────────────────────────────────────
function Note({ i, progress }: { i: number; progress: MotionValue<number> }) {
  const n = NOTES[i];
  // Each note snaps into place in turn, with a little overshoot
  const t = useTransform(progress, (v) => easeBack(at(0, 0.08 + i * 0.07, 0.38 + i * 0.07)(v)));
  const x = useTransform(t, (v) => mix(n.from[0], n.to[0], v));
  const y = useTransform(t, (v) => mix(n.from[1], n.to[1], v));
  const rotate = useTransform(t, (v) => mix(n.from[2], 0, v));
  // Then they're swept into the brief
  const sweep = useTransform(progress, (v) => easeOut(at(1, 0, 0.25)(v)));
  const sx = useTransform([x, sweep], ([a, s]: number[]) => mix(a, BRIEF.x + 20, s));
  const sy = useTransform([y, sweep], ([a, s]: number[]) => mix(a, BRIEF.y + 20, s));
  const scale = useTransform(sweep, (s) => 1 - s * 0.6);
  const opacity = useTransform(sweep, (s) => 1 - clamp01((s - 0.4) / 0.6));
  return (
    <motion.div className="absolute left-0 top-0 origin-top-left" style={{ x: sx, y: sy, rotate, scale, opacity, width: NOTE_W }}>
      <motion.div
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 4 + i * 0.6, repeat: Infinity, ease: "easeInOut" }}
        className="rounded-xl border border-line-2 bg-[#141729] px-3.5 py-3 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.6)]"
      >
        <span className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-violet-soft">{n.tag}</span>
        <p className="mt-1.5 text-[12.5px] leading-snug text-ink/90">{n.text}</p>
      </motion.div>
    </motion.div>
  );
}

function Links({ progress }: { progress: MotionValue<number> }) {
  const draw = useTransform(progress, at(0, 0.45, 0.8));
  const opacity = useTransform(progress, (v) => (1 - at(1, 0, 0.12)(v)) * 0.55);
  const cx = PROBLEM[0] + PROBLEM[2] / 2;
  const cy = PROBLEM[1] + PROBLEM[3] / 2;
  return (
    <motion.svg className="absolute inset-0" width={W} height={H} style={{ opacity }} aria-hidden="true">
      {NOTES.map((n, i) => (
        <motion.path
          key={i}
          d={`M ${n.to[0] + NOTE_W / 2} ${n.to[1] + 30} L ${cx} ${cy}`}
          stroke="#A5B4FC"
          fill="none"
          style={{ pathLength: draw }}
        />
      ))}
    </motion.svg>
  );
}

function Problem({ progress }: { progress: MotionValue<number> }) {
  const pop = useTransform(progress, (v) => easeBack(at(0, 0.55, 0.85)(v)));
  const settle = useTransform(progress, (v) => easeOut(at(1, 0, 0.28)(v)));
  const x = useTransform(settle, (t) => mix(PROBLEM[0], BRIEF.x, t));
  const y = useTransform(settle, (t) => mix(PROBLEM[1], BRIEF.y, t));
  const scale = useTransform([pop, settle], ([p, t]: number[]) => mix(1, BRIEF.scale, t) * mix(0.85, 1, p));
  const opacity = useTransform(pop, (p) => clamp01(p * 1.5));
  const asProblem = useTransform(settle, (t) => (t < 0.5 ? 1 : 0));
  const asBrief = useTransform(settle, (t) => (t < 0.5 ? 0 : 1));
  return (
    <motion.div
      className="absolute left-0 top-0 origin-top-left rounded-2xl border border-violet/50 bg-[#1A1636] p-4 shadow-[0_20px_50px_-20px_rgba(118,87,246,0.6)]"
      style={{ x, y, scale, opacity, width: PROBLEM[2] }}
    >
      <div className="relative h-3 font-mono text-[9.5px] uppercase tracking-[0.16em] text-peri">
        <motion.span style={{ opacity: asProblem }} className="absolute">
          The problem
        </motion.span>
        <motion.span style={{ opacity: asBrief }} className="absolute">
          The brief
        </motion.span>
      </div>
      <p className="mt-2 font-display text-[17px] leading-tight tracking-tight text-ink">
        People need to find and book a space in seconds — from anywhere.
      </p>
    </motion.div>
  );
}

// ── Define + the product shell ──────────────────────────────────────────
function Window({ progress }: { progress: MotionValue<number> }) {
  const [wx, wy, ww, wh] = WIN;
  const frameDraw = useTransform(progress, at(1, 0.15, 0.45));
  const solid = useTransform(progress, at(2, 0, 0.1));
  const blueprint = useTransform(solid, (t) => 1 - t * 0.85);
  const live = useTransform(progress, at(3, 0, 0.15));
  const chrome = useTransform(progress, at(1, 0.4, 0.5));

  return (
    <div className="absolute" style={{ left: wx, top: wy, width: ww, height: wh }}>
      <motion.div
        style={{ opacity: solid }}
        className="absolute inset-0 rounded-2xl border border-line-2 bg-[#10121F] shadow-[0_30px_80px_-30px_rgba(0,0,0,0.8)]"
      />
      {/* The wireframe draws itself */}
      <motion.svg className="absolute inset-0 overflow-visible" width={ww} height={wh} style={{ opacity: blueprint }} aria-hidden="true">
        <motion.path d={rectPath([0.5, 0.5, ww - 1, wh - 1], 16)} fill="none" stroke="#A5B4FC" strokeOpacity="0.6" style={{ pathLength: frameDraw }} />
        <motion.path d={`M 0 ${CHROME} H ${ww}`} stroke="#A5B4FC" strokeOpacity="0.3" style={{ pathLength: frameDraw }} />
        {PARTS.map((_, i) => (
          <Wire key={i} i={i} progress={progress} />
        ))}
      </motion.svg>
      {PARTS.map((_, i) => (
        <WireLabel key={i} i={i} progress={progress} />
      ))}

      <motion.div style={{ opacity: chrome }} className="absolute inset-x-0 top-0 flex h-[26px] items-center gap-1.5 px-3">
        {[0, 1, 2].map((k) => (
          <span key={k} className="h-[7px] w-[7px] rounded-full bg-line-2" />
        ))}
        <span className="ml-3 h-3 w-32 rounded-full bg-line" />
        <motion.span
          style={{ opacity: live }}
          className="ml-auto flex items-center gap-1.5 rounded-full border border-violet/40 bg-violet/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-ink"
        >
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-peri" />
          Live
        </motion.span>
      </motion.div>
    </div>
  );
}

function Wire({ i, progress }: { i: number; progress: MotionValue<number> }) {
  const draw = useTransform(progress, at(1, 0.4 + i * 0.1, 0.6 + i * 0.1));
  const [a] = timing(i).slide;
  const gone = useTransform(progress, (v) => 1 - at(2, a, a + 0.06)(v));
  return (
    <motion.path d={rectPath(PARTS[i].r)} fill="none" stroke="#A5B4FC" strokeOpacity="0.5" style={{ pathLength: draw, opacity: gone }} />
  );
}

function WireLabel({ i, progress }: { i: number; progress: MotionValue<number> }) {
  const [x, y, w, h] = PARTS[i].r;
  const [a] = timing(i).slide;
  const opacity = useTransform(progress, (v) => at(1, 0.55 + i * 0.1, 0.65 + i * 0.1)(v) * (1 - at(2, a, a + 0.06)(v)));
  return (
    <motion.span
      style={{ left: x, top: y, width: w, height: h, opacity }}
      className="absolute flex items-center justify-center font-mono text-[9px] uppercase tracking-[0.16em] text-peri/75"
    >
      {PARTS[i].label}
    </motion.span>
  );
}

// ── Engineer ────────────────────────────────────────────────────────────
function Editor({ progress }: { progress: MotionValue<number> }) {
  const [x, y, w, h] = ED;
  const open = useTransform(progress, (v) => easeOut(at(2, 0, 0.1)(v)));
  // Once it ships, the editor steps aside for the phone
  const close = useTransform(progress, at(3, 0.12, 0.3));
  const opacity = useTransform([open, close], ([o, c]: number[]) => o * (1 - c));
  const ey = useTransform(open, (o) => (1 - o) * 16);
  return (
    <motion.div
      className="absolute rounded-xl border border-line-2 bg-[#0C0E19] font-mono text-[10px]"
      style={{ left: x, top: y, width: w, height: h, opacity, y: ey }}
    >
      <div className="flex h-7 items-center gap-2 border-b border-line px-3 text-[9px] text-dim">
        <span className="h-1.5 w-1.5 rounded-full bg-violet" />
        BookingApp.tsx
      </div>
      {PARTS.map((p, i) => p.code.map((line, j) => <Typed key={`${i}-${j}`} text={line} row={i * 2 + j} i={i} half={j} progress={progress} />))}
      {TESTS.map((t, k) => (
        <Test key={t} text={t} row={PARTS.length * 2 + 0.6 + k} when={0.86 + k * 0.05} progress={progress} />
      ))}
    </motion.div>
  );
}

function Typed({ text, row, i, half, progress }: { text: string; row: number; i: number; half: number; progress: MotionValue<number> }) {
  const [a, b] = timing(i).type;
  const mid = (a + b) / 2;
  const typing = at(2, half ? mid : a, half ? b : mid);
  const shown = useTransform(progress, (v) => text.slice(0, Math.round(typing(v) * text.length)));
  // Code dims once its component has shipped into the app
  const slide = timing(i).slide[0];
  const opacity = useTransform(progress, (v) => (typing(v) > 0 ? 1 : 0) * (1 - at(2, slide, slide + 0.05)(v) * 0.5));
  return (
    <motion.div className="absolute left-0 flex whitespace-pre" style={{ top: lineY(row) - ED[1], opacity }}>
      <span className="w-7 pr-2 text-right text-dim/60">{row + 1}</span>
      <motion.span className={half ? "text-mute" : "text-peri"}>{shown}</motion.span>
    </motion.div>
  );
}

function Test({ text, row, when, progress }: { text: string; row: number; when: number; progress: MotionValue<number> }) {
  const run = useTransform(progress, at(2, when - 0.04, when));
  const pass = useTransform(run, (v) => (v >= 1 ? 1 : 0));
  return (
    <motion.div className="absolute left-3 right-3 flex items-center gap-2" style={{ top: lineY(row) - ED[1], opacity: run }}>
      <motion.span className="w-2 text-emerald-300/90" style={{ opacity: pass }}>
        ✓
      </motion.span>
      <span className="truncate text-mute">{text}</span>
    </motion.div>
  );
}

/** A finished component, sliding out of the editor into its slot in the app. */
function Part({ i, progress }: { i: number; progress: MotionValue<number> }) {
  const [rx, ry, rw, rh] = PARTS[i].r;
  const left = WIN[0] + rx;
  const top = WIN[1] + ry;
  const [a, b] = timing(i).slide;
  const t = useTransform(progress, at(2, a, b));
  const e = useTransform(t, easeBack);
  // Starts at the end of its own lines of code
  const fromX = ED[0] + ED[2] - 60 - left;
  const fromY = lineY(i * 2) - top;
  const x = useTransform(e, (v) => mix(fromX, 0, v));
  const y = useTransform(e, (v) => mix(fromY, 0, v));
  const scale = useTransform(e, (v) => mix(0.35, 1, v));
  const opacity = useTransform(t, (v) => clamp01(v * 4));
  return (
    <motion.div className="absolute origin-top-left" style={{ left, top, width: rw, height: rh, x, y, scale, opacity }}>
      {i === 0 && <TopBar />}
      {i === 1 && <RoomList progress={progress} />}
      {i === 2 && <Schedule progress={progress} />}
      {i === 3 && (
        <div className="flex h-full items-center justify-between rounded-lg bg-violet px-4 text-[11px] font-medium text-white">
          <span>Book Studio B · 14:00</span>
          <span className="font-mono text-[9px] text-white/70">2 taps</span>
        </div>
      )}
    </motion.div>
  );
}

function TopBar() {
  return (
    <div className="flex h-full items-center justify-between">
      <div className="flex items-center gap-2">
        <span className="h-4 w-4 rounded-md bg-gradient-to-br from-violet to-peri" />
        <span className="font-display text-[15px] tracking-tight text-ink">Spaces</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="rounded-full border border-line px-2.5 py-1 font-mono text-[9px] text-mute">Thu 14</span>
        <span className="h-6 w-6 rounded-full bg-gradient-to-br from-peri to-violet" />
      </div>
    </div>
  );
}

const ROOMS = ["Studio A", "Studio B", "Focus 1", "Focus 2", "Boardroom"];

function RoomList({ progress }: { progress: MotionValue<number> }) {
  return (
    <div className="h-full rounded-xl border border-line bg-white/[0.02] p-2.5">
      <span className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-dim">Rooms</span>
      <div className="mt-2 space-y-1">
        {ROOMS.map((r, k) => (
          <RoomRow key={r} name={r} k={k} progress={progress} />
        ))}
      </div>
    </div>
  );
}

function RoomRow({ name, k, progress }: { name: string; k: number; progress: MotionValue<number> }) {
  // Once live, rooms fill up through the day
  const busy = useTransform(progress, (v) => (k % 2 === 0 && at(3, 0.2 + k * 0.08, 0.3 + k * 0.08)(v) >= 1 ? 1 : 0));
  const free = useTransform(busy, (b) => 1 - b);
  return (
    <div className={`flex items-center justify-between rounded-md px-2 py-[7px] text-[10.5px] ${k === 1 ? "bg-violet/20 text-ink" : "text-mute"}`}>
      {name}
      <span className="relative h-1.5 w-1.5">
        <motion.span style={{ opacity: free }} className="absolute inset-0 rounded-full bg-emerald-300/80" />
        <motion.span style={{ opacity: busy }} className="absolute inset-0 rounded-full bg-violet" />
      </span>
    </div>
  );
}

// Booked slots: [column, row, rows tall]; the second set fills in once it's live
const BOOKED: [number, number, number][] = [
  [0, 0, 2],
  [1, 3, 1],
  [2, 1, 2],
  [3, 4, 2],
];
const LATER: [number, number, number][] = [
  [0, 3, 2],
  [1, 0, 2],
  [2, 4, 1],
  [3, 1, 2],
];
const TIMES = ["09", "10", "11", "12", "13", "14"];
const GRID = { colW: 56, rowH: 26, gap: 4, x0: 34, y0: 22 };
const cellStyle = (c: number, r: number, span = 1) => ({
  left: GRID.x0 + c * (GRID.colW + GRID.gap),
  top: GRID.y0 + r * (GRID.rowH + GRID.gap),
  width: GRID.colW,
  height: span * GRID.rowH + (span - 1) * GRID.gap,
});

function Schedule({ progress }: { progress: MotionValue<number> }) {
  return (
    <div className="relative h-full rounded-xl border border-line bg-white/[0.02]">
      {["A", "B", "F1", "F2"].map((c, k) => (
        <span key={c} className="absolute font-mono text-[8.5px] text-dim" style={{ left: cellStyle(k, 0).left + 4, top: 6 }}>
          {c}
        </span>
      ))}
      {TIMES.map((t, k) => (
        <span key={t} className="absolute font-mono text-[8.5px] text-dim" style={{ left: 10, top: cellStyle(0, k).top + 8 }}>
          {t}
        </span>
      ))}
      {Array.from({ length: 4 * 6 }, (_, k) => (
        <span key={k} className="absolute rounded-[5px] border border-line/70" style={cellStyle(k % 4, Math.floor(k / 4))} />
      ))}
      {BOOKED.map(([c, r, s], k) => (
        <span key={k} className="absolute rounded-[5px] bg-gradient-to-b from-violet to-violet/70" style={cellStyle(c, r, s)} />
      ))}
      {LATER.map((s, k) => (
        <LiveSlot key={k} s={s} k={k} progress={progress} />
      ))}
      {/* The booking being made: Studio B at 14:00 */}
      <span className="absolute rounded-[5px] border border-dashed border-peri bg-peri/15" style={cellStyle(1, 5)} />
    </div>
  );
}

function LiveSlot({ s: [c, r, span], k, progress }: { s: [number, number, number]; k: number; progress: MotionValue<number> }) {
  const t = useTransform(progress, (v) => easeBack(at(3, 0.2 + k * 0.1, 0.32 + k * 0.1)(v)));
  const opacity = useTransform(t, (v) => clamp01(v * 3));
  return (
    <motion.span
      className="absolute origin-top rounded-[5px] bg-gradient-to-b from-peri/80 to-violet/70"
      style={{ ...cellStyle(c, r, span), scaleY: t, opacity }}
    />
  );
}

// ── Evolve ──────────────────────────────────────────────────────────────
function Phone({ progress }: { progress: MotionValue<number> }) {
  // Pulled out of the desktop app, into its own device
  const t = useTransform(progress, at(3, 0.3, 0.75));
  const e = useTransform(t, easeBack);
  const x = useTransform(e, (v) => mix(WIN[0] + 150, 36, v));
  const y = useTransform(e, (v) => mix(WIN[1] + 100, 132, v));
  const scale = useTransform(e, (v) => mix(0.4, 1, v));
  const opacity = useTransform(t, (v) => clamp01(v * 3));
  return (
    <motion.div
      className="absolute left-0 top-0 h-[244px] w-[126px] origin-top-left rounded-[24px] border border-line-2 bg-[#10121F] p-2.5 shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)]"
      style={{ x, y, scale, opacity }}
    >
      <div className="mx-auto h-1 w-8 rounded-full bg-line-2" />
      <div className="mt-3 px-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-dim">Thu 14 · 14:00</div>
      <div className="mt-1 px-0.5 font-display text-[13px] leading-tight text-ink">Studio B is free</div>
      <div className="mt-3 grid grid-cols-3 gap-1">
        {["13:00", "14:00", "15:00"].map((s, k) => (
          <span
            key={s}
            className={`rounded-md py-1 text-center font-mono text-[8px] ${k === 1 ? "bg-violet/30 text-ink ring-1 ring-peri/60" : "border border-line text-dim"}`}
          >
            {s}
          </span>
        ))}
      </div>
      <div className="mt-2 space-y-1">
        {["Seats 6", "Screen", "Whiteboard"].map((f) => (
          <div key={f} className="rounded-md border border-line px-2 py-1 text-[8.5px] text-mute">
            {f}
          </div>
        ))}
      </div>
      <div className="absolute inset-x-2.5 bottom-3 rounded-lg bg-violet py-2 text-center text-[9.5px] font-medium text-white">Book</div>
    </motion.div>
  );
}

function Toast({ progress }: { progress: MotionValue<number> }) {
  const t = useTransform(progress, at(3, 0.7, 0.88));
  const y = useTransform(t, (v) => (1 - easeOut(v)) * -10);
  return (
    <motion.div
      className="absolute left-[404px] top-[2px] flex items-center gap-2 rounded-full border border-line-2 bg-[#171A29] px-3 py-1.5"
      style={{ opacity: t, y }}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-peri" />
      <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink">v1.1 shipped</span>
      <span className="font-mono text-[9.5px] text-dim">· mobile</span>
    </motion.div>
  );
}
