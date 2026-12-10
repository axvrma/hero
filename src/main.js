import { openPhoto } from "./photos.js";

const root = document.documentElement;
root.classList.add("js");
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const menu = document.querySelector("#mobile-menu");
const toggle = document.querySelector(".menu-toggle");
function setMenu(open) {
  menu.hidden = !open;
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

toggle.addEventListener("click", () => setMenu(menu.hidden));
menu.addEventListener("click", (event) => {
  const link = event.target.closest("a");
  if (!link) return;
  setMenu(false);
  const target = link.hash ? document.getElementById(decodeURIComponent(link.hash.slice(1))) : null;
  if (target) {
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !menu.hidden) {
    setMenu(false);
    toggle.focus();
  }
});
document.addEventListener("click", (event) => {
  if (!menu.hidden && !event.target.closest(".mobile-nav")) setMenu(false);
});

const sectionRail = document.querySelector(".section-rail");
if (sectionRail) {
  const links = [...sectionRail.querySelectorAll("[data-section-link]")];
  const sections = links.map((link) => document.getElementById(link.dataset.sectionLink));
  let frame;
  const update = () => {
    frame = null;
    let active = -1;
    const firstSection = sections.find(Boolean);
    const padding = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    const margin = firstSection ? parseFloat(getComputedStyle(firstSection).scrollMarginTop) || 0 : 0;
    const line = padding + margin + 8;
    sections.forEach((section, index) => {
      if (section && section.getBoundingClientRect().top <= line) active = index;
    });
    links.forEach((link, index) => {
      if (index === active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };
  const schedule = () => { if (frame == null) frame = requestAnimationFrame(update); };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule, { passive: true });
  window.addEventListener("hashchange", schedule);
  sectionRail.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-section-link]");
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(link.dataset.sectionLink);
    if (target) {
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
    }
  });
  update();
}

const reveal = new IntersectionObserver((entries, observer) => {
  for (const { target, isIntersecting } of entries) {
    if (!isIntersecting) continue;
    target.classList.add("revealed");
    observer.unobserve(target);
  }
}, { rootMargin: "0px 0px 10% 0px" });
document.querySelectorAll("[data-reveal]").forEach((element) => reveal.observe(element));

const reading = document.querySelector(".reading-dialog");
let readingLink;
reading?.addEventListener("close", () => readingLink?.focus());
document.addEventListener("click", (event) => {
  const link = event.target.closest("a[data-photo], a[data-article]");
  if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (link.hasAttribute("data-photo")) {
    openPhoto(link);
    return;
  }
  const excerpt = document.getElementById(link.dataset.article);
  reading.querySelector("h2").textContent = link.firstChild.textContent;
  reading.querySelector(".reading-body").replaceChildren(...excerpt.querySelector("div").cloneNode(true).children);
  readingLink = link;
  reading.showModal();
});

function followFragment() {
  let id;
  try {
    id = decodeURIComponent(location.hash.slice(1));
  } catch {
    return;
  }
  const target = document.getElementById(id);
  if (!target) return;
  const slide = target.closest(".case-card");
  if (slide) {
    requestAnimationFrame(() => slide.scrollIntoView({ behavior: "instant", block: "start", inline: "start" }));
    return;
  }
  const article = target.closest(".secondary-card, .archive-entry");
  const disclosure = article?.querySelector("details.disclosure");
  if (disclosure) disclosure.open = true;
  if (article) requestAnimationFrame(() => article.scrollIntoView({ behavior: "instant" }));
  else if (target.tagName === "SECTION") requestAnimationFrame(() => target.scrollIntoView({ behavior: "instant", block: "start" }));
}
window.addEventListener("hashchange", followFragment);
followFragment();

const carousel = document.querySelector("[data-carousel]");
const controls = document.querySelectorAll("[data-carousel-step]");
const motionButton = document.querySelector("[data-motion-toggle]");
let motionPaused = false;
function moveCarousel(direction) {
  const card = carousel.firstElementChild;
  const gap = parseFloat(getComputedStyle(carousel).gap);
  const end = carousel.scrollWidth - carousel.clientWidth;
  const next = carousel.scrollLeft + direction * (card.offsetWidth + gap);
  const position = next > end + card.offsetWidth / 2 ? 0 : next < -card.offsetWidth / 2 ? end : next;
  carousel.scrollTo({ left: position, behavior: motion.matches || motionPaused ? "instant" : "smooth" });
}
controls.forEach((button) => button.addEventListener("click", () => moveCarousel(Number(button.dataset.carouselStep))));
// Native scrolling keeps every case available to touch, keyboard and no-script users.
const workCarousel = document.querySelector("[data-work-carousel]");
if (workCarousel) {
  const cards = [...workCarousel.children];
  const previous = document.querySelector('[data-work-step="-1"]');
  const next = document.querySelector('[data-work-step="1"]');
  const position = document.querySelector("[data-work-position]");
  let active = 0;
  let width = workCarousel.clientWidth;
  const stepWidth = () => cards[0].getBoundingClientRect().width + parseFloat(getComputedStyle(workCarousel).gap);
  const update = () => {
    active = Math.max(0, Math.min(cards.length - 1, Math.round(workCarousel.scrollLeft / stepWidth())));
    position.textContent = String(active + 1).padStart(2, "0");
    previous.disabled = active === 0;
    next.disabled = active === cards.length - 1;
  };
  const goTo = (index) => {
    const target = Math.max(0, Math.min(cards.length - 1, index));
    workCarousel.scrollTo({ left: target * stepWidth(), behavior: motion.matches || motionPaused ? "instant" : "smooth" });
  };
  previous.addEventListener("click", () => goTo(active - 1));
  next.addEventListener("click", () => goTo(active + 1));
  workCarousel.addEventListener("scroll", update, { passive: true });
  workCarousel.addEventListener("keydown", (event) => {
    if (event.target !== workCarousel) return;
    const targets = { ArrowLeft: active - 1, ArrowRight: active + 1, Home: 0, End: cards.length - 1 };
    if (!(event.key in targets)) return;
    event.preventDefault();
    goTo(targets[event.key]);
  });
  new ResizeObserver(() => {
    if (width === workCarousel.clientWidth) return;
    width = workCarousel.clientWidth;
    workCarousel.scrollTo({ left: active * stepWidth(), behavior: "instant" });
  }).observe(workCarousel);
  update();
}

motionButton.addEventListener("click", () => {
  motionPaused = !motionPaused;
  root.classList.toggle("motion-paused", motionPaused);
  motionButton.setAttribute("aria-pressed", String(motionPaused));
  motionButton.textContent = motionPaused ? "Resume motion" : "Pause motion";
});
document.querySelector("[data-print]")?.addEventListener("click", () => window.print());
let demoModule;
for (const demo of document.querySelectorAll("[data-demo]")) {
  const mount = () => {
    if (!demo.open) return;
    demoModule ??= import("./demos.js");
    demoModule.then(({ mountDemo }) => mountDemo(demo));
    demo.removeEventListener("toggle", mount);
  };
  demo.addEventListener("toggle", mount);
  mount();
}
