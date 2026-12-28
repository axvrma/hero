import { openPhoto } from "./photos.js";
import { startReveals, startScenes } from "./scenes.js";
import { createYard } from "./yard.js";

const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
// Matches boot.js: a phone on its side is too short to pin a scene.
const unpinned = matchMedia("(prefers-reduced-motion: reduce), (height < 500px)");
let motionPaused = false;

/* Navigation */
const toggle = document.querySelector(".menu-toggle");
const header = document.querySelector(".site-header");
function setMenu(open) {
  header.classList.toggle("menu-open", open);
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
const menuOpen = () => toggle.getAttribute("aria-expanded") === "true";
toggle.addEventListener("click", () => setMenu(!menuOpen()));
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !menuOpen()) return;
  setMenu(false);
  toggle.focus();
});
document.addEventListener("click", (event) => {
  if (menuOpen() && (!event.target.closest(".site-header") || event.target.closest(".site-nav a"))) setMenu(false);
});

/* The container yard */
const canvas = document.querySelector("[data-yard]");
let yard = null;
function showStill() {
  yard = null;
  canvas.hidden = true;
  document.querySelector("[data-yard-still]").hidden = false;
}
if (canvas) {
  yard = createYard(canvas, { animated: !reduced.matches });
  if (!yard) showStill();
  canvas.addEventListener("webglcontextlost", showStill);
  const stage = canvas.parentElement;
  stage.addEventListener("pointermove", ({ clientX, clientY, pointerType }) => {
    if (pointerType !== "touch") yard?.setPointer((clientX / innerWidth) * 2 - 1, (clientY / innerHeight) * 2 - 1);
  }, { passive: true });
  stage.addEventListener("click", ({ target }) => { if (!target.closest("a")) yard?.pulse(); });
}

const scenes = startScenes({ onYard: (value) => yard?.setProgress(value) });
startReveals();
unpinned.addEventListener("change", () => {
  // Pinned scenes change the page's height, so rebuild from the matching state.
  root.classList.toggle("motion", !unpinned.matches);
  if (unpinned.matches) scenes.stop();
  else scenes.start();
});

const motionButton = document.querySelector("[data-motion-toggle]");
motionButton.addEventListener("click", () => {
  motionPaused = !motionPaused;
  root.classList.toggle("motion-paused", motionPaused);
  yard?.setPaused(motionPaused);
  motionButton.setAttribute("aria-pressed", String(motionPaused));
  motionButton.textContent = motionPaused ? "Resume motion" : "Pause motion";
});

/* Card galleries: native scrolling first, buttons as a convenience. */
for (const controls of document.querySelectorAll("[data-gallery-controls]")) {
  const gallery = document.getElementById(controls.dataset.galleryControls);
  const [previous, next] = controls.querySelectorAll("button");
  const update = () => {
    controls.hidden = gallery.scrollWidth <= gallery.clientWidth + 4;
    previous.disabled = gallery.scrollLeft < 4;
    next.disabled = gallery.scrollLeft > gallery.scrollWidth - gallery.clientWidth - 4;
  };
  const step = (direction) => {
    const [first, second] = gallery.children;
    const distance = second ? second.offsetLeft - first.offsetLeft : gallery.clientWidth;
    gallery.scrollBy({ left: direction * distance, behavior: reduced.matches || motionPaused ? "instant" : "smooth" });
  };
  previous.addEventListener("click", () => step(-1));
  next.addEventListener("click", () => step(1));
  gallery.addEventListener("scroll", update, { passive: true });
  new ResizeObserver(update).observe(gallery);
}

/* Dialogs */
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
  reading.querySelector("h2").textContent = link.textContent;
  reading.querySelector(".reading-body").replaceChildren(...excerpt.querySelector("div").cloneNode(true).children);
  readingLink = link;
  reading.showModal();
});

/* A deep link opens the story it points to. */
function followFragment() {
  let id;
  try {
    id = decodeURIComponent(location.hash.slice(1));
  } catch {
    return;
  }
  const target = id && document.getElementById(id);
  if (!target) return;
  const article = target.closest(".enterprise-entry, .product-entry, .archive-entry");
  const story = article?.querySelector("details.disclosure");
  if (story) story.open = true;
  if (article) requestAnimationFrame(() => article.scrollIntoView({ behavior: "instant" }));
}
addEventListener("hashchange", followFragment);
followFragment();

document.querySelector("[data-print]")?.addEventListener("click", () => print());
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
