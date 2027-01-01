import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { listPosts } from "@/lib/db/queries";

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  let tickerItems: { judul: string; slug: string }[] = [];
  try {
    const posts = await listPosts();
    tickerItems = posts.slice(0, 6).map((p) => ({ judul: p.judul, slug: p.slug }));
  } catch {
    // DB not configured yet
  }

  return (
    <>
      <Header tickerItems={tickerItems} />
      <main id="konten">{children}</main>
      <Footer />
      <div className="toast" id="toast" role="status" aria-live="polite"></div>
    </>
  );
}