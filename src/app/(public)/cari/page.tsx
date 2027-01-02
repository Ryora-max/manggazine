import { Metadata } from "next";
import Link from "next/link";
import { listPosts } from "@/lib/db/queries";
import { KAT, tglPendek, urlArtikel, urlRubrik } from "@/lib/site";
import { svgSearch } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Cari Berita",
  description: "Cari berita, liputan, opini, dan tag di arsip Manggazine.",
};

export default async function Cari() {
  let posts: any[] = [];
  try {
    posts = await listPosts();
  } catch {}

  const dataCari = posts.map((a) => {
    const k = KAT[a.kategori];
    const label = k?.label || a.kategori;
    return {
      judul: a.judul,
      ringkasan: a.ringkasan,
      kategori: a.kategori,
      label,
      tanggal: a.tanggal,
      tanggalTeks: tglPendek(a.tanggal),
      baca: a.baca,
      penulis: a.penulis,
      gambar: a.gambar || null,
      coverWord: a.coverWord || "",
      url: urlArtikel(a.slug),
      rubrikUrl: urlRubrik(a.kategori),
      teks: [a.judul, a.ringkasan, label, (a.tags || []).join(" ")].join(" ").toLowerCase(),
    };
  });
  const dataCariJson = JSON.stringify(dataCari).replace(/</g, "\\u003c");

  return (
    <>
      <section className="cari-head">
        <div className="wrap wrap-narrow">
          <p className="kicker mono">Pencarian</p>
          <h1 className="rub-title display">Cari di Manggazine</h1>
          <form className="cari-form" id="form-cari" role="search" action="/cari" method="get">
            <label className="field-label" htmlFor="q-cari">Kata kunci, judul, atau tagar</label>
            <div className="field-row">
              <input className="input" id="q-cari" type="search" name="q" placeholder="Misalnya: lapak buku, mangga, zine…" autoComplete="off" />
              <button className="btn btn-primary" type="submit">Cari <span dangerouslySetInnerHTML={{ __html: svgSearch }} /></button>
            </div>
          </form>
          <div className="cari-saran">
            <span className="mono">Coba:</span>
            <a className="tag-link" href="/cari?q=zine">#zine</a>
            <a className="tag-link" href="/cari?q=mangga">#mangga</a>
            <a className="tag-link" href="/cari?q=lapak%20buku">#lapak buku</a>
            <a className="tag-link" href="/cari?q=pesisir">#pesisir</a>
          </div>
        </div>
      </section>
      <section className="section section-cari" aria-label="Hasil pencarian">
        <div className="wrap">
          <p className="filter-count mono" id="cari-info" aria-live="polite"></p>
          <div className="grid grid-3" id="hasil-cari"></div>
          <noscript>
            <p className="cari-noscript">Aktifkan JavaScript untuk menggunakan pencarian, atau buka <Link href="/rubrik">indeks berita</Link>.</p>
          </noscript>
        </div>
      </section>
      <script dangerouslySetInnerHTML={{ __html: `window.MANGGACARI=${dataCariJson};` }} />
    </>
  );
}
