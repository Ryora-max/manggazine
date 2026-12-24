// Server Manggazine: menyajikan situs hasil build + API panel redaksi.
// Jalankan: node server.mjs   (Opsional: PORT, ADMIN_PASSWORD)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { ROOT, bacaArtikel, simpanArtikel, slugify, parseIsi, isiKeTeks } from "./tools/data.mjs";
import { SITUS, KATEGORI } from "./tools/content.mjs";
import { renderIsi } from "./tools/format.mjs";

const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || (process.env.PORT ? "0.0.0.0" : "127.0.0.1");
const KAT = Object.fromEntries(KATEGORI.map((k) => [k.id, k]));
const SANDI = process.env.ADMIN_PASSWORD || "manggazine123";
const SANDI_BAWAAN = !process.env.ADMIN_PASSWORD;
const SESI_UMUR = 12 * 60 * 60 * 1000;
const MAKS_UNGGAH = 5 * 1024 * 1024;
const MAKS_BADAN = 8 * 1024 * 1024;
const UPLOAD_DIR = path.join(ROOT, "assets", "uploads");
const COOKIE = "mz_sesi";
const ULANGI_MENIT = 10;

// Kata sandi di-hash di memori (scrypt + garam acak), bukan disimpan polos.
const garam = crypto.randomBytes(16);
const hashSandi = crypto.scryptSync(SANDI, garam, 64);
const sandiCocok = (input) => crypto.timingSafeEqual(hashSandi, crypto.scryptSync(String(input ?? ""), garam, 64));

/** @type {Map<string, number>} token -> kedaluwarsa (ms) */
const sesi = new Map();
/** @type {Map<string, { n: number, reset: number }>} pembatas percobaan login */
const percobaan = new Map();

const galat = (pesan, status = 400) => Object.assign(new Error(pesan), { status });
const teks = (v, maks = 200) => String(v ?? "").trim().slice(0, maks);

// ---------- util HTTP ----------
function kirimJSON(res, status, data, headers = {}) {
  const body = Buffer.from(JSON.stringify(data));
  res.writeHead(status, { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers });
  res.end(body);
}

function bacaCookie(req) {
  const out = {};
  for (const bagian of (req.headers.cookie || "").split(";")) {
    const i = bagian.indexOf("=");
    if (i <= 0) continue;
    const mentah = bagian.slice(i + 1).trim();
    try {
      out[bagian.slice(0, i).trim()] = decodeURIComponent(mentah);
    } catch {
      out[bagian.slice(0, i).trim()] = mentah;
    }
  }
  return out;
}

function tokenAktif(req) {
  const token = bacaCookie(req)[COOKIE];
  if (!token) return null;
  const exp = sesi.get(token);
  if (!exp || Date.now() > exp) {
    sesi.delete(token);
    return null;
  }
  return token;
}

function cookieSesi(token, maxAgeDetik) {
  const https = process.env.COOKIE_SECURE === "1";
  return `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAgeDetik}${https ? "; Secure" : ""}`;
}

function asalSah(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === (req.headers["x-forwarded-host"] || req.headers.host);
  } catch {
    return false;
  }
}

function bacaBadan(req) {
  return new Promise((resolve, reject) => {
    let ukuran = 0;
    const potongan = [];
    req.on("data", (c) => {
      ukuran += c.length;
      if (ukuran > MAKS_BADAN) {
        reject(galat("Permintaan terlalu besar.", 413));
        req.destroy();
        return;
      }
      potongan.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(potongan).toString("utf8")));
    req.on("error", reject);
  });
}

async function bacaJSON(req) {
  const isi = await bacaBadan(req);
  if (!isi) return {};
  try {
    const v = JSON.parse(isi);
    if (v && typeof v === "object" && !Array.isArray(v)) return v;
  } catch {
    /* jatuh ke galat di bawah */
  }
  throw galat("Isi permintaan bukan JSON yang valid.");
}

function bolehLogin(ip) {
  const now = Date.now();
  const r = percobaan.get(ip);
  if (!r || now > r.reset) {
    percobaan.set(ip, { n: 0, reset: now + ULANGI_MENIT * 60 * 1000 });
    return true;
  }
  return r.n < 8;
}

// ---------- normalisasi tulisan ----------
const POLA_GAMBAR = /^assets\/(?:uploads|img)\/[A-Za-z0-9][A-Za-z0-9._-]*\.(?:jpe?g|png|webp|gif)$/i;

function normalGambar(v) {
  if (typeof v !== "string" || !v.trim()) return null;
  const rel = v.trim().replace(/^\/+/, "");
  if (!POLA_GAMBAR.test(rel)) throw galat("Path gambar tidak diizinkan.");
  if (!fs.existsSync(path.join(ROOT, rel))) throw galat("File gambar tidak ditemukan di server.");
  return rel;
}

function normalTanggal(v) {
  const s = String(v || "").trim();
  if (!s) return new Date().toISOString().slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const d = new Date(`${s}T00:00:00Z`);
    if (!Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s) return s;
  }
  throw galat("Tanggal tidak valid (format YYYY-MM-DD).");
}

function normalTags(v) {
  const arr = Array.isArray(v) ? v : String(v || "").split(",");
  const out = [];
  for (const t of arr) {
    const s = teks(t, 40).replace(/^#/, "");
    const kunci = s.toLowerCase();
    if (s && !out.some((x) => x.toLowerCase() === kunci)) out.push(s);
    if (out.length >= 12) break;
  }
  return out;
}

function normalIsi(body) {
  let isi = [];
  if (Array.isArray(body.isi)) {
    for (const b of body.isi) {
      if (!b || typeof b !== "object") continue;
      if (typeof b.p === "string" && b.p.trim()) isi.push({ p: teks(b.p, 20000) });
      else if (typeof b.h2 === "string" && b.h2.trim()) isi.push({ h2: teks(b.h2, 200) });
      else if (typeof b.q === "string" && b.q.trim()) isi.push(b.by ? { q: teks(b.q, 4000), by: teks(b.by, 160) } : { q: teks(b.q, 4000) });
      else if (Array.isArray(b.ul)) {
        const items = b.ul.map((x) => teks(x, 1000)).filter(Boolean);
        if (items.length) isi.push({ ul: items });
      } else if (Array.isArray(b.ol)) {
        const items = b.ol.map((x) => teks(x, 1000)).filter(Boolean);
        if (items.length) isi.push({ ol: items });
      }
    }
  } else {
    isi = parseIsi(String(body.isiTeks ?? "").slice(0, 100000));
  }
  if (!isi.length) throw galat("Isi tulisan tidak boleh kosong.");
  return isi;
}

function normalArtikel(body, lama, semua) {
  const judul = teks(body.judul, 180);
  if (judul.length < 4) throw galat("Judul wajib diisi (minimal 4 karakter).");
  const ringkasan = teks(body.ringkasan, 500);
  if (ringkasan.length < 12) throw galat("Ringkasan wajib diisi (minimal 12 karakter).");
  const kategori = String(body.kategori || "");
  if (!KAT[kategori]) throw galat("Rubrik tidak dikenal.");

  let slug;
  if (typeof body.slug === "string" && body.slug.trim()) {
    slug = slugify(body.slug);
    if (!slug) throw galat("Slug tidak valid.");
    if (semua.some((a) => a.slug === slug && a.slug !== (lama && lama.slug))) {
      throw galat(`Slug "${slug}" sudah dipakai tulisan lain.`, 409);
    }
  } else if (lama) {
    slug = lama.slug;
  } else {
    const dasar = slugify(judul) || "tulisan";
    slug = dasar;
    let n = 2;
    while (semua.some((a) => a.slug === slug)) slug = `${dasar}-${n++}`;
  }

  const gambar = normalGambar(body.gambar);
  const unggulan = body.unggulan === "utama" || body.unggulan === "pilihan" ? body.unggulan : null;

  return {
    slug,
    judul,
    ringkasan,
    kategori,
    penulis: teks(body.penulis, 80) || "Redaksi Manggazine",
    peran: teks(body.peran, 80) || `Redaksi ${SITUS.nama}`,
    tanggal: normalTanggal(body.tanggal),
    baca: Math.min(90, Math.max(1, Math.trunc(Number(body.baca) || 3))),
    gambar,
    gambarAlt: teks(body.gambarAlt, 160) || judul,
    coverWord: (teks(body.coverWord, 40) || KAT[kategori].label).toUpperCase(),
    unggulan,
    tags: normalTags(body.tags),
    isi: normalIsi(body),
  };
}

function jalankanBuild() {
  try {
    execFileSync(process.execPath, [path.join(ROOT, "tools", "build.mjs")], {
      cwd: ROOT,
      encoding: "utf8",
      timeout: 120000,
      windowsHide: true,
    });
  } catch (e) {
    const pesan = String(e.stderr || e.message || "").trim().split(/\r?\n/).slice(-3).join(" ");
    throw galat(`Build gagal: ${pesan}`, 500);
  }
}

function terapkanUtama(daftar, utama) {
  if (utama.unggulan !== "utama") return;
  for (const a of daftar) {
    if (a.slug !== utama.slug && a.unggulan === "utama") a.unggulan = null;
  }
}

// ---------- unggah gambar ----------
const EKSTENSI = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

function magicCocok(buf, mime) {
  if (mime === "image/jpeg") return buf.length > 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (mime === "image/png") return buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (mime === "image/webp") return buf.length > 12 && buf.toString("ascii", 0, 4) === "RIFF" && buf.toString("ascii", 8, 12) === "WEBP";
  if (mime === "image/gif") return buf.length > 6 && /^GIF8[79]a$/.test(buf.toString("ascii", 0, 6));
  return false;
}

function simpanUnggahan(body) {
  const mime = String(body.tipe || "").toLowerCase();
  const ext = EKSTENSI[mime];
  if (!ext) throw galat("Format gambar harus JPG, PNG, WebP, atau GIF.");
  let b64 = String(body.data || "");
  const koma = b64.indexOf(",");
  if (b64.startsWith("data:") && koma >= 0) b64 = b64.slice(koma + 1);
  b64 = b64.replace(/\s+/g, "");
  if (!b64 || !/^[A-Za-z0-9+/=]+$/.test(b64)) throw galat("Data gambar tidak valid.");
  const buf = Buffer.from(b64, "base64");
  if (!buf.length) throw galat("Berkas gambar kosong.");
  if (buf.length > MAKS_UNGGAH) throw galat("Ukuran gambar melebihi 5 MB.", 413);
  if (!magicCocok(buf, mime)) throw galat("Isi berkas bukan gambar yang valid.");
  const dasar = (slugify(String(body.nama || "").replace(/\.[^.]+$/, "")) || "gambar").slice(0, 48);
  const nama = `${dasar}-${Date.now().toString(36)}${crypto.randomBytes(2).toString("hex")}.${ext}`;
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  fs.writeFileSync(path.join(UPLOAD_DIR, nama), buf);
  return { ok: true, url: `/assets/uploads/${nama}`, nama, ukuran: buf.length };
}

// ---------- API ----------
async function tanganiApi(req, res, pathname) {
  const metode = req.method || "GET";
  const perluAuth = (token) => {
    if (!token) throw galat("Sesi tidak aktif. Silakan masuk lagi.", 401);
  };
  if (metode !== "GET" && metode !== "HEAD" && !asalSah(req)) throw galat("Asal permintaan tidak diizinkan.", 403);

  if (pathname === "/api/session" && metode === "GET") {
    return kirimJSON(res, 200, { ok: true, masuk: Boolean(tokenAktif(req)) });
  }

  if (pathname === "/api/login" && metode === "POST") {
    const ip = req.socket.remoteAddress || "?";
    if (!bolehLogin(ip)) throw galat("Terlalu banyak percobaan. Coba lagi beberapa menit lagi.", 429);
    const body = await bacaJSON(req);
    if (!sandiCocok(body.sandi)) {
      const r = percobaan.get(ip);
      if (r) r.n++;
      throw galat("Kata sandi salah.", 401);
    }
    percobaan.delete(ip);
    const token = crypto.randomBytes(32).toString("hex");
    sesi.set(token, Date.now() + SESI_UMUR);
    return kirimJSON(res, 200, { ok: true }, { "set-cookie": cookieSesi(token, SESI_UMUR / 1000) });
  }

  if (pathname === "/api/logout" && metode === "POST") {
    const token = tokenAktif(req);
    if (token) sesi.delete(token);
    return kirimJSON(res, 200, { ok: true }, { "set-cookie": cookieSesi("", 0) });
  }

  if (pathname === "/api/upload" && metode === "POST") {
    perluAuth(tokenAktif(req));
    return kirimJSON(res, 200, simpanUnggahan(await bacaJSON(req)));
  }

  if (pathname === "/api/preview" && metode === "POST") {
    perluAuth(tokenAktif(req));
    const body = await bacaJSON(req);
    const isi = parseIsi(String(body.isiTeks ?? "").slice(0, 100000));
    return kirimJSON(res, 200, { ok: true, html: renderIsi(isi, { dropcap: false }) });
  }

  if (pathname === "/api/posts" && metode === "GET") {
    perluAuth(tokenAktif(req));
    const semua = bacaArtikel()
      .map((a, i) => ({
        urutan: i,
        slug: a.slug,
        judul: a.judul,
        ringkasan: a.ringkasan,
        kategori: a.kategori,
        label: KAT[a.kategori] ? KAT[a.kategori].label : a.kategori,
        penulis: a.penulis,
        peran: a.peran,
        tanggal: a.tanggal,
        baca: a.baca,
        gambar: a.gambar || null,
        gambarAlt: a.gambarAlt || "",
        coverWord: a.coverWord || "",
        unggulan: a.unggulan || null,
        tags: a.tags || [],
        isiTeks: isiKeTeks(a.isi || []),
        url: `/artikel/${a.slug}.html`,
      }))
      .sort((x, y) => (x.tanggal === y.tanggal ? x.urutan - y.urutan : x.tanggal < y.tanggal ? 1 : -1));
    return kirimJSON(res, 200, { ok: true, posts: semua });
  }

  if (pathname === "/api/posts" && metode === "POST") {
    perluAuth(tokenAktif(req));
    const daftar = bacaArtikel();
    const post = normalArtikel(await bacaJSON(req), null, daftar);
    daftar.push(post);
    terapkanUtama(daftar, post);
    simpanArtikel(daftar);
    jalankanBuild();
    return kirimJSON(res, 201, { ok: true, post });
  }

  const cocok = /^\/api\/posts\/([^/]+)$/.exec(pathname);
  if (cocok) {
    perluAuth(tokenAktif(req));
    let slugMentah;
    try {
      slugMentah = decodeURIComponent(cocok[1]);
    } catch {
      throw galat("Slug tulisan tidak valid.");
    }
    const slugLama = slugify(slugMentah);
    const daftar = bacaArtikel();
    const idx = daftar.findIndex((a) => a.slug === slugLama);
    if (idx === -1) throw galat("Tulisan tidak ditemukan.", 404);

    if (metode === "PUT") {
      const post = normalArtikel(await bacaJSON(req), daftar[idx], daftar);
      daftar[idx] = post;
      terapkanUtama(daftar, post);
      simpanArtikel(daftar);
      jalankanBuild();
      return kirimJSON(res, 200, { ok: true, post });
    }
    if (metode === "DELETE") {
      if (daftar.length <= 1) throw galat("Tidak bisa menghapus tulisan terakhir.", 400);
      daftar.splice(idx, 1);
      simpanArtikel(daftar);
      jalankanBuild();
      return kirimJSON(res, 200, { ok: true });
    }
  }

  throw galat("Endpoint tidak ditemukan.", 404);
}

// ---------- berkas statis ----------
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

const HEADER_AMAN = {
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
  "content-security-policy":
    "default-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'self'; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'",
};

const TERTUTUP = new Set(["tools", "data", "node_modules"]);
const BERKAS_TERTUTUP = new Set(["server.mjs", "README.md", "package.json", "package-lock.json"]);

function bolehDisajikan(rel) {
  const bagian = rel.split(/[\\/]+/).filter(Boolean);
  if (bagian.some((b) => b.startsWith("."))) return false;
  if (TERTUTUP.has(bagian[0])) return false;
  const nama = bagian[bagian.length - 1];
  if (BERKAS_TERTUTUP.has(nama) || nama.endsWith(".mjs")) return false;
  return Object.hasOwn(MIME, path.extname(nama).toLowerCase());
}

function kirimBerkas(req, res, file, status = 200) {
  const stat = fs.statSync(file);
  if (stat.isDirectory()) return false;
  res.writeHead(status, {
    ...HEADER_AMAN,
    "content-type": MIME[path.extname(file).toLowerCase()] || "application/octet-stream",
    "content-length": stat.size,
    "cache-control": "no-cache",
  });
  if (req.method === "HEAD") res.end();
  else fs.createReadStream(file).pipe(res);
  return true;
}

function tanganiStatis(req, res, pathname) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    return kirimJSON(res, 405, { ok: false, galat: "Metode tidak diizinkan." }, { allow: "GET, HEAD" });
  }
  if (pathname === "/admin") {
    res.writeHead(301, { location: "/admin/" });
    return res.end();
  }
  let rel = pathname.replace(/^\/+/, "");
  if (!rel || rel.endsWith("/")) rel += "index.html";
  const target = path.resolve(ROOT, rel);
  const akar = path.resolve(ROOT);

  if (
    !target.startsWith(akar + path.sep) ||
    !bolehDisajikan(rel) ||
    !fs.existsSync(target) ||
    fs.statSync(target).isDirectory()
  ) {
    return kirimBerkas(req, res, path.join(akar, "404.html"), 404);
  }
  kirimBerkas(req, res, target);
}

// ---------- server ----------
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", "http://localhost");
    let pathname;
    try {
      pathname = decodeURIComponent(url.pathname);
    } catch {
      throw galat("Alamat tidak valid.", 400);
    }
    if (pathname.startsWith("/api/")) return await tanganiApi(req, res, pathname);
    return tanganiStatis(req, res, pathname);
  } catch (e) {
    const status = Number(e.status) || 500;
    if (status >= 500) console.error("[galat]", e.message);
    if (!res.headersSent) kirimJSON(res, status, { ok: false, galat: status >= 500 && !e.status ? "Kesalahan server." : e.message });
    else res.end();
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Manggazine jalan di http://${HOST}:${PORT}`);
  console.log(`Panel redaksi: http://${HOST}:${PORT}/admin/`);
  if (SANDI_BAWAAN) {
    console.log("PERINGATAN: ADMIN_PASSWORD belum diset — memakai sandi bawaan. Set ADMIN_PASSWORD sebelum publikasi.");
  }
});
