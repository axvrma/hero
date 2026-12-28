import { hackathonEntry } from "./hackathons.mjs";
import { escape as e } from "../../scripts/lib/content.mjs";
import { articles, hackathon, hero as heroCopy, invoice, prototype, statement } from "../../content/personal-folio.mjs";
import { narrative } from "../../content/editorial.mjs";
import { deployedProjects } from "../../content/deployments.mjs";
import { branches, components, invoiceArt, laptop, phone, shots } from "./art.mjs";
import { metricList } from "./impact.mjs";
import { companyLogo, photoImage } from "./photography.mjs";
import { contact, external, galleryControls, heading, projectImage } from "./ui.mjs";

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
  return `<section class="hero" id="home" data-scene="pin" data-yard-scene>
    <div class="stage">
      <canvas class="yard" data-yard aria-hidden="true"></canvas>
      <img class="yard-still" src="/images/yard.webp" width="1600" height="900" alt="" loading="lazy" hidden data-yard-still>
      <noscript><img class="yard-still" src="/images/yard.webp" width="1600" height="900" alt=""></noscript>
      <div class="hero-copy">
        <p class="hero-name">${e(profile.name)}</p>
        <h1>${heroCopy.headline.map((line) => `<span>${e(line)}</span>`).join(" ")}</h1>
        <p class="hero-role">${e(profile.role)} at DP World</p>
        <div class="actions"><a class="pill" href="#work">See the work</a><a class="pill pill-ghost" href="/about#resume">Résumé</a></div>
      </div>
      ${heroCopy.captions.map((caption, index) => `<p class="hero-caption hero-caption-${index + 1}">${e(caption)}</p>`).join("")}
    </div>
  </section>`;
}

function scrubbed(text) {
  return text.split(" ").map((word) => `<span data-word>${e(word)}</span>`).join(" ");
}

function invoiceScene(content) {
  return `<section class="scene scene-invoice tile-black" id="work" data-scene="pin" aria-labelledby="invoice-title">
    <span class="anchor" id="impact"></span>
    <div class="stage">
      ${heading(invoice.title, { name: "DP World", line: invoice.line, id: "invoice-title" })}
      ${invoiceArt(invoice.fields)}
      ${caseMetrics(content.metrics, "intelligent-invoice-processing", "dynamic-shipment-workflows")}
      <p class="fine">Illustration. Fictional invoice. <a class="link" href="/work#intelligent-invoice-processing">Read the case study</a></p>
    </div>
  </section>`;
}

function productTitle(product) {
  return `${heading(product.tagline, { name: product.name, id: `${product.id}-title` })}
    <div class="actions" data-reveal>${external(product.website || product.live, "Open", "pill", product.name)}<a class="pill pill-ghost" href="/work#${e(product.id)}" aria-label="How I built it: ${e(product.name)}">How I built it</a></div>`;
}

function bento(product, art) {
  return `<article class="bento-tile bento-${e(product.id)}" aria-labelledby="${e(product.id)}-title" data-scene="view">${productTitle(product)}<div class="bento-art">${art}</div></article>`;
}

function showcase(products) {
  const byId = Object.fromEntries(products.map((product) => [product.id, product]));
  return `<section class="scene scene-atlas tile-parchment" id="products" data-scene="pin" aria-labelledby="atlas-title"><div class="stage">${productTitle(byId.atlas)}${laptop()}</div></section>
  <section class="scene scene-vibes" data-scene="pin" aria-labelledby="vibes-title"><div class="stage"><div class="vibes-copy">${productTitle(byId.vibes)}</div>${phone()}</div></section>
  <section class="tile tile-parchment scene-boxbay" id="playground" data-scene="view" aria-labelledby="boxbay-title">
    ${heading(prototype.tagline, { name: prototype.name, line: prototype.summary, id: "boxbay-title" })}
    <div class="actions" data-reveal>${external(prototype.live, "Try the simulation", "pill", prototype.name)}<a class="pill pill-ghost" href="/work#${prototype.id}" aria-label="How I built it: ${e(prototype.name)}">How I built it</a></div>
    <figure class="boxbay-shot">${projectImage(shots.boxbay)}<figcaption class="fine">${e(prototype.note)}</figcaption></figure>
  </section>
  <section class="scene scene-envision tile-black" data-scene="pin" aria-labelledby="envision-title"><div class="stage">
    ${productTitle(byId.envision)}
    <div class="launch"><img class="rocket" src="/images/envision-rocket.webp" width="431" height="879" alt="Gold rocket made in Envision" loading="lazy" decoding="async"><p class="prompt" aria-hidden="true"><span>gold rocket</span></p></div>
  </div></section>
  <section class="bento" aria-label="More products">
    ${bento(byId.servio, projectImage(shots.servio))}${bento(byId.auditbench, projectImage(shots.auditbench))}${bento(byId.prism, branches())}${bento(byId.luminescent, components())}
  </section>
  <p class="more tile-parchment"><a class="link link-large" href="/work#deployed">See all ${deployedProjects.length} live projects</a></p>`;
}

function hackathons(content) {
  return `<section class="tile tile-black hackathons" id="hackathons" aria-labelledby="hackathons-title">
    <h2 class="giant" id="hackathons-title" data-scene="view">${hackathon.lines.map((line) => `<span>${e(line)}</span>`).join(" ")}</h2>
    <p class="title-line" data-reveal>${e(hackathon.line)}</p>
    <div class="gallery" id="hackathon-gallery" data-gallery role="region" aria-label="Hackathon projects" tabindex="0">${[...content.hackathons].sort((a, b) => Number(b.id === "paytm-hackathon") - Number(a.id === "paytm-hackathon")).map((project) => hackathonEntry(project)).join("")}</div>
    ${galleryControls("hackathon-gallery", "hackathon project")}
  </section>`;
}

function portrait(content) {
  const photo = content.assets.get("professional-portrait");
  return `<section class="scene scene-portrait tile-black" id="about" data-scene="pin" aria-labelledby="about-title"><div class="stage">
    ${photo ? `<div class="portrait">${photoImage(photo, { sizes: "(max-width: 833px) 100vw, 50vw" })}</div>` : ""}
    <div class="portrait-copy"><h2 id="about-title">${narrative.identity.map((line) => `<span>${e(line)}</span>`).join(" ")}</h2><div class="actions"><a class="pill" href="/about">Meet Abhishek</a></div></div>
  </div></section>`;
}

function career(content) {
  return `<section class="tile tile-light career" id="journey" aria-labelledby="journey-title">
    ${heading("Five teams. One habit of asking why.", { id: "journey-title" })}
    ${brandMarquee(content)}
  </section>
  <section class="tile tile-parchment recognition" id="achievements" aria-labelledby="recognition-title">
    ${heading("Recognition along the way.", { id: "recognition-title" })}
    <ul class="honours">${content.recognition.map(({ title, issuer, sample }) => `<li data-reveal><strong>${e(title)}</strong><span>${e(issuer)}${sample ? " · Placeholder" : ""}</span></li>`).join("")}</ul>
  </section>`;
}

function writing(items, preview) {
  if (!items.length) return "";
  return `<section class="tile tile-light writing" id="writing" aria-labelledby="writing-title">
    ${heading("Notes from the work.", { id: "writing-title" })}
    <div class="article-list">${items.map(({ id, title, paragraphs, status }) => `<article class="article-card" data-reveal>
      <h3><a href="#${id}" data-article="${id}" aria-haspopup="dialog">${e(title)}</a></h3>
      <details class="article-text" id="${id}"><summary>Read ${e(title)}</summary><div>${preview && status === "draft" ? '<p class="fine">Draft · Owner review</p>' : ""}${paragraphs.map((p) => `<p>${e(p)}</p>`).join("")}</div></details>
    </article>`).join("")}</div>
    <dialog class="reading-dialog" aria-labelledby="reading-title"><form method="dialog"><button class="pill pill-small" value="close">Close</button></form><h2 id="reading-title"></h2><div class="reading-body"></div></dialog>
  </section>`;
}

export function home(content, products) {
  return `${hero(content)}
  <section class="tile tile-light statement" data-scene="view" data-words aria-label="Introduction"><p>${scrubbed(statement)}</p></section>
  ${invoiceScene(content)}${showcase(products)}${hackathons(content)}${portrait(content)}${career(content)}${writing(readableArticles(articles, content.preview), content.preview)}${contact(content.profile)}`;
}
