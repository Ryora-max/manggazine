import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { listPosts } from "@/lib/db/queries";
import { KATEGORI } from "@/lib/site";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  let tickerItems: { judul: string; slug: string }[] = [];
  let rubrikItems = KATEGORI;
  try {
    const posts = await listPosts();
    tickerItems = posts.slice(0, 6).map((p) => ({ judul: p.judul, slug: p.slug }));
    if (posts.length) rubrikItems = KATEGORI.filter((k) => posts.some((p) => p.kategori === k.id));
  } catch {
    // DB not configured yet
  }

  return (
    <>
      <Header tickerItems={tickerItems} rubrikItems={rubrikItems} />
      <main id="konten">{children}</main>
      <Footer rubrikItems={rubrikItems} />
      <div className="toast" id="toast" role="status" aria-live="polite"></div>
    </>
  );
}