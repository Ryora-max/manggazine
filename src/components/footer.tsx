import { KATEGORI, SITUS, TAHUN, urlRubrik } from "@/lib/site";
import { esc } from "@/lib/format";
import { svgUpRight } from "@/lib/utils";

export function Footer() {
  return (
    <footer className="site-foot">
      <div className="wrap foot-grid">
        <div className="foot-brand">
          <a className="brand brand-foot" href="/" aria-label={`${esc(SITUS.nama)} — beranda`}>
            <span className="brand-word" aria-hidden="true">MANGG<span className="brand-bracket">(A)</span></span>
            <span className="brand-sub mono" aria-hidden="true">Zine<small>Indramayu</small></span>
          </a>
          <p>
            Kolektif zine dan media warga dari Kota Mangga, Indramayu. Kami menuliskan yang pusat lupa, merawat ingatan, dan mengedarkan bacaan dari tangan ke tangan.
          </p>
          <a className="btn btn-accent" href={SITUS.ig} target="_blank" rel="noopener">
            Ikuti {esc(SITUS.igHandle)} <span dangerouslySetInnerHTML={{ __html: svgUpRight }} />
          </a>
        </div>
        <nav className="foot-col" aria-label="Rubrik">
          <h2 className="foot-h mono">Rubrik</h2>
          <ul>
            {KATEGORI.map((k) => (
              <li key={k.id}>
                <a href={urlRubrik(k.id)}>{esc(k.label)}</a>
              </li>
            ))}
          </ul>
        </nav>
        <nav className="foot-col" aria-label="Kolektif">
          <h2 className="foot-h mono">Kolektif</h2>
          <ul>
            <li><a href="/tentang">Tentang {esc(SITUS.nama)}</a></li>
            <li><a href="/rubrik">Semua Berita</a></li>
            <li><a href="/tentang#kirim">Kirim Tulisan</a></li>
            <li><a href="/donasi">Donasi</a></li>
            <li><a href="/cari">Cari Berita</a></li>
            <li><a href="/admin/">Panel Redaksi</a></li>
            <li>
              <a href={SITUS.ig} target="_blank" rel="noopener">
                Instagram {esc(SITUS.igHandle)}
              </a>
            </li>
          </ul>
        </nav>
        <div className="foot-col foot-about">
          <h2 className="foot-h mono">Redaksi</h2>
          <p>
            Surat pembaca, opini, liputan warga, dan ajakan kolaborasi bisa dikirim lewat formulir di halaman{" "}
            <a href="/tentang#kirim">Kirim Tulisan</a> atau DM Instagram.
          </p>
          <p className="foot-motto mono">
            Fringe voices sustaining resistance. <span>a collective from mango city | Indramayu</span>
          </p>
        </div>
      </div>
      <div className="wrap foot-bottom">
        <p className="mono">© {TAHUN} {esc(SITUS.nama)} / MANGG(A) ZINE. Dikelola mandiri oleh kolektif di Indramayu.</p>
        <p className="mono">Suara pinggir dari Kota Mangga.</p>
      </div>
      <p className="foot-mega" aria-hidden="true">
        MANGG(A)ZINE
      </p>
    </footer>
  );
}
