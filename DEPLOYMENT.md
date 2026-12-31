# Deployment Guide — Zero Cost, Permanent Stack

> **Stack:** Next.js → Vercel · PostgreSQL → Neon · Images → Cloudinary · Code → GitHub

All three services are **free forever** (no credit card for free tier, no expiry).

---

## Overview

```
GitHub repo  ──push──▶  Vercel (auto-deploy)
                              │
                    DATABASE_URL env var
                              │
                         Neon (Postgres)
                              │
                    CLOUDINARY_* env vars
                              │
                       Cloudinary (CDN)
```

---

## Step 1 — Push Code to GitHub

1. Create a new **private** repository on [github.com](https://github.com/new)  
   Name: `shobha-pardeshi-website`

2. In this folder run:
   ```powershell
   git remote add origin https://github.com/YOUR_USERNAME/shobha-pardeshi-website.git
   git push -u origin main
   ```

---

## Step 2 — Neon Database (free PostgreSQL)

1. Go to **[neon.tech](https://neon.tech)** → Sign up (Google/GitHub login works)
2. Click **New Project** → name it `shobha-pardeshi` → region **Mumbai (ap-south-1)**
3. On the project dashboard click **Connection Details**
4. Copy the **Connection string** — looks like:
   ```
   postgresql://neondb_owner:abc123@ep-xxx-xxx.ap-south-1.aws.neon.tech/neondb?sslmode=require
   ```
5. Paste it into your `.env` file as `DATABASE_URL=...`
6. Run these commands to create the tables and seed data:
   ```powershell
   npx prisma db push
   npm run db:seed
   ```
   The seed creates all tables and an admin user with credentials from your `.env`.

> **Connection pooling note:** Neon scales to zero after 5 min idle and resumes in ~300ms. The Prisma client is configured as a singleton so cold starts reuse the connection.

---

## Step 3 — Cloudinary (free image CDN)

1. Go to **[cloudinary.com](https://cloudinary.com)** → Sign up (free, no card)
2. On the dashboard copy:
   - **Cloud name** (e.g. `dxyz12abc`)
   - **API Key** (e.g. `123456789012345`)
   - **API Secret** (from Settings → Access Keys)
3. Paste into `.env`:
   ```
   CLOUDINARY_CLOUD_NAME=dxyz12abc
   CLOUDINARY_API_KEY=123456789012345
   CLOUDINARY_API_SECRET=your_secret_here
   NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=dxyz12abc
   ```
4. In the Cloudinary dashboard go to **Settings → Upload** and add an upload preset if you want unsigned uploads (optional — the admin uses signed uploads via the API route).

**How to upload images for the site:**
- Log into `/admin` on the live site → Works / Gallery / Journey pages
- Use the **Upload** button — files up to 10MB are accepted
- The returned `https://res.cloudinary.com/...` URL is saved directly to Neon

---

## Step 4 — Vercel (free hosting)

1. Go to **[vercel.com](https://vercel.com)** → Sign up with GitHub
2. Click **Add New → Project** → Import your `shobha-pardeshi-website` repo
3. Vercel auto-detects Next.js. Leave the framework preset as **Next.js**.
4. Under **Environment Variables** add every variable from `.env.example`:

   | Variable | Value |
   |---|---|
   | `DATABASE_URL` | Your Neon connection string |
   | `NEXTAUTH_SECRET` | Run `openssl rand -base64 32` to generate |
   | `NEXTAUTH_URL` | `https://your-site.vercel.app` (your Vercel URL) |
   | `CLOUDINARY_CLOUD_NAME` | From Cloudinary dashboard |
   | `CLOUDINARY_API_KEY` | From Cloudinary dashboard |
   | `CLOUDINARY_API_SECRET` | From Cloudinary dashboard |
   | `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Same as `CLOUDINARY_CLOUD_NAME` |
   | `ADMIN_EMAIL` | Your admin login email |
   | `ADMIN_PASSWORD` | A strong password (min 12 chars) |
   | `NEXT_PUBLIC_WHATSAPP_GROUP` | WhatsApp group invite link (optional) |

5. Click **Deploy**. Vercel runs `prisma generate && next build` automatically.
6. After deploy succeeds, **seed the production database once**:
   ```powershell
   # From your local machine with DATABASE_URL pointing to Neon:
   npm run db:seed
   ```

> Every `git push` to `main` triggers an automatic re-deploy on Vercel. No manual steps needed after the first setup.

---

## Step 5 — Custom Domain (optional, free to connect)

1. In Vercel project → **Settings → Domains** → Add your domain
2. At your domain registrar, add a CNAME record pointing to `cname.vercel-dns.com`
3. SSL is automatic (Let's Encrypt)
4. Update `NEXTAUTH_URL` in Vercel env vars to `https://yourdomain.com`

---

## Step 6 — Change Admin Credentials

**Always change the default credentials before going live.**

1. Update `ADMIN_EMAIL` and `ADMIN_PASSWORD` in Vercel environment variables
2. Re-run the seed (or update the user directly in the Neon SQL editor):
   ```sql
   -- In Neon SQL Editor:
   UPDATE "User" SET email = 'your@email.com' WHERE role = 'ADMIN';
   -- The password hash is updated automatically on next seed run.
   ```

---

## Limits at a Glance

| Service | Free Limit | Will You Hit It? |
|---|---|---|
| Vercel Bandwidth | 100 GB/month | No — political ward site |
| Vercel Functions | 100k/month | No |
| Neon Storage | 1 GB | No — text content only |
| Neon Compute | 100 CU-hr/month | No — scales to zero at idle |
| Cloudinary Storage | 25 GB | No — photos only |
| Cloudinary Bandwidth | 25 GB/month | No |

---

## Troubleshooting

**Build fails on Vercel with "PrismaClientInitializationError"**  
→ Make sure `DATABASE_URL` is set in Vercel project env vars and `prisma generate` runs before `next build`. The `vercel.json` `buildCommand` handles this automatically.

**"Can't reach database" on Neon**  
→ Neon free tier scales to zero after 5 min idle. The first request after idle takes ~300ms to wake up. This is normal. Set `connection_limit=5` in the DATABASE_URL if you see connection errors under load.

**Images not loading after upload**  
→ Verify all four `CLOUDINARY_*` variables are set. The upload API route at `/api/admin/upload` returns a `501` JSON error if credentials are missing.

**Admin login fails**  
→ Check that you ran `npm run db:seed` after setting `ADMIN_EMAIL` and `ADMIN_PASSWORD`. The seed upserts the admin user, so re-running it after changing credentials is safe.

**WhatsApp group button not showing**  
→ Set `NEXT_PUBLIC_WHATSAPP_GROUP` to a valid `https://chat.whatsapp.com/...` link in Vercel env vars. Leave it blank to hide the button.
