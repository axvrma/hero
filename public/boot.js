// Runs before paint, so the theme and entrances never flash the wrong state.
{
  const root = document.documentElement;
  root.classList.add("js");
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) root.classList.add("motion");
  let theme = null;
  try { theme = localStorage.getItem("theme"); } catch { /* Storage can be blocked. */ }
  root.dataset.theme = theme === "dark" || theme === "light" ? theme : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
