import { Metadata } from "next";
import { KATEGORI, SITUS, urlRubrik, AGENDA, NILAI } from "@/lib/site";
import { esc } from "@/lib/format";
import { sealSVG, svgArrow, svgUpRight } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description: "Kenali Manggazine: kolektif dari Kota Mangga, Indramayu, yang merawat ruang kabar warga, zine, lapak buku, dan ingatan September Hitam.",
};

export default function Tentang() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `Tentang ${SITUS.nama}`,
    url: `${SITUS.base}/tentang`,
    inLanguage: "id-ID",
    about: { "@type": "Organization", name: SITUS.nama, url: SITUS.ig, description: SITUS.deskripsi },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <section className="about-hero">
        <div className="wrap about-grid">
          <div data-enter style={{ "--i": 0 } as any}>
            <p className="kicker mono">Tentang MANGG(A) ZINE</p>
            <h1 className="about-title display">Suara pinggir dari <mark>Kota Mangga.</mark></h1>
            <p className="about-lead">Manggazine adalah kolektif zine dan media warga dari Indramayu yang tumbuh dari kebiasaan sederhana: menulis, memotokopi, berbagi bacaan, dan merawat ingatan. Kami mengelola ruang kabar ini sebagai tempat bertemunya cerita warga Kota Mangga.</p>
            <p className="about-en mono">Fringe voices sustaining resistance — a collective from mango city.</p>
            <div className="band-actions">
              <a className="btn btn-accent" href="/rubrik">Baca berita terbaru <span dangerouslySetInnerHTML={{ __html: svgArrow }} /></a>
              <a className="btn btn-line" href="#kirim">Kirim tulisan</a>
            </div>
          </div>
          <div className="about-art" data-enter style={{ "--i": 1 } as any} aria-hidden="true">
            <div className="about-card">
              <span className="about-brand" aria-hidden="true">MANGG(A) ZINE</span>
              <p className="mono">Kolektif · Kota Mangga · Indramayu</p>
              <ul className="about-card-tags mono">
                <li>Ruang kabar</li>
                <li>Zine</li>
                <li>Lapak buku</li>
                <li>September Hitam</li>
              </ul>
            </div>
            <div dangerouslySetInnerHTML={{ __html: sealSVG() }} />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="rawat-title">
        <div className="wrap">
          <header className="sec-head">
            <div className="sec-head-main">
              <p className="kicker mono">01 — Yang kami rawat</p>
              <h2 id="rawat-title" className="sec-title display">Empat hal yang kami jaga tetap hidup.</h2>
            </div>
            <p className="sec-desc">Semuanya dikerjakan bersama, dari dapur rumah sampai halaman sekolah.</p>
          </header>
          <div className="nilai-grid">
            {NILAI.map((n) => (
              <article key={n.id} className="nilai" data-kat={n.id}>
                <p className="nilai-no mono">{esc(n.no)}</p>
                <h3 className="nilai-title display">{esc(n.judul)}</h3>
                <p className="nilai-isi">{esc(n.isi)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="band band-navy band-prinsip" aria-labelledby="prinsip-title">
        <div className="wrap prinsip-grid">
          <div>
            <p className="kicker mono">02 — Cara kami bekerja</p>
            <h2 id="prinsip-title" className="sec-title display">Independen, kolektif, dan berpihak pada warga.</h2>
            <p className="band-lead">Kami tidak punya kantor megah atau mesin cetak raksasa. Yang kami punya adalah waktu, keterampilan yang dibagi bersama, dan kepercayaan dari orang-orang yang mau bercerita.</p>
          </div>
          <ol className="prinsip-list">
            <li><span className="mono">01</span><div><h3 className="display">Berpihak pada warga</h3><p>Kami menulis dari sudut pandang orang-orang yang paling terdampak, bukan yang paling berkuasa.</p></div></li>
            <li><span className="mono">02</span><div><h3 className="display">Terbuka dan bisa dikoreksi</h3><p>Setiap tulisan adalah undangan untuk berdiskusi. Kalau ada yang keliru, kami memperbaikinya di depan.</p></div></li>
            <li><span className="mono">03</span><div><h3 className="display">Dikerjakan bersama</h3><p>Warga bisa mengirim kabar, foto, esai, atau menjadi relawan lapak buku dan bengkel zine.</p></div></li>
            <li><span className="mono">04</span><div><h3 className="display">Merawat ingatan</h3><p>Kami menolak lupa pada pelanggaran hak asasi manusia dan ketidakadilan yang pernah terjadi.</p></div></li>
          </ol>
        </div>
      </section>

      <section className="section section-kirim" id="kirim" aria-labelledby="kirim-title">
        <div className="wrap kirim-grid">
          <div className="kirim-info">
            <p className="kicker mono">03 — Kirim tulisan</p>
            <h2 id="kirim-title" className="sec-title display">Punya cerita dari sekitarmu?</h2>
            <p>Kami menerima surat pembaca, esai, liputan warga, foto, dan kabar lapangan dari Indramayu dan sekitarnya. Tidak perlu jadi penulis profesional. Tulis dengan jujur, kami bantu rapikan bersama.</p>
            <ul className="kirim-list">
              <li><span className="mono">01</span><span>Ceritakan apa, siapa, di mana, dan kapan kejadiannya.</span></li>
              <li><span className="mono">02</span><span>Sertakan foto pendukung bila ada, jangan lupa sumbernya.</span></li>
              <li><span className="mono">03</span><span>Kami akan menghubungimu bila tulisan akan diterbitkan.</span></li>
            </ul>
            <p className="kirim-ig">Atau sapa kami langsung lewat Instagram <a href={SITUS.ig} target="_blank" rel="noopener">{esc(SITUS.igHandle)} <span dangerouslySetInnerHTML={{ __html: svgUpRight }} /></a>.</p>
          </div>
          <form className="form-card" id="form-kirim" noValidate>
            <div className="field">
              <label className="field-label" htmlFor="f-nama">Nama lengkap</label>
              <input className="input" id="f-nama" name="nama" type="text" autoComplete="name" required minLength={2} aria-describedby="err-nama" />
              <p className="field-error" id="err-nama" data-error></p>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="f-email">Email</label>
              <input className="input" id="f-email" name="email" type="email" autoComplete="email" required aria-describedby="err-email" />
              <p className="field-error" id="err-email" data-error></p>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="f-jenis">Jenis kiriman</label>
              <select className="input" id="f-jenis" name="jenis" required aria-describedby="err-jenis">
                <option value="">Pilih jenis kiriman</option>
                <option>Surat pembaca</option>
                <option>Opini atau esai</option>
                <option>Info atau tip</option>
                <option>Liputan warga</option>
                <option>Kolaborasi kolektif</option>
              </select>
              <p className="field-error" id="err-jenis" data-error></p>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="f-judul">Judul tulisan</label>
              <input className="input" id="f-judul" name="judul" type="text" required minLength={4} aria-describedby="err-judul" />
              <p className="field-error" id="err-judul" data-error></p>
            </div>
            <div className="field">
              <label className="field-label" htmlFor="f-pesan">Isi pesan atau ringkasan tulisan</label>
              <textarea className="input" id="f-pesan" name="pesan" rows={6} required minLength={20} aria-describedby="err-pesan"></textarea>
              <p className="field-error" id="err-pesan" data-error></p>
            </div>
            <button className="btn btn-primary btn-block" type="submit">Kirim ke Redaksi <span dangerouslySetInnerHTML={{ __html: svgArrow }} /></button>
            <p className="form-status" role="status" data-status></p>
            <p className="form-note mono">Formulir akan membuka aplikasi email di perangkatmu, lalu mengirimkannya ke redaksi.</p>
          </form>
        </div>
      </section>

      <section className="band band-yellow band-ig" aria-labelledby="ig-title">
        <div className="wrap ig-grid">
          <div>
            <p className="kicker mono">Ikuti keseharian kolektif</p>
            <h2 id="ig-title" className="sec-title display">Kabar lapak, zine, dan aksi kami muncul di Instagram.</h2>
          </div>
          <a className="btn btn-primary" href={SITUS.ig} target="_blank" rel="noopener">Buka {esc(SITUS.igHandle)} <span dangerouslySetInnerHTML={{ __html: svgUpRight }} /></a>
        </div>
      </section>
    </>
  );
}