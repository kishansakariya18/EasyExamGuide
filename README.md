# Easy Exam Guide

Exam alerts, math and reasoning tricks, and (soon) courses for competitive exams.
Built with Next.js, Prisma 7 on Postgres, Better Auth and Tailwind CSS.

## Run it on your computer

1. Install Node.js 22 or newer.
2. Create a free Postgres database, for example at neon.com.
3. Copy `.env.example` to `.env` and fill it in.
4. Run:

```bash
npm install
npx prisma migrate deploy
npx prisma db seed   # sample tricks and alerts, for development only
npm run dev
```

Open http://localhost:3000.

On Vercel, `vercel-build` runs `prisma migrate deploy` before each production build, so new migrations reach the live database by themselves. Preview builds never touch the database schema.

## Make yourself admin

1. Create a Google OAuth client with the redirect address `http://localhost:3000/api/auth/callback/google`, and add its id and secret to `.env`.
2. Sign in once at `/login`.
3. Run this on the database, then open `/admin`:

```sql
update "user" set role = 'admin' where email = 'your-email';
```

## Good to know

- Keep `prisma` and `@prisma/client` on version 7 until Better Auth supports version 8.
- Keep `katex` on the version that `rehype-katex` uses, or fractions print wrongly.
- Public `[slug]` pages need `export const ensureStatic = "navigation"`, so wrong addresses return a real 404.
- Every admin page and server action must call `requireAdmin()`.
- Ads stay off until `NEXT_PUBLIC_ADSENSE_CLIENT` is set.
