# Shobha Sunil Pardeshi — Corporator Website

Bilingual (English / मराठी) website for Shobha Sunil Pardeshi, BJP Corporator of Ward 13, Talegaon Dabhade. Built with **Next.js 15** (App Router), TypeScript, Tailwind CSS v3, Framer Motion, next-intl, PostgreSQL + Prisma, NextAuth v5 and Cloudinary.

> **Designed & Developed by Civitas Atlas Technologies, Pune.**

---

## Quick Start (local dev)

```powershell
npm install
npm run dev
```

Open http://localhost:3000. The site works with **no database** — it renders fallback content until you connect Neon.

Marathi pages live at `/mr/...`, English at `/...`. The header toggle switches locales.

---

## Stack

| Layer | Service | Free Plan |
|---|---|---|
| Hosting | [Vercel](https://vercel.com) | 100 GB bandwidth/month, permanent |
| Database | [Neon PostgreSQL](https://neon.tech) | 1 GB, 100 CU-hr/month, permanent |
| Images | [Cloudinary](https://cloudinary.com) | 25 GB storage + CDN, permanent |

---

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Dev server with Turbopack |
| `npm run build` | Production build (works without `DATABASE_URL`) |
| `npm run lint` | ESLint |
| `npx prisma generate` | Regenerate Prisma client after schema changes |
| `npm run db:push` | Push schema to database (dev / initial setup) |
| `npm run db:seed` | Seed all content + admin user |
| `npm run db:migrate` | Apply migrations in production |

---

## Environment Variables

Copy `.env.example` → `.env` and fill in the values. See [DEPLOYMENT.md](./DEPLOYMENT.md) for step-by-step instructions on obtaining each value.

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon PostgreSQL connection string |
| `NEXTAUTH_SECRET` | 32-byte random string for session signing |
| `NEXTAUTH_URL` | Base URL (`http://localhost:3000` for dev) |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Same as `CLOUDINARY_CLOUD_NAME` |
| `ADMIN_EMAIL` | Admin login email (seeded) |
| `ADMIN_PASSWORD` | Admin login password (seeded) |
| `NEXT_PUBLIC_WHATSAPP_GROUP` | WhatsApp group invite link (optional) |

---

## Deployment

See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for the complete 6-step guide covering:

1. Push to GitHub
2. Create Neon database → push schema → seed
3. Set up Cloudinary
4. Deploy to Vercel with all env vars
5. Connect custom domain
6. Change admin credentials

---

## Admin Panel

`/admin` — content management for the entire site. Requires sign-in.

- **Site Settings** — every text string in English and Marathi
- **Works** — key ward works shown on the home page
- **Journey** — timeline milestones
- **Gallery** — photos and videos (URL or upload up to 10MB via Cloudinary)
- **Press Releases** — announcements shown on home + press page
- **Testimonials** — resident quotes
- **Submissions** — contact form messages (read/unread/delete)

Admin accounts live in the database (bcrypt-hashed passwords) and are seeded with
`node --env-file=.env scripts/seed-admins.mjs`. Never commit admin passwords: set them
via `ADMIN_PASSWORD_<USERNAME>` env vars or copy the generated values from the script's
console output.
