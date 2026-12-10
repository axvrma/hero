import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { runInNewContext } from "node:vm";
import { analyticsTag } from "../scripts/lib/analytics.mjs";

const id = "G-TEST123456";
const origin = "https://portfolio.example";
const production = { CONTEXT: "production", GA_MEASUREMENT_ID: id };
const source = await readFile(new URL("../public/analytics.js", import.meta.url), "utf8");

test("GA4 is opt-in and restricted to HTTPS production builds", () => {
  assert.equal(analyticsTag(origin, {}), "");
  for (const CONTEXT of [undefined, "dev", "deploy-preview", "branch-deploy"]) {
    assert.equal(analyticsTag(origin, { ...production, CONTEXT }), "");
  }
  for (const url of ["", "http://portfolio.example", "https://localhost", "https://127.0.0.1", "https://[::1]"]) {
    assert.equal(analyticsTag(url, production), "");
  }
  assert.match(analyticsTag(origin, production), /defer src="\/analytics.js"/);
  assert.match(analyticsTag(origin, production), /data-measurement-id="G-TEST123456"/);
  assert.match(analyticsTag(origin, production), /data-origin="https:\/\/portfolio.example"/);
  assert.throws(() => analyticsTag(origin, { ...production, GA_MEASUREMENT_ID: 'G-123"><script>' }), /GA_MEASUREMENT_ID/);
  assert.throws(() => analyticsTag(origin, { ...production, GA_MEASUREMENT_ID: "GTM-123456" }), /GA4/);
});

function browser({ actualOrigin = origin, disabled = false, measurementId = id } = {}) {
  const scripts = [];
  const bootstrap = { dataset: { measurementId, origin } };
  const window = { [`ga-disable-${id}`]: disabled };
  const context = {
    window, location: { origin: actualOrigin },
    document: {
      getElementById: () => bootstrap,
      createElement: () => ({}),
      head: { append: (script) => scripts.push(script) },
    },
  };
  return { context, window, scripts };
}

test("bootstrap initializes GA4 once with nonblocking loading and advertising signals off", () => {
  const { context, window, scripts } = browser();
  runInNewContext(source, context);
  runInNewContext(source, context);
  assert.equal(scripts.length, 1);
  assert.equal(scripts[0].async, true);
  assert.equal(scripts[0].src, `https://www.googletagmanager.com/gtag/js?id=${id}`);
  const commands = JSON.parse(JSON.stringify(window.dataLayer.map((args) => Array.from(args))));
  assert.equal(commands.length, 2);
  assert.equal(commands[0][0], "js");
  assert.deepEqual(commands[1], ["config", id, {
    allow_google_signals: false, allow_ad_personalization_signals: false,
  }]);
});

test("production artifacts cannot track on a different host, with an invalid ID, or after GA opt-out", () => {
  for (const options of [
    { actualOrigin: "http://127.0.0.1:4173" },
    { actualOrigin: "https://deploy-preview-1.example" },
    { measurementId: "GTM-123456" },
    { disabled: true },
  ]) {
    const { context, window, scripts } = browser(options);
    runInNewContext(source, context);
    assert.equal(scripts.length, 0);
    assert.equal(window.dataLayer, undefined);
  }
});
