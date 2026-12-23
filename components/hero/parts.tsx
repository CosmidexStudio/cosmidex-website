"use client";

import { type RefObject } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Button } from "@/components/ui/Button";

/** Shared building blocks for the hero. */

export const EASE = [0.16, 1, 0.3, 1] as const;

export const fade = (delay: number, play: boolean) => ({
  initial: { opacity: 0, y: 16 },
  animate: play ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 },
  transition: { duration: 1, ease: EASE, delay },
});

/** Content drifts up and fades as the hero scrolls away. */
export function useHeroParallax(ref: RefObject<HTMLElement | null>) {
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  return {
    y: useTransform(scrollYProgress, [0, 1], ["0%", "-18%"]),
    opacity: useTransform(scrollYProgress, [0, 0.7], [1, 0]),
  };
}

export function Eyebrow({ play, className = "" }: { play: boolean; className?: string }) {
  return (
    <motion.p {...fade(0.1, play)} className={`label-mono text-mute ${className}`}>
      Engineering what&apos;s next
    </motion.p>
  );
}

export const LEDE =
  "Engineering digital experiences, intelligent software, and products that move businesses forward.";

export function Ctas({ play, delay = 0.85, className = "" }: { play: boolean; delay?: number; className?: string }) {
  return (
    <motion.div {...fade(delay, play)} className={`flex flex-wrap items-center gap-3 ${className}`}>
      <Button href="/#work">Explore Our Work</Button>
      <Button href="/#contact" variant="ghost" icon="right">
        Let&apos;s Talk
      </Button>
    </motion.div>
  );
}

export function ScrollCue({ className = "" }: { className?: string }) {
  return (
    <span className={`label-mono flex items-center gap-3 ${className}`}>
      Scroll
      <span className="relative h-px w-6 sm:w-10 overflow-hidden bg-line-2">
        <motion.span
          className="absolute inset-y-0 left-0 w-1/2 bg-ink"
          animate={{ x: ["-100%", "200%"] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: [0.76, 0, 0.24, 1] }}
        />
      </span>
    </span>
  );
}

/** Corner "+" registration marks, desktop only. */
export function Registration({ top = "top-28" }: { top?: string }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden md:block">
      {[`left-8 ${top}`, `right-8 ${top}`, "left-8 bottom-8", "right-8 bottom-8"].map((pos) => (
        <span key={pos} className={`absolute ${pos} font-mono text-xs text-dim`}>
          +
        </span>
      ))}
    </div>
  );
}
