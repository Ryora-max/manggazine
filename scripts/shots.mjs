// Capture semua halaman publik: desktop+mobile × light+dark.
// Pakai: node scripts/shots.mjs [outdir] [--pages home,rubrik,...]
// Butuh dev server jalan di http://localhost:3000 (atau SHOTS_BASE).
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";
import path from "node:path";

const BASE = process.env.SHOTS_BASE || "http://localhost:3000";
const OUT = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : "tasks/shots";

async function main() {
  // Temukan slug artikel nyata dari beranda
  const homeHtml = await (await fetch(BASE + "/")).text();
  const m = homeHtml.match(/href="\/artikel\/([^"]+)"/);
  const slug = m ? m[1] : null;

  const pages = [
    ["home", "/"],
    ["rubrik", "/rubrik"],
    ["rubrik-kota", "/rubrik/kota"],
    ["tentang", "/tentang"],
    ["donasi", "/donasi"],
    ["cari", "/cari?q=mangga"],
    ["404", "/halaman-tidak-ada"],
  ];
  if (slug) pages.splice(3, 0, ["artikel", `/artikel/${slug}`]);

  const only = (process.argv.find((a) => a.startsWith("--pages")) || "").split("=")[1];
  const wanted = only ? only.split(",") : null;
  const targets = wanted ? pages.filter(([n]) => wanted.includes(n)) : pages;

  mkdirSync(OUT, { recursive: true });

  const browser = await chromium.launch({ channel: "msedge", headless: true });
  const viewports = [
    ["d", { width: 1440, height: 900 }],
    ["m", { width: 390, height: 844 }],
  ];

  for (const [vname, size] of viewports) {
    for (const scheme of ["light", "dark"]) {
      const ctx = await browser.newContext({
        viewport: size,
        colorScheme: scheme,
        deviceScaleFactor: vname === "d" ? 1 : 2,
      });
      const page = await ctx.newPage();
      for (const [name, url] of targets) {
        try {
          await page.goto(BASE + url, { waitUntil: "networkidle", timeout: 30000 });
          await page.waitForTimeout(900); // font + transisi
          // paksa semua gambar lazy termuat: scroll ke bawah pelan-pelan
          await page.evaluate(async () => {
            await new Promise((res) => {
              let y = 0;
              const step = () => {
                y += 600;
                window.scrollTo(0, y);
                if (y < document.body.scrollHeight) setTimeout(step, 60);
                else res();
              };
              step();
            });
          });
          await page.waitForLoadState("networkidle");
          // tunggu semua gambar lazy selesai dimuat supaya tidak dibatalkan saat scroll balik
          await page.evaluate(async () => {
            const imgs = Array.from(document.querySelectorAll("img")).filter((img) => img.offsetParent !== null);
            await Promise.race([
              Promise.all(imgs.map((img) => (img.complete ? 1 : new Promise((r) => { img.onload = img.onerror = r; })))),
              new Promise((r) => setTimeout(r, 6000)),
            ]);
          });
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.waitForTimeout(300);
          const file = path.join(OUT, `${name}-${vname}-${scheme}.png`);
          await page.screenshot({ path: file, fullPage: true });
          console.log("ok", file);
        } catch (e) {
          console.log("FAIL", name, vname, scheme, e.message.split("\n")[0]);
        }
      }
      await ctx.close();
    }
  }
  await browser.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
