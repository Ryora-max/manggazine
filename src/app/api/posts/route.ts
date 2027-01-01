import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { listPosts, createPost, countPosts } from "@/lib/db/queries";
import { parseIsi, isiKeTeks } from "@/lib/format";
import { KAT } from "@/lib/site";
import { slugify } from "@/lib/slugify";
import { revalidateEditorialContent } from "@/lib/revalidate";

function teks(v: unknown, maks = 200): string {
  return String(v ?? "").trim().slice(0, maks);
}

function normalGambar(v: unknown): string | null {
  if (typeof v !== "string" || !v.trim()) return null;
  const rel = v.trim().replace(/^\/+/, "");
  if (!/^(https?:\/\/|assets\/|uploads\/)/.test(rel)) {
    throw new Error("Path gambar tidak valid.");
  }
  return rel;
}

function normalTanggal(v: unknown): string {
  const s = String(v || "").trim();
  if (!s) return new Date().toISOString().slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const d = new Date(`${s}T00:00:00Z`);
    if (!Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s) return s;
  }
  return new Date().toISOString().slice(0, 10);
}

function normalTags(v: unknown): string[] {
  const arr = Array.isArray(v) ? v : String(v || "").split(",");
  const out: string[] = [];
  for (const t of arr) {
    const s = teks(t, 40).replace(/^#/, "");
    const kunci = s.toLowerCase();
    if (s && !out.some((x) => x.toLowerCase() === kunci)) out.push(s);
    if (out.length >= 12) break;
  }
  return out;
}

function normalIsi(body: Record<string, unknown>): { p?: string; h2?: string; q?: string; by?: string; ul?: string[]; ol?: string[] }[] {
  let isi: { p?: string; h2?: string; q?: string; by?: string; ul?: string[]; ol?: string[] }[] = [];
  if (Array.isArray(body.isi)) {
    for (const b of body.isi as Record<string, unknown>[]) {
      if (!b || typeof b !== "object") continue;
      if (typeof b.p === "string" && b.p.trim()) isi.push({ p: teks(b.p, 20000) });
      else if (typeof b.h2 === "string" && b.h2.trim()) isi.push({ h2: teks(b.h2, 200) });
      else if (typeof b.q === "string" && b.q.trim()) isi.push(b.by ? { q: teks(b.q, 4000), by: teks(b.by, 160) } : { q: teks(b.q, 4000) });
      else if (Array.isArray(b.ul)) {
        const items = b.ul.map((x: unknown) => teks(x, 1000)).filter(Boolean);
        if (items.length) isi.push({ ul: items });
      } else if (Array.isArray(b.ol)) {
        const items = b.ol.map((x: unknown) => teks(x, 1000)).filter(Boolean);
        if (items.length) isi.push({ ol: items });
      }
    }
  } else {
    isi = parseIsi(String(body.isiTeks ?? "").slice(0, 100000));
  }
  if (!isi.length) throw new Error("Isi tulisan tidak boleh kosong.");
  return isi;
}

export async function GET() {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Sesi tidak aktif." }, { status: 401 });
  }
  try {
    const daftar = await listPosts();
    const posts = daftar.map((a, i) => ({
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
    })).sort((x, y) => (x.tanggal === y.tanggal ? x.urutan - y.urutan : x.tanggal < y.tanggal ? 1 : -1));
    return NextResponse.json({ ok: true, posts });
  } catch {
    return NextResponse.json({ ok: false, error: "Gagal memuat tulisan." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!(await isAuthenticated())) {
    return NextResponse.json({ ok: false, error: "Sesi tidak aktif." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const daftar = await listPosts();
    const semua = daftar;

    const judul = teks(body.judul, 180);
    if (judul.length < 4) throw new Error("Judul wajib diisi (minimal 4 karakter).");
    const ringkasan = teks(body.ringkasan, 500);
    if (ringkasan.length < 12) throw new Error("Ringkasan wajib diisi (minimal 12 karakter).");
    const kategori = String(body.kategori || "");
    if (!KAT[kategori]) throw new Error("Rubrik tidak dikenal.");

    let slug: string;
    if (typeof body.slug === "string" && body.slug.trim()) {
      slug = slugify(body.slug);
      if (!slug) throw new Error("Slug tidak valid.");
      if (semua.some((a) => a.slug === slug)) {
        return NextResponse.json({ ok: false, error: `Slug "${slug}" sudah dipakai tulisan lain.` }, { status: 409 });
      }
    } else {
      const dasar = slugify(judul) || "tulisan";
      slug = dasar;
      let n = 2;
      while (semua.some((a) => a.slug === slug)) slug = `${dasar}-${n++}`;
    }

    const gambar = normalGambar(body.gambar);
    const unggulan = body.unggulan === "utama" || body.unggulan === "pilihan" ? body.unggulan : null;

    const post = {
      slug,
      judul,
      ringkasan,
      kategori,
      penulis: teks(body.penulis, 80) || "Redaksi Manggazine",
      peran: teks(body.peran, 80) || `Redaksi ${process.env.SITUS_NAMA || "Manggazine"}`,
      tanggal: normalTanggal(body.tanggal),
      baca: Math.min(90, Math.max(1, Math.trunc(Number(body.baca) || 3))),
      gambar,
      gambarAlt: teks(body.gambarAlt, 160) || judul,
      coverWord: (teks(body.coverWord, 40) || KAT[kategori].label).toUpperCase(),
      unggulan,
      tags: normalTags(body.tags),
      isi: normalIsi(body),
    };

    // Handle unggulan exclusivity for 'utama'
    if (post.unggulan === "utama") {
      for (const a of semua) {
        if (a.unggulan === "utama") {
          await (await import("@/lib/db/queries")).updatePost(a.slug, { unggulan: null });
        }
      }
    }

    const created = await createPost(post);
    revalidateEditorialContent({ kategori: post.kategori, slug: post.slug });
    return NextResponse.json({ ok: true, post: created }, { status: 201 });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Gagal menyimpan tulisan.";
    return NextResponse.json({ ok: false, error: msg }, { status: 400 });
  }
}