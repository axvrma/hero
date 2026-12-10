import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const routes = ["/", "/work", "/about"];
const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

test("theme follows the system, remembers a choice across pages, and syncs between tabs", async ({ page, context }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  for (const route of ["/work", "/about", "/missing"]) {
    await page.goto(route);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#f6f5f0");
  const second = await context.newPage();
  await second.goto("/work");
  await expect(second.locator("html")).toHaveAttribute("data-theme", "light");
  await second.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await second.close();
});

test("theme initializes before the app module and still works when storage is blocked", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => { throw new DOMException("Blocked", "SecurityError"); };
    Storage.prototype.setItem = () => { throw new DOMException("Blocked", "SecurityError"); };
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("**/assets/main-*.js", (route) => route.fulfill({ status: 200, contentType: "application/javascript", body: "" }));
  await page.goto("/work");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  expect(errors).toEqual([]);
});

test("light and dark pages meet tested accessibility rules and expanded content remains usable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const colorScheme of ["light", "dark"]) {
    await page.emulateMedia({ colorScheme });
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      for (const route of routes) {
        await page.goto(route);
        await expect(page.locator("html")).toHaveAttribute("data-theme", colorScheme);
        const result = await new AxeBuilder({ page }).withTags(tags).analyze();
        expect(result.violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)]), `${colorScheme} ${route} at ${width}px`).toEqual([]);
      }
    }
    await page.goto("/work#configuration-driven-ui");
    const panel = page.locator('[data-demo="regions"]');
    await panel.locator("summary").click();
    await expect(panel.getByLabel("Berth", { exact: true })).toBeVisible();
    expect((await new AxeBuilder({ page }).include("#configuration-driven-ui").withTags(tags).analyze()).violations).toEqual([]);
    await page.goto("/about#resume");
    await page.getByRole("link", { name: "Expand certificate" }).click();
    await expect(page.getByRole("dialog", { name: "Expanded photograph" })).toBeVisible();
    expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([]);
    await page.keyboard.press("Escape");
  }
});

test("light pages remain responsive at all nine widths and no-script pages use the system palette", async ({ page, browser, baseURL }) => {
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
  for (const width of [1920, 1440, 1280, 1024, 768, 430, 390, 375, 320]) {
    await page.setViewportSize({ width, height: 900 });
    for (const route of routes) {
      await page.goto(route);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `${route} at ${width}px`).toBe(width);
    }
    await expect(page.getByRole("button", { name: "Switch to dark theme" })).toBeVisible();
    if (width < 810) await expect(page.locator(".header-contact")).toBeHidden();
  }
  const context = await browser.newContext({ javaScriptEnabled: false, colorScheme: "light", baseURL });
  const noScript = await context.newPage();
  await noScript.goto("/about");
  await expect(noScript.locator("body")).toHaveCSS("background-color", "rgb(246, 245, 240)");
  await expect(noScript.locator(".theme-toggle")).toBeHidden();
  await noScript.getByRole("link", { name: "Résumé", exact: true }).first().click();
  await expect(noScript).toHaveURL(/#resume$/);
  await context.close();
});
