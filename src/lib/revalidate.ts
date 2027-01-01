import { revalidatePath } from "next/cache";

interface RevalidateEditorialInput {
  kategori?: string | null;
  slug?: string | null;
  kategoriLama?: string | null;
  slugLama?: string | null;
}

export function revalidateEditorialContent({
  kategori,
  slug,
  kategoriLama,
  slugLama,
}: RevalidateEditorialInput) {
  const paths = new Set(["/rubrik", "/cari", "/sitemap.xml"]);
  for (const kat of [kategori, kategoriLama]) {
    if (kat) paths.add(`/rubrik/${kat}`);
  }
  for (const s of [slug, slugLama]) {
    if (s) paths.add(`/artikel/${s}`);
  }

  // Ticker berada di layout publik, jadi root layout juga harus ikut di-invalidasi.
  revalidatePath("/", "layout");
  Array.from(paths).forEach((path) => revalidatePath(path));
}
