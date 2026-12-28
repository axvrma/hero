import { escape as e } from "../../scripts/lib/content.mjs";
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

/** A generic laptop whose lid opens with the scene. */
export function laptop() {
  return `<div class="laptop"><div class="laptop-lid"><div class="laptop-screen">${projectImage(shots.atlas)}</div></div><div class="laptop-base" aria-hidden="true"></div></div>`;
}

export function phone() {
  return `<div class="phone"><div class="phone-feed">
    <img src="/images/vibes-alpine.webp" width="540" height="960" alt="An alpine lake scene playing in the Vibes feed" loading="lazy" decoding="async">
    <img src="/images/vibes-ocean.webp" width="540" height="960" alt="An ocean shoreline scene, next in the Vibes feed" loading="lazy" decoding="async">
  </div><span class="phone-bar" aria-hidden="true"></span></div>`;
}

export function invoiceArt(fields) {
  return `<div class="invoice-art" aria-hidden="true">
    <div class="paper"><b>Invoice</b><i></i><i></i>${fields.map(([label, value]) => `<p><span>${e(label)}</span><span>${e(value)}</span></p>`).join("")}<i></i><i></i><i></i><span class="scan"></span></div>
    <div class="ledger">${fields.map(([label, value]) => `<p><span>${e(label)}</span><strong>${e(value)}</strong></p>`).join("")}<p class="posted"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="m5 12.5 4.5 4.5L19 7.5"/></svg>Posted</p></div>
  </div>`;
}

export function branches() {
  return `<svg class="branch-art" viewBox="0 0 520 260" fill="none" stroke-width="5" stroke-linecap="round" aria-hidden="true">
    <path class="trunk" pathLength="1" d="M20 200H500"/><path class="limb" pathLength="1" d="M90 200C150 200 140 120 200 120H320C380 120 370 200 430 200"/><path class="limb limb-late" pathLength="1" d="M200 120C250 120 240 50 290 50H470"/>
    <g><circle cx="90" cy="200" r="11"/><circle cx="200" cy="120" r="11"/><circle cx="320" cy="120" r="11"/><circle cx="430" cy="200" r="11"/><circle cx="470" cy="50" r="11"/></g></svg>`;
}

export function components() {
  return `<div class="component-art" aria-hidden="true"><span class="ui-toggle"><i></i></span><span class="ui-button">Continue</span><span class="ui-slider"><i></i></span><span class="ui-check"><i></i></span><span class="ui-field">Search</span></div>`;
}
