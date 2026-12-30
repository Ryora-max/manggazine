# Task List: Manggazine Vercel Rewrite

Source spec: `SPEC-vercel-rewrite.md`

---

## Phase 1: Foundation

- [x] **Task 1**: Scaffold Next.js project + install deps
  - **Acceptance**: `package.json` with all deps, `tsconfig.json`, `next.config.mjs`, `drizzle.config.ts`, `.gitignore`, `.env.example` created; `npm install` succeeds
  - **Verify**: `npm run typecheck` passes (no code yet, just config)
  - **Deps**: None
  - **Files**: `package.json`, `tsconfig.json`, `next.config.mjs`, `drizzle.config.ts`, `.gitignore`, `.env.example`
  - **Scope**: Medium

- [x] **Task 2**: Port `lib/format.ts` (esc, parseIsi, isiKeTeks, renderIsi) + unit tests
  - **Acceptance**: All 20 assertions from `test-format.mjs` pass in Vitest
  - **Verify**: `npm run test` passes
  - **Deps**: Task 1
  - **Files**: `src/lib/format.ts`, `tests/lib/format.test.ts`
  - **Scope**: Small

- [x] **Task 3**: Port `lib/slugify.ts` + unit tests
  - **Acceptance**: Handles Indonesian text, edge cases (empty, special chars, duplicates)
  - **Verify**: `npm run test` passes
  - **Deps**: Task 1
  - **Files**: `src/lib/slugify.ts`, `tests/lib/slugify.test.ts`
  - **Scope**: XS

- [x] **Task 4**: Port `lib/site.ts` (SITUS, KATEGORI, AGENDA, NILAI) from content.mjs
  - **Acceptance**: Exports identical constants; `SITUS.base = "https://manggazine.id"` placeholder
  - **Verify**: Import works in other libs
  - **Deps**: Task 1
  - **Files**: `src/lib/site.ts`
  - **Scope**: XS

- [x] **Task 5**: Create DB schema (`posts`, `categories`, `settings`, `sessions`) + Drizzle config
  - **Acceptance**: `drizzle-kit generate` produces migration; `drizzle-kit push` applies to Neon
  - **Verify**: `npm run db:generate` + `npm run db:push` succeed
  - **Deps**: Task 1
  - **Files**: `src/lib/db/schema.ts`, `drizzle.config.ts`
  - **Scope**: Medium

- [x] **Task 6**: Create DB queries (`lib/db/queries.ts`) + Neon client (`lib/db/index.ts`)
  - **Acceptance**: CRUD for posts, categories, settings; session rate limit queries
  - **Verify**: Import works; types inferred correctly
  - **Deps**: Task 5
  - **Files**: `src/lib/db/index.ts`, `src/lib/db/queries.ts`
  - **Scope**: Medium

---

### Checkpoint: Foundation
- [ ] `npm run typecheck` passes
- [ ] `npm run test` passes (format + slugify)
- [ ] Neon schema pushes successfully

---

## Phase 2: Auth + API

- [x] **Task 7**: Create `lib/auth.ts` (JWT sign/verify, cookie helpers, session middleware, rate limit)
  - **Acceptance**: `createSession`, `verifySession`, `destroySession`, `rateLimitLogin` functions exported
  - **Verify**: Unit tests for JWT round-trip + cookie parsing
  - **Deps**: Task 6
  - **Files**: `src/lib/auth.ts`, `tests/lib/auth.test.ts`
  - **Scope**: Small

- [x] **Task 8**: API `POST /api/login` + `POST /api/logout` + `GET /api/session`
  - **Acceptance**: Login returns cookie + `{ok:true}`; logout clears cookie; session returns `{ok:true, masuk:boolean}`
  - **Verify**: Manual curl + automated test
  - **Deps**: Task 7, Task 6
  - **Files**: `src/app/api/auth/login/route.ts`, `src/app/api/auth/logout/route.ts`, `src/app/api/auth/session/route.ts`
  - **Scope**: Medium

- [x] **Task 9**: API `POST /api/preview` (renderIsi HTML)
  - **Acceptance**: Accepts `{isiTeks: string}`, returns `{ok:true, html: string}` with escaped content
  - **Verify**: Test with markdown-like input → valid HTML
  - **Deps**: Task 2, Task 7
  - **Files**: `src/app/api/preview/route.ts`
  - **Scope**: Small

- [x] **Task 10**: API `POST /api/upload` (presigned R2 URL + confirm)
  - **Acceptance**: Returns `{ok:true, uploadUrl, fileKey, publicUrl}`; confirm endpoint verifies object exists
  - **Verify**: Integration test with R2 (mock or real)
  - **Deps**: Task 12, Task 7
  - **Files**: `src/app/api/upload/route.ts`, `src/app/api/upload/confirm/route.ts`
  - **Scope**: Medium

- [x] **Task 11**: API `GET/POST /api/posts` + `PUT/DELETE /api/posts/[slug]`
  - **Acceptance**: GET returns list; POST creates; PUT updates; DELETE removes; all require auth; validation via Zod
  - **Verify**: End-to-end test: create → read → update → delete
  - **Deps**: Task 6, Task 7
  - **Files**: `src/app/api/posts/route.ts`, `src/app/api/posts/[slug]/route.ts`
  - **Scope**: Medium

- [x] **Task 12**: R2 client + presigned URL helpers (`lib/r2.ts`)
  - **Acceptance**: `getUploadUrl(key, contentType)` returns signed URL; `getPublicUrl(key)` returns CDN URL
  - **Verify**: Unit test with mocked S3 client
  - **Deps**: Task 1
  - **Files**: `src/lib/r2.ts`, `tests/lib/r2.test.ts`
  - **Scope**: Small

---

### Checkpoint: Auth + API
- [ ] API routes return correct status codes (200, 201, 400, 401, 404, 409)
- [ ] Auth blocks unauthenticated mutations with 401
- [ ] Upload validates magic bytes + max 5MB

---

## Phase 3: Public Site (SSR + Static)

- [x] **Task 13**: Create `src/app/layout.tsx` (root layout: header, footer, fonts, CSS, CSP headers)
  - **Acceptance**: Renders header/footer; preloads fonts; injects CSP; correct meta tags
  - **Verify**: View source matches original structure
  - **Deps**: Task 15, Task 18
  - **Files**: `src/app/layout.tsx`, `src/app/globals.css`
  - **Scope**: Medium

- [x] **Task 14**: Create `src/components/ui/*` primitives (Button, Input, Chip, Card, Textarea, Select)
  - **Acceptance**: Reusable components matching HTML from `style.css`; accessible (aria labels, focus states)
  - **Verify**: Used in admin + public forms
  - **Deps**: Task 13
  - **Files**: `src/components/ui/button.tsx`, `input.tsx`, `chip.tsx`, `card.tsx`, `textarea.tsx`, `select.tsx`, `index.ts`
  - **Scope**: Medium

- [x] **Task 15**: Create `src/components/header.tsx` + `src/components/footer.tsx` (identical HTML)
  - **Acceptance**: Brand lockup, nav, ticker, mobile menu (popover), search form, Instagram link, agenda, seal, burst SVG
  - **Verify**: Visual match with current `index.html`
  - **Deps**: Task 4, Task 14
  - **Files**: `src/components/header.tsx`, `src/components/footer.tsx`, `src/components/ticker.tsx`, `src/components/seal.tsx`, `src/components/burst.tsx`
  - **Scope**: Large (break into subtasks if needed)

- [x] **Task 16**: Create public pages: `/`, `/rubrik/index`, `/rubrik/[kat]`, `/artikel/[slug]`, `/cari`, `/tentang`, `/404`
  - **Acceptance**: Each page renders correct content from DB; JSON-LD matches spec; OG tags present; filter/sort works
  - **Verify**: Build output HTML vs original `build.mjs` output
  - **Deps**: Task 13, Task 15, Task 6
  - **Files**: `src/app/(public)/page.tsx`, `src/app/(public)/rubrik/page.tsx`, `src/app/(public)/rubrik/[kat]/page.tsx`, `src/app/(public)/artikel/[slug]/page.tsx`, `src/app/(public)/cari/page.tsx`, `src/app/(public)/tentang/page.tsx`, `src/app/(public)/404.tsx`
  - **Scope**: Large (break into subtasks)

- [x] **Task 17**: Create `src/app/sitemap.ts` + `src/app/robots.ts` (dynamic)
  - **Acceptance**: Sitemap includes all posts + static pages; robots allows all, disallows /admin
  - **Verify**: `/sitemap.xml` and `/robots.txt` accessible
  - **Deps**: Task 6
  - **Files**: `src/app/sitemap.ts`, `src/app/robots.ts`
  - **Scope**: Small

- [x] **Task 18**: Copy `assets/css/style.css` → `src/styles/globals.css`, fonts to `public/fonts/`
  - **Acceptance**: All CSS classes work; fonts load; grain overlay opacity correct (0.06)
  - **Verify**: No missing font warnings; visual parity
  - **Deps**: Task 1
  - **Files**: `src/styles/globals.css`, `public/fonts/*` (16 woff2 files)
  - **Scope**: Medium

- [x] **Task 19**: Port `assets/js/app.js` client logic (search, newsletter form, share buttons)
  - **Acceptance**: Search loads `search-index.js` data, filters in real-time; newsletter mailto fallback; share buttons copy/wa/x/fb
  - **Verify**: Manual test on deployed pages
  - **Deps**: Task 16
  - **Files**: `src/app/(public)/components/search-client.tsx`, `newsletter-client.tsx`, `share-buttons.tsx`
  - **Scope**: Small

---

### Checkpoint: Public Site
- [ ] All public pages render without errors
- [ ] HTML matches current design (verified manually)
- [ ] Search index loads and filters client-side
- [ ] Sitemap.xml + robots.txt generate correctly

---

## Phase 4: Admin Panel (Client + Server Actions)

- [x] **Task 20**: Create `app/admin/layout.tsx` (noindex, nofollow)
  - **Acceptance**: Admin layout renders; meta robots noindex,nofollow; CSP strict
  - **Verify**: View source
  - **Deps**: Task 13
  - **Files**: `src/app/admin/layout.tsx`
  - **Scope**: Small

- [x] **Task 21**: Create admin login page + session check
  - **Acceptance**: Login form submits to `/api/auth/login`; on success redirects to panel; session check on load
  - **Verify**: Login with correct password → panel; wrong password → error; logout → login
  - **Deps**: Task 8, Task 20
  - **Files**: `src/app/admin/page.tsx`, `src/app/admin/components/LoginForm.tsx`
  - **Scope**: Small

- [x] **Task 22**: Create admin panel UI (list, form, preview, toolbar, upload, delete confirm)
  - **Acceptance**: Form with all fields; toolbar inserts (Subjudul, Kutipan, Daftar, Daftar nomor); preview pane; image upload with R2; delete confirmation; list with edit/delete actions
  - **Verify**: All fields functional; preview updates on type
  - **Deps**: Task 14, Task 21
  - **Files**: `src/app/admin/components/AdminPanel.tsx`, `AdminForm.tsx`, `AdminPreview.tsx`, `AdminList.tsx`, `AdminToolbar.tsx`
  - **Scope**: Large

- [x] **Task 23**: Wire admin form to API (POST/PUT/DELETE posts, GET posts list)
  - **Acceptance**: Form submit → API → success toast → list refresh; edit populates form; delete removes from list & DB
  - **Verify**: End-to-end create → edit → delete
  - **Deps**: Task 11, Task 22
  - **Files**: `src/app/admin/actions.ts` (server actions) or direct fetch in client
  - **Scope**: Medium

- [x] **Task 24**: Real-time preview (300ms debounce → `/api/preview`)
  - **Acceptance**: Typing in editor → preview updates within 300ms; shows rendered HTML (subjudul, kutipan, daftar)
  - **Verify**: Type markdown → see formatted preview
  - **Deps**: Task 9, Task 22
  - **Files**: `src/app/admin/components/AdminPreview.tsx` (debounce logic)
  - **Scope**: Small

---

### Checkpoint: Admin Panel
- [ ] Login/logout/session persists via cookie
- [ ] Create → edit → delete article end-to-end
- [ ] Image upload → R2 → preview → published page
- [ ] Real-time preview updates on type

---

## Phase 5: Deploy + Verify

- [x] **Task 25**: Create `.env.example` + deployment guide
  - **Acceptance**: All required env vars documented with examples
  - **Verify**: Fresh checkout can be configured from `.env.example`
  - **Deps**: Task 1
  - **Files**: `.env.example`, `DEPLOY.md`
  - **Scope**: Small

- [x] **Task 26**: Create `scripts/seed.ts` (seed Neon from content.mjs ARTIKEL)
  - **Acceptance**: `npm run db:seed` populates 15 articles + categories + agenda + nilai
  - **Verify**: DB has 15 posts; public site renders them
  - **Deps**: Task 5, Task 4
  - **Files**: `scripts/seed.ts`
  - **Scope**: Small

- [x] **Task 27**: Build (`npm run build`) + fix all errors
  - **Acceptance**: `npm run build` exits 0; no TypeScript/ESLint errors
  - **Verify**: Build output in `.next/`
  - **Deps**: All previous tasks
  - **Files**: Various fixes
  - **Scope**: Medium

- [x] **Task 28**: Deploy to Vercel (connect GitHub, set env vars)
  - **Acceptance**: Vercel builds and deploys; preview URL works; custom domain added
  - **Verify**: `https://manggazine.id` (or Vercel subdomain) loads correctly
  - **Deps**: Task 27
  - **Files**: None (Vercel dashboard)
  - **Scope**: Small

- [x] **Task 29**: Final visual parity check vs original build output
  - **Acceptance**: Every page (/, /rubrik/*, /artikel/*, /cari, /tentang, /404) matches pixel-for-pixel
  - **Verify**: Side-by-side comparison; Playwright visual diff if possible
  - **Deps**: Task 28
  - **Files**: None
  - **Scope**: Small

---

### Checkpoint: Complete
- [ ] `npm run build` succeeds
- [ ] All acceptance criteria from spec met
- [ ] Site live on Vercel with custom domain pointing to it
