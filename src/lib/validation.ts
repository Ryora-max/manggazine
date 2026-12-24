import { z } from "zod";

export const PostSchema = z.object({
  slug: z.string().min(1, "Slug wajib diisi.").max(72).regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan tanda hubung."),
  judul: z.string().min(4, "Judul wajib diisi (minimal 4 karakter).").max(180),
  ringkasan: z.string().min(12, "Ringkasan wajib diisi (minimal 12 karakter).").max(500),
  kategori: z.string().min(1, "Rubrik tidak dikenal."),
  penulis: z.string().max(80).default("Redaksi Manggazine"),
  peran: z.string().max(80).default("Redaksi Manggazine"),
  tanggal: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal format YYYY-MM-DD."),
  baca: z.coerce.number().min(1).max(90).default(3),
  gambar: z.string().nullable().optional(),
  gambarAlt: z.string().max(160).default(""),
  coverWord: z.string().max(40).default(""),
  unggulan: z.enum(["utama", "pilihan"]).nullable().optional(),
  tags: z.array(z.string().max(40)).default([]),
  isi: z.array(z.any()).min(1, "Isi tulisan tidak boleh kosong."),
});

export const LoginSchema = z.object({
  sandi: z.string().min(1, "Kata sandi wajib diisi."),
});