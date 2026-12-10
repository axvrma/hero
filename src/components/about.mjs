import { icon } from "./icons.mjs";
import { career, growth, influences, narrative, principles, workshop } from "../../content/editorial.mjs";
import { introduction } from "../../content/personal-folio.mjs";
import { escape as e } from "../../scripts/lib/content.mjs";
import { demo } from "./demos.mjs";
import { photography } from "./photography.mjs";
import { checkList, external, heading, pageContact } from "./ui.mjs";

function experienceItem({ company, duration, role, progression, details }) {
  return `<li><h4>${e(company)}</h4><p>${e(duration)}${role ? ` · ${e(role)}` : ""}</p>
    ${progression ? `<ul class="role-progression">${progression.map(({ date, role }) => `<li>${e(role)} · ${e(date)}</li>`).join("")}</ul>` : ""}
    ${checkList(details)}
  </li>`;
}

export function about(content) {
  const { profile, assets, education, experience } = content;
  const qualifications = education.map(({ institution, degree, duration, completion, specialisations }) => `<li><h4>${e(institution)}</h4><p>${e(degree)}</p><p>${e(duration)}${completion ? ` · Completed ${e(completion)}` : ""}</p>${specialisations?.length ? `<p>${specialisations.map(e).join(" · ")}</p>` : ""}</li>`).join("");
  return `<div class="secondary-page about-page">
    <section class="about-lead" aria-labelledby="about-page-title">
      <div class="about-lead-copy"><p class="eyebrow">About / ${e(profile.name)}</p><h1 id="about-page-title">${narrative.identity.map((line) => `<span>${e(line)}</span>`).join("")}</h1><p class="about-role">${e(profile.role)} at DP World</p><div class="about-introduction">${introduction.about.slice(0, 2).map((p) => `<p>${e(p)}</p>`).join("")}</div>
      <div class="actions"><a class="button button-primary" href="#resume">${icon("file")}View résumé</a>${external(`mailto:${profile.email}`, "Let’s talk", "button button-outline")}</div><p class="about-location">${icon("location")}${e(profile.location)}</p></div>
      <div class="about-lead-photo">${photography(assets, "profile-portrait", { priority: true, expandable: true, sizes: "(max-width: 809px) 90vw, 420px" })}<span class="photo-index" aria-hidden="true">01 / Profile portrait</span></div>
    </section>
    <div class="about-summary"><p><span>Currently</span>Engineering logistics at DP World</p><p><span>Exploring</span>Practical AI &amp; independent products</p><p><span>Always</span>Learning by building</p></div>
    <nav class="secondary-nav about-nav" aria-label="About sections"><a href="#story">${icon("compass")}The story</a><a href="#approach">${icon("target")}How I work</a><a href="#workshop">${icon("wrench")}Outside work</a><a href="#resume">${icon("file")}Résumé</a></nav>
    <section id="story" class="secondary-section story-layout" aria-labelledby="story-title">
      <div class="story-intro">${heading("01 / The story", "A longstanding curiosity.", "The technology has changed. The curiosity hasn’t.", "story-title")}<p>From the first family computer to enterprise systems, each chapter has given me a new way to think about building.</p></div>
      <ol class="career-timeline">${career.map(({ id, job, period, place, headline, summary, theme }) => {
        const employer = experience.find((entry) => entry.id === job);
        return `<li><article class="secondary-card career-chapter" data-reveal id="story-${e(id)}" tabindex="-1"><div class="chapter-meta">${icon({ "first-computer": "monitor", "first-program": "terminal", design: "palette", urstylecoach: "palette", nurtr: "layers", iris: "globe", airtel: "workflow", "dp-world": "box", iit: "graduation" }[id])}<p>${e(employer?.duration || period || "")}</p><span>${e(employer?.company || place || theme)}</span></div><h3>${e(headline)}</h3><p>${e(summary)}</p>${id === "first-program" ? demo("calculator") : ""}</article></li>`;
      }).join("")}</ol>
    </section>
    <section id="approach" class="secondary-section approach-section" aria-labelledby="approach-title">
      ${heading("02 / How I work", "Clarity before complexity.", "The habits I keep returning to as an engineer and a teammate.", "approach-title")}
      <div class="principle-grid">${principles.map(({ id, title, quote, caseId }, index) => `<article class="principle-card" data-reveal id="principle-${e(id)}"><span class="icon-badge">${icon({ root: "target", simplicity: "layers", execution: "rocket" }[id])}</span><span class="entry-number" aria-hidden="true">0${index + 1}</span><h3>${e(title)}</h3><p>${e(quote)}</p><a href="/work#${e(caseId)}" class="text-link">See it in practice ${icon("arrow")}</a></article>`).join("")}</div>
      <div class="growth-note"><h3>Learning to lead.</h3><div>${growth.map((p) => `<p>${e(p)}</p>`).join("")}</div></div>
      <div class="influences"><h3>A few influences.</h3><div class="influence-grid">${influences.map(({ name, aspect, body }) => `<article><p class="eyebrow">${e(aspect)}</p><h4>${e(name)}</h4><p>${e(body)}</p></article>`).join("")}</div></div>
    </section>
    <section id="workshop" class="secondary-section workshop-section" aria-labelledby="workshop-title">
      ${heading("03 / Outside work", "The workshop never really closes.", "A few things I take apart, put together, and learn from away from work.", "workshop-title")}
      <div class="workshop-layout">${photography(assets, "workshop-hardware", { expandable: true, sizes: "(max-width: 809px) 90vw, 420px" })}<div class="workshop-grid">${workshop.map(({ id, title, body }, index) => `<article id="workshop-${e(id)}" data-reveal><span class="workshop-symbol">${icon({ lego: "box", hardware: "cpu", android: "phone", homelab: "database" }[id])}</span><span class="entry-number" aria-hidden="true">0${index + 1}</span><h3>${e(title)}</h3><p>${e(body)}</p></article>`).join("")}</div></div>
    </section>
    <section id="resume" class="secondary-section resume" tabindex="-1" aria-labelledby="resume-title">
      <div class="resume-print-heading"><h2>${e(profile.name)}</h2><p>${e(profile.role)} · ${e(profile.location)}</p><p>${e(profile.email)} · ${e(profile.github)}</p></div>
      ${heading("04 / Career & education", "Résumé", "The roles, learning and recognition behind the work.", "resume-title")}
      <div class="actions">${external(profile.resume, "Open résumé PDF", "button button-primary")}<button class="button button-outline" type="button" data-print>Print or save PDF</button></div>
      <article class="secondary-card resume-document"><div class="resume-columns">
        <div class="resume-experience"><h3>Experience</h3><ol class="resume-list">${experience.map(experienceItem).join("")}</ol></div>
        <div class="resume-details"><h3>Education</h3><ul class="resume-list">${qualifications}</ul>
        ${photography(assets, "iit-guwahati-certificate", { expandable: true, sizes: "(max-width: 809px) 85vw, 380px" })}
        ${["dp-world-kudos-2023", "google-assistant-2018"].map((id) => photography(assets, id, { expandable: true, sizes: "280px" })).join("")}</div>
      </div><section class="resume-recognition" aria-labelledby="resume-recognition-title"><h3 id="resume-recognition-title">Recognition</h3><ul class="resume-list recognition-list">${content.recognition.filter(({ sample }) => !sample).map(({ title, issuer, body }) => `<li><h4>${e(title)} · ${e(issuer)}</h4><p>${e(body)}</p></li>`).join("")}</ul></section></article>
    </section>
    ${pageContact(profile)}
  </div>`;
}
