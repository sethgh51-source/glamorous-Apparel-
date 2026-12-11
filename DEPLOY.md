# Deploy: GitHub + Vercel

## GitHub
1. Create an empty repo (no README) at github.com/new, e.g. `glamorous-apparel`.
2. In this folder:
   git remote add origin https://github.com/YOUR_USER/glamorous-apparel.git
   git push -u origin main

## Vercel
1. vercel.com → Add New → Project → import the repo (Framework: Next.js, auto-detected).
2. Before deploying, add Environment Variables (Production + Preview), values from `.env.example`:
   - NEXT_PUBLIC_SUPABASE_URL
   - NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
   - SUPABASE_SERVICE_ROLE_KEY  (server-only)
   - NEXT_PUBLIC_BUSINESS_ID    (00000000-0000-0000-0000-000000000001)
   - WISHLIST_GUEST_SECRET      (random, 32+ chars)
   - NEXT_PUBLIC_SITE_URL       (your Vercel/production URL, no trailing slash)
   - PAYSTACK_SECRET_KEY / PAYSTACK_WEBHOOK_SECRET (optional)
3. Deploy.
4. Supabase → Authentication → URL Configuration: set Site URL to your Vercel URL and add
   `https://YOUR_DOMAIN/api/auth/callback` to Redirect URLs.
5. If using Paystack, set the webhook to `https://YOUR_DOMAIN/api/paystack/webhook`.

## Homepage banner update (7 December 2026)

This update adds a large photographic homepage hero and an admin-controlled banner image. Before deploying this update to an existing Supabase project, run `supabase/migrations/202612070001_homepage_banner.sql` in the Supabase SQL Editor. The initial homepage photograph is included at `public/images/homepage-banner.jpg`. After deployment, an administrator can replace it from Admin → Website appearance → Homepage banner, then select **Save changes**. Future banner replacements upload to the existing `store-media` bucket and do not require a redeployment.
