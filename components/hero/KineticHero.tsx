"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { SplitText } from "@/components/ui/SplitText";
import { StarField } from "./StarField";
import { useTyping } from "./useTyping";
import { Ctas, EASE, Eyebrow, LEDE, Registration, ScrollCue, fade, useHeroParallax } from "./parts";
import { IndexPoint } from "@/components/play/IndexPoints";
import { BuildNote } from "@/components/play/BuildNote";

const WORDS = ["what's next.", "platforms.", "AI systems.", "mobile apps.", "products.", "interfaces."] as const;

// Colour stops in em so the gradient stays put while the word grows and shrinks
const GRADIENT = "linear-gradient(100deg, var(--grad-1) 0, var(--grad-2) 2.6em, var(--grad-3) 5.6em)";

/** A giant headline whose last line is typed, held, and erased, cycling through what we build. */
export function KineticHero({ play }: { play: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const parallax = useHeroParallax(ref);
  const reduce = useReducedMotion();
  const typing = useTyping(WORDS, play, reduce);

  // A soft light that trails the pointer
  useEffect(() => {
    const el = glowRef.current;
    if (!el || reduce) return;
    let raf = 0;
    let tx = 0.7, ty = 0.4, x = tx, y = ty;
    const tick = () => {
      x += (tx - x) * 0.06;
      y += (ty - y) * 0.06;
      el.style.setProperty("--gx", `${(x * 100).toFixed(2)}%`);
      el.style.setProperty("--gy", `${(y * 100).toFixed(2)}%`);
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      tx = e.clientX / window.innerWidth;
      ty = e.clientY / window.innerHeight;
      if (!raf) raf = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [reduce]);

  return (
    <section
      id="top"
      ref={ref}
      aria-label="Introduction"
      className="grain relative isolate flex bg-void min-h-[100svh] flex-col overflow-clip"
    >
      <IndexPoint id="top" />
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div
          ref={glowRef}
          className="absolute inset-0 bg-[radial-gradient(circle_at_var(--gx,70%)_var(--gy,40%),rgba(118,87,246,0.20),transparent_40%)]"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_10%_100%,rgba(165,180,252,0.08),transparent_60%)]" />
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: play ? 1 : 0 }}
        transition={{ duration: 2, ease: EASE }}
        className="absolute inset-0 -z-[5]"
      >
        <StarField chart className="absolute inset-0 h-full w-full" />
      </motion.div>

      <Registration />

      <motion.div
        style={parallax}
        className="container-x relative z-10 flex flex-1 flex-col justify-end pb-10 pt-32 md:pb-14"
      >

        <div className="mb-8 flex items-center gap-3 md:mb-10">
          <Eyebrow play={play} />
          <BuildNote n="01">
            Each letter is typed at a slightly random speed, between 55 and 120 milliseconds, so it reads like
            someone typing. The caret stays solid while it types and blinks while it waits.
          </BuildNote>
        </div>

        <h1 className="font-display text-[clamp(3.4rem,12.5vw,12.5rem)] font-normal leading-[0.88] tracking-[-0.055em] text-ink">
          <span className="sr-only">We build what&apos;s next.</span>
          <span aria-hidden="true">
            <SplitText text="We build" play={play} delay={0.15} className="block" />
            <span className="-mb-[0.18em] block whitespace-nowrap pb-[0.18em]">
              <span className="bg-clip-text text-transparent" style={{ backgroundImage: GRADIENT }}>
                {typing.text}
              </span>
              <Caret visible={play} blink={!typing.busy && !reduce} />
            </span>
          </span>
        </h1>

        <div className="mt-10 grid gap-8 md:mt-12 md:grid-cols-12 md:items-end">
          <motion.p {...fade(0.7, play)} className="max-w-md text-base leading-relaxed text-mute md:col-span-5 md:text-lg">
            {LEDE}
          </motion.p>
          <Ctas play={play} className="md:col-span-7 md:justify-end" />
        </div>

        <motion.div
          {...fade(1.05, play)}
          className="mt-12 flex items-center justify-between gap-3 border-t border-line pt-5 text-dim md:mt-16"
        >
          <span className="label-mono whitespace-nowrap max-[359px]:hidden">Software · AI · Products</span>
          <ScrollCue />
        </motion.div>
      </motion.div>
    </section>
  );
}

/** Text-editor caret: solid while typing, blinking while idle. */
function Caret({ visible, blink }: { visible: boolean; blink: boolean }) {
  return (
    <motion.span
      aria-hidden="true"
      className="ml-[0.05em] inline-block h-[0.74em] w-[0.06em] translate-y-[0.06em] bg-violet align-baseline"
      initial={{ opacity: 0 }}
      animate={!visible ? { opacity: 0 } : blink ? { opacity: [1, 1, 0, 0] } : { opacity: 1 }}
      transition={blink ? { duration: 1.06, repeat: Infinity, times: [0, 0.5, 0.5, 1], ease: "linear" } : { duration: 0 }}
    />
  );
}
