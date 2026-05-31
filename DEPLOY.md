# Deployment Guide — Biblioteca

## Vercel Deployment

### Prerequisites
- GitHub repo with this project pushed
- Supabase project with PostgreSQL database
- Node.js 18+

### Steps

1. **Push to GitHub**
   ```bash
   git add -A && git commit -m "feat: biblioteca complete" && git push
   ```

2. **Import to Vercel**
   - Go to [vercel.com/new](https://vercel.com/new)
   - Import your GitHub repository
   - Framework: Next.js (auto-detected)

3. **Configure Environment Variables**
   - In Vercel dashboard → Settings → Environment Variables
   - Add `DATABASE_URL` with your Supabase connection string:
     ```
     postgresql://postgres.PROJECT_REF:PASSWORD@aws-1-us-east-2.pooler.supabase.com:5432/postgres
     ```

4. **Build Settings**
   - Build Command: `npm run build` (default)
   - Output Directory: `.next` (default)
   - Install Command: `npm install` (default)

5. **Generate Prisma Client**
   Vercel runs `npm install` automatically. Prisma generates on build via:
   - The `postinstall` hook or `prisma generate` in build.
   - If the build fails with Prisma import errors, add a build script:
     ```json
     "build": "prisma generate && next build"
     ```

6. **Deploy**
   - Click "Deploy"
   - Vercel builds and deploys automatically on each push

### Database Notes
- Supabase pooler connections work with Vercel's serverless functions.
- For production, consider using Supabase's transaction mode (port 6543) for connection pooling.
- Seed your database before first deploy:
  ```bash
  npx prisma db seed
  ```

### Troubleshooting
- **Build fails on Prisma**: Add `"postinstall": "prisma generate"` to package.json scripts.
- **Connection timeouts**: Use the pooler URL (port 5432 or 6543), not the direct connection.
- **Cold starts**: First request may be slow. Consider Vercel's "always on" for paid plans.
