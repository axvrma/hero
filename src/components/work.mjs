import { hackathonEntry } from "./hackathons.mjs";
import { icon, projectIcons } from "./icons.mjs";
import { deployedProjects } from "../../content/deployments.mjs";
import { motivations } from "../../content/editorial.mjs";
import { prototype, relatedCases } from "../../content/personal-folio.mjs";
import { cleanLegacy, escape as e, safeUrl } from "../../scripts/lib/content.mjs";
import { branches, components, phone, shots } from "./art.mjs";
import { demo } from "./demos.mjs";
import { caseMetrics } from "./homepage.mjs";
import { photography } from "./photography.mjs";
import { checkList, contact, disclosure, external, heading, outline, projectImage } from "./ui.mjs";

const extras = [["context", "Context"], ["team", "Team"], ["constraints", "Constraints"], ["approach", "Approach"], ["decisions", "Decisions"], ["tradeoffs", "Trade-offs"], ["lesson", "What I learned"]];

export function enterpriseEntry(item, content) {
  const related = relatedCases[item.id] ?? [];
  const title = `<span class="case-heading"><span class="case-label">${e(item.organization)}</span><h3>${e(item.title)}</h3><span class="case-summary">${e(item.summary)}</span></span>`;
  return `<article class="enterprise-entry" data-reveal id="${e(item.id)}" tabindex="-1">
    ${disclosure(`details-${item.id}`, title, `
      ${caseMetrics(content.metrics, item.id, ...related)}
      ${outline([["Problem", item.problem], ["My contribution", item.role], ["Team outcome", item.outcome], ...extras.map(([key, label]) => [label, item[key]])])}
      ${related.length ? `<div class="actions">${related.map((id) => `<a class="link" href="#${id}">${e(content.enterprise.find((entry) => entry.id === id).title)}</a>`).join("")}</div>` : ""}
      ${item.example ? demo(item.example) : ""}`)}
  </article>`;
}

const art = {
  atlas: () => projectImage(shots.atlas), vibes: phone, envision: () => projectImage(shots.envision), servio: () => projectImage(shots.servio),
  auditbench: () => projectImage(shots.auditbench), prism: branches, luminescent: components,
};

function productEntry(item) {
  const { id, name, tagline, category, description, live, liveLabel, source, sections, architecture, features, stack, limitations, evidence } = item;
  const aliases = item.legacy.filter((alias) => alias !== id).map((alias) => `<span class="anchor" id="${e(alias)}"></span>`).join("");
  return `<article class="bento-tile product-entry bento-${e(id)}" data-scene="view" id="${e(id)}" tabindex="-1">${aliases}
    <header class="title" data-reveal><h3 class="title-name">${e(name)}</h3><p class="product-tagline">${e(tagline)}</p></header>
    <div class="actions" data-reveal>${external(live, liveLabel || "Open", "pill pill-small", name)}${item.website ? external(item.website, "Product website", "link", name) : ""}${external(source, "Source code", "link", name)}</div>
    <div class="bento-art">${art[id]()}</div>
    ${disclosure(`details-${id}`, `<span>The story<span class="sr-only"> of ${e(name)}</span></span>`, `
      <p>${e(description)}</p><p>${e(motivations[id].story)}</p>
      ${outline([...sections.map(({ title, body }) => [title, body]), ["Architecture", architecture.join(" · ")], ["Built with", stack.join(" · ")], ["Scope and evidence", limitations]])}
      ${checkList(features)}
      <p class="case-label">${e(category)}</p>
      <div class="actions">${evidence.map((url, i) => external(url, "Repository evidence", "link", `${name} ${i + 1}`)).join("")}</div>`)}
  </article>`;
}

function archiveEntry({ id, name, description, source, live, body }, hackathonIds) {
  return `<article class="archive-entry" id="${e(hackathonIds.has(id) ? `archive-${id}` : id)}" tabindex="-1">
    ${disclosure("", `<span>${e(name)}</span>`, `
      <p>${e(description)}</p>
      <div class="archive-prose">${cleanLegacy(body || "", { nested: true })}</div>
      <div class="actions">${external(source, "Source code", "link", name)}${external(live, "Live demo", "link", name)}</div>`)}
  </article>`;
}

const counts = ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
const count = (value) => counts[value] ?? String(value);

export function work(content, products, secondary) {
  const hackathonIds = new Set(content.hackathons.map(({ id }) => id));
  return `<div class="work-page">
    <header class="tile tile-parchment page-hero"><h1><span>${count(content.enterprise.length)} systems.</span> <span>${count(products.length)} products.</span> <span>${count(deployedProjects.length)} live sites.</span></h1></header>
    <nav class="chapter-nav tile-parchment" id="deployed" aria-label="Live projects" tabindex="-1"><ul>${deployedProjects.map(({ id, name, url }) => `<li><a href="${e(safeUrl(url))}">${icon(projectIcons[id] || "code")}<span>${e(name)}</span></a></li>`).join("")}</ul></nav>
    <nav class="sub-nav" aria-label="Page sections"><p>Work</p><div><a href="#enterprise">Enterprise</a><a href="#products">Products</a><a href="#experiments">Experiments</a><a href="#archive">Archive</a></div></nav>
    <section id="enterprise" class="tile tile-black" tabindex="-1" aria-labelledby="enterprise-title">
      ${heading("Built for work that can’t wait.", { name: "Enterprise", id: "enterprise-title" })}
      <div class="enterprise-list">${content.enterprise.map((item) => enterpriseEntry(item, content)).join("")}</div>
    </section>
    <section id="products" class="tile tile-light" tabindex="-1" aria-labelledby="products-title">
      ${heading("Built because I was curious.", { name: "Products", id: "products-title" })}
      <div class="bento bento-products">${products.map(productEntry).join("")}</div>
    </section>
    <section id="experiments" class="tile tile-parchment" tabindex="-1" aria-labelledby="experiments-title">
      ${heading("Small bets. Fast lessons.", { name: "Experiments", id: "experiments-title" })}
      <article class="boxbay-entry" id="${prototype.id}" tabindex="-1" data-scene="view">
        <figure class="boxbay-shot">${projectImage(shots.boxbay)}</figure>
        <div class="card-copy"><p class="case-label">${e(prototype.category)}</p><h3>${e(prototype.name)}</h3><p>${e(prototype.summary)} ${e(prototype.note)}</p><div class="actions">${external(prototype.live, "Explore simulation", "pill pill-small", prototype.name)}</div>
        ${disclosure("", "<span>How it works</span>", outline([["My contribution", prototype.contribution], ["What the simulation measures", prototype.outcome]]))}</div>
      </article>
      <section id="hackathons" class="card-grid" tabindex="-1" aria-label="Hackathons">${content.hackathons.map((item) => hackathonEntry(item, { archived: secondary.some(({ id }) => id === item.id) })).join("")}</section>
      ${photography(content.assets, "paytm-hackathon-photo", { expandable: true })}
    </section>
    <section id="archive" class="tile tile-light archive" tabindex="-1" aria-labelledby="archive-title">
      ${heading("Earlier explorations.", { name: "Archive", id: "archive-title" })}
      <div class="archive-list">${secondary.map((item) => archiveEntry(item, hackathonIds)).join("")}</div>
    </section>
    ${contact(content.profile)}
  </div>`;
}
