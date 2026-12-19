# Shah Clinic & Medical Store

Next.js 16 (App Router) app — clinic website + admin dashboard (demo/localStorage data) with Cloudinary images and MongoDB Atlas connection.

## Features

- Public website: Home, About, Contact (appointment / medicine request form)
- Medical store section with product list (prices in **PKR — Rs.**)
- Admin dashboard: medicines, categories, customers, suppliers, patients, sales, purchases, patient charges, invoices & payments
- Cloudinary CDN images (fallback to Unsplash if Cloudinary env is missing)
- MongoDB Atlas connection helper (`/api/db-test`)

## Local setup

```bash
npm install
```

`.env.example` ko copy karke `.env.local` banayein aur apni values bharein:

```bash
copy .env.example .env.local
```

Phir dev server chalayein:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB Atlas connection string (database: `shahclinic`) |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Yes (prod) | Cloudinary cloud name for `res.cloudinary.com` image URLs |
| `CLOUDINARY_CLOUD_NAME` | Yes (upload) | Cloudinary cloud name for upload script |
| `CLOUDINARY_API_KEY` | Yes (upload) | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Yes (upload) | Cloudinary API secret |
| `DASHBOARD_ADMIN_EMAIL` | Prod | Dashboard login email (default in code) |
| `DASHBOARD_ADMIN_PASSWORD` | Prod | Dashboard login password (default in code) |
| `DASHBOARD_AUTH_SECRET` | Prod | HMAC secret for auth cookie |

**Never commit `.env.local`** — it is gitignored.

## Cloudinary images

Images are uploaded once via:

```bash
npm run upload:cloudinary
```

Public IDs live under `shah-clinic/` (hero, clinic, store, about, contact, 3 doctors). URLs are built in `app/components/site.js` via `cdnImage()`.

## Scripts

```bash
npm run dev              # development server
npm run lint             # eslint
npm run build            # production build
npm run start            # start production build
npm run upload:cloudinary # upload essential images to Cloudinary
```

## Deploy on Vercel

1. Push the repo to GitHub (`.env.local` never goes up).
2. Import the repo at [vercel.com/new](https://vercel.com/new).
3. In **Project → Settings → Environment Variables**, add all variables from `.env.example` (for Production + Preview).
   - Use a **strong** `DASHBOARD_ADMIN_PASSWORD` and a long random `DASHBOARD_AUTH_SECRET`.
4. MongoDB Atlas → **Network Access** must allow `0.0.0.0/0` (or Vercel IPs) so the deployed app can connect.
5. Deploy. `vercel.json` sets the framework, install/build commands, and region `iad1`.

> `upload:cloudinary` is a one-time local script — no need to run it on Vercel.
