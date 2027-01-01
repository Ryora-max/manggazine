# MANGG(A) ZINE — Manggazine

Situs media warga dan zine untuk kolektif **Manggazine** di Indramayu. Visualnya memakai bahasa poster gerakan — kertas krem, tinta hitam, merah, dan kuning — tetapi aplikasinya sekarang dibangun dengan **Next.js 14 App Router**, TypeScript, Neon Postgres, dan Drizzle ORM.

> Konten artikel awal di `src/lib/articles-data.mjs` adalah materi seed/contoh. Redaksi dapat mengganti, menambah, atau menghapus tulisan lewat panel admin.

## Fitur utama

- Beranda dengan liputan utama, pilihan redaksi, rubrik, agenda, dan ajakan kirim tulisan.
- Rubrik publik: Berita, Kota, Budaya, Literasi, Ekonomi, Pesisir, Musik, dan Opini.
- Halaman artikel dengan metadata Open Graph, tautan berbagi, tagar, dan rekomendasi baca juga.
- Pencarian sisi klien melalui `/cari`.
- Halaman Tentang berisi panduan penulisan. **Form kirim tulisan sudah dihapus**; naskah dikirim langsung ke email redaksi `manggazine6@gmail.com` dengan template `mailto:`.
- Newsletter pertama-pihak: alamat email disimpan ke tabel `subscribers` dan bisa dilihat/dihapus dari panel admin.
- Panel admin `/admin` untuk login, membuat, menyunting, menghapus tulisan, mengunggah gambar, dan mengelola pelanggan newsletter.
- Mode terang/gelap, responsif, gaya cetak, `prefers-reduced-motion`, dan dukungan forced-colors.

## Menjalankan lokal

Butuh Node.js 18+.

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`. Jika port sedang dipakai, Next.js otomatis memakai port lain.

### Variabel lingkungan

Salin variabel produksi ke `.env.local`. Minimum yang biasanya diperlukan:

```bash
DATABASE_URL="..."
DATABASE_URL_UNPOOLED="..."
ADMIN_PASSWORD="sandi-panel-yang-kuat"
AUTH_SECRET="secret-acak-panjang"
```

Tambahan untuk unggahan media bergantung penyimpanan yang dipakai (Vercel Blob atau kredensial S3/AWS). Jangan commit `.env.local`.

## Perintah penting

```bash
npm run typecheck   # pemeriksaan TypeScript
npm test            # unit test Vitest
npm run build       # build produksi Next.js
npm run db:generate # membuat migrasi Drizzle dari schema
npm run db:push     # sinkronisasi schema ke database (gunakan hati-hati)
npm run db:seed     # mengisi database dengan artikel seed
```

## Struktur utama

```text
src/app/(public)/          halaman publik: beranda, rubrik, artikel, tentang, donasi, cari
src/app/admin/             panel redaksi dan login admin
src/app/api/               API auth, posts, upload, dan subscribers
src/components/            header, footer, theme toggle
src/lib/db/                koneksi Neon, schema Drizzle, query database
src/lib/articles-data.mjs  seed artikel contoh
src/lib/site.ts            konfigurasi situs, rubrik, email, URL
src/styles/style.css       sistem visual utama
public/assets/             font, gambar, JS publik, favicon/logo
scripts/                   audit kontras/visual dan utilitas lain
drizzle/                   migrasi database
```

Artefak situs statis lama sudah dipindahkan ke folder lokal `legacy/` dan tidak menjadi bagian aplikasi aktif.

## Alur redaksi

1. Masuk ke `/admin` memakai `ADMIN_PASSWORD`.
2. Tulis artikel, pilih rubrik, tambahkan ringkasan, isi, tagar, dan gambar bila ada.
3. Simpan. Artikel langsung tersimpan di Neon Postgres dan muncul di halaman publik.
4. Untuk naskah pembaca, redaksi menerima email langsung di `manggazine6@gmail.com`; tidak ada form publik yang menyimpan naskah di server.

## Newsletter

Form newsletter di beranda mengirim `POST /api/subscribers`, memvalidasi email, memberi rate-limit sederhana per IP, dan menyimpan email di tabel `subscribers`. Admin dapat melihat daftar pelanggan, menghapus alamat, dan mengunduh CSV dari panel. Belum ada integrasi pengiriman email massal; daftar ini adalah bentuk pengumpulan minat pertama-pihak sampai redaksi memilih proses/layanan pengiriman.

## Deploy

Situs ini dimaksudkan untuk Vercel.

1. Push branch `main` ke GitHub.
2. Import/proyeksikan repo di Vercel dengan preset **Next.js**.
3. Set environment variables database, auth, dan storage.
4. Pastikan schema database sudah dibuat/diperbarui (`npm run db:push` atau SQL migrasi yang relevan).
5. Deploy, lalu cek `/`, `/tentang#kirim`, `/admin`, dan beberapa artikel.

Catatan rinci awal ada di `DEPLOY.md`; dokumen arsitektur migrasi ada di `SPEC-vercel-rewrite.md`.

## Keamanan dan privasi

- Sesi admin memakai JWT di cookie `HttpOnly`, `SameSite=Strict`.
- `ADMIN_PASSWORD` kosong di production membuat login admin dimatikan; `AUTH_SECRET` juga wajib diset di production.
- Login admin dibatasi per IP.
- Input API dinormalisasi dan divalidasi sebelum masuk database.
- Newsletter hanya menyimpan email, sumber, dan waktu pendaftaran.
- Jangan menaruh sandi, token database, atau kredensial storage di repository.

## Verifikasi yang disarankan sebelum push besar

```bash
npm run typecheck
npm test
npm run build
```

Jika mengubah tampilan, jalankan juga audit visual/kontras yang tersedia di `scripts/` dengan server lokal aktif.
