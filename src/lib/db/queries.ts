import { db } from "./index";
import { posts, loginAttempts, subscribers } from "./schema";
import { eq, desc, asc, and, gte, lt, sql as dsql } from "drizzle-orm";
import { slugify } from "../slugify";

export async function listPosts(): Promise<typeof posts.$inferSelect[]> {
  if (!db) throw new Error("DB not configured");
  return db
    .select()
    .from(posts)
    .orderBy(desc(posts.tanggal), asc(posts.id));
}

export async function getPostBySlug(slug: string) {
  if (!db) return null;
  const rows = await db.select().from(posts).where(eq(posts.slug, slug)).limit(1);
  return rows[0] ?? null;
}

export async function createPost(data: {
  slug: string;
  judul: string;
  ringkasan: string;
  kategori: string;
  penulis: string;
  peran: string;
  tanggal: string;
  baca: number;
  gambar: string | null;
  gambarAlt: string;
  coverWord: string;
  unggulan: string | null;
  tags: string[];
  isi: any;
}): Promise<typeof posts.$inferSelect> {
  if (!db) throw new Error("DB not configured");
  const [row] = await db.insert(posts).values(data).returning();
  return row;
}

export async function updatePost(slug: string, data: Record<string, unknown>) {
  if (!db) throw new Error("DB not configured");
  const [row] = await db.update(posts).set(data as never).where(eq(posts.slug, slug)).returning();
  return row ?? null;
}

export async function deletePost(slug: string) {
  if (!db) throw new Error("DB not configured");
  await db.delete(posts).where(eq(posts.slug, slug));
}

export async function countPosts(): Promise<number> {
  if (!db) return 0;
  const rows = await db.select({ c: dsql<number>`count(*)::int` }).from(posts);
  return rows[0]?.c ?? 0;
}

// Login rate limit helpers
export async function getLoginAttempt(ip: string) {
  if (!db) return null;
  const rows = await db.select().from(loginAttempts).where(eq(loginAttempts.ip, ip)).limit(1);
  return rows[0] ?? null;
}

export async function upsertLoginAttempt(ip: string, n: number, resetAt: Date) {
  if (!db) return;
  await db
    .insert(loginAttempts)
    .values({ ip, n, resetAt })
    .onConflictDoUpdate({ target: loginAttempts.ip, set: { n, resetAt } });
}

export async function deleteLoginAttempt(ip: string) {
  if (!db) return;
  await db.delete(loginAttempts).where(eq(loginAttempts.ip, ip));
}


// Newsletter subscribers
export async function createSubscriber(email: string, source = "website") {
  if (!db) throw new Error("DB not configured");
  const [row] = await db.insert(subscribers).values({ email, source }).returning();
  return row;
}

export async function getSubscriberByEmail(email: string) {
  if (!db) return null;
  const rows = await db.select().from(subscribers).where(eq(subscribers.email, email)).limit(1);
  return rows[0] ?? null;
}

export async function listSubscribers() {
  if (!db) throw new Error("DB not configured");
  return db.select().from(subscribers).orderBy(desc(subscribers.createdAt));
}

export async function deleteSubscriber(id: number) {
  if (!db) throw new Error("DB not configured");
  await db.delete(subscribers).where(eq(subscribers.id, id));
}

// Re-export slugify for convenience
export { slugify };