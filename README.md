# Shobha Sunil Pardeshi — Corporator Website

Bilingual (English / मराठी) website for Shobha Sunil Pardeshi, BJP Corporator of
Ward 13, Talegaon Dabhade. Built with Next.js 15 (App Router), TypeScript,
Tailwind CSS v3, Framer Motion, next-intl, PostgreSQL + Prisma, NextAuth v5 and
Cloudinary uploads. Deployable on Vercel.

> **Designed & Developed by Civitas Atlas Technologies, Pune.**

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000. English pages are served at `/`, `/gallery`,
`/journey`, `/contact`, `/admin`; Marathi lives under the `/mr` prefix and the
header toggle (English / मराठी) switches locales.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build (works with no `DATABASE_URL`, using fallback content) |
| `npm run lint` | ESLint |
| `npx prisma generate` | Generate the Prisma client |
| `npx prisma migrate dev` | Create/apply a development migration |
| `npm run db:push` | Push `prisma/schema.prisma` to the database |
| `npm run db:migrate` | Apply committed migrations in production (`prisma migrate deploy`) |
| `npm run db:seed` | Seed settings, works, journey, gallery and admin user |

The seed and database scripts need a live `DATABASE_URL`; without one,
`npm run db:seed` fails fast with a clear "DATABASE_URL not configured"
message. They are not part of the build gate: the site renders
seed-equivalent fallback content whenever `DATABASE_URL` is absent, so
builds and previews never require a live database.

## Environment variables

Copy `.env.example` to `.env` and fill in the values:

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string (Prisma) |
| `NEXTAUTH_SECRET` / `NEXTAUTH_URL` | NextAuth admin session signing and base URL |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary uploads (10MB limit) |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Public cloud name for media URLs |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Credentials seeded for the admin login (`admin@example.com` / `ChangeMe#2025` placeholders — always change them) |

## Database setup

```bash
npx prisma generate
npx prisma migrate dev
npm run db:seed
```

## Neon Database Setup

1. Create a free project at https://neon.tech
2. Copy the connection string (postgresql://...)
3. Paste into `.env` as `DATABASE_URL=postgresql://...?sslmode=require`
4. Run `npx prisma db push` to create tables
5. Run `npm run db:seed` to populate with placeholder content
6. Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` before seeding

## Deployment (Vercel)

1. Push the repository to your Git host and import it in Vercel.
2. Set every environment variable from the table above in the Vercel project
   settings (use the production PostgreSQL and Cloudinary credentials, and
   replace the placeholder admin credentials before seeding).
3. Deploy — `vercel.json` pins the framework (`nextjs`) and the Mumbai region
   (`bom1`).
4. Run `npx prisma migrate deploy` and `npm run db:seed` against the production
   database once, with production admin credentials in the environment.

## Admin

`/admin` hosts the content management panel. Unauthenticated visits are
redirected to `/admin/login` by the middleware, and the admin layout enforces
the session again before rendering any CRUD page. The panel manages site
settings (every text in English and Marathi), works, testimonials, journey
milestones, gallery items and contact submissions (read/unread toggle and
delete). All editable content is available in both English and Marathi.

Sign in with the seeded `ADMIN_EMAIL` / `ADMIN_PASSWORD` credentials. The
seed defaults are placeholders (`admin@example.com` / `ChangeMe#2025`) —
always replace them before deploying.

### Uploads

Media uploads go through `POST /api/admin/upload`, which requires an admin
session, rejects any file over 10MB (HTTP 413) and returns
`501 {"error":"Cloudinary credentials not configured"}` when the
`CLOUDINARY_*` variables are absent, so the admin panel keeps working without
uploads. Every gallery/work/journey form also accepts a pasted URL.

