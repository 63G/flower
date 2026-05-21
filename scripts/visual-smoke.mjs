import { chromium } from "playwright";
import fs from "node:fs/promises";
import path from "node:path";

const outDir = path.resolve("artifacts");
await fs.mkdir(outDir, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 });
await page.goto("http://localhost:3000", { waitUntil: "networkidle" });
await page.waitForTimeout(2600);
await page.screenshot({ path: path.join(outDir, "desktop-garden.png"), fullPage: true });

await page.getByLabel("Follow the glowing orb").click();
await page.waitForTimeout(900);
await page.screenshot({ path: path.join(outDir, "desktop-memory.png"), fullPage: true });

await page.getByText("The way they understand silence").click();
await page.waitForTimeout(400);
await page.getByText("A hand finding yours in the dark").click();
await page.waitForTimeout(400);
await page.getByText("Peace").click();
await page.waitForTimeout(1600);
await page.screenshot({ path: path.join(outDir, "desktop-constellation.png"), fullPage: true });

const buttons = await page.locator("button[aria-label^='Connect star']").all();
for (const button of buttons) {
  await button.click();
  await page.waitForTimeout(90);
}
await page.waitForTimeout(4200);
await page.screenshot({ path: path.join(outDir, "desktop-bloom.png"), fullPage: true });

const mobile = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true
});
await mobile.goto("http://localhost:3000", { waitUntil: "networkidle" });
await mobile.waitForTimeout(2600);
await mobile.screenshot({ path: path.join(outDir, "mobile-garden.png"), fullPage: true });

await browser.close();
