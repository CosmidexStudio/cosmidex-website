"use client";

import { useEffect, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { getTheme, setTheme, syncBrowserBar } from "@/lib/theme";

/**
 * Light and dark switch. The icon is chosen in CSS, so it is right on first paint. Where the browser
 * supports it, the new mode opens as a circle from the button.
 */
export function ThemeToggle({ className = "" }: { className?: string }) {
  useEffect(syncBrowserBar, []);

  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    const root = document.documentElement;
    const next = getTheme() === "light" ? "dark" : "light";
    const r = e.currentTarget.getBoundingClientRect();
    const apply = () => flushSync(() => setTheme(next));
    root.dataset.switching = "";
    const done = () => delete root.dataset.switching;

    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      requestAnimationFrame(() => requestAnimationFrame(done));
      return;
    }
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const view = document.startViewTransition(apply);
    view.ready
      .then(() => {
        root.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] },
          { duration: 650, easing: "cubic-bezier(0.76, 0, 0.24, 1)", pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => {});
    view.finished.finally(done);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark mode"
      title="Light or dark mode"
      className={`flex h-10 w-10 items-center justify-center rounded-full text-mute transition-colors duration-300 hover:bg-ink/[0.08] hover:text-ink ${className}`}
    >
      <Sun aria-hidden="true" className="h-[18px] w-[18px] light:hidden" strokeWidth={1.6} />
      <Moon aria-hidden="true" className="hidden h-[18px] w-[18px] light:block" strokeWidth={1.6} />
    </button>
  );
}
