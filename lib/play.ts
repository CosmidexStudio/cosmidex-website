"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

/* ───────────────────────── Index points ─────────────────────────
 * Seven violet dots, one hidden in the side margin of each home section.
 * Progress is kept in localStorage so it survives a reload.
 */

export const INDEX_ENTRIES = [
  { id: "top", n: "01", name: "Origin", note: "The first thing you see, and the promise behind the rest." },
  { id: "intro", n: "02", name: "Who we are", note: "One team, from the first idea to the live product." },
  { id: "services", n: "03", name: "Services", note: "Six disciplines, held to one standard." },
  { id: "work", n: "04", name: "Work", note: "Concept studies for now. Real case studies will take their place." },
  { id: "approach", n: "05", name: "Approach", note: "How a product gets built, one step at a time." },
  { id: "about", n: "06", name: "About", note: "What the name means, and the principles behind it." },
  { id: "contact", n: "07", name: "Contact", note: "Where the next entry in the index begins." },
] as const;

export type IndexId = (typeof INDEX_ENTRIES)[number]["id"];

/** Fired on window when a point is clicked; detail holds where it was. */
export const INDEXED_EVENT = "cosmidex:indexed";
export type IndexedDetail = { id: IndexId; x: number; y: number };

const KEY = "cosmidex:indexed";
const EMPTY: IndexId[] = [];
let found: IndexId[] = EMPTY;
let loaded = false;
const subscribers = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (Array.isArray(saved)) found = INDEX_ENTRIES.map((e) => e.id).filter((id) => saved.includes(id));
  } catch {
    /* storage unavailable: progress lasts for this page only */
  }
}

function commit(next: IndexId[]) {
  found = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(found));
  } catch {
    /* ignore */
  }
  subscribers.forEach((fn) => fn());
}

export const indexStore = {
  get() {
    load();
    return found;
  },
  add(id: IndexId) {
    load();
    if (!found.includes(id)) commit([...found, id]);
  },
  reset() {
    commit(EMPTY);
  },
  subscribe(fn: () => void) {
    subscribers.add(fn);
    return () => {
      subscribers.delete(fn);
    };
  },
};

export function useIndexed() {
  return useSyncExternalStore(indexStore.subscribe, indexStore.get, () => EMPTY);
}

/* ───────────────────────── Shared helpers ───────────────────────── */

/** Mouse or trackpad (not touch), and motion allowed. Both false on the server. */
export function usePlayEnv() {
  const [env, setEnv] = useState({ finePointer: false, reduce: false });
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnv({ finePointer: fine.matches, reduce: motion.matches });
    update();
    fine.addEventListener("change", update);
    motion.addEventListener("change", update);
    return () => {
      fine.removeEventListener("change", update);
      motion.removeEventListener("change", update);
    };
  }, []);
  return env;
}

/** Closes a popover on Escape or on a press outside `ref`. */
export function useDismiss(open: boolean, ref: React.RefObject<HTMLElement | null>, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) close();
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open, ref, close]);
}
