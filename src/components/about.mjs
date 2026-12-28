import { career, growth, influences, narrative, principles, workshop } from "../../content/editorial.mjs";
import { introduction, resume, skills } from "../../content/personal-folio.mjs";
import { deployedProjects } from "../../content/deployments.mjs";
import { escape as e } from "../../scripts/lib/content.mjs";
import { demo } from "./demos.mjs";
import { photography, photoImage } from "./photography.mjs";
import { checkList, contact, disclosure, galleryControls, heading } from "./ui.mjs";

function experienceItem({ company, duration, role, progression, details }) {
  return `<li><h4>${e(company)}</h4><p>${e(duration)}${role ? ` · ${e(role)}` : ""}</p>
    ${progression ? `<ul class="role-progression">${progression.map(({ date, role }) => `<li>${e(role)} · ${e(date)}</li>`).join("")}</ul>` : ""}
    ${checkList(details)}
  </li>`;
}

function chapter({ id, job, period, place, headline, summary, theme }, experience) {
  const employer = experience.find((entry) => entry.id === job);
  return `<article class="card chapter" data-reveal id="story-${e(id)}" tabindex="-1"><p class="eyebrow">${e(employer?.company || place || theme)}</p><h3>${e(headline)}</h3><p>${e(summary)}</p><p class="fine">${e(employer?.duration || period || "")}</p></article>`;
}

export function about(content) {
  const { profile, assets, education, experience } = content;
  const photo = assets.get("professional-portrait");
  const qualifications = education.map(({ institution, degree, duration, completion, specialisations }) => `<li><h4>${e(institution)}</h4><p>${e(degree)}</p>${duration ? `<p>${e(duration)}${completion ? ` · Completed ${e(completion)}` : ""}</p>` : ""}${specialisations?.length ? `<p>${specialisations.map(e).join(" · ")}</p>` : ""}</li>`).join("");
  return `<div class="about-page">
    <header class="about-hero inverse">
      ${photo ? `<div class="portrait">${photoImage(photo, { priority: true, sizes: "(max-width: 833px) 100vw, 50vw" })}</div>` : ""}
      <div class="portrait-copy"><p class="eyebrow">About</p><h1>${narrative.identity.map((line) => `<span>${e(line)}</span>`).join(" ")}</h1>${introduction.about.map((p) => `<p>${e(p)}</p>`).join("")}</div>
    </header>
    <nav class="sub-nav" aria-label="Page sections"><p>About</p><div><a href="#story">Story</a><a href="#approach">Approach</a><a href="#workshop">Workshop</a><a href="#resume">Résumé</a></div></nav>
    <section id="story" class="band" tabindex="-1" aria-labelledby="story-title">
      ${heading(narrative.headline, { name: "The story", mark: "book", id: "story-title" })}
      <div class="gallery" id="story-gallery" data-gallery role="region" aria-label="Career story" tabindex="0">${career.map((item) => chapter(item, experience)).join("")}</div>
      ${galleryControls("story-gallery", "chapter")}
      <div class="story-demo">${demo("calculator")}</div>
    </section>
    <section id="approach" class="band" tabindex="-1" aria-labelledby="approach-title">
      ${heading("Clarity before complexity.", { name: "How I work", mark: "compass", id: "approach-title" })}
      <ol class="principles cells">${principles.map(({ id, title, quote, caseId }) => `<li class="cell" data-reveal id="principle-${e(id)}"><h3>${e(title)}</h3><p>${e(quote)}</p><p><a class="link" href="/work#${e(caseId)}" aria-label="See it in practice: ${e(title)}">See it in practice</a></p></li>`).join("")}</ol>
      <div class="approach-more">${disclosure("", "<span>What leading taught me</span>", growth.map((p) => `<p>${e(p)}</p>`).join(""))}
      ${disclosure("", "<span>Who shaped my thinking</span>", `<dl class="outline">${influences.map(({ name, body }) => `<div><dt>${e(name)}</dt><dd>${e(body)}</dd></div>`).join("")}</dl>`)}</div>
    </section>
    <section id="workshop" class="band workshop" tabindex="-1" aria-labelledby="workshop-title">
      ${heading("The workshop never closes.", { name: "Outside work", mark: "wrench", id: "workshop-title" })}
      <div class="workshop-grid">${photography(assets, "workshop-hardware", { expandable: true, sizes: "(max-width: 833px) 90vw, 480px" })}<ul>${workshop.map(({ id, title, body }) => `<li id="workshop-${e(id)}" data-reveal><h3>${e(title)}</h3><p>${e(body)}</p></li>`).join("")}</ul></div>
    </section>
    <section id="resume" class="band resume" tabindex="-1" aria-labelledby="resume-title">
      <div class="resume-print-heading"><h2>${e(profile.name)}</h2><p>${e(profile.role)} · ${e(profile.location)}</p><p>${[profile.email, "axvrma.com", ...[profile.linkedin, profile.github].map((url) => url.replace("https://", ""))].map(e).join(" · ")}</p></div>
      ${heading("Résumé.", { name: "The formal version", mark: "file", id: "resume-title" })}
      <div class="actions"><button class="button" type="button" data-print>Print or save PDF</button></div>
      <article class="cell resume-document">
      <div class="resume-lead"><p class="resume-headline">${e(resume.headline)}</p><p>${e(resume.summary)}</p></div>
      <dl class="resume-facts">${resume.facts.map(([value, label]) => `<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`).join("")}</dl>
      <div class="resume-columns">
        <div class="resume-experience"><h3>Experience</h3><ol class="resume-list">${experience.map(experienceItem).join("")}</ol>
        <div class="resume-proof">${photography(assets, "iit-guwahati-certificate", { expandable: true, sizes: "(max-width: 833px) 85vw, 380px" })}${["dp-world-kudos-2023", "google-assistant-2018"].map((id) => photography(assets, id, { expandable: true, sizes: "280px" })).join("")}</div></div>
        <div class="resume-details"><h3>Skills</h3><dl class="resume-skills">${skills.map(([group, names]) => `<div><dt>${e(group)}</dt><dd>${names.map(e).join(", ")}</dd></div>`).join("")}</dl>
        <h3>Independent products</h3><ul class="resume-list">${resume.products.map((id) => deployedProjects.find((project) => project.id === id)).map(({ name, url, summary }) => `<li><h4><a class="link" href="${e(url)}">${e(name)}</a></h4><p>${e(summary)}</p></li>`).join("")}</ul>
        <h3>Education and certification</h3><ul class="resume-list">${qualifications}</ul></div>
      </div><section class="resume-recognition" aria-labelledby="resume-recognition-title"><h3 id="resume-recognition-title">Recognition</h3><ul class="resume-list recognition-list">${content.recognition.filter(({ sample }) => !sample).map(({ year, title, issuer, body }) => `<li><h4>${e(title)} · ${e(issuer)} · ${year}</h4>${body ? `<p>${e(body)}</p>` : ""}</li>`).join("")}</ul></section></article>
    </section>
    ${contact(profile)}
  </div>`;
}
