# Security setup for Glamorous and Classy Apparel

The code for these protections is already in the project. This guide covers the parts only you can switch on, in the order to do them. Never paste secret keys into chat, email or Git. Add them only in Vercel's Environment Variables screen.

## 1. Update the database (Supabase)
Open **Supabase > SQL Editor**, paste each file's contents, and press **Run**:
1. `supabase/migrations/202612080001_rename_store.sql` renames the store to "Glamorous and Classy Apparel".
2. `supabase/migrations/202612080002_admin_mfa_rls.sql` makes the database itself require two-step login for admin access.

## 2. Create the free accounts
**Cloudflare Turnstile (CAPTCHA)**
1. Sign in at dash.cloudflare.com and open **Turnstile**, then **Add widget**.
2. Hostname: your site address (for example `apparel6.vercel.app`). Add your custom domain later when you have one. Widget mode: **Managed**.
3. Copy the **Site key** and the **Secret key**.

**Upstash Redis (rate limiting)**
1. Sign in at console.upstash.com, then **Create database**. Pick the region nearest Ghana (Europe is fine).
2. Open the database, go to the **REST API** section, and copy `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`.

## 3. Add the keys in Vercel
**Vercel > your project > Settings > Environment Variables.** Add these for Production (and Preview if you use it):

| Name | Value |
|---|---|
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile site key |
| `TURNSTILE_SECRET_KEY` | Turnstile secret key |
| `UPSTASH_REDIS_REST_URL` | from Upstash |
| `UPSTASH_REDIS_REST_TOKEN` | from Upstash |

Then **Deployments > the latest one > Redeploy**. (Keys starting with `NEXT_PUBLIC_` only take effect after a new build.)
Check the sign-in, sign-up and checkout pages now show the Cloudflare check box before continuing.

## 4. Turn on CAPTCHA in Supabase
Only do this after step 3 is live, otherwise sign-in will stop working.
**Supabase > Authentication > Attack Protection > Enable CAPTCHA protection**, choose **Cloudflare Turnstile**, paste the **Secret key**, and save.

## 5. Strengthen Supabase login rules
**Supabase > Authentication > Sign In / Providers > Email:**
- Keep **Confirm email** on.
- Set **Minimum password length** to 10.
- Turn on the password character requirements (lower case, upper case, digits and symbols).
- Turn on **Prevent use of leaked passwords** if your plan offers it.

**Authentication > URL Configuration:** set **Site URL** to your live address and add `https://YOUR-SITE/api/auth/callback` under Redirect URLs.
**Authentication > Multi-Factor:** make sure TOTP (authenticator app) is enabled.

## 6. Admin two-step login
Both admins: go to `/admin/login`, sign in with email and password, scan the QR code with an authenticator app (Google Authenticator, Microsoft Authenticator or Authy), and enter the 6-digit code. After that, every sign-in asks for a code.
- **Save the setup key** shown under the QR code somewhere safe, so a lost phone does not lock you out.
- Lost phone: another admin can remove your authenticator in **Supabase > Authentication > Users > (your user) > Remove MFA factor**, then you enrol again.
- Last resort: set `ADMIN_REQUIRE_MFA=false` in Vercel, redeploy, sign in, enrol, then delete the variable and redeploy.

## 7. Turn on the Content-Security-Policy
It is currently in report-only mode, so nothing can break.
1. Open your live site in Chrome, press F12, open the **Console** tab.
2. Click through the home page, a product, the bag, checkout, sign-in and admin.
3. If lines starting with "[Report Only] Refused to…" appear, send them to me and I will adjust the policy.
4. When the console stays clean, add `CSP_ENFORCE` = `true` in Vercel and redeploy.

## 8. Alerts (failed payments, suspicious activity)
The site writes these events to **Vercel > Logs** (search for `security`): payment failures, payment amount mismatches, bad webhook signatures, denied admin access.
To get a push, add an `ALERT_WEBHOOK_URL` in Vercel. Easy options:
- **ntfy.sh** (free): choose a private topic name, install the ntfy app on your phone, and set the URL to `https://ntfy.sh/your-private-topic-name`.
- **Make.com** (free tier): create a scenario with a "Custom webhook" that sends you an email. WhatsApp alerts need the WhatsApp Business API, which is more involved.

## 9. Housekeeping
- **Backups:** Supabase > Database > Backups. Daily backups come with paid plans. On the free plan, export your data regularly.
- **Keys:** if any key was ever pasted into chat or committed to Git, rotate it. Supabase: Project Settings > API Keys. Paystack: Settings > API Keys. Also replace `WISHLIST_GUEST_SECRET` with a new random value of 32+ characters.
- **Admin accounts:** use a separate email and a unique password for each of the 2 admins. Never share a login.
- **Never commit** `.env` files. `.gitignore` already excludes them.
