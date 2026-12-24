# MANGG(A) ZINE — Manggazine

Situs media warga dan zine untuk kolektif **Manggazine** (Indramayu), bergaya poster gerakan: hitam, merah, kuning, dan kertas krem. Berita, rubrik, opini, zine, dan lapak buku dibangun sebagai HTML statis oleh generator Node.js tanpa dependensi eksternal, ditambah **panel redaksi** untuk menerbitkan berita dan mengunggah gambar sendiri.

> **Penting:** seluruh berita, nama penulis, agenda, dan narasi contoh di `tools/content.mjs` adalah **konten contoh**. Ganti dengan tulisan asli redaksi sebelum publikasi.

## Struktur folder

```
server.mjs                                       ← server situs + API panel redaksi (Node stdlib)
index.html, tentang.html, cari.html, 404.html    ← hasil build (jangan diedit manual)
admin/index.html                                 ← panel redaksi (hasil build)
rubrik/*.html, artikel/*.html                    ← hasil build
sitemap.xml, robots.txt                          ← hasil build
assets/css/style.css                             ← seluruh gaya tampilan
assets/js/app.js                                 ← interaksi publik (menu, filter, cari, bagikan, formulir)
assets/js/admin.js                               ← interaksi panel redaksi
assets/js/search-index.js                        ← indeks pencarian (hasil build)
assets/fonts/                                    ← font lokal (Anton, Alfa Slab One, Archivo, Space Mono, Newsreader)
assets/img/                                      ← 8 gambar sampul `og-*.jpg` + ilustrasi-zine.svg
assets/uploads/                                  ← gambar unggahan panel (dibuat otomatis)
tools/content.mjs                                ← konfigurasi situs + artikel contoh (seed)
tools/data.mjs                                   ← baca/tulis data/posts.json + slugify
tools/format.mjs                                 ← parser isi editor + renderer HTML aman (dipakai build & server)
tools/build.mjs                                  ← generator situs (node tools/build.mjs)
data/posts.json                                  ← arsip tulisan hasil panel (dibuat saat pertama menyimpan)
favicon.svg                                      ← ikon situs
```

## Menjalankan lokal

Butuh Node.js 18+ (tanpa `npm install`).

```powershell
$env:ADMIN_PASSWORD = "ganti-sandi-panjangmu"   # opsional; jika tidak diset dipakai sandi bawaan
node server.mjs                                  # http://127.0.0.1:4173
```

- Situs publik: `http://127.0.0.1:4173/`
- Panel redaksi: `http://127.0.0.1:4173/admin/`
- Variabel lingkungan: `PORT` (bawaan `4173`), `HOST` (bawaan `127.0.0.1`), `ADMIN_PASSWORD`, `COOKIE_SECURE=1` bila berjalan di balik HTTPS.
- **Sandi bawaan bila `ADMIN_PASSWORD` tidak diset: `manggazine123`.** Wajib diganti sebelum dipublikasikan.

Jangan buka lewat `file://` karena situs memakai path absolut `/assets/...`. Generator tetap bisa dijalankan terpisah dengan `node tools/build.mjs`.

## Panel redaksi

Buka `/admin/` (juga tertaut dari menu **Panel** di navigasi, menu seluler, dan footer), lalu masuk dengan kata sandi redaksi.

- **Tulis & terbitkan** — isi judul, slug (kosongkan = otomatis dari judul), rubrik, ringkasan, penulis, peran, tanggal, menit baca, penempatan (`Biasa` / `Pilihan Redaksi` / `Liputan Utama`), dan tag. Menandai `Liputan Utama` otomatis melepas penanda utama dari tulisan lain.
- **Isi tulisan** — editor teks + **pratinjau langsung** di bawahnya dan tombol sisip cepat (`+ Subjudul`, `+ Kutipan`, `+ Daftar`, `+ Daftar nomor`). Aturan: paragraf dipisah baris kosong; `## Subjudul` (spasi setelah `##` opsional, jadi `##oke` juga subjudul); `> Kutipan` (baris terakhir `> — Sumber` menjadi atribusi); `- poin` (spasi opsional, jadi `-itu` juga poin); `1. poin` untuk daftar bernomor. Teks lain ditampilkan apa adanya dan selalu di-escape.
- **Gambar utama** — unggah JPG/PNG/WebP/GIF maks 5 MB; pratinjau muncul langsung. Gambar disimpan di `assets/uploads/` dan bisa dipakai ulang. Tanpa gambar, sampul tipografis memakai kata sampul.
- **Sunting & hapus** — daftar arsip di sisi kanan; menghapus tulisan ikut menghapus halaman publiknya (berkas gambar unggahan tidak dihapus otomatis).
- **Publik** — setiap simpan/hapus menjalankan ulang `node tools/build.mjs`, sehingga beranda, rubrik, pencarian, sitemap, dan halaman artikel langsung diperbarui dan bisa dibaca semua orang.
- **Penyimpanan** — tulisan panel disimpan di `data/posts.json`. Selama berkas itu belum ada, situs memakai artikel contoh dari `tools/content.mjs`; hapus `data/posts.json` untuk kembali ke seed.

## Mengubah konten manual

Semua pengaturan situs ada di `tools/content.mjs`, lalu jalankan `node tools/build.mjs` (atau lewat panel):

- **`SITUS`** — `email` (tujuan `mailto:` formulir & newsletter) dan `base` (URL domain tanpa garis miring akhir, untuk canonical, Open Graph, JSON-LD, sitemap). Ganti keduanya sebelum unggah.
- **`KATEGORI`** — enam rubrik tetap: `kota`, `budaya`, `literasi`, `ekonomi`, `pesisir`, `opini`.
- **`ARTIKEL`** — artikel contoh/seed. Field: `slug`, `judul`, `ringkasan`, `kategori`, `penulis`, `peran`, `tanggal` (`YYYY-MM-DD`), `baca`, `tags`, `isi` (array blok `{p}`, `{h2}`, `{q,by}`, `{ul}`, `{ol}`); opsional `gambar`, `gambarAlt`, `coverWord`, `unggulan` (`"utama"` / `"pilihan"`).
- **`AGENDA`** — jadwal kegiatan di pita zine. **`NILAI`** — empat kartu nilai di halaman Tentang.

Build gagal jika tidak ada artikel atau slug ganda. Gambar yang hilang dari disk hanya memunculkan peringatan dan diganti sampul tipografis.

## Yang dihasilkan & interaksi

`index.html`, `rubrik/index.html` + 6 halaman rubrik, halaman artikel, `tentang.html`, `cari.html`, `404.html`, `admin/index.html`, `sitemap.xml`, `robots.txt`, dan `assets/js/search-index.js`.

`assets/js/app.js`: menu seluler (Popover API + fallback), header sticky yang merapat saat digulir, filter rubrik + muat lebih banyak, pencarian sisi klien (aman XSS karena memakai `textContent`), bilah progres baca, tombol bagikan WhatsApp/X/Facebook/salin tautan, dan validasi formulir/`mailto:`. Formulir kirim tulisan & newsletter belum punya backend email — keduanya membuka aplikasi email pengguna.

## Keamanan panel

- Kata sandi di-hash dengan `scrypt` + salt di memori; tidak pernah ditulis ke disk.
- Sesi memakai token acak 256-bit di cookie `HttpOnly`, `SameSite=Strict`, berlaku 12 jam; percobaan login dibatasi 8 kali/10 menit per IP.
- Permintaan ubah data menolak `Origin` lintas situs; unggahan divalidasi tipe, ukuran (≤5 MB), dan magic bytes; nama berkas dibuat aman.
- `/tools/`, `/data/`, `server.mjs`, dan berkas tersembunyi tidak pernah disajikan; respons memakai header CSP, `X-Content-Type-Options`, `X-Frame-Options`, dan `Referrer-Policy`.
- Untuk produksi: jalankan di balik HTTPS reverse proxy (Caddy/Nginx), set `ADMIN_PASSWORD` kuat dan `COOKIE_SECURE=1`.

## Publikasi

Panel redaksi membutuhkan runtime Node, jadi **tidak bisa hanya diunggah ke hosting statis**. Jalankan `node server.mjs` di VPS, cPanel Node.js, Railway/Fly.io, atau container; pasang reverse proxy HTTPS di depannya.

- Situs memakai path absolut dari akar (`/assets/...`), jadi pasang di **domain/subdomain akar**, bukan subfolder.
- Setelah domain aktif, samakan `SITUS.base` dan `SITUS.email` di `tools/content.mjs`, lalu build ulang (`node tools/build.mjs`).
- `404.html` dipakai oleh server untuk alamat yang tidak ditemukan.
- Cadangan: salin `data/posts.json` dan `assets/uploads/`.

## Aset & catatan

- Font di-host lokal di `assets/fonts/` (Anton, Alfa Slab One, Archivo, Space Mono, Newsreader — lisensi SIL OFL).
- Logo header/footer adalah lockup tipografis **MANGG(A) ZINE** mengikuti identitas Instagram `@manggazine_`; tidak ada berkas logo bitmap.
- `assets/img/` hanya berisi gambar yang dipakai: 8 foto `og-*.jpg` untuk sampul/OG dan `ilustrasi-zine.svg`. Aset lama (logo bitmap lama, cover edisi lama, ilustrasi SVG lama) sudah dihapus.
- Palet & komponen mengikuti aksesibilitas dasar: kontras AA, fokus terlihat, `prefers-reduced-motion`, `forced-colors`, dan gaya cetak.
