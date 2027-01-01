# DEPLOY.md

## Persiapan Deploy
1. **Repository**: Pastikan `git init` sudah dijalankan.
2. **Environment Variables**: Tambahkan semua variabel dari `.env.local` ke Vercel dashboard.
3. **Database**: Project Neon sudah terhubung. Pastikan `DATABASE_URL` di Vercel menggunakan connection string **pooled** (`-pooler`).
4. **Auth**: `ADMIN_PASSWORD` dan `AUTH_SECRET` harus sangat kuat.
5. **Migrasi**: setelah update yang mengubah schema, sinkronkan database (`npm run db:push` atau terapkan SQL di `drizzle/`). Tabel `subscribers` dibutuhkan untuk newsletter.
6. **Assets**: Pastikan folder `public` sudah berisi `assets` dan `fonts`.

## Langkah Deploy
1. Push ke GitHub repository.
2. Login ke [Vercel](https://vercel.com).
3. Import project dari GitHub.
4. Set Framework Preset: **Next.js**.
5. Tambahkan environment variables satu persatu (copy dari `.env.local`).
6. Deploy.
