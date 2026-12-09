<div align="center">
  <img src="public/brand/rc-man-karnataka-logo.jpg" alt="RC Man Karnataka" width="210" />
  <h1>RC MAN KARNATAKA</h1>
  <p><strong>Small Machines. Big Adventures.</strong></p>
  <p>A racing-inspired storefront for RC cars, collections, and product enquiries.</p>
</div>

<p align="center">
  <img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16.5.1-111111?logo=next.js" />
  <img alt="React 19" src="https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-Auth%20%26%20Postgres-3FCF8E?logo=supabase&logoColor=white" />
  <img alt="Cloudinary" src="https://img.shields.io/badge/Cloudinary-Product%20Media-3448C5?logo=cloudinary&logoColor=white" />
</p>

## About

RC Man Karnataka is a responsive storefront for browsing remote-control cars across monster trucks, off-road, drift, racing, crawler, stunt, construction, and rally categories. Customers can build a shopping bag and send an availability enquiry through WhatsApp.

The owner dashboard at `/admin` manages the live catalogue. Supabase stores product data and protects admin actions; Cloudinary stores product images and videos uploaded from the dashboard.

## Features

- Responsive home page, shop, collection pages, product details, and search
- Product pricing, availability, highlights, technical specs, and related models
- Consistent sold-out states across product cards, quick view, product pages, and cart actions
- Cart and WhatsApp enquiry flow
- Owner-only admin sign-in using Supabase Auth
- Product create, edit, publish, unpublish, and delete controls
- Admin-managed offer banners that link to dedicated pages with selected products
- Category → collection → subcollection management with product assignment
- Fixed-price bundle offers with product selection and discounted cart totals
- Direct image and video file uploads from the admin screen
- Supabase Row Level Security for public reads and admin-only changes
- Local sample catalogue fallback while Supabase is not configured
- Animated pricing, text reveals, and an accessible reduced-motion mode

## Stack

- Next.js 16 App Router and React 19
- TypeScript and Tailwind CSS 4
- Supabase Auth, Postgres, and Row Level Security
- Cloudinary signed uploads for product media
- Framer Motion and GSAP

## Run locally

```bash
npm install
```

Copy `.env.example` to `.env.local` and add the project credentials. `.env.local` is ignored by Git.

PowerShell:

```powershell
Copy-Item .env.example .env.local
```

macOS/Linux:

```bash
cp .env.example .env.local
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The admin sign-in is at [http://localhost:3000/admin](http://localhost:3000/admin).

## Configure Supabase and the admin account

1. In the Supabase SQL Editor, run [`supabase/migrations/202612080001_admin_catalog.sql`](supabase/migrations/202612080001_admin_catalog.sql).
2. Run [`supabase/migrations/202612090001_offers.sql`](supabase/migrations/202612090001_offers.sql) to add offer banner support.
3. Run [`supabase/migrations/202612090002_taxonomy_and_bundle_offers.sql`](supabase/migrations/202612090002_taxonomy_and_bundle_offers.sql) to add hierarchical collections and fixed-price bundles.
4. Run [`supabase/migrations/202612090003_image_adjustments.sql`](supabase/migrations/202612090003_image_adjustments.sql) to add image fit and focus position controls for product, category, and offer imagery.
5. Run [`supabase/seed.sql`](supabase/seed.sql) to load the sample catalogue.
6. In **Authentication → Users**, create and confirm the owner account. Set its email to match `ADMIN_EMAIL` in `.env.local`, and set the initial password in Supabase Auth.
7. Run [`supabase/grant-admin-rcmankarnataka.sql`](supabase/grant-admin-rcmankarnataka.sql) to add that account to the admin allowlist.

The grant SQL is specific to the configured owner email. Review it before using it with a different account. The password is not stored in this repository or in an environment file.

More details are in [`supabase/README.md`](supabase/README.md).

## Environment variables

| Variable | Use | Exposure |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL | Browser-safe |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable API key | Browser-safe; RLS still applies |
| `ADMIN_EMAIL` | Email permitted to request signed media uploads | Server-only |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cloudinary product environment name | Browser-safe |
| `CLOUDINARY_API_KEY` | Cloudinary API key for signed uploads | Sent to Cloudinary during upload |
| `CLOUDINARY_API_SECRET` | Creates short-lived upload signatures | Server-only; never expose with `NEXT_PUBLIC_` |
| `SUPABASE_SECRET_KEY` | Optional server key for future trusted backend operations | Server-only; not used by the current user-scoped admin flow |

Never commit `.env.local`, passwords, or secret keys. Configure production values in the hosting provider’s environment settings.

## Product media uploads

The admin accepts product images and video files. It requests a short-lived signature from `/api/admin/cloudinary-signature`, then uploads the selected file directly to Cloudinary. The API secret stays on the server. The returned media URL and asset ID are saved with the Supabase product record when the listing is saved.

## Database files

- `supabase/migrations/202612080001_admin_catalog.sql` creates catalogue tables, the admin allowlist, and Row Level Security policies.
- `supabase/migrations/202612090001_offers.sql` creates offer banners and access policies for offer pages.
- `supabase/migrations/202612090002_taxonomy_and_bundle_offers.sql` adds category/collection nesting and fixed-price bundle settings.
- `supabase/migrations/202612090003_image_adjustments.sql` adds admin-controlled image fit and focus position for products, categories, and offers.
- `supabase/seed.sql` inserts the current local sample products. Existing slugs are left unchanged when the seed is rerun.
- `scripts/generate-catalog-seed.mjs` regenerates the seed from `src/data/products.ts`.
- `supabase/grant-admin-rcmankarnataka.sql` grants admin access to the configured owner account.

## Checks

```bash
npm run lint
npm run build
```

## Deploy

Deploy with a Next.js-compatible host such as Vercel or Netlify. Configure the environment variables above in the host dashboard, then apply the Supabase migration, seed, and admin grant SQL to the intended Supabase project. Keep the Supabase secret key and Cloudinary API secret server-only.
