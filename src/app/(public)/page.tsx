import { Metadata } from "next";
import { listPosts } from "@/lib/db/queries";
import { KAT, SITUS, urlArtikel, urlRubrik, tglPendek, AGENDA } from "@/lib/site";
import { burstSVG, sealSVG, svgArrow, imgUrl } from "@/lib/utils";
import { esc } from "@/lib/format";
import { renderIsi } from "@/lib/format";

export const metadata: Metadata = {
  title: "Suara Pinggir dari Kota Mangga, Indramayu",
  description: SITUS.deskripsi,
};

export default async function Home() {
  let posts: any[] = [];
  try {
    posts = await listPosts();
  } catch {
    // DB not ready
  }

  if (!posts.length) {
    return (
      <section className="section">
        <div className="wrap wrap-narrow">
          <p className="mono">Belum ada artikel yang diterbitkan. Silakan kunjungi panel redaksi untuk membuat tulisan pertama.</p>
        </div>
      </section>
    );
  }

  const urut = [...posts].sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  const utama = urut.find((a) => a.unggulan === "utama") || urut.find((a) => a.gambar) || urut[0];
  const pilihan = [
    ...urut.filter((a) => a.slug !== utama.slug && a.unggulan === "pilihan"),
    ...urut.filter((a) => a.slug !== utama.slug && a.unggulan !== "pilihan"),
  ].slice(0, 2);
  const disamping = new Set([utama.slug, ...pilihan.map((a) => a.slug)]);
  const terbaru = urut.filter((a) => !disamping.has(a.slug));
  const opini = urut.filter((a) => a.kategori === "opini").slice(0, 2);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITUS.nama,
    url: `${SITUS.base}/`,
    inLanguage: "id-ID",
    description: SITUS.deskripsi,
    publisher: { "@type": "Organization", name: SITUS.nama, url: SITUS.ig },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="hero" aria-label="Berita utama">
        <div className="wrap hero-grid">
          <div className="hero-main" data-enter style={{ "--i": 0 } as any}>
            <p className="kicker mono">Media warga · Indramayu · {esc(KAT[utama.kategori].label)}</p>
            <h1 className="hero-title display">
              <a href={urlArtikel(utama.slug)}>{esc(utama.judul)}</a>
            </h1>
            <p className="hero-deck">{esc(utama.ringkasan)}</p>
            <a className="hero-visual" href={urlArtikel(utama.slug)} tabIndex={-1} aria-hidden="true" aria-label={esc(utama.judul)}>
              {utama.gambar ? (
                <img src={imgUrl(utama.gambar)} alt={esc(utama.judul)} width="1600" height="1000" loading="eager" decoding="async" />
              ) : (
                <span className="card-cover hero-visual-cover" data-kat={utama.kategori}>
                  <span className="cover-top mono">{esc(KAT[utama.kategori].label)} / Manggazine</span>
                  <span className="cover-word display">{esc(utama.coverWord || KAT[utama.kategori].label)}</span>
                  <span className="cover-mark" aria-hidden="true">★</span>
                </span>
              )}
              <span className="hero-visual-cap mono">
                <span>{tglPendek(utama.tanggal)} · {esc(utama.penulis)}</span>
                <span>{utama.baca} menit baca</span>
              </span>
            </a>
            <div className="hero-foot">
              <a className="btn btn-primary" href={urlArtikel(utama.slug)}>
                Baca liputan <span dangerouslySetInnerHTML={{ __html: svgArrow }} />
              </a>
              <a className="btn" href="/tentang#kirim">Kirim tulisan</a>
              <a className="btn" href="/donasi">Dukung Mangga Zine</a>
            </div>
          </div>
          <aside className="hero-side" aria-labelledby="pilihan-title" data-enter style={{ "--i": 1 } as any}>
            <div className="side-head">
              <h2 id="pilihan-title" className="side-title display">Pilihan Redaksi</h2>
              <span className="mono side-tag">Sorotan</span>
            </div>
            <ol className="side-list">
              {pilihan.map((a, i) => (
                <li key={a.slug} className="side-item">
                  <span className="side-no mono" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                  <a className="side-thumb" href={urlArtikel(a.slug)} tabIndex={-1} aria-hidden="true" aria-label={esc(a.judul)}>
                    {a.gambar ? (
                      <img src={imgUrl(a.gambar)} alt={esc(a.judul)} width="1200" height="800" loading="lazy" decoding="async" />
                    ) : (
                      <span className="side-thumb-cover" data-kat={a.kategori}>
                        {esc(a.coverWord || KAT[a.kategori].label)}
                      </span>
                    )}
                  </a>
                  <div className="side-text">
                    <a className="chip chip-sm" data-kat={a.kategori} href={urlRubrik(a.kategori)}>{esc(KAT[a.kategori].label)}</a>
                    <h3 className="side-item-title"><a href={urlArtikel(a.slug)}>{esc(a.judul)}</a></h3>
                    <time className="mono side-date" dateTime={a.tanggal}>{tglPendek(a.tanggal)}</time>
                  </div>
                </li>
              ))}
            </ol>
            <div className="side-cta" data-kat="opini">
              <p className="mono side-cta-kicker">Suara Warga</p>
              <p className="side-cta-text">Punya cerita dari sekitarmu? Kirim ke redaksi.</p>
              <a className="link-arrow link-arrow-light" href="/tentang#kirim">
                Kirim tulisan <span dangerouslySetInnerHTML={{ __html: svgArrow }} />
              </a>
            </div>
          </aside>
        </div>
      </section>

      <section className="section" id="terbaru" data-daftar aria-labelledby="terbaru-title">
        <div className="wrap">
          <header className="sec-head">
            <div className="sec-head-main">
              <p className="kicker mono">01 — Kabar terbaru</p>
              <h2 id="terbaru-title" className="sec-title display">Kabar dari Kota Mangga</h2>
            </div>
            <p className="sec-desc">Liputan, catatan lapangan, dan suara warga yang baru saja diterbitkan. Tanpa perlu menunggu sorotan.</p>
          </header>
          <div className="filter-bar" role="group" aria-label="Saring berdasarkan rubrik">
            <button className="chip chip-btn chip-plain" type="button" data-filter="all" aria-pressed="true">Semua</button>
            {KAT.berita && <button className="chip chip-btn" type="button" data-kat="berita" data-filter="berita" aria-pressed="false">Berita</button>}
            {KAT.kota && <button className="chip chip-btn" type="button" data-kat="kota" data-filter="kota" aria-pressed="false">Kota</button>}
            {KAT.budaya && <button className="chip chip-btn" type="button" data-kat="budaya" data-filter="budaya" aria-pressed="false">Budaya</button>}
            {KAT.musik && <button className="chip chip-btn" type="button" data-kat="musik" data-filter="musik" aria-pressed="false">Musik</button>}
            {KAT.literasi && <button className="chip chip-btn" type="button" data-kat="literasi" data-filter="literasi" aria-pressed="false">Literasi</button>}
            {KAT.ekonomi && <button className="chip chip-btn" type="button" data-kat="ekonomi" data-filter="ekonomi" aria-pressed="false">Ekonomi</button>}
            {KAT.pesisir && <button className="chip chip-btn" type="button" data-kat="pesisir" data-filter="pesisir" aria-pressed="false">Pesisir</button>}
            {KAT.opini && <button className="chip chip-btn" type="button" data-kat="opini" data-filter="opini" aria-pressed="false">Opini</button>}
          </div>
          <div className="grid grid-3" data-list data-page="6">
            {terbaru.map((a, i) => (
              <article key={a.slug} className="card" data-kat={KAT[a.kategori].id} data-hidden={i >= 6}>
                {a.gambar ? (
                  <a className="card-media" href={urlArtikel(a.slug)} tabIndex={-1} aria-hidden="true" aria-label={esc(a.judul)}>
                    <img src={imgUrl(a.gambar)} alt={esc(a.judul)} width="1200" height="800" loading="lazy" decoding="async" />
                  </a>
                ) : (
                  <a className="card-media card-cover" href={urlArtikel(a.slug)} tabIndex={-1} aria-hidden="true" aria-label={esc(a.judul)}>
                    <span className="cover-top mono">{esc(KAT[a.kategori].label)} / Manggazine</span>
                    <span className="cover-word display">{esc(a.coverWord || KAT[a.kategori].label)}</span>
                    <span className="cover-mark" aria-hidden="true">★</span>
                  </a>
                )}
                <div className="card-body">
                  <p className="card-meta mono">
                    <a className="chip chip-sm" data-kat={a.kategori} href={urlRubrik(a.kategori)}>{esc(KAT[a.kategori].label)}</a>
                    <span>{tglPendek(a.tanggal)}</span>
                  </p>
                  <h3 className="card-title display"><a href={urlArtikel(a.slug)}>{esc(a.judul)}</a></h3>
                  <p className="card-sum">{esc(a.ringkasan)}</p>
                  <p className="card-foot mono">{esc(a.penulis)} <span aria-hidden="true">·</span> {a.baca} menit baca</p>
                </div>
              </article>
            ))}
          </div>
          <div className="list-foot">
            <p className="filter-count mono" data-count aria-live="polite"></p>
            <button className="btn btn-outline js-more" type="button" hidden>Muat lebih banyak</button>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="rubrik-home-title">
        <div className="wrap">
          <div className="sec-head">
            <h2 id="rubrik-home-title" className="sec-title">Rubrik</h2>
            <a className="link-arrow" href="/rubrik">Semua rubrik →</a>
          </div>
          <div className="filter-bar">
            {Object.values(KAT).map((k) => {
              const n = urut.filter((a) => a.kategori === k.id).length;
              return (
                <a key={k.id} className="chip chip-count" href={urlRubrik(k.id)}>
                  {esc(k.label)} <span className="chip-n mono" aria-label={`${n} tulisan`}>{n}</span>
                </a>
              );
            })}
          </div>
        </div>
      </section>

      <section className="band band-navy" aria-labelledby="zine-title">
        <div className="wrap band-grid">
          <div>
            <p className="kicker mono">02 — Usik &amp; perjuangan</p>
            <h2 id="zine-title" className="sec-title display">Zine, lapak buku, dan ruang baca bergerak.</h2>
            <p className="band-lead">Kami percaya pengetahuan tidak seharusnya menunggu di rak berdebu. Zine difotokopi lalu dipinjamkan, buku dibawa ke alun-alun, dan ingatan dirawat bersama melalui bacaan serta diskusi kecil.</p>
            <div className="band-actions">
              <a className="btn btn-accent" href={urlRubrik("literasi")}>Baca rubrik Literasi <span dangerouslySetInnerHTML={{ __html: svgArrow }} /></a>
              <a className="btn btn-line" href="/tentang#kirim">Ajukan kolaborasi</a>
            </div>
            <div className="agenda">
              <h3 className="agenda-title mono">Agenda kolektif</h3>
              <ol className="agenda-list">
                {AGENDA.map((g, i) => (
                  <li key={i} className="agenda-item">
                    <span className="agenda-when mono">{esc(g.kapan)}</span>
                    <span className="agenda-what"><strong>{esc(g.apa)}</strong><span className="agenda-where">{esc(g.di)}</span></span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <div className="band-art">
            <div className="zine-cover" aria-hidden="true">
              <div className="zine-cover-top mono">Manggazine — Zine Series</div>
              <div className="zine-cover-title display">ZINE<br/>&amp; LAPAK<br/>BUKU</div>
              <div className="zine-cover-art"><img src="/assets/img/ilustrasi-zine.svg" alt="" width="1200" height="800" loading="lazy" decoding="async" /></div>
              <div className="zine-cover-foot mono">Suara pinggir dari Kota Mangga · Indramayu</div>
            </div>
            <span className="tape tape-a" aria-hidden="true"></span>
            <span className="tape tape-b" aria-hidden="true"></span>
          </div>
        </div>
      </section>

      {opini.length > 0 && (
        <section className="section" aria-labelledby="opini-title">
          <div className="wrap">
            <header className="sec-head">
              <div className="sec-head-main">
                <p className="kicker mono">03 — Ruang opini</p>
                <h2 id="opini-title" className="sec-title display">Suara warga, bukan pelengkap.</h2>
              </div>
              <a className="link-arrow" href={urlRubrik("opini")}>Semua opini <span dangerouslySetInnerHTML={{ __html: svgArrow }} /></a>
            </header>
            <div className="opini-grid">
              <figure className="manifesto" data-kat="budaya">
                <span className="manifesto-mark display" aria-hidden="true">&quot;</span>
                <blockquote>Suara pinggir bukan kebisingan. Ia catatan yang menolak dilupakan.</blockquote>
                <figcaption className="mono">Manifesto Manggazine</figcaption>
                <p className="manifesto-en mono">Fringe voices sustaining resistance</p>
              </figure>
              <ol className="opini-list">
                {opini.map((a, i) => (
                  <li key={a.slug} className="opini-item">
                    <span className="opini-no mono" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
                    <div>
                      <p className="opini-meta mono"><a className="chip chip-sm" data-kat="opini" href={urlRubrik("opini")}>{esc(KAT.opini.label)}</a> <time dateTime={a.tanggal}>{tglPendek(a.tanggal)}</time></p>
                      <h3 className="opini-item-title display"><a href={urlArtikel(a.slug)}>{esc(a.judul)}</a></h3>
                      <p className="opini-sum">{esc(a.ringkasan)}</p>
                      <p className="card-foot mono">{esc(a.penulis)} <span aria-hidden="true">·</span> {a.baca} menit baca</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>
      )}

      <section className="band band-yellow" aria-labelledby="newsletter-title">
        <div className="wrap newsletter-grid">
          <div className="newsletter-copy">
            <p className="kicker mono">04 — Surat mingguan</p>
            <h2 id="newsletter-title" className="sec-title display">Surat dari Kota Mangga</h2>
            <p>Satu email setiap Jumat: catatan lapangan, kabar lapak buku, dan tulisan pilihan redaksi. Gratis, tanpa spam.</p>
          </div>
          <form className="newsletter js-newsletter" noValidate action={`mailto:${SITUS.email}?subject=Langganan%20Surat%20Kota%20Mangga&body=Halo%20redaksi%2C%0D%0A%0D%0ASaya%20ingin%20berlangganan%20surat%20mingguan%20dari%20Kota%20Mangga.`}>
            <label className="field-label" htmlFor="nl-email">Alamat email</label>
            <div className="field-row">
              <input className="input" type="email" id="nl-email" name="email" autoComplete="email" placeholder="nama@email.com" required aria-describedby="nl-err" />
              <button className="btn btn-primary" type="submit">Langganan <span dangerouslySetInnerHTML={{ __html: svgArrow }} /></button>
            </div>
            <p className="field-error" id="nl-err" data-error></p>
            <p className="form-status" role="status" data-status></p>
          </form>
        </div>
      </section>
    </>
  );
}