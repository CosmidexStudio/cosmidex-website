import { useId } from "react";

type Props = { className?: string; withMark?: boolean };

/*
 * Two interlocking Cs. The right-hand C is drawn once as a 7-curve centre line
 * stroked at a constant width with round ends; the left-hand C is the same
 * drawing turned 180° about the centre. Each C passes over the other at one
 * crossing: there, a gap is masked out of the C underneath. The hook ends show
 * their underside: a darker face whose fold line runs from the round tip back
 * into the inner edge.
 * Colours are fixed (light periwinkle to violet), so the mark reads on dark
 * grounds; it does not follow currentColor.
 */
const C_PATH = "M91.67 21.61C85.6 14.27 79.41 8.45 70.5 8.45C61.77 8.45 56.64 13.71 51.39 18.96C48.21 22.14 43.03 27.28 40.29 30.22C35.77 35.08 31.79 41.19 31.74 50.56C31.69 60.66 36.79 66.95 49.06 79.19C55.08 85.19 61.46 91.7 70.3 91.79C75.78 91.85 83.36 89.45 91.63 78.35";
const C_OTHER = "M8.33 78.39C14.4 85.73 20.59 91.55 29.5 91.55C38.23 91.55 43.36 86.29 48.61 81.04C51.79 77.86 56.97 72.72 59.71 69.78C64.23 64.92 68.21 58.81 68.26 49.44C68.31 39.34 63.21 33.05 50.94 20.81C44.92 14.81 38.54 8.3 29.7 8.21C24.22 8.15 16.64 10.55 8.37 21.65";
const UNDER_TOP = "M64.29 15.69L64.69 15.49L65.06 15.32L65.43 15.17L65.8 15.02L66.18 14.89L66.57 14.77L66.96 14.65L67.33 14.56L67.74 14.47L68.13 14.4L68.53 14.34L68.93 14.29L69.35 14.25L69.78 14.23L70.19 14.21L70.61 14.21L71.03 14.22L71.43 14.24L71.87 14.28L72.26 14.32L72.68 14.38L73.06 14.45L73.46 14.53L73.86 14.63L74.26 14.74L74.62 14.85L75.01 14.98L75.4 15.13L75.78 15.28L76.17 15.45L76.55 15.64L76.94 15.83L77.32 16.04L77.71 16.27L78.09 16.5L78.45 16.73L78.83 16.99L79.22 17.27L79.58 17.53L79.97 17.83L80.33 18.12L80.72 18.44L81.09 18.75L81.45 19.07L81.81 19.4L82.21 19.78L82.58 20.13L82.94 20.49L83.28 20.83L83.65 21.21L84.02 21.6L84.39 22L84.73 22.38L85.1 22.79L85.44 23.18L85.82 23.61L86.16 24.01L86.5 24.41L86.89 24.87L87.23 25.29L87.23 25.29L87.75 25.83L88.33 26.31L88.98 26.7L89.66 27.01L90.39 27.23L91.13 27.35L91.88 27.37L92.63 27.29L93.37 27.12L94.07 26.85L94.73 26.49L95.35 26.05L95.89 25.54L96.37 24.95L96.77 24.31L97.07 23.62L97.29 22.9L97.41 22.16L97.43 21.4L97.36 20.65L97.18 19.92L96.91 19.21L96.56 18.55L96.11 17.94L96.11 17.94L95.44 17.73L94.73 17.47L94.07 17.25L93.41 17.04L92.72 16.79L92.07 16.58L91.39 16.34L90.76 16.14L90.09 15.91L89.43 15.68L88.77 15.46L88.16 15.28L87.52 15.07L86.88 14.87L86.21 14.64L85.59 14.46L84.97 14.29L84.37 14.13L83.73 13.94L83.13 13.8L82.51 13.64L81.93 13.52L81.33 13.38L80.73 13.26L80.18 13.18L79.6 13.08L79.03 13L78.47 12.93L77.91 12.88L77.37 12.84L76.84 12.81L76.31 12.79L75.79 12.78L75.28 12.79L74.82 12.82L74.32 12.84L73.83 12.88L73.35 12.93L72.9 12.99L72.42 13.05L71.98 13.13L71.5 13.21L71.06 13.3L70.62 13.39L70.18 13.49L69.75 13.6L69.31 13.71L68.88 13.83L68.47 13.96L68.08 14.09L67.69 14.22L67.28 14.36L66.92 14.5L66.54 14.65L66.16 14.81L65.79 14.97L65.42 15.14L65.05 15.31L64.69 15.49L64.29 15.69Z";
const UNDER_BOTTOM = "M64.44 84.5L64.84 84.69L65.24 84.88L65.6 85.03L66 85.19L66.4 85.33L66.8 85.46L67.16 85.57L67.56 85.68L67.96 85.77L68.33 85.84L68.74 85.91L69.12 85.96L69.54 86L69.92 86.02L70.32 86.03L70.72 86.03L71.11 86.02L71.49 85.99L71.91 85.95L72.3 85.89L72.68 85.83L73.07 85.75L73.47 85.66L73.86 85.56L74.27 85.44L74.64 85.32L75.05 85.17L75.44 85.02L75.84 84.85L76.21 84.68L76.63 84.47L77.02 84.27L77.41 84.05L77.78 83.83L78.16 83.6L78.55 83.35L78.94 83.09L79.34 82.81L79.7 82.54L80.08 82.25L80.45 81.95L80.84 81.63L81.19 81.33L81.58 80.99L81.94 80.66L82.3 80.32L82.62 80L82.99 79.63L83.37 79.25L83.7 78.89L84.04 78.53L84.38 78.15L84.72 77.76L85.07 77.36L85.42 76.94L85.72 76.57L86.03 76.18L86.39 75.73L86.7 75.32L87.02 74.9L87.02 74.9L87.51 74.33L88.07 73.82L88.69 73.4L89.36 73.05L90.07 72.8L90.81 72.65L91.56 72.59L92.31 72.63L93.05 72.76L93.77 73L94.45 73.32L95.08 73.73L95.66 74.22L96.16 74.78L96.59 75.4L96.93 76.08L97.18 76.79L97.34 77.52L97.39 78.27L97.36 79.03L97.22 79.77L96.98 80.48L96.66 81.17L96.25 81.8L96.25 81.8L95.57 82.07L94.89 82.33L94.18 82.65L93.52 82.89L92.88 83.11L92.19 83.39L91.52 83.65L90.85 83.9L90.19 84.14L89.55 84.36L88.92 84.57L88.24 84.81L87.58 85.04L86.99 85.21L86.35 85.41L85.73 85.59L85.07 85.8L84.47 85.95L83.85 86.13L83.23 86.29L82.63 86.43L82.04 86.55L81.43 86.69L80.83 86.82L80.25 86.92L79.69 87.01L79.14 87.08L78.57 87.16L78.01 87.22L77.44 87.28L76.93 87.31L76.39 87.34L75.88 87.35L75.35 87.36L74.87 87.35L74.35 87.34L73.88 87.31L73.4 87.27L72.94 87.22L72.49 87.16L72.04 87.1L71.58 87.02L71.16 86.94L70.73 86.85L70.31 86.75L69.9 86.65L69.5 86.53L69.07 86.41L68.69 86.29L68.28 86.16L67.91 86.02L67.51 85.88L67.12 85.72L66.76 85.57L66.37 85.41L65.98 85.24L65.59 85.06L65.23 84.89L64.84 84.7L64.44 84.5Z";
const W = 11.52;
const GAP = 3.47;
const CROSS = [49.78, 79.9] as const;

type Stop = [number, string];
function Gradient({ id, x1, y1, x2, y2, stops }: { id: string; x1: number; y1: number; x2: number; y2: number; stops: Stop[] }) {
  return (
    <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
      {stops.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
    </linearGradient>
  );
}

/** The COSMIDEX mark: two interlocking Cs. */
export function Mark({ className = "h-6 w-6" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const k = (s: string) => `${id}-${s}`;
  const half = (
    <g mask={`url(#${k("gap")})`}>
      <g clipPath={`url(#${k("hi")})`}>
        <path d={C_PATH} fill="none" stroke={`url(#${k("main")})`} strokeWidth={W} strokeLinecap="round" />
      </g>
      <g clipPath={`url(#${k("lo")})`}>
        <path d={C_PATH} fill="none" stroke={`url(#${k("tail")})`} strokeWidth={W} strokeLinecap="round" />
      </g>
      <path d={UNDER_TOP} fill={`url(#${k("u1")})`} />
      <path d={UNDER_BOTTOM} fill={`url(#${k("u2")})`} />
    </g>
  );
  return (
    <svg viewBox="0 0 100 100" fill="none" aria-hidden="true" className={className}>
      <defs>
        <Gradient id={k("main")} x1={0} y1={8} x2={0} y2={74} stops={[[0, "#a9b1ff"], [0.2, "#9c9dfd"], [0.4, "#9086fb"], [0.62, "#7d63f9"], [0.8, "#6e53ec"], [1, "#5145c2"]]} />
        <Gradient id={k("tail")} x1={57} y1={0} x2={74} y2={0} stops={[[0, "#5b47d3"], [1, "#7656f8"]]} />
        <Gradient id={k("u1")} x1={93} y1={20} x2={62} y2={12} stops={[[0, "#7679d4"], [0.5, "#5b59bc"], [1, "#433ca0"]]} />
        <Gradient id={k("u2")} x1={93} y1={80} x2={62} y2={88} stops={[[0, "#6157c8"], [0.5, "#4b42b0"], [1, "#3b3294"]]} />
        <clipPath id={k("cross")}>
          <circle cx={CROSS[0]} cy={CROSS[1]} r="11" />
        </clipPath>
        <clipPath id={k("lo")}>
          <rect x="-10" y={CROSS[1] + 2} width="120" height="60" />
        </clipPath>
        <clipPath id={k("hi")}>
          <rect x="-10" y="-10" width="120" height={CROSS[1] + 12} />
        </clipPath>
        <mask id={k("gap")} maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
          <rect x="-10" y="-10" width="120" height="120" fill="#fff" />
          <g clipPath={`url(#${k("cross")})`}>
            <path d={C_OTHER} fill="none" stroke="#000" strokeWidth={W + 2 * GAP} strokeLinecap="round" />
          </g>
        </mask>
      </defs>
      {half}
      <g transform="rotate(180 50 50)">{half}</g>
    </svg>
  );
}

export function Wordmark({ className = "", withMark = true }: Props) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      {withMark && <Mark className="h-6 w-6 shrink-0" />}
      {/* Trim the text box to the capitals so centring lines up the letters, not
          the font's ascender and descender space, with the mark. The trailing
          -mr cancels the letter-spacing after the final X. */}
      <span className="-mr-[0.22em] font-display text-[15px] leading-none font-medium tracking-[0.22em] [text-box:trim-both_cap_alphabetic]">COSMIDEX</span>
    </span>
  );
}
