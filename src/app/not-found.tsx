import { Metadata } from "next";

export const metadata: Metadata = {
  title: "404 — Halaman tidak ditemukan",
  description: "Halaman yang Anda cari tidak ditemukan.",
};

export default function NotFound() {
  return (
    <section className="notfound">
      <div className="wrap wrap-narrow">
        <p className="kicker mono">404 — Salah alamat</p>
        <h1 className="rub-title display">Halaman ini tidak ada di lapak kami.</h1>
        <p className="rub-desc">Mungkin tautannya sudah berubah atau salah ketik. Coba kembali ke beranda, atau telusuri berita terbaru.</p>
        <div className="band-actions">
          <a className="btn btn-primary" href="/">Ke beranda</a>
          <a className="btn btn-outline" href="/rubrik">Semua berita</a>
        </div>
      </div>
    </section>
  );
}