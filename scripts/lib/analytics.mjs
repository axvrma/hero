import { escape } from "./content.mjs";

// IDs are public configuration, never credentials. Preview builds must not track.
export function analyticsTag(origin, env = process.env) {
  const id = env.GA_MEASUREMENT_ID?.trim();
  if (!id) return "";
  if (!/^G-[A-Z0-9]+$/.test(id))
    throw Error("GA_MEASUREMENT_ID must be a GA4 measurement ID (G-XXXXXXXXXX).");
  if (env.CONTEXT !== "production" || !origin) return "";
  const url = new URL(origin);
  if (url.protocol !== "https:" || /^(localhost|127\.|\[::1\])/.test(url.hostname)) return "";
  return `<script id="google-analytics" defer src="/analytics.js" data-measurement-id="${escape(id)}" data-origin="${escape(url.origin)}"></script>`;
}
