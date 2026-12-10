// Resolve appearance before styles paint. Kept external to honor the site's CSP.
(() => {
  const key = "axvrma-theme";
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  const valid = (value) => value === "light" || value === "dark";
  let preference;
  let transition;
  try { preference = localStorage.getItem(key); } catch { /* Storage may be unavailable. */ }
  if (!valid(preference)) preference = null;

  function apply() {
    const theme = preference || (system.matches ? "dark" : "light");
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "light" ? "#f6f5f0" : "#0b161d");
    for (const button of document.querySelectorAll("[data-theme-toggle]")) {
      const label = `Switch to ${theme === "light" ? "dark" : "light"} theme`;
      button.setAttribute("aria-label", label);
      button.title = label;
    }
  }
  apply();
  document.addEventListener("DOMContentLoaded", apply, { once: true });
  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element) || !event.target.closest("[data-theme-toggle]")) return;
    preference = (preference || root.dataset.theme) === "light" ? "dark" : "light";
    try { localStorage.setItem(key, preference); } catch { /* The in-page preference still works. */ }
    if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches && !root.classList.contains("motion-paused")) {
      transition?.skipTransition();
      transition = document.startViewTransition(apply);
      transition.ready.catch(() => {});
    } else apply();
  });
  system.addEventListener("change", () => { if (!preference) apply(); });
  window.addEventListener("storage", (event) => {
    if (event.key !== key && event.key !== null) return;
    preference = valid(event.newValue) ? event.newValue : null;
    apply();
  });
})();
