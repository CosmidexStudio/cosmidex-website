"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUp, ArrowUpRight } from "lucide-react";
import { site } from "@/lib/site";
import { services } from "@/lib/services";
import { AnchorLink } from "@/components/ui/AnchorLink";
import { Wordmark } from "@/components/ui/Wordmark";
import { scrollToId } from "./SmoothScroll";

function UtcClock() {
  const [time, setTime] = useState<string | null>(null);
  useEffect(() => {
    const fmt = () =>
      new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC" });
    setTime(fmt());
    const id = setInterval(() => setTime(fmt()), 30_000);
    return () => clearInterval(id);
  }, []);
  return <span className="tabular-nums">{time ?? "--:--"} UTC</span>;
}

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-clip border-t border-line pt-20 md:pt-28" aria-labelledby="footer-title">
      <h2 id="footer-title" className="sr-only">
        Site footer
      </h2>
      <div className="container-x">
        <div className="grid gap-14 md:grid-cols-12">
          <div className="md:col-span-5">
            <Wordmark className="text-ink" />
            <p className="mt-6 max-w-xs text-[15px] leading-relaxed text-mute">
              An independent technology company engineering what&apos;s next.
            </p>
            <a
              href={`mailto:${site.email}`}
              className="group mt-8 inline-flex items-center gap-2 text-ink"
            >
              <span className="border-b border-line-2 pb-1 transition-colors group-hover:border-peri">{site.email}</span>
              <ArrowUpRight className="h-4 w-4 text-mute" />
            </a>
          </div>

          <nav aria-label="Footer" className="md:col-span-2">
            <h3 className="label-mono text-dim">Navigate</h3>
            <ul className="mt-6 space-y-3">
              {site.nav.map((n) => (
                <li key={n.id}>
                  <AnchorLink href={n.href} className="text-[15px] text-mute transition-colors hover:text-ink">
                    {n.label}
                  </AnchorLink>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <h3 className="label-mono text-dim">Services</h3>
            <ul className="mt-6 space-y-3">
              {services.map((s) => (
                <li key={s.id}>
                  <AnchorLink href={`/services/${s.slug}`} className="text-[15px] text-mute transition-colors hover:text-ink">
                    {s.title}
                  </AnchorLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="label-mono text-dim">Elsewhere</h3>
            <ul className="mt-6 space-y-3">
              {site.socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex items-center gap-1.5 text-[15px] text-mute transition-colors hover:text-ink"
                  >
                    {s.label}
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition-all group-hover:-translate-y-0.5 group-hover:opacity-100" />
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-20 flex flex-col gap-4 border-t border-line py-6 text-dim sm:flex-row sm:items-center sm:justify-between">
          <span className="label-mono leading-relaxed">© {year} COSMIDEX. All rights reserved.</span>
          <Link href="/privacy" className="label-mono self-start text-mute transition-colors hover:text-ink sm:self-auto">
            Privacy
          </Link>
          <span className="label-mono hidden md:inline">
            <UtcClock />
          </span>
          <button
            type="button"
            onClick={() => scrollToId("top") || window.scrollTo({ top: 0 })}
            className="label-mono group inline-flex items-center gap-2 self-start text-mute transition-colors hover:text-ink sm:self-auto"
          >
            Back to top
            <ArrowUp className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" />
          </button>
        </div>
      </div>

      {/* Oversized wordmark */}
      <div aria-hidden="true" className="pointer-events-none relative -mb-[3vw] select-none overflow-hidden">
        <div className="bg-gradient-to-b from-ink/[0.14] to-transparent bg-clip-text text-center font-display text-[21.5vw] font-medium leading-[0.8] tracking-[-0.06em] text-transparent">
          COSMIDEX
        </div>
      </div>
    </footer>
  );
}
