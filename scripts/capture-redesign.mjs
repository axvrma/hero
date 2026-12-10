import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";

const origin = process.env.PORTFOLIO_URL || "http://127.0.0.1:4173";
const output = resolve(process.env.CAPTURE_DIR || ".research/redesign");
const label = process.env.CAPTURE_LABEL || "after";
const colorScheme = process.env.CAPTURE_THEME || "dark";
const sizes = [[1920, 1080], [1440, 900], [1280, 800], [1024, 768], [768, 1024], [430, 932], [390, 844], [375, 812], [320, 812]];
await mkdir(output, { recursive: true });
const browser = await chromium.launch();
try {
  for (const [width, height] of sizes) {
    const page = await browser.newPage({ viewport: { width, height }, colorScheme, reducedMotion: "reduce" });
    for (const [name, route] of [["home", "/"], ["work", "/work"], ["about", "/about"]]) {
      await page.goto(new URL(route, origin).href);
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map(async (image) => {
          image.loading = "eager";
          await image.decode();
        }));
      });
      await page.screenshot({ path: resolve(output, `${label}-${name}-${width}.png`), fullPage: true });
      if (width === 1440 || width === 390) await page.screenshot({ path: resolve(output, `${label}-${name}-${width}-viewport.png`) });
    }
    await page.close();
  }
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, colorScheme });
  await page.goto(new URL("/about#resume", origin).href);
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ format: "A4", preferCSSPageSize: true, path: resolve(output, `${label}-resume.pdf`), printBackground: true });
  await page.goto(new URL("/missing", origin).href);
  await page.screenshot({ path: resolve(output, `${label}-404.png`), fullPage: true });
  await page.close();
  console.log(`Captured ${label} pages at nine widths, résumé print and 404 in ${output}`);
} finally {
  await browser.close();
}
