# Lanjutan polish Manggazine — brief untuk sesi berikutnya

Konteks: situs live di https://manggazine.vercel.app, auto-deploy dari GitHub `main` (Ryora-max/manggazine). Dev: `npm run dev` (port 3000). Verifikasi: `npm run typecheck`, `npm run build`; tooling siap pakai di `scripts/` — `shots.mjs` (capture semua halaman kedua tema; `--pages=home,donasi` untuk subset), `shots-ui.mjs` (interaksi), `audit-kontras.mjs` (kontras). Dev server lokal mudah mati — restart bila ERR_CONNECTION_REFUSED.

Dunia visual: zine/poster — krem kertas, tinta, merah, kuning; JANGAN digeneralisasi. Dark mode = inversi poster (blok tinta jadi krem, aksen kuning diganti merah di dalamnya). Token sudah dipisah: `--red-fill/--yellow-fill/--on-red/--on-yellow/--gold/--surface` vs `--ink/--paper` yang membalik.

## Daftar kerja (urutan prioritas user: semuanya)

1. **Email redaksi** — WAJIB TANYA USER dulu. Placeholder `redaksi@manggazine.example` live di `SITUS.email` (src/lib/site.ts), dipakai mailto kirim tulisan + newsletter + footer. Ganti satu konstanta, deploy.
2. **Backend formulir** — kirim tulisan (`/tentang#kirim` form-card) & newsletter (band-yellow home) saat ini `mailto:` saja (lihat README baris ~72). Rekomendasi: tabel Neon `submissions` (drizzle schema ada), route handler `/api/submissions` POST + validasi, tampil di panel admin. Newsletter: tabel `subscribers` atau layanan pihak ketiga — tanya user.
3. **Migrasi next/image** — 12 warning `<img>` (home, rubrik, artikel, header, footer, admin). Width/height sudah ada di markup. Setelah migrasi WAJIB capture ulang semua halaman (aspek rasio/object-fit rawan berubah) + cek hero-visual.
4. **Verifikasi lebar menengah 768/900/1024px + panel admin** — belum pernah diverifikasi visual sama sekali. Admin berbagi style.css.
5. **Halaman arsip zine edisi cetak** — usulan: `/zine` berisi arsip edisi (cover + daftar isi). Tanya user materi edisi yang ada.
6. **Domain kustom** — di luar kuasa agen; user beli sendiri, lalu update `SITUS.base` di src/lib/site.ts DAN tools/content.mjs (README baris 87).

## Sudah selesai (jangan ulang)
Dark mode sistemik, token architecture, media hero cover-story, kartu kaya info, thumbnail Pilihan Redaksi, rubrik counts, ticker links+pause, menu mobile close, progress bar/toast/is-scrolled fixes, print/forced-colors/reduced-motion/data-enter, kontras audit lulus, rubrik Berita ditambah (KATEGORI + filter home), og:image artikel, panduan kirim tulisan lengkap, hook impeccable terpasang.
