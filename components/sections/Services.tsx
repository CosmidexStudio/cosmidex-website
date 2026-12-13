"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useInView } from "motion/react";
import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";
import { services } from "@/lib/services";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/ui/Reveal";
import { ServiceGlyph } from "@/components/visuals/ServiceGlyph";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { IndexPoint } from "@/components/play/IndexPoints";
import { Specimen } from "@/components/play/Specimen";
import { BuildNote } from "@/components/play/BuildNote";

const EASE = [0.16, 1, 0.3, 1] as const;
const CYCLE = 5; // seconds each discipline stays up while the preview plays on its own

function track(e: PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
}

function LearnMore({ slug, title, className = "" }: { slug: string; title: string; className?: string }) {
  return (
    <Link
      href={`/services/${slug}`}
      className={`group/more inline-flex items-center gap-2 text-sm text-ink ${className}`}
    >
      <span className="border-b border-line-2 pb-0.5 transition-colors group-hover/more:border-peri">
        Learn more<span className="sr-only"> about {title}</span>
      </span>
      <ArrowRight className="h-3.5 w-3.5 text-mute transition-transform duration-500 group-hover/more:translate-x-0.5 group-hover/more:text-ink" />
    </Link>
  );
}

/**
 * Services as a large editorial index.
 * Desktop: the preview panel steps through the disciplines on a timer; hovering a row
 * takes over, and the timer resumes from there once the pointer leaves.
 * Phones: each row opens in place, like an accordion.
 */
export function Services() {
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState<number | null>(0);
  const s = services[active];

  const reduce = usePrefersReducedMotion();
  const gridRef = useRef<HTMLDivElement>(null);
  const inView = useInView(gridRef, { amount: 0.4 });
  const [desktop, setDesktop] = useState(false);
  const [paused, setPaused] = useState(false);
  const playing = desktop && inView && !paused && !reduce;

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setActive((a) => (a + 1) % services.length), CYCLE * 1000);
    return () => clearTimeout(t);
  }, [playing, active]);

  return (
    <section id="services" aria-labelledby="services-title" className="relative py-24 md:py-36">
      <IndexPoint id="services" />
      <div className="container-x">
        <SectionLabel index="02" label="Services" meta="Six disciplines" />

        <div className="mt-14 grid gap-8 md:mt-20 lg:grid-cols-12 lg:items-end">
          <Reveal className="lg:col-span-8">
            <h2 id="services-title" className="text-[clamp(2.4rem,6vw,5.5rem)] font-normal leading-[0.95] text-ink">
              Six disciplines.
              <br />
              <span className="text-mute">One engineering standard.</span>
            </h2>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-4 lg:flex lg:flex-col lg:items-end lg:gap-6">
            <Specimen shape="cube" fig="S·2" size={132} className="hidden w-[132px] lg:block" />
            <p className="max-w-sm text-base leading-relaxed text-mute lg:ml-auto">
              We cover the full arc of a product — from the systems underneath to the interface people touch — so
              nothing gets lost between teams.
            </p>
          </Reveal>
        </div>

        <div
          ref={gridRef}
          onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
          onPointerLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setPaused(false)}
          className="mt-14 grid gap-10 md:mt-20 lg:grid-cols-12 lg:gap-14"
        >
          <ol className="border-t border-line lg:col-span-7">
            {services.map((x, i) => {
              const on = i === active;
              const isOpen = open === i;
              return (
                <li key={x.id} className="border-b border-line">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
                    onFocus={() => setActive(i)}
                    onClick={() => {
                      setActive(i);
                      setOpen(isOpen ? null : i);
                    }}
                    className="group relative flex w-full items-center gap-5 py-6 text-left md:gap-8 md:py-8"
                  >
                    <span
                      className={`label-mono w-7 shrink-0 tabular-nums transition-colors duration-500 ${
                        isOpen ? "text-violet-soft" : "text-dim"
                      } ${on ? "lg:text-violet-soft" : "lg:text-dim"}`}
                    >
                      {x.index}
                    </span>
                    <span
                      className={`font-display text-[clamp(1.55rem,3.2vw,3rem)] leading-[1.05] tracking-[-0.035em] transition-all duration-500 ease-out-expo ${
                        isOpen ? "text-ink" : "text-mute"
                      } ${on ? "lg:translate-x-3 lg:text-ink" : "lg:text-dim"}`}
                    >
                      {x.title}
                    </span>

                    {/* Phones: open/close. Desktop: arrow that turns toward the preview */}
                    <span
                      className={`ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-500 lg:hidden ${
                        isOpen ? "rotate-45 border-violet bg-violet text-ink" : "border-line-2 text-mute"
                      }`}
                    >
                      <Plus className="h-4 w-4" />
                    </span>
                    <span
                      className={`ml-auto hidden h-11 w-11 shrink-0 items-center justify-center rounded-full border transition-all duration-500 lg:flex ${
                        on ? "rotate-45 border-violet bg-violet text-ink" : "border-line-2 text-dim"
                      }`}
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </span>

                    {/* Underline that sweeps in on the active row */}
                    <span
                      aria-hidden="true"
                      className={`absolute -bottom-px left-0 hidden h-px w-full origin-left bg-gradient-to-r from-violet via-peri to-transparent transition-transform duration-700 ease-out-expo lg:block ${
                        on ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                  </button>

                  {/* Phones: details open under the row */}
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.5, ease: EASE }}
                        className="overflow-hidden lg:hidden"
                      >
                        <div className="group grid gap-6 pb-8 pl-12 sm:grid-cols-[1fr_12rem] md:pl-[3.75rem]">
                          <div>
                            <p className="text-[15px] leading-relaxed text-mute">{x.summary}</p>
                            <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${x.title} capabilities`}>
                              {x.points.map((p) => (
                                <li key={p} className="rounded-full border border-line-2 px-3 py-1.5 text-xs text-ink/80">
                                  {p}
                                </li>
                              ))}
                            </ul>
                            <LearnMore slug={x.slug} title={x.title} className="mt-6" />
                          </div>
                          <div className="relative h-28 max-w-[12rem] sm:h-auto">
                            <ServiceGlyph id={x.id} />
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ol>

          {/* Desktop: sticky preview of the hovered discipline */}
          <div className="hidden lg:col-span-5 lg:block">
            <aside
              aria-live="polite"
              onPointerMove={track}
              className="spotlight group sticky top-28 overflow-hidden rounded-3xl border border-line bg-gradient-to-b from-navy/70 to-abyss"
            >
              <div aria-hidden="true" className="coord-grid pointer-events-none absolute inset-0 opacity-60 [background-size:44px_44px]" />
              <div className="relative border-b border-line px-7 py-4 text-dim">
                <span className="flex items-center justify-between gap-4">
                  <span className="label-mono">Fig. 02.{s.index}</span>
                  <BuildNote n="03">
                    Each discipline stays up for five seconds. Hover a row and you take over; move away and the timer
                    picks up from there. It only runs while the list is on screen.
                  </BuildNote>
                </span>
                {/* Time left before the next discipline */}
                {playing && (
                  <motion.span
                    key={active}
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: CYCLE, ease: "linear" }}
                    className="absolute -bottom-px left-0 h-px w-full origin-left bg-gradient-to-r from-violet to-peri"
                  />
                )}
              </div>

              <div className="relative h-64">
                <div className="absolute inset-x-16 inset-y-10 rounded-full bg-violet/15 blur-3xl" />
                <AnimatePresence mode="wait">
                  <motion.div
                    key={s.id}
                    initial={{ opacity: 0, y: 14, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.98 }}
                    transition={{ duration: 0.45, ease: EASE }}
                    className="absolute inset-x-12 inset-y-6"
                  >
                    <ServiceGlyph id={s.id} />
                  </motion.div>
                </AnimatePresence>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={s.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="relative px-7 pb-7"
                >
                  <h3 className="text-2xl font-medium tracking-tight text-ink">{s.title}</h3>
                  <p className="mt-3 text-[15px] leading-relaxed text-mute">{s.summary}</p>
                  <ul className="mt-6 border-t border-line" aria-label={`${s.title} capabilities`}>
                    {s.points.map((p, i) => (
                      <li key={p} className="flex items-center gap-4 border-b border-line py-3 text-sm text-ink/85">
                        <span className="label-mono w-6 text-dim">{String(i + 1).padStart(2, "0")}</span>
                        {p}
                      </li>
                    ))}
                  </ul>
                  <LearnMore slug={s.slug} title={s.title} className="mt-6" />
                </motion.div>
              </AnimatePresence>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
