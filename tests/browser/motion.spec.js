import { test, expect } from "@playwright/test";

test("the hero dots slide, and hold still when motion is paused", async ({ page }) => {
  await page.goto("/");
  const plot = page.locator(".hero .plot");
  const picture = () => plot.evaluate((canvas) => canvas.toDataURL());
  const first = await picture();
  await expect.poll(async () => await picture() === first).toBe(false);
  await page.getByRole("button", { name: "Pause motion" }).click();
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(200);
  const still = await picture();
  await page.waitForTimeout(400);
  expect(await picture() === still, "the hero holds still").toBe(true);
});

test("the hero fits its first window", async ({ page }) => {
  for (const [width, height, last] of [[1440, 900, ".fields"], [1280, 720, ".fields"], [1366, 640, ".fields"], [390, 844, ".actions"], [375, 667, ".actions"]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const { bottom, right } = await page.locator(`.hero ${last}`).evaluate((node) => node.getBoundingClientRect().toJSON());
    expect(bottom, `${last} at ${width}×${height}`).toBeLessThanOrEqual(height);
    expect(right).toBeLessThanOrEqual(width);
  }
});

test("the bench tours itself until someone picks a product", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const bench = page.locator("[data-bench]");
  const open = () => bench.locator('button[aria-expanded="true"] > span').first().textContent();
  await bench.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
  await expect(bench).toHaveClass(/touring/);
  await expect.poll(open, { timeout: 9000 }).toBe("Vibes");
  await bench.getByRole("button", { name: /^Prism/ }).click();
  await expect(bench).not.toHaveClass(/touring/);
  expect(await open()).toBe("Prism");
});

test("scrolling reveals content, and motion can be paused and resumed", async ({ page }) => {
  await page.goto("/");
  const item = page.locator(".honours li").last();
  await expect(item).not.toHaveClass(/revealed/);
  await item.scrollIntoViewIfNeeded();
  await expect(item).toHaveClass(/revealed/);
  await expect(item).toHaveCSS("opacity", "1");
  const plot = page.locator(".site-footer .plot");
  const picture = () => plot.evaluate((canvas) => canvas.toDataURL());
  await plot.scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: "Pause motion" }).click();
  await expect(page.getByRole("button", { name: "Resume motion" })).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(200);
  const still = await picture();
  await page.waitForTimeout(400);
  expect(await picture() === still, "plots hold still").toBe(true);
  await expect(item).toHaveCSS("transition-duration", "0s");
  await page.getByRole("button", { name: "Resume motion" }).click();
  await expect.poll(async () => await picture() === still).toBe(false);
});

test("reduced motion shows everything at rest, and follows a live change", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).not.toHaveClass(/motion/);
  await expect(page.locator(".honours li").last()).toHaveCSS("opacity", "1");
  const picture = () => page.locator(".hero .plot").evaluate((canvas) => canvas.toDataURL());
  const still = await picture();
  await page.waitForTimeout(400);
  expect(await picture() === still, "the hero is drawn and at rest").toBe(true);
  await expect(page.locator("[data-bench]")).not.toHaveClass(/touring/);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("html")).toHaveClass(/motion/);
});

test("the artwork is optional: every page works without canvas", async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const route of ["/", "/work", "/about"]) {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  }
  expect(errors).toEqual([]);
});

// One fresh page each: the site reloads itself when this setting changes on an open page.
for (const reducedMotion of ["no-preference", "reduce"]) {
  test(`the artwork takes its colors even when styles arrive after the script (motion: ${reducedMotion})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion });
    await page.route("/", async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, body: (await response.text()).replace('<link rel="stylesheet"', '<link media="print" rel="stylesheet"') });
    });
    await page.goto("/");
    await page.waitForTimeout(300);
    await page.locator('link[rel="stylesheet"]').evaluate((link) => { link.media = "all"; });
    // Average the drawn pixels: blue clearly leads, where the canvas default is black.
    await expect.poll(() => page.locator(".hero .plot").evaluate((canvas) => {
      const { data } = canvas.getContext("2d").getImageData(0, 0, canvas.width, canvas.height);
      let [blue, drawn] = [0, 0];
      for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 60) { blue += data[i + 2]; drawn += 1; }
      return drawn ? blue / drawn : 0;
    })).toBeGreaterThan(150);
  });
}

test("the wheel scrolls the page when it is over a carousel", async ({ page }) => {
  for (const [route, id] of [["/", "hackathon-gallery"], ["/about", "story-gallery"], ["/work", "cards-atlas"]]) {
    await page.goto(route);
    await page.locator("details").evaluateAll((all) => all.forEach((node) => { node.open = true; }));
    await page.waitForTimeout(600);
    const spare = await page.locator("[data-gallery]").evaluateAll((all) => all.map((node) => node.scrollHeight - node.clientHeight));
    expect(Math.max(...spare), `${route} vertical overflow`).toBeLessThanOrEqual(0);
    const gallery = page.locator(`#${id}`);
    await gallery.evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
    await gallery.hover();
    const before = await page.evaluate(() => scrollY);
    await page.mouse.wheel(0, 240);
    await expect.poll(() => page.evaluate(() => scrollY), route).toBeGreaterThan(before + 200);
    expect(await gallery.evaluate((node) => node.scrollTop)).toBe(0);
  }
});
