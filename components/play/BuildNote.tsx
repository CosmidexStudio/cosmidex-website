"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { Plus } from "lucide-react";

const EASE = [0.16, 1, 0.3, 1] as const;
const WIDTH = 272;

/**
 * A small dashed pin beside part of the site. Clicking it opens a note on how
 * that part was made. The note is rendered at the top level of the page so
 * sections that clip their overflow can't cut it off.
 */
export function BuildNote({
  n,
  children,
  className = "",
}: {
  n: string;
  children: React.ReactNode;
  className?: string;
}) {
  const id = useId();
  const pinRef = useRef<HTMLButtonElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number; above: boolean } | null>(null);
  const [mounted, setMounted] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => setMounted(true), []);

  const place = useCallback(() => {
    const pin = pinRef.current;
    if (!pin) return;
    const r = pin.getBoundingClientRect();
    const cardH = cardRef.current?.offsetHeight ?? 140;
    const above = r.bottom + 10 + cardH > window.innerHeight && r.top - 10 - cardH > 0;
    const left = Math.min(Math.max(12, r.left + r.width / 2 - WIDTH / 2), window.innerWidth - WIDTH - 12);
    setPos({ left, top: above ? r.top - 10 - cardH : r.bottom + 10, above });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    place();
    // Again once the card has its real height.
    const raf = requestAnimationFrame(place);
    return () => cancelAnimationFrame(raf);
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        close();
        pinRef.current?.focus();
      }
    };
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!pinRef.current?.contains(t) && !cardRef.current?.contains(t)) close();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
    };
  }, [open, close, place]);

  return (
    <>
      <button
        ref={pinRef}
        type="button"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={`Build note ${n}`}
        onClick={() => setOpen((o) => !o)}
        className={`group relative inline-flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border border-dashed transition-colors duration-300 motion-safe:animate-[play-bob_5s_ease-in-out_infinite] ${
          open ? "border-peri bg-peri/15 text-ink" : "border-peri/50 text-peri hover:border-peri hover:bg-peri/10"
        } ${className}`}
      >
        <Plus className={`h-3 w-3 transition-transform duration-500 ${open ? "rotate-45" : ""}`} />
      </button>

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={cardRef}
                id={id}
                role="note"
                data-no-drop
                initial={{ opacity: 0, y: pos?.above ? 6 : -6 }}
                animate={{ opacity: pos ? 1 : 0, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="fixed z-[90] rounded-2xl border border-line-2 bg-abyss/95 p-4 text-left shadow-2xl backdrop-blur"
                style={{ width: WIDTH, left: pos?.left ?? -9999, top: pos?.top ?? 0 }}
              >
                <p className="label-mono text-peri">Build note {n}</p>
                <p className="mt-2 text-[13px] leading-relaxed text-mute">{children}</p>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
}
