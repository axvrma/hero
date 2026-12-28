import { projectImage } from "./ui.mjs";

const responsive = (name, small, large, width, height, alt, sizes) => ({
  src: `/images/${name}-${small}.webp`, srcset: `/images/${name}-${small}.webp ${small}w, /images/${name}-${large}.webp ${large}w`, sizes, width, height, alt,
});

export const shots = {
  atlas: responsive("atlas", 720, 1440, 1440, 1100, "Atlas workflow editor with a customer support triage graph", "(max-width: 833px) 92vw, 960px"),
  envision: responsive("envision", 720, 1440, 1440, 1000, "Envision studio with a gold rocket on a 3D grid", "(max-width: 833px) 92vw, 640px"),
  servio: responsive("servio", 720, 1440, 1440, 1089, "Servio managing four local development processes", "(max-width: 833px) 92vw, 640px"),
  auditbench: { src: "/images/auditbench-workspace.webp", width: 1440, height: 1040, alt: "Auditbench showing Lighthouse scores for a monitored site" },
  boxbay: responsive("boxbay", 800, 1600, 1600, 1000, "BoxBay AI simulation recommending a rack slot for an incoming container", "(max-width: 833px) 100vw, 1200px"),
};

/** Two moments from the Vibes feed, side by side. */
export function feed() {
  return `<div class="feed"><img src="/images/vibes-alpine.webp" width="540" height="960" alt="An alpine lake scene playing in the Vibes feed" loading="lazy" decoding="async"><img src="/images/vibes-ocean.webp" width="540" height="960" alt="An ocean shoreline scene, next in the Vibes feed" loading="lazy" decoding="async"></div>`;
}

export function branches() {
  return `<svg class="branch-art" viewBox="0 0 520 260" fill="none" stroke-width="2" aria-hidden="true">
    <path class="trunk" pathLength="1" d="M20 200H500"/><path class="limb" pathLength="1" d="M90 200C150 200 140 120 200 120H320C380 120 370 200 430 200"/><path class="limb limb-late" pathLength="1" d="M200 120C250 120 240 50 290 50H470"/>
    <g><path d="M82 192h16v16h-16z"/><path d="M192 112h16v16h-16z"/><path d="M312 112h16v16h-16z"/><path d="M422 192h16v16h-16z"/><path d="M462 42h16v16h-16z"/></g></svg>`;
}

export function components() {
  return `<div class="component-art" aria-hidden="true"><span class="ui-toggle"><i></i></span><span class="ui-button">Continue</span><span class="ui-slider"><i></i></span><span class="ui-check"><i></i></span><span class="ui-field">Search</span></div>`;
}

export const productArt = {
  atlas: () => projectImage(shots.atlas), vibes: feed, envision: () => projectImage(shots.envision), servio: () => projectImage(shots.servio),
  auditbench: () => projectImage(shots.auditbench), prism: branches, luminescent: components, "boxbay-ai": () => projectImage(shots.boxbay),
};
