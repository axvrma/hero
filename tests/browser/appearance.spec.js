import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const tags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const violations = async (builder) => (await builder.withTags(tags).analyze()).violations.map(({ id, nodes }) => [id, nodes.map(({ target }) => target)]);

test.use({ contextOptions: { reducedMotion: "reduce" } });

for (const width of [390, 1440]) {
  for (const route of ["/", "/work", "/about", "/missing"]) {
    test(`${route} meets tested accessibility rules at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      expect(await violations(new AxeBuilder({ page }))).toEqual([]);
    });
  }
}

test("open stories meet tested accessibility rules", async ({ page }) => {
  await page.goto("/work#configuration-driven-ui");
  const panel = page.locator('[data-demo="regions"]');
  await panel.locator("summary").click();
  await expect(panel.getByLabel("Berth", { exact: true })).toBeVisible();
  await page.locator("#details-vibes > summary, #details-servio > summary, #details-atlas > summary").evaluateAll((all) => all.forEach((node) => node.click()));
  for (const id of ["configuration-driven-ui", "vibes", "servio", "atlas"]) {
    expect(await violations(new AxeBuilder({ page }).include(`#${id}`)), id).toEqual([]);
  }
});

test("the certificate viewer meets tested accessibility rules", async ({ page }) => {
  await page.goto("/about#resume");
  await page.getByRole("link", { name: "Expand certificate" }).click();
  await expect(page.getByRole("dialog", { name: "Expanded photograph" })).toBeVisible();
  expect(await violations(new AxeBuilder({ page }))).toEqual([]);
});
