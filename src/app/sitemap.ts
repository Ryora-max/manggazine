export const dynamic = "force-dynamic";

import { MetadataRoute } from "next";
import { listPosts } from "@/lib/db/queries";
import { SITUS } from "@/lib/site";
import { KATEGORI } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = SITUS.base.replace(/\/$/, "");
  const entries: MetadataRoute.Sitemap = [
    { url: `${base}/`, lastModified: new Date() },
    { url: `${base}/rubrik`, lastModified: new Date() },
    { url: `${base}/cari`, lastModified: new Date() },
    { url: `${base}/tentang`, lastModified: new Date() },
    { url: `${base}/donasi`, lastModified: new Date() },
  ];

  KATEGORI.forEach((k) => {
    entries.push({ url: `${base}/rubrik/${k.id}`, lastModified: new Date() });
  });

  try {
    const posts = await listPosts();
    posts.forEach((p) => {
      entries.push({
        url: `${base}/artikel/${p.slug}`,
        lastModified: new Date(p.tanggal),
      });
    });
  } catch {
    // DB not ready
  }

  return entries;
}