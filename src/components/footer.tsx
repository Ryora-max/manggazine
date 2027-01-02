import Image from "next/image";
import Link from "next/link";
import { KATEGORI, SITUS, TAHUN, urlRubrik } from "@/lib/site";
import { esc } from "@/lib/format";
import { svgUpRight } from "@/lib/utils";

interface FooterProps {
  rubrikItems?: Array<{ id: string; label: string }>;
}

export function Footer({ rubrikItems = KATEGORI }: FooterProps) {
  return (
    <footer className="site-foot">
      <div className="wrap foot-grid">
        <div className="foot-brand">
          <Link className="brand brand-foot" href="/" aria-label={`${esc(SITUS.nama)} — beranda`}>
            <Image src="/logo.png" alt="Manggazine" width={28} height={28} className="brand-logo" />
            <span className="brand-word" aria-hidden="true">Manggazine</span>
          </Link>
          <p>
            Kolektif zine dan media warga dari Kota Mangga, Indramayu. Kami menuliskan apa yang dilupakan pusat, merawat ingatan, dan mengedarkan bacaan dari tangan ke tangan.
          </p>
          <a className="btn btn-accent" href={SITUS.ig} target="_blank" rel="noopener">
            Ikuti {esc(SITUS.igHandle)} <span dangerouslySetInnerHTML={{ __html: svgUpRight }} />
          </a>
        </div>
        <nav className="foot-col" aria-label="Rubrik">
          <h2 className="foot-h mono">Rubrik</h2>
          <ul>
            {rubrikItems.map((k) => (
              <li key={k.id}>
                <a href={urlRubrik(k.id)}>{esc(k.label)}</a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="wrap foot-bottom">
        <p className="mono">© {TAHUN} {esc(SITUS.nama)} / Manggazine. Dikelola mandiri oleh kolektif di Indramayu.</p>
      </div>
    </footer>
  );
}
