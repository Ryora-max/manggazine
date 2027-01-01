import { Metadata } from "next";
import Image from "next/image";
import { SITUS } from "@/lib/site";
import { esc } from "@/lib/format";
import { svgArrow } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Arsip Zine",
  description: "Arsip edisi zine Manggazine: status edisi, materi yang tersedia, dan kebutuhan arsip cetak.",
};

const mailtoArsip = `mailto:${SITUS.email}?subject=${encodeURIComponent("Arsip Zine Manggazine")}&body=${encodeURIComponent("Halo redaksi Manggazine,\n\nSaya ingin membantu melengkapi arsip zine.\n\nMateri yang saya miliki:\n- \n\nTerima kasih.")}`;

export default function Zine() {
  return (
    <>
      <section className="rub-head zine-head" data-kat="literasi">
        <div className="wrap">
          <p className="kicker mono">Arsip cetak</p>
          <div className="rub-head-row">
            <h1 className="rub-title display">Arsip Zine</h1>
            <p className="rub-desc">Rumah untuk edisi cetak Manggazine: yang sedang disusun, yang sudah beredar dari tangan ke tangan, dan yang masih menunggu dipindai.</p>
          </div>
        </div>
      </section>

      <section className="section zine-archive" aria-labelledby="edisi-title">
        <div className="wrap">
          <header className="sec-head">
            <div className="sec-head-main">
              <p className="kicker mono">Edisi</p>
              <h2 id="edisi-title" className="sec-title display">Edisi 001 sedang disusun</h2>
            </div>
            <a className="link-arrow" href={mailtoArsip}>Punya arsip? <span dangerouslySetInnerHTML={{ __html: svgArrow }} /></a>
          </header>
          <div className="zine-edition">
            <figure className="zine-cover">
              <Image src="/assets/img/ilustrasi-zine.svg" alt="Ilustrasi meja kerja zine dengan kertas, gunting, dan mesin fotokopi" width={1200} height={800} priority sizes="(max-width: 900px) 100vw, 480px" />
              <figcaption className="mono">Visual sementara — bukan sampul final</figcaption>
            </figure>
            <article className="zine-edition-info">
              <p className="mono zine-status">Dalam produksi</p>
              <h3 className="display">Manggazine Edisi 001 — Kota Mangga</h3>
              <p>Edisi perdana sedang dikumpulkan dari tulisan rubrik, catatan warga, ilustrasi, dan agenda kolektif. Begitu materi final tersedia, halaman ini akan menjadi indeks edisi lengkap dengan sampul, daftar isi, kontributor, dan tautan unduhan atau keterangan cetak.</p>
              <ul className="zine-contents">
                <li><span className="mono">01</span> Surat redaksi</li>
                <li><span className="mono">02</span> Kabar kota dan catatan lapangan</li>
                <li><span className="mono">03</span> Puisi, esai, dan suara pinggir</li>
                <li><span className="mono">04</span> Peta kecil, ilustrasi, dan agenda kolektif</li>
              </ul>
            </article>
          </div>
        </div>
      </section>

      <section className="section zine-material" aria-labelledby="materi-title">
        <div className="wrap zine-material-grid">
          <article className="zine-note">
            <p className="kicker mono">Materi tersedia</p>
            <h2 id="materi-title" className="display">Baca dulu semangat zine-nya</h2>
            <p>Arsip edisi fisik belum lengkap, tetapi tulisan kunci tentang tradisi zine Manggazine sudah bisa dibaca. Tulisan ini menjadi pengantar kenapa edisi cetak tetap penting.</p>
            <a className="btn btn-primary" href="/artikel/merawat-suara-pinggir-lewat-zine">Baca “Merawat Suara Pinggir Lewat Zine”</a>
          </article>
          <aside className="zine-spec" aria-labelledby="butuh-title">
            <h2 id="butuh-title" className="mono">Materi yang masih dibutuhkan</h2>
            <ul>
              <li>Sampul asli tiap edisi, idealnya JPG/PNG minimal 1200×1600 piksel.</li>
              <li>Nomor edisi, tema, bulan/tahun terbit, dan status cetak.</li>
              <li>Daftar isi singkat serta nama kontributor yang boleh dipublikasikan.</li>
              <li>PDF hasil pindai atau foto halaman penting jika edisi boleh diarsipkan digital.</li>
              <li>Catatan distribusi: gratis, donasi, atau hanya beredar cetak.</li>
            </ul>
            <p className="form-note mono">Kirim materi atau koreksi arsip ke <a href={`mailto:${SITUS.email}`}>{esc(SITUS.email)}</a>.</p>
          </aside>
        </div>
      </section>
    </>
  );
}
