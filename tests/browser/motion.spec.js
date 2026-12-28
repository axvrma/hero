import { test, expect } from "@playwright/test";

const current = (page) => page.locator(".fields .current strong").textContent();

test("the hero builds one field after another, and a field builds its own object", async ({ page }) => {
  await page.goto("/");
  expect(await current(page)).toBe("Ideas");
  await page.locator("[data-field]").nth(4).hover();
  await expect.poll(() => current(page), { timeout: 8000 }).toBe("Media");
  await page.waitForTimeout(3500);
  expect(await current(page), "stays while it is pointed at").toBe("Media");
  await page.mouse.move(5, 300);
  await expect.poll(() => current(page), { timeout: 8000 }).toBe("Interfaces");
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
  await page.waitForTimeout(4600);
  expect(await current(page), "the hero does not cycle").toBe("Ideas");
  await expect(page.locator("[data-bench]")).not.toHaveClass(/touring/);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(page.locator("html")).toHaveClass(/motion/);
});

test("the hero falls back to a still image without WebGL", async ({ page }) => {
  await page.addInitScript(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator("[data-pieces]")).toBeHidden();
  const still = page.locator("[data-pieces-still]");
  await expect(still).toBeVisible();
  await expect.poll(() => still.evaluate((image) => image.naturalWidth)).toBe(1600);
  expect(errors).toEqual([]);
});
