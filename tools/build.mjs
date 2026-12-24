// Generator situs statis Manggazine.
// Jalankan: node tools/build.mjs
import fs from "node:fs";
import path from "node:path";
import { SITUS, KATEGORI, AGENDA, NILAI } from "./content.mjs";
import { ROOT, bacaArtikel } from "./data.mjs";
import { esc, renderIsi } from "./format.mjs";

const BASE = SITUS.base.replace(/\/$/, "");
const ARTIKEL = bacaArtikel();

// ---------- util ----------
const tglPendek = (iso) =>
  new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" })
    .format(new Date(`${iso}T00:00:00`))
    .replace(".", "");

const tglPanjang = (iso) =>
  new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${iso}T00:00:00`));

const HARI_INI = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
}).format(new Date());

const TAHUN = new Date().getFullYear();

const KAT = Object.fromEntries(KATEGORI.map((k) => [k.id, k]));
const urlRubrik = (id) => `/rubrik/${id}.html`;
const urlArtikel = (slug) => `/artikel/${slug}.html`;

const urut = [...ARTIKEL].sort((a, b) => b.tanggal.localeCompare(a.tanggal));

// ---------- validasi & normalisasi data ----------
{
  if (!ARTIKEL.length) throw new Error("Minimal harus ada satu artikel untuk membangun situs.");
  const slug = new Set();
  for (const a of ARTIKEL) {
    if (!a.slug || slug.has(a.slug)) throw new Error(`Slug kosong atau ganda: ${a.slug}`);
    slug.add(a.slug);
    if (!KAT[a.kategori]) throw new Error(`Kategori tidak dikenal: ${a.kategori} (${a.slug})`);
    if (!Array.isArray(a.isi) || !a.isi.length) throw new Error(`Isi artikel kosong: ${a.slug}`);
    a.tags = Array.isArray(a.tags) ? a.tags : [];
    // Gambar yang hilang dari disk tidak boleh mematikan seluruh situs.
    if (a.gambar && !fs.existsSync(path.join(ROOT, a.gambar))) {
      console.warn(`peringatan: gambar tidak ada, pakai sampul tipografis: ${a.gambar} (${a.slug})`);
      a.gambar = null;
    }
  }
}

// ---------- ikon & ornamen ----------
const svgArrow = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const svgUpRight = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M7 17 17 7M8 7h9v9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const svgSearch = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="m16 16 4.5 4.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`;
const svgMenu = `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>`;

function burstSVG(lines, { rotate = -8, fill = "#F2C230", ink = "#101012", cls = "burst" } = {}) {
  const R = 70;
  const r = 55;
  const n = 16;
  const pts = [];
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

const sealStar = Array.from({ length: 16 }, (_, i) => {
  const a = (Math.PI * i) / 8 - Math.PI / 2;
  const r = i % 2 ? 8.5 : 21;
  return `${(66 + Math.cos(a) * r).toFixed(1)},${(66 + Math.sin(a) * r).toFixed(1)}`;
}).join(" ");

const sealSVG = () => `<div class="seal" aria-hidden="true">
  <svg viewBox="0 0 132 132" focusable="false">
    <circle cx="66" cy="66" r="63" fill="#F2C230" stroke="#101012" stroke-width="4"/>
    <circle cx="66" cy="66" r="51" fill="#101012"/>
    <path id="seal-arc" d="M66,66 m-43,0 a43,43 0 1,1 86,0 a43,43 0 1,1 -86,0" fill="none"/>
    <text font-family="'Space Mono',monospace" font-size="8.5" font-weight="700" fill="#F2C230"><textPath href="#seal-arc" startOffset="0">FRINGE VOICES • SUSTAINING RESISTANCE • </textPath></text>
    <circle cx="66" cy="66" r="25" fill="#C8231C" stroke="#F2C230" stroke-width="2"/>
    <polygon points="${sealStar}" fill="#F2C230"/>
  </svg>
</div>`;

// ---------- komponen ----------
const NAV = [
  { id: "beranda", label: "Beranda", href: "/index.html" },
  { id: "berita", label: "Berita", href: "/rubrik/index.html" },
  { id: "literasi", label: "Literasi", href: "/rubrik/literasi.html" },
  { id: "budaya", label: "Budaya", href: "/rubrik/budaya.html" },
  { id: "opini", label: "Opini", href: "/rubrik/opini.html" },
  { id: "tentang", label: "Tentang", href: "/tentang.html" },
];

function chip(katId, cls = "") {
  const k = KAT[katId];
  return `<a class="chip${cls ? ` ${cls}` : ""}" data-kat="${k.id}" href="${urlRubrik(k.id)}">${esc(k.label)}</a>`;
}

function ticker() {
  const items = urut
    .slice(0, 6)
    .map((a) => `<span class="ticker-item">${esc(a.judul)}</span>`)
    .join("");
  const group = `<div class="ticker-group">${items}</div>`;
  return `<div class="ticker" aria-label="Kabar terkini">
    <span class="ticker-label">Kabar Kilat</span>
    <div class="ticker-track"><div class="ticker-move">${group}<div class="ticker-group" aria-hidden="true">${items}</div></div></div>
  </div>`;
}

const brandLockup = (label = "Manggazine — beranda") => `<span class="brand-word" aria-hidden="true">MANGG<span class="brand-bracket">(A)</span></span><span class="brand-sub mono" aria-hidden="true">Zine<small>Indramayu</small></span>`;

function header(aktif = "") {
  const link = (id, label, href, cls = "") =>
    `<a${cls ? ` class="${cls}"` : ""} href="${href}"${id === aktif ? ' aria-current="page"' : ""}>${label}</a>`;

  return `<div class="topbar">
  <div class="wrap topbar-in">
    <p class="topbar-date mono"><span class="topbar-tagline">${esc(SITUS.tagline)}</span><span class="topbar-dot" aria-hidden="true">★</span><time datetime="${new Date().toISOString().slice(0, 10)}">${esc(HARI_INI)}</time></p>
    <a class="topbar-ig mono" href="${SITUS.ig}" target="_blank" rel="noopener">Instagram ${esc(SITUS.igHandle)} ${svgUpRight}</a>
  </div>
</div>
<header class="site-head" id="site-head">
  <div class="wrap head-row">
    <a class="brand" href="/index.html" aria-label="${esc(SITUS.nama)} — kembali ke beranda">
      ${brandLockup()}
    </a>
    <nav class="nav" aria-label="Navigasi utama">
      ${NAV.map((n) => link(n.id, n.label, n.href)).join("\n      ")}
      <a class="nav-admin" href="/admin/"${aktif === "panel" ? ' aria-current="page"' : ""}>Panel</a>
    </nav>
    <div class="head-actions">
      <form class="head-search" role="search" action="/cari.html" method="get">
        <label class="sr-only" for="q-head">Cari berita</label>
        <input id="q-head" type="search" name="q" placeholder="Cari berita…" autocomplete="off">
        <button type="submit" class="head-search-btn" aria-label="Cari">${svgSearch}</button>
      </form>
      <a class="btn btn-sm btn-primary head-cta" href="/tentang.html#kirim">Kirim Tulisan</a>
      <button class="menu-btn" type="button" popovertarget="menu-mobile" aria-controls="menu-mobile" aria-label="Buka menu navigasi">${svgMenu}<span class="menu-btn-text">Menu</span></button>
    </div>
  </div>
  ${ticker()}
  <div id="menu-mobile" class="mobile-menu" popover aria-label="Menu navigasi">
    <nav aria-label="Navigasi seluler">
      <p class="menu-kicker mono">Jelajahi</p>
      <ul class="menu-list">
        ${NAV.map((n) => `<li>${link(n.id, n.label, n.href)}</li>`).join("\n        ")}
        <li>${link("", "Semua Berita", "/rubrik/index.html")}</li>
        <li><a href="/admin/"${aktif === "panel" ? ' aria-current="page"' : ""}>Panel Redaksi</a></li>
      </ul>
      <p class="menu-kicker mono">Rubrik</p>
      <ul class="menu-rubrik">
        ${KATEGORI.map((k) => `<li><a class="chip" data-kat="${k.id}" href="${urlRubrik(k.id)}">${esc(k.label)}</a></li>`).join("")}
      </ul>
    </nav>
    <form class="menu-search" role="search" action="/cari.html" method="get">
      <label class="sr-only" for="q-menu">Cari berita</label>
      <input id="q-menu" type="search" name="q" placeholder="Cari berita atau tag…" autocomplete="off">
      <button class="btn btn-primary" type="submit">Cari</button>
    </form>
    <a class="btn btn-accent btn-block" href="/tentang.html#kirim">Kirim Tulisan</a>
    <a class="menu-ig mono" href="${SITUS.ig}" target="_blank" rel="noopener">Instagram ${esc(SITUS.igHandle)} ${svgUpRight}</a>
  </div>
</header>`;
}

function footer() {
  return `<footer class="site-foot">
  <div class="wrap foot-grid">
    <div class="foot-brand">
      <a class="brand brand-foot" href="/index.html" aria-label="${esc(SITUS.nama)} — beranda">
        ${brandLockup()}
      </a>
      <p>Kolektif zine dan media warga dari Kota Mangga, Indramayu. Kami menuliskan yang pusat lupa, merawat ingatan, dan mengedarkan bacaan dari tangan ke tangan.</p>
      <a class="btn btn-accent" href="${SITUS.ig}" target="_blank" rel="noopener">Ikuti ${esc(SITUS.igHandle)} ${svgUpRight}</a>
    </div>
    <nav class="foot-col" aria-label="Rubrik">
      <h2 class="foot-h mono">Rubrik</h2>
      <ul>
        ${KATEGORI.map((k) => `<li><a href="${urlRubrik(k.id)}">${esc(k.label)}</a></li>`).join("")}
      </ul>
    </nav>
    <nav class="foot-col" aria-label="Kolektif">
      <h2 class="foot-h mono">Kolektif</h2>
      <ul>
        <li><a href="/tentang.html">Tentang ${esc(SITUS.nama)}</a></li>
        <li><a href="/rubrik/index.html">Semua Berita</a></li>
        <li><a href="/tentang.html#kirim">Kirim Tulisan</a></li>
        <li><a href="/cari.html">Cari Berita</a></li>
        <li><a href="/admin/">Panel Redaksi</a></li>
        <li><a href="${SITUS.ig}" target="_blank" rel="noopener">Instagram ${esc(SITUS.igHandle)}</a></li>
      </ul>
    </nav>
    <div class="foot-col foot-about">
      <h2 class="foot-h mono">Redaksi</h2>
      <p>Surat pembaca, opini, liputan warga, dan ajakan kolaborasi bisa dikirim lewat formulir di halaman <a href="/tentang.html#kirim">Kirim Tulisan</a> atau DM Instagram.</p>
      <p class="foot-motto mono">Fringe voices sustaining resistance. <span>a collective from mango city | Indramayu</span></p>
    </div>
  </div>
  <div class="wrap foot-bottom">
    <p class="mono">© ${TAHUN} ${esc(SITUS.nama)} / MANGG(A) ZINE. Dikelola mandiri oleh kolektif di Indramayu.</p>
    <p class="mono">Suara pinggir dari Kota Mangga.</p>
  </div>
  <p class="foot-mega" aria-hidden="true">MANGG(A)ZINE</p>
</footer>`;
}

function layout({
  judul,
  deskripsi,
  path: pathname,
  ogImage = "/assets/img/og-zine.jpg",
  ogType = "website",
  jsonLd = null,
  aktif = "",
  konten = "",
  skrip = "",
}) {
  const gambar = ogImage.startsWith("http") ? ogImage : `${BASE}${ogImage}`;
  const url = `${BASE}${pathname}`;
  const ld = jsonLd
    ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>`
    : "";
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(judul)}</title>
<meta name="description" content="${esc(deskripsi)}">
<meta name="theme-color" content="#101012">
<meta name="color-scheme" content="light">
<meta name="redaksi-email" content="${esc(SITUS.email)}">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/anton-normal-400-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/alfa-slab-one-normal-400-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/archivo-normal-400-700-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/fonts/fonts.css">
<link rel="stylesheet" href="/assets/css/style.css">
${pathname === "/admin/" ? '<meta name="robots" content="noindex,nofollow">\n' : ""}<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="${ogType}">
<meta property="og:site_name" content="${esc(SITUS.nama)}">
<meta property="og:locale" content="id_ID">
<meta property="og:title" content="${esc(judul)}">
<meta property="og:description" content="${esc(deskripsi)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:image" content="${esc(gambar)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="800">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(judul)}">
<meta name="twitter:description" content="${esc(deskripsi)}">
<meta name="twitter:image" content="${esc(gambar)}">
${ld}
</head>
<body>
<a class="skip" href="#konten">Lewati ke konten utama</a>
${header(aktif)}
<main id="konten">
${konten}
</main>
${footer()}
<div class="toast" id="toast" role="status" aria-live="polite"></div>
${skrip ? `<script src="${skrip}" defer></script>\n` : ""}<script src="/assets/js/app.js" defer></script>
</body>
</html>
`;
}

// ---------- kartu ----------
function mediaHTML(a, { eager = false, cls = "" } = {}) {
  if (!a.gambar) {
    return `<a class="card-media card-cover${cls ? ` ${cls}` : ""}" data-kat="${a.kategori}" href="${urlArtikel(a.slug)}" tabindex="-1" aria-hidden="true">
      <span class="cover-top mono">${esc(KAT[a.kategori].label)} / MANGG(A) ZINE</span>
      <span class="cover-word display">${esc(a.coverWord || KAT[a.kategori].label)}</span>
      <span class="cover-mark" aria-hidden="true">★</span>
    </a>`;
  }
  return `<a class="card-media${cls ? ` ${cls}` : ""}" href="${urlArtikel(a.slug)}" tabindex="-1" aria-hidden="true"><img src="/${a.gambar}" alt="" width="1200" height="800"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async"></a>`;
}

function cardHTML(a, { hidden = false, no = "" } = {}) {
  const k = KAT[a.kategori];
  return `<article class="card" data-kat="${k.id}"${hidden ? " hidden" : ""}>
  ${mediaHTML(a)}
  <div class="card-body">
    <div class="card-meta">${chip(k.id)}<time class="mono" datetime="${a.tanggal}">${tglPendek(a.tanggal)}</time></div>
    <h3 class="card-title display"><a href="${urlArtikel(a.slug)}">${esc(a.judul)}</a></h3>
    <p class="card-sum">${esc(a.ringkasan)}</p>
    <p class="card-foot mono">${no ? `<span class="card-no" aria-hidden="true">${no}</span>` : ""}${esc(a.penulis)} <span aria-hidden="true">·</span> ${a.baca} menit baca</p>
  </div>
</article>`;
}

function terkait(a, n = 3) {
  const lain = urut.filter((x) => x.slug !== a.slug);
  const sama = lain.filter((x) => x.kategori === a.kategori);
  const beda = lain.filter((x) => x.kategori !== a.kategori);
  return [...sama, ...beda].slice(0, n);
}

// ---------- beranda ----------
function beranda() {
  const utama = urut.find((a) => a.unggulan === "utama") || urut.find((a) => a.gambar) || urut[0];
  const pilihan = [
    ...urut.filter((a) => a.slug !== utama.slug && a.unggulan === "pilihan"),
    ...urut.filter((a) => a.slug !== utama.slug && a.unggulan !== "pilihan"),
  ].slice(0, 2);
  const disamping = new Set([utama.slug, ...pilihan.map((a) => a.slug)]);
  const terbaru = urut.filter((a) => !disamping.has(a.slug));
  const opini = urut.filter((a) => a.kategori === "opini").slice(0, 2);

  const hero = `<section class="hero" aria-label="Berita utama">
  <div class="wrap hero-grid">
    <article class="hero-main" data-enter style="--i:0">
      <div class="hero-media">
        <a class="hero-frame${utama.gambar ? "" : " hero-frame-cover"}" href="${urlArtikel(utama.slug)}" tabindex="-1" aria-hidden="true">
          ${utama.gambar
            ? `<img src="/${utama.gambar}" alt="" width="1200" height="800" fetchpriority="high" decoding="async">`
            : `<span class="hero-cover" data-kat="${utama.kategori}"><span class="hero-cover-top mono">${esc(KAT[utama.kategori].label)} / MANGG(A) ZINE</span><span class="hero-cover-word display">${esc(utama.coverWord || KAT[utama.kategori].label)}</span></span>`}
        </a>
        ${burstSVG(["USIK &", "PERJUANGAN"], { rotate: -9 })}
        ${sealSVG()}
      </div>
      <div>
        <div class="card-meta">${chip(utama.kategori)}<span class="mono meta-sep">Liputan Utama</span><time class="mono" datetime="${utama.tanggal}">${tglPendek(utama.tanggal)}</time></div>
        <h1 class="hero-title display"><a href="${urlArtikel(utama.slug)}">${esc(utama.judul)}</a></h1>
        <p class="hero-deck">${esc(utama.ringkasan)}</p>
        <div class="hero-foot">
          <p class="byline mono">${esc(utama.penulis)} <span aria-hidden="true">·</span> ${utama.baca} menit baca</p>
          <a class="btn btn-primary" href="${urlArtikel(utama.slug)}">Baca liputan ${svgArrow}</a>
        </div>
      </div>
    </article>
    <aside class="hero-side" aria-labelledby="pilihan-title" data-enter style="--i:1">
      <div class="side-head"><h2 id="pilihan-title" class="side-title display">Pilihan Redaksi</h2><span class="mono side-tag">Sorotan</span></div>
      <ol class="side-list">
        ${pilihan
          .map(
            (a, i) => `<li class="side-item">
          <span class="side-no mono" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
          <a class="side-thumb" href="${urlArtikel(a.slug)}" tabindex="-1" aria-hidden="true">${
            a.gambar
              ? `<img src="/${a.gambar}" alt="" width="1200" height="800" loading="lazy" decoding="async">`
              : `<span class="side-thumb-cover" data-kat="${a.kategori}">${esc(a.coverWord || KAT[a.kategori].label)}</span>`
          }</a>
          <div class="side-text">
            ${chip(a.kategori, "chip-sm")}
            <h3 class="side-item-title"><a href="${urlArtikel(a.slug)}">${esc(a.judul)}</a></h3>
            <time class="mono side-date" datetime="${a.tanggal}">${tglPendek(a.tanggal)}</time>
          </div>
        </li>`
          )
          .join("\n        ")}
      </ol>
      <div class="side-cta" data-kat="opini">
        <p class="mono side-cta-kicker">Suara Warga</p>
        <p class="side-cta-text">Punya cerita dari sekitarmu? Kirim ke redaksi.</p>
        <a class="link-arrow link-arrow-light" href="/tentang.html#kirim">Kirim tulisan ${svgArrow}</a>
      </div>
    </aside>
  </div>
</section>`;

  const terbaruHTML = `<section class="section" id="terbaru" data-daftar aria-labelledby="terbaru-title">
  <div class="wrap">
    <header class="sec-head">
      <div class="sec-head-main">
        <p class="kicker mono">01 — Kabar terbaru</p>
        <h2 id="terbaru-title" class="sec-title display">Kabar dari Kota Mangga</h2>
      </div>
      <p class="sec-desc">Liputan, catatan lapangan, dan suara warga yang baru saja kami terbitkan. Tanpa tunggu sorotan.</p>
    </header>
    <div class="filter-bar" role="group" aria-label="Saring berdasarkan rubrik">
      <button class="chip chip-btn chip-plain" type="button" data-filter="all" aria-pressed="true">Semua</button>
      ${KATEGORI.map(
        (k) =>
          `<button class="chip chip-btn" type="button" data-kat="${k.id}" data-filter="${k.id}" aria-pressed="false">${esc(k.label)}</button>`
      ).join("\n      ")}
    </div>
    <div class="grid grid-3" data-list data-page="6">
      ${terbaru.map((a, i) => cardHTML(a, { hidden: i >= 6, no: String(i + 1).padStart(2, "0") })).join("\n      ")}
    </div>
    <div class="list-foot">
      <p class="filter-count mono" data-count aria-live="polite"></p>
      <button class="btn btn-outline js-more" type="button" hidden>Muat lebih banyak</button>
    </div>
  </div>
</section>`;

  const zine = `<section class="band band-navy" aria-labelledby="zine-title">
  <div class="wrap band-grid">
    <div>
      <p class="kicker mono">02 — Usik &amp; perjuangan</p>
      <h2 id="zine-title" class="sec-title display">Zine, lapak buku, dan ruang baca yang berpindah.</h2>
      <p class="band-lead">Kami percaya pengetahuan tidak seharusnya menunggu di rak berdebu. Zine difotokopi lalu dipinjamkan, buku dibawa ke alun-alun, dan ingatan dirawat bersama lewat bacaan serta diskusi kecil.</p>
      <div class="band-actions">
        <a class="btn btn-accent" href="${urlRubrik("literasi")}">Baca rubrik Literasi ${svgArrow}</a>
        <a class="btn btn-line" href="/tentang.html#kirim">Ajukan kolaborasi</a>
      </div>
      <div class="agenda">
        <h3 class="agenda-title mono">Agenda kolektif</h3>
        <ol class="agenda-list">
          ${AGENDA.map(
            (g) => `<li class="agenda-item">
            <span class="agenda-when mono">${esc(g.kapan)}</span>
            <span class="agenda-what"><strong>${esc(g.apa)}</strong><span class="agenda-where">${esc(g.di)}</span></span>
          </li>`
          ).join("\n          ")}
        </ol>
      </div>
    </div>
    <div class="band-art">
      <div class="zine-cover" aria-hidden="true">
        <div class="zine-cover-top mono">MANGG(A) ZINE — Zine Series</div>
        <div class="zine-cover-title display">ZINE<br>&amp; LAPAK<br>BUKU</div>
        <div class="zine-cover-art"><img src="/assets/img/ilustrasi-zine.svg" alt="" width="1200" height="800" loading="lazy" decoding="async"></div>
        <div class="zine-cover-foot mono">Suara pinggir dari Kota Mangga · Indramayu</div>
      </div>
      <span class="tape tape-a" aria-hidden="true"></span>
      <span class="tape tape-b" aria-hidden="true"></span>
    </div>
  </div>
</section>`;

  const opiniHTML = `<section class="section" aria-labelledby="opini-title">
  <div class="wrap">
    <header class="sec-head">
      <div class="sec-head-main">
        <p class="kicker mono">03 — Ruang opini</p>
        <h2 id="opini-title" class="sec-title display">Suara warga, bukan pelengkap.</h2>
      </div>
      <a class="link-arrow" href="${urlRubrik("opini")}">Semua opini ${svgArrow}</a>
    </header>
    <div class="opini-grid">
      <figure class="manifesto" data-kat="budaya">
        <span class="manifesto-mark display" aria-hidden="true">“</span>
        <blockquote>Suara pinggir bukan kebisingan. Ia catatan yang menolak dilupakan.</blockquote>
        <figcaption class="mono">Manifesto MANGG(A) ZINE</figcaption>
        <p class="manifesto-en mono">Fringe voices sustaining resistance</p>
      </figure>
      <ol class="opini-list">
        ${opini
          .map(
            (a, i) => `<li class="opini-item">
          <span class="opini-no mono" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
          <div>
            <p class="opini-meta mono">${chip("opini", "chip-sm")} <time datetime="${a.tanggal}">${tglPendek(a.tanggal)}</time></p>
            <h3 class="opini-item-title display"><a href="${urlArtikel(a.slug)}">${esc(a.judul)}</a></h3>
            <p class="opini-sum">${esc(a.ringkasan)}</p>
            <p class="card-foot mono">${esc(a.penulis)} <span aria-hidden="true">·</span> ${a.baca} menit baca</p>
          </div>
        </li>`
          )
          .join("\n        ")}
      </ol>
    </div>
  </div>
</section>`;

  const newsletter = `<section class="band band-yellow" aria-labelledby="newsletter-title">
  <div class="wrap newsletter-grid">
    <div class="newsletter-copy">
      <p class="kicker mono">04 — Surat mingguan</p>
      <h2 id="newsletter-title" class="sec-title display">Surat dari Kota Mangga</h2>
      <p>Satu email tiap Jumat: catatan lapangan, kabar lapak buku, dan tulisan pilihan redaksi. Gratis, tanpa spam.</p>
    </div>
    <form class="newsletter js-newsletter" novalidate>
      <label class="field-label" for="nl-email">Alamat email</label>
      <div class="field-row">
        <input class="input" type="email" id="nl-email" name="email" autocomplete="email" placeholder="nama@email.com" required aria-describedby="nl-err">
        <button class="btn btn-primary" type="submit">Langganan ${svgArrow}</button>
      </div>
      <p class="field-error" id="nl-err" data-error></p>
      <p class="form-status" role="status" data-status></p>
    </form>
  </div>
</section>`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITUS.nama,
    url: `${BASE}/`,
    inLanguage: "id-ID",
    description: SITUS.deskripsi,
    publisher: { "@type": "Organization", name: SITUS.nama, url: SITUS.ig },
  };

  return layout({
    judul: `${SITUS.nama} — Suara Pinggir dari Kota Mangga, Indramayu`,
    deskripsi: SITUS.deskripsi,
    path: "/",
    aktif: "beranda",
    jsonLd,
    konten: `${hero}\n${terbaruHTML}\n${zine}\n${opini.length ? opiniHTML : ""}\n${newsletter}`,
  });
}

// ---------- rubrik & indeks ----------
function halamanRubrik(kat) {
  const daftar = kat ? urut.filter((a) => a.kategori === kat.id) : urut;
  const judulKat = kat ? kat.label : "Semua Berita";
  const desk = kat ? kat.desc : "Semua liputan, catatan, dan opini yang diterbitkan Manggazine, diurutkan dari yang terbaru.";
  const aktif = kat ? (NAV.some((n) => n.id === kat.id) ? kat.id : "berita") : "berita";

  const head = `<section class="rub-head"${kat ? ` data-kat="${kat.id}"` : ""}>
  <div class="wrap">
    <p class="kicker mono">${kat ? "Rubrik" : "Indeks berita"}</p>
    <div class="rub-head-row">
      <h1 class="rub-title display">${esc(judulKat)}</h1>
      <p class="rub-desc">${esc(desk)}</p>
    </div>
  </div>
</section>`;

  const filters = `<nav class="filter-bar" aria-label="Pilih rubrik">
    <a class="chip chip-btn chip-plain" href="/rubrik/index.html"${!kat ? ' aria-current="page"' : ""}>Semua</a>
    ${KATEGORI.map(
      (k) =>
        `<a class="chip chip-btn" data-kat="${k.id}" href="${urlRubrik(k.id)}"${kat && kat.id === k.id ? ' aria-current="page"' : ""}>${esc(k.label)}</a>`
    ).join("\n    ")}
  </nav>`;

  const konten = `${head}
<section class="section section-rubrik" data-daftar aria-labelledby="daftar-title">
  <div class="wrap">
    <h2 id="daftar-title" class="sr-only">Daftar berita ${esc(judulKat)}</h2>
    ${filters}
    <div class="grid grid-3" data-list data-page="6">
      ${daftar.map((a, i) => cardHTML(a, { hidden: i >= 6, no: String(i + 1).padStart(2, "0") })).join("\n      ")}
    </div>
    <div class="list-foot">
      <p class="filter-count mono" data-count aria-live="polite"></p>
      <button class="btn btn-outline js-more" type="button" hidden>Muat lebih banyak</button>
    </div>
  </div>
</section>`;

  return layout({
    judul: `${kat ? `Rubrik ${kat.label}` : "Semua Berita"} — ${SITUS.nama}`,
    deskripsi: desk,
    path: kat ? urlRubrik(kat.id) : "/rubrik/index.html",
    aktif,
    konten,
  });
}

// ---------- artikel ----------
function halamanArtikel(a) {
  const k = KAT[a.kategori];
  const rel = terkait(a, 3);
  const url = `${BASE}${urlArtikel(a.slug)}`;

  const gambar = a.gambar
    ? `<div class="wrap wrap-wide">
      <figure class="art-figure">
        <img src="/${a.gambar}" alt="${esc(a.gambarAlt || a.judul)}" width="1200" height="800" fetchpriority="high" decoding="async">
        ${burstSVG([k.label.toUpperCase(), "ZINE"], { rotate: 7 })}
      </figure>
    </div>`
    : "";

  const shareBtns = (extra = "") => `<div class="share-row${extra}">
    <button class="share-btn" type="button" data-share="wa" aria-label="Bagikan ke WhatsApp">WhatsApp</button>
    <button class="share-btn" type="button" data-share="x" aria-label="Bagikan ke X">X</button>
    <button class="share-btn" type="button" data-share="fb" aria-label="Bagikan ke Facebook">Facebook</button>
    <button class="share-btn" type="button" data-share="copy" aria-label="Salin tautan artikel">Salin tautan</button>
  </div>`;

  const konten = `<div class="progress" aria-hidden="true"><span></span></div>
<article class="artikel" data-artikel>
  <header class="art-head">
    <div class="wrap wrap-narrow">
      <nav class="crumb mono" aria-label="Breadcrumb">
        <a href="/index.html">Beranda</a><span aria-hidden="true">/</span><a href="${urlRubrik(k.id)}">${esc(k.label)}</a><span aria-hidden="true">/</span><span aria-current="page">${esc(a.judul)}</span>
      </nav>
      <div class="card-meta art-meta">${chip(k.id)}<time class="mono" datetime="${a.tanggal}">${tglPanjang(a.tanggal)}</time><span class="mono meta-sep">${a.baca} menit baca</span></div>
      <h1 class="art-title display">${esc(a.judul)}</h1>
      <p class="art-deck">${esc(a.ringkasan)}</p>
      <div class="art-byline">
        <span class="avatar display" aria-hidden="true">${esc((a.penulis || "M").trim().charAt(0).toUpperCase() || "M")}</span>
        <div>
          <p class="byline-name">${esc(a.penulis)}</p>
          <p class="byline-role mono">${esc(a.peran || "Redaksi Manggazine")}</p>
        </div>
      </div>
    </div>
  </header>
  ${gambar}
  <div class="wrap art-grid">
    <div class="prose">
      ${renderIsi(a.isi)}
    </div>
    <aside class="art-side" aria-label="Bagikan dan baca juga">
      <div class="side-box">
        <h2 class="side-box-h mono">Bagikan</h2>
        ${shareBtns()}
      </div>
      <div class="side-box">
        <h2 class="side-box-h mono">Baca juga</h2>
        <ul class="side-links">
          ${rel
            .slice(0, 3)
            .map(
              (r) =>
                `<li><a href="${urlArtikel(r.slug)}"><span class="mono side-link-kat" data-kat="${r.kategori}">${esc(KAT[r.kategori].label)}</span><span>${esc(r.judul)}</span></a></li>`
            )
            .join("")}
        </ul>
      </div>
      <div class="side-box side-box-cta" data-kat="opini">
        <p class="mono side-cta-kicker">Punya cerita?</p>
        <p>Kirim tulisanmu ke redaksi Manggazine.</p>
        <a class="link-arrow link-arrow-light" href="/tentang.html#kirim">Kirim tulisan ${svgArrow}</a>
      </div>
    </aside>
  </div>
  <footer class="art-foot wrap wrap-narrow">
    <div class="tag-row"><span class="mono tag-label">Tag</span><ul class="tags">${(a.tags || [])
      .map((t) => `<li><a href="/cari.html?q=${encodeURIComponent(t)}">#${esc(t)}</a></li>`)
      .join("")}</ul></div>
    ${shareBtns()}
  </footer>
</article>
<section class="section section-related" aria-labelledby="related-title">
  <div class="wrap">
    <header class="sec-head">
      <div class="sec-head-main">
        <p class="kicker mono">Baca juga</p>
        <h2 id="related-title" class="sec-title display">Tulisan lain dari Manggazine</h2>
      </div>
      <a class="link-arrow" href="${urlRubrik(k.id)}">Semua ${esc(k.label)} ${svgArrow}</a>
    </header>
    <div class="grid grid-3">
      ${rel.map((r) => cardHTML(r)).join("\n      ")}
    </div>
  </div>
</section>`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: a.judul,
    description: a.ringkasan,
    image: a.gambar ? [`${BASE}/${a.gambar}`] : undefined,
    datePublished: a.tanggal,
    dateModified: a.tanggal,
    inLanguage: "id-ID",
    articleSection: k.label,
    keywords: (a.tags || []).join(", "),
    author: { "@type": "Organization", name: a.penulis },
    publisher: { "@type": "Organization", name: SITUS.nama, url: BASE },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
  };

  return layout({
    judul: `${a.judul} — ${SITUS.nama}`,
    deskripsi: a.ringkasan,
    path: urlArtikel(a.slug),
    ogImage: a.gambar ? `/${a.gambar}` : "/assets/img/og-zine.jpg",
    ogType: "article",
    aktif: NAV.some((n) => n.id === k.id) ? k.id : "berita",
    bodyClass: "hal-artikel",
    jsonLd,
    konten,
  });
}

// ---------- tentang ----------
function tentang() {
  const konten = `<section class="about-hero">
  <div class="wrap about-grid">
    <div data-enter style="--i:0">
      <p class="kicker mono">Tentang MANGG(A) ZINE</p>
      <h1 class="about-title display">Suara pinggir dari <mark>Kota Mangga.</mark></h1>
      <p class="about-lead">Manggazine adalah kolektif zine dan media warga dari Indramayu yang tumbuh dari kebiasaan sederhana: menulis, memotokopi, berbagi bacaan, dan merawat ingatan. Kami mengelola ruang kabar ini sebagai tempat bertemunya cerita warga Kota Mangga.</p>
      <p class="about-en mono">Fringe voices sustaining resistance — a collective from mango city.</p>
      <div class="band-actions">
        <a class="btn btn-accent" href="/rubrik/index.html">Baca berita terbaru ${svgArrow}</a>
        <a class="btn btn-line" href="#kirim">Kirim tulisan</a>
      </div>
    </div>
    <div class="about-art" data-enter style="--i:1" aria-hidden="true">
      <div class="about-card">
        <span class="about-brand" aria-hidden="true">${brandLockup()}</span>
        <p class="mono">Kolektif · Kota Mangga · Indramayu</p>
        <ul class="about-card-tags mono">
          <li>Ruang kabar</li>
          <li>Zine</li>
          <li>Lapak buku</li>
          <li>September Hitam</li>
        </ul>
      </div>
      ${sealSVG()}
    </div>
  </div>
</section>

<section class="section" aria-labelledby="rawat-title">
  <div class="wrap">
    <header class="sec-head">
      <div class="sec-head-main">
        <p class="kicker mono">01 — Yang kami rawat</p>
        <h2 id="rawat-title" class="sec-title display">Empat hal yang kami jaga tetap hidup.</h2>
      </div>
      <p class="sec-desc">Semuanya dikerjakan bersama, dari dapur rumah sampai halaman sekolah.</p>
    </header>
    <div class="nilai-grid">
      ${NILAI.map(
        (n) => `<article class="nilai" data-kat="${n.id}">
        <p class="nilai-no mono">${esc(n.no)}</p>
        <h3 class="nilai-title display">${esc(n.judul)}</h3>
        <p class="nilai-isi">${esc(n.isi)}</p>
      </article>`
      ).join("\n      ")}
    </div>
  </div>
</section>

<section class="band band-navy band-prinsip" aria-labelledby="prinsip-title">
  <div class="wrap prinsip-grid">
    <div>
      <p class="kicker mono">02 — Cara kami bekerja</p>
      <h2 id="prinsip-title" class="sec-title display">Independen, kolektif, dan berpihak pada warga.</h2>
      <p class="band-lead">Kami tidak punya kantor megah atau mesin cetak raksasa. Yang kami punya adalah waktu, keterampilan yang dibagi bersama, dan kepercayaan dari orang-orang yang mau bercerita.</p>
    </div>
    <ol class="prinsip-list">
      <li><span class="mono">01</span><div><h3 class="display">Berpihak pada warga</h3><p>Kami menulis dari sudut pandang orang-orang yang paling terdampak, bukan yang paling berkuasa.</p></div></li>
      <li><span class="mono">02</span><div><h3 class="display">Terbuka dan bisa dikoreksi</h3><p>Setiap tulisan adalah undangan untuk berdiskusi. Kalau ada yang keliru, kami memperbaikinya di depan.</p></div></li>
      <li><span class="mono">03</span><div><h3 class="display">Dikerjakan bersama</h3><p>Warga bisa mengirim kabar, foto, esai, atau menjadi relawan lapak buku dan bengkel zine.</p></div></li>
      <li><span class="mono">04</span><div><h3 class="display">Merawat ingatan</h3><p>Kami menolak lupa pada pelanggaran hak asasi manusia dan ketidakadilan yang pernah terjadi.</p></div></li>
    </ol>
  </div>
</section>

<section class="section section-kirim" id="kirim" aria-labelledby="kirim-title">
  <div class="wrap kirim-grid">
    <div class="kirim-info">
      <p class="kicker mono">03 — Kirim tulisan</p>
      <h2 id="kirim-title" class="sec-title display">Punya cerita dari sekitarmu?</h2>
      <p>Kami menerima surat pembaca, esai, liputan warga, foto, dan kabar lapangan dari Indramayu dan sekitarnya. Tidak perlu jadi penulis profesional. Tulis dengan jujur, kami bantu rapikan bersama.</p>
      <ul class="kirim-list">
        <li><span class="mono">01</span><span>Ceritakan apa, siapa, di mana, dan kapan kejadiannya.</span></li>
        <li><span class="mono">02</span><span>Sertakan foto pendukung bila ada, jangan lupa sumbernya.</span></li>
        <li><span class="mono">03</span><span>Kami akan menghubungimu bila tulisan akan diterbitkan.</span></li>
      </ul>
      <p class="kirim-ig">Atau sapa kami langsung lewat Instagram <a href="${SITUS.ig}" target="_blank" rel="noopener">${esc(SITUS.igHandle)} ${svgUpRight}</a>.</p>
    </div>
    <form class="form-card" id="form-kirim" novalidate>
      <div class="field">
        <label class="field-label" for="f-nama">Nama lengkap</label>
        <input class="input" id="f-nama" name="nama" type="text" autocomplete="name" required minlength="2" aria-describedby="err-nama">
        <p class="field-error" id="err-nama" data-error></p>
      </div>
      <div class="field">
        <label class="field-label" for="f-email">Email</label>
        <input class="input" id="f-email" name="email" type="email" autocomplete="email" required aria-describedby="err-email">
        <p class="field-error" id="err-email" data-error></p>
      </div>
      <div class="field">
        <label class="field-label" for="f-jenis">Jenis kiriman</label>
        <select class="input" id="f-jenis" name="jenis" required aria-describedby="err-jenis">
          <option value="">Pilih jenis kiriman</option>
          <option>Surat pembaca</option>
          <option>Opini atau esai</option>
          <option>Info atau tip</option>
          <option>Liputan warga</option>
          <option>Kolaborasi kolektif</option>
        </select>
        <p class="field-error" id="err-jenis" data-error></p>
      </div>
      <div class="field">
        <label class="field-label" for="f-judul">Judul tulisan</label>
        <input class="input" id="f-judul" name="judul" type="text" required minlength="4" aria-describedby="err-judul">
        <p class="field-error" id="err-judul" data-error></p>
      </div>
      <div class="field">
        <label class="field-label" for="f-pesan">Isi pesan atau ringkasan tulisan</label>
        <textarea class="input" id="f-pesan" name="pesan" rows="6" required minlength="20" aria-describedby="err-pesan"></textarea>
        <p class="field-error" id="err-pesan" data-error></p>
      </div>
      <button class="btn btn-primary btn-block" type="submit">Kirim ke Redaksi ${svgArrow}</button>
      <p class="form-status" role="status" data-status></p>
      <p class="form-note mono">Formulir akan membuka aplikasi email di perangkatmu, lalu mengirimkannya ke redaksi.</p>
    </form>
  </div>
</section>

<section class="band band-yellow band-ig" aria-labelledby="ig-title">
  <div class="wrap ig-grid">
    <div>
      <p class="kicker mono">Ikuti keseharian kolektif</p>
      <h2 id="ig-title" class="sec-title display">Kabar lapak, zine, dan aksi kami muncul di Instagram.</h2>
    </div>
    <a class="btn btn-primary" href="${SITUS.ig}" target="_blank" rel="noopener">Buka ${esc(SITUS.igHandle)} ${svgUpRight}</a>
  </div>
</section>`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `Tentang ${SITUS.nama}`,
    url: `${BASE}/tentang.html`,
    inLanguage: "id-ID",
    about: { "@type": "Organization", name: SITUS.nama, url: SITUS.ig, description: SITUS.deskripsi },
  };

  return layout({
    judul: `Tentang Kami — ${SITUS.nama}`,
    deskripsi:
      "Kenali Manggazine: kolektif dari Kota Mangga, Indramayu, yang merawat ruang kabar warga, zine, lapak buku, dan ingatan September Hitam.",
    path: "/tentang.html",
    aktif: "tentang",
    jsonLd,
    konten,
  });
}

// ---------- cari ----------
function halamanCari() {
  const konten = `<section class="cari-head">
  <div class="wrap wrap-narrow">
    <p class="kicker mono">Pencarian</p>
    <h1 class="rub-title display">Cari di Manggazine</h1>
    <form class="cari-form" id="form-cari" role="search" action="/cari.html" method="get">
      <label class="field-label" for="q-cari">Kata kunci, judul, atau tag</label>
      <div class="field-row">
        <input class="input" id="q-cari" type="search" name="q" placeholder="Misalnya: lapak buku, mangga, zine…" autocomplete="off">
        <button class="btn btn-primary" type="submit">Cari ${svgSearch}</button>
      </div>
    </form>
    <div class="cari-saran">
      <span class="mono">Coba:</span>
      <a class="tag-link" href="/cari.html?q=zine">#zine</a>
      <a class="tag-link" href="/cari.html?q=mangga">#mangga</a>
      <a class="tag-link" href="/cari.html?q=lapak%20buku">#lapak buku</a>
      <a class="tag-link" href="/cari.html?q=pesisir">#pesisir</a>
    </div>
  </div>
</section>
<section class="section section-cari" aria-label="Hasil pencarian">
  <div class="wrap">
    <p class="filter-count mono" id="cari-info" aria-live="polite"></p>
    <div class="grid grid-3" id="hasil-cari"></div>
    <noscript><p class="cari-noscript">Aktifkan JavaScript untuk menggunakan pencarian, atau buka <a href="/rubrik/index.html">indeks berita</a>.</p></noscript>
  </div>
</section>`;

  return layout({
    judul: `Cari Berita — ${SITUS.nama}`,
    deskripsi: "Cari berita, liputan, opini, dan tag di arsip Manggazine.",
    path: "/cari.html",
    aktif: "",
    skrip: "/assets/js/search-index.js",
    konten,
  });
}

function halaman404() {
  const konten = `<section class="notfound">
  <div class="wrap wrap-narrow">
    <p class="kicker mono">404 — Salah alamat</p>
    <h1 class="rub-title display">Halaman ini tidak ada di lapak kami.</h1>
    <p class="rub-desc">Mungkin tautannya sudah berubah atau salah ketik. Coba kembali ke beranda, atau telusuri berita terbaru.</p>
    <div class="band-actions">
      <a class="btn btn-primary" href="/index.html">Ke beranda ${svgArrow}</a>
      <a class="btn btn-outline" href="/rubrik/index.html">Semua berita</a>
    </div>
  </div>
</section>`;
  return layout({
    judul: `Halaman tidak ditemukan — ${SITUS.nama}`,
    deskripsi: "Halaman yang kamu cari tidak ditemukan.",
    path: "/404.html",
    aktif: "",
    konten,
  });
}

// ---------- panel redaksi ----------

function halamanAdmin() {
  const opsiKategori = KATEGORI.map((k) => `<option value="${esc(k.id)}">${esc(k.label)}</option>`).join("");

  const konten = `<section class="cari-head">
  <div class="wrap wrap-narrow">
    <p class="kicker mono">Panel Redaksi — MANGG(A) ZINE</p>
    <h1 class="rub-title display">Ruang kerja redaksi</h1>
    <p class="rub-desc admin-lead">Terbitkan berita, unggah gambar, dan sunting arsip. Setiap perubahan langsung membangun ulang halaman publik agar bisa dibaca semua orang.</p>
  </div>
</section>

<section class="section admin-sec" id="admin-login" aria-labelledby="admin-login-title">
  <div class="wrap wrap-narrow">
    <form class="form-card admin-login-card" id="form-login" novalidate>
      <h2 id="admin-login-title" class="sec-title display admin-login-title">Masuk redaksi</h2>
      <div class="field">
        <label class="field-label" for="admin-sandi">Kata sandi redaksi</label>
        <input class="input" id="admin-sandi" name="sandi" type="password" autocomplete="current-password" required minlength="4">
        <p class="field-error" id="admin-login-err" data-error role="alert"></p>
      </div>
      <button class="btn btn-primary" type="submit">Masuk ke panel</button>
      <p class="form-note mono">Hanya untuk pengurus redaksi. Sesi tersimpan di perambanmu dan berakhir otomatis setelah 12 jam.</p>
    </form>
  </div>
</section>

<section class="section admin-sec" id="admin-panel" hidden aria-label="Panel redaksi">
  <div class="wrap admin-grid">
    <div>
      <div class="admin-bar">
        <div>
          <p class="kicker mono">Panel redaksi</p>
          <h2 class="sec-title display" id="admin-form-title">Tulisan baru</h2>
        </div>
        <div class="admin-bar-actions">
          <button class="btn btn-sm btn-outline" type="button" id="admin-baru">+ Tulisan baru</button>
          <button class="btn btn-sm btn-outline" type="button" id="admin-keluar">Keluar</button>
        </div>
      </div>
      <form class="form-card admin-form" id="form-admin" novalidate>
        <input type="hidden" id="f-slug-lama" value="">
        <div class="field">
          <label class="field-label" for="f-judul">Judul berita</label>
          <input class="input" id="f-judul" name="judul" type="text" required maxlength="180" autocomplete="off">
        </div>
        <div class="admin-row">
          <div class="field">
            <label class="field-label" for="f-slug">Slug URL</label>
            <input class="input" id="f-slug" name="slug" type="text" maxlength="72" autocomplete="off" placeholder="otomatis-dari-judul" aria-describedby="f-slug-note">
            <p class="form-note mono" id="f-slug-note">Kosongkan agar dibuat otomatis dari judul. Terbit di /artikel/&lt;slug&gt;.html</p>
          </div>
          <div class="field">
            <label class="field-label" for="f-kategori">Rubrik</label>
            <select class="input" id="f-kategori" name="kategori" required>
              ${opsiKategori}
            </select>
          </div>
        </div>
        <div class="field">
          <label class="field-label" for="f-ringkasan">Ringkasan / dek</label>
          <textarea class="input admin-textarea-sm" id="f-ringkasan" name="ringkasan" rows="3" required maxlength="500"></textarea>
        </div>
        <div class="admin-row admin-row-3">
          <div class="field">
            <label class="field-label" for="f-penulis">Penulis</label>
            <input class="input" id="f-penulis" name="penulis" type="text" autocomplete="off">
          </div>
          <div class="field">
            <label class="field-label" for="f-peran">Peran / afiliasi</label>
            <input class="input" id="f-peran" name="peran" type="text" autocomplete="off">
          </div>
        </div>
        <div class="admin-row admin-row-3">
          <div class="field">
            <label class="field-label" for="f-tanggal">Tanggal terbit</label>
            <input class="input" id="f-tanggal" name="tanggal" type="date">
          </div>
          <div class="field">
            <label class="field-label" for="f-baca">Menit baca</label>
            <input class="input" id="f-baca" name="baca" type="number" min="1" max="90" value="3">
          </div>
          <div class="field">
            <label class="field-label" for="f-unggulan">Penempatan</label>
            <select class="input" id="f-unggulan" name="unggulan">
              <option value="">Biasa</option>
              <option value="pilihan">Pilihan Redaksi</option>
              <option value="utama">Liputan Utama (hero beranda)</option>
            </select>
          </div>
        </div>
        <div class="field">
          <label class="field-label" for="f-tags">Tag (pisahkan koma)</label>
          <input class="input" id="f-tags" name="tags" type="text" placeholder="zine, lapak buku, indramayu">
        </div>
        <fieldset class="admin-upload">
          <legend class="field-label">Gambar utama</legend>
          <div class="admin-row">
            <div class="field">
              <label class="field-label" for="f-file">Unggah gambar</label>
              <input class="input admin-file" id="f-file" name="file" type="file" accept="image/jpeg,image/png,image/webp,image/gif">
              <p class="form-note mono" id="f-file-status" role="status"></p>
            </div>
          </div>
          <div class="admin-preview" id="admin-preview" hidden>
            <img id="admin-preview-img" src="" alt="Pratinjau gambar" width="480" height="320">
            <button class="btn btn-sm btn-outline" type="button" id="admin-hapus-gambar">Hapus gambar</button>
          </div>
          <div class="admin-row">
            <div class="field">
              <label class="field-label" for="f-gambar-alt">Teks alternatif gambar</label>
              <input class="input" id="f-gambar-alt" name="gambarAlt" type="text" maxlength="160">
            </div>
            <div class="field">
              <label class="field-label" for="f-cover-word">Kata sampul (bila tanpa gambar)</label>
              <input class="input" id="f-cover-word" name="coverWord" type="text" maxlength="40" placeholder="mis. ZINE">
            </div>
          </div>
        </fieldset>
        <div class="field">
          <div class="admin-isi-head">
            <label class="field-label" for="f-isi">Isi tulisan</label>
            <div class="admin-toolbar" role="group" aria-label="Sisipkan format">
              <button class="btn btn-sm btn-outline" type="button" data-sisip="h2">+ Subjudul</button>
              <button class="btn btn-sm btn-outline" type="button" data-sisip="q">+ Kutipan</button>
              <button class="btn btn-sm btn-outline" type="button" data-sisip="ul">+ Daftar</button>
              <button class="btn btn-sm btn-outline" type="button" data-sisip="ol">+ Daftar nomor</button>
            </div>
          </div>
          <textarea class="input admin-isi" id="f-isi" name="isi" rows="18" required></textarea>
          <p class="form-note mono" id="f-isi-note">Pisahkan paragraf dengan baris kosong. “## Subjudul” (spasi opsional), “&gt; Kutipan” (baris terakhir “&gt; — Sumber”), “- Daftar”, “1. Daftar nomor”. Lihat pratinjau di bawah.</p>
          <div class="admin-pratinjau-wrap">
            <p class="admin-pratinjau-label mono">Pratinjau isi</p>
            <div class="admin-pratinjau prose" id="admin-pratinjau" role="region" aria-label="Pratinjau isi tulisan" tabindex="0"><p class="admin-pratinjau-kosong">Pratinjau muncul di sini saat kamu menulis.</p></div>
          </div>
        </div>
        <p class="field-error" id="admin-form-err" role="alert"></p>
        <div class="admin-form-actions">
          <button class="btn btn-primary" type="submit" id="admin-simpan">Simpan &amp; terbitkan</button>
          <button class="btn btn-outline" type="button" id="admin-batal">Batal</button>
        </div>
      </form>
    </div>
    <aside class="admin-side" aria-label="Daftar tulisan">
      <div class="side-box">
        <h2 class="side-box-h mono">Arsip tulisan (<span id="admin-jumlah">0</span>)</h2>
        <ul class="admin-list" id="admin-list"></ul>
        <p class="form-note mono" id="admin-list-note">Memuat…</p>
      </div>
    </aside>
  </div>
</section>`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `Panel Redaksi — ${SITUS.nama}`,
    url: `${BASE}/admin/`,
    inLanguage: "id-ID",
  };

  return layout({
    judul: `Panel Redaksi — ${SITUS.nama}`,
    deskripsi: "Panel redaksi MANGG(A) ZINE: terbitkan dan sunting berita.",
    path: "/admin/",
    aktif: "panel",
    skrip: "/assets/js/admin.js",
    jsonLd,
    konten,
  });
}

// ---------- tulis file ----------
const tulis = (rel, isi) => {
  const target = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const tmp = `${target}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, isi);
  fs.renameSync(tmp, target);
  console.log("tulis", rel);
};

tulis("index.html", beranda());
tulis("tentang.html", tentang());
tulis("cari.html", halamanCari());
tulis("404.html", halaman404());
tulis("admin/index.html", halamanAdmin());
tulis("rubrik/index.html", halamanRubrik(null));
for (const k of KATEGORI) tulis(`rubrik/${k.id}.html`, halamanRubrik(k));
for (const a of ARTIKEL) tulis(`artikel/${a.slug}.html`, halamanArtikel(a));

// Hapus halaman artikel yang tulisannya sudah dihapus lewat panel admin.
{
  const slugAktif = new Set(ARTIKEL.map((a) => `${a.slug}.html`));
  const dirArtikel = path.join(ROOT, "artikel");
  for (const f of fs.readdirSync(dirArtikel)) {
    if (f.endsWith(".html") && !slugAktif.has(f)) {
      fs.unlinkSync(path.join(dirArtikel, f));
      console.log("hapus", `artikel/${f}`);
    }
  }
}

const indeks = urut.map((a) => ({
  judul: a.judul,
  ringkasan: a.ringkasan,
  kategori: a.kategori,
  label: KAT[a.kategori].label,
  tanggal: a.tanggal,
  tanggalTeks: tglPendek(a.tanggal),
  baca: a.baca,
  penulis: a.penulis,
  gambar: a.gambar,
  coverWord: a.coverWord || "",
  url: urlArtikel(a.slug),
  rubrikUrl: urlRubrik(a.kategori),
  teks: [a.judul, a.ringkasan, KAT[a.kategori].label, ...(a.tags || [])].join(" ").toLowerCase(),
}));
tulis("assets/js/search-index.js", `window.MANGGACARI = ${JSON.stringify(indeks).replace(/</g, "\\u003c")};\n`);

tulis(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${["/", "/tentang.html", "/rubrik/index.html", ...KATEGORI.map((k) => urlRubrik(k.id)), ...urut.map((a) => urlArtikel(a.slug))]
  .map((u) => `  <url><loc>${esc(BASE + u)}</loc></url>`)
  .join("\n")}
</urlset>
`
);

tulis(
  "robots.txt",
  `User-agent: *
Disallow: /admin/
Allow: /

Sitemap: ${BASE}/sitemap.xml
`
);

console.log(`Selesai: ${ARTIKEL.length} artikel, ${KATEGORI.length} rubrik.`);
