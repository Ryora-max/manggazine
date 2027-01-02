import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { listPosts } from "@/lib/db/queries";
import { KAT, SITUS, urlArtikel, urlRubrik, tglPendek } from "@/lib/site";
import { esc } from "@/lib/format";
import { imgUrl } from "@/lib/utils";
import { notFound } from "next/navigation";

type RubrikParams = Promise<{ kat: string }>;

export async function generateMetadata({ params }: { params: RubrikParams }): Promise<Metadata> {
  const { kat } = await params;
  const k = KAT[kat];
  if (!k) return { title: "Rubrik tidak ditemukan" };
  return { title: `Rubrik ${k.label}`, description: k.desc };
}

export default async function RubrikKat({ params }: { params: RubrikParams }) {
  const { kat } = await params;
  const k = KAT[kat];
  if (!k) notFound();

  let posts: any[] = [];
  try {
    posts = await listPosts();
  } catch {}
  const daftar = posts.filter((a) => a.kategori === k.id).sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  const rubrikTerisi = Object.values(KAT).filter((kat) => kat.id === k.id || posts.some((a) => a.kategori === kat.id));

  return (
    <>
      <section className="rub-head" data-kat={k.id}>
        <div className="wrap">
          <p className="kicker mono">Rubrik</p>
          <div className="rub-head-row">
            <h1 className="rub-title display">{esc(k.label)}</h1>
            <p className="rub-desc">{esc(k.desc)}</p>
          </div>
        </div>
      </section>
      <section className="section section-rubrik" data-daftar aria-labelledby="daftar-title">
        <div className="wrap">
          <h2 id="daftar-title" className="sr-only">Daftar berita {esc(k.label)}</h2>
          <nav className="filter-bar" aria-label="Pilih rubrik">
            <Link className="chip chip-btn chip-plain" href="/rubrik">Semua</Link>
            {rubrikTerisi.map((kat) => (
              <a key={kat.id} className="chip chip-btn" data-kat={kat.id} href={urlRubrik(kat.id)} aria-current={kat.id === k.id ? "page" : undefined}>
                {esc(kat.label)}
              </a>
            ))}
          </nav>
          {daftar.length === 0 && (
            <div className="cari-empty">
              <h2>Belum ada tulisan di rubrik ini.</h2>
              <p>Nanti tulisan {esc(k.label)} yang sudah diterbitkan akan muncul di sini. Untuk sekarang, jelajahi rubrik lain atau kirim tulisan ke redaksi.</p>
              <div className="band-actions">
                <Link className="btn btn-primary" href="/rubrik">Lihat indeks berita</Link>
                <a className="btn btn-outline" href="/tentang#kirim">Kirim tulisan</a>
              </div>
            </div>
          )}
          <div className="grid grid-3" data-list data-page="6">
            {daftar.map((a, i) => (
              <article key={a.slug} className="card" data-kat={KAT[a.kategori].id} data-hidden={i >= 6}>
                {a.gambar ? (
                  <a className="card-media" href={urlArtikel(a.slug)} tabIndex={-1} aria-hidden="true" aria-label={esc(a.judul)}>
                    <Image src={imgUrl(a.gambar)} alt={esc(a.judul)} width={1200} height={800} sizes="(max-width: 760px) 100vw, 340px" />
                  </a>
                ) : (
                  <a className="card-media card-cover" href={urlArtikel(a.slug)} tabIndex={-1} aria-hidden="true" aria-label={esc(a.judul)}>
                    <span className="cover-top mono">{esc(KAT[a.kategori].label)} / Manggazine</span>
                    <span className="cover-word display">{esc(a.coverWord || KAT[a.kategori].label)}</span>
                    <span className="cover-mark" aria-hidden="true">★</span>
                  </a>
                )}
                <div className="card-body">
                  <div className="card-meta">
                    <a className="chip" data-kat={a.kategori} href={urlRubrik(a.kategori)}>{esc(KAT[a.kategori].label)}</a>
                    <time className="mono" dateTime={a.tanggal}>{tglPendek(a.tanggal)}</time>
                  </div>
                  <h3 className="card-title display"><a href={urlArtikel(a.slug)}>{esc(a.judul)}</a></h3>
                  <p className="card-sum">{esc(a.ringkasan)}</p>
                  <p className="card-foot mono">
                    {i < 6 && <span className="card-no" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>}
                    {esc(a.penulis)} <span aria-hidden="true">·</span> {a.baca} menit baca
                  </p>
                </div>
              </article>
            ))}
          </div>
          {daftar.length > 0 && (
            <div className="list-foot">
              <p className="filter-count mono" data-count aria-live="polite"></p>
              <button className="btn btn-outline js-more" type="button" hidden>Muat lebih banyak</button>
            </div>
          )}
        </div>
      </section>
    </>
  );
}