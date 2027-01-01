import { Metadata } from "next";
import { KATEGORI, SITUS, urlRubrik, AGENDA, NILAI } from "@/lib/site";
import { esc } from "@/lib/format";
import { sealSVG, svgArrow, svgUpRight } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description:
    "Mangga Zine adalah media kolektif dan progresif Indramayu: ruang alternatif berpikir dan diskusi untuk hak serta kepentingan warga.",
};

const KIRIM = {
  rubrik: ["Berita", "Kota", "Budaya", "Musik", "Literasi", "Ekonomi", "Pesisir", "Opini"],
  umum: [
    "Tulisan harus orisinal, belum pernah diterbitkan di media manapun, baik media cetak, media daring, maupun media sosial.",
    "Penulis bertanggung jawab penuh atas isi tulisan, data, dan fakta yang disampaikan.",
    "Tulisan tidak boleh mengandung unsur SARA, ujaran kebencian, fitnah, dan pornografi.",
    "Tulisan yang dikirim menjadi hak redaksi untuk diseleksi. Tulisan yang tidak lolos seleksi tidak akan diterbitkan.",
    "Mangga Zine adalah media kolektif, mandiri, dan non-komersial. Penulisan di Mangga Zine bersifat kontribusi untuk gerakan publik dan pendidikan rakyat.",
  ],
  naskah: [
    "Panjang naskah: Berita 300–800 kata; Kota, Budaya, Musik, Literasi, Ekonomi, Pesisir, dan Opini 700–1.500 kata.",
    "Naskah ditulis dalam Bahasa Indonesia yang baik dan benar. Gaya bahasa populer diperbolehkan selama jelas, runtut, dan dapat dipertanggungjawabkan.",
    "Setiap naskah wajib disertai: judul tulisan; nama lengkap penulis; domisili dan/atau afiliasi komunitas/organisasi; biodata singkat maksimal 3 kalimat; foto penulis; foto pendukung (maksimal 3 foto) beserta keterangan foto dan sumbernya; serta akun media sosial penulis bila ada.",
    "Naskah dikirim dalam format .doc / .docx / Google Docs. Naskah dalam format PDF tidak akan diproses.",
    "Judul berkas: RUBRIK_Nama Penulis_Judul Tulisan. Contoh: OPINI_Ahmad Rifai_Kota Tanpa Ruang Publik.",
  ],
  ai: [
    "Dilarang menggunakan kecerdasan buatan (AI) untuk menulis naskah secara keseluruhan maupun sebagian besar.",
    "AI hanya diperbolehkan untuk keperluan teknis yang terbatas, seperti memeriksa ejaan dan tanda baca. Isi, argumen, analisis, dan pengalaman dalam tulisan harus sepenuhnya berasal dari penulis.",
    "Dilarang melakukan plagiarisme dalam bentuk apapun, termasuk menyalin, menyadur tanpa sumber, dan mengklaim karya orang lain sebagai karya sendiri.",
    "Setiap kutipan, data, dan referensi wajib dicantumkan sumbernya secara jelas.",
    "Jika di kemudian hari terbukti tulisan mengandung unsur plagiarisme atau dibuat dengan AI secara dominan, redaksi akan menurunkan tulisan tersebut dan penulis wajib memberikan klarifikasi secara tertulis.",
  ],
  fokus: [
    { nama: "Berita", isi: "Peristiwa aktual di Indramayu dan sekitarnya. Wajib memenuhi unsur 5W+1H, mencantumkan tanggal kejadian, tempat, dan narasumber." },
    { nama: "Kota", isi: "Isu perkotaan, ruang publik, transportasi, tata kota, lingkungan, dan kebijakan pemerintah daerah." },
    { nama: "Budaya", isi: "Tradisi, kesenian, bahasa, sejarah lokal, ritual, dan warisan budaya Indramayu." },
    { nama: "Musik", isi: "Skena musik, musisi, band, komunitas, album, lagu, dan konser. Termasuk ulasan dan liputan gigs." },
    { nama: "Literasi", isi: "Buku, perpustakaan, taman baca, pendidikan, dan minat baca. Untuk resensi buku wajib mencantumkan judul buku, penulis, penerbit, dan tahun terbit." },
    { nama: "Ekonomi", isi: "Ekonomi warga, petani, nelayan, buruh, UMKM, harga bahan pokok, dan kebijakan ekonomi. Harus berbasis data atau pengalaman langsung." },
    { nama: "Pesisir", isi: "Kehidupan nelayan, pesisir, laut, abrasi, perubahan iklim, dan kampung nelayan." },
    { nama: "Opini", isi: "Opini dan kolom atas isu sosial-politik. Wajib memiliki pendirian yang jelas, argumen yang runtut, dan didukung contoh atau data." },
  ],
  seleksi: [
    "Redaksi akan mengabarkan penulis maksimal dalam waktu satu minggu setelah tulisan dikirim ke email Mangga Zine. Jika lebih dari satu minggu redaksi tidak memberikan jawaban, maka tulisan dianggap tidak lolos seleksi redaksi dan penulis berhak menerbitkannya di tempat lain.",
    "Jika tulisan diterima, penulis wajib mengikuti proses penyuntingan bersama editor dengan seksama. Penulis akan segera diberitahu jika redaksi menilai tulisan layak untuk langsung diterbitkan.",
    "Jika tulisan membutuhkan perbaikan mendasar (major revision), atau pembaruan (update) data dan fakta sesuai informasi terkini, redaksi akan mengembalikan tulisan kepada penulis disertai komentar dan saran-saran perbaikan. Penulis memiliki waktu paling lama satu minggu untuk mengirimkan naskah yang sudah diperbaiki. Redaksi akan meninjau ulang kelayakan tulisan yang telah diperbaiki tersebut dan penulis akan mendapatkan kabarnya dalam kurun waktu satu minggu setelah naskah perbaikan dikirimkan.",
    "Keberatan atas hasil penyuntingan dari editor dapat diajukan paling lambat 1 hari setelah proses editing selesai dilakukan. Penulis dapat memilih untuk melanjutkan publikasi di Mangga Zine atau tidak.",
    "Penulis bertanggung jawab penuh terhadap tulisan/artikel yang dikirimkan. Jika di kemudian hari di dalam tulisan/artikel terbukti mengandung unsur plagiarisme, maka redaksi akan menurunkan artikel tersebut dan penulis wajib memberikan klarifikasi secara tertulis.",
  ],
  ulang: [
    "Isu/topik yang diangkat di dalam tulisan bersifat penting untuk keperluan pendidikan publik.",
    "Kontribusi penting bagi pengembangan gerakan sosial dan kajian sosial kritis.",
    "Artikel telah mengikuti ketentuan penulisan di Mangga Zine.",
  ],
};

function Daftar({ items }: { items: string[] }) {
  return (
    <ol className="kirim-list">
      {items.map((t, i) => (
        <li key={i}>
          <span className="mono">{String(i + 1).padStart(2, "0")}</span>
          <span>{t}</span>
        </li>
      ))}
    </ol>
  );
}

export default function Tentang() {
  const subjekKirim = "Kirim Tulisan - [Nama Rubrik] - [Judul Tulisan]";
  const isiKirim = "Halo Redaksi Mangga Zine,\n\nSaya mengirimkan naskah untuk Mangga Zine.\n\nRubrik:\nJudul tulisan:\nNama lengkap penulis:\nDomisili/afiliasi:\nBiodata singkat:\nTautan Google Docs atau lampiran naskah:\nAkun media sosial:\n\nTerima kasih.";
  const mailtoKirim = `mailto:${SITUS.email}?subject=${encodeURIComponent(subjekKirim)}&body=${encodeURIComponent(isiKirim)}`;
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
            <p className="kicker mono">Tentang Manggazine</p>
            <h1 className="about-title display">Suara pinggir dari <mark>Kota Mangga.</mark></h1>
            <p className="about-lead">Mangga Zine adalah media kolektif dan progresif Indramayu yang didirikan dengan tujuan memberi alternatif berpikir dan ruang untuk diskusi dengan fokus pada isu-isu terkait hak dan kepentingan warga. Kami menyajikan informasi yang menggerakkan kesadaran publik atas hak politik, sosial budaya, dan ekonominya.</p>
            <p className="about-lead">Kami menghadirkan gagasan dan pengalaman praktik dari para warga, mahasiswa, intelektual-aktivis, perempuan, dan musisi yang selama ini berkecimpung dalam pembangunan gerakan sosial dan politik di Indonesia, khususnya di Indramayu. Kami juga menghadirkan kanal-kanal khusus yang membahas topik tertentu yang menyuguhkan wawasan. Anda bisa mendapatkannya di rubrik seperti misalnya Kota, Budaya, Musik, Literasi, Ekonomi, Pesisir, Opini. Kami juga menerbitkan edisi cetak Zine Mangga atau Mangga Zine.</p>
            <p className="about-lead">Selama ini Mangga Zine beroperasi 100% mandiri dan non komersil. Kami ingin terus hadir secara rutin dan berkembang dengan program-program yang kami buat. Membangun gerakan sosial dan politik yang kuat sungguh butuh kerja kolektif yang solid. Kami percaya bahwa Mangga Zine akan terus bisa hadir sebagai media yang berada di sisi publik dengan dukungan dari pembaca. Kami meminta dukungan Anda dalam menopang keberlangsungan program-program Mangga Zine tersebut dengan <a href="/donasi">memberikan donasi</a>.</p>
            <p className="about-en mono">Fringe voices sustaining resistance — a collective from mango city.</p>
            <div className="band-actions">
              <a className="btn btn-accent" href="/rubrik">Baca berita terbaru <span dangerouslySetInnerHTML={{ __html: svgArrow }} /></a>
              <a className="btn btn-line" href="#kirim">Kirim tulisan</a>
              <a className="btn btn-line" href="/donasi">Dukung Mangga Zine</a>
            </div>
          </div>
          <div className="about-art" data-enter style={{ "--i": 1 } as any} aria-hidden="true">
            <div className="about-card">
              <span className="about-brand" aria-hidden="true">Manggazine</span>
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
              <h2 id="rawat-title" className="sec-title display">Empat hal yang kami jaga agar tetap hidup.</h2>
            </div>
            <p className="sec-desc">Semuanya dikerjakan bersama, dari dapur rumah hingga halaman sekolah.</p>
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
            <p>Mangga Zine menerima kiriman tulisan untuk rubrik: {KIRIM.rubrik.join(", ")}.</p>
            <ul className="kirim-list">
              <li><span className="mono">01</span><span>Kirim naskah dalam format .doc / .docx / Google Docs ke <a href={mailtoKirim}>{esc(SITUS.email)}</a>.</span></li>
              <li><span className="mono">02</span><span>Subjek email: Kirim Tulisan - [Nama Rubrik] - [Judul Tulisan].</span></li>
              <li><span className="mono">03</span><span>Baca panduan lengkap di bawah sebelum mengirim naskah.</span></li>
            </ul>
            <p className="kirim-ig">Atau sapa kami langsung lewat Instagram <a href={SITUS.ig} target="_blank" rel="noopener">{esc(SITUS.igHandle)} <span dangerouslySetInnerHTML={{ __html: svgUpRight }} /></a>.</p>
          </div>
          <aside className="mail-card" aria-labelledby="mail-redaksi-title">
            <p className="kicker mono">Langsung ke email</p>
            <h3 id="mail-redaksi-title" className="mail-card-title display">Kirim naskah ke redaksi.</h3>
            <a className="mail-card-email" href={mailtoKirim}>{esc(SITUS.email)}</a>
            <p>Gunakan subjek <strong>Kirim Tulisan - [Nama Rubrik] - [Judul Tulisan]</strong>, lalu lampirkan naskah .doc/.docx atau tautan Google Docs.</p>
            <p>Sertakan biodata singkat, foto penulis, maksimal 3 foto pendukung beserta keterangan dan sumbernya, serta akun media sosial bila ada.</p>
            <a className="btn btn-primary btn-block" href={mailtoKirim}>Buka aplikasi email <span dangerouslySetInnerHTML={{ __html: svgArrow }} /></a>
          </aside>
        </div>

        <div className="wrap panduan">
          <header className="sec-head">
            <div className="sec-head-main">
              <p className="kicker mono">Panduan pengiriman</p>
              <h2 className="sec-title display">Ketentuan Kirim Tulisan</h2>
            </div>
            <p className="sec-desc">Baca sebelum mengirim naskah ke redaksi Mangga Zine.</p>
          </header>

          <h3 className="panduan-h display">1. Ketentuan Umum</h3>
          <Daftar items={KIRIM.umum} />

          <h3 className="panduan-h display">2. Ketentuan Naskah</h3>
          <Daftar items={KIRIM.naskah} />

          <h3 className="panduan-h display">3. Larangan Penggunaan AI dan Plagiarisme</h3>
          <Daftar items={KIRIM.ai} />

          <h3 className="panduan-h display">4. Fokus per Rubrik</h3>
          <ol className="kirim-list">
            {KIRIM.fokus.map((f, i) => (
              <li key={i}>
                <span className="mono">{String(i + 1).padStart(2, "0")}</span>
                <span><strong>{f.nama}:</strong> {f.isi}</span>
              </li>
            ))}
          </ol>

          <h3 className="panduan-h display">5. Proses Seleksi dan Penyuntingan</h3>
          <Daftar items={KIRIM.seleksi} />

          <h3 className="panduan-h display">6. Penerbitan Ulang</h3>
          <p className="panduan-lead">Sebuah tulisan/artikel dapat dipublikasikan ulang di Mangga Zine. Keputusan redaksi untuk penerbitan ulang didasarkan pada:</p>
          <Daftar items={KIRIM.ulang} />

          <h3 className="panduan-h display">7. Pengiriman</h3>
          <ol className="kirim-list">
            <li><span className="mono">01</span><span>Naskah dikirim ke: <a href={mailtoKirim}>{esc(SITUS.email)}</a></span></li>
            <li><span className="mono">02</span><span>Subjek: Kirim Tulisan - [Nama Rubrik] - [Judul Tulisan]</span></li>
          </ol>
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