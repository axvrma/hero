import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { products } from "../../content/products.mjs";
import { caseCards } from "../../content/case-cards.mjs";
import { enterpriseCases } from "../../content/enterprise.mjs";
import { hackathonProjects } from "../../content/hackathons.mjs";

const routes = ["/", "/work", "/about"];
const redirects = JSON.parse(await readFile(".generated/redirects.json", "utf8"));
const viewports = [[1920, 1080], [1440, 900], [1280, 800], [1024, 768], [768, 1024], [430, 932], [390, 844], [375, 812], [320, 812]];

test("header navigation opens Home, Work and About pages with the current page marked", async ({ page }) => {
  await page.goto("/");
  for (const [label, route] of [["Work", "/work"], ["About", "/about"], ["Home", "/"]]) {
    const nav = page.getByRole("navigation", { name: "Main navigation" });
    await expect(nav.getByRole("link")).toHaveText(["Home", "Work", "About"]);
    await nav.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(route);
    await expect(page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: label, exact: true })).toHaveAttribute("aria-current", "page");
  }
});

test("mobile menu supports keyboard, Escape and page navigation without fragment errors", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const button = page.getByRole("button", { name: "Open menu" });
  await button.focus();
  await page.keyboard.press("Enter");
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  await expect(nav.getByRole("link")).toHaveText(["Home", "Work", "About"]);
  await page.keyboard.press("Escape");
  await expect(button).toBeFocused();
  await expect(nav).toHaveCount(0);
  for (const [label, route] of [["Work", "/work"], ["About", "/about"], ["Home", "/"]]) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(route);
    await expect(page.getByRole("button", { name: "Open menu" })).toHaveAttribute("aria-expanded", "false");
  }
  expect(errors).toEqual([]);
});

test("the sticky section bar links to every chapter of the Work and About pages", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [route, chapters] of [["/work", ["enterprise", "products", "experiments", "archive"]], ["/about", ["story", "approach", "workshop", "resume"]]]) {
    await page.goto(route);
    const bar = page.getByRole("navigation", { name: "Page sections" });
    expect(await bar.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("href")))).toEqual(chapters.map((id) => `#${id}`));
    for (const id of chapters) {
      await bar.locator(`[href="#${id}"]`).click();
      await expect(page).toHaveURL(`${route}#${id}`);
      await expect(page.locator(`#${id}`)).toBeFocused();
      await expect(page.locator(`#${id}`).getByRole("heading", { level: 2 }).filter({ visible: true }).first()).toBeInViewport();
      await expect(bar).toBeInViewport();
    }
  }
});

test("skip link and call to action are reachable by keyboard", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator(".hero").getByRole("link", { name: "See the work" })).toBeFocused();
});

test("the generated sitemap and all legacy routes resolve", async ({ request }) => {
  const manifest = JSON.parse(await readFile(".generated/routes.json", "utf8"));
  expect(manifest.map(({ path }) => path)).toEqual(routes);
  const documents = new Map(await Promise.all(routes.map(async (path) => {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(200);
    return [path, await response.text()];
  })));
  const canonical = documents.get("/").match(/rel="canonical" href="([^"]+)"/)?.[1];
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => url))
    .toEqual(canonical ? routes.map((route) => new URL(route, canonical).href) : []);
  expect(redirects).toHaveLength(72);
  for (const [from, to] of redirects) {
    const response = await request.get(from, { maxRedirects: 0 });
    expect(response.status(), from).toBe(301);
    expect(response.headers().location, from).toBe(to);
    const [path, anchor] = to.split("#");
    expect(documents.has(path), from).toBe(true);
    if (anchor) expect(documents.get(path), from).toContain(`id="${anchor}"`);
  }
  const campaign = await request.get("/work/lighthouse-agent?ref=portfolio", { maxRedirects: 0 });
  expect(campaign.headers().location).toBe("/work?ref=portfolio#auditbench");
  expect((await request.get("/does-not-exist")).status()).toBe(404);
});

test("home links open the matching story on the Work page", async ({ page }) => {
  await page.goto("/");
  const bench = page.locator("[data-bench]");
  for (const { id, name } of products) {
    const button = bench.getByRole("button", { name: new RegExp(`^${name}`) });
    await button.click();
    await expect(button).toHaveAttribute("aria-expanded", "true");
    await expect(bench.locator(".bench-panel:visible")).toHaveCount(1);
    await expect(bench.getByRole("link", { name: `How I built it: ${name}`, exact: true })).toHaveAttribute("href", `/work#${id}`);
  }
  await page.getByRole("link", { name: "Read the case: Invoices that enter themselves." }).click();
  await expect(page).toHaveURL("/work#intelligent-invoice-processing");
  await expect(page.getByRole("heading", { name: "Intelligent Invoice Processing" })).toBeInViewport();
  await page.goto("/work/lighthouse-agent");
  const story = page.locator("#details-auditbench");
  await expect(story).toHaveJSProperty("open", true);
  await story.locator("summary").press("Enter");
  await expect(story).toHaveJSProperty("open", false);
});

test("card galleries scroll by button, and hide the buttons when every card fits", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/about#story");
  const gallery = page.getByRole("region", { name: "Career story" });
  const previous = page.getByRole("button", { name: "Previous chapter" });
  const next = page.getByRole("button", { name: "Next chapter" });
  await expect(previous).toBeDisabled();
  await next.click();
  await expect.poll(() => gallery.evaluate((node) => node.scrollLeft)).toBeGreaterThan(200);
  await expect(previous).toBeEnabled();
  await previous.click();
  await expect.poll(() => gallery.evaluate((node) => node.scrollLeft)).toBe(0);
  await gallery.evaluate((node) => node.scrollTo({ left: node.scrollWidth, behavior: "instant" }));
  await expect(next).toBeDisabled();
  await page.setViewportSize({ width: 1600, height: 900 });
  await page.goto("/#hackathons");
  await expect(page.getByRole("button", { name: "Next hackathon project" })).toBeHidden();
});

test("enterprise history and independent project links are preserved", async ({ page }) => {
  await page.goto("/work");
  await expect(page.locator(".enterprise-entry")).toHaveCount(6);
  await expect(page.locator(".product-entry")).toHaveCount(7);
  await expect(page.locator(".archive-entry")).toHaveCount(10);
  for (const { id, title } of enterpriseCases) {
    const entry = page.locator(`#${id}`);
    await expect(entry.getByRole("heading", { name: title })).toBeVisible();
    await expect(entry.locator(".story-card")).toHaveCount(caseCards[id].length);
    await expect(entry.getByText("My part", { exact: true })).toBeVisible();
  }
  for (const { id, live, source } of [...products, ...hackathonProjects]) {
    const entry = page.locator(`#${id}`);
    await expect(entry.getByRole("link", { name: /^Source code:/ })).toHaveAttribute("href", new URL(source).href);
    await expect(entry.locator(`a[href="${new URL(live).href}"]`).first()).toBeVisible();
  }
  await expect(page.locator("#boxbay-ai")).toContainText("Independent prototype");
  await expect(page.locator("#boxbay-ai")).toContainText("hypothetical");
});

test("all nine viewports keep every page responsive with readable content and local fonts", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [width, height] of viewports) {
    await page.setViewportSize({ width, height });
    for (const route of routes) {
      await page.goto(route);
      expect(await page.evaluate(async () => {
        await document.fonts.ready;
        return {
          width: document.documentElement.scrollWidth,
          fontFailures: [...document.fonts].filter(({ status }) => status === "error").length,
          bodyFontLoaded: [...document.fonts].some(({ family, status }) => family === "Inter" && status === "loaded"),
        };
      }), `${route} at ${width}×${height}`).toEqual({ width, fontFailures: 0, bodyFontLoaded: true });
      const spare = await page.locator(".sub-nav div").evaluateAll(([bar]) => (bar ? bar.clientWidth - bar.scrollWidth : 0));
      expect(spare, `${route} section bar fits at ${width}px`).toBeGreaterThanOrEqual(0);
      const clipped = await page.locator(".card-copy, .chapter, .cell, .fields a, .bench-panel, .disclosure-body, .resume-document").evaluateAll((nodes) =>
        nodes.filter((node) => node.scrollWidth > node.clientWidth + 1).map((node) => node.id || node.className));
      expect(clipped, `${route} clipped content at ${width}px`).toEqual([]);
    }
    if (width < 834) await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
    else await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
  }
  for (const path of ["/work#configuration-driven-ui", "/about#story-first-program", "/work#atlas", "/work#design-spec-generator"]) {
    await page.setViewportSize({ width: 320, height: 812 });
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(320);
  }
});

test("case study and product story carousels move one card at a time", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [id, name] of [["intelligent-invoice-processing", "Intelligent Invoice Processing"], ["servio", "Servio"]]) {
    await page.goto(`/work#${id}`);
    const gallery = page.getByRole("region", { name: `${name} in 5 cards` });
    const next = page.getByRole("button", { name: `Next card about ${name}`, exact: true });
    const second = gallery.locator(".story-card").nth(1);
    await next.click();
    await expect(second).toBeInViewport({ ratio: .95 });
    for (let step = 0; step < 3; step += 1) {
      const from = await gallery.evaluate((node) => node.scrollLeft);
      await next.click();
      await expect.poll(() => gallery.evaluate((node) => node.scrollLeft)).toBeGreaterThan(from);
    }
    await expect(next).toBeDisabled();
    await expect(gallery.locator(".story-card").last()).toBeInViewport({ ratio: .95 });
  }
});

test("articles open in a dialog once one is readable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  // Production omits Writing until an article is approved; review builds include drafts.
  const article = page.locator("[data-article]").first();
  if (await article.count()) {
    await article.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog.locator(".reading-body")).not.toBeEmpty();
    await page.keyboard.press("Escape");
    await expect(article).toBeFocused();
  } else {
    await expect(page.locator(".writing")).toHaveCount(0);
  }
});

test("native no-script content, real certificate and résumé remain usable", async ({ browser, page, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: { width: 390, height: 844 } });
  const staticPage = await context.newPage();
  await staticPage.goto("/");
  await expect(staticPage.locator("noscript img.pieces, .hero > img.pieces:visible").first()).toBeAttached();
  await expect(staticPage.locator(".bench-panel:visible")).toHaveCount(8);
  await expect(staticPage.locator(".honours li").last()).toHaveCSS("opacity", "1");
  await staticPage.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Work" }).click();
  await expect(staticPage.locator("#intelligent-invoice-processing").getByText("My part", { exact: true })).toBeVisible();
  await context.close();
  await page.goto("/about#resume");
  await expect(page.getByRole("button", { name: "Print or save PDF" })).toBeVisible();
  await page.getByRole("link", { name: "Expand certificate" }).click();
  await expect(page.getByRole("dialog", { name: "Expanded photograph" })).toBeVisible();
  await expect(page.getByRole("dialog").getByRole("img")).toHaveAttribute("src", /iit-guwahati.*redacted.webp$/);
  await page.getByRole("button", { name: "Close image" }).click();
  await expect(page.getByRole("link", { name: "Expand certificate" })).toBeFocused();
});

test("engineering demos work at 320px and résumé printing isolates career content", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 812 });
  await page.goto("/work#dynamic-shipment-workflows");
  const shipment = page.locator('[data-demo="shipment"]');
  await shipment.locator("summary").click();
  await shipment.getByLabel("Temperature-controlled freight", { exact: true }).check();
  await expect(shipment.getByLabel(/Check temperature range/)).toBeVisible();
  await shipment.getByLabel(/Check temperature range/).check();
  await expect(shipment.getByRole("status")).toContainText("1 of 3");
  await page.goto("/work#configuration-driven-ui");
  const regions = page.locator('[data-demo="regions"]');
  await regions.locator("summary").click();
  await regions.getByLabel("Highlands", { exact: true }).check();
  await expect(regions.getByLabel("Access notes", { exact: true })).toBeVisible();
  await page.goto("/work#life-calculator");
  const life = page.locator('[data-demo="life"]');
  await life.locator("summary").click();
  await life.getByLabel("Starting date").fill("2000-01-01");
  await life.getByRole("button", { name: "Calculate elapsed time" }).click();
  await expect(life.getByRole("status")).toContainText("Elapsed time calculated");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.goto("/about#story-first-program");
  const calculator = page.locator('[data-demo="calculator"]');
  await calculator.locator("summary").click();
  await calculator.getByLabel("Expression").fill("2 + 3 × 4");
  await calculator.getByRole("button", { name: "Calculate", exact: true }).click();
  await expect(calculator.locator("output")).toHaveText("Result: 14");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".resume-print-heading")).toBeVisible();
  await expect(page.locator(".resume-print-heading")).toContainText("Abhishek Verma");
  await expect(page.locator(".site-header")).toBeHidden();
  await expect(page.locator("#story")).toBeHidden();
  await expect(page.locator(".resume .actions")).toBeHidden();
  await expect(page.locator(".resume")).toBeVisible();
});

test("built pages use local images and do not produce console errors", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (entry) => { if (entry.type() === "error") errors.push(entry.text()); });
  for (const path of routes) {
    await page.goto(path);
    const broken = await page.locator("img").evaluateAll(async (images) => {
      await Promise.allSettled(images.map((image) => {
        image.loading = "eager";
        return image.decode();
      }));
      return images.filter((image) => !image.naturalWidth || new URL(image.currentSrc).origin !== location.origin).map((image) => image.src);
    });
    expect(broken, path).toEqual([]);
  }
  expect(errors).toEqual([]);
});
