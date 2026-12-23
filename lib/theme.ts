export type Theme = "dark" | "light";
const KEY = "cosmidex:theme";

export const getTheme = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

/** Matches the phone browser's own top bar to the page */
export function syncBrowserBar() {
  const color = getComputedStyle(document.documentElement).getPropertyValue("--color-void").trim();
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", color);
}

/** Applies a mode and remembers it. The head script in app/layout.tsx restores it before first paint. */
export function setTheme(theme: Theme) {
  if (theme === "light") document.documentElement.dataset.theme = "light";
  else delete document.documentElement.dataset.theme;
  syncBrowserBar();
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* private browsing: the choice lasts until the page is reloaded */
  }
}

/** Runs now and whenever the mode changes. For canvases, which can't read CSS colours on their own. */
export function watchTheme(run: (theme: Theme) => void) {
  run(getTheme());
  const mo = new MutationObserver(() => run(getTheme()));
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
}
