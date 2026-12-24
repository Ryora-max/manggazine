// Seed script: populate Neon DB from content.mjs ARTIKEL
import { ARTIKEL } from "@/lib/articles";
import { createPost, countPosts } from "@/lib/db/queries";
import { slugify } from "@/lib/slugify";

async function main() {
  const existing = await countPosts();
  if (existing > 0) {
    console.log(`DB sudah berisi ${existing} artikel. Lewati seed.`);
    return;
  }

  console.log("Memulai seeding...");

  for (const a of ARTIKEL) {
    const post = {
      slug: slugify(a.slug),
      judul: a.judul,
      ringkasan: a.ringkasan,
      kategori: a.kategori,
      penulis: a.penulis,
      peran: a.peran,
      tanggal: a.tanggal,
      baca: a.baca,
      gambar: a.gambar || null,
      gambarAlt: a.gambarAlt || "",
      coverWord: a.coverWord || "",
      unggulan: a.unggulan || null,
      tags: a.tags || [],
      isi: a.isi,
    };

    try {
      await createPost(post);
      console.log(`  ✓ ${post.slug}`);
    } catch (e) {
      console.error(`  ✗ ${post.slug}:`, e);
    }
  }

  console.log("Selesai.");
}

main().catch(console.error);