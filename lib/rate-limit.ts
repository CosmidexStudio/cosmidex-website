/**
 * Small in-memory limiter for the contact form.
 *
 * Counts live in the running server instance: they reset on a deploy and aren't shared if the host
 * runs several instances at once. That is enough to stop a script from flooding the inbox through
 * this endpoint; a hard limit across every instance belongs in the host's firewall.
 */
type Rule = { max: number; windowMs: number };

export function createLimiter({ max, windowMs }: Rule) {
  const hits = new Map<string, number[]>();

  /** Times still inside the window for this key, oldest first. */
  const recent = (key: string, now: number) => (hits.get(key) ?? []).filter((t) => now - t < windowMs);

  return {
    /** Seconds until this key may try again, or 0 if it may now. */
    retryAfter(key: string, now = Date.now()) {
      const times = recent(key, now);
      return times.length < max ? 0 : Math.ceil((times[times.length - max] + windowMs - now) / 1000);
    },
    record(key: string, now = Date.now()) {
      // Drop keys that have gone quiet so the map can't grow without end.
      for (const k of hits.keys()) if (!recent(k, now).length) hits.delete(k);
      hits.set(key, [...recent(key, now), now]);
    },
  };
}

/**
 * Identifies the visitor by address. Vercel sets x-forwarded-for itself, so it can't be faked there.
 * One IPv6 connection owns a whole /64 of addresses, so only that part counts.
 */
export function clientKey(headers: Headers) {
  const ip = headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (!ip.includes(":") || ip.includes(".")) return ip;
  const [head, tail] = ip.split("::");
  const left = head ? head.split(":") : [];
  const right = tail ? tail.split(":") : [];
  const zeros = tail === undefined ? [] : Array<string>(Math.max(0, 8 - left.length - right.length)).fill("0");
  return [...left, ...zeros, ...right].slice(0, 4).join(":");
}
