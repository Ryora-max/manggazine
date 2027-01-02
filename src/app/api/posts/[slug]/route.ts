import { NextResponse } from "next/server";
import { isAuthenticated } from "@/lib/auth";
import { getPostBySlug, updatePost, deletePost, listPosts } from "@/lib/db/queries";
import { KAT } from "@/lib/site";
import { slugify } from "@/lib/slugify";
import { parseIsi, isiKeTeks } from "@/lib/format";
import { revalidateEditorialContent } from "@/lib/revalidate";

function teks(v: unknown, maks = 200): string { return String(v ?? "").trim().slice(0, maks); }
function normalGambar(v: unknown): string | null {
  if (typeof v !== "string" || !v.trim()) return null;
  const rel = v.trim().replace(/^\/+/, "");
  if (!/^(https?:\/\/|assets\/|uploads\/)/.test(rel)) {
    throw new Error("Path gambar tidak valid.");
  }
  return rel;
}
function normalTanggal(v: unknown): string { return String(v || "").trim() || new Date().toISOString().slice(0, 10); }
function normalTags(v: unknown): string[] { 
    const arr = Array.isArray(v) ? v : String(v || "").split(",");
    const out: string[] = [];
    for (const t of arr) {
        const s = teks(t, 40).replace(/^#/, "");
        if (s && !out.some((x) => x.toLowerCase() === s.toLowerCase())) out.push(s);
        if (out.length >= 12) break;
    }
    return out;
}
function normalIsi(body: Record<string, unknown>) {
    let isi: any[] = [];
    if (Array.isArray(body.isi)) {
        for (const b of body.isi as any[]) {
            if (!b || typeof b !== "object") continue;
            if (typeof b.p === "string" && b.p.trim()) isi.push({ p: teks(b.p, 20000) });
            else if (typeof b.h2 === "string" && b.h2.trim()) isi.push({ h2: teks(b.h2, 200) });
            else if (typeof b.q === "string" && b.q.trim()) isi.push(b.by ? { q: teks(b.q, 4000), by: teks(b.by, 160) } : { q: teks(b.q, 4000) });
            else if (Array.isArray(b.ul)) {
                const items = b.ul.map((x: any) => teks(x, 1000)).filter(Boolean);
                if (items.length) isi.push({ ul: items });
            } else if (Array.isArray(b.ol)) {
                const items = b.ol.map((x: any) => teks(x, 1000)).filter(Boolean);
                if (items.length) isi.push({ ol: items });
            }
        }
    } else {
        isi = parseIsi(String(body.isiTeks ?? "").slice(0, 100000));
    }
    if (!isi.length) throw new Error("Isi tulisan tidak boleh kosong.");
    return isi;
}

type SlugParams = Promise<{ slug: string }>;

export async function PUT(req: Request, { params }: { params: SlugParams }) {
  if (!(await isAuthenticated())) return NextResponse.json({ ok: false }, { status: 401 });
  try {
    const { slug: slugParam } = await params;
    const slugLama = slugify(slugParam);
    const lama = await getPostBySlug(slugLama);
    if (!lama) return NextResponse.json({ ok: false }, { status: 404 });
    const body = await req.json();
    const semua = await listPosts();

    const slugBaru = body.slug ? slugify(body.slug) : lama.slug;
    if (slugBaru !== lama.slug && semua.some((a) => a.slug === slugBaru)) {
        return NextResponse.json({ ok: false, error: "Slug sudah dipakai." }, { status: 409 });
    }

    const post: any = {
        slug: slugBaru,
        judul: teks(body.judul, 180),
        ringkasan: teks(body.ringkasan, 500),
        kategori: String(body.kategori),
        penulis: teks(body.penulis, 80),
        peran: teks(body.peran, 80),
        tanggal: normalTanggal(body.tanggal),
        baca: Math.min(90, Math.max(1, Math.trunc(Number(body.baca) || 3))),
        gambar: normalGambar(body.gambar),
        gambarAlt: teks(body.gambarAlt, 160),
        coverWord: teks(body.coverWord, 40).toUpperCase(),
        unggulan: body.unggulan === "utama" || body.unggulan === "pilihan" ? body.unggulan : null,
        tags: normalTags(body.tags),
        isi: normalIsi(body),
    };

    if (post.unggulan === "utama") {
        for (const a of semua) {
            if (a.slug !== slugBaru && a.unggulan === "utama") {
                await updatePost(a.slug, { unggulan: null });
            }
        }
    }

    const updated = await updatePost(slugLama, post);
    revalidateEditorialContent({ kategori: post.kategori, slug: post.slug, kategoriLama: lama.kategori, slugLama: lama.slug });
    return NextResponse.json({ ok: true, post: updated });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e.message }, { status: 400 });
  }
}

export async function DELETE(req: Request, { params }: { params: SlugParams }) {
  if (!(await isAuthenticated())) return NextResponse.json({ ok: false }, { status: 401 });
  const semua = await listPosts();
  if (semua.length <= 1) return NextResponse.json({ ok: false, error: "Tidak bisa menghapus tulisan terakhir." }, { status: 400 });
  const { slug: slugParam } = await params;
  const slug = slugify(slugParam);
  const lama = await getPostBySlug(slug);
  if (!lama) return NextResponse.json({ ok: false, error: "Tulisan tidak ditemukan." }, { status: 404 });

  await deletePost(slug);
  revalidateEditorialContent({ kategori: lama.kategori, slug: lama.slug });
  return NextResponse.json({ ok: true });
}