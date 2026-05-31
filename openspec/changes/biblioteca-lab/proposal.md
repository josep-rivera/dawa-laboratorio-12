# Proposal: Biblioteca Lab

## Intent

Scaffold a greenfield Next.js 15 library management app ("Biblioteca") for a university lab assignment. Deliver basic CRUD API routes, advanced search/stats endpoints, interactive UI pages, and Vercel deployment — matching the lab rubric exactly.

## Scope

### In Scope
- Project scaffold: Next.js 15 + React 19 + TypeScript + Tailwind CSS + App Router + Turbopack
- Prisma 6 schema with Author (1-N) Book models, PostgreSQL on Supabase
- Basic API: Authors CRUD (`GET/POST`, `GET/PUT/DELETE [id]`), Books CRUD (`GET/POST` with genre filter, `GET/PUT/DELETE [id]`), Author's books relation endpoint
- Advanced API: Author stats (aggregations), Book search with pagination + sort + filter
- UI: Dashboard with author CRUD + stats, Book search page with real-time filtering, Author detail page
- Prisma client singleton pattern, `.env.example` template
- Vercel deployment

### Out of Scope
- Authentication / authorization
- File uploads (book covers)
- Server Actions (lab requires API routes)
- Drizzle or other ORM alternatives
- Automated testing (no test runner in rubric)

## Capabilities

### New Capabilities
- `db-schema`: Prisma schema, client singleton, seed script
- `api-crud`: Basic CRUD routes for Authors and Books
- `api-advanced`: Stats aggregation, search with pagination/sort/filter
- `ui-pages`: Dashboard, book search, author detail pages
- `deploy`: Vercel deployment config and `.env.example`

### Modified Capabilities
- None (greenfield project)

## Approach

1. **Scaffold** — `create-next-app`, install Prisma + deps, write schema
2. **Database** — User provides Supabase `DATABASE_URL`, run `prisma migrate dev`, generate client
3. **Basic API** — CRUD routes following standard Next.js App Router patterns
4. **Advanced API** — Stats endpoint (COUNT/AVG aggregations), search endpoint (ILIKE + pagination + sorting)
5. **UI** — Client components for interactive pages, server components for data fetching
6. **Deploy** — Vercel CLI or Git integration, configure `DATABASE_URL` in Vercel env

## Affected Areas

| Area | Impact | Description |
|------|--------|-------------|
| `prisma/schema.prisma` | New | Author + Book models |
| `lib/prisma.ts` | New | Prisma client singleton |
| `app/api/authors/` | New | CRUD + books relation + stats |
| `app/api/books/` | New | CRUD + search |
| `app/page.tsx` | New | Dashboard with author management |
| `app/books/page.tsx` | New | Book search with filters |
| `app/authors/[id]/page.tsx` | New | Author detail + stats |
| `.env.example` | New | DATABASE_URL template |

## Risks

| Risk | Likelihood | Mitigation |
|------|------------|------------|
| Supabase setup requires manual user action | High | Provide `.env.example` + step-by-step instructions; block until `DATABASE_URL` exists |
| Prisma migrations need live DB | Medium | Schema file ready to apply once DB is available |
| Turbopack + Prisma dev issues | Low | Use Node.js runtime explicitly; `next.config.js` workaround if needed |
| Search performance on large datasets | Low | Client-side debounce (300ms); server-side indexed queries |
| Vercel Prisma connection pooling | Low | Use `?pgbouncer=true` in connection string or Prisma Accelerate |

## Rollback Plan

- Delete `openspec/changes/biblioteca-lab/` to discard all artifacts
- `rm -rf` project files (greenfield — nothing to break)
- Drop Supabase project if created

## Dependencies

- Supabase account + PostgreSQL project (manual, blocking)
- `DATABASE_URL` environment variable
- Node.js 18+ for Next.js 15

## Success Criteria

- [ ] `npx prisma migrate dev` runs without errors
- [ ] All API routes return correct responses (CRUD + search + stats)
- [ ] Dashboard renders author list with stats
- [ ] Book search page supports genre filter, text search, pagination
- [ ] `npm run build` succeeds
- [ ] Deployed to Vercel and accessible via public URL
