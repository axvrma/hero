import { deployedProjects } from "../../content/deployments.mjs";
import { escape as e, safeUrl } from "../../scripts/lib/content.mjs";
import { icon, projectIcons } from "./icons.mjs";
import { heading } from "./ui.mjs";

export function playground({ compact = false } = {}) {
  const projects = compact ? deployedProjects.filter(({ playground }) => playground) : deployedProjects;
  const id = compact ? "playground" : "deployed";
  return `<section class="${compact ? "section playground-section" : "secondary-section deployment-section"}" id="${id}" aria-labelledby="${id}-title">
    ${heading(compact ? "The playground" : "01 / Live projects", compact ? "Curiosity you can click." : "Built to be opened.", "A little curiosity, a working prototype, and a browser. Explore the projects for yourself.", `${id}-title`)}
    <div class="deployment-grid">${projects.map(({ id, name, url, summary, kind }) => `<a class="deployment-tile" href="${e(safeUrl(url))}" data-reveal>
      <span class="project-symbol icon-badge">${icon(projectIcons[id] || "code")}</span><span class="deployment-arrow">${icon("arrow")}</span>
      <span class="deployment-kind">${e(kind)}</span><h3>${e(name)}</h3><p>${e(summary)}</p><span class="deployment-domain">${e(new URL(url).hostname)}</span>
    </a>`).join("")}</div>
    ${compact ? `<a class="playground-more text-link" href="/work#deployed">Explore all ${deployedProjects.length} live projects ${icon("forward")}</a>` : ""}
  </section>`;
}
