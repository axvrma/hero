import { icon } from "./icons.mjs";
import { escape as e, safeUrl } from "../../scripts/lib/content.mjs";

export function external(value, label, className = "link", context = "") {
  const href = safeUrl(value, ["https:", "mailto:"]);
  if (!href) return "";
  const accessible = context ? ` aria-label="${e(label)}: ${e(context)}"` : "";
  return `<a class="${className}" href="${e(href)}"${accessible}>${e(label)}</a>`;
}

export const plot = (kind, className = "") => `<canvas class="plot ${className}" data-plot="${kind}" aria-hidden="true"></canvas>`;

/** A section opening: icon and label, headline, then the ruled line everything hangs from. */
export function heading(title, { name = "", mark = "", line = "", id = "", action = "" } = {}) {
  return `<header class="title" data-reveal><div>
    ${name ? `<p class="eyebrow">${mark ? `<span class="chip">${icon(mark)}</span>` : ""}${e(name)}</p>` : ""}<h2${id ? ` id="${id}"` : ""}>${e(title)}</h2>
    ${line ? `<p class="title-line">${e(line)}</p>` : ""}</div>${action}
  </header>`;
}

export function checkList(items) {
  return `<ul class="check-list">${items.map((item) => `<li>${e(item)}</li>`).join("")}</ul>`;
}

export function projectImage({ src, alt, width, height, srcset = "", sizes = "" }) {
  return `<img src="${e(src)}"${srcset ? ` srcset="${e(srcset)}" sizes="${e(sizes)}"` : ""} alt="${e(alt)}" width="${width}" height="${height}" loading="lazy" decoding="async">`;
}

export const outline = (fields) => `<dl class="outline">${fields.filter(([, body]) => body).map(([label, body]) => `<div><dt>${e(label)}</dt><dd>${e(body)}</dd></div>`).join("")}</dl>`;

/** A summary row with a plus that opens the full story. */
export function disclosure(id, summary, body, className = "") {
  return `<details class="disclosure ${className}"${id ? ` id="${e(id)}"` : ""}><summary>${summary}<span class="plus" aria-hidden="true"></span></summary><div class="disclosure-body">${body}</div></details>`;
}

export function contact(profile) {
  return `<section class="band contact" id="contact" aria-labelledby="contact-title">
    <div class="split ruled" data-reveal>
      <div><h2 id="contact-title">Let’s build something.</h2><p>Open to meaningful opportunities.</p><div class="actions">${external(`mailto:${profile.email}`, "Say hello", "button")}</div></div>
      <ul class="rows">${[external(profile.linkedin, "LinkedIn", "row"), external(profile.github, "GitHub", "row"), '<a class="row" href="/about#resume">Résumé</a>'].map((link) => `<li>${link}</li>`).join("")}</ul>
    </div>
  </section>`;
}

const cardIcons = { Problem: "target", Question: "help", "My part": "user", Approach: "workflow", Idea: "bulb", Decision: "compass", Constraint: "layers", "Trade-off": "balance", "Turning point": "flag", Result: "check", Proof: "check", Lesson: "book", Limits: "shield" };

/** A story told one idea per card. */
export function storyCards(id, name, cards) {
  return `<div class="story-cards"><div class="gallery" id="cards-${e(id)}" data-gallery role="region" aria-label="${e(name)} in ${cards.length} cards" tabindex="0">${cards.map(([kind, title, body]) => `<article class="card story-card" data-reveal><p class="eyebrow"><span class="chip">${icon(cardIcons[kind])}</span><span class="case-label">${e(kind)}</span></p><h4>${e(title)}</h4><p>${e(body)}</p></article>`).join("")}</div>${galleryControls(`cards-${id}`, `card about ${name}`)}</div>`;
}

export function galleryControls(id, label) {
  return `<div class="gallery-controls" data-gallery-controls="${id}"><button class="button button-quiet" type="button" data-step="-1" aria-label="Previous ${e(label)}">${icon("back")}</button><button class="button button-quiet" type="button" data-step="1" aria-label="Next ${e(label)}">${icon("next")}</button></div>`;
}
