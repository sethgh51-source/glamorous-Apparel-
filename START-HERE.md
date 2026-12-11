# Glamorous and Classy Apparel — Start Here

This folder contains the current website source project.

## What is included in this version

- The homepage uses the supplied fashion portrait (`public/images/homepage-banner.jpg`) as its initial background image. The headline and store branding remain layered over it.
- The homepage banner can be replaced from **Admin → Website appearance**. Upload a new image and save the settings; no code edit or redeployment is needed.
- Category photo management is included in **Admin → Categories**. Each category can have a photo added, changed, or removed. Uploaded photos are saved in Supabase Storage and displayed on the homepage category tiles.
- The current category migration preloads starter photos for **Men** and **Bags & Accessories**. Women, Kids and Shoes can be given photos from the admin dashboard.
- The rest of the store features and pages are retained.

## Database setup and migrations

1. In Supabase, open **SQL Editor**.
2. Run `supabase/migrations/202611260001_initial_schema.sql` once on a fresh project.
3. Then run each remaining migration in chronological order, one at a time:
   - `supabase/migrations/202612070001_homepage_banner.sql`
   - `supabase/migrations/202612080001_rename_store.sql`
   - `supabase/migrations/202612080002_admin_mfa_rls.sql`
   - `supabase/migrations/202612100001_category_images.sql`
4. The initial migration creates the public `store-media` bucket and its admin-only upload policies. The banner and category upload controls use this bucket.
5. If the initial schema has already been run on this Supabase project, do not run it again unnecessarily. Run any later migration files that have not yet been applied.

## First setup

1. Unzip this folder on a computer with Node.js **20.9 or newer** installed.
2. Open a terminal inside the `glamorous-apparel` folder and run `npm install`.
3. Create or select the correct Supabase project.
4. Copy `.env.example` to `.env.local` and enter the Supabase project URL, publishable key, server-only service role/secret key, and a new random `WISHLIST_GUEST_SECRET` of at least 32 characters. Do not send keys in chat or commit `.env.local`.
5. Run `npm run dev` and open `http://localhost:3000`.
6. Create the store owner's account, then grant that account admin membership using the SQL example in `README.md`.
7. Open `/admin/login`. In **Website appearance**, upload the store logo and homepage banner, set the real Accra delivery fee and WhatsApp number, then save.
8. In **Categories**, add, replace or remove category photos.
9. In **Products**, add the actual catalogue, prices, sizes, colours, stock and photos.

## Important project decisions

- Both registered and guest wishlists are included. Registered lists sync with the account; guest lists stay in the same browser until the signed cookie is removed or expires. Signing in offers a duplicate-safe merge.
- Public product hearts show aggregate wishlist counts only. Customer identities are private.
- Checkout is Accra-only and remains disabled until the owner enters a real delivery fee.
- Paystack is optional. Leave its settings blank until the store has its own Paystack account and keys.
- Logo, homepage banner, category photos, products and store settings are managed through the admin dashboard. Updating these uploaded images does not require a code edit or redeployment.

Read `README.md` for the complete Supabase, admin, security and deployment instructions.

## Verification note

This package has been inspected for the requested homepage-banner and category-image features. The supplied portrait is already included as `public/images/homepage-banner.jpg`. The category upload control, API route, database migration, and homepage display are present in this source.

A full Next.js production build, typecheck, lint, Supabase migration run and live upload test have not been completed in this environment. Test those before treating this package as production-verified.
