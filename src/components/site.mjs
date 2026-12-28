import { escape as e } from "../../scripts/lib/content.mjs";
import { external, plot } from "./ui.mjs";

export { home } from "./homepage.mjs";
export { work } from "./work.mjs";
export { about } from "./about.mjs";

// An A with its crossbar still to come. Turned over it is a V, the other initial.
const mark = '<svg class="mark" viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path class="mark-block" d="M9.5 17h5v5h-5z"/><path class="mark-legs" fill="currentColor" d="M9.4 2h5.2L23 22h-5.3L12 7.8 6.3 22H1z"/></svg>';
const navigation = [["Home", "/"], ["Work", "/work"], ["About", "/about"]];
const links = (path) => navigation.map(([label, href]) => `<a href="${href}"${path === href ? ' aria-current="page"' : ""}>${label}</a>`).join("");

export function header(path, profile) {
  return `<a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header">
      <a class="nav-mark" href="/" aria-label="${e(profile.name)} home">${mark}</a>
      <nav class="site-nav" id="site-menu" aria-label="Main navigation">${links(path)}</nav>
      ${external(`mailto:${profile.email}`, "Get in touch", "button header-contact")}
      <button class="menu-toggle button button-quiet" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="site-menu"><span></span><span></span></button>
    </header>`;
}

export function footer(profile) {
  return `<footer class="site-footer">${plot("horizon")}<div class="ruled">
    <nav aria-label="Footer"><div><h2>Work</h2><a href="/work#enterprise">Enterprise</a><a href="/work#products">Products</a><a href="/work#experiments">Experiments</a></div>
    <div><h2>About</h2><a href="/about#story">Story</a><a href="/about#workshop">Workshop</a><a href="/about#resume">Résumé</a></div>
    <div><h2>Elsewhere</h2>${external(profile.linkedin, "LinkedIn", "")}${external(profile.github, "GitHub", "")}${external(`mailto:${profile.email}`, "Email", "")}</div></nav>
    <p class="footer-line ruled"><span>${e(profile.name)}. ${e(profile.location)}.</span><button type="button" data-motion-toggle aria-pressed="false">Pause motion</button><button type="button" data-theme-toggle>Dark theme</button></p>
  </div></footer>`;
}
