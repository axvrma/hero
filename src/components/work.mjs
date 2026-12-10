import { hackathonEntry } from "./hackathons.mjs";
import { icon, projectIcons } from "./icons.mjs";
import { playground } from "./playground.mjs";
import { deployedProjects } from "../../content/deployments.mjs";
import { motivations } from "../../content/editorial.mjs";
import { featured } from "../../content/personal-folio.mjs";
import { cleanLegacy, escape as e } from "../../scripts/lib/content.mjs";
import { caseArt } from "./art.mjs";
import { demo } from "./demos.mjs";
import { caseMetrics } from "./homepage.mjs";
import { photography } from "./photography.mjs";
import { checkList, detailLabel, external, heading, pageContact, projectImage } from "./ui.mjs";

const extras = [["context", "Context"], ["team", "Team"], ["constraints", "Constraints"], ["approach", "Approach"], ["decisions", "Decisions"], ["tradeoffs", "Trade-offs"], ["lesson", "What I learned"]];
const featuredById = new Map(featured.map((item) => [item.id, item]));
const outline = (fields) => `<dl class="case-outline">${fields.map(([label, body]) => `<div><dt>${detailLabel(label)}</dt><dd>${e(body)}</dd></div>`).join("")}</dl>`;

export function enterpriseEntry(item, content, index = 0) {
  const related = featuredById.get(item.id)?.related ?? [];
  return `<article class="secondary-card enterprise-entry" data-reveal id="${e(item.id)}" tabindex="-1">
    <header class="case-entry-header"><span class="icon-badge">${icon({ "DP World": "workflow", "Airtel Africa": "globe", Nurtr: "layers" }[item.organization] || "bulb")}</span><span class="entry-number" aria-hidden="true">${String(index + 1).padStart(2, "0")}</span><p class="case-label">${e(item.organization)}</p><h3>${e(item.title)}</h3><p class="entry-summary">${e(item.summary)}</p></header>
    <div class="case-entry-content">${outline([["Problem", item.problem], ["My contribution", item.role], ["Team outcome", item.outcome]])}
    ${caseMetrics(content.metrics, item.id, ...related)}
    <details class="disclosure" id="details-${e(item.id)}"><summary>Engineering details</summary>
      ${outline(extras.map(([key, label]) => [label, item[key]]))}
      ${related.length ? `<div class="actions">${related.map((id) => `<a href="#${id}">${e(content.enterprise.find((entry) => entry.id === id).title)}</a>`).join("")}</div>` : ""}
    </details>
    ${item.example ? demo(item.example) : ""}</div>
  </article>`;
}

const previews = {
  atlas: { src: "/images/atlas-workspace-720.webp", width: 720, height: 396, alt: "Atlas visual workflow editor" },
  vibes: { src: "/images/vibes-ocean.webp", width: 560, height: 1000, alt: "Ocean scene in the Vibes media player" },
  envision: { src: "/images/envision-720.webp", width: 720, height: 405, alt: "Envision spatial computing studio" },
  servio: { src: "/images/servio-720.webp", width: 720, height: 405, alt: "Servio’s local development workspace" },
  auditbench: { src: "/images/auditbench-workspace.webp", width: 1440, height: 810, alt: "Auditbench Lighthouse performance reports" },
};

function productEntry(item) {
  const { id, name, category, description, live, liveLabel, source, sections, architecture, features, stack, limitations, evidence } = item;
  const aliases = item.legacy.filter((alias) => alias !== id).map((alias) => `<span id="${e(alias)}"></span>`).join("");
  return `<article class="secondary-card product-entry product-${e(id)}" data-reveal id="${e(id)}" tabindex="-1">${aliases}
    ${previews[id] ? `<figure class="product-preview">${projectImage(previews[id])}</figure>` : `<div class="product-monogram" aria-hidden="true"><span>${icon(projectIcons[id])}</span><p>${e(category)}</p></div>`}
    <div class="product-copy"><p class="case-label">${e(category)}</p><h3>${icon(projectIcons[id])}${e(name)}</h3><p>${e(description)}</p><ul class="product-stack" aria-label="${e(name)} technologies">${stack.map((technology) => `<li>${e(technology)}</li>`).join("")}</ul></div>
    <div class="actions">${external(live, liveLabel || "Live demo", "button button-outline", name)}${external(source, "Source code", "text-link", name)}${item.website ? external(item.website, "Product website", "text-link", name) : ""}</div>
    <details class="disclosure" id="details-${e(id)}"><summary>Case study and technical details</summary>
      <p>${e(motivations[id].story)}</p>
      ${sections.map(({ title, body }) => `<h4 class="detail-heading">${detailLabel(title)}</h4><p>${e(body)}</p>`).join("")}
      <h4 class="detail-heading">${detailLabel("Architecture")}</h4><p>${architecture.map(e).join(" · ")}</p><p>${stack.map(e).join(" · ")}</p>
      <h4 class="detail-heading">${detailLabel("Capabilities")}</h4>${checkList(features)}
      <h4 class="detail-heading">${detailLabel("Scope and evidence")}</h4><p>${e(limitations)}</p>
      <div class="actions">${evidence.map((url, i) => external(url, "Repository evidence", "text-link", `${name} ${i + 1}`)).join("")}</div>
    </details>
  </article>`;
}


function archiveEntry({ id, name, description, source, live, body }, hackathonIds) {
  const anchor = hackathonIds.has(id) ? `archive-${id}` : id;
  return `<article class="archive-entry" id="${e(anchor)}" tabindex="-1">
    <details class="disclosure"><summary>${e(name)}</summary>
      <p>${e(description)}</p>
      <div class="archive-prose">${cleanLegacy(body || "", { nested: true })}</div>
      <div class="actions">${external(source, "Source code", "text-link", name)}${external(live, "Live demo", "text-link", name)}</div>
    </details>
  </article>`;
}

export function work(content, products, secondary) {
  const prototype = featuredById.get("boxbay-ai");
  const hackathonIds = new Set(content.hackathons.map(({ id }) => id));
  return `<div class="secondary-page work-page">
    <header class="work-hero">
      <div class="work-hero-copy"><p class="eyebrow">The work / Abhishek Verma</p><h1>Built for complexity.<br><span>Made for people.</span></h1><p>Enterprise systems, independent products and the experiments in between. A closer look at what I’ve built, how I think, and the decisions behind the work.</p><a class="text-link work-hero-link" href="#enterprise">Explore the work ${icon("down")}</a></div>
      <a class="work-spotlight" href="#atlas"><div class="spotlight-meta"><span>Independent spotlight</span>${icon("arrow")}</div><img src="/images/atlas-workspace-720.webp" alt="Atlas visual workflow editor" width="720" height="396" loading="eager" fetchpriority="high"><div class="spotlight-caption"><strong>Atlas</strong><span>A visual workflow studio</span></div></a>
    </header>
    <nav class="secondary-nav work-index" aria-label="Work sections">
      <a href="#deployed">${icon("globe")} Live projects <small>${deployedProjects.length} websites</small></a><a href="#enterprise">${icon("workflow")} Enterprise <small>${content.enterprise.length} studies</small></a><a href="#products">${icon("code")} Independent products <small>${products.length} case studies</small></a><a href="#experiments">${icon("bulb")} Experiments <small>Prototypes &amp; hackathons</small></a>
    </nav>
    ${playground()}
    <section id="enterprise" class="secondary-section" aria-labelledby="enterprise-title">
      ${heading("02 / Enterprise", "Systems with real-world responsibilities.", "Workflow orchestration, scalable interfaces and the engineering decisions that connect them.", "enterprise-title")}
      ${content.enterprise.map((item, index) => enterpriseEntry(item, content, index)).join("")}
    </section>
    <section id="products" class="secondary-section" aria-labelledby="products-title">
      ${heading("03 / Independent", "Built out of curiosity.", "Products that started with a question, a frustration, or something I wanted to understand.", "products-title")}
      ${products.map(productEntry).join("")}
    </section>
    <section id="experiments" class="secondary-section" aria-labelledby="experiments-title">
      ${heading("04 / Experiments", "Small bets. Fast learning.", "Personal simulations and prototypes built with the clock running.", "experiments-title")}
      <article class="secondary-card prototype-entry" data-reveal id="${prototype.id}" tabindex="-1">
        <div><p class="case-label">${e(prototype.category)}</p><h3>${e(prototype.organization)}</h3><p class="case-deck">${e(prototype.title)}</p><p>${e(prototype.summary)}</p><div class="actions">${external(prototype.live, "Explore simulation", "button button-primary", "BoxBay AI")}</div></div>
        <div class="secondary-media">${caseArt(prototype.art, content)}<p class="media-note">Personal simulation · Hypothetical container moves</p></div>
        ${outline([["My contribution", prototype.contribution], ["What the simulation measures", prototype.outcome]])}
      </article>
      <section id="hackathons" class="secondary-subsection" tabindex="-1" aria-labelledby="hackathons-title"><h3 id="hackathons-title">Built under pressure.</h3>
        <p class="section-note">First place at Major League Hacking in 2020 for a real-time certificate generator.</p>
        <div class="hackathon-grid">${content.hackathons.map((item) => hackathonEntry(item, secondary.some(({ id }) => id === item.id))).join("")}</div>
        ${photography(content.assets, "paytm-hackathon-photo", { expandable: true })}
      </section>
      <section id="archive" class="secondary-subsection archive-section" aria-labelledby="archive-title"><div><p class="eyebrow">The archive</p><h3 id="archive-title">Earlier explorations.</h3><p>Original project notes, experiments and the ideas that led to the next thing.</p></div><div class="archive-grid">${secondary.map((item) => archiveEntry(item, hackathonIds)).join("")}</div></section>
    </section>
    ${pageContact(content.profile)}
  </div>`;
}
