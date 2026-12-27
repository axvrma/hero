import { test, expect } from "@playwright/test";
import { hackathonProjects } from "../../content/hackathons.mjs";
import { deployedProjects } from "../../content/deployments.mjs";

test("the playground exposes all deployed sites and preserves desktop downloads and simulation scope", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const hackathons = page.locator(".home-hackathons");
  await expect(hackathons.getByRole("heading", { name: "Hackathons", exact: true })).toHaveAttribute("id", "home-hackathons-title");
  await expect(hackathons.locator(".hackathon-entry")).toHaveCount(3);
  for (const { id, name, live, source } of hackathonProjects) {
    const card = hackathons.locator(`#${id}`);
    await expect(card.getByRole("heading", { name, exact: true })).toBeVisible();
    await expect(card.getByRole("link", { name: `Live demo: ${name}`, exact: true })).toHaveAttribute("href", new URL(live).href);
    await expect(card.getByRole("link", { name: `Source code: ${name}`, exact: true })).toHaveAttribute("href", new URL(source).href);
  }
  await expect(page.locator("#playground .deployment-tile")).toHaveCount(6);
  await page.getByRole("link", { name: "Explore all 12 live projects" }).click();
  await expect(page).toHaveURL(/\/work#deployed$/);
  const links = page.locator("#deployed .deployment-tile");
  await expect(links).toHaveCount(12);
  for (const { name, url } of deployedProjects) {
    await expect(links.filter({ has: page.getByRole("heading", { name, exact: true }) })).toHaveAttribute("href", new URL(url).href);
  }
  await expect(page.locator("#auditbench").getByRole("link", { name: "Download app: Auditbench" })).toHaveAttribute("href", "https://github.com/axvrma/auditbench/releases/latest");
  await expect(page.locator("#auditbench").getByRole("link", { name: "Product website: Auditbench" })).toHaveAttribute("href", "https://auditbench.axvrma.com/");
  await expect(page.locator("#boxbay-ai")).toContainText("hypothetical");
  await expect(page.locator("#boxbay-ai").getByRole("link", { name: "Explore simulation: BoxBay AI" })).toHaveAttribute("href", "https://boxbay-ai.axvrma.com/");
});

test("motion feedback works and remains static when paused or reduced", async ({ page }) => {
  await page.goto("/");
  const first = page.locator("#playground .deployment-tile").first();
  await first.scrollIntoViewIfNeeded();
  await expect(first).toHaveClass(/revealed/);
  await first.hover();
  await expect.poll(async () => first.evaluate((node) => getComputedStyle(node).transform)).not.toBe("none");
  await page.getByRole("button", { name: "Pause motion" }).click();
  await first.hover();
  await expect(first).toHaveCSS("transform", "none");
  await expect(first).toHaveCSS("transition-duration", "0s");
  const article = page.locator("[data-article]").first();
  if (await article.count()) {
    await article.click();
    await expect(page.locator(".reading-dialog")).toBeVisible();
    await expect(page.locator(".reading-dialog")).toHaveCSS("animation-name", "none");
    await expect(page.locator(".reading-dialog")).toHaveCSS("opacity", "1");
    await page.keyboard.press("Escape");
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await first.hover();
  await expect(first).toHaveCSS("transform", "none");
  await expect(page.locator(".hero-copy")).toHaveCSS("animation-name", "none");
  await page.locator(".accordion details").nth(1).locator("summary").click();
  await expect(page.locator(".accordion details").nth(1)).toHaveJSProperty("open", true);
});

test("the ambient background stays fixed on every page and respects motion preferences", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const route of ["/", "/work", "/about"]) {
    await page.goto(route);
    const background = page.locator(".ambient-background");
    const wave = page.locator(".ambient-wave-primary");
    await expect(background).toHaveAttribute("aria-hidden", "true");
    await expect(background).toHaveCSS("position", "fixed");
    await expect(background).toHaveCSS("pointer-events", "none");
    await expect(wave).toHaveCSS("animation-name", "ambient-wave-flow");
    await expect(wave).toHaveCSS("animation-play-state", "running");
    const initial = await background.boundingBox();
    await page.evaluate(() => window.scrollTo({ top: 600, behavior: "instant" }));
    expect(await background.boundingBox()).toEqual(initial);
    await page.getByRole("button", { name: "Pause motion", exact: true }).click();
    await expect(wave).toHaveCSS("animation-name", "none");
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator(".ambient-wave-primary")).toHaveCSS("animation-name", "none");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".ambient-background")).toBeHidden();
});
