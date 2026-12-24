# Spec: Manggazine Vercel Rewrite — V1

## Objective
Rewrite the existing Node.js + static-build CMS (`server.mjs` + `tools/build.mjs`) to **Next.js 14 App Router (TypeScript)** deployable on **Vercel Free Tier**, preserving 100% visual design, all admin features, and content format. Replace local filesystem persistence with **PostgreSQL (Neon)** + **Cloudflare R2 (images)**. Keep the exact same editor format (`parseIsi`/`isiKeTeks`), typographic logo, political/zine theme, and admin UX (real-time preview, toolbar, image upload).

**Success = identical public site + functional admin panel on Vercel, zero design regression.**

---

## Tech Stack
| Layer | Choice | Version |
|---|---|---|
| Framework | Next.js App Router | 14.x (TypeScript, strict) |
| Database | PostgreSQL (Neon serverless) | via `@neondatabase/serverless` + `drizzle-orm` |
| ORM | Drizzle ORM | latest, schema-first |
| Auth | JWT in HttpOnly cookie (custom, no NextAuth) | `jose` for sign/verify |
| Image Storage | Cloudflare R2 (S3-compatible) | `@aws-sdk/client-s3` |
| Styling | Existing `style.css` + `fonts.css` (copied verbatim) | — |
| Fonts | Self-hosted in `public/fonts/` | — |
| Validation | Zod | latest |
| Build Output | Static export for public pages, SSR for admin/API | `output: 'standalone'` |
| Deployment | Vercel (GitHub auto-deploy) | — |
| Node Runtime | Edge-compatible where possible, Node.js for DB/R2 | — |

---

## Commands
```bash
# Development
npm run dev          # next dev (Turbopack)

# Database
npm run db:generate  # drizzle-kit generate
npm run db:push      # drizzle-kit push
npm run db:studio    # drizzle-kit studio
npm run db:seed      # tsx scripts/seed.ts

# Build & Test
npm run build        # next build (standalone)
npm run lint         # next lint
npm run typecheck    # tsc --noEmit
npm run test         # vitest run
npm run test:ui      # vitest --ui

# Preview production build locally
npm run start        # next start
```

---

## Project Structure
```
manggazine-vercel/
├── src/
│   ├── app/
│   │   ├── (public)/                    # Route group: public pages (static)
│   │   │   ├── layout.tsx               # Root layout: header, footer, fonts, CSS
│   │   │   ├── page.tsx                 # Beranda (hero + terbaru + zine + opini + newsletter)
│   │   │   ├── rubrik/
│   │   │   │   ├── page.tsx             # Semua berita
│   │   │   │   └── [kat]/page.tsx       # Rubrik per kategori
│   │   │   ├── artikel/[slug]/page.tsx  # Detail artikel (SSR for JSON-LD freshness)
│   │   │   ├── cari/page.tsx            # Pencarian (client component)
│   │   │   ├── tentang/page.tsx         # Tentang + kirim tulisan + nilai + prinsip
│   │   │   ├── 404.tsx                  # 404 page
│   │   │   ├── globals.css              # Imports style.css + fonts.css
│   │   │   └── components/              # Public-only components
│   │   ├── admin/
│   │   │   ├── layout.tsx               # Admin layout (noindex, nofollow)
│   │   │   ├── page.tsx                 # Login + Panel (client component)
│   │   │   ├── components/              # Admin-only components
│   │   │   └── actions.ts               # Server actions for mutations
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── login/route.ts       # POST → set cookie
│   │   │   │   ├── logout/route.ts      # POST → clear cookie
│   │   │   │   └── session/route.ts     # GET → check session
│   │   │   ├── upload/route.ts          # POST → presigned R2 URL + confirm
│   │   │   ├── preview/route.ts         # POST → renderIsi HTML
│   │   │   └── posts/
│   │   │       ├── route.ts             # GET list, POST create
│   │   │       └── [slug]/route.ts      # PUT update, DELETE
│   │   ├── sitemap.ts                   # Dynamic sitemap.xml
│   │   ├── robots.ts                    # Dynamic robots.txt
│   │   └── favicon.ico                  # Copied from root
│   ├── lib/
│   │   ├── db/
│   │   │   ├── index.ts                 # Neon client + Drizzle instance
│   │   │   ├── schema.ts                # Drizzle schema (posts, settings)
│   │   │   └── queries.ts               # Reusable query functions
│   │   ├── auth.ts                      # JWT sign/verify, cookie helpers, session middleware
│   │   ├── r2.ts                        # R2 client + presigned URL helpers
│   │   ├── format.ts                    # parseIsi, isiKeTeks, renderIsi (ported 1:1)
│   │   ├── slugify.ts                   # slugify (ported 1:1)
│   │   ├── site.ts                      # SITUS, KATEGORI, AGENDA, NILAI (ported from content.mjs)
│   │   ├── utils.ts                     # esc, tglPendek, tglPanjang, chip, brandLockup, etc.
│   │   └── validation.ts                # Zod schemas for article, login, upload
│   ├── components/
│   │   ├── ui/                          # Shared UI primitives (Button, Input, Chip, Card, etc.)
│   │   ├── header.tsx                   # Header with nav, ticker, mobile menu
│   │   ├── footer.tsx                   # Footer with brand, links, agenda
│   │   ├── article-card.tsx             # Card component (used everywhere)
│   │   ├── hero-main.tsx                # Beranda hero utama
│   │   ├── hero-side.tsx                # Beranda hero side (pilihan redaksi)
│   │   ├── ticker.tsx                   # Kabar Kilat ticker
│   │   ├── seal.tsx                     # Seal SVG component
│   │   ├── burst.tsx                    # Burst SVG component
│   │   ├── newsletter-form.tsx          # Newsletter signup
│   │   ├── search-form.tsx              # Search form (header + mobile)
│   │   └── share-buttons.tsx            # WhatsApp, X, FB, Copy
│   ├── hooks/
│   │   ├── useSearch.ts                 # Client search hook (uses search-index.js data)
│   │   └── useToast.ts                  # Toast notifications
│   └── styles/
│       ├── globals.css                  # Imports style.css + fonts.css
│       └── admin.css                    # Admin-specific styles (extracted from style.css)
├── public/
│   ├── fonts/                           # All .woff2 files copied from assets/fonts/
│   ├── assets/
│   │   ├── img/                         # og-*.jpg, ilustrasi-zine.svg
│   │   └── uploads/                     # Empty (R2 used instead)
│   ├── favicon.svg
│   └── robots.txt                       # Fallback (generated by robots.ts)
├── scripts/
│   └── seed.ts                          # Seed database from content.mjs ARTIKEL
├── drizzle.config.ts
├── next.config.mjs
├── tsconfig.json
├── package.json
├── .env.example
├── .gitignore
├── vercel.json                          # Vercel config (if needed)
└── README.md
```

---

## Code Style

### TypeScript: Strict, Functional, Explicit
```typescript
// lib/format.ts — exact port of format.mjs
export const esc = (s: string): string =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

export function parseIsi(teks: string): IsiBlock[] {
  // ... 1:1 logic from format.mjs
}

export function isiKeTeks(isi: IsiBlock[]): string {
  // ... 1:1 logic
}

export function renderIsi(isi: IsiBlock[], { dropcap = true } = {}): string {
  // ... 1:1 logic, returns HTML string
}
```

### React Components: Server-first, Client only when needed
```tsx
// components/article-card.tsx — Server Component
interface ArticleCardProps {
  artikel: PostWithRelations;
  hidden?: boolean;
  no?: string;
}

export function ArticleCard({ artikel, hidden, no }: ArticleCardProps) {
  const k = KAT[artikel.kategori];
  return (
    <article className={`card${hidden ? " hidden" : ""}`} data-kat={k.id}>
      {artikel.gambar ? (
        <a className="card-media" href={urlArtikel(artikel.slug)} aria-hidden="true">
          <img src={`/${artikel.gambar}`} alt="" width="1200" height="800" loading="lazy" decoding="async" />
        </a>
      ) : (
        <a className="card-media card-cover" href={urlArtikel(artikel.slug)} aria-hidden="true">
          <span className="cover-top mono">{k.label} / MANGG(A) ZINE</span>
          <span className="cover-word display">{esc(artikel.coverWord || k.label)}</span>
          <span className="cover-mark" aria-hidden="true">★</span>
        </a>
      )}
      <div className="card-body">
        <div className="card-meta">
          <Chip katId={k.id} />
          <time className="mono" dateTime={artikel.tanggal}>{tglPendek(artikel.tanggal)}</time>
        </div>
        <h3 className="card-title display">
          <a href={urlArtikel(artikel.slug)}>{esc(artikel.judul)}</a>
        </h3>
        <p className="card-sum">{esc(artikel.ringkasan)}</p>
        <p className="card-foot mono">
          {no && <span className="card-no" aria-hidden="true">{no}</span>}
          {esc(artikel.penulis)} <span aria-hidden="true">·</span> {artikel.baca} menit baca
        </p>
      </div>
    </article>
  );
}
```

### Admin Client Component: State in React, mutations via Server Actions
```tsx
// app/admin/components/AdminPanel.tsx — "use client"
"use client";

export function AdminPanel() {
  const [posts, setPosts] = useState<PostListItem[]>([]);
  const [editing, setEditing] = useState<PostFormData | null>(null);
  const [previewHtml, setPreviewHtml] = useState<string>("");
  // ... debounced preview via /api/preview
  // ... form submit via server action
}
```

### Naming Conventions
- Files: `kebab-case.tsx` for components, `camelCase.ts` for libs
- Components: `PascalCase`
- Functions/variables: `camelCase`
- Types/Interfaces: `PascalCase`
- Constants: `UPPER_SNAKE_CASE`
- CSS classes: existing `kebab-case` preserved exactly

---

## Testing Strategy
| Level | Tool | Scope | Target |
|---|---|---|---|
| Unit | Vitest | `lib/format.ts`, `lib/slugify.ts`, `lib/utils.ts`, `lib/validation.ts` | 100% coverage on pure functions |
| Integration | Vitest + Testcontainers (PostgreSQL) | `lib/db/queries.ts`, API routes | Happy paths + edge cases |
| E2E | Playwright | Admin login, create/edit/delete article, image upload, preview, public pages render | Critical user flows |
| Visual | Playwright + pixelmatch | Public pages vs. current HTML output | Zero visual regression |

**Test commands:**
```bash
npm run test        # unit + integration
npm run test:e2e    # playwright
npm run test:visual # visual regression (manual approve)
```

---

## Boundaries

### Always Do
- Run `npm run typecheck` and `npm run lint` before every commit
- Write unit tests for every new pure function in `lib/`
- Use Zod validation on all API inputs and Server Actions
- Preserve existing CSS classes and HTML structure exactly
- Escape all user content via `esc()` before rendering
- Use `async/await` with proper error boundaries

### Ask First
- Database schema changes (migrations)
- Adding new npm dependencies (especially heavy ones)
- Changing Vercel config (`vercel.json`, `next.config.mjs`)
- Modifying `output: 'standalone'` or build strategy

### Never Do
- Commit secrets (`.env`, `.env.local`, R2 credentials, Neon connection string)
- Edit `node_modules/` or generated files (`.d.ts`, `.next/`, `drizzle/`)
- Remove failing tests without fixing the underlying issue
- Use `dangerouslySetInnerHTML` with unescaped content
- Store sessions in memory (use JWT in HttpOnly cookie + DB lookup)

---

## Success Criteria
1. **Visual Parity**: Every public page (`/`, `/rubrik/*`, `/artikel/*`, `/cari`, `/tentang`, `/404`) renders **pixel-identical** to current `build.mjs` output (verified by Playwright visual diff).
2. **Admin Panel**: Login, list, create, edit, delete, image upload (→ R2), real-time preview (300ms debounce), toolbar (Subjudul/Kutipan/Daftar/Daftar nomor) all work.
3. **Content Format**: `parseIsi`/`isiKeTeks`/`renderIsi` produce identical output to current `format.mjs` (unit tests pass).
4. **SEO/Structured Data**: All pages have correct JSON-LD (WebSite, NewsArticle, AboutPage), sitemap.xml, robots.txt, OG tags.
5. **Performance**: LCP < 2.5s, CLS < 0.1, no layout shift on font load (fonts preloaded).
6. **Security**: CSP headers, HttpOnly/SameSite=Strict cookies, Origin check on mutations, rate limit on login, R2 presigned URLs expire in 5 min.
7. **Deploy**: `git push origin main` → Vercel builds & deploys successfully; preview deployments work for PRs.
8. **Data Migration**: Seed script populates Neon with 15 articles from `content.mjs` + categories/agenda/nilai.

---

## Out of Scope (Deferred to V2)
| Item | Reason |
|---|---|
| Newsletter actual email sending | Requires Resend/SendGrid; current form is mailto: fallback |
| Multi-user admin roles | Single admin password sufficient for collective |
| Rich text editor (TipTap/ProseMirror) | Current markdown-like format is intentional & lightweight |
| Comments / Webmentions | Not in current scope |
| Search indexing (Algolia/Meilisearch) | Client-side search-index.js sufficient for ~100 articles |
| Image optimization (next/image) | R2 direct upload + manual optimization keeps control |
| Incremental Static Regeneration (ISR) | Full rebuild on mutation is fast enough (<30s) |
| Webhooks for external publishing | Manual workflow is current practice |

---

## Open Questions
1. **Neon project**: Create new Neon project or use existing? (Need connection string)
2. **Cloudflare R2**: Bucket name, Account ID, Access Key ID, Secret Access Key ready?
3. **Vercel project**: New project or existing? (Need to connect GitHub repo)
4. **Domain**: `SITUS.base` value for production (e.g., `https://manggazine.id`)?
5. **Admin password**: Generate strong password for `ADMIN_PASSWORD` env var?
6. **Seed data**: Keep 15 example articles as-is, or replace with real content before launch?

---

## Capability Map (Single Module)
This rewrite is one cohesive capability: **Full CMS Migration**. No sub-modules needed — all components (public site, admin, API, DB, storage, auth) are tightly coupled and must ship together.

| Module | Responsibility | Depends On |
|---|---|---|
| `cms-core` | Next.js app, DB schema, auth, R2, public pages, admin panel, API | — |

Build order: `cms-core` (single pass, vertical slices per page).