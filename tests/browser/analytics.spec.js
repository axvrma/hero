import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { analyticsTag } from "../../scripts/lib/analytics.mjs";

test("GA4 loads and can send collection requests under the deployment CSP", async ({ page, request }) => {
  const response = await request.get("/");
  const csp = response.headers()["content-security-policy"];
  expect(csp).not.toMatch(/unsafe-inline|unsafe-eval/);
  const script = await readFile("public/analytics.js", "utf8");
  const id = "G-TEST123456";
  const violations = [];
  const errors = [];
  const requests = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.exposeFunction("recordCspViolation", (uri) => violations.push(uri));
  await page.addInitScript(() => {
    document.addEventListener("securitypolicyviolation", (event) => window.recordCspViolation(event.blockedURI));
  });
  // A sandbox production origin and a fake Google script: no events reach Google.
  await page.route("https://portfolio.example/**", async (route) => {
    const path = new URL(route.request().url()).pathname;
    if (path === "/analytics.js") {
      await route.fulfill({ contentType: "application/javascript", body: script });
    } else {
      await route.fulfill({ headers: { "content-type": "text/html", "content-security-policy": csp }, body:
        `<!doctype html><html><head><title>Analytics verification</title>${analyticsTag("https://portfolio.example", { CONTEXT: "production", GA_MEASUREMENT_ID: id })}</head><body><a href="#work">Work</a><section id="work">Work</section></body></html>` });
    }
  });
  await page.route(/https:\/\/(www\.googletagmanager\.com|[^/]+\.google-analytics\.com|www\.google\.com)\//, async (route) => {
    const url = route.request().url();
    requests.push(url);
    await route.fulfill({ contentType: "application/javascript", headers: { "access-control-allow-origin": "*" }, body:
      url.includes("/gtag/js") ? `window.googleTagLoaded = true; Promise.all([
        fetch("https://region1.google-analytics.com/g/collect"),
        fetch("https://www.googletagmanager.com/test"),
        fetch("https://www.google.com/test")
      ]).then(() => { window.collectionAllowed = true; });` : "" });
  });
  await page.goto("https://portfolio.example/work?utm_source=verification");
  await expect.poll(() => page.evaluate(() => window.collectionAllowed)).toBe(true);
  const commands = await page.evaluate(() => window.dataLayer.map((args) => Array.from(args)));
  expect(commands.filter(([command]) => command === "config")).toEqual([["config", id, {
    allow_google_signals: false, allow_ad_personalization_signals: false,
  }]]);
  await page.getByRole("link", { name: "Work" }).click();
  expect(await page.evaluate(() => window.dataLayer.length)).toBe(2);
  expect(requests.filter((url) => url.includes("/gtag/js"))).toHaveLength(1);
  expect(requests).toContain("https://region1.google-analytics.com/g/collect");
  expect(violations).toEqual([]);
  expect(errors).toEqual([]);
});

test("local production previews do not initialize analytics on any page", async ({ page }) => {
  const requests = [];
  await page.route(/https:\/\/[^/]*google[^/]*\//, async (route) => {
    requests.push(route.request().url());
    await route.abort();
  });
  for (const path of ["/", "/work", "/about", "/missing-page"]) {
    await page.goto(path);
    await expect(page.locator("h1")).toBeVisible();
    expect(await page.evaluate(() => typeof window.gtag)).toBe("undefined");
  }
  expect(requests).toEqual([]);
});
