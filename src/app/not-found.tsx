import { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { listPosts } from "@/lib/db/queries";
import { KATEGORI } from "@/lib/site";

export const metadata: Metadata = {
  title: "404 — Halaman tidak ditemukan",
  description: "Halaman yang Anda cari tidak ditemukan.",
};

export default async function NotFound() {
  let tickerItems: { judul: string; slug: string }[] = [];
  let rubrikItems = KATEGORI;
  try {
    const posts = await listPosts();
    tickerItems = posts.slice(0, 6).map((p) => ({ judul: p.judul, slug: p.slug }));
    if (posts.length) rubrikItems = KATEGORI.filter((k) => posts.some((p) => p.kategori === k.id));
  } catch {}

  return (
    <>
      <Header tickerItems={tickerItems} rubrikItems={rubrikItems} />
      <main id="konten">
        <section className="notfound">
          <div className="wrap wrap-narrow">
            <p className="kicker mono">404 — Salah alamat</p>
            <h1 className="rub-title display">Halaman ini tidak ada di lapak kami.</h1>
            <p className="rub-desc">Tautan mungkin sudah berubah atau salah ketik. Kembali ke beranda, atau telusuri berita terbaru.</p>
            <div className="band-actions">
              <Link className="btn btn-primary" href="/">Ke beranda</Link>
              <Link className="btn btn-outline" href="/rubrik">Semua berita</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer rubrikItems={rubrikItems} />
      <div className="toast" id="toast" role="status" aria-live="polite"></div>
    </>
  );
}
