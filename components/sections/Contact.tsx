"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Check, Loader2 } from "lucide-react";
import { site } from "@/lib/site";
import { getService, services } from "@/lib/services";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Reveal } from "@/components/ui/Reveal";
import { SplitText } from "@/components/ui/SplitText";
import { IndexPoint } from "@/components/play/IndexPoints";
import { BuildNote } from "@/components/play/BuildNote";

type Status = "idle" | "sending" | "sent" | "error" | "offline" | "limited";
type Errors = Partial<Record<"name" | "email" | "details", string>>;

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const nextSteps = [
  { title: "We read it and reply", body: "Usually within two working days." },
  { title: "A short call", body: "To understand the problem and who it’s for." },
  { title: "A written proposal", body: "Scope, timeline and cost, in writing." },
];

function Field({
  id,
  label,
  error,
  optional,
  textarea,
  type = "text",
  autoComplete,
}: {
  id: string;
  label: string;
  error?: string;
  optional?: boolean;
  textarea?: boolean;
  type?: string;
  autoComplete?: string;
}) {
  const cls =
    "peer w-full resize-none border-0 border-b bg-transparent px-0 pb-3 pt-7 text-base text-ink outline-none transition-colors duration-300 placeholder:text-transparent focus:border-peri focus-visible:outline-none " +
    (error ? "border-red-400/70" : "border-line-2");
  return (
    <div className="relative">
      {textarea ? (
        <textarea
          id={id}
          name={id}
          rows={4}
          placeholder={label}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${cls} lg:min-h-[200px]`}
          data-lenis-prevent
        />
      ) : (
        <input
          id={id}
          name={id}
          type={type}
          placeholder={label}
          autoComplete={autoComplete}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cls}
        />
      )}
      <label
        htmlFor={id}
        className="pointer-events-none absolute left-0 top-0 text-xs text-mute transition-all duration-300 peer-placeholder-shown:top-7 peer-placeholder-shown:text-base peer-focus:top-0 peer-focus:text-xs peer-focus:text-peri"
      >
        {label}
        {optional && <span className="ml-2 text-dim">(optional)</span>}
      </label>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-xs text-red-300 light:text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function Contact() {
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<Errors>({});
  const [interests, setInterests] = useState<string[]>([]);

  // Arriving from a service page (/?service=<slug>#contact) pre-selects that service,
  // then the query is dropped so the address stays clean.
  useEffect(() => {
    const url = new URL(window.location.href);
    const service = getService(url.searchParams.get("service") ?? "");
    if (!service) return;
    setInterests([service.title]);
    url.searchParams.delete("service");
    history.replaceState(history.state, "", url.pathname + url.search + url.hash);
  }, []);

  const toggle = (s: string) =>
    setInterests((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const next: Errors = {};
    if (!data.name?.trim()) next.name = "Please tell us your name.";
    if (!emailRe.test(data.email ?? "")) next.email = "Please enter a valid email address.";
    if ((data.details ?? "").trim().length < 10) next.details = "A sentence or two about the project helps.";
    setErrors(next);
    if (Object.keys(next).length) {
      form.querySelector<HTMLElement>(`[name="${Object.keys(next)[0]}"]`)?.focus({ preventScroll: true });
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, interests }),
      });
      if (res.status === 503) return setStatus("offline");
      if (res.status === 429) return setStatus("limited");
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
      form.reset();
      setInterests([]);
    } catch {
      setStatus("error");
    }
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className="grain relative isolate overflow-clip bg-void py-24 md:py-36">
      <IndexPoint id="contact" />
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="absolute -bottom-1/3 left-1/2 h-[900px] w-[900px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(118,87,246,0.28),transparent_62%)]" />
        <div className="coord-grid absolute inset-0 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_80%,black,transparent)]" />
        <svg className="absolute -bottom-[40%] left-1/2 w-[160%] max-w-none -translate-x-1/2 opacity-40" viewBox="0 0 1000 400" fill="none">
          <ellipse cx="500" cy="400" rx="480" ry="300" stroke="var(--color-peri)" strokeOpacity="0.18" />
          <ellipse cx="500" cy="400" rx="380" ry="230" stroke="var(--color-peri)" strokeOpacity="0.12" strokeDasharray="2 6" />
        </svg>
      </div>

      <div className="container-x">
        <SectionLabel index="06" label="Contact" meta="Open for new projects" />

        <h2
          id="contact-title"
          className="mt-14 text-[clamp(3rem,9vw,9rem)] font-normal leading-[0.9] tracking-[-0.05em] text-ink md:mt-20"
        >
          <InViewSplit text="Have an idea" />
          <InViewSplit text="worth building?" delay={0.15} gradient />
        </h2>

        <div className="mt-16 grid gap-14 md:mt-24 lg:grid-cols-12 lg:grid-rows-[auto_1fr] lg:gap-y-10">
          <div className="lg:col-span-4 lg:row-start-1">
            <Reveal>
              <p className="max-w-sm text-xl leading-relaxed text-ink/90">
                Let&apos;s turn your next big idea into something real.
              </p>
              <p className="mt-4 max-w-sm text-[15px] leading-relaxed text-mute">
                Tell us what you&apos;re building, where you are today and what success looks like.
                The more context, the better the first conversation.
              </p>
            </Reveal>
            <Reveal delay={0.1} className="mt-12 space-y-8">
              <div>
                <span className="label-mono text-dim">Email</span>
                <a
                  href={`mailto:${site.email}`}
                  className="group mt-3 flex items-center gap-2 font-display text-2xl tracking-tight text-ink md:text-3xl"
                >
                  <span className="relative">
                    {site.email}
                    <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-peri transition-transform duration-500 group-hover:scale-x-100" />
                  </span>
                  <ArrowUpRight className="h-5 w-5 text-mute transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </a>
              </div>
              <div>
                <span className="label-mono text-dim">Working</span>
                <p className="mt-3 text-ink/90">Remote-first · With teams worldwide</p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1} className="lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
            <div className="relative rounded-[28px] border border-line bg-navy/40 p-6 backdrop-blur-xl md:p-10">
              <AnimatePresence mode="wait" initial={false}>
                {status === "sent" ? (
                  <motion.div
                    key="sent"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="flex min-h-[28rem] flex-col items-start justify-center"
                    role="status"
                  >
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-violet text-on-violet">
                      <Check className="h-6 w-6" />
                    </span>
                    <h3 className="mt-8 text-4xl tracking-tight text-ink">Signal received.</h3>
                    <p className="mt-4 max-w-md text-mute">
                      Thanks for reaching out. We&apos;ll read your note carefully and reply to the
                      email you provided.
                    </p>
                    <button
                      type="button"
                      onClick={() => setStatus("idle")}
                      className="label-mono mt-10 text-peri underline-offset-4 hover:underline"
                    >
                      Send another message
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, y: -10 }}
                    onSubmit={onSubmit}
                    noValidate
                    className="space-y-8"
                    aria-label="Project enquiry"
                  >
                    <div className="grid gap-8 md:grid-cols-2">
                      <Field id="name" label="Name" error={errors.name} autoComplete="name" />
                      <Field id="email" label="Email" type="email" error={errors.email} autoComplete="email" />
                    </div>
                    <Field id="company" label="Company" optional autoComplete="organization" />

                    <fieldset>
                      <legend className="text-xs text-mute">
                        What do you need? <span className="ml-1 text-dim">(optional)</span>
                      </legend>
                      <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                        {services.map((s) => {
                          const on = interests.includes(s.title);
                          return (
                            <button
                              key={s.id}
                              type="button"
                              aria-pressed={on}
                              onClick={() => toggle(s.title)}
                              className={`rounded-xl border px-3 py-2.5 text-left text-[13px] leading-tight sm:rounded-full sm:text-center transition-all duration-300 sm:px-4 sm:text-sm ${
                                on
                                  ? "border-violet bg-violet text-on-violet"
                                  : "border-line-2 text-mute hover:border-ink/30 hover:text-ink"
                              }`}
                            >
                              {s.title}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>

                    <Field id="details" label="Project details" textarea error={errors.details} />

                    {/* Honeypot */}
                    <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

                    <div className="flex flex-wrap items-center justify-between gap-6 pt-2">
                      <p className="flex max-w-xs items-center gap-3 text-xs leading-relaxed text-dim">
                        <span>
                          We only use your details to handle your enquiry. See our{" "}
                          <Link
                            href="/privacy"
                            className="text-mute underline decoration-line-2 underline-offset-4 transition-colors hover:text-ink"
                          >
                            privacy page
                          </Link>
                          .
                        </span>
                        <BuildNote n="05">
                          There&apos;s no CAPTCHA. A hidden field that people never see, but spam bots fill in,
                          catches junk instead.
                        </BuildNote>
                      </p>
                      <button
                        type="submit"
                        disabled={status === "sending"}
                        className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full bg-ink py-2 pl-7 pr-2 text-sm font-medium text-void transition-transform duration-500 hover:scale-[1.02] disabled:opacity-70"
                      >
                        <span>{status === "sending" ? "Sending…" : "Send message"}</span>
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-void text-ink">
                          {status === "sending" ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <ArrowUpRight className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45" />
                          )}
                        </span>
                      </button>
                    </div>
                    {(status === "error" || status === "offline" || status === "limited") && (
                      <p role="alert" className="text-sm text-red-300 light:text-red-700">
                        {status === "offline"
                          ? "Our form can’t send messages right now. Please email us at "
                          : status === "limited"
                            ? "The form has had a lot of messages in a short time. Please try again later or email us at "
                            : "Something went wrong sending your message. Please try again or email us at "}
                        <a className="underline" href={`mailto:${site.email}`}>
                          {site.email}
                        </a>
                        .
                      </p>
                    )}
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </Reveal>

          <Reveal delay={0.15} className="lg:col-span-4 lg:col-start-1 lg:row-start-2 lg:self-end">
            <span className="label-mono text-dim">What happens next</span>
            <ol className="mt-5 border-t border-line">
              {nextSteps.map((step, i) => (
                <li key={step.title} className="grid grid-cols-[2.25rem_1fr] border-b border-line py-4 lg:py-[1.125rem]">
                  <span className="label-mono pt-0.5 text-violet-soft">0{i + 1}</span>
                  <div>
                    <p className="text-ink">{step.title}</p>
                    <p className="mt-1 text-[14px] leading-relaxed text-mute">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function InViewSplit({ text, delay = 0, gradient }: { text: string; delay?: number; gradient?: boolean }) {
  const [play, setPlay] = useState(false);
  return (
    <motion.span className="block" onViewportEnter={() => setPlay(true)} viewport={{ once: true, margin: "-10%" }}>
      <SplitText text={text} play={play} delay={delay} wordClassName={gradient ? "text-gradient" : ""} />
    </motion.span>
  );
}
