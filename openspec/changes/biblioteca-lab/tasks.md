# Tasks: Biblioteca Lab

## Review Workload Forecast

| Field | Value |
|-------|-------|
| Estimated changed lines | 1500-2000 |
| 400-line budget risk | High |
| Chained PRs recommended | Yes |
| Suggested split | PR 1 (Foundation) → PR 2 (CRUD API) → PR 3 (Advanced API + UI) |
| Delivery strategy | ask-on-risk |
| Chain strategy | pending |

Decision needed before apply: Yes
Chained PRs recommended: Yes
Chain strategy: pending
400-line budget risk: High

### Suggested Work Units

| Unit | Goal | Likely PR | Notes |
|------|------|-----------|-------|
| 1 | Foundation: scaffold + Prisma + schema + seed | PR 1 | Base = main; includes package.json, prisma setup, lib utilities |
| 2 | CRUD API: authors + books endpoints | PR 2 | Base = PR 1; all basic CRUD routes |
| 3 | Advanced API + UI: search, stats, pages | PR 3 | Base = PR 2; final integration |

## Phase 1: Scaffold Next.js Project

- [ ] 1.1 Create `package.json` with Next.js 15, React 19, Prisma 6, Tailwind CSS dependencies
- [ ] 1.2 Add `postinstall: "prisma generate"` and `db:seed` scripts to `package.json`
- [ ] 1.3 Create `next.config.ts` with App Router enabled
- [ ] 1.4 Create `tailwind.config.ts` with basic configuration
- [ ] 1.5 Create `tsconfig.json` with path aliases
- [ ] 1.6 Create `.env.example` with `DATABASE_URL` template and comments
- [ ] 1.7 Create `.gitignore` with `.env` excluded

## Phase 2: Configure Prisma with Supabase

- [ ] 2.1 Create `prisma/schema.prisma` with Author + Book models and 1-N relation
- [ ] 2.2 Create `lib/prisma.ts` with globalThis singleton pattern
- [ ] 2.3 Create `lib/api-utils.ts` with `apiError()` helper
- [ ] 2.4 Create `prisma/seed.ts` with 3 authors + 5+ books, idempotent via upsert
- [ ] 2.5 Update `package.json` with `prisma` config for seed command

## Phase 3: Create Database Schema and Seed

- [ ] 3.1 Run `npx prisma validate` to verify schema
- [ ] 3.2 Run `npx prisma generate` to generate client
- [ ] 3.3 Verify seed script runs without errors

## Phase 4: Implement Basic CRUD API Routes

- [ ] 4.1 Create `app/api/authors/route.ts` with GET (list) and POST (create)
- [ ] 4.2 Create `app/api/authors/[id]/route.ts` with GET, PUT, DELETE by ID
- [ ] 4.3 Create `app/api/authors/[id]/books/route.ts` with GET books by author
- [ ] 4.4 Create `app/api/books/route.ts` with GET (list + genre filter) and POST (create)
- [ ] 4.5 Create `app/api/books/[id]/route.ts` with GET, PUT, DELETE by ID
- [ ] 4.6 Test all CRUD endpoints with curl or Postman

## Phase 5: Implement Advanced API Routes

- [ ] 5.1 Create `app/api/books/search/route.ts` with q, genre, limit, offset, sortBy, sortOrder params
- [ ] 5.2 Create `app/api/authors/[id]/stats/route.ts` with bookCount, avgPublishedYear, genres aggregation
- [ ] 5.3 Test search pagination, sorting, and genre filtering
- [ ] 5.4 Test stats endpoint with various author scenarios

## Phase 6: Implement UI Pages

- [ ] 6.1 Create `app/layout.tsx` with basic HTML shell and Tailwind imports
- [ ] 6.2 Create `app/page.tsx` (Dashboard) as Server Component fetching authors
- [ ] 6.3 Create `app/components/AuthorForm.tsx` as Client Component for CRUD forms
- [ ] 6.4 Create `app/books/page.tsx` as Client Component with debounced search
- [ ] 6.5 Create `app/authors/[id]/page.tsx` as Server Component with stats
- [ ] 6.6 Test all pages in browser for loading, error, and empty states

## Phase 7: Deploy to Vercel

- [ ] 7.1 Create `vercel.json` with Next.js configuration (if needed beyond defaults)
- [ ] 7.2 Verify `npm run build` succeeds locally with DATABASE_URL set
- [ ] 7.3 Create `DEPLOY.md` with Supabase + Vercel setup instructions
- [ ] 7.4 Ensure `postinstall` runs `prisma generate` during Vercel build
