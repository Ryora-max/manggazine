import { KATEGORI, SITUS, HARI_INI, urlRubrik } from "@/lib/site";
import { esc } from "@/lib/format";
import { svgArrow, svgUpRight, svgSearch, svgMenu } from "@/lib/utils";

interface HeaderProps {
  aktif?: string;
  tickerItems?: Array<{ judul: string }>;
}

export function Header({ aktif = "", tickerItems = [] }: HeaderProps) {
  const nav = [
    { id: "beranda", label: "Beranda", href: "/" },
    { id: "berita", label: "Berita", href: "/rubrik" },
    { id: "literasi", label: "Literasi", href: "/rubrik/literasi" },
    { id: "budaya", label: "Budaya", href: "/rubrik/budaya" },
    { id: "opini", label: "Opini", href: "/rubrik/opini" },
    { id: "musik", label: "Musik", href: "/rubrik/musik" },
    { id: "tentang", label: "Tentang", href: "/tentang" },
    { id: "donasi", label: "Donasi", href: "/donasi" },
  ];

  return (
    <>
      <div className="topbar">
        <div className="wrap topbar-in">
          <p className="topbar-date mono">
            <span className="topbar-tagline">{esc(SITUS.tagline)}</span>
            <span className="topbar-dot" aria-hidden="true">★</span>
            <time dateTime={new Date().toISOString().slice(0, 10)}>{esc(HARI_INI)}</time>
          </p>
          <a className="topbar-ig mono" href={SITUS.ig} target="_blank" rel="noopener">
            Instagram {esc(SITUS.igHandle)} <span dangerouslySetInnerHTML={{ __html: svgUpRight }} />
          </a>
        </div>
      </div>
      <header className="site-head" id="site-head">
        <div className="wrap head-row">
          <a className="brand" href="/" aria-label={`${esc(SITUS.nama)} — kembali ke beranda`}>
            <span className="brand-word" aria-hidden="true">MANGG<span className="brand-bracket">(A)</span></span>
            <span className="brand-sub mono" aria-hidden="true">Zine<small>Indramayu</small></span>
          </a>
          <nav className="nav" aria-label="Navigasi utama">
            {nav.map((n) => (
              <a key={n.id} href={n.href} aria-current={n.id === aktif ? "page" : undefined}>
                {n.label}
              </a>
            ))}
            <a className="nav-admin" href="/admin/" aria-current={aktif === "panel" ? "page" : undefined}>
              Panel
            </a>
          </nav>
          <div className="head-actions">
            <form className="head-search" role="search" action="/cari" method="get">
              <label className="sr-only" htmlFor="q-head">Cari berita</label>
              <input id="q-head" type="search" name="q" placeholder="Cari berita…" autoComplete="off" />
              <button type="submit" className="head-search-btn" aria-label="Cari">
                <span dangerouslySetInnerHTML={{ __html: svgSearch }} />
              </button>
            </form>
            <a className="btn btn-sm btn-primary head-cta" href="/tentang#kirim">
              Kirim Tulisan
            </a>
            <button className="menu-btn" type="button" {...({ popovertarget: "menu-mobile" } as any)} aria-controls="menu-mobile" aria-label="Buka menu navigasi">
              <span dangerouslySetInnerHTML={{ __html: svgMenu }} />
              <span className="menu-btn-text">Menu</span>
            </button>
          </div>
        </div>
        {tickerItems.length > 0 && (
          <div className="ticker" aria-label="Kabar terkini">
            <span className="ticker-label">Kabar Kilat</span>
          <div className="ticker-track">
            <div className="ticker-move">
              <div className="ticker-group">
                {tickerItems.slice(0, 6).map((a, i) => (
                  <span key={i} className="ticker-item">
                    {esc(a.judul)}
                  </span>
                ))}
              </div>
              <div className="ticker-group" aria-hidden="true">
                {tickerItems.slice(0, 6).map((a, i) => (
                  <span key={i} className="ticker-item">
                    {esc(a.judul)}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
        )}
        <div id="menu-mobile" className="mobile-menu" {...({ popover: "" } as any)} aria-label="Menu navigasi">
          <nav aria-label="Navigasi seluler">
            <p className="menu-kicker mono">Jelajahi</p>
            <ul className="menu-list">
              {nav.map((n) => (
                <li key={n.id}>
                  <a href={n.href}>{n.label}</a>
                </li>
              ))}
              <li>
                <a href="/rubrik">Semua Berita</a>
              </li>
              <li>
                <a href="/admin/" aria-current={aktif === "panel" ? "page" : undefined}>
                  Panel Redaksi
                </a>
              </li>
            </ul>
            <p className="menu-kicker mono">Rubrik</p>
            <ul className="menu-rubrik">
              {KATEGORI.map((k) => (
                <li key={k.id}>
                  <a className="chip" data-kat={k.id} href={urlRubrik(k.id)}>
                    {esc(k.label)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <form className="menu-search" role="search" action="/cari" method="get">
            <label className="sr-only" htmlFor="q-menu">Cari berita</label>
            <input id="q-menu" type="search" name="q" placeholder="Cari berita atau tag…" autoComplete="off" />
            <button className="btn btn-primary" type="submit">Cari</button>
          </form>
          <a className="btn btn-accent btn-block" href="/tentang#kirim">
            Kirim Tulisan
          </a>
          <a className="menu-ig mono" href={SITUS.ig} target="_blank" rel="noopener">
            Instagram {esc(SITUS.igHandle)} <span dangerouslySetInnerHTML={{ __html: svgUpRight }} />
          </a>
        </div>
      </header>
    </>
  );
}