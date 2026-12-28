import { test, expect } from "@playwright/test";
import { hackathonProjects } from "../../content/hackathons.mjs";
import { deployedProjects } from "../../content/deployments.mjs";

test("every live site, download and prototype label is reachable from Home and Work", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const hackathons = page.locator("#hackathons");
  await expect(hackathons.locator(".hackathon-entry")).toHaveCount(3);
  for (const { id, name, live, source } of hackathonProjects) {
    const card = hackathons.locator(`#${id}`);
    await expect(card.getByRole("heading", { name, exact: true })).toBeVisible();
    await expect(card.getByRole("link", { name: `Live demo: ${name}`, exact: true })).toHaveAttribute("href", new URL(live).href);
    await expect(card.getByRole("link", { name: `Source code: ${name}`, exact: true })).toHaveAttribute("href", new URL(source).href);
  }
  await expect(page.locator(".scene-boxbay")).toContainText("Synthetic data and hypothetical moves");
  await expect(page.locator(".scene-invoice")).toContainText("Illustration. Fictional invoice.");
  await page.getByRole("link", { name: "See all 12 live projects" }).click();
  await expect(page).toHaveURL("/work#deployed");
  const links = page.getByRole("navigation", { name: "Live projects" }).getByRole("link");
  await expect(links).toHaveCount(12);
  for (const { name, url } of deployedProjects) {
    await expect(links.filter({ hasText: name })).toHaveAttribute("href", new URL(url).href);
  }
  await expect(page.locator("#auditbench").getByRole("link", { name: "Download app: Auditbench" })).toHaveAttribute("href", "https://github.com/axvrma/auditbench/releases/latest");
  await expect(page.locator("#auditbench").getByRole("link", { name: "Product website: Auditbench" })).toHaveAttribute("href", "https://auditbench.axvrma.com/");
  await expect(page.locator("#boxbay-ai")).toContainText("hypothetical");
  await expect(page.locator("#boxbay-ai").getByRole("link", { name: "Explore simulation: BoxBay AI" })).toHaveAttribute("href", "https://boxbay-ai.axvrma.com/");
});
