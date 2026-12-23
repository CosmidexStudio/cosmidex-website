"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { BuildNote } from "@/components/play/BuildNote";

const EASE = [0.16, 1, 0.3, 1] as const;

const SENSES = [
  { n: "1", word: "cosmos", root: "Greek kosmos, “order; the world”", meaning: "The infinite set of what is possible." },
  { n: "2", word: "index", root: "Latin index, “one who points out”", meaning: "The discipline to map it, measure it and build it." },
];

/**
 * A dictionary entry for the name. When it first comes into view it acts the name out:
 * "cosmos + index", the spare letters are struck and drop away, and what's left becomes the word.
 */
export function Definition() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduced = usePrefersReducedMotion();
  // 0: cosmos + index · 1: spare letters struck · 2: they drop away · 3: the halves join · 4: the word
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (reduced) return setStep(4);
    const at = [400, 1100, 1700, 2100];
    const timers = at.map((ms, i) => window.setTimeout(() => setStep(i + 1), ms));
    return () => timers.forEach(clearTimeout);
  }, [inView, reduced]);

  return (
    <div
      ref={ref}
      className="relative mx-auto max-w-[520px] rounded-[24px] border border-line bg-ink/[0.015] light:bg-navy p-6 md:rounded-[28px] md:p-10"
    >
      <div className="flex items-center justify-between gap-4">
        <span className="label-mono text-dim">Definition</span>
        <BuildNote n="04">
          The spare letters of cosmos and index are struck through, then squeezed out, and what is left is the name.
        </BuildNote>
      </div>

      {/* How the word is put together */}
      <p className="mt-6 flex h-7 items-center font-mono text-[15px] tracking-wide text-ink md:mt-8 md:text-[17px]" aria-label="cosmos plus index">
        <span>cosm</span>
        <Spare text="os" step={step} />
        <motion.span
          className="inline-block overflow-hidden whitespace-pre text-center text-violet-soft"
          initial={false}
          animate={{ width: step >= 3 ? 0 : "2.2em", opacity: step >= 3 ? 0 : 1 }}
          transition={{ duration: 0.5, ease: EASE }}
        >
          +
        </motion.span>
        <span>i</span>
        <Spare text="n" step={step} />
        <span>dex</span>
      </p>

      <motion.p
        className="mt-4 font-display text-[clamp(2.75rem,7vw,4.75rem)] leading-none tracking-[-0.04em] text-ink"
        lang="en"
        initial={false}
        animate={{ opacity: step >= 4 ? 1 : 0.12, y: step >= 4 ? 0 : 8 }}
        transition={{ duration: 0.9, ease: EASE }}
      >
        cos<span className="text-violet-soft">·</span>mi<span className="text-violet-soft">·</span>dex
      </motion.p>
      <div className="mt-4 flex flex-wrap items-baseline gap-x-4 gap-y-1">
        <span className="font-mono text-[13px] text-mute">/ˈkɒz.mɪ.dɛks/</span>
        <span className="text-[15px] italic text-mute">noun</span>
      </div>

      <ol className="mt-6 space-y-5 border-t border-line pt-6 md:mt-8 md:space-y-6 md:pt-7">
        {SENSES.map((s) => (
          <li key={s.word} className="grid grid-cols-[1.5rem_1fr] gap-x-2">
            <span className="label-mono pt-1 text-violet-soft">{s.n}</span>
            <div>
              <p className="font-display text-xl tracking-tight text-ink">{s.word}</p>
              <p className="mt-0.5 text-[13px] text-dim">{s.root}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-mute">{s.meaning}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Letters the name doesn't keep: struck through, then dropped. */
function Spare({ text, step }: { text: string; step: number }) {
  return (
    <motion.span
      className="relative inline-block overflow-hidden whitespace-pre align-middle"
      initial={false}
      animate={{ width: step >= 2 ? 0 : `${text.length * 0.6}em`, opacity: step >= 2 ? 0 : 1 }}
      transition={{ duration: 0.55, ease: EASE }}
    >
      <motion.span
        className={`inline-block transition-colors duration-500 ${step >= 1 ? "text-dim" : "text-ink"}`}
        initial={false}
        animate={{ y: step >= 2 ? 10 : 0 }}
        transition={{ duration: 0.5, ease: EASE }}
      >
        {text}
      </motion.span>
      <motion.span
        className="absolute inset-x-0 top-1/2 h-px origin-left bg-violet-soft"
        initial={false}
        animate={{ scaleX: step >= 1 ? 1 : 0 }}
        transition={{ duration: 0.4, ease: EASE }}
      />
    </motion.span>
  );
}
