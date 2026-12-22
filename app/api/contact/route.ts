import { NextResponse } from "next/server";
import { clientKey, createLimiter } from "@/lib/rate-limit";
import { site } from "@/lib/site";

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clip = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const oneLine = (v: string) => v.replace(/[\r\n]+/g, " ");

// Per visitor, then for everyone together in case a flood comes from many addresses.
const perVisitor = createLimiter({ max: 5, windowMs: 15 * 60_000 });
const overall = createLimiter({ max: 40, windowMs: 60 * 60_000 });

/**
 * Contact form endpoint: validates the enquiry and emails it to the studio inbox through Resend.
 *
 * Needs RESEND_API_KEY (see .env.example). Without it the endpoint answers 503 so the form
 * tells the visitor to email us directly, rather than pretending the message was sent.
 */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  // Honeypot: bots fill hidden fields. Pretend success.
  if (clip(body.website, 200)) return NextResponse.json({ ok: true });

  const name = oneLine(clip(body.name, 120));
  const email = oneLine(clip(body.email, 200));
  const company = oneLine(clip(body.company, 160));
  const details = clip(body.details, 5000);
  const interests = Array.isArray(body.interests)
    ? body.interests.filter((x): x is string => typeof x === "string").slice(0, 10).map((x) => oneLine(x.slice(0, 60)))
    : [];

  const errors: Record<string, string> = {};
  if (!name) errors.name = "Name is required.";
  if (!emailRe.test(email)) errors.email = "A valid email is required.";
  if (details.length < 10) errors.details = "Project details are required.";
  if (Object.keys(errors).length) {
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.warn("[contact] RESEND_API_KEY is not set; enquiry not delivered.");
    return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  }

  // Checked only for complete enquiries, so typos and validation errors don't use up attempts.
  const visitor = clientKey(req.headers);
  const wait = Math.max(perVisitor.retryAfter(visitor), overall.retryAfter("all"));
  if (wait > 0) {
    return NextResponse.json(
      { ok: false, error: "too_many" },
      { status: 429, headers: { "Retry-After": String(wait) } },
    );
  }
  perVisitor.record(visitor);
  overall.record("all");

  const text = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Company: ${company || "—"}`,
    `Interested in: ${interests.length ? interests.join(", ") : "—"}`,
    "",
    details,
  ].join("\n");

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM || `${site.name} Website <website@cosmidexstudio.com>`,
        to: [process.env.CONTACT_TO || site.email],
        reply_to: email,
        subject: `New enquiry from ${name}${company ? ` (${company})` : ""}`,
        text,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      console.error("[contact] Resend rejected the enquiry", res.status, await res.text().catch(() => ""));
      return NextResponse.json({ ok: false, error: "send_failed" }, { status: 502 });
    }
  } catch (err) {
    console.error("[contact] could not reach Resend", err);
    return NextResponse.json({ ok: false, error: "send_failed" }, { status: 502 });
  }

  return NextResponse.json({ ok: true });
}
