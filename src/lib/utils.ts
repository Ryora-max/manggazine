// Shared utilities — ported from tools/build.mjs and tools/format.mjs
import { esc } from "./format";
import { KAT, SITUS, tglPendek, tglPanjang, TAHUN, urlRubrik, urlArtikel } from "./site";

// SVG icons (ported from build.mjs)
export const svgArrow = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export const svgUpRight = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export const svgSearch = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="m16 16 4.5 4.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`;

export const svgClose = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`;

export const svgMenu = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>`;

// Burst SVG generator
export function burstSVG(
  lines: string[],
  { rotate = -8, fill = "#EAB308", ink = "#1A1A1A", cls = "burst" } = {}
): string {
  const R = 70;
  const r = 55;
  const n = 16;
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (Math.PI * i) / n - Math.PI / 2;
    const rad = i % 2 ? r : R;
    pts.push(`${(70 + Math.cos(a) * rad).toFixed(1)},${(70 + Math.sin(a) * rad).toFixed(1)}`);
  }
  const size = 13;
  const y = 70 - ((lines.length - 1) * (size + 1)) / 2 + size * 0.35;
  const spans = lines
    .map((l, i) => `<tspan x="70" dy="${i ? size + 1 : 0}">${esc(l)}</tspan>`)
    .join("");
  return `<svg class="${cls}" viewBox="0 0 140 140" style="--rot:${rotate}deg" aria-hidden="true" focusable="false"><polygon points="${pts.join(" ")}" fill="${fill}" stroke="${ink}" stroke-width="4" stroke-linejoin="miter"/><text x="70" y="${y}" text-anchor="middle" font-family="'Anton',Impact,sans-serif" font-size="${size}" letter-spacing=".4" fill="${ink}">${spans}</text></svg>`;
}

// Seal SVG
const sealStar = Array.from({ length: 16 }, (_, i) => {
  const a = (Math.PI * i) / 8 - Math.PI / 2;
  const r = i % 2 ? 8.5 : 21;
  return `${(66 + Math.cos(a) * r).toFixed(1)},${(66 + Math.sin(a) * r).toFixed(1)}`;
}).join(" ");

export function sealSVG(): string {
  return `<div class="seal" aria-hidden="true">
  <svg viewBox="0 0 132 132" focusable="false">
    <circle cx="66" cy="66" r="63" fill="#EAB308" stroke="#1A1A1A" stroke-width="4"/>
    <circle cx="66" cy="66" r="51" fill="#1A1A1A"/>
    <path id="seal-arc" d="M66,66 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0" fill="none"/>
    <text font-family="'Space Mono',monospace" font-size="8.5" font-weight="700" fill="#EAB308"><textPath href="#seal-arc" startOffset="0">FRINGE VOICES • SUSTAINING RESISTANCE • </textPath></text>
    <circle cx="66" cy="66" r="25" fill="#B91C1C" stroke="#EAB308" stroke-width="2"/>
    <polygon points="${sealStar}" fill="#EAB308"/>
  </svg>
</div>`;
}

// Brand lockup
export function brandLockup(label = "Manggazine — beranda"): string {
  return `<span class="brand-word" aria-hidden="true">Manggazine</span><span class="brand-sub mono" aria-hidden="true">Indramayu</span>`;
}

// Chip component HTML
export function chip(katId: string, cls = ""): string {
  const k = KAT[katId];
  return `<a class="chip${cls ? ` ${cls}` : ""}" data-kat="${k.id}" href="${urlRubrik(k.id)}">${esc(k.label)}</a>`;
}

// Ticker HTML
export function tickerHTML(articles: { judul: string }[]): string {
  const items = articles
    .slice(0, 6)
    .map((a) => `<span class="ticker-item">${esc(a.judul)}</span>`)
    .join("");
  const group = `<div class="ticker-group">${items}</div>`;
  return `<div class="ticker" aria-label="Kabar terkini">
    <span class="ticker-label">Kabar Kilat</span>
    <div class="ticker-track"><div class="ticker-move">${group}<div class="ticker-group" aria-hidden="true">${items}</div></div></div>
  </div>`;
}

// Navigation
export const NAV = [
  { id: "beranda", label: "Beranda", href: "/" },
  { id: "berita", label: "Berita", href: "/rubrik" },
  { id: "literasi", label: "Literasi", href: "/rubrik/literasi" },
  { id: "budaya", label: "Budaya", href: "/rubrik/budaya" },
  { id: "opini", label: "Opini", href: "/rubrik/opini" },
  { id: "musik", label: "Musik", href: "/rubrik/musik" },
  { id: "tentang", label: "Tentang", href: "/tentang" },
  { id: "donasi", label: "Donasi", href: "/donasi" },
];

// Image URL normalizer — relative "assets/img/..." → "/assets/img/..."
export function imgUrl(path: string | null | undefined): string {
  if (!path) return "";
  const p = String(path).trim();
  if (!p) return "";
  if (/^(https?:)?\/\//i.test(p)) return p;
  if (p.startsWith("/")) return p;
  return "/" + p;
}

// Share buttons HTML
export function shareBtns(extra = ""): string {
  return `<div class="share-row${extra}">
    <button class="share-btn" type="button" data-share="wa" aria-label="Bagikan ke WhatsApp">WhatsApp</button>
    <button class="share-btn" type="button" data-share="x" aria-label="Bagikan ke X">X</button>
    <button class="share-btn" type="button" data-share="fb" aria-label="Bagikan ke Facebook">Facebook</button>
    <button class="share-btn" type="button" data-share="copy" aria-label="Salin tautan artikel">Salin tautan</button>
  </div>`;
}