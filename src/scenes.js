// One scroll engine for every scene. It writes a single --p (0 to 1) per scene;
// the stylesheet decides what that progress means.
//   pin:  0 when the sticky stage locks, 1 when it releases.
//   view: 0 when the element enters the viewport, 1 when it is centred.

const root = document.documentElement;
const clamp = (value) => Math.min(1, Math.max(0, value));

export function startScenes({ onYard }) {
  const scenes = [...document.querySelectorAll("[data-scene]")].map((element) => ({
    element, kind: element.dataset.scene, near: false, value: -1,
    words: element.hasAttribute("data-words") ? [...element.querySelectorAll("[data-word]")] : null,
    yard: element.hasAttribute("data-yard-scene"),
  }));
  let frame = null;

  function measure({ element, kind }) {
    const { top, height } = element.getBoundingClientRect();
    if (kind === "pin") return clamp(-top / Math.max(1, height - innerHeight));
    return clamp((innerHeight - top) / (innerHeight / 2 + Math.min(height, innerHeight) / 2));
  }

  function update() {
    frame = null;
    let moving = false;
    for (const scene of scenes) {
      if (!scene.near) continue;
      const target = measure(scene);
      // Ease towards the target so a notched mouse wheel still reads as continuous.
      const gap = target - scene.value;
      const next = scene.value < 0 || Math.abs(gap) < .0008 ? target : scene.value + gap * .22;
      if (next === scene.value) continue;
      scene.value = next;
      moving ||= next !== target;
      scene.element.style.setProperty("--p", next.toFixed(4));
      scene.words?.forEach((word, index) => word.classList.toggle("lit", next > .3 + (index / scene.words.length) * .62));
      if (scene.yard) onYard(next);
    }
    if (moving) schedule();
  }
  function schedule() {
    frame ??= requestAnimationFrame(update);
  }

  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) scenes.find(({ element }) => element === target).near = isIntersecting;
    schedule();
  }, { rootMargin: "25% 0px" });
  const start = () => {
    for (const { element } of scenes) observer.observe(element);
    addEventListener("scroll", schedule, { passive: true });
    addEventListener("resize", schedule, { passive: true });
  };
  const stop = () => {
    observer.disconnect();
    removeEventListener("scroll", schedule);
    removeEventListener("resize", schedule);
    for (const scene of scenes) {
      scene.near = false;
      scene.value = -1;
      scene.element.style.removeProperty("--p");
      if (scene.yard) onYard(0);
    }
  };
  if (root.classList.contains("motion")) start();
  return { start, stop };
}

export function startReveals() {
  const observer = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.classList.add("revealed");
      observer.unobserve(target);
    }
  }, { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));
}
