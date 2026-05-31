# Design: Biblioteca Lab

## Technical Approach

Greenfield Next.js 15 App Router app with Prisma 6 ORM against Supabase PostgreSQL. API route handlers provide RESTful CRUD + advanced search/stats. UI uses server components for initial data and client components for interactive forms/search. Follows lab spec exactly — no Server Actions, no Drizzle.

## Architecture Decisions

### Decision: Route Handler Organization

| Option | Tradeoff | Decision |
|--------|----------|----------|
| Colocated `route.ts` per path segment (App Router convention) | Standard Next.js pattern; one file per route with named exports (`GET`, `POST`, etc.) | **Chosen** — matches spec endpoints 1:1 |
| Single catch-all route with internal dispatch | Less files, harder to navigate | Rejected |
| tRPC or RPC layer | Type-safe but deviates from lab spec requiring REST API routes | Rejected |

**Rationale**: App Router `route.ts` files map directly to the spec's endpoint list. Each folder = one resource path.

### Decision: Prisma Client Singleton

| Option | Tradeoff | Decision |
|--------|----------|----------|
| `globalThis` caching (dev) + single instance (prod) | Prevents connection pool exhaustion from hot reload; Next.js recommended pattern | **Chosen** |
| Simple `new PrismaClient()` per import | Easiest; causes "too many clients" in dev | Rejected |
| Prisma Accelerate (edge) | Overkill for this lab; adds latency | Rejected |

**Rationale**: The `globalThis` pattern is the officially recommended approach for Next.js development. Files `lib/prisma.ts` export a singleton.

### Decision: Search Endpoint WHERE Clause

| Option | Tradeoff | Decision |
|--------|----------|----------|
| Dynamic `where` object built from query params | Flexible; Prisma handles sanitization; no raw SQL | **Chosen** |
| Raw SQL with string interpolation | Maximum flexibility; SQL injection risk | Rejected |
| Static query + post-filter in JS | Simple but N+1; no pagination on filtered results | Rejected |

**Rationale**: Build `where` incrementally: always apply `contains` for `q`, add `equals` for `genre`, use `orderBy` for sort. Prisma parameterizes all inputs.

### Decision: Stats Endpoint Aggregation

| Option | Tradeoff | Decision |
|--------|----------|----------|
| Two queries: `aggregate` (count + avg) + `groupBy` (genre distribution) | Clean separation; 2 DB round trips | **Chosen** |
| Single `groupBy` with `_count` and `_avg` | 1 query; complex result shape | Rejected (harder to shape response) |
| Fetch all books and compute in JS | Simple; doesn't scale | Rejected |

**Rationale**: `prisma.author.findUnique` → verify existence, then `book.aggregate` (`_count`, `_avg`) + `book.groupBy` for genres. Two focused queries > one complex one.

### Decision: Server vs Client Components

| Page | Strategy | Rationale |
|------|----------|-----------|
| Dashboard `/` | Server Component (initial data) + Client Component (CRUD forms) | Fetch authors on server; forms need `useState`/`fetch` |
| Book Search `/books` | Client Component (query params drive fetch) | Real-time debounce search requires client-side state |
| Author Detail `/authors/[id]` | Server Component (initial data) | Static data fetch; no interactivity needed |

### Decision: Error Handling Pattern

All API routes return consistent JSON: `{ error: string }` with appropriate status codes. Helper function `apiError(message, status)` reduces boilerplate.

```typescript
// lib/api-utils.ts
export function apiError(message: string, status: number): Response {
  return Response.json({ error: message }, { status });
}
```

## Data Flow

```
Browser ──fetch──→ app/api/{resource}/route.ts ──→ lib/prisma.ts ──→ Supabase PostgreSQL
   │                        │
   │                   lib/api-utils.ts (error helpers)
   │
   ├── Server Component → route handler or direct prisma → DB
   └── Client Component → fetch("/api/...") → route handler → DB
```

## File Changes

| File | Action | Description |
|------|--------|-------------|
| `prisma/schema.prisma` | Create | Author + Book models with 1-N relation, cascade delete |
| `prisma/seed.ts` | Create | Seed 3 authors + 5+ books, idempotent via upsert |
| `lib/prisma.ts` | Create | PrismaClient singleton with globalThis caching |
| `lib/api-utils.ts` | Create | `apiError()` helper for consistent JSON error responses |
| `app/api/authors/route.ts` | Create | GET (list), POST (create) |
| `app/api/authors/[id]/route.ts` | Create | GET, PUT, DELETE by ID |
| `app/api/authors/[id]/books/route.ts` | Create | GET books by author |
| `app/api/authors/[id]/stats/route.ts` | Create | GET author statistics (aggregations) |
| `app/api/books/route.ts` | Create | GET (list with genre filter), POST (create) |
| `app/api/books/search/route.ts` | Create | GET search with q, genre, limit, offset, sortBy, sortOrder |
| `app/api/books/[id]/route.ts` | Create | GET, PUT, DELETE by ID |
| `app/api/health/route.ts` | Create | GET health check |
| `app/page.tsx` | Create | Dashboard — server component fetches authors |
| `app/components/AuthorForm.tsx` | Create | Client component for author CRUD (add/edit/delete) |
| `app/books/page.tsx` | Create | Book search — client component with debounce |
| `app/authors/[id]/page.tsx` | Create | Author detail — server component with stats |
| `.env.example` | Create | DATABASE_URL template with comments |
| `package.json` | Modify | Add `postinstall: "prisma generate"`, seed script |

## Interfaces / Contracts

### Prisma Schema (key excerpt)

```prisma
model Author {
  id        Int      @id @default(autoincrement())
  name      String
  bio       String?
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  books     Book[]
}

model Book {
  id            Int      @id @default(autoincrement())
  title         String
  genre         String
  publishedYear Int
  authorId      Int
  author        Author   @relation(fields: [authorId], references: [id], onDelete: Cascade)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
}
```

### Search Response Envelope

```typescript
interface SearchResponse {
  data: Book[];
  total: number;
}
```

### Stats Response Shape

```typescript
interface AuthorStats {
  bookCount: number;
  avgPublishedYear: number | null;
  genres: Record<string, number>;
}
```

## Testing Strategy

| Layer | What to Test | Approach |
|-------|-------------|----------|
| Unit | `apiError` helper | No test runner (lab has none); manual verification |
| Integration | API route responses | curl / Postman against running dev server |
| E2E | Dashboard CRUD, search, pagination | Manual browser testing |

No automated tests — the project has no test runner and the lab rubric doesn't require one.

## Migration / Rollout

1. User creates Supabase project and provides `DATABASE_URL`
2. `npx prisma migrate dev --name init` applies schema
3. `npx prisma db seed` populates seed data
4. `npm run dev` starts local development
5. `vercel deploy` or git push for production

No feature flags or phased rollout — greenfield project.

## Open Questions

- [ ] None — all decisions resolved by spec and lab requirements