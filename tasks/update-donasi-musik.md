# Kanal Donasi dan Rubrik Musik

Untuk mengakomodasi permintaan revisi dari Ketum MPM UNWIR Malaranggi, kita perlu menambahkan:
1. Kanal Donasi di navigasi (Header/Footer) dan halaman khusus.
2. Rubrik baru: Musik.

## Rencana Perubahan:

1. **`src/lib/site.ts`**:
   - Tambahkan `"musik"` ke `KATEGORI` (dengan label dan deskripsi).
   - Tambahkan konfigurasi `DONASI` jika diperlukan, atau tautan statis.

2. **`src/components/header.tsx` & `src/components/footer.tsx`**:
   - Tambahkan link Donasi ke menu navigasi (Header) dan navigasi kolektif (Footer).

3. **`src/app/(public)/rubrik/[kat]/page.tsx`**:
   - Perubahan otomatis mengikuti `KATEGORI` yang sudah diperbarui di `site.ts`.

4. **`src/app/(public)/donasi/page.tsx`**:
   - Halaman baru untuk informasi donasi 100% mandiri dan non-komersial.

## Langkah (Ponytail Mode):

1. Edit `src/lib/site.ts` untuk menambahkan rubrik "Musik".
2. Buat `src/app/(public)/donasi/page.tsx`.
3. Edit `src/components/header.tsx` dan `src/components/footer.tsx` untuk menambah link "Donasi".
4. Verifikasi dengan `npm run typecheck`.
