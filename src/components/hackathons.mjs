import { escape as e } from "../../scripts/lib/content.mjs";
import { external, projectImage } from "./ui.mjs";

export function hackathonEntry(project, { archived = false, level = 3 } = {}) {
  const { id, name, description, result, event, live, source, preview } = project;
  return `<article class="card hackathon-entry" data-reveal id="${e(id)}" tabindex="-1">
    <figure class="card-media">${projectImage(preview)}</figure>
    <div class="card-copy"><p class="case-label">${[event, result].filter(Boolean).map(e).join(" · ")}</p><h${level}>${e(name)}</h${level}>
    <p>${e(description)}</p>
    <div class="actions">${external(live, "Live demo", "pill pill-small", name)}${external(source, "Source code", "link", name)}${archived ? `<a class="link" href="#archive-${e(id)}">Notes</a>` : ""}</div></div>
  </article>`;
}
