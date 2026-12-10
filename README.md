# Sacha Loop — A Little World of Handmade Treasures

A full-stack handmade crochet boutique built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS v4**, **Framer Motion**, **Lucide Icons**, and **Prisma**.

## Local Development Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env` (already pre-configured for local SQLite; see `.env.example` for production values).
3. Push database schema and seed initial products, categories, coupons, and demo accounts:
   ```bash
   npx prisma db push
   npx tsx prisma/seed.ts
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

### Seeded Accounts & Coupons
- **Atelier Admin (`/admin`)**: `admin@sachaloop.in` / `SachaAdmin@2026`
- **Demo Customer (`/account`)**: `ananya@example.com` / `SachaLove@2026`
- **Coupons**: `SACHALOVE10` (10% off above ₹999), `FIRSTLOOP` (₹200 off above ₹1,499)

---

## Connecting to GitHub & Deploying to Vercel

### 1. Push to Your GitHub Repository
```bash
git init
git add .
git commit -m "Initial commit: Sacha Loop handmade crochet e-commerce"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

### 2. Production Database (PostgreSQL)
Vercel serverless functions use an ephemeral read-only filesystem, so switch `prisma/schema.prisma` from `sqlite` to `postgresql` before deploying:
1. Create a free PostgreSQL database on **Neon**, **Supabase**, or **Vercel Postgres**.
2. In `prisma/schema.prisma`, set `provider = "postgresql"`.
3. Set `DATABASE_URL` in Vercel Environment Variables and run `npx prisma db push && npx tsx prisma/seed.ts` against your production database.

### 3. Configure Vercel Environment Variables
Add these variables in **Vercel Project Settings -> Environment Variables**:
- `DATABASE_URL` — PostgreSQL connection string
- `AUTH_SECRET` — strong random 32+ character secret (`openssl rand -base64 32`)
- `NEXT_PUBLIC_APP_URL` — your production URL (e.g. `https://sachaloop.vercel.app`)
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID` — (Optional) Razorpay keys for live INR online payments; Cash on Delivery works out of the box without them.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — (Recommended) Cloudinary credentials for admin product image uploads in production.

### 4. Deploy
Import your GitHub repository in **vercel.com/new** and click **Deploy**.
