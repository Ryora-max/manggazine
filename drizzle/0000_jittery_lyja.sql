CREATE TABLE IF NOT EXISTS "login_attempts" (
	"ip" varchar(64) PRIMARY KEY NOT NULL,
	"n" integer DEFAULT 0 NOT NULL,
	"reset_at" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "posts" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" varchar(80) NOT NULL,
	"judul" text NOT NULL,
	"ringkasan" text NOT NULL,
	"kategori" varchar(32) NOT NULL,
	"penulis" text DEFAULT 'Redaksi Manggazine' NOT NULL,
	"peran" text DEFAULT 'Redaksi Manggazine' NOT NULL,
	"tanggal" varchar(10) NOT NULL,
	"baca" integer DEFAULT 3 NOT NULL,
	"gambar" text,
	"gambar_alt" text DEFAULT '' NOT NULL,
	"cover_word" text DEFAULT '' NOT NULL,
	"unggulan" varchar(20),
	"tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"isi" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "posts_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "posts_tanggal_idx" ON "posts" ("tanggal");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "posts_kategori_idx" ON "posts" ("kategori");--> statement-breakpoint
CREATE INDEX IF NOT EXISTS "posts_unggulan_idx" ON "posts" ("unggulan");