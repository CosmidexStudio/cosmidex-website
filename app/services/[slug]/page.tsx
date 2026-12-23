import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Plus } from "lucide-react";
import { getService, services } from "@/lib/services";
import { serviceDetails } from "@/lib/service-details";
import { projects } from "@/lib/projects";
import { site } from "@/lib/site";
import { ServiceGlyph } from "@/components/visuals/ServiceGlyph";
import { Reveal } from "@/components/ui/Reveal";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  const d = serviceDetails[service.id];
  return {
    title: d.seoTitle,
    description: d.description,
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: {
      title: `${d.seoTitle} — COSMIDEX`,
      description: d.description,
      url: `/services/${service.slug}`,
      siteName: "COSMIDEX",
      type: "website",
      // Setting openGraph here replaces the root's, which drops the root
      // opengraph-image, so point back to it explicitly.
      images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "COSMIDEX — Engineering what's next" }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${d.seoTitle} — COSMIDEX`,
      description: d.description,
      images: ["/opengraph-image"],
    },
  };
}

export default async function ServicePage({ params }: Params) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const d = serviceDetails[service.id];
  const related = projects.filter((p) => p.services.includes(service.title));
  const others = services.filter((s) => s.id !== service.id);
  const url = `${site.url}/services/${service.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: d.seoTitle,
        serviceType: service.title,
        description: d.description,
        url,
        areaServed: "Worldwide",
        provider: { "@id": `${site.url}/#organization` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${site.url}/` },
          { "@type": "ListItem", position: 2, name: "Services", item: `${site.url}/#services` },
          { "@type": "ListItem", position: 3, name: service.title, item: url },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: d.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };

  return (
    <article className="pb-10 pt-32 md:pt-40">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="container-x">
        <Link
          href="/#services"
          className="label-mono group inline-flex items-center gap-2 text-mute transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
          All services
        </Link>

        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <span className="label-mono rounded-full border border-line-2 px-3 py-2 text-ink">
              Service {service.index}
            </span>
            <h1 className="mt-8 text-[clamp(2.9rem,8vw,7rem)] font-normal leading-[0.9] tracking-[-0.05em] text-ink">
              {service.title}
            </h1>
          </div>
          <p className="max-w-md text-lg leading-relaxed text-mute lg:col-span-5 lg:ml-auto">{d.lede}</p>
        </div>

        <Reveal className="mt-14 md:mt-20">
          <div className="group relative grid overflow-hidden rounded-[22px] border border-line bg-gradient-to-b from-navy/70 to-abyss md:grid-cols-12 md:rounded-[32px]">
            <div aria-hidden="true" className="coord-grid pointer-events-none absolute inset-0 opacity-60 [background-size:44px_44px]" />
            <div className="relative h-56 md:col-span-7 md:h-80">
              <div className="absolute inset-x-16 inset-y-10 rounded-full bg-violet/15 blur-3xl" />
              <div className="absolute inset-x-10 inset-y-6 md:inset-x-20 md:inset-y-10">
                <ServiceGlyph id={service.id} />
              </div>
            </div>
            <div className="relative border-t border-line p-7 md:col-span-5 md:flex md:flex-col md:justify-end md:border-l md:border-t-0 md:p-10">
              <p className="label-mono text-dim">At its core</p>
              <ul className="mt-4 border-t border-line" aria-label={`${service.title} capabilities`}>
                {service.points.map((p, i) => (
                  <li key={p} className="flex items-center gap-4 border-b border-line py-3 text-[15px] text-ink/90">
                    <span className="label-mono w-6 text-dim">{String(i + 1).padStart(2, "0")}</span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Reveal>

        <section className="mt-24 md:mt-36" aria-labelledby="builds">
          <SectionLabel index="A" label="What we build" />
          <h2 id="builds" className="sr-only">What we build</h2>
          <ul className="mt-10 grid gap-px overflow-hidden rounded-3xl border border-line bg-line md:grid-cols-2 lg:grid-cols-3">
            {d.builds.map((b, i) => (
              <li key={b.title} className="bg-void p-7 md:p-8">
                <span className="label-mono text-violet-soft">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-6 text-xl tracking-tight text-ink md:text-2xl">{b.title}</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-mute">{b.body}</p>
              </li>
            ))}
            <li className="bg-void">
              <Link
                href={`/?service=${service.slug}#contact`}
                className="group flex h-full flex-col justify-between gap-10 bg-violet/[0.07] p-7 transition-colors duration-500 hover:bg-violet/[0.14] md:p-8"
              >
                <span className="label-mono text-violet-soft">Not listed?</span>
                <span>
                  <span className="block text-xl tracking-tight text-ink md:text-2xl">Something else in mind?</span>
                  <span className="mt-3 flex items-center gap-2 text-[15px] leading-relaxed text-mute">
                    Tell us about it. If we&apos;re not the right fit, we&apos;ll say so.
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-ink transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </span>
              </Link>
            </li>
          </ul>
        </section>

        <section className="mt-24 md:mt-36" aria-labelledby="process">
          <SectionLabel index="B" label="How we work" />
          <h2 id="process" className="sr-only">How we work</h2>
          <ol className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {d.process.map((step, i) => (
              <Reveal
                as="li"
                key={step.title}
                delay={i * 0.08}
                className="rounded-3xl border border-line bg-gradient-to-b from-navy/60 to-abyss p-7"
              >
                <span className="font-display text-5xl font-light tracking-tighter text-violet-soft">0{i + 1}</span>
                <h3 className="mt-10 text-lg tracking-tight text-ink">{step.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-mute">{step.body}</p>
              </Reveal>
            ))}
          </ol>
        </section>

        <section className="mt-24 md:mt-36" aria-labelledby="stack">
          <SectionLabel index="C" label="Tools we use" />
          <h2 id="stack" className="sr-only">Tools we use</h2>
          <dl className="mt-10 grid gap-px overflow-hidden rounded-3xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
            {d.stack.map((g) => (
              <div key={g.label} className="bg-void p-7">
                <dt className="label-mono text-dim">{g.label}</dt>
                <dd className="mt-4 text-[15px] leading-relaxed text-ink/90">{g.items}</dd>
              </div>
            ))}
          </dl>
        </section>

        {related.length > 0 && (
          <section className="mt-24 md:mt-36" aria-labelledby="related">
            <SectionLabel index="D" label="Related studies" meta="Concept work" />
            <h2 id="related" className="sr-only">Related studies</h2>
            <ul className={`mt-10 grid gap-4 md:grid-cols-2 ${related.length >= 3 ? "lg:grid-cols-3" : ""}`}>
              {related.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/work/${p.slug}`}
                    className="group flex h-full flex-col rounded-3xl border border-line p-7 transition-colors duration-500 hover:border-line-2 hover:bg-navy/40 md:p-8"
                  >
                    <span className="flex items-center justify-between gap-4">
                      <span className="label-mono text-dim">
                        {p.industry} · Concept study
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-mute transition-transform duration-500 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                    </span>
                    <span className="mt-6 font-display text-3xl tracking-[-0.03em] text-ink md:text-4xl">{p.name}</span>
                    <span className="mt-3 text-[15px] leading-relaxed text-mute">{p.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="mt-24 md:mt-36" aria-labelledby="faq">
          <SectionLabel index={related.length > 0 ? "E" : "D"} label="Common questions" />
          <div className="mt-10 grid gap-10 lg:grid-cols-12">
            <h2 id="faq" className="text-[clamp(1.8rem,3.4vw,3rem)] leading-[1.05] tracking-[-0.035em] text-ink lg:col-span-4">
              Before you ask.
            </h2>
            <div className="border-t border-line lg:col-span-8">
              {d.faqs.map((f) => (
                <details key={f.q} className="group border-b border-line">
                  <summary className="flex cursor-pointer list-none items-center gap-6 py-6 text-left text-lg tracking-tight text-ink [&::-webkit-details-marker]:hidden md:text-xl">
                    <span className="flex-1">{f.q}</span>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line-2 text-mute transition-all duration-500 group-open:rotate-45 group-open:border-violet group-open:bg-violet group-open:text-on-violet">
                      <Plus className="h-4 w-4" />
                    </span>
                  </summary>
                  <p className="max-w-2xl pb-7 pr-14 text-[15px] leading-relaxed text-mute">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <div className="mt-24 flex flex-wrap items-center justify-between gap-6 rounded-[28px] border border-line bg-navy/40 p-8 md:mt-32 md:p-12">
          <div className="max-w-lg">
            <h2 className="text-3xl tracking-tight text-ink md:text-5xl">Tell us what you&apos;re building.</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-mute">
              We work with teams worldwide and usually reply within two working days.
            </p>
          </div>
          <Button href={`/?service=${service.slug}#contact`}>Let&apos;s Talk</Button>
        </div>

        <nav aria-labelledby="other-services" className="mt-24 md:mt-32">
          <SectionLabel index="—" label="Other services" />
          <h2 id="other-services" className="sr-only">Other services</h2>
          <ul className="mt-8 border-t border-line">
            {others.map((s) => (
              <li key={s.id} className="border-b border-line">
                <Link href={`/services/${s.slug}`} className="group flex items-center gap-5 py-5 md:gap-8 md:py-6">
                  <span className="label-mono w-7 shrink-0 tabular-nums text-dim transition-colors group-hover:text-violet-soft">
                    {s.index}
                  </span>
                  <span className="font-display text-[clamp(1.4rem,2.6vw,2.25rem)] leading-[1.05] tracking-[-0.03em] text-mute transition-all duration-500 ease-out-expo group-hover:translate-x-2 group-hover:text-ink">
                    {s.title}
                  </span>
                  <span className="ml-auto flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line-2 text-dim transition-all duration-500 group-hover:rotate-45 group-hover:border-violet group-hover:bg-violet group-hover:text-on-violet">
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </article>
  );
}
