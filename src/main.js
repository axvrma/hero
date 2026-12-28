import { openPhoto } from "./photos.js";
import { createPieces } from "./pieces.js";
import { startPlots } from "./plots.js";

const root = document.documentElement;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
let motionPaused = false;

function startReveals() {
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.add("revealed");
      observer.unobserve(target);
    }
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));
}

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

/* Theme */
const themeButton = document.querySelector("[data-theme-toggle]");
const palette = () => {
  const style = getComputedStyle(root);
  return Object.fromEntries(["base", "glow"].map((name) => [name, style.getPropertyValue(`--piece-${name}`).trim()]));
};

/* The hero: one set of pieces, rebuilt for whichever field is current. */
const canvas = document.querySelector("[data-pieces]");
const fields = [...document.querySelectorAll("[data-field]")];
let pieces = null;
function showStill() {
  pieces = null;
  canvas.hidden = true;
  document.querySelector("[data-pieces-still]").hidden = false;
}
if (canvas) {
  pieces = createPieces(canvas, {
    animated: !reduced.matches, colors: palette(),
    onChange: (index) => fields.forEach((field, at) => field.classList.toggle("current", at === index)),
  });
  if (!pieces) showStill();
  canvas.addEventListener("webglcontextlost", showStill);
  const hero = canvas.parentElement;
  hero.addEventListener("pointermove", ({ clientX, clientY, pointerType }) => {
    if (pointerType === "touch") return;
    const { left, top, width, height } = canvas.getBoundingClientRect();
    pieces?.setPointer(((clientX - left) / width) * 2 - 1, ((clientY - top) / height) * 2 - 1, true);
  }, { passive: true });
  hero.addEventListener("pointerleave", () => pieces?.setPointer(0, 0, false));
  hero.addEventListener("click", ({ target }) => { if (!target.closest("a")) pieces?.pulse(); });
  fields.forEach((field, index) => {
    for (const type of ["pointerenter", "focus"]) field.addEventListener(type, () => pieces?.show(index, true));
    for (const type of ["pointerleave", "blur"]) field.addEventListener(type, () => pieces?.show(null, false));
  });
  if (!reduced.matches) addEventListener("scroll", () => pieces?.setProgress(Math.min(1, Math.max(0, (scrollY / hero.offsetHeight - .08) / .7))), { passive: true });
}

const plots = startPlots({ animated: !reduced.matches });
startReveals();

themeButton.addEventListener("click", () => {
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = theme;
  try { localStorage.setItem("theme", theme); } catch { /* The choice lasts for this page. */ }
  nameTheme();
  pieces?.setColors(palette());
  plots.recolor();
});
function nameTheme() {
  const dark = root.dataset.theme === "dark";
  themeButton.textContent = dark ? "Light theme" : "Dark theme";
  document.querySelector('meta[name="theme-color"]').content = dark ? "#000000" : "#f4f5f6";
}
nameTheme();

const motionButton = document.querySelector("[data-motion-toggle]");
motionButton.addEventListener("click", () => {
  motionPaused = !motionPaused;
  root.classList.toggle("motion-paused", motionPaused);
  pieces?.setPaused(motionPaused);
  plots.setMoving(!motionPaused && !reduced.matches);
  motionButton.setAttribute("aria-pressed", String(motionPaused));
  motionButton.textContent = motionPaused ? "Resume motion" : "Pause motion";
});
reduced.addEventListener("change", () => location.reload());

/* The bench: one product on the stand at a time. */
for (const bench of document.querySelectorAll("[data-bench]")) {
  const items = [...bench.children];
  const buttons = items.map((item) => item.querySelector("button"));
  const open = (index) => items.forEach((item, at) => {
    item.classList.toggle("open", at === index);
    buttons[at].setAttribute("aria-expanded", String(at === index));
  });
  open(0);
  buttons.forEach((button, index) => {
    button.addEventListener("click", () => {
      bench.classList.remove("touring");
      open(index);
      // On a phone, closing the panel above can carry the pressed row off screen.
      if (button.getBoundingClientRect().top < header.offsetHeight) button.scrollIntoView({ block: "center" });
    });
  });
  // On wide screens the bench tours itself until someone takes over.
  const wide = matchMedia("(width >= 1000px)");
  if (!reduced.matches && wide.matches) {
    new IntersectionObserver(([{ isIntersecting }], observer) => {
      if (!isIntersecting) return;
      bench.classList.add("touring");
      observer.disconnect();
    }, { threshold: .4 }).observe(bench);
    bench.addEventListener("animationend", ({ animationName }) => {
      if (animationName === "tour" && bench.classList.contains("touring")) open((items.findIndex((item) => item.classList.contains("open")) + 1) % items.length);
    });
    wide.addEventListener("change", () => bench.classList.remove("touring"));
  }
}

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
  const article = target.closest(".product-entry, .archive-entry");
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
