# Catatan sesi berikutnya — Manggazine

Situs live: https://manggazine.vercel.app, auto-deploy dari GitHub `main` (`Ryora-max/manggazine`). Aplikasi aktif adalah Next.js 14 di `src/`; artefak situs statis lama sudah dipindah ke folder lokal ter-ignore `legacy/static/`.

## Perintah kerja

- Dev: `npm run dev`
- Verifikasi: `npm run typecheck`, `npm test`, `npm run build`
- Audit visual menyeluruh: `node tasks/audit-all.mjs` dengan `SHOTS_BASE` menunjuk server aktif
- Audit kontras: `node scripts/audit-kontras.mjs`

## Status besar per 1 Januari

- Form kirim tulisan sudah dihapus; pembaca diarahkan mengirim naskah langsung ke `manggazine6@gmail.com`.
- Newsletter bukan `mailto:` lagi: email disimpan ke tabel Neon `subscribers`, dengan API `/api/subscribers` dan daftar pelanggan di panel admin.
- Migrasi database `drizzle/0001_amazing_dark_phoenix.sql` membuat tabel `subscribers`; tabel sudah dibuat di database yang memakai `.env.local` saat pengerjaan.
- Gambar publik sudah memakai `next/image`.
- Halaman `/zine` sempat dibuat sebagai arsip sementara, tetapi dihapus lagi karena belum ada materi edisi asli. Jika suatu saat edisi nyata tersedia, baru buat ulang arsipnya.
- Pencarian `/cari` sekarang menyuntikkan indeks dari database saat render; `public/assets/js/search-index.js` statis sudah tidak dipakai.
- Rubrik `berita` sudah ditambahkan ke daftar kategori panel admin.
- Mutation artikel sekarang memanggil `revalidateEditorialContent` agar `/`, `/rubrik`, `/cari`, rubrik terkait, artikel terkait, dan sitemap di-invalidasi setelah create/update/delete.
- Copy newsletter tidak lagi menjanjikan email mingguan; panel admin punya unduh CSV pelanggan. Production menolak login admin jika `ADMIN_PASSWORD` kosong dan menolak membuat sesi jika `AUTH_SECRET` kosong.
- Rubrik tanpa tulisan disembunyikan dari count/filter serta navigasi/footer; halaman rubrik kosong menampilkan empty state.

## Perawatan penting

- Jangan mengembalikan file statis lama dari `legacy/static/` kecuali benar-benar dibutuhkan sebagai referensi.
- Dunia visual harus tetap zine/poster: krem kertas, tinta, merah, kuning; dark mode adalah inversi poster, bukan tema SaaS generik.
- Domain kustom masih urusan user. Jika domain berubah, sesuaikan `SITUS.base` di `src/lib/site.ts` dan environment deploy.
- Jika menambah kolom/tabel database, buat migrasi Drizzle dan pastikan database produksi ikut disinkronkan; auto-deploy Vercel tidak menjalankan migrasi.
