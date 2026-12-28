import { escape as e } from "../../scripts/lib/content.mjs";
import { icon } from "./icons.mjs";
import { external } from "./ui.mjs";

export { home } from "./homepage.mjs";
export { work } from "./work.mjs";
export { about } from "./about.mjs";
export { pageIntro } from "./ui.mjs";

const navigation = [["Home", "/"], ["Work", "/work"], ["About", "/about"]];
const sectionLinks = {
  "/": [["Work", "work"], ["Hackathons", "hackathons"], ["About", "about"], ["FAQ", "faq"]],
  "/work": [["Live projects", "deployed"], ["Enterprise", "enterprise"], ["Products", "products"], ["Experiments", "experiments"], ["Archive", "archive"]],
  "/about": [["The story", "story"], ["How I work", "approach"], ["Outside work", "workshop"], ["Résumé", "resume"]],
};

function sectionRail(path) {
  const sections = sectionLinks[path];
  if (!sections) return "";
  return `<nav class="section-rail" aria-label="Page sections">${sections.map(([label, id]) => `<a href="#${id}" aria-label="${e(label)}" data-section-link="${id}"><span class="section-rail-label" aria-hidden="true">${e(label)}</span><span class="section-rail-mark" aria-hidden="true"></span></a>`).join("")}</nav>`;
}
const mark = '<span class="nav-mark" aria-hidden="true">av<span>.</span></span>';

function links(path) {
  return navigation.map(([label, href]) => `<a href="${href}"${path === href ? ' aria-current="page"' : ""}>${icon({ Home: "home", Work: "briefcase", About: "user", FAQ: "help" }[label])}<span>${label}</span></a>`).join("");
}

export function header(path, profile) {
  return `<a class="skip-link" href="#main">Skip to content</a>
    <header class="site-header">
      <a class="site-brand" href="/" aria-label="av. — ${e(profile.name)} home">${mark}<span>${e(profile.name)}</span></a>
      <nav class="desktop-nav" aria-label="Main navigation" data-compare="nav">${links(path)}</nav>
      <div class="mobile-nav" data-compare="nav">
        <a class="nav-home" href="/" aria-label="av. — ${e(profile.name)} home">${mark}</a>
        <button class="menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-menu"><span></span><span></span></button>
        <nav id="mobile-menu" aria-label="Main navigation" hidden>${links(path)}</nav>
      </div>
      <div class="header-actions">
        <button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch to light theme">
          <svg class="theme-sun" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>
          <svg class="theme-moon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M20.5 14.5A9 9 0 0 1 9.5 3.5a9 9 0 1 0 11 11Z"/></svg>
        </button>
        ${external(`mailto:${profile.email}`, "Get in touch ↗", "header-contact")}
      </div>
    </header>${sectionRail(path)}`;
}

export function footer(profile) {
  return `<footer class="site-footer" data-compare="footer">
    <div class="footer-top"><a class="footer-brand" href="/#home">${e(profile.name)}<span>Software engineer. Product builder.</span></a><a class="footer-back" href="#main">Back to top ↑</a></div>
    <div class="footer-line">
      <p>Created by ${e(profile.name)} <span>·</span> <a href="https://personalfolio.framer.website">Personal Folio design credit</a></p>
      <div class="footer-links">
        ${external(profile.linkedin, "LinkedIn")}${external(profile.github, "GitHub")}${external(`mailto:${profile.email}`, "Email")}<a class="text-link" href="/about#resume">${icon("file")}<span>Résumé</span></a>
        <button type="button" data-motion-toggle aria-pressed="false">Pause motion</button>
      </div>
    </div>
  </footer>`;
}
