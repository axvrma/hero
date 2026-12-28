import { test, expect } from "@playwright/test";

const progress = (page, selector) => page.locator(selector).evaluate((node) => Number(getComputedStyle(node).getPropertyValue("--p")));
const scrollThrough = (page, selector, amount) => page.locator(selector).evaluate((node, share) => {
  const { top, height } = node.getBoundingClientRect();
  scrollTo({ top: top + scrollY + (height - innerHeight) * share, behavior: "instant" });
}, amount);

test("pinned scenes hold still while scrolling drives them from start to finish", async ({ page }) => {
  await page.goto("/");
  for (const scene of [".hero", ".scene-invoice", ".scene-atlas", ".scene-vibes", ".scene-envision", ".scene-portrait"]) {
    for (const amount of [0, .5, 1]) {
      await scrollThrough(page, scene, amount);
      await expect.poll(() => progress(page, scene), `${scene} at ${amount}`).toBeCloseTo(amount, 1);
      const top = await page.locator(`${scene} > .stage`).evaluate((node) => Math.abs(node.getBoundingClientRect().top));
      expect(top, `${scene} stays pinned`).toBeLessThan(2);
    }
  }
  await expect(page.locator(".ledger .posted")).toHaveCSS("opacity", "1");
});

test("pinned scenes fit short windows, and unpin on a phone held sideways", async ({ page }) => {
  for (const [width, height] of [[1366, 640], [1280, 720], [375, 667], [320, 568]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    for (const [scene, parts] of [[".hero", ".hero-name, .hero .actions"], [".scene-invoice", ".title, .invoice-art, .fine"], [".scene-atlas", ".title, .laptop"], [".scene-envision", ".title, .prompt"], [".scene-portrait", ".portrait-copy .actions"]]) {
      const share = scene === ".hero" ? 0 : 1;
      await scrollThrough(page, scene, share);
      await expect.poll(() => progress(page, scene)).toBeCloseTo(share, 2);
      const outside = await page.locator(scene).locator(parts).evaluateAll((nodes) => nodes
        .map((node) => ({ name: node.className, top: node.getBoundingClientRect().top, bottom: node.getBoundingClientRect().bottom }))
        .filter(({ top, bottom }) => top < 43 || bottom > innerHeight + 1));
      expect(outside, `${scene} at ${width}×${height}`).toEqual([]);
    }
  }
  await page.setViewportSize({ width: 844, height: 390 });
  await expect(page.locator("html")).not.toHaveClass(/motion/);
});

test("scrolling reveals content, and motion can be paused and resumed", async ({ page }) => {
  await page.goto("/");
  const item = page.locator(".honours li").last();
  await expect(item).not.toHaveClass(/revealed/);
  await item.scrollIntoViewIfNeeded();
  await expect(item).toHaveClass(/revealed/);
  await expect(item).toHaveCSS("opacity", "1");
  await page.getByRole("button", { name: "Pause motion" }).click();
  await expect(page.getByRole("button", { name: "Resume motion" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".ui-toggle i")).toHaveCSS("animation-play-state", "paused");
  await expect(item).toHaveCSS("transition-duration", "0s");
  await page.getByRole("button", { name: "Resume motion" }).click();
  await expect(page.locator(".ui-toggle i")).toHaveCSS("animation-play-state", "running");
});

test("reduced motion shows every scene in its finished state, and follows a live change", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const height = () => page.locator(".scene-envision").evaluate((node) => node.offsetHeight / innerHeight);
  expect(await height()).toBeLessThan(2);
  await expect(page.locator(".scene-envision .stage")).toHaveCSS("position", "relative");
  await expect(page.locator(".honours li").last()).toHaveCSS("opacity", "1");
  await expect(page.locator(".statement [data-word]").first()).toHaveCSS("color", "rgb(255, 255, 255)");
  await expect(page.locator(".rocket")).toHaveCSS("opacity", "1");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(height).toBeGreaterThan(2.9);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(height).toBeLessThan(2);
});

test("the hero falls back to a still image without WebGL", async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  await page.goto("/");
  await expect(page.locator("[data-yard]")).toBeHidden();
  const still = page.locator("[data-yard-still]");
  await expect(still).toBeVisible();
  await expect.poll(() => still.evaluate((image) => image.naturalWidth)).toBe(1600);
});
