# Glamorous and Classy Apparel — Storefront & Admin

A mobile-first clothing storefront and private store dashboard built as Project 001 on a reusable, tenant-aware foundation.

## Included in this build

- Responsive homepage, shop, category filters, product search and product detail pages.
- Ghana cedi pricing (GHS).
- Product sizes, colours, multiple images, sale prices, stock quantity and featured-product flag.
- Cart stored in the customer's browser.
- Accra-only checkout with database-verified prices and stock reservation.
- Cash on delivery and optional Paystack hosted checkout. Paystack is disabled until server keys are configured.
- Customer accounts with order history.
- Both guest and registered wishlists.
  - Guest list is tied to a signed, HttpOnly browser cookie and persists in that browser until the cookie is removed or expires.
  - Registered wishlist is tied to the authenticated customer and syncs across devices.
  - After signing in, the customer is offered the option to merge the guest list into the account. Duplicate products are skipped.
  - The public shop receives aggregate counts only; customer identities and wishlist rows are not exposed.
- Private admin dashboard for products, categories, orders and website appearance.
- Product and logo image uploads to Supabase Storage.
- Editable homepage banner image upload from **Admin → Website appearance**; the headline and brand text stay over the photograph.
- Editable category photo uploads from **Admin → Categories**; photos can be added, changed or removed and appear on the homepage category tiles.
- Logo changes are made in **Admin → Website appearance** and do not require code edits or redeployment.
- Tenant IDs are included in business data tables to support future client-specific deployments.
- Row Level Security policies and server-side authorization checks.

## Stack

- Next.js App Router + TypeScript
- Supabase Auth, Postgres, Storage and Realtime Broadcast
- Paystack hosted checkout (optional)
- Vercel hosting (recommended deployment target)

## Requirements

- Node.js 20.9 or newer
- npm
- A Supabase project
- A Vercel account for deployment
- Paystack account and API keys only when online payments are ready

## Setup

### 1. Install packages

From this project folder:

```bash
npm install
```

### 2. Create a Supabase project

Create a project in Supabase. Keep the project URL and API keys private. Open **Project Settings → API** and copy:

- Project URL
- Publishable key
- Secret/service-role key for server-side use only

Never put the secret/service-role key in a `NEXT_PUBLIC_` variable, browser code, screenshots or a public repository.

### 3. Create the database

In Supabase, open **SQL Editor → New query** and run the complete file:

`supabase/migrations/202611260001_initial_schema.sql`

Run it once on a fresh project. It creates the Glamorous and Classy Apparel tenant, default categories, settings row, tables, indexes, database functions, RLS policies and the public-read `store-media` bucket with admin-only write policies.

The tenant UUID for this deployment is:

`00000000-0000-0000-0000-000000000001`

### 4. Create the environment file

Copy `.env.example` to `.env.local` and fill in the values:

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
SUPABASE_SERVICE_ROLE_KEY=YOUR_SERVER_SECRET_OR_SERVICE_ROLE_KEY
NEXT_PUBLIC_BUSINESS_ID=00000000-0000-0000-0000-000000000001
WISHLIST_GUEST_SECRET=PASTE_A_LONG_RANDOM_SECRET_HERE
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Optional Paystack hosted checkout. Leave blank until online payments are configured.
PAYSTACK_SECRET_KEY=
PAYSTACK_WEBHOOK_SECRET=
```

Generate a strong guest-cookie secret with:

```bash
openssl rand -hex 32
```

Keep `.env.local` private. Do not commit it to GitHub.

### 5. Create the first administrator

1. Start the site and open `/account`.
2. Create the store owner's account using the owner's email address.
3. Confirm the email if Supabase email confirmation is enabled.
4. In Supabase, open **Authentication → Users** and copy that user's UUID.
5. In SQL Editor, grant admin membership by replacing `AUTH_USER_UUID` with the copied UUID:

```sql
insert into public.admin_memberships (tenant_id, user_id)
values (
  '00000000-0000-0000-0000-000000000001',
  'AUTH_USER_UUID'
)
on conflict do nothing;
```

Then open `/admin/login` and sign in with that account. Only users with a matching `admin_memberships` row can access the dashboard or admin APIs.

### 6. Configure Realtime wishlist updates

In the Supabase project, ensure Realtime is enabled and public Broadcast channels are allowed for the project. The storefront listens on the `wishlist-updates` Broadcast channel. If Broadcast is disabled or blocked by project settings, wishlist actions still work, but visible counts may not update live in another open browser session.

### 7. Run locally

```bash
npm run dev
```

Open `http://localhost:3000`.

Useful checks:

```bash
npm run typecheck
npm run lint
npm run build
```

### 8. Configure the store before taking orders

Sign in at `/admin/login` and configure:

1. **Website appearance** — upload the real logo, confirm the business name and tagline, enter the WhatsApp number and set the actual Accra delivery fee. The delivery fee is intentionally blank in the database until the owner enters it. Checkout will remain disabled until it is configured. Enter `0` only if delivery is genuinely free.
2. **Categories** — add, show or hide the sections needed by the shop.
3. **Products** — add real items, prices, stock counts, sizes, colours and product images. Products are hidden from customers until “Show on storefront” is selected.
4. **Orders** — view orders and update their status. Cancelling an unpaid Pay on Delivery order releases the reserved stock back into inventory. Paid or pending-payment orders cannot be cancelled from the dashboard; refund handling is a manual store process and is not automated in this first release. The dashboard can mark a Pay on Delivery order as paid after the store receives the money.

No real product catalogue, logo, WhatsApp number, delivery fee or approved slogan was supplied with the initial brief. The initial categories are seeded, and the current tagline is the proposed copy **“Own Your Look. Own Your Moment.”**. The owner can change the tagline and logo in the dashboard.

### 9. Configure Paystack (optional)

Online payments are optional and remain unavailable until the server-side Paystack secret key is configured. This build uses Paystack's hosted checkout, so it does not need a browser-side public key. Add the secret key to your server environment and redeploy.

Set the Paystack webhook URL to:

`https://YOUR_DOMAIN/api/paystack/webhook`

Use the webhook signing secret supplied by Paystack. The server initializes and verifies transactions; the secret is never sent to the browser. The database only marks an order paid after a successful server-side verification of status, currency and amount.

### 10. Deploy to Vercel

1. Push this project to a private GitHub repository.
2. Import the repository into Vercel.
3. Add all variables from `.env.local` in Vercel **Project Settings → Environment Variables**. Do not upload the `.env.local` file itself.
4. Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS website URL.
5. Deploy.
6. In Supabase **Authentication → URL Configuration**, set the Site URL to your production domain and add both `http://localhost:3000/api/auth/callback` and `https://YOUR_DOMAIN/api/auth/callback` to the allowed redirect URLs.
7. Set the Paystack webhook URL only after online payment keys are configured.

## Wishlist data model

`wishlist_entries` stores exactly one of `customer_id` or `guest_id` for each saved product. Partial unique indexes prevent the same identity from saving the same product more than once. Guest identities are UUIDs signed by the server and stored in an HttpOnly cookie. The browser cannot choose or edit a valid signed guest identity directly.

`get_public_wishlist_counts()` returns product IDs and aggregate counts only. The storefront never queries public customer identities or reads the raw wishlist table. Wishlist mutations go through server routes using a server-only Supabase service credential and database functions.

Counts mean unique registered accounts plus unique signed guest-browser identities. They do not prove that each identity is a different human being; a visitor can create another guest identity by clearing browser data or switching browsers/devices. This is disclosed in the project handover and should be considered when reading popularity numbers.

## Reusable foundation notes

The database carries a `tenant_id` on store-specific records and the app reads the deployment tenant from `NEXT_PUBLIC_BUSINESS_ID`. For a future client deployment, create a new `businesses` row, new tenant settings/categories, a new tenant UUID and a separate admin membership. Give that deployment only its own tenant UUID. Do not reuse Glamorous and Classy Apparel's tenant ID, customer data or administrator memberships.

## Not yet included / needs owner input

- Real logo and product catalogue.
- Approved tagline and WhatsApp contact number.
- Actual delivery price and delivery-area rules inside Accra.
- Paystack live/test keys and webhook setup.
- Automated email/SMS order notifications.
- Product reviews, coupon-code engine and guest order lookup. These can be added in a later build stage.
- Formal database policy tests and a full end-to-end test with a connected Supabase/Paystack project. The code has been prepared, but cannot be fully integration-tested until the real project credentials and admin account are connected.

## Security reminders

- Keep `SUPABASE_SERVICE_ROLE_KEY`, `PAYSTACK_SECRET_KEY` and `PAYSTACK_WEBHOOK_SECRET` on the server only.
- The database migration enables RLS on all exposed public tables.
- Public wishlist counts are aggregate-only. Raw wishlist rows have no anon/authenticated table access.
- Admin APIs check the authenticated user's tenant membership before using the server-side database client.
- Checkout ignores browser-submitted prices and looks up prices/stock directly from Postgres.

## Build verification status

This handover contains the complete source project and database migration, but it is **not yet a live or deployed website**. In this build session, the npm dependency download timed out, so `npm run typecheck`, `npm run lint` and `npm run build` could not be completed. A TypeScript/TSX source parse and internal `@/` import-path check passed for all 62 source files. The SQL migration has not been run against the store owner's Supabase project, and no live payment test has been performed. Complete those checks after the project is connected to Supabase and the dependencies are installed.

## Security setup

After deploying, follow `SECURITY-SETUP.md` to switch on CAPTCHA, rate limiting, admin two-step login and alerts.
