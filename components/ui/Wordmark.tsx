import { useId } from "react";

type Props = { className?: string; withMark?: boolean };

/*
 * Geometry is drawn in the orbital plane's own frame (origin at the sphere's
 * centre, x along the orbit), then rotated -24° and scaled into the 32×32 box.
 * - Sphere r=9: periwinkle, with an ink cap above a curve that runs parallel to
 *   the orbit's front arc, 4 units higher.
 * - Orbit rx=14.6 ry=4.4: passes behind the sphere and across its front, where
 *   a 3.6-wide gap is cut out of everything beneath it.
 * - Index point r=3.4, violet, at the orbit's forward end, with a 0.8 cut-out
 *   ring so it never touches the orbit line.
 * Cut-outs are masks, so the mark works on any background.
 */
const FRONT_ARC = "M-14.6 0A14.6 4.4 0 0 0 14.6 0";
const CAP = "M-8.984 -0.532A9 9 0 0 1 8.984 -0.532A14.6 4.4 0 0 1 -8.984 -0.532Z";

/** The COSMIDEX mark: a two-tone sphere, its orbital plane and an indexed point. */
export function Mark({ className = "h-6 w-6" }: { className?: string }) {
  const id = useId().replace(/:/g, "");
  const body = `${id}-body`;
  const point = `${id}-point`;
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
      <defs>
        <mask id={body} maskUnits="userSpaceOnUse" x="-20" y="-20" width="40" height="40">
          <rect x="-20" y="-20" width="40" height="40" fill="#fff" />
          <path d={FRONT_ARC} stroke="#000" strokeWidth="3.6" />
          <circle cx="14.6" cy="0" r="4.2" fill="#000" />
        </mask>
        <mask id={point} maskUnits="userSpaceOnUse" x="-20" y="-20" width="40" height="40">
          <rect x="-20" y="-20" width="40" height="40" fill="#fff" />
          <circle cx="14.6" cy="0" r="4.2" fill="#000" />
        </mask>
      </defs>
      <g transform="translate(16 16) scale(0.94) rotate(-24)">
        <g mask={`url(#${body})`}>
          <ellipse rx="14.6" ry="4.4" stroke="currentColor" strokeWidth="1.4" />
          <circle r="9" fill="#A5B4FC" />
          <path d={CAP} fill="currentColor" />
        </g>
        <path d={FRONT_ARC} stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" mask={`url(#${point})`} />
        <circle cx="14.6" cy="0" r="3.4" fill="#7657F6" />
      </g>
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
