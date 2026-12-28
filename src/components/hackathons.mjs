import { escape as e } from "../../scripts/lib/content.mjs";
import { icon, projectIcons } from "./icons.mjs";
import { external, projectImage } from "./ui.mjs";

export function hackathonEntry(project, archived = false, level = 4) {
  const tag = level === 3 ? "h3" : "h4";
  const { id, name, description, result, event, story, live, source, preview } = project;
  return `<article class="secondary-card hackathon-entry" data-reveal id="${e(id)}" tabindex="-1">
    <figure class="secondary-media">${projectImage(preview)}<figcaption>${e(preview.caption)}</figcaption></figure>
    <div class="hackathon-copy"><p class="case-label">${[event, result].filter(Boolean).map(e).join(" · ")}</p><${tag} class="hackathon-name">${icon(projectIcons[id])}${e(name)}</${tag}>
    <p>${e(description)}</p><p>${e(story)}</p>
    <div class="actions">${external(live, "Live demo", "button button-outline", name)}${external(source, "Source code", "text-link", name)}${archived ? `<a href="#archive-${e(id)}">Original project notes</a>` : ""}</div></div>
  </article>`;
}

