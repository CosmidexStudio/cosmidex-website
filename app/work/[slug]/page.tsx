import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getProject, projects } from "@/lib/projects";
import { ProjectVisual } from "@/components/visuals/ProjectVisual";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: `${project.name} — ${project.industry}`,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      title: `${project.name} — COSMIDEX`,
      description: project.summary,
      url: `/work/${project.slug}`,
      siteName: "COSMIDEX",
      type: "article",
      // Setting openGraph here replaces the root's, which drops the root
      // opengraph-image, so point back to it explicitly.
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "COSMIDEX — Engineering what's next" }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.name} — COSMIDEX`,
      description: project.summary,
      images: ["/opengraph-image"],
    },
  };
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const idx = projects.findIndex((p) => p.slug === slug);
  const next = projects[(idx + 1) % projects.length];

  return (
    <article className="pb-10 pt-32 md:pt-40">
      <div className="container-x">
        <Link
          href="/#work"
          className="label-mono group inline-flex items-center gap-2 text-mute transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
          All work
        </Link>

        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="label-mono rounded-full border border-line-2 px-3 py-2 text-ink">{project.industry}</span>
              <span className="label-mono rounded-full border border-line px-3 py-2 text-dim">{project.year} study</span>
            </div>
            <h1 className="mt-8 text-[clamp(3.5rem,12vw,10rem)] font-normal leading-[0.85] tracking-[-0.055em] text-ink">
              {project.name}
            </h1>
          </div>
          <p className="max-w-md text-lg leading-relaxed text-mute lg:col-span-5 lg:ml-auto">{project.summary}</p>
        </div>

        <Reveal className="mt-14 md:mt-20">
          <div className="group relative aspect-[4/3] overflow-hidden rounded-[22px] border border-line sm:aspect-[16/10] md:rounded-[32px]">
            <ProjectVisual id={project.visual} />
          </div>
        </Reveal>

        <dl className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-3">
          {[
            ["Services", project.services.join(", ")],
            ["Deliverables", project.deliverables.join(", ")],
            ["Stack", project.stack.join(" · ")],
          ].map(([k, v]) => (
            <div key={k} className="bg-void p-7">
              <dt className="label-mono text-dim">{k}</dt>
              <dd className="mt-4 text-[15px] leading-relaxed text-ink/90">{v}</dd>
            </div>
          ))}
        </dl>

        <section className="mt-24 md:mt-36" aria-labelledby="challenge">
          <SectionLabel index="A" label="The challenge" />
          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-8 lg:col-start-5">
              <h2 id="challenge" className="sr-only">The challenge</h2>
              <p className="font-display text-[clamp(1.6rem,3.2vw,2.75rem)] leading-[1.15] tracking-[-0.03em] text-ink">
                {project.challenge}
              </p>
            </Reveal>
          </div>
        </section>

        <section className="mt-24 md:mt-36" aria-labelledby="approach">
          <SectionLabel index="B" label="Our approach" />
          <h2 id="approach" className="sr-only">Our approach</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-3">
            {project.approach.map((a, i) => (
              <Reveal as="li" key={i} delay={i * 0.08} className="rounded-3xl border border-line bg-gradient-to-b from-navy/60 to-abyss p-7 md:p-8">
                <span className="font-display text-5xl font-light tracking-tighter text-violet-soft">0{i + 1}</span>
                <p className="mt-10 text-[15px] leading-relaxed text-ink/90">{a}</p>
              </Reveal>
            ))}
          </ol>
        </section>

        <Reveal className="mt-24 rounded-3xl border border-dashed border-line-2 p-7 md:mt-32 md:p-10">
          <p className="label-mono text-dim">Note</p>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-mute">
            {project.name} is a concept study used to illustrate how COSMIDEX approaches problems in{" "}
            {project.industry.toLowerCase()}. Real client case studies will be published here.
          </p>
        </Reveal>

        <div className="mt-24 border-t border-line pt-10 md:mt-32">
          <span className="label-mono text-dim">Next project</span>
          <Link href={`/work/${next.slug}`} className="group mt-6 flex items-end justify-between gap-6">
            <span className="font-display text-[clamp(3rem,10vw,8rem)] leading-[0.85] tracking-[-0.05em] text-ink transition-colors duration-500 group-hover:text-peri">
              {next.name}
            </span>
            <span className="mb-3 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-line-2 transition-all duration-500 group-hover:rotate-45 group-hover:border-violet group-hover:bg-violet group-hover:text-on-violet md:h-20 md:w-20">
              <ArrowUpRight className="h-6 w-6" />
            </span>
          </Link>
        </div>

        <div className="mt-24 flex flex-wrap items-center justify-between gap-6 rounded-[28px] border border-line bg-navy/40 p-8 md:mt-32 md:p-12">
          <h2 className="max-w-lg text-3xl tracking-tight text-ink md:text-5xl">Have an idea worth building?</h2>
          <Button href="/#contact">Let&apos;s Talk</Button>
        </div>
      </div>
    </article>
  );
}
