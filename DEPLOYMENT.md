# Sahra Wear — Deployment, Security & Launch Guide

## 1. Security Review Summary
- **Server-side RBAC**: Every `/admin/*` page and `/api/admin/*` route enforces role checks via `requireStaffPage` / `requireStaffApi` / `assertRole`. `customer` accounts are blocked with `403`/redirect.
- **Input validation**: All API routes, Server Actions, and CSV imports validate payloads with **Zod v4** before touching Prisma.
- **Atomic stock & server pricing**: Prices, discounts, delivery fees, and 5% UAE VAT are computed **strictly on the server** in integer **fils**. Stock decrement uses conditional `updateMany` (`stockQty >= qty`) inside `prisma.$transaction`.
- **Rate limiting**: Sliding-window throttling (`src/lib/rate-limit.ts`) is enabled on `/api/contact`, `/api/newsletter`, `/api/orders/track`, `/api/checkout/cod`, and `/api/reviews`.
- **HTTP security headers**: Configured in `next.config.ts` (`X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Strict-Transport-Security`).
- **Secrets**: No secrets committed in code. All credentials are loaded from environment variables (see `.env.example`).

## 2. Production Environment Variables
Copy `.env.example` to your hosting provider (Vercel / Docker / Railway) and set:
- `DATABASE_URL` (PostgreSQL with SSL enabled)
- `BETTER_AUTH_SECRET` (`openssl rand -base64 32`)
- `BETTER_AUTH_URL` and `NEXT_PUBLIC_APP_URL` (your live `https://` domain)
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `APPLE_*` (if enabling OAuth)
- `SMS_PROVIDER="twilio"`, `TWILIO_*` (do **not** use `console` in production)
- `RESEND_API_KEY`, `EMAIL_FROM`
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
- `NEXT_PUBLIC_WHATSAPP_NUMBER`, `NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_CONTACT_EMAIL`
- `STORE_LEGAL_NAME`, `STORE_TRN` (UAE Tax Registration Number for VAT invoices)
- `NEXT_PUBLIC_GA_ID` (optional GA4), `SENTRY_DSN` (optional error monitoring)

## 3. Database Migration & Automated Backups
```bash
# Run migrations in production
npx prisma migrate deploy

# Optional initial seed (review password before running!)
npx prisma db seed
```

### Daily Automated PostgreSQL Backup (cron / CI)
```bash
pg_dump "$DATABASE_URL" --format=custom --no-owner \
  -f "sahra-wear-$(date +%Y%m%d).dump"

# Restore example (staging/disaster recovery test)
pg_restore --clean --if-exists --no-owner -d "$STAGING_DATABASE_URL" sahra-wear-YYYYMMDD.dump
```
Enable automated Point-in-Time Recovery (PITR) on your managed PostgreSQL provider (Neon / Supabase / RDS).

## 4. Launch Checklist (Verify on Live Domain)
- [ ] Replace draft text on `/en/info/privacy`, `/en/info/terms`, `/en/info/shipping`, `/en/info/returns` with counsel-approved wording.
- [ ] Confirm `STORE_TRN` and `STORE_LEGAL_NAME` render correctly on a test VAT invoice.
- [ ] Test **English (`/en`)** and **Arabic (`/ar`)** routes: fonts, `dir="rtl"` mirroring, header/footer, mobile drawer, CartDrawer, and Contact page.
- [ ] Verify accessibility: keyboard navigation, Escape closes modals/drawers, image alt text, contrast (`#3B2F2A` on `#FAF7F2` / `#E8DCC8`).
- [ ] Run end-to-end smoke flow on live domain: Search → PDP → Add to Bag → Apply Coupon → COD Checkout → Order Tracking → Admin Order Transition (`DELIVERED`) → Sales & VAT Report.
- [ ] Confirm `/admin` and `/api/admin/health` return blocked for guests & `customer` accounts.
- [ ] Verify `/sitemap.xml` and `/robots.txt` return valid live-domain URLs.
- [ ] Confirm `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` all pass in CI.
