import { icon } from "./icons.mjs";
import { escape as e, safeUrl } from "../../scripts/lib/content.mjs";

export function external(value, label, className = "text-link", context = "") {
  const href = safeUrl(value, ["https:", "mailto:"]);
  if (!href) return "";
  const text = label.replace(/\s*[↗→]$/u, "");
  const name = href.startsWith("mailto:") ? "mail" : /github\.com/.test(href) ? "github" : /linkedin\.com/.test(href) ? "linkedin" : /résumé/i.test(text) ? "file" : "arrow";
  const accessible = context ? ` aria-label="${e(text)}: ${e(context)}"` : "";
  return `<a class="${className}" href="${e(href)}"${accessible}>${icon(name)}<span>${e(text)}</span></a>`;
}

export function heading(label, title, description = "", id = "") {
  const symbols = { "home-hackathons-title": "flag", "featured-title": "briefcase", "services-title": "layers", "recognition-title": "flag", "about-title": "user", "writing-title": "book", "faq-title": "help", "enterprise-title": "workflow", "products-title": "code", "experiments-title": "bulb", "story-title": "compass", "approach-title": "target", "workshop-title": "wrench", "resume-title": "file", "playground-title": "rocket", "deployed-title": "globe" };
  return `<header class="section-heading" data-reveal>
    <p class="eyebrow">${icon(symbols[id] || "sparkles")}${e(label)}</p><h2${id ? ` id="${id}"` : ""}>${e(title)}</h2>
    ${description ? `<p class="section-note">${e(description)}</p>` : ""}
  </header>`;
}

export function pageIntro(label, title, description) {
  return `<header class="page-intro">
    <p class="eyebrow">${e(label)}</p><h1>${e(title)}</h1>
    ${description ? `<p>${e(description)}</p>` : ""}
  </header>`;
}

export function checkList(items) {
  return `<ul class="check-list">${items.map((item) => `<li>${icon("check")}${e(item)}</li>`).join("")}</ul>`;
}

export function projectImage({ src, alt, width, height }) {
  return `<img src="${e(src)}" alt="${e(alt)}" width="${width}" height="${height}" loading="lazy" decoding="async">`;
}

export function pageContact(profile) {
  return `<section class="page-contact" aria-labelledby="page-contact-title">
    <div><p class="eyebrow">What comes next</p><h2 id="page-contact-title">Let’s build something useful.</h2><p>Open to meaningful engineering and product-building opportunities.</p></div>
    <div class="actions">${external(`mailto:${profile.email}`, "Get in touch ↗", "button button-primary")}${external(profile.linkedin, "Connect on LinkedIn", "text-link")}</div>
  </section>`;
}

export function detailLabel(label) {
  const symbols = {
    "problem": "target", "the problem": "target",
    "my contribution": "code", "team outcome": "chart", "outcome": "chart",
    "context": "compass", "team": "users", "constraints": "shield",
    "approach": "workflow", "decisions": "branch", "engineering decisions": "branch",
    "trade-offs": "balance", "challenges & trade-offs": "balance", "validation & trade-offs": "balance",
    "what i learned": "bulb", "the solution": "bulb", "product experience": "monitor",
    "architecture": "layers", "capabilities": "rocket", "scope and evidence": "shield",
    "performance evidence": "chart", "simulation scope": "box", "what the simulation measures": "chart",
  };
  return `${icon(symbols[label.toLowerCase()] || "file", "detail-icon")}<span>${e(label)}</span>`;
}
