import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getPostBySlug, listPosts } from "@/lib/db/queries";
import { KAT, SITUS, urlArtikel, urlRubrik, tglPanjang } from "@/lib/site";
import { esc, renderIsi } from "@/lib/format";
import { burstSVG, shareBtns, svgArrow, imgUrl } from "@/lib/utils";
import { notFound } from "next/navigation";

type ArtikelParams = Promise<{ slug: string }>;

export async function generateMetadata({ params }: { params: ArtikelParams }): Promise<Metadata> {
  const { slug } = await params;
  const a = await getPostBySlug(slug);
  if (!a) return { title: "Artikel tidak ditemukan" };

  const ogImage = a.gambar
    ? a.gambar.startsWith("http")
      ? a.gambar
      : `${SITUS.base.replace(/\/$/, "")}${a.gambar.startsWith("/") ? "" : "/"}${a.gambar}`
    : undefined;

  return {
    title: a.judul,
    description: a.ringkasan,
    openGraph: {
      title: a.judul,
      description: a.ringkasan,
      type: "article",
      url: `${SITUS.base.replace(/\/$/, "")}/artikel/${a.slug}`,
      images: ogImage ? [{ url: ogImage, width: 1200, height: 800, alt: a.gambarAlt || a.judul }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: a.judul,
      description: a.ringkasan,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function Artikel({ params }: { params: ArtikelParams }) {
  const { slug } = await params;
  const a = await getPostBySlug(slug);
  if (!a) notFound();

  const k = KAT[a.kategori];

  // Fetch related posts from same category (exclude current)
  let related: any[] = [];
  try {
    const all = await listPosts();
    related = all
      .filter((p) => p.kategori === a.kategori && p.slug !== a.slug)
      .sort((x, y) => y.tanggal.localeCompare(x.tanggal))
      .slice(0, 3);
  } catch {}

  return (
    <>
      <div className="progress" aria-hidden="true"><span></span></div>
      <article className="artikel" data-artikel>
        <header className="art-head">
          <div className="wrap wrap-narrow">
            <nav className="crumb mono" aria-label="Breadcrumb">
              <Link href="/">Beranda</Link><span aria-hidden="true">/</span><a href={urlRubrik(k.id)}>{esc(k.label)}</a><span aria-hidden="true">/</span><span aria-current="page">{esc(a.judul)}</span>
            </nav>
            <div className="card-meta art-meta">
              <a className="chip" data-kat={k.id} href={urlRubrik(k.id)}>{esc(k.label)}</a>
              <time className="mono" dateTime={a.tanggal}>{tglPanjang(a.tanggal)}</time>
              <span className="mono meta-sep">{a.baca} menit baca</span>
            </div>
            <h1 className="art-title display">{esc(a.judul)}</h1>
            <p className="art-deck">{esc(a.ringkasan)}</p>
            <div className="art-byline">
              <span className="avatar display" aria-hidden="true">{esc((a.penulis || "M").trim().charAt(0).toUpperCase() || "M")}</span>
              <div>
                <p className="byline-name">{esc(a.penulis)}</p>
                <p className="byline-role mono">{esc(a.peran || "Redaksi")}</p>
              </div>
            </div>
          </div>
        </header>
        {a.gambar && (
          <div className="wrap wrap-wide">
            <figure className="art-figure">
              <Image src={imgUrl(a.gambar)} alt={esc(a.gambarAlt || a.judul)} width={1200} height={800} priority sizes="(max-width: 1200px) 100vw, 1200px" />
              <span dangerouslySetInnerHTML={{ __html: burstSVG([k.label.toUpperCase(), "ZINE"], { rotate: 7 }) }} />
            </figure>
          </div>
        )}
        <div className="wrap art-grid">
          <div className="prose" dangerouslySetInnerHTML={{ __html: renderIsi(a.isi as any) }} />
          <aside className="art-side" aria-label="Bagikan dan baca juga">
            <div className="side-box">
              <h2 className="side-box-h mono">Bagikan</h2>
              <div dangerouslySetInnerHTML={{ __html: shareBtns() }} />
            </div>
            <div className="side-box">
              <h2 className="side-box-h mono">Baca Juga</h2>
              <ul className="side-links">
                {related.map((r) => (
                  <li key={r.slug}>
                    <a href={urlArtikel(r.slug)}>
                      <span className="mono side-link-kat" data-kat={r.kategori}>{esc(KAT[r.kategori].label)}</span>
                      <span>{esc(r.judul)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div className="side-box side-box-cta" data-kat="opini">
              <p className="mono side-cta-kicker">Punya cerita?</p>
              <p>Kirimkan tulisanmu ke redaksi Manggazine.</p>
              <a className="link-arrow link-arrow-light" href="/tentang#kirim">
                Kirim tulisan <span dangerouslySetInnerHTML={{ __html: svgArrow }} />
              </a>
            </div>
          </aside>
        </div>
        <footer className="art-foot wrap wrap-narrow">
          <div className="tag-row">
            <span className="mono tag-label">Tagar</span>
            <ul className="tags">
              {(a.tags || []).map((t, i) => (
                <li key={i}><a href={`/cari?q=${encodeURIComponent(t)}`}>#{esc(t)}</a></li>
              ))}
            </ul>
          </div>
          <div className="share-row" dangerouslySetInnerHTML={{ __html: shareBtns() }} />
        </footer>
      </article>
      <section className="section section-related" aria-labelledby="related-title">
        <div className="wrap">
          <header className="sec-head">
            <div className="sec-head-main">
              <p className="kicker mono">Baca Juga</p>
              <h2 id="related-title" className="sec-title display">Tulisan lain dari Manggazine</h2>
            </div>
            <a className="link-arrow" href={urlRubrik(k.id)}>Semua {esc(k.label)} <span dangerouslySetInnerHTML={{ __html: svgArrow }} /></a>
          </header>
          <div className="grid grid-3">
            {related.map((r) => (
              <article key={r.slug} className="card" data-kat={KAT[r.kategori].id}>
                {r.gambar ? (
                  <a className="card-media" href={urlArtikel(r.slug)} tabIndex={-1} aria-hidden="true" aria-label={esc(r.judul)}>
                    <Image src={imgUrl(r.gambar)} alt={esc(r.judul)} width={1200} height={800} sizes="(max-width: 760px) 100vw, 340px" />
                  </a>
                ) : (
                  <a className="card-media card-cover" href={urlArtikel(r.slug)} tabIndex={-1} aria-hidden="true" aria-label={esc(r.judul)}>
                    <span className="cover-top mono">{esc(KAT[r.kategori].label)} / Manggazine</span>
                    <span className="cover-word display">{esc(r.coverWord || KAT[r.kategori].label)}</span>
                    <span className="cover-mark" aria-hidden="true">★</span>
                  </a>
                )}
                <div className="card-body">
                  <div className="card-meta">
                    <a className="chip" data-kat={r.kategori} href={urlRubrik(r.kategori)}>{esc(KAT[r.kategori].label)}</a>
                    <time className="mono" dateTime={r.tanggal}>{tglPanjang(r.tanggal)}</time>
                  </div>
                  <h3 className="card-title display"><a href={urlArtikel(r.slug)}>{esc(r.judul)}</a></h3>
                  <p className="card-sum">{esc(r.ringkasan)}</p>
                  <p className="card-foot mono">{esc(r.penulis)} <span aria-hidden="true">·</span> {r.baca} menit baca</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}