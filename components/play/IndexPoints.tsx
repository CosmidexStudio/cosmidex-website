"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { site } from "@/lib/site";
import {
  INDEX_ENTRIES,
  INDEXED_EVENT,
  indexStore,
  useDismiss,
  useIndexed,
  type IndexId,
  type IndexedDetail,
} from "@/lib/play";
import { Mark } from "@/components/ui/Wordmark";

const EASE = [0.16, 1, 0.3, 1] as const;
const TOTAL = INDEX_ENTRIES.length;

/** Centre of the page's side margin, measured from the section's left edge. */
const GUTTER = "(max(0px, (100% - 1440px) / 2) + var(--gutter) / 2)";

/**
 * A violet dot drifting in the side margin of a section. Which side and how far
 * down are picked on each visit. Clicking it logs the section in the index.
 * The parent section must be positioned.
 */
export function IndexPoint({ id }: { id: IndexId }) {
  const found = useIndexed();
  const [spot, setSpot] = useState<{ right: boolean; top: number } | null>(null);
  const entry = INDEX_ENTRIES.find((e) => e.id === id)!;

  useEffect(() => {
    setSpot({ right: Math.random() < 0.5, top: 18 + Math.random() * 64 });
  }, []);

  if (!spot || found.includes(id)) return null;

  return (
    <button
      type="button"
      aria-label={`Index point ${entry.n} of 0${TOTAL}: ${entry.name}`}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        indexStore.add(id);
        window.dispatchEvent(
          new CustomEvent<IndexedDetail>(INDEXED_EVENT, {
            detail: { id, x: r.left + r.width / 2, y: r.top + r.height / 2 },
          }),
        );
      }}
      className="group absolute z-20 flex h-5 w-5 items-center justify-center rounded-full outline-none focus-visible:ring-1 focus-visible:ring-peri md:h-7 md:w-7 motion-safe:animate-[play-drift_7s_ease-in-out_infinite]"
      style={{
        top: `${spot.top}%`,
        left: spot.right ? `calc(100% - ${GUTTER})` : `calc${GUTTER}`,
        transform: "translate(-50%, -50%)",
      }}
    >
      <span className="absolute h-2 w-2 rounded-full bg-violet motion-safe:animate-[play-ping_3.2s_ease-out_infinite]" />
      <span className="relative h-2 w-2 rounded-full bg-violet shadow-[0_0_14px_rgba(118,87,246,0.95)] transition-transform duration-300 group-hover:scale-150" />
    </button>
  );
}

/**
 * Progress pill in the bottom-left corner once a point has been found, the
 * note for each new entry, the list of entries, and the card for all seven.
 */
export function IndexHud() {
  const found = useIndexed();
  const [mounted, setMounted] = useState(false);
  const [toast, setToast] = useState<IndexId | null>(null);
  const [fly, setFly] = useState<{ key: number; x: number; y: number } | null>(null);
  const [panel, setPanel] = useState(false);
  const [complete, setComplete] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const closePanel = useCallback(() => setPanel(false), []);
  useDismiss(panel, wrapRef, closePanel);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<IndexedDetail>).detail;
      setFly({ key: Date.now(), x: d.x, y: d.y });
      setPanel(false);
      setToast(d.id);
      if (indexStore.get().length === TOTAL) window.setTimeout(() => setComplete(true), 1100);
    };
    window.addEventListener(INDEXED_EVENT, on);
    return () => window.removeEventListener(INDEXED_EVENT, on);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4800);
    return () => window.clearTimeout(t);
  }, [toast]);

  if (!mounted) return null;
  const entry = toast ? INDEX_ENTRIES.find((e) => e.id === toast) : null;

  return (
    <>
      {/* The clicked point flying into the counter */}
      <AnimatePresence>
        {fly && (
          <motion.span
            key={fly.key}
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-0 z-[70] h-2 w-2 rounded-full bg-violet shadow-[0_0_14px_rgba(118,87,246,0.95)]"
            initial={{ x: fly.x - 4, y: fly.y - 4, scale: 1.6 }}
            animate={{ x: 38, y: window.innerHeight - 42, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: EASE }}
            onAnimationComplete={() => setFly(null)}
          />
        )}
      </AnimatePresence>

      {found.length > 0 && (
        <div
          ref={wrapRef}
          className="fixed bottom-4 left-4 z-[60] flex flex-col items-start gap-3 transition-opacity duration-300 md:bottom-5 md:left-5 [html[data-gravity]_&]:pointer-events-none [html[data-gravity]_&]:opacity-0"
        >
          <AnimatePresence mode="wait">
            {panel ? (
              <motion.div
                key="panel"
                id="index-panel"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="w-[min(20rem,calc(100vw-2rem))] rounded-2xl border border-line-2 bg-abyss/95 p-5 shadow-2xl backdrop-blur"
              >
                <p className="label-mono text-dim">The index</p>
                <ol className="mt-4 space-y-3">
                  {INDEX_ENTRIES.map((e) => {
                    const got = found.includes(e.id);
                    return (
                      <li key={e.id} className="grid grid-cols-[1.75rem_1fr] gap-x-2">
                        <span className={`label-mono pt-0.5 ${got ? "text-violet-soft" : "text-dim"}`}>{e.n}</span>
                        <span>
                          <span className={`block text-sm ${got ? "text-ink" : "text-dim"}`}>
                            {got ? e.name : "Not found yet"}
                          </span>
                          {got && <span className="mt-0.5 block text-xs leading-relaxed text-mute">{e.note}</span>}
                        </span>
                      </li>
                    );
                  })}
                </ol>
                <p className="mt-5 border-t border-line pt-4 text-xs leading-relaxed text-dim">
                  Each section of the home page hides one violet point in its margin.{" "}
                  <button
                    type="button"
                    onClick={() => {
                      indexStore.reset();
                      setPanel(false);
                    }}
                    className="text-mute underline decoration-line-2 underline-offset-2 hover:text-ink"
                  >
                    Start over
                  </button>
                </p>
              </motion.div>
            ) : (
              entry && (
                <motion.div
                  key={entry.id}
                  role="status"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="w-[min(18rem,calc(100vw-2rem))] rounded-2xl border border-line-2 bg-abyss/95 p-4 shadow-2xl backdrop-blur"
                >
                  <p className="label-mono text-violet-soft">
                    Entry {entry.n} · {entry.name}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-mute">{entry.note}</p>
                </motion.div>
              )
            )}
          </AnimatePresence>

          <button
            type="button"
            aria-expanded={panel}
            aria-controls="index-panel"
            onClick={() => {
              setToast(null);
              if (found.length === TOTAL) setComplete(true);
              else setPanel((p) => !p);
            }}
            className="flex items-center gap-3 rounded-full border border-line-2 bg-abyss/85 py-2 pl-3 pr-4 text-ink shadow-xl backdrop-blur transition-colors hover:border-peri/50"
          >
            <span className="flex gap-1" aria-hidden="true">
              {INDEX_ENTRIES.map((e) => (
                <span
                  key={e.id}
                  className={`h-1.5 w-1.5 rounded-full transition-colors duration-500 ${
                    found.includes(e.id) ? "bg-violet shadow-[0_0_8px_rgba(118,87,246,0.9)]" : "bg-line-2"
                  }`}
                />
              ))}
            </span>
            <span className="label-mono tabular-nums">
              Index {found.length} / {TOTAL}
            </span>
          </button>
        </div>
      )}

      <AnimatePresence>{complete && <CompleteCard onClose={() => setComplete(false)} />}</AnimatePresence>
    </>
  );
}

/** Shown once all seven are found: the points gather into the COSMIDEX mark. */
function CompleteCard({ onClose }: { onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Seven points line up, then pull into the centre and become the mark.
  const line = INDEX_ENTRIES.map((_, i) => (i - (TOTAL - 1) / 2) * 26);

  return (
    <motion.div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-void/70 p-5 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="index-complete-title"
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="relative w-full max-w-md overflow-hidden rounded-[28px] border border-line-2 bg-gradient-to-b from-navy to-abyss p-8 text-center md:p-10"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-line-2 text-mute transition-colors hover:text-ink"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="relative mx-auto h-40 w-full" aria-hidden="true">
          <div className="absolute inset-x-12 inset-y-6 rounded-full bg-violet/20 blur-3xl" />
          {line.map((x, i) => (
            <motion.span
              key={i}
              className="absolute left-1/2 top-1/2 -ml-1 -mt-1 h-2 w-2 rounded-full bg-violet shadow-[0_0_12px_rgba(118,87,246,0.95)]"
              initial={{ x, opacity: 0, scale: 1 }}
              animate={{ x: [x, x, 0, 0], opacity: [0, 1, 1, 0], scale: [1, 1, 0.6, 0] }}
              transition={{ duration: 1.5, times: [0, 0.4, 0.85, 1], ease: EASE, delay: i * 0.04 }}
            />
          ))}
          {/* a soft ring where the points meet, as the mark appears */}
          <motion.span
            className="absolute left-1/2 top-1/2 -ml-10 -mt-10 h-20 w-20 rounded-full border border-violet-soft/60"
            initial={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: [0, 0.8, 0], scale: [0.3, 1, 1.7] }}
            transition={{ duration: 0.9, ease: EASE, delay: 1.3 }}
          />
          <motion.div
            className="absolute left-1/2 top-1/2 -ml-10 -mt-10 text-ink"
            initial={{ opacity: 0, scale: 0.4 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: EASE, delay: 1.25 }}
          >
            <Mark className="h-20 w-20" />
          </motion.div>
        </div>

        <p className="label-mono mt-6 text-violet-soft">Index 7 / 7</p>
        <h2 id="index-complete-title" className="mt-4 text-3xl tracking-tight text-ink">
          Seven of seven.
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-mute">
          You&apos;ve indexed the whole site. Anyone this thorough should probably talk to us.
        </p>
        <a
          href={`mailto:${site.email}`}
          className="mt-6 inline-flex rounded-full bg-ink px-6 py-3 text-sm font-medium text-void transition-transform hover:scale-[1.02]"
        >
          {site.email}
        </a>
        <button
          type="button"
          onClick={() => {
            indexStore.reset();
            onClose();
          }}
          className="label-mono mt-6 block w-full text-dim transition-colors hover:text-ink"
        >
          Start over
        </button>
      </motion.div>
    </motion.div>
  );
}
