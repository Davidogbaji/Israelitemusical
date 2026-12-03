# ISREALITES MUSICAL VENTURES

Musical instruments and professional audio equipment online catalog and inventory management platform for **ISREALITES MUSICAL VENTURES** (Alaba International Market, Ojo, Lagos State, Nigeria).

## Key Features

- **Public Storefront (`/`, `/shop`, `/product/[slug]`, `/about`)**:
  - Live Supabase PostgreSQL catalog with full-text search, category/brand/condition/availability/price filtering, sorting, and pagination.
  - Dynamic product detail pages with aspect-preserved multi-image gallery, lightbox zoom, structured technical specifications, and JSON-LD product schema.
  - Direct WhatsApp ordering and availability enquiries pre-filled with product name, brand, Naira (`₦`) price, and canonical product link across both official lines (`+2348033867884` and `+2348025541721`).
- **Private Owner Portal (`/studio-manage`)**:
  - Protected by Supabase Auth, explicit owner authorization (`store_owners` + `STORE_OWNER_USER_ID`), HTTP-only cookies, sliding-window login rate limiting, and TOTP Two-Factor Authentication (2FA).
  - Full inventory management: create, edit, quick-update price, toggle stock status, toggle featured status, delete products with automated Supabase Storage image cleanup.
  - Image upload pipeline with client and server-side MIME, magic-byte, and 5MB size validation.
  - Editable public store policy fields (`Business Hours`, `Delivery Information`, `Warranty Policy`, `Returns Policy`, `FAQs`, `Google Maps URL`) while keeping official WhatsApp numbers strictly locked in environment variables.

## Quick Start

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete setup, Supabase SQL schema execution, owner account creation, and Vercel/Cloudflare deployment instructions.

```bash
npm install
Copy-Item .env.example .env.local
npm run dev
```
