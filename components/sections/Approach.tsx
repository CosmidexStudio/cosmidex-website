"use client";

import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/ui/Reveal";
import { BuildStage } from "./approach/BuildStage";
import { IndexPoint } from "@/components/play/IndexPoints";

const steps = [
  {
    n: "01",
    title: "Discover",
    body: "Understand the problem, goals, and opportunities.",
    detail: "Stakeholder sessions, technical audit, user research and a clear definition of success.",
  },
  {
    n: "02",
    title: "Define",
    body: "Establish the product direction and technical foundation.",
    detail: "Architecture decisions, delivery roadmap, prototypes and a scope everyone signs.",
  },
  {
    n: "03",
    title: "Engineer",
    body: "Design, develop, test, and refine the solution.",
    detail: "Weekly releases to staging, automated testing, design and code reviewed together.",
  },
  {
    n: "04",
    title: "Evolve",
    body: "Launch, improve, and scale the product.",
    detail: "Observability, performance budgets, experiments and a roadmap that compounds.",
  },
];

export function Approach() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const p = useTransform(scrollYProgress, [0.05, 0.95], [0, 1], { clamp: true });

  // Each step owns a quarter of the scroll
  useMotionValueEvent(p, "change", (v) => setActive(Math.min(3, Math.floor(v * 4))));

  const step = steps[active];

  return (
    <section id="approach" aria-labelledby="approach-title" className="relative">
      <IndexPoint id="approach" />
      {/* ── Desktop: pinned orbital timeline ── */}
      <div ref={ref} className="relative hidden h-[360vh] lg:block">
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_70%_50%,rgba(118,87,246,0.12),transparent_70%)]" />
          <div className="container-x relative grid grid-cols-12 items-center gap-10">
            <div className="col-span-5">
              <SectionLabel index="04" label="Our Approach" />
              <h2 id="approach-title" className="mt-10 text-[clamp(2.4rem,4.4vw,4.5rem)] font-normal leading-[0.95] text-ink">
                A process
                <br />
                <span className="text-mute">that builds.</span>
              </h2>

              <div className="relative mt-14 h-[15rem]">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={step.n}
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -40 }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0"
                  >
                    <div className="flex items-baseline gap-5">
                      <span className="font-display text-[5.5rem] font-light leading-none tracking-tighter text-violet-soft tabular-nums">
                        {step.n}
                      </span>
                      <span className="font-display text-4xl tracking-tight text-ink">{step.title}</span>
                    </div>
                    <p className="mt-6 max-w-md text-lg text-ink/90">{step.body}</p>
                    <p className="mt-3 max-w-md text-[15px] leading-relaxed text-mute">{step.detail}</p>
                  </motion.div>
                </AnimatePresence>
              </div>

              <ol className="mt-4 grid grid-cols-4 gap-3" aria-label="Process steps">
                {steps.map((s, i) => (
                  <li key={s.n} aria-current={i === active ? "step" : undefined}>
                    <div className="h-px w-full bg-line-2">
                      <div
                        className="h-full bg-ink transition-transform duration-700 ease-out-expo origin-left"
                        style={{ transform: `scaleX(${i <= active ? 1 : 0})` }}
                      />
                    </div>
                    <span className={`label-mono mt-3 block transition-colors duration-500 ${i === active ? "text-ink" : "text-dim"}`}>
                      <span className="hidden xl:inline">{s.n} </span>
                      {s.title}
                    </span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="col-span-7">
              {/* A product, built in front of you as the steps go by */}
              <div className="mx-auto w-full max-w-[768px]" aria-hidden="true">
                <BuildStage progress={p} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Mobile / tablet: vertical timeline ── */}
      <div className="container-x py-24 md:py-32 lg:hidden">
        <SectionLabel index="04" label="Our Approach" />
        <Reveal>
          <h2 className="mt-12 text-[clamp(2.4rem,8vw,4rem)] font-normal leading-[0.95] text-ink">
            A process <span className="text-mute">that builds.</span>
          </h2>
        </Reveal>
        <MobileSteps />
      </div>
    </section>
  );
}

/**
 * Phones and tablets: one pinned figure that builds as each step scrolls past beneath it.
 */
function MobileSteps() {
  const [active, setActive] = useState(0);
  const progress = useMotionValue(0);
  const reduced = usePrefersReducedMotion();

  // Play the build up to the end of the step in view (or back down to it)
  useEffect(() => {
    const to = (active + 0.92) / 4;
    if (reduced) {
      progress.set(to);
      return;
    }
    const run = animate(progress, to, { duration: 1.6, ease: [0.33, 1, 0.68, 1] });
    return () => run.stop();
  }, [active, progress, reduced]);

  return (
    <div className="relative mt-12">
      <div className="sticky top-[68px] z-10 -mx-5 bg-void px-5 pb-5 pt-2 shadow-[0_18px_24px_-8px_var(--color-void)] md:-mx-10 md:px-10">
        <div className="mx-auto max-w-[500px] rounded-2xl border border-line bg-ink/[0.015] p-3" aria-hidden="true">
          <BuildStage progress={progress} compact />
        </div>
      </div>
      <ol className="relative mt-4 border-l border-line-2 pb-[25vh] pl-8">
        {steps.map((s, i) => (
          <MobileStep key={s.n} i={i} active={i === active} onActive={setActive} />
        ))}
      </ol>
    </div>
  );
}

function MobileStep({ i, active, onActive }: { i: number; active: boolean; onActive: (i: number) => void }) {
  const ref = useRef<HTMLLIElement>(null);
  // A step counts as current once it reaches the lower middle of the screen, under the figure
  const inView = useInView(ref, { margin: "-62% 0px -30% 0px" });
  useEffect(() => {
    if (inView) onActive(i);
  }, [inView, i, onActive]);
  const s = steps[i];
  return (
    <li ref={ref} className={`relative py-10 transition-opacity duration-500 ${active ? "opacity-100" : "opacity-35"}`} aria-current={active ? "step" : undefined}>
      <span
        className={`absolute -left-[37px] top-12 h-[9px] w-[9px] rounded-full border border-peri transition-colors duration-500 ${active ? "bg-peri" : "bg-void"}`}
      />
      <div className="flex items-baseline gap-4">
        <span className="font-display text-5xl font-light tracking-tighter text-violet-soft">{s.n}</span>
        <h3 className="font-display text-3xl tracking-tight text-ink">{s.title}</h3>
      </div>
      <p className="mt-4 text-ink/90">{s.body}</p>
      <p className="mt-2 text-[15px] leading-relaxed text-mute">{s.detail}</p>
    </li>
  );
}
