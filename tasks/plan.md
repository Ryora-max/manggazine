# Implementation Plan: Manggazine Vercel Rewrite

Source spec: `SPEC-vercel-rewrite.md`

## Overview
Convert existing Node.js/static-build CMS (`server.mjs` + `tools/build.mjs`) to Next.js 14 App Router deployable on Vercel Free Tier. Persistent storage moves from local filesystem (`data/posts.json`, `assets/uploads/`) to PostgreSQL (Neon) + Cloudflare R2 (images). Public pages, admin panel, editor format, typographic logo, and CSS theme preserved identically.

## Architecture Decisions
- **Next.js 14 App Router** — SSR for public pages (fresh JSON-LD + sitemap), static for assets, client components for admin + search.
- **Neon PostgreSQL** — serverless Postgres, free tier, `@neondatabase/serverless` driver + Drizzle ORM.
- **Cloudflare R2** — S3-compatible object storage, 10 GB free, presigned URLs for uploads, CDN URLs for serving images.
- **Custom JWT auth** — `jose` sign/verify, HttpOnly SameSite=Strict cookie, rate limit by IP in DB.
- **format.ts port** — 1:1 port of `format.mjs` (`parseIsi`, `isiKeTeks`, `renderIsi`, `esc`).
- **CSS preserved** — `style.css` → `src/styles/globals.css`, fonts copied to `public/fonts/`.
- **No ISR** — full rebuild on mutation via `revalidatePath`/`revalidateTag` or build-on-deploy; sufficient for collective publishing frequency.

## Task List

### Phase 1: Foundation
- [ ] Task 1: Scaffold Next.js project + install deps (package.json, tsconfig, next.config, drizzle config)
- [ ] Task 2: Port `lib/format.ts` (esc, parseIsi, isiKeTeks, renderIsi) + unit tests
- [ ] Task 3: Port `lib/slugify.ts` + unit tests
- [ ] Task 4: Port `lib/site.ts` (SITUS, KATEGORI, AGENDA, NILAI) from content.mjs
- [ ] Task 5: Create DB schema (`posts`, `categories`, `settings`) + Drizzle config
- [ ] Task 6: Create DB queries (`lib/db/queries.ts`) + Neon client (`lib/db/index.ts`)

### Checkpoint: Foundation
- [ ] `npm run typecheck` passes
- [ ] `npm run test` passes (format + slugify)
- [ ] Neon schema pushes successfully

### Phase 2: Auth + API
- [ ] Task 7: Create `lib/auth.ts` (JWT sign/verify, cookie helpers, session middleware, rate limit)
- [ ] Task 8: API `POST /api/login` + `POST /api/logout` + `GET /api/session`
- [ ] Task 9: API `POST /api/preview` (renderIsi HTML)
- [ ] Task 10: API `POST /api/upload` (presigned R2 URL + confirm)
- [ ] Task 11: API `GET/POST /api/posts` + `PUT/DELETE /api/posts/[slug]`
- [ ] Task 12: R2 client + presigned URL helpers (`lib/r2.ts`)

### Checkpoint: Auth + API
- [ ] API routes return correct status codes (200, 201, 400, 401, 404, 409)
- [ ] Auth blocks unauthenticated mutations with 401
- [ ] Upload validates magic bytes + max 5MB

### Phase 3: Public Site (SSR + Static)
- [ ] Task 13: Create `src/app/layout.tsx` (root layout: header, footer, fonts, CSS, CSP headers)
- [ ] Task 14: Create `src/components/ui/*` primitives (Button, Input, Chip, Card, Textarea, Select)
- [ ] Task 15: Create `src/components/header.tsx` + `src/components/footer.tsx` (identical HTML)
- [ ] Task 16: Create public pages: `/`, `/rubrik/index`, `/rubrik/[kat]`, `/artikel/[slug]`, `/cari`, `/tentang`, `/404`
- [ ] Task 17: Create `src/app/sitemap.ts` + `src/app/robots.ts` (dynamic)
- [ ] Task 18: Copy `assets/css/style.css` → `src/styles/globals.css`, fonts to `public/fonts/`
- [ ] Task 19: Port `assets/js/app.js` client logic (search, newsletter form, share buttons)

### Checkpoint: Public Site
- [ ] All public pages render without errors
- [ ] HTML matches current design (verified manually)
- [ ] Search index loads and filters client-side
- [ ] Sitemap.xml + robots.txt generate correctly

### Phase 4: Admin Panel (Client + Server Actions)
- [ ] Task 20: Create `app/admin/layout.tsx` (noindex, nofollow)
- [ ] Task 21: Create admin login page + session check
- [ ] Task 22: Create admin panel UI (list, form, preview, toolbar, upload, delete confirm)
- [ ] Task 23: Wire admin form to API (POST/PUT/DELETE posts, GET posts list)
- [ ] Task 24: Real-time preview (300ms debounce → `/api/preview`)

### Checkpoint: Admin Panel
- [ ] Login/logout/session persists via cookie
- [ ] Create → edit → delete article end-to-end
- [ ] Image upload → R2 → preview → published page
- [ ] Real-time preview updates on type

### Phase 5: Deploy + Verify
- [ ] Task 25: Create `.env.example` + deployment guide
- [ ] Task 26: Create `scripts/seed.ts` (seed Neon from content.mjs ARTIKEL)
- [ ] Task 27: Build (`npm run build`) + fix all errors
- [ ] Task 28: Deploy to Vercel (connect GitHub, set env vars)
- [ ] Task 29: Final visual parity check vs original build output

### Checkpoint: Complete
- [ ] `npm run build` succeeds
- [ ] All acceptance criteria from spec met
- [ ] Site live on Vercel with custom domain pointing to it

## Risks and Mitigations
| Risk | Impact | Mitigation |
|---|---|---|
| Neon cold start on first request | Med | Use `@neondatabase/serverless` with connection pooling |
| R2 presigned URL expiration | Low | URLs expire in 5 min; client renews before upload |
| HTML/CSS visual regression | High | Compare every page output against original `build.mjs` output byte-for-byte where possible |
| JWT secret rotation invalidates sessions | Low | Acceptable; users re-login (12h TTL anyway) |
| No server-side `data/posts.json` | Med | Seed script available; DB is source of truth |

## Open Questions (defaults assumed)
1. Neon project → User creates manually; connection string in `.env.local`
2. Cloudflare R2 → User creates manually; credentials in `.env.local`
3. Vercel project → Connect GitHub repo via dashboard
4. Domain → `https://manggazine.id` placeholder in `lib/site.ts` (update before launch)
5. Admin password → Strong default in `.env.example`, override via env
6. Seed data → Keep 15 example articles from `content.mjs`
