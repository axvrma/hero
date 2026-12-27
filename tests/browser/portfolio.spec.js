import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFile } from "node:fs/promises";
import { products } from "../../content/products.mjs";
import { featured } from "../../content/personal-folio.mjs";
import { enterpriseCases } from "../../content/enterprise.mjs";
import { hackathonProjects } from "../../content/hackathons.mjs";

test.use({ colorScheme: "dark" });

const routes = ["/", "/work", "/about"];
const redirects = JSON.parse(await readFile(".generated/redirects.json", "utf8"));
const axeTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const viewports = [[1920, 1080], [1440, 900], [1280, 800], [1024, 768], [768, 1024], [430, 932], [390, 844], [375, 812], [320, 812]];

test("header navigation opens Home, Work and About pages with the current page marked", async ({ page }) => {
  await page.goto("/");
  for (const [label, route] of [["Work", "/work"], ["About", "/about"], ["Home", "/"]]) {
    const nav = page.getByRole("navigation", { name: "Main navigation" });
    await expect(nav.getByRole("link")).toHaveText(["Home", "Work", "About"]);
    await nav.getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(new URL(route, "http://127.0.0.1:4173").href);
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
    await expect(page).toHaveURL(new URL(route, "http://127.0.0.1:4173").href);
    await expect(page.getByRole("button", { name: "Open menu" })).toHaveAttribute("aria-expanded", "false");
  }
  expect(errors).toEqual([]);
});

test("the fixed section rail tracks scrolling and provides local anchors on each page", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const rail = page.getByRole("navigation", { name: "Page sections" });
  expect(await rail.getByRole("link").evaluateAll((links) => links.map((link) => link.getAttribute("aria-label")))).toEqual(["Work", "Hackathons", "About", "FAQ"]);
  await expect(rail).toHaveCSS("position", "fixed");
  for (const [label, id] of [["Work", "work"], ["About", "about"], ["FAQ", "faq"]]) {
    const link = rail.getByRole("link", { name: label, exact: true });
    await link.click();
    await expect(page).toHaveURL(new RegExp(`/#${id}$`));
    await expect(page.locator(`#${id}`)).toBeFocused();
    await expect(link).toHaveAttribute("aria-current", "location");
  }
  await page.locator("#about").scrollIntoViewIfNeeded();
  await expect(rail.getByRole("link", { name: "About", exact: true })).toHaveAttribute("aria-current", "location");
  for (const [route, id, label] of [["/work", "products", "Products"], ["/about", "resume", "Résumé"]]) {
    await page.goto(route);
    await page.getByRole("navigation", { name: "Page sections" }).getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${route}#${id}$`));
    await expect(page.locator(`#${id}`)).toBeFocused();
  }
});

test("skip link and call to action are reachable by keyboard", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator(".hero-actions").getByRole("link", { name: /View selected work/ })).toBeFocused();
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

test("featured case links resolve to the right work chapters", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator(".case-card");
  await expect(cards).toHaveCount(featured.length);
  for (const item of featured) {
    const card = cards.filter({ hasText: item.title });
    await expect(card.getByRole("link", { name: /Read case study/ })).toHaveAttribute("href", `/work#${item.id}`);
  }
  await cards.first().getByRole("link", { name: /Read case study/ }).click();
  await expect(page).toHaveURL(/\/work#intelligent-invoice-processing$/);
  const details = page.locator("#details-intelligent-invoice-processing");
  await expect(details).toHaveJSProperty("open", true);
  await details.locator("summary").press("Enter");
  await expect(details).toHaveJSProperty("open", false);
  await page.goto("/work/lighthouse-agent");
  await expect(page.locator("#details-auditbench")).toHaveJSProperty("open", true);
});

test("selected work carousel supports controls, keyboard, touch scrolling and the hackathons anchor", async ({ page, browser, baseURL }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#work");
  const track = page.getByRole("region", { name: "Selected work", exact: true });
  const previous = page.getByRole("button", { name: "Previous case study" });
  const next = page.getByRole("button", { name: "Next case study" });
  const position = page.locator("[data-work-position]");
  await expect(previous).toBeDisabled();
  await next.click();
  await expect(position).toHaveText("02");
  await track.focus();
  await track.press("End");
  await expect(position).toHaveText("04");
  await expect(next).toBeDisabled();
  await track.press("ArrowLeft");
  await expect(position).toHaveText("03");
  await previous.click();
  await expect(position).toHaveText("02");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(position).toHaveText("02");
  await track.focus();
  await track.press("Home");
  await expect(position).toHaveText("01");
  // Dispatch actual touch gestures through Chromium's input protocol.
  const session = await page.context().newCDPSession(page);
  await track.scrollIntoViewIfNeeded();
  const bounds = await track.boundingBox();
  await session.send("Input.synthesizeScrollGesture", {
    x: bounds.x + bounds.width * .8, y: Math.max(100, bounds.y + 200),
    xDistance: -300, yDistance: 0, gestureSourceType: "touch", speed: 800,
  });
  await expect(position).toHaveText("02");
  await page.goto("/#hackathons");
  await expect(page.locator("#hackathons").getByRole("heading", { name: "Hackathons", exact: true })).toBeInViewport();
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: { width: 390, height: 844 } });
  const noScript = await context.newPage();
  await noScript.goto("/#hackathons");
  await expect(noScript.locator("#hackathons").getByRole("heading", { name: "Hackathons", exact: true })).toBeInViewport();
  await expect(noScript.locator(".featured-controls")).toBeHidden();
  await context.close();
});

test("enterprise history and independent project links are preserved", async ({ page }) => {
  await page.goto("/work");
  await expect(page.locator(".enterprise-entry")).toHaveCount(6);
  await expect(page.locator(".product-entry")).toHaveCount(7);
  await expect(page.locator(".archive-entry")).toHaveCount(10);
  for (const { id, title } of enterpriseCases) {
    const entry = page.locator(`#${id}`);
    await expect(entry.getByRole("heading", { name: title })).toBeVisible();
    await expect(entry.getByText("My contribution", { exact: true })).toBeVisible();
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
          headingFontLoaded: [...document.fonts].some(({ family, status }) => family === "Manrope" && status === "loaded"),
        };
      }), `${route} at ${width}×${height}`).toEqual({ width, fontFailures: 0, bodyFontLoaded: true, headingFontLoaded: true });
      const clipped = await page.locator(".case-copy, .secondary-card, .article-card, .contact-card").evaluateAll((nodes) =>
        nodes.filter((node) => node.scrollWidth > node.clientWidth + 1).map((node) => node.id || node.className));
      expect(clipped, `${route} clipped content at ${width}px`).toEqual([]);
    }
    if (width < 810) await expect(page.getByRole("button", { name: "Open menu" })).toBeVisible();
    else await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
  }
  for (const path of ["/work#configuration-driven-ui", "/about#story-first-program", "/work#atlas", "/work#design-spec-generator"]) {
    await page.setViewportSize({ width: 320, height: 812 });
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(320);
  }
});

test("site meets tested Axe checks at desktop and mobile widths", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(route);
      const results = await new AxeBuilder({ page }).withTags(axeTags).analyze();
      expect(results.violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)]), `${width} ${route}`).toEqual([]);
    }
  }
});

test("accordion opens a single answer, article opens a dialog, and carousel responds", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const faq = page.locator(".accordion details");
  await expect(faq.first()).toHaveJSProperty("open", true);
  await faq.nth(1).locator("summary").press("Enter");
  await expect(faq.nth(1)).toHaveJSProperty("open", true);
  await expect(faq.first()).toHaveJSProperty("open", false);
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
  await page.getByRole("button", { name: "Next recognition" }).click();
  await expect.poll(() => page.locator("[data-carousel]").evaluate((node) => node.scrollLeft)).toBeGreaterThan(0);
});

test("real scrolling reveals sections, and motion can be paused", async ({ page }) => {
  await page.goto("/");
  const card = page.locator(".service-card").last();
  await expect(card).not.toHaveClass(/revealed/);
  await card.scrollIntoViewIfNeeded();
  await expect(card).toHaveClass(/revealed/);
  const motion = page.getByRole("button", { name: "Pause motion" });
  await motion.click();
  await expect(page.getByRole("button", { name: "Resume motion" })).toHaveAttribute("aria-pressed", "true");
  expect(await page.locator(".case-card").first().evaluate((node) => getComputedStyle(node).transitionDuration)).toBe("0s");
  expect(await page.locator(".employer-track").evaluate((node) => getComputedStyle(node).animationName)).toBe("none");
  await page.getByRole("button", { name: "Resume motion" }).click();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.locator(".service-card").last()).toHaveCSS("opacity", "1");
});

test("native no-script content, real certificate and résumé remain usable", async ({ browser, page, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false, baseURL, viewport: { width: 390, height: 844 } });
  const staticPage = await context.newPage();
  await staticPage.goto("/");
  await staticPage.getByRole("navigation", { name: "Page sections" }).getByRole("link", { name: "FAQ", exact: true }).click();
  await expect(staticPage).toHaveURL(/#faq$/);
  await staticPage.locator(".accordion details").last().locator("summary").click();
  await expect(staticPage.getByText(/Connect with me through LinkedIn/)).toBeVisible();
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
  const regions = page.locator('[data-demo="regions"]');
  await regions.locator("summary").click();
  await regions.getByLabel("Highlands", { exact: true }).check();
  await expect(regions.getByLabel("Access notes", { exact: true })).toBeVisible();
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
