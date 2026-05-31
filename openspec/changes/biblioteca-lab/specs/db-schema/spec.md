# Database Schema Specification

## Purpose

Define the Prisma schema, client singleton pattern, and seed data for the Biblioteca library management system.

## Requirements

### Requirement: Prisma Schema Models

The system MUST define two models — `Author` and `Book` — with a one-to-many relationship where one author has many books.

#### Scenario: Author model fields

- GIVEN a Prisma schema file
- WHEN the Author model is defined
- THEN it MUST have: `id` (auto-increment Int, primary key), `name` (String, required), `bio` (String, optional), `createdAt` (DateTime, auto), `updatedAt` (DateTime, auto)

#### Scenario: Book model fields

- GIVEN a Prisma schema file
- WHEN the Book model is defined
- THEN it MUST have: `id` (auto-increment Int, primary key), `title` (String, required), `genre` (String, required), `publishedYear` (Int, required), `authorId` (Int, foreign key), `createdAt` (DateTime, auto), `updatedAt` (DateTime, auto)

#### Scenario: Author-Book relationship

- GIVEN both models are defined
- WHEN the relationship is configured
- THEN Author MUST have `books Book[]` and Book MUST have `author Author @relation(fields: [authorId], references: [id])` with `onDelete: Cascade`

### Requirement: Prisma Client Singleton

The system MUST export a singleton PrismaClient instance to prevent connection exhaustion in development (hot reload) and serverless environments.

#### Scenario: Singleton in development

- GIVEN the app runs in development mode with hot reload
- WHEN the Prisma client is imported
- THEN it MUST reuse the existing global instance instead of creating a new one

#### Scenario: Singleton in production

- GIVEN the app runs in production
- WHEN the Prisma client is imported
- THEN it MUST create a single PrismaClient instance without global caching

### Requirement: Seed Data

The system MUST provide a seed script that populates the database with at least 3 authors and 5 books for development and testing.

#### Scenario: Seed execution

- GIVEN the database is migrated
- WHEN `npx prisma db seed` is executed
- THEN the database MUST contain at least 3 authors and 5 books with realistic data

#### Scenario: Idempotent seeding

- GIVEN the seed script is run multiple times
- WHEN each execution completes
- THEN the database MUST NOT contain duplicate seed records (use upsert or truncate strategy)

## Acceptance Criteria

- `prisma/schema.prisma` defines Author and Book models with correct types and relationship
- `lib/prisma.ts` exports a singleton PrismaClient with globalThis caching for dev
- `prisma/seed.ts` inserts ≥3 authors and ≥5 books, runs without errors
- `npx prisma generate` succeeds without warnings
- `npx prisma db seed` populates data idempotently
