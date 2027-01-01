// Konstanta situs — port dari tools/content.mjs
// Ganti SITUS.base dengan domain production saat deploy

export const SITUS = {
  nama: "Manggazine",
  tagline: "Suara warga dari pinggir Kota Mangga",
  deskripsi:
    "Manggazine adalah kolektif zine dan media warga dari Indramayu: kabar kota, budaya, musik, literasi, ekonomi, pesisir, dan suara pinggir yang menolak diam.",
  ig: "https://www.instagram.com/manggazine_/",
  igHandle: "@manggazine_",
  email: "redaksi@manggazine.example", // ganti dengan email resmi redaksi (belum diberikan user)
  base: "https://manggazine.vercel.app", // ganti dengan domain kustom saat situs dipublikasikan
};

export const KATEGORI = [
  {
    id: "berita",
    label: "Berita",
    desc: "Peristiwa aktual di Indramayu dan sekitarnya: liputan 5W+1H dari lapangan.",
  },
  {
    id: "kota",
    label: "Kota",
    desc: "Kehidupan sehari-hari di Indramayu: layanan publik, ruang kota, dan kebijakan yang berdampak langsung bagi warga.",
  },
  {
    id: "budaya",
    label: "Budaya",
    desc: "Topeng, tradisi, musik, dan ekspresi budaya warga Kota Mangga yang terus dirawat.",
  },
  {
    id: "musik",
    label: "Musik",
    desc: "Skena musik Indramayu: musisi, band, komunitas, album, lagu, konser, dan ulasan pertunjukan.",
  },
  {
    id: "literasi",
    label: "Literasi",
    desc: "Zine, lapak buku, perpustakaan kampung, dan gerakan membaca di pinggiran kota.",
  },
  {
    id: "ekonomi",
    label: "Ekonomi",
    desc: "Mangga, pasar, UMKM, dan cara warga bertahan di tengah perubahan ekonomi.",
  },
  {
    id: "pesisir",
    label: "Pesisir",
    desc: "Catatan dari garis pantai: nelayan, tambak, abrasi, dan kehidupan yang bergantung pada laut.",
  },
  {
    id: "opini",
    label: "Opini",
    desc: "Suara warga, esai, dan refleksi yang menolak diam.",
  },
];

export const REDAKSI = { penulis: "Redaksi Manggazine", peran: "Tim redaksi kolektif" };

// Articles imported from DB at runtime; seed script populates from content.mjs

export const AGENDA = [
  {
    kapan: "Setiap Sabtu sore",
    apa: "Lapak Baca Keliling",
    di: "Taman Kota Indramayu",
  },
  {
    kapan: "Minggu pertama tiap bulan",
    apa: "Bengkel Zine & Kelas Menulis",
    di: "Sekretariat kolektif",
  },
  {
    kapan: "Setiap September",
    apa: "Aksi simbolik dan pembacaan puisi",
    di: "Tugu Perjuangan Indramayu",
  },
];

export const NILAI = [
  {
    id: "kabar",
    no: "01",
    judul: "Ruang Kabar",
    isi: "Menyampaikan peristiwa di Indramayu dari sudut pandang warga: jujur, kontekstual, dan dekat dengan keseharian.",
  },
  {
    id: "zine",
    no: "02",
    judul: "Zine & Publikasi",
    isi: "Menerbitkan tulisan, gambar, dan gagasan melalui zine yang ditulis bersama dan disebarkan dari tangan ke tangan.",
  },
  {
    id: "lapak",
    no: "03",
    judul: "Lapak Buku",
    isi: "Membuka ruang baca di alun-alun, halaman sekolah, dan sudut kampung agar akses buku lebih mudah dijangkau.",
  },
  {
    id: "september",
    no: "04",
    judul: "September Hitam",
    isi: "Merawat ingatan atas korban pelanggaran hak asasi manusia dan terus menolak lupa pada setiap ketidakadilan.",
  },
];

// Helper: KAT lookup object
export const KAT = Object.fromEntries(KATEGORI.map((k) => [k.id, k]));

// URL helpers
export const urlRubrik = (id: string) => `/rubrik/${id}`;
export const urlArtikel = (slug: string) => `/artikel/${slug}`;

// Date formatters
export const tglPendek = (iso: string): string =>
  new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" })
    .format(new Date(`${iso}T00:00:00`))
    .replace(".", "");

export const tglPanjang = (iso: string): string =>
  new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${iso}T00:00:00`));

export const HARI_INI = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
}).format(new Date());

export const TAHUN = new Date().getFullYear();
