# ISREALITES MUSICAL VENTURES — Deployment & Setup Guide

Complete installation, Supabase database configuration, owner authentication, local development, and production deployment instructions for **ISREALITES MUSICAL VENTURES**.

---

## 1. Prerequisites

- **Node.js** 20+ (tested on Node v24.18.0) and **npm** 10+
- A **Supabase** project (PostgreSQL + Auth + Storage)
- A **Vercel** account (recommended hosting)
- A **Cloudflare** account (recommended DNS, SSL/TLS, WAF, and DDoS protection)

---

## 2. Local Installation

Install dependencies from the project root:

```bash
npm install
```

Create your local environment file from the template:

```bash
cp .env.example .env.local
```

(On Windows PowerShell: `Copy-Item .env.example .env.local`)

---

## 3. Environment Variables

Edit `.env.local` (and set the same variables in Vercel Project Settings for production):

| Variable | Visibility | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical URL (e.g. `http://localhost:3000` locally, `https://yourdomain.com` in production) |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Your Supabase Project URL (`https://<ref>.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Your Supabase project `anon` public key |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-Only** | Your Supabase `service_role` secret key (used only by CLI seed scripts / server admin tasks — **never expose to browser**) |
| `STORE_OWNER_USER_ID` | **Server-Only** | UUID of the authorized store owner user in Supabase Auth |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Public | Official primary WhatsApp number: `2348033867884` |
| `NEXT_PUBLIC_SECONDARY_WHATSAPP_NUMBER` | Public | Official secondary WhatsApp number: `2348025541721` |

> **Security Note:** Official WhatsApp numbers are intentionally locked in environment variables and cannot be modified from `/studio-manage`.

---

## 4. Supabase Database & Storage Setup

1. Open your Supabase Dashboard → **SQL Editor**.
2. Copy the entire contents of `database/schema.sql` (also mirrored in `supabase/migrations/0001_initial_schema.sql`) and execute it.
3. Verify the SQL execution created:
   - `public.products` table with constraints, indexes, and `updated_at` trigger
   - `public.store_owners` table
   - `public.store_settings` table (pre-seeded with row `id = 1`)
   - `public.is_store_owner()` security-definer function
   - Row-Level Security (RLS) policies on all tables
   - Storage bucket `product-images` (public read, 5MB limit, JPEG/PNG/WebP only) + owner-only Storage RLS policies

---

## 5. Owner Account Creation & Authorization

Public sign-ups MUST remain disabled so unauthorized users cannot register accounts.

1. In Supabase Dashboard → **Authentication → Providers → Email**:
   - Ensure **Email** provider is enabled.
2. In Supabase Dashboard → **Authentication → Sign In / Providers → User Signups** (or Project Auth Settings):
   - **Disable** *"Allow new users to sign up"* (public registration off).
3. In Supabase Dashboard → **Authentication → Users → Add user → Create new user**:
   - Enter the store owner's email and a strong password.
   - Check **Auto Confirm User**.
   - Copy the newly created user's **UUID**.
4. Grant explicit owner permission in **SQL Editor**:

```sql
INSERT INTO public.store_owners (user_id, email)
VALUES ('PASTE-OWNER-UUID-HERE', 'owner@example.com')
ON CONFLICT (user_id) DO NOTHING;
```

5. Paste the same UUID into `STORE_OWNER_USER_ID` in `.env.local` (and in Vercel environment variables).
6. Sign in at `/studio-manage/login`, then visit `/studio-manage/settings` to enroll **TOTP Two-Factor Authentication (2FA)** with an authenticator app.

---

## 6. Running Locally

Start the development server:

```bash
npm run dev
```

Open:
- Public Storefront: `http://localhost:3000`
- Product Catalog: `http://localhost:3000/shop`
- About & Contact: `http://localhost:3000/about`
- Private Owner Portal: `http://localhost:3000/studio-manage`

### Optional Demonstration Seed Data

If you want clearly labeled `[DEMO]` test items in your database during staging/testing:

```bash
npm run seed:sample
```

Delete all `[DEMO]` items from `/studio-manage/products` before launching to customers.

### Verification Commands

```bash
npm run typecheck
npm run lint
npm run build
```

---

## 7. Vercel Deployment

1. Push this repository to a private GitHub/GitLab/Bitbucket repository (never commit `.env.local`).
2. Import the project in **Vercel**.
3. Configure all environment variables from Section 3 under **Settings → Environment Variables** (`Production` and `Preview`).
4. Set `NEXT_PUBLIC_SITE_URL` to your production HTTPS domain.
5. Deploy. Vercel runs `npm run build` automatically.

---

## 8. Cloudflare DNS, SSL & Security Configuration

1. Add your custom domain to **Cloudflare** and point your domain's nameservers to Cloudflare.
2. In Cloudflare **DNS**, add the `A` / `CNAME` records provided by Vercel.
3. In Cloudflare **SSL/TLS → Overview**, set encryption mode to **Full (strict)**.
4. Enable **Always Use HTTPS** and **Automatic HTTPS Rewrites**.
5. Recommended Cloudflare **WAF / Rate Limiting** rule:
   - Protect `/studio-manage/*` with an additional Cloudflare Rate Limiting rule (e.g., max 10 requests per minute per IP on `/studio-manage/login`).

---

## 9. Production Security Checklist

- [ ] `.env.local` is gitignored and `SUPABASE_SERVICE_ROLE_KEY` is never exposed to browser code.
- [ ] Public sign-ups are disabled in Supabase Authentication settings.
- [ ] Only the store owner UUID is present in `public.store_owners` and `STORE_OWNER_USER_ID`.
- [ ] TOTP Two-Factor Authentication is enabled in `/studio-manage/settings`.
- [ ] `database/schema.sql` RLS policies are active on `products`, `store_owners`, `store_settings`, and `storage.objects`.
- [ ] Security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Strict-Transport-Security`, `Content-Security-Policy`) are active via `next.config.ts`.
- [ ] `/studio-manage` is disallowed in `/robots.txt` and carries `noindex, nofollow` metadata.
- [ ] Official WhatsApp numbers (`2348033867884`, `2348025541721`) are verified on product pages and header/footer links.
- [ ] All `[DEMO]` sample products (if seeded) have been deleted before go-live.
