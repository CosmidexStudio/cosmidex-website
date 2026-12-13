import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/ui/Reveal";
import { Definition } from "./about/Definition";
import { IndexPoint } from "@/components/play/IndexPoints";

const pillars = [
  {
    label: "Philosophy",
    title: "Precision over noise.",
    body: "We favour fewer, better decisions. Every feature, dependency and pixel has to earn its place in the product.",
  },
  {
    label: "Practice",
    title: "Honest by default.",
    body: "We say what’s realistic, show the tradeoffs and never oversell a timeline. Good news early, bad news earlier.",
  },
  {
    label: "Technology",
    title: "Tools follow the problem.",
    body: "We are framework-fluent, not framework-loyal. AI, cloud and code are chosen for fit and measured against the goal.",
  },
];

const stack = [
  "TypeScript", "React", "Next.js", "Node.js", "Python", "Go", "Rust", "Swift", "Kotlin",
  "React Native", "PostgreSQL", "Kubernetes", "AWS", "GCP", "LLMs", "Vector search", "WebGL",
];

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="relative overflow-clip py-24 md:py-36">
      <IndexPoint id="about" />
      <div className="container-x">
        <SectionLabel index="05" label="About COSMIDEX" meta="Philosophy · Principles" />

        <div className="mt-14 grid items-center gap-10 md:mt-20 md:gap-14 lg:grid-cols-12">
          {/* The name, defined */}
          <Reveal className="order-2 lg:order-1 lg:col-span-5">
            <Definition />
          </Reveal>

          <div className="order-1 lg:order-2 lg:col-span-7">
            <Reveal>
              <h2 id="about-title" className="text-[clamp(2.4rem,5.6vw,5.25rem)] font-normal leading-[0.95] text-ink">
                Technology is the medium.
                <br />
                <span className="text-gradient">Clarity is the craft.</span>
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-10 max-w-xl text-lg leading-relaxed text-mute">
                COSMIDEX is an independent technology company. We exist for the space between an
                ambitious idea and a product people rely on — the part where vision meets
                constraints, and engineering decides the outcome.
              </p>
            </Reveal>
          </div>
        </div>

        <div className="mt-16 grid gap-10 md:mt-28 md:grid-cols-3 md:gap-4">
          {pillars.map((p, i) => (
            <Reveal key={p.label} delay={i * 0.08}>
              <div className="h-full border-t border-line-2 pt-6">
                <span className="label-mono text-violet-soft">{p.label}</span>
                <h3 className="mt-6 text-2xl font-medium tracking-tight text-ink">{p.title}</h3>
                <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-mute">{p.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      {/* Stack marquee */}
      <div className="mt-16 border-y border-line py-5 md:mt-32 md:py-6" aria-label="Technologies we work with">
        <div className="flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_12%,black_88%,transparent)]">
          <ul className="flex shrink-0 animate-marquee items-center gap-12 pr-12">
            {[...stack, ...stack].map((s, i) => (
              <li
                key={i}
                aria-hidden={i >= stack.length ? true : undefined}
                className="flex shrink-0 items-center gap-12 font-display text-2xl tracking-tight text-mute md:text-3xl"
              >
                {s}
                <span className="h-1.5 w-1.5 rounded-full bg-violet/70" />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
