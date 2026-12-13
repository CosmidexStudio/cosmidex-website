"use client";

import { type PointerEvent } from "react";
import { motion, useMotionValue, useSpring, type MotionValue } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { projects, type Project } from "@/lib/projects";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/ui/Reveal";
import { ProjectVisual } from "@/components/visuals/ProjectVisual";
import { GravityTrigger } from "@/components/play/Gravity";

/** Section label, headline and lede. */
export function WorkHeading({ className = "" }: { className?: string }) {
  return (
    <div className={className}>
      <SectionLabel index="03" label="Selected Work" meta={`${projects.length} concept studies`} />
      <div className="mt-14 grid gap-8 md:mt-20 lg:grid-cols-12 lg:items-end">
        <Reveal className="lg:col-span-8">
          <h2 id="work-title" className="inline text-[clamp(2.4rem,6vw,5.5rem)] font-normal leading-[0.95] text-ink">
            Products with gravity.
          </h2>
          {/* Zero-width anchor at the end of the heading, so the ring never wraps the line */}
          <span className="relative inline-block h-0 w-0 align-baseline">
            <GravityTrigger className="absolute bottom-0 left-3 md:left-5" />
          </span>
        </Reveal>
        <Reveal delay={0.1} className="lg:col-span-4">
          <p className="max-w-sm text-base leading-relaxed text-mute lg:ml-auto">
            A selection of product concepts across finance, logistics, health and enterprise AI — each engineered from
            first principles.
          </p>
        </Reveal>
      </div>
    </div>
  );
}

/**
 * A project's cover art in its frame: number and industry tags, a gentle zoom on hover
 * and, on pointer devices, a "View project" disc that follows the cursor.
 * Must sit inside a `group` (the project link) for the hover states.
 */
export function Cover({
  project,
  index,
  driftX,
  className = "aspect-[4/3] sm:aspect-[16/10]",
}: {
  project: Project;
  index: number;
  /** Sideways drift for the artwork inside the frame */
  driftX?: MotionValue<string>;
  className?: string;
}) {
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 300, damping: 30, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 300, damping: 30, mass: 0.6 });
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };

  return (
    <div
      onPointerMove={onMove}
      className={`relative overflow-hidden rounded-[22px] border border-line bg-abyss md:rounded-[28px] md:[@media(hover:hover)]:cursor-none ${className}`}
    >
      <motion.div
        style={driftX ? { x: driftX } : undefined}
        className={`absolute inset-y-0 ${driftX ? "-inset-x-[7%] will-change-transform" : "inset-x-0"}`}
      >
        <div className="absolute inset-0 transition-transform duration-[1400ms] ease-out-expo group-hover:scale-[1.025]">
          <ProjectVisual id={project.visual} />
        </div>
      </motion.div>

      <div className="pointer-events-none absolute left-5 top-5 flex gap-2 md:left-7 md:top-7">
        <span className="label-mono rounded-full border border-ink/15 bg-void/75 px-3 py-2 text-ink">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span className="label-mono rounded-full border border-ink/15 bg-void/75 px-3 py-2 text-ink">{project.industry}</span>
      </div>

      <motion.div
        aria-hidden="true"
        style={{ x: sx, y: sy }}
        className="pointer-events-none absolute left-0 top-0 hidden [@media(hover:hover)]:block"
      >
        <div className="flex h-28 w-28 -translate-x-1/2 -translate-y-1/2 scale-0 items-center justify-center rounded-full bg-ink text-void opacity-0 transition-[transform,opacity] duration-500 ease-out-expo group-hover:scale-100 group-hover:opacity-100">
          <span className="text-[13px] font-medium">View project</span>
        </div>
      </motion.div>
    </div>
  );
}

/** Service tags for a project. */
export function ServiceTags({ project, className = "" }: { project: Project; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`} aria-label="Services provided">
      {project.services.map((s) => (
        <li key={s} className="rounded-full border border-line px-3 py-1.5 text-xs text-mute">
          {s}
        </li>
      ))}
    </ul>
  );
}

/** "View Project" with an underline and arrow that react to the parent link's hover. */
export function ViewLink({ label = "View Project" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm text-ink">
      <span className="relative">
        {label}
        <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-ink transition-transform duration-500 ease-out-expo group-hover:scale-x-100" />
      </span>
      <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </span>
  );
}

export const linkLabel = (p: Project) => `View project: ${p.name} — ${p.industry}`;
