import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { site } from "@/lib/site";

/**
 * Describes what the site actually does with visitor data. Keep it in step with the code:
 * adding analytics, a newsletter, embeds or another email provider means editing this page,
 * and the date below.
 */
const UPDATED = { iso: "2026-12-23", label: "23 December 2026" };

const title = "Privacy";
const description =
  "What COSMIDEX collects when you use this website or send an enquiry, who handles it, and how to have it corrected or deleted.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: `${title} — COSMIDEX`,
    description,
    url: "/privacy",
    siteName: "COSMIDEX",
    type: "website",
    // Setting openGraph here replaces the root's, which drops the root
    // opengraph-image, so point back to it explicitly.
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: "COSMIDEX — Engineering what's next" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} — COSMIDEX`,
    description,
    images: ["/opengraph-image"],
  },
};

const summary = [
  { title: "No tracking", body: "No cookies, no analytics and no advertising scripts." },
  { title: "Only what you send", body: "We get your details when you fill in the form or email us." },
  { title: "Used to reply", body: "We don't sell your details or add you to a mailing list." },
];

const providers = [
  { name: "Vercel", role: "Hosts this website", href: "https://vercel.com/legal/privacy-notice" },
  { name: "Resend", role: "Delivers form messages to our inbox", href: "https://resend.com/legal/privacy-policy" },
  { name: "Hostinger", role: "Hosts our email inbox", href: "https://www.hostinger.com/legal/privacy-policy" },
];

const linkCls = "text-ink underline decoration-line-2 underline-offset-4 transition-colors hover:decoration-peri";

function EmailLink() {
  return (
    <a href={`mailto:${site.email}`} className={linkCls}>
      {site.email}
    </a>
  );
}

function Block({ id, heading, children }: { id: string; heading: string; children: React.ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-5 border-t border-line py-10 md:py-14 lg:grid-cols-12 lg:gap-8">
      <h2 id={id} className="text-2xl leading-tight tracking-tight text-ink md:text-3xl lg:col-span-5">
        {heading}
      </h2>
      <div className="max-w-2xl space-y-5 text-base leading-relaxed text-mute lg:col-span-7">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <article className="pb-16 pt-32 md:pb-24 md:pt-40">
      <div className="container-x">
        <Link
          href="/"
          className="label-mono group inline-flex items-center gap-2 text-mute transition-colors hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
          Home
        </Link>

        <div className="mt-10 grid gap-8 md:mt-14 lg:grid-cols-12 lg:items-end">
          <h1 className="text-[clamp(2.9rem,8vw,7rem)] font-normal leading-[0.9] tracking-[-0.05em] text-ink lg:col-span-7">
            {title}
          </h1>
          <div className="max-w-md lg:col-span-5 lg:ml-auto">
            <p className="text-lg leading-relaxed text-mute">
              What we collect through this website, what we do with it, and how to have it removed.
            </p>
            <p className="mt-4 text-sm text-mute">
              Last updated <time dateTime={UPDATED.iso}>{UPDATED.label}</time>
            </p>
          </div>
        </div>

        <ul className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-line bg-line md:mt-20 md:grid-cols-3" aria-label="In short">
          {summary.map((s) => (
            <li key={s.title} className="bg-void p-7 md:p-8">
              <p className="text-lg tracking-tight text-ink">{s.title}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-mute">{s.body}</p>
            </li>
          ))}
        </ul>

        <div className="mt-14 md:mt-20">
          <Block id="collect" heading="What we collect">
            <p>
              <strong className="font-medium text-ink">When you send an enquiry:</strong> your name, email address and
              project details, plus your company and the services you&apos;re interested in if you choose to add them.
              If you email us directly, we receive whatever you include.
            </p>
            <p>
              <strong className="font-medium text-ink">When you visit:</strong> like any website, our host receives
              basic technical details such as your IP address, browser type and the page requested. They are needed to
              deliver the site and keep it secure. We don&apos;t use them to identify you.
            </p>
            <p>Please don&apos;t send passwords or other sensitive information through the form.</p>
          </Block>

          <Block id="use" heading="How we use it">
            <p>
              We use your enquiry to reply to you, understand your project and prepare a proposal if you want one. If
              we go on to work together, we also use it to run the project.
            </p>
            <p>We don&apos;t sell your details, use them for advertising or add you to a mailing list.</p>
          </Block>

          <Block id="providers" heading="Who handles it for us">
            <p>
              Three companies process data so that this website and our email can work. They may store it in countries
              other than yours.
            </p>
            <ul className="border-t border-line">
              {providers.map((p) => (
                <li
                  key={p.name}
                  className="flex flex-col gap-1 border-b border-line py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                >
                  <span>
                    <span className="text-ink">{p.name}</span>
                    <span className="block text-[15px]">{p.role}</span>
                  </span>
                  <a href={p.href} target="_blank" rel="noopener noreferrer" className={`self-start text-[15px] sm:self-auto ${linkCls}`}>
                    Privacy policy<span className="sr-only"> of {p.name} (opens in a new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
            <p>Beyond these, we only share your details if you ask us to or the law requires it.</p>
          </Block>

          <Block id="browser" heading="What stays in your browser">
            <p>
              We don&apos;t set cookies. The site saves a few small notes in your browser&apos;s own storage: that
              you&apos;ve already seen the opening animation, that a hint has been shown, which of the hidden extras
              you&apos;ve found, and whether you chose light or dark mode.
            </p>
            <p>These stay on your device and are never sent to us. Clearing this site&apos;s data removes them.</p>
          </Block>

          <Block id="keep" heading="How long we keep it">
            <p>
              We keep enquiries for as long as we need them to reply and, if we work together, for the project and any
              records the law requires. You can ask us to delete yours sooner.
            </p>
          </Block>

          <Block id="choices" heading="Your choices">
            <p>
              You can ask for a copy of the details we hold about you, or ask us to correct or delete them. Email{" "}
              <EmailLink /> from the address you used, so we can find your enquiry.
            </p>
            <p>
              Depending on where you live, you may have further rights, including the right to complain to your local
              data protection authority.
            </p>
          </Block>

          <Block id="changes" heading="Changes and questions">
            <p>
              If we change how the site handles your data, we&apos;ll update this page and the date at the top. For
              anything unclear, write to <EmailLink />.
            </p>
          </Block>
        </div>
      </div>
    </article>
  );
}
