import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";

const BASE = process.env.SHOTS_BASE || "http://localhost:3002";
const fixed = ["/", "/rubrik", "/tentang", "/donasi", "/cari", "/cari?q=mangga", "/admin", "/halaman-tidak-ada"];
const cats = ["berita","kota","budaya","musik","literasi","ekonomi","pesisir","opini"].map((x)=>`/rubrik/${x}`);
async function hrefs(path) {
  const html = await (await fetch(BASE + path)).text();
  return [...html.matchAll(/href="\/artikel\/([^"?#]+)"/g)].map((m) => `/artikel/${m[1]}`);
}
const articles = [...new Set([...(await hrefs("/")), ...(await hrefs("/rubrik"))])];
const routes = [...new Set([...fixed, ...cats, ...articles])];
const states = [];
for (const route of routes) {
  states.push([route, 1440, "light"], [route, 390, "light"], [route, 390, "dark"]);
  if (!route.startsWith("/artikel/")) states.push([route, 1024, "light"], [route, 768, "light"]);
  else states.push([route, 1440, "dark"]);
}

const browser = await chromium.launch({ channel: "msedge", headless: true });
const contexts = new Map();
async function contextFor(width, scheme) {
  const key = width + scheme;
  if (!contexts.has(key)) contexts.set(key, await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme }));
  return contexts.get(key);
}
const report = [];
let n = 0;
for (const [route, width, scheme] of states) {
  const ctx = await contextFor(width, scheme);
  const page = await ctx.newPage();
  const consoleErrors = [];
  page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text().slice(0, 160)); });
  page.on("pageerror", (e) => consoleErrors.push("pageerror: " + e.message.slice(0, 160)));
  try {
    const res = await page.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 15000 });
    await page.waitForTimeout(180);
    const m = await page.evaluate(() => {
      const visible = (el) => {
        const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
        return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none";
      };
      const vw = innerWidth, offenders = [];
      for (const el of document.querySelectorAll("body *")) {
        if (!visible(el)) continue;
        const r = el.getBoundingClientRect();
        if (r.right > vw + 2 || r.left < -2) {
          const cls = typeof el.className === "string" && el.className.trim() ? "." + el.className.trim().split(/\s+/).slice(0,2).join(".") : "";
          offenders.push(`${el.tagName.toLowerCase()}${cls}@${Math.round(r.left)},${Math.round(r.right)}`);
          if (offenders.length >= 6) break;
        }
      }
      const inputs = [...document.querySelectorAll("input,select,textarea")].filter((el) => visible(el) && el.type !== "hidden");
      const unlabeled = inputs.filter((el) => !(el.getAttribute("aria-label") || el.getAttribute("aria-labelledby") || (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)))).length;
      const imgs = [...document.querySelectorAll("img")].filter(visible);
      return {
        title: document.title,
        overflowX: Math.max(0, document.documentElement.scrollWidth - vw),
        offenders,
        unlabeled,
        inputs: inputs.length,
        imgs: imgs.length,
        brokenImgs: imgs.filter((img) => img.complete && img.naturalWidth === 0).length,
        missingAlt: imgs.filter((img) => !img.hasAttribute("alt")).length,
        mailtos: [...new Set([...document.querySelectorAll('a[href^="mailto:"]')].map((a) => a.href))],
        hasKirimForm: !!document.querySelector("#form-kirim"),
        forms: document.forms.length,
        h1count: document.querySelectorAll("h1").length,
      };
    });
    report.push({ route, width, scheme, status: res && res.status(), consoleErrors, ...m });
  } catch (e) {
    report.push({ route, width, scheme, fatal: e.message.split("\n")[0], consoleErrors });
  }
  await page.close();
  n++;
  if (n % 20 === 0) console.log(`progress ${n}/${states.length}`);
}
for (const ctx of contexts.values()) await ctx.close();
await browser.close();
writeFileSync("tasks/audit-all-report.json", JSON.stringify({ base: BASE, routes, report }, null, 2));
console.log(`audited ${report.length} states across ${routes.length} routes`);
for (const r of report) {
  const bad = [r.fatal, r.status >= 400 ? `HTTP ${r.status}` : "", r.overflowX ? `overflowX ${r.overflowX}` : "", r.brokenImgs ? `brokenImgs ${r.brokenImgs}` : "", r.missingAlt ? `missingAlt ${r.missingAlt}` : "", r.unlabeled ? `unlabeled ${r.unlabeled}` : "", r.h1count !== 1 ? `h1 ${r.h1count}` : "", r.hasKirimForm ? "form kirim masih ada" : "", r.consoleErrors?.length ? `console ${r.consoleErrors.length}` : ""].filter(Boolean).join("; ");
  if (bad) console.log(`${r.route} @${r.width}/${r.scheme}: ${bad}${r.offenders?.length ? " :: " + r.offenders.join(" | ") : ""}`);
}
console.log("routes:", routes.join(", "));
