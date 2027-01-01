import { pgTable, text, varchar, integer, timestamp, jsonb, boolean, index, serial } from "drizzle-orm/pg-core";
import type { IsiBlock } from "../format";

export const posts = pgTable(
  "posts",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 80 }).notNull().unique(),
    judul: text("judul").notNull(),
    ringkasan: text("ringkasan").notNull(),
    kategori: varchar("kategori", { length: 32 }).notNull(),
    penulis: text("penulis").notNull().default("Redaksi Manggazine"),
    peran: text("peran").notNull().default("Redaksi Manggazine"),
    tanggal: varchar("tanggal", { length: 10 }).notNull(), // YYYY-MM-DD
    baca: integer("baca").notNull().default(3),
    gambar: text("gambar"),
    gambarAlt: text("gambar_alt").notNull().default(""),
    coverWord: text("cover_word").notNull().default(""),
    unggulan: varchar("unggulan", { length: 20 }), // 'utama' | 'pilihan' | null
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    isi: jsonb("isi").$type<IsiBlock[]>().notNull().default([]),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at").defaultNow().notNull(),
  },
  (t) => ({
    tanggalIdx: index("posts_tanggal_idx").on(t.tanggal),
    kategoriIdx: index("posts_kategori_idx").on(t.kategori),
    unggulanIdx: index("posts_unggulan_idx").on(t.unggulan),
  })
);

export const loginAttempts = pgTable("login_attempts", {
  ip: varchar("ip", { length: 64 }).primaryKey(),
  n: integer("n").notNull().default(0),
  resetAt: timestamp("reset_at").notNull(),
});

export const subscribers = pgTable("subscribers", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 254 }).notNull().unique(),
  source: varchar("source", { length: 40 }).notNull().default("website"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Post = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;
export type Subscriber = typeof subscribers.$inferSelect;
