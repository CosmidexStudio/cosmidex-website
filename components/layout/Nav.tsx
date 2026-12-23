"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { site } from "@/lib/site";
import { Wordmark } from "@/components/ui/Wordmark";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { scrollToId } from "./SmoothScroll";

// The process section has no menu item, so nothing is highlighted while it's in view.
const sectionIds = [...site.nav.map((n) => n.id), "approach"];
const pageSections = [
  { path: "/services/", id: "services" },
  { path: "/work/", id: "work" },
];

type Inset = { left: number; right: number; top: number; bottom: number; visible: boolean };

export function Nav() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  // The home section in view. Other pages highlight the section they belong to, worked out from the
  // address so the first paint is already right.
  const [inView, setInView] = useState<string>("top");
  const active = isHome ? inView : (pageSections.find((p) => pathname.startsWith(p.path))?.id ?? "");
  const [hovered, setHovered] = useState<string | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { scrollY } = useScroll();

  // The bar never hides; it only gains a surface once the page has moved.
  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  // One surface, two shapes. At the top of the page it wraps the link group;
  // once scrolled it grows out to the whole bar. Insets are measured from the
  // link group so the starting shape always matches it exactly.
  const navRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [rest, setRest] = useState<Inset | null>(null);
  const reduceMotion = useReducedMotion();
  const expanded = scrolled || open;

  useLayoutEffect(() => {
    const nav = navRef.current;
    const list = listRef.current;
    if (!nav || !list) return;
    const measure = () => {
      const n = nav.getBoundingClientRect();
      const u = list.getBoundingClientRect();
      if (u.width === 0) {
        // Links are hidden on small screens: rest as a sliver in the centre.
        const x = n.width / 2;
        setRest({ left: x, right: x, top: 0, bottom: 0, visible: false });
      } else {
        setRest({
          left: u.left - n.left,
          right: n.right - u.right,
          top: u.top - n.top,
          bottom: n.bottom - u.bottom,
          visible: true,
        });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(nav);
    ro.observe(list);
    return () => ro.disconnect();
  }, []);

  // Track the section currently in view.
  useEffect(() => {
    if (!isHome) return;
    const els = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setInView(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [isHome]);

  // Lock body scroll when the mobile menu is open.
  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const handleNav = (e: MouseEvent, id: string) => {
    setOpen(false);
    if (!isHome) return; // let Next navigate to /#id
    e.preventDefault();
    scrollToId(id);
    history.replaceState(null, "", id === "top" ? "/" : `/#${id}`);
  };

  const indicator = hovered ?? active;

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        <div className="container-x pt-3 md:pt-5">
          {/*
            The bar bleeds 12px past the content edges (-mx-3 with px-3), so the
            wordmark and the right-hand action line up with the page's text
            column whether or not the bar's surface is showing. Three columns
            keep the links centred on the page rather than between two items
            of different widths.
          */}
          <nav
            ref={navRef}
            aria-label="Primary"
            className="relative -mx-3 grid h-14 grid-cols-[1fr_auto_1fr] items-center px-3"
          >
            {/* Backing for legibility over the page: fades in at full size,
                never moves. */}
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 rounded-full bg-void/95 transition-opacity duration-700 md:bg-void/70 md:backdrop-blur-xl ${
                expanded ? "opacity-100" : "opacity-0"
              }`}
            />
            {/* The outline is what travels: from the link group to the bar. */}
            {rest && (
              <motion.span
                aria-hidden="true"
                initial={false}
                animate={
                  expanded
                    ? { left: 0, right: 0, top: 0, bottom: 0, opacity: 1 }
                    : {
                        left: rest.left,
                        right: rest.right,
                        top: rest.top,
                        bottom: rest.bottom,
                        opacity: rest.visible ? 1 : 0,
                      }
                }
                transition={
                  reduceMotion ? { duration: 0 } : { duration: 0.7, ease: [0.16, 1, 0.3, 1] }
                }
                className="pointer-events-none absolute rounded-full border border-line"
              />
            )}

            {/* In the bar, the mark steps in so it clears the bar's rounded end
                (18px from the edge, against 16px above and below). */}
            <Link
              href="/#top"
              onClick={(e) => handleNav(e, "top")}
              className={`relative z-10 flex justify-self-start text-ink transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
                expanded ? "translate-x-1.5" : ""
              }`}
              aria-label="COSMIDEX — home"
            >
              <Wordmark />
            </Link>

            {/* The 1px padding border keeps the links where the surface's
                border used to sit them. */}
            <ul
              ref={listRef}
              className="relative z-10 hidden items-center gap-1 border border-transparent p-1 md:flex"
              onMouseLeave={() => setHovered(null)}
            >
              {site.nav.map((item) => {
                const isActive = indicator === item.id;
                return (
                  <li key={item.id} className="relative">
                    <Link
                      href={item.href}
                      onClick={(e) => handleNav(e, item.id)}
                      onMouseEnter={() => setHovered(item.id)}
                      aria-current={active === item.id ? "true" : undefined}
                      className={`relative z-10 block rounded-full px-4 py-2 text-[13px] transition-colors duration-300 ${
                        isActive ? "text-ink" : "text-mute hover:text-ink"
                      }`}
                    >
                      {item.label}
                    </Link>
                    {isActive && (
                      <motion.span
                        layoutId="nav-indicator"
                        className="absolute inset-0 rounded-full bg-ink/[0.08] ring-1 ring-ink/10"
                        transition={{ type: "spring", stiffness: 380, damping: 34 }}
                      />
                    )}
                  </li>
                );
              })}
            </ul>

            <div className="relative z-10 col-start-3 flex items-center gap-1 justify-self-end md:gap-2">
              <ThemeToggle />
              <Link
                href="/#contact"
                onClick={(e) => handleNav(e, "contact")}
                className="group relative hidden items-center gap-2 overflow-hidden rounded-full bg-ink px-5 py-2.5 text-[13px] font-medium text-void transition-transform duration-300 hover:scale-[1.03] sm:inline-flex"
              >
                <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-peri via-violet-soft to-peri opacity-60 transition-transform duration-700 group-hover:translate-x-full" />
                <span className="relative">Let&apos;s Talk</span>
                <ArrowUpRight className="relative h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-45" />
              </Link>
              <button
                type="button"
                className="relative -mr-3 flex h-11 w-11 items-center justify-center rounded-full md:hidden"
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                aria-controls="mobile-menu"
                onClick={() => setOpen((v) => !v)}
              >
                <span
                  className={`absolute h-px w-4 bg-ink transition-transform duration-500 ${open ? "rotate-45" : "-translate-y-[3px]"}`}
                />
                <span
                  className={`absolute h-px w-4 bg-ink transition-transform duration-500 ${open ? "-rotate-45" : "translate-y-[3px]"}`}
                />
              </button>
            </div>
          </nav>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-void px-5 pb-10 pt-28 md:hidden"
          >
            <div className="coord-grid pointer-events-none absolute inset-0 opacity-60" />
            <ul className="relative space-y-1">
              {site.nav.map((item, i) => (
                <li key={item.id} className="overflow-hidden">
                  <motion.div
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    transition={{ delay: 0.25 + i * 0.06, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <Link
                      href={item.href}
                      onClick={(e) => handleNav(e, item.id)}
                      className="flex items-baseline gap-4 py-1 font-display text-5xl tracking-tight text-ink"
                    >
                      <span className="label-mono text-dim">0{i + 1}</span>
                      {item.label}
                    </Link>
                  </motion.div>
                </li>
              ))}
            </ul>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="relative space-y-6"
            >
              <Link
                href="/#contact"
                onClick={(e) => handleNav(e, "contact")}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-4 font-medium text-void"
              >
                Let&apos;s Talk <ArrowUpRight className="h-4 w-4" />
              </Link>
              <a href={`mailto:${site.email}`} className="label-mono block text-center text-mute">
                {site.email}
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
