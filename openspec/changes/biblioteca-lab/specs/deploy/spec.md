# Deployment Specification

## Purpose

Define Vercel deployment configuration and environment variable templates for the Biblioteca application.

## Requirements

### Requirement: Environment Variables Template

The system MUST provide a `.env.example` file documenting all required environment variables.

#### Scenario: .env.example exists

- GIVEN the project root
- WHEN the user opens `.env.example`
- THEN it MUST contain: `DATABASE_URL` with a PostgreSQL connection string template and comments explaining each variable

#### Scenario: DATABASE_URL format

- GIVEN the `.env.example` file
- WHEN reading the DATABASE_URL line
- THEN it MUST follow the format: `postgresql://user:password@host:port/database?schema=public`

### Requirement: Vercel Deployment Configuration

The system MUST be deployable to Vercel with proper build and environment configuration.

#### Scenario: Vercel project configuration

- GIVEN a `vercel.json` or Vercel dashboard settings
- WHEN the project is deployed
- THEN it MUST use Node.js runtime compatible with Next.js 15 and Prisma 6

#### Scenario: Build succeeds on Vercel

- GIVEN DATABASE_URL is configured in Vercel environment variables
- WHEN Vercel runs the build
- THEN `npm run build` MUST complete without errors

#### Scenario: Prisma generates during build

- GIVEN the build runs on Vercel
- WHEN the build process executes
- THEN `npx prisma generate` MUST run as part of the build (via postinstall or build script)

#### Scenario: Database migrations

- GIVEN the app is deployed to Vercel
- WHEN the database schema changes
- THEN the user MUST run `npx prisma migrate deploy` manually or via a deployment hook (not during Vercel build)

### Requirement: Production Readiness

The system MUST include basic production configuration for a safe deployment.

#### Scenario: No sensitive data in repository

- GIVEN the project is committed to Git
- WHEN checking for secrets
- THEN `.env` MUST be in `.gitignore` and no real credentials MUST be in the repository

#### Scenario: Health check endpoint

- GIVEN the app is running in production
- WHEN a GET request is made to `/api/health`
- THEN it MUST return 200 with `{ status: "ok" }` (optional, recommended)

## Acceptance Criteria

- `.env.example` exists at project root with DATABASE_URL template and comments
- `.env` is listed in `.gitignore`
- `vercel.json` exists with appropriate Next.js configuration (if needed beyond defaults)
- `package.json` build script includes `prisma generate`
- `npm run build` succeeds with a valid DATABASE_URL
- Deployment documentation in README or separate DEPLOY.md
