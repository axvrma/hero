import { icon } from "./icons.mjs";
import { escape as e, safeUrl } from "../../scripts/lib/content.mjs";

export function external(value, label, className = "link", context = "") {
  const href = safeUrl(value, ["https:", "mailto:"]);
  if (!href) return "";
  const accessible = context ? ` aria-label="${e(label)}: ${e(context)}"` : "";
  return `<a class="${className}" href="${e(href)}"${accessible}>${e(label)}</a>`;
}

/** A tile's title stack: a small product name, a headline and at most one line. */
export function heading(title, { name = "", line = "", id = "", level = 2 } = {}) {
  return `<header class="title" data-reveal>
    ${name ? `<p class="title-name">${e(name)}</p>` : ""}<h${level}${id ? ` id="${id}"` : ""}>${e(title)}</h${level}>
    ${line ? `<p class="title-line">${e(line)}</p>` : ""}
  </header>`;
}

export function checkList(items) {
  return `<ul class="check-list">${items.map((item) => `<li>${e(item)}</li>`).join("")}</ul>`;
}

export function projectImage({ src, alt, width, height, srcset = "", sizes = "" }) {
  return `<img src="${e(src)}"${srcset ? ` srcset="${e(srcset)}" sizes="${e(sizes)}"` : ""} alt="${e(alt)}" width="${width}" height="${height}" loading="lazy" decoding="async">`;
}

export const outline = (fields) => `<dl class="outline">${fields.filter(([, body]) => body).map(([label, body]) => `<div><dt>${e(label)}</dt><dd>${e(body)}</dd></div>`).join("")}</dl>`;

/** A summary row with the circular plus that opens the full story. */
export function disclosure(id, summary, body, className = "") {
  return `<details class="disclosure ${className}"${id ? ` id="${e(id)}"` : ""}><summary>${summary}<span class="plus" aria-hidden="true"></span></summary><div class="disclosure-body">${body}</div></details>`;
}

export function contact(profile) {
  return `<section class="tile tile-light contact" id="contact" aria-labelledby="contact-title">
    <header class="title" data-reveal><h2 id="contact-title">Let’s build something.</h2><p class="title-line">Open to meaningful opportunities.</p></header>
    <div class="actions" data-reveal>${external(`mailto:${profile.email}`, "Say hello", "pill")}${external(profile.linkedin, "LinkedIn", "pill pill-ghost")}</div>
  </section>`;
}

const cardIcons = { Problem: "target", Question: "help", "My part": "user", Approach: "workflow", Idea: "bulb", Decision: "compass", Constraint: "layers", "Trade-off": "balance", "Turning point": "flag", Result: "check", Proof: "check", Lesson: "book", Limits: "shield" };

/** A story told one idea per card. */
export function storyCards(id, name, cards) {
  return `<div class="story-cards"><div class="gallery" id="cards-${e(id)}" data-gallery role="region" aria-label="${e(name)} in ${cards.length} cards" tabindex="0">${cards.map(([kind, title, body]) => `<article class="card story-card" data-reveal>${icon(cardIcons[kind])}<p class="case-label">${e(kind)}</p><h4>${e(title)}</h4><p>${e(body)}</p></article>`).join("")}</div>${galleryControls(`cards-${id}`, `card about ${name}`)}</div>`;
}

export function galleryControls(id, label) {
  return `<div class="gallery-controls" data-gallery-controls="${id}"><button type="button" data-step="-1" aria-label="Previous ${e(label)}">${icon("back")}</button><button type="button" data-step="1" aria-label="Next ${e(label)}">${icon("next")}</button></div>`;
}
