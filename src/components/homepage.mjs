import { hackathonEntry } from "./hackathons.mjs";
import { escape as e } from "../../scripts/lib/content.mjs";
import { articles, capabilities, faq, featured, introduction, skills } from "../../content/personal-folio.mjs";
import { icon, projectIcons } from "./icons.mjs";
import { playground } from "./playground.mjs";
import { caseArt } from "./art.mjs";
import { metricList } from "./impact.mjs";
import { photography, photoImage, companyLogo } from "./photography.mjs";
import { detailLabel, external, heading } from "./ui.mjs";

export function brandMarquee(content) {
  const items = content.experience.map(({ id, company }) => {
    const logo = companyLogo(content.assets, id);
    return `<li>${logo ? `${logo}<span class="sr-only">${e(company)}</span>` : `<strong>${e(company)}</strong>`}</li>`;
  }).join("");
  return `<div class="employer-ticker" aria-label="Employers"><p class="employer-label">Experience across enterprise &amp; product teams</p><div class="employer-track">
    <ul>${items}</ul>
  </div></div>`;
}

export function caseMetrics(metrics, ...ids) {
  return metricList(metrics.filter(({ project }) => ids.includes(project)));
}

function hero(content) {
  const portrait = content.assets.get("profile-portrait");
  const mobilePortrait = portrait?.variants?.find(({ width }) => width === 480);
  return `<section class="hero" id="home" data-compare="hero">
    <div class="hero-inner">
      <div class="hero-copy">
        <p class="hero-identity">${e(content.profile.name)} <span>/ ${e(content.profile.role)} at DP World</span></p>
        <h1>${introduction.headline.map((line) => `<span>${e(line)}</span>`).join(" ")}</h1>
        <p class="hero-summary">${e(introduction.summary)}</p>
        <div class="hero-actions">
          <a href="#work" class="button button-primary">View selected work ${icon("arrow")}</a>
          <a href="/about#resume" class="button button-outline">${icon("file")}View résumé</a>
        </div>
        <p class="availability"><span aria-hidden="true"></span>${e(introduction.availability)}</p>
        <div class="hero-signals" aria-label="Engineering interests"><span>${icon("code")}Interfaces</span><span>${icon("workflow")}Systems</span><span>${icon("sparkles")}Practical AI</span></div>
      </div>
      ${portrait ? `<figure class="hero-portrait"><picture>${mobilePortrait ? `<source media="(width < 810px)" srcset="${e(mobilePortrait.path)}">` : ""}${photoImage(portrait, { priority: true, sizes: "(max-width: 809px) 80vw, 360px" })}</picture><figcaption><span>${e(content.profile.name)}</span><span>${e(content.profile.location)}</span></figcaption></figure>` : ""}
    </div>
    ${brandMarquee(content)}
  </section>`;
}

function featuredWork(content) {
  return `<section class="featured section" id="work" aria-labelledby="featured-title" data-compare="work">
    ${heading("01 / Selected work", "Complex problems. Considered solutions.", "Enterprise engineering, independent exploration and products built under pressure.", "featured-title")}
    <div class="case-list" id="impact" data-work-carousel role="region" aria-roledescription="carousel" aria-label="Selected work" tabindex="0">${featured.map((item, index) => `<article class="case-card case-${item.art}" role="group" aria-roledescription="slide" aria-label="${index + 1} of ${featured.length}: ${e(item.organization)}" data-compare="case">
      <div class="case-copy">
        <p class="case-label"><span class="case-index">0${index + 1}</span> ${icon(projectIcons[item.id] || "workflow")}${e(item.organization)} <span>•</span> ${e(item.category)}</p>
        <h3>${e(item.title)}</h3>
        <p class="case-problem">${icon("target", "detail-icon")}${e(item.problem)}</p>
        <dl class="case-facts"><div><dt>${detailLabel("My contribution")}</dt><dd>${e(item.contribution)}</dd></div><div><dt>${detailLabel(item.id === "boxbay-ai" ? "Simulation scope" : "Outcome")}</dt><dd>${e(item.outcome)}</dd></div></dl>
        ${caseMetrics(content.metrics, item.id, ...(item.related ?? []))}
        <a class="button button-primary case-link" href="/work#${item.id}" aria-label="Read case study: ${e(item.organization)}">Read case study ${icon("arrow")}</a>
      </div>
      <figure class="case-art" data-content-image><div class="case-visual">${caseArt(item.art, content)}</div><figcaption>${item.art === "invoice" || item.art === "nurtr" ? "Conceptual illustration · No production data" : item.art === "boxbay" ? "Personal prototype · Simulated yard" : "Business Shield · Hackathon prototype"}</figcaption></figure>
    </article>`).join("")}</div>
    <div class="featured-controls">
      <p class="work-carousel-status" role="status" aria-live="polite" aria-atomic="true"><span data-work-position>01</span><span class="work-carousel-total"> / 0${featured.length}</span><span class="sr-only"> case studies</span></p>
      <div class="carousel-controls" aria-label="Selected work carousel controls">
        <button type="button" data-work-step="-1" aria-controls="impact" aria-label="Previous case study" disabled>←</button>
        <button type="button" data-work-step="1" aria-controls="impact" aria-label="Next case study">→</button>
      </div>
    </div>
    <a class="work-index-link" id="products" href="/work#products">Explore independent projects ${icon("arrow")}</a>
  </section>`;
}

function hackathons(content) {
  return `<section class="section home-hackathons" id="hackathons" tabindex="-1" aria-labelledby="home-hackathons-title">
    ${heading("02 / Hackathons", "Hackathons", "Rapid prototypes, tight deadlines, and lessons from building under pressure.", "home-hackathons-title")}
    <div class="hackathon-grid">${content.hackathons.map((project) => hackathonEntry(project, false, 3)).join("")}</div>
    <a class="work-index-link" href="/work#hackathons">Explore the hackathon stories ${icon("arrow")}</a>
  </section>`;
}

/** Drafts appear only in review builds. The section is omitted until something is readable. */
export function readableArticles(items, preview) {
  return items.filter(({ status }) => preview || status === "approved");
}

function writing(items, preview) {
  if (!items.length) return "";
  return `<section class="writing section" aria-labelledby="writing-title" data-compare="writing">
    ${heading("06 / Writing", "Notes from the work.", "Reflections on systems, product decisions and practical AI.", "writing-title")}
    <div class="article-grid">${items.map(({ id, title, summary, paragraphs, status }) => {
      const body = paragraphs.map((p) => `<p>${e(p)}</p>`).join("");
      return `<article class="article-card" data-reveal data-compare="article">
        <p class="article-category">Engineering notes</p><h3><a href="#${id}" data-article="${id}" aria-haspopup="dialog">${e(title)}${icon("forward")}</a></h3><p class="article-summary">${e(summary)}</p>
        <details class="article-text" id="${id}"><summary>Read ${e(title)}</summary><div>${preview && status === "draft" ? '<p class="preview-label">Draft · Owner review</p>' : ""}${body}</div></details>
      </article>`;
    }).join("")}</div>
    <dialog class="reading-dialog" aria-labelledby="reading-title">
      <form method="dialog"><button class="button button-outline" value="close">Close</button></form>
      <h2 id="reading-title"></h2><div class="reading-body"></div>
    </dialog>
  </section>`;
}

function services() {
  return `<section class="services section" id="principles" aria-labelledby="services-title" data-compare="services">
    <span class="anchor-target" id="engineering"></span>
    ${heading("03 / Engineering", "From the interface to the system.", "The disciplines I bring to building useful, maintainable software.", "services-title")}
    <div class="service-grid">${capabilities.map(({ id, title, description }, index) => `<article class="service-card service-${id}" data-reveal data-compare="service">
      <div class="service-copy"><span class="icon-badge">${icon({ product: "rocket", architecture: "layers", frontend: "code", ai: "cpu" }[id])}</span><span class="service-index" aria-hidden="true">0${index + 1}</span><h3>${e(title)}</h3><p>${e(description)}</p></div>
    </article>`).join("")}</div>
    <ul class="skill-list" aria-label="Tools and practices">${skills.map((skill) => `<li>${e(skill)}</li>`).join("")}</ul>
  </section>`;
}

function recognition(content) {
  return `<section class="recognition section" id="achievements" aria-labelledby="recognition-title" data-compare="recognition">
    ${heading("04 / Recognition", "Recognition along the way.", "Awards and milestones from the teams and communities I’ve worked with.", "recognition-title")}
    <div class="recognition-viewport" data-carousel role="region" aria-label="Professional recognition cards" tabindex="0">
      ${content.recognition.map(({ title, issuer, body, image, sample }) => `<article class="recognition-card" data-compare="recognition-card">
        <div class="recognition-meta">
          <span class="recognition-avatar">${image && content.assets.has(image) ? photoImage(content.assets.get(image), { decorative: true }) : icon("flag")}</span>
          <div><h3>${e(title)}</h3><p>${e(issuer)}</p></div>
        </div>
        ${body ? `<p>${e(body)}</p>` : ""}
        ${sample ? '<span class="preview-label">Placeholder</span>' : ""}
      </article>`).join("")}
    </div>
    <div class="carousel-controls" aria-label="Recognition carousel controls">
      <button type="button" data-carousel-step="-1" aria-label="Previous recognition">←</button>
      <button type="button" data-carousel-step="1" aria-label="Next recognition">→</button>
    </div>
  </section>`;
}

function personal(content) {
  return `<section class="personal section" id="about" aria-labelledby="about-title" data-compare="about">
    ${heading("05 / About", "Curiosity, put into practice.", "From visual design to enterprise engineering.", "about-title")}
    <div class="personal-copy" data-reveal>
      ${introduction.about.map((p) => `<p>${e(p)}</p>`).join("")}
      <a class="button button-outline" href="/about">More about me ${icon("forward")}</a>
    </div>
    <div class="about-portrait" id="journey" data-reveal>
      ${photography(content.assets, "profile-portrait", { sizes: "300px" })}
      <span>${e(content.profile.name)}</span>
    </div>
  </section>`;
}

function questions(content, index) {
  const contactPhoto = content.assets.get("profile-portrait");
  return `<section class="faq section" id="faq" aria-labelledby="faq-title" data-compare="faq">
    ${heading(`${index} / Next steps`, "A few things you might ask.", "Opportunities, interests and how to get in touch.", "faq-title")}
    <div class="faq-layout">
      <div class="contact-card" id="contact" data-reveal data-compare="contact">
        <h3>Have a meaningful engineering challenge?</h3>
        <p>I’m open to conversations about engineering, technical leadership and building useful products.</p><div class="contact-picture">
          ${contactPhoto ? photoImage(contactPhoto, { sizes: "56px" }) : ""}
          <div class="contact-actions">${external(`mailto:${content.profile.email}`, "Let’s talk", "button button-primary")}</div>
        </div>
      </div>
      <div class="accordion" id="faq-questions" data-reveal>${faq.map(({ question, answer }, index) => `<details name="portfolio-faq" data-compare="question"${index === 0 ? " open" : ""}>
        <summary>${e(question)}<span aria-hidden="true"></span></summary>
        <div class="answer"><p>${e(answer)}</p></div>
      </details>`).join("")}</div>
    </div>
  </section>`;
}

export function home(content) {
  const notes = readableArticles(articles, content.preview);
  return `${hero(content)}${featuredWork(content)}${hackathons(content)}${playground({ compact: true })}${services()}${recognition(content)}${personal(content)}${writing(notes, content.preview)}${questions(content, notes.length ? "07" : "06")}`;
}
