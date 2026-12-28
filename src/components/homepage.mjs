import { hackathonEntry } from "./hackathons.mjs";
import { escape as e } from "../../scripts/lib/content.mjs";
import { articles, cases, fields, hackathon, hero as heroCopy, prototype } from "../../content/personal-folio.mjs";
import { narrative } from "../../content/editorial.mjs";
import { deployedProjects } from "../../content/deployments.mjs";
import { productArt } from "./art.mjs";
import { icon, projectIcons } from "./icons.mjs";
import { metricList } from "./impact.mjs";
import { companyLogo, photoImage } from "./photography.mjs";
import { contact, external, galleryControls, heading, plot } from "./ui.mjs";

export function brandMarquee(content) {
  const items = content.experience.map(({ id, company, duration }) => {
    const logo = companyLogo(content.assets, id);
    const years = [...new Set(duration.match(/\d{4}|Present/g))].join(" – ");
    return `<li data-reveal>${logo ? `${logo}<span class="sr-only">${e(company)}</span>` : `<strong>${e(company)}</strong>`}<span class="employer-years">${e(years)}</span></li>`;
  }).join("");
  return `<ul class="employers" aria-label="Employers">${items}</ul>`;
}

export function caseMetrics(metrics, ...ids) {
  return metricList(metrics.filter(({ project }) => ids.includes(project)));
}

/** Drafts appear only in review builds. The section is omitted until something is readable. */
export function readableArticles(items, preview) {
  return items.filter(({ status }) => preview || status === "approved");
}

function hero({ profile }) {
  return `<section class="hero" id="home" aria-labelledby="hero-title">
    <canvas class="pieces" data-pieces aria-hidden="true"></canvas>
    <img class="pieces" src="/images/pieces.webp" width="1600" height="900" alt="" loading="lazy" hidden data-pieces-still>
    <noscript><img class="pieces" src="/images/pieces.webp" width="1600" height="900" alt=""></noscript>
    <div class="ruled hero-title"><p class="eyebrow eyebrow-lead">${e(profile.name)}</p><h1 id="hero-title">${heroCopy.headline.map((line) => `<span>${e(line)}</span>`).join(" ")}</h1></div>
    <div class="hero-foot">
      <div><p class="cut"><span>${e(heroCopy.line)}</span></p>
      <div class="actions"><a class="button" href="#work">See the work</a><a class="button button-quiet" href="/about#resume">Résumé</a></div></div>
      <a class="notice" href="/work#enterprise"><b>Now</b><span>${e(profile.role)}</span><span>DP World</span></a>
    </div>
    <ul class="fields" aria-label="Fields I have built in">${fields.map(({ label, name, href }) => `<li><a data-field href="${href}"><strong>${e(label)}</strong><span>${e(name)}</span></a></li>`).join("")}</ul>
  </section>`;
}

function caseCell(item, index) {
  return `<li class="cell case-cell${index ? "" : " inverse"}" data-plot-area data-reveal>${plot(item.plot)}
    <p class="meta"><span>${e(item.field)}</span><span>${e(item.place)}</span></p><h3>${e(item.title)}</h3>${item.line ? `<p>${e(item.line)}</p>` : ""}
    <a class="button button-quiet" href="/work#${e(item.id)}" aria-label="Read the case: ${e(item.title)}">Read the case</a></li>`;
}

function enterprise(content) {
  return `<section class="band" id="work" aria-labelledby="work-title"><span class="anchor" id="impact"></span>
    ${heading("Different fields. Same instinct.", { name: "At work", mark: "briefcase", id: "work-title", action: '<a class="button button-line" href="/work#enterprise">All case studies</a>' })}
    <ul class="cells cases">${cases.map(caseCell).join("")}</ul>
    ${caseMetrics(content.metrics, "intelligent-invoice-processing", "dynamic-shipment-workflows")}
  </section>`;
}

function benchItem({ id, name, category, tagline, live, website, note }) {
  return `<article class="bench-item">
    <h3><button type="button" aria-expanded="true" aria-controls="bench-${e(id)}">${icon(projectIcons[id])}<span>${e(name)}</span><span>${e(category)}</span></button></h3>
    <div class="bench-panel inverse" id="bench-${e(id)}"><div class="stand">${productArt[id]()}</div>
      <div class="bench-copy"><p>${e(tagline)}</p>${note ? `<p class="fine">${e(note)}</p>` : ""}<div class="actions">${external(website || live, "Open", "button", name)}<a class="button button-line" href="/work#${e(id)}" aria-label="How I built it: ${e(name)}">How I built it</a></div></div></div>
  </article>`;
}

function bench(products) {
  return `<section class="band" id="products" aria-labelledby="products-title"><span class="anchor" id="playground"></span>
    ${heading("Built because I was curious.", { name: "On the bench", mark: "wrench", id: "products-title", action: `<a class="button button-line" href="/work#deployed">See all ${deployedProjects.length} live projects</a>` })}
    <div class="bench" data-bench>${[...products, prototype].map(benchItem).join("")}</div>
  </section>`;
}

function hackathons(content) {
  const order = [...content.hackathons].sort((a, b) => Number(b.id === "paytm-hackathon") - Number(a.id === "paytm-hackathon"));
  return `<section class="band" id="hackathons" aria-labelledby="hackathons-title">
    ${heading(hackathon.title, { name: "Against the clock", mark: "flag", id: "hackathons-title" })}
    <div class="cell figures" data-plot-area data-reveal>${plot("dial")}<div><h3>${e(hackathon.name)}</h3><p>${e(hackathon.line)}</p></div>
      <dl>${hackathon.figures.map(([value, label]) => `<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`).join("")}</dl></div>
    <div class="gallery" id="hackathon-gallery" data-gallery role="region" aria-label="Hackathon projects" tabindex="0">${order.map((project) => hackathonEntry(project)).join("")}</div>
    ${galleryControls("hackathon-gallery", "hackathon project")}
  </section>`;
}

function portrait(content) {
  const photo = content.assets.get("professional-portrait");
  return `<section class="band" id="about" aria-labelledby="about-title">
    <div class="about-cells" data-reveal>${photo ? `<div class="portrait">${photoImage(photo, { sizes: "(max-width: 833px) 100vw, 50vw" })}</div>` : ""}
    <div class="portrait-copy inverse"><h2 id="about-title">${narrative.identity.map((line) => `<span>${e(line)}</span>`).join(" ")}</h2><div class="actions"><a class="button" href="/about">Meet Abhishek</a></div></div></div>
  </section>`;
}

function career(content) {
  return `<section class="band" id="journey" aria-labelledby="journey-title">
    ${heading("Five teams. One habit of asking why.", { name: "The journey", mark: "compass", id: "journey-title" })}
    ${brandMarquee(content)}
    <div class="split ruled recognition" id="achievements" data-reveal><h3>Recognition along the way.</h3>
    <ol class="honours">${content.recognition.map(({ year, title, issuer, line, sample }) => `<li data-reveal>${year ? `<time datetime="${year}">${year}</time>` : ""}<strong>${e(title)}</strong><span>${e(issuer)}${sample ? " · Placeholder" : ""}</span>${line ? `<small>${e(line)}</small>` : ""}</li>`).join("")}</ol></div>
  </section>`;
}

function writing(items, preview) {
  if (!items.length) return "";
  return `<section class="band writing" id="writing" aria-labelledby="writing-title">
    ${heading("Notes from the work.", { name: "Writing", mark: "book", id: "writing-title" })}
    <div class="article-list">${items.map(({ id, title, paragraphs, status }) => `<article class="article-card" data-reveal>
      <h3><a href="#${id}" data-article="${id}" aria-haspopup="dialog">${e(title)}</a></h3>
      <details class="article-text" id="${id}"><summary>Read ${e(title)}</summary><div>${preview && status === "draft" ? '<p class="fine">Draft · Owner review</p>' : ""}${paragraphs.map((p) => `<p>${e(p)}</p>`).join("")}</div></details>
    </article>`).join("")}</div>
    <dialog class="reading-dialog" aria-labelledby="reading-title"><form method="dialog"><button class="button" value="close">Close</button></form><h2 id="reading-title"></h2><div class="reading-body"></div></dialog>
  </section>`;
}

export function home(content, products) {
  return `${hero(content)}${enterprise(content)}${bench(products)}${hackathons(content)}${portrait(content)}${career(content)}${writing(readableArticles(articles, content.preview), content.preview)}${contact(content.profile)}`;
}
