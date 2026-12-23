"use client";

import { motion } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/hooks";

/**
 * Small figures that illustrate each principle card.
 * The SVG figures are drawn twice: a compact layout for phones (larger type, tighter geometry)
 * and a wide one from md up, so the labels stay legible at both sizes.
 */

const EASE = [0.16, 1, 0.3, 1] as const;
const VIEW = { once: true, margin: "0px 0px -20% 0px" } as const;
const MONO = "var(--font-mono)";

const PHONE = "block h-auto w-full md:hidden";
const WIDE = "absolute inset-0 hidden h-full w-full md:block";

type FigureProps = { accent: string };

/* ───────── A: handoffs lose context, one team keeps it ───────── */

type HandoffLayout = {
  w: number;
  h: number;
  x0: number;
  col: number;
  gap: number;
  font: number;
  track: number;
  stageFont: number;
  stageTrack: number;
  labels: string[];
  /** Row 1: label baseline, stage boxes, brief cards */
  r1: number;
  boxY: number;
  boxH: number;
  card1: number;
  /** Row 2: label baseline, stage labels, the shared line, brief cards */
  r2: number;
  stageY: number;
  lineY: number;
  card2: number;
  cardW: number;
  cardH: number;
};

const HANDOFF_WIDE: HandoffLayout = {
  w: 480,
  h: 300,
  x0: 18,
  col: 99,
  gap: 16,
  font: 11.5,
  track: 1,
  stageFont: 10.5,
  stageTrack: 0.3,
  labels: ["Strategy", "Design", "Engineering", "Infrastructure"],
  r1: 34,
  boxY: 46,
  boxH: 32,
  card1: 88,
  r2: 168,
  stageY: 196,
  lineY: 208,
  card2: 222,
  cardW: 56,
  cardH: 40,
};

// Phones: shorter stage names so they stay legible at a larger size
const HANDOFF_PHONE: HandoffLayout = {
  w: 320,
  h: 226,
  x0: 12,
  col: 68,
  gap: 9,
  font: 12.5,
  track: 0.8,
  stageFont: 11.5,
  stageTrack: 0.2,
  labels: ["Strategy", "Design", "Build", "Infra"],
  r1: 20,
  boxY: 30,
  boxH: 28,
  card1: 66,
  r2: 128,
  stageY: 152,
  lineY: 162,
  card2: 174,
  cardW: 46,
  cardH: 34,
};

/** The same brief passed between separate teams loses a line at every handoff; one team keeps all of it. */
export function HandoffFigure({ accent }: FigureProps) {
  return (
    <>
      <Handoff accent={accent} g={HANDOFF_PHONE} className={PHONE} />
      <Handoff accent={accent} g={HANDOFF_WIDE} className={WIDE} />
    </>
  );
}

const MUTE = "var(--color-mute)";
const DIM = "var(--color-dim)";
const INK = "var(--color-ink)";
// Row 1 plays first, then row 2
const STEP = 0.4;
const ROW2 = 0.3 + STEP * 4 + 0.3;

function Handoff({ accent, g, className }: FigureProps & { g: HandoffLayout; className: string }) {
  const text = { fontFamily: MONO, fontSize: g.font, letterSpacing: g.track };
  const stage = { fontFamily: MONO, fontSize: g.stageFont, letterSpacing: g.stageTrack };
  const left = (i: number) => g.x0 + i * (g.col + g.gap);
  const mid = (i: number) => left(i) + g.col / 2;
  const end = g.w - g.x0;
  // Reduced motion: everything is simply there
  const reduce = usePrefersReducedMotion();
  const fade = (delay: number) => (reduce ? {} : {
    initial: { opacity: 0, y: 4 },
    whileInView: { opacity: 1, y: 0 },
    viewport: VIEW,
    transition: { duration: 0.5, ease: EASE, delay },
  } as const);

  return (
    <svg viewBox={`0 0 ${g.w} ${g.h}`} className={className} aria-hidden="true">
      {/* Row 1: separate teams, a handoff between each */}
      <text x={g.x0} y={g.r1} fill={DIM} {...text}>
        TYPICAL
      </text>
      <motion.text x={end} y={g.r1} textAnchor="end" fill={MUTE} {...text} {...fade(0.3 + STEP * 4)}>
        CONTEXT LOST
      </motion.text>
      {g.labels.map((label, i) => (
        <g key={label}>
          <rect
            x={left(i)}
            y={g.boxY}
            width={g.col}
            height={g.boxH}
            rx="6"
            fill="none"
            stroke={INK}
            strokeOpacity="0.16"
          />
          <text x={mid(i)} y={g.boxY + g.boxH / 2 + g.stageFont * 0.36} textAnchor="middle" fill={MUTE} {...stage}>
            {label.toUpperCase()}
          </text>
          {i < 3 && (
            <path
              d={`M${left(i) + g.col + 3} ${g.boxY + g.boxH / 2} h${g.gap - 9} m-3 -3 l3 3 l-3 3`}
              fill="none"
              stroke={INK}
              strokeOpacity="0.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          <motion.g {...fade(0.3 + STEP * i)}>
            <Brief x={mid(i) - g.cardW / 2} y={g.card1} w={g.cardW} h={g.cardH} kept={4 - i} tone={MUTE} />
            {i === 3 && (
              <text x={mid(i) + g.cardW / 2 + 5} y={g.card1 + g.cardH / 2 + g.font * 0.5} fill={MUTE} {...text} fontSize={g.font * 1.4}>
                ?
              </text>
            )}
          </motion.g>
        </g>
      ))}

      {/* Row 2: one team on one line, the brief arrives whole */}
      <text x={g.x0} y={g.r2} fill={INK} {...text}>
        ONE TEAM
      </text>
      <motion.text x={end} y={g.r2} textAnchor="end" fill={INK} {...text} {...fade(ROW2 + 1.4)}>
        CONTEXT KEPT
      </motion.text>
      <line x1={mid(0)} x2={mid(3)} y1={g.lineY} y2={g.lineY} stroke={INK} strokeOpacity="0.08" />
      <motion.line
        x1={mid(0)}
        x2={mid(3)}
        y1={g.lineY}
        y2={g.lineY}
        stroke={accent}
        strokeWidth="2"
        strokeLinecap="round"
        initial={reduce ? false : { pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={VIEW}
        transition={{ duration: STEP * 3.5, ease: "linear", delay: ROW2 }}
      />
      {g.labels.map((label, i) => (
        <motion.g key={label} {...fade(ROW2 + STEP * i)}>
          <text x={mid(i)} y={g.stageY} textAnchor="middle" fill={INK} {...stage}>
            {label.toUpperCase()}
          </text>
          <circle cx={mid(i)} cy={g.lineY} r="4" fill="var(--color-void)" stroke={accent} strokeWidth="1.6" />
          <circle cx={mid(i)} cy={g.lineY} r="1.6" fill={accent} />
          <Brief x={mid(i) - g.cardW / 2} y={g.card2} w={g.cardW} h={g.cardH} kept={4} tone={INK} edge={accent} />
        </motion.g>
      ))}
    </svg>
  );
}

const BARS = [0.82, 0.6, 0.74, 0.46];

/** A small brief: four lines of text, the ones lost along the way left as ghosts. */
function Brief({
  x,
  y,
  w,
  h,
  kept,
  tone,
  edge = tone,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  kept: number;
  tone: string;
  edge?: string;
}) {
  const pad = w * 0.16;
  const step = (h - pad * 2) / 3;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="4" fill="var(--color-void)" stroke={edge} strokeOpacity={kept === 4 ? 0.95 : 0.45} />
      {BARS.map((b, j) =>
        j < kept ? (
          <rect key={j} x={x + pad} y={y + pad + j * step - 1.5} width={(w - pad * 2) * b} height="3" rx="1.5" fill={tone} />
        ) : (
          <line
            key={j}
            x1={x + pad}
            x2={x + pad + (w - pad * 2) * b}
            y1={y + pad + j * step}
            y2={y + pad + j * step}
            stroke="var(--color-ink)"
            strokeOpacity="0.14"
            strokeDasharray="2 3"
          />
        ),
      )}
    </g>
  );
}

/* ───────── B: every stage signed off ───────── */

/** Each stage of the work signed off by the person accountable for it. */
export function SignOffFigure({ accent }: FigureProps) {
  const rows = ["Architecture", "Implementation", "Review", "Release"];
  return (
    <div
      className="relative flex flex-col justify-center gap-2 p-4 md:absolute md:inset-0 md:gap-3 md:px-10 md:py-6"
      aria-hidden="true"
    >
      {rows.map((r, i) => (
        <motion.div
          key={r}
          initial={{ opacity: 0, x: -12 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={VIEW}
          transition={{ duration: 0.7, ease: EASE, delay: 0.2 + i * 0.22 }}
          className="flex items-center gap-4 rounded-xl border border-line bg-navy/60 px-4 py-2.5 md:py-3"
        >
          <span className="label-mono w-6 tabular-nums text-dim">0{i + 1}</span>
          <span className="font-display text-base text-ink md:text-lg">{r}</span>
          <span className="ml-auto flex items-center gap-2">
            <span className="label-mono text-dim max-sm:hidden">Signed off</span>
            <svg viewBox="0 0 20 20" className="h-5 w-5">
              <circle cx="10" cy="10" r="9" fill="none" stroke={accent} strokeOpacity="0.4" />
              <motion.path
                d="M6 10.5l2.6 2.6L14 7.6"
                fill="none"
                stroke={accent}
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={VIEW}
                transition={{ duration: 0.5, ease: EASE, delay: 0.55 + i * 0.22 }}
              />
            </svg>
          </span>
        </motion.div>
      ))}
    </div>
  );
}

/* ───────── C: cost of change over time ───────── */

type CurveLayout = {
  w: number;
  h: number;
  x0: number;
  x1: number;
  y0: number;
  top: number;
  font: number;
  track: number;
  typical: string;
  lasting: string;
  endTypical: number;
  endLasting: number;
  /** Put "Built to last" under its line instead of above it */
  labelBelow: boolean;
};

const CURVE_WIDE: CurveLayout = {
  w: 480,
  h: 300,
  x0: 60,
  x1: 440,
  y0: 240,
  top: 30,
  font: 11.5,
  track: 1,
  typical: "M60 210 C 180 200, 300 150, 440 50",
  lasting: "M60 200 C 180 190, 300 182, 440 176",
  endTypical: 50,
  endLasting: 176,
  labelBelow: false,
};

const CURVE_PHONE: CurveLayout = {
  w: 320,
  h: 210,
  x0: 44,
  x1: 300,
  y0: 166,
  top: 18,
  font: 13,
  track: 0.8,
  typical: "M44 146 C 120 141, 210 104, 300 36",
  lasting: "M44 139 C 120 133, 210 128, 300 124",
  endTypical: 36,
  endLasting: 124,
  labelBelow: true,
};

/** A conceptual curve: software built to last stays easy to change as the years go by. */
export function LastingFigure({ accent }: FigureProps) {
  return (
    <>
      <Curve accent={accent} g={CURVE_PHONE} className={PHONE} />
      <Curve accent={accent} g={CURVE_WIDE} className={WIDE} />
    </>
  );
}

function Curve({ accent, g, className }: FigureProps & { g: CurveLayout; className: string }) {
  const text = { fontFamily: MONO, fontSize: g.font, letterSpacing: g.track };
  const midY = (g.top + g.y0) / 2;
  return (
    <svg viewBox={`0 0 ${g.w} ${g.h}`} className={className} aria-hidden="true">
      {/* Axes */}
      <line x1={g.x0} y1={g.top} x2={g.x0} y2={g.y0} stroke="var(--color-ink)" strokeOpacity="0.18" />
      <line x1={g.x0} y1={g.y0} x2={g.x1} y2={g.y0} stroke="var(--color-ink)" strokeOpacity="0.18" />
      {["Year 1", "Year 2", "Year 3"].map((y, i) => {
        const x = g.x0 + ((g.x1 - g.x0) / 3) * (i + 1);
        return (
          <g key={y}>
            <line x1={x} y1={g.y0} x2={x} y2={g.y0 + 6} stroke="var(--color-ink)" strokeOpacity="0.3" />
            <line x1={x} y1={g.top} x2={x} y2={g.y0} stroke="var(--color-ink)" strokeOpacity="0.05" />
            <text x={x} y={g.y0 + 22} textAnchor={i === 2 ? "end" : "middle"} fill={DIM} {...text}>
              {y.toUpperCase()}
            </text>
          </g>
        );
      })}
      <text
        x={g.x0 - 26}
        y={midY}
        transform={`rotate(-90 ${g.x0 - 26} ${midY})`}
        textAnchor="middle"
        fill={DIM}
        {...text}
      >
        COST OF CHANGE
      </text>

      {/* Curves */}
      <motion.path
        d={g.typical}
        fill="none"
        stroke="var(--color-mute)"
        strokeOpacity="0.6"
        strokeWidth="1.4"
        strokeDasharray="4 5"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={VIEW}
        transition={{ duration: 1.4, ease: EASE, delay: 0.2 }}
      />
      <motion.path
        d={g.lasting}
        fill="none"
        stroke={accent}
        strokeWidth="2.2"
        strokeLinecap="round"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={VIEW}
        transition={{ duration: 1.4, ease: EASE, delay: 0.5 }}
      />
      <motion.g initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={VIEW} transition={{ delay: 1.6, duration: 0.6 }}>
        <circle cx={g.x1} cy={g.endLasting} r="5" fill={accent} />
        <text
          x={g.x1 - 8}
          y={g.labelBelow ? g.endLasting + 24 : g.endLasting - 10}
          textAnchor="end"
          fill="var(--color-ink)"
          {...text}
        >
          BUILT TO LAST
        </text>
        <circle cx={g.x1} cy={g.endTypical} r="3.5" fill="var(--color-mute)" />
        <text x={g.x1 - 8} y={g.endTypical - 6} textAnchor="end" fill="var(--color-mute)" {...text}>
          SHORTCUTS
        </text>
      </motion.g>
    </svg>
  );
}
