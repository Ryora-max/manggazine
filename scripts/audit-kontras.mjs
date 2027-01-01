// Audit kontras elemen kunci di kedua tema. Pakai: node scripts/audit-kontras.mjs
import { chromium } from "playwright-core";

function lum(rgb) {
  const m = rgb.match(/[\d.]+/g).map(Number);
  const [r, g, b] = m.slice(0, 3).map((v) => v / 255).map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(c1, c2) {
  const l1 = lum(c1), l2 = lum(c2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const CHECKS = [
  ["/", ".band-navy .sec-title", "zine judul"],
  ["/", ".band-navy .kicker", "zine kicker"],
  ["/", ".band-navy .band-lead", "zine lead"],
  ["/", ".agenda-when", "agenda when"],
  ["/", ".agenda-what strong", "agenda judul"],
  ["/", ".agenda-where", "agenda lokasi"],
  ["/", ".side-cta-text", "side-cta teks"],
  ["/", ".side-cta .link-arrow", "side-cta link"],
  ["/", ".side-cta-kicker", "side-cta kicker"],
  ["/", ".manifesto blockquote", "manifesto"],
  ["/", ".manifesto figcaption", "manifesto caption"],
  ["/", ".band-yellow .sec-title", "news judul"],
  ["/", ".band-yellow .kicker", "news kicker"],
  ["/", ".newsletter-copy p:not(.kicker)", "news body"],
  ["/", ".hero-deck", "hero deck"],
  ["/", ".hero .kicker", "hero kicker"],
  ["/", ".card-meta", "card meta"],
  ["/", ".filter-count", "filter count"],
  ["/", ".ticker-item", "ticker"],
  ["/", ".sec-desc", "sec-desc"],
  ["/", ".foot-col a", "footer link"],
  ["/", ".foot-bottom", "footer bottom"],
  ["/donasi", ".donasi-cta .btn-primary", "donasi btn-primary"],
  ["/donasi", ".donasi-cta .btn-outline", "donasi btn-outline"],
  ["/donasi", ".donasi-cta p", "donasi body"],
  ["/donasi", ".donasi-cta-kicker", "donasi kicker"],
  ["/tentang", ".prinsip-list h3", "prinsip h3"],
  ["/tentang", ".prinsip-list p", "prinsip p"],
  ["/tentang", ".prinsip-list li .mono", "prinsip nomor"],
  ["/tentang", ".about-lead", "tentang lead"],
  ["/rubrik", ".card-sum", "card sum"],
  ["/rubrik", ".card-foot", "card foot"],
];

const BASE = process.env.SHOTS_BASE || "http://localhost:3000";
const browser = await chromium.launch({ channel: "msedge", headless: true });
let fail = 0;
for (const scheme of ["light", "dark"]) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: scheme });
  const page = await ctx.newPage();
  console.log(`\n=== ${scheme.toUpperCase()} ===`);
  let cur = null;
  for (const [url, sel, label] of CHECKS) {
    if (cur !== url) { await page.goto(BASE + url, { waitUntil: "domcontentloaded" }); cur = url; }
    const r = await page.evaluate((sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const cs = getComputedStyle(el);
      const ownBg = cs.backgroundColor;
      let bg = null;
      if (ownBg !== "rgba(0, 0, 0, 0)" && ownBg !== "transparent") {
        bg = ownBg; // elemen berisi (tombol/dsb): teks dibanding bg sendiri
      } else {
        let node = el.parentElement;
        while (node) {
          const b = getComputedStyle(node).backgroundColor;
          if (b !== "rgba(0, 0, 0, 0)" && b !== "transparent") { bg = b; break; }
          node = node.parentElement;
        }
        if (!bg) bg = getComputedStyle(document.body).backgroundColor;
      }
      return { color: cs.color, bg, fs: parseFloat(cs.fontSize), fw: parseInt(cs.fontWeight) || 400 };
    }, sel);
    if (!r) { console.log(`  — ${label}: tidak ada`); continue; }
    const ratio = contrast(r.color, r.bg);
    const large = r.fs >= 24 || (r.fs >= 18.66 && r.fw >= 700);
    const need = large ? 3 : 4.5;
    const ok = ratio >= need;
    if (!ok) fail++;
    console.log(`  ${ok ? "✓" : "✗ GAGAL"} ${label}: ${ratio.toFixed(2)}:1 (butuh ${need}) ${r.color} on ${r.bg}`);
  }
  await ctx.close();
}
await browser.close();
console.log(fail ? `\n${fail} elemen di bawah standar` : "\nSemua lulus");
