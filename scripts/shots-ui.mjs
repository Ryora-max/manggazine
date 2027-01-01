// Capture status interaksi: menu mobile terbuka, hover, focus.
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import path from "node:path";

const BASE = process.env.SHOTS_BASE || "http://localhost:3000";
const OUT = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "tasks/shots-ui";

mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: "msedge", headless: true });

async function shot(page, name) {
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(OUT, name + ".png") });
  console.log("ok", name);
}

// Menu mobile terbuka — light & dark
for (const scheme of ["light", "dark"]) {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, colorScheme: scheme, deviceScaleFactor: 2 });
  const page = await ctx.newPage();
  await page.goto(BASE + "/", { waitUntil: "networkidle" });
  await page.click(".menu-btn");
  await page.waitForTimeout(400);
  await shot(page, `menu-open-m-${scheme}`);
  await ctx.close();
}

// Hover & focus desktop
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: "light" });
const page = await ctx.newPage();
await page.goto(BASE + "/", { waitUntil: "networkidle" });
await page.hover(".hero-foot .btn-primary");
await shot(page, "hover-btn-primary");
await page.hover(".card .card-media");
await page.evaluate(() => window.scrollTo(0, 500));
await page.hover(".grid .card:nth-child(2) .card-media");
await shot(page, "hover-card");
// focus keyboard pada chip filter
await page.focus('.filter-bar [data-filter="kota"]');
await shot(page, "focus-chip");
await ctx.close();

await browser.close();
console.log("done");
