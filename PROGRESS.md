# Sahra Wear — Progress Log

## Phase 1: Project Setup, Theme, EN/AR RTL Shell
Status: **Completed** (verified with typecheck, lint, tests, and build)

- Next.js 16 (App Router, strict TypeScript), Tailwind CSS v4, `next-intl` v4, Framer Motion, Lucide Icons, Vitest
- Desert luxury theme tokens in `src/app/globals.css`: Sand `#E8DCC8`, Warm White `#FAF7F2`, Espresso `#3B2F2A`, Terracotta `#B5653B`
- Fonts loaded via `next/font/google`: `Cormorant Garamond`, `Inter` (English), `Tajawal` (Arabic)
- Full EN/AR routing (`src/proxy.ts`, `src/i18n/*`, `messages/en.json`, `messages/ar.json`) with automatic `dir="rtl"` mirroring and CSS logical properties
- Responsive header, mobile slide-over menu (mirrors side in RTL), language switcher, footer, placeholder home page, and translated `loading`, `error`, and `not-found` states

## Phase 2: Prisma Schema, Better Auth, RBAC & Seed Data
Status: **Schema, Auth, Guards, Seed & Unit Tests Complete** *(awaiting live PostgreSQL `DATABASE_URL` to run migration & seed)*

- Prisma 7 schema (`prisma/schema.prisma`, `prisma.config.ts`) covering: `User`, `Session`, `Account`, `Verification`, `Address`, `Category`, `Collection`, `Product`, `ProductCollection`, `ProductVariant` (size, color, SKU, integer `priceFils`, stock), `ProductImage`, `Cart`, `CartItem`, `WishlistItem`, `Coupon`, `Order`, `OrderItem`, `Payment`, `ReturnRequest`, `Review`
- Bilingual `*En` / `*Ar` fields on catalog models; all money stored as integer **fils** (AED, VAT-inclusive 5%)
- Better Auth (`src/lib/auth.ts`, `src/lib/auth-client.ts`, `src/app/api/auth/[...all]/route.ts`) with Prisma adapter, **Phone OTP** plugin (console SMS adapter in dev, Twilio-ready), **Google**, **Apple**, email/password, and **admin/RBAC** plugin
- Roles: `customer`, `order_staff`, `manager`, `super_admin` (`src/lib/permissions.ts`)
- Server-side guards (`src/features/auth/lib/guards.ts`) protecting `/admin` (`src/app/admin/layout.tsx`) and `/api/admin/health`
- Idempotent seed script (`prisma/seed.ts`) with 4 role accounts, full category tree, 5 collections, bilingual products/variants, coupon, address, order/payment, and review
- Bilingual sign-in page (`src/app/[locale]/account/sign-in/page.tsx`)

## Phase 3: Admin Panel & Merchandising
Status: **Completed** (verified with Prisma validate/generate, typecheck, lint, tests, and build)

- Added `HomeBanner` model to `prisma/schema.prisma` (and default banner seed in `prisma/seed.ts`)
- Admin shell & role-filtered navigation (`src/app/admin/layout.tsx`, `src/features/admin/components/admin-nav.tsx`, `src/app/admin/loading.tsx`)
- **Dashboard** (`/admin`): product/category/collection/banner/order counts, gross revenue (incl. 5% VAT), low-stock alerts
- **Categories** (`/admin/categories`): full bilingual CRUD with parent/child department hierarchy
- **Collections** (`/admin/collections`): full bilingual CRUD
- **Products** (`/admin/products`): full bilingual publisher with dynamic variants (size, color EN/AR, hex, SKU, AED price → integer fils, stock) and image manager (signed Cloudinary upload via `/api/admin/uploads/sign` + direct URL fallback)
- **Stock Management** (`/admin/stock`): inline variant stock & low-stock threshold updates (accessible to `order_staff`, `manager`, `super_admin`)
- **Bulk CSV Upload** (`/admin/import`, `/api/admin/products/import`): template download, RFC-4180 parser (`src/features/admin/lib/csv.ts`), Zod validation, transactional upsert, row-level error report
- **Homepage Banners** (`/admin/banners`): bilingual hero banner CRUD with CTA link, order, and active toggle
- **Staff Roles** (`/admin/roles`): `super_admin`-only role management across `customer`, `order_staff`, `manager`, `super_admin` (blocks self-demotion)

## Phase 4: Storefront Discovery, PDP, Bilingual Search & SEO
Status: **Completed** (verified with typecheck, lint, tests, and build)

- Full **Home Page** (`src/app/[locale]/page.tsx`): DB-backed Hero banner with fallback, Category tiles, New Arrivals, Collections strip, Featured Collection, Best Sellers, Newsletter signup (`/api/newsletter`)
- **Category & Collection Pages** (`/[locale]/category/[slug]`, `/[locale]/collections/[slug]`): mobile drawer + desktop filters (size, color, min/max AED, in-stock), sorting (`newest`, `price_asc`, `price_desc`, `best_selling`), empty states, and `generateMetadata` with EN/AR alternates
- **Product Detail Page** (`/[locale]/product/[slug]`): gallery with thumbnail strip + fullscreen zoom modal, interactive color/size variant selector with live price/SKU/stock, UAE **Size Guide** modal, bilingual description/material/care, related products, and `Product` JSON-LD structured data
- **Quick View Modal** on product cards (`src/features/catalog/components/quick-view-modal.tsx`)
- **Bilingual Search**: live debounced header Search overlay (`src/features/layout/components/search-overlay.tsx`), `/api/catalog/search`, and `/[locale]/search` matching EN/AR names, descriptions, categories, and SKU
- **SEO**: dynamic `src/app/sitemap.ts` (bilingual home, categories, collections, products), `src/app/robots.ts`, `ClothingStore` & `Product` JSON-LD

## Phase 5: Cart Drawer, Guest/Member Checkout, Coupons & Atomic COD
Status: **Completed** (verified with typecheck, lint, tests, and build)

- Server-side pricing engine (`src/features/cart/lib/pricing.ts`): integer **fils** math, 5% UAE VAT extraction, emirate-based delivery charges (Dubai/Sharjah/Ajman 20 AED; other emirates 30 AED), **free delivery threshold at 300 AED** (post-discount), percentage & fixed coupons with min-order/cap/expiry/usage checks
- Guest (`sw_cart_sid` HttpOnly cookie) and logged-in cart APIs: `/api/cart`, `/api/cart/items`, `/api/cart/coupon`
- Atomic **COD Checkout** (`/api/checkout/cod`, `src/features/checkout/lib/cod-service.ts`): transactional `updateMany` stock guard (`stockQty >= qty`) preventing double-sell of the last item, deterministic variant locking order, coupon usage guard, `Order`/`OrderItem`/`Payment` creation, cart clearing
- **CartProvider** + RTL-aware **CartDrawer** wired to Header bag badge and PDP `VariantSelector`
- **Checkout Page** (`/[locale]/checkout`) with UAE 7-emirate address form, live delivery recalculation, coupon input, Cash on Delivery summary, and confirmation page (`/[locale]/checkout/success/[orderNumber]`)

## Phase 6: Account, Order Tracking, VAT Invoice, Contact-to-Order & Admin Operations
Status: **Completed** (verified with typecheck, lint, tests, and build)

- **Fulfillment & Payment Model**: Direct **Cash on Delivery (COD)** and **Contact to Place Order** (`src/features/shipping/lib/courier.ts`, no forced third-party courier lock-in)
- **Contact to Place Order Page** (`/[locale]/contact`, `/api/contact`): bilingual inquiry form (prefilled with `?sku=...`), direct WhatsApp link, phone, email, hours, and UAE delivery info
- **Floating WhatsApp Button** (`src/features/layout/components/whatsapp-button.tsx`) and **Contact to Place Order** CTA on PDP (`VariantSelector`) and Footer
- **Customer Account** (`/[locale]/account`): orders list, wishlist, printable **UAE 5% VAT Tax Invoice** (`/[locale]/account/orders/[orderNumber]/invoice` with `STORE_LEGAL_NAME` & `STORE_TRN`)
- **Order Tracking** (`/[locale]/track-order`, `/api/orders/track`): step timeline (`PENDING` → `CONFIRMED` → `PROCESSING` → `SHIPPED` → `DELIVERED`)
- **Wishlist, Reviews & Return APIs**: `/api/account/wishlist`, `/api/account/returns`, `/api/reviews`
- **Notifications** (`src/features/notifications/lib/notify.ts`): Resend-ready email & Twilio-ready SMS adapter (console fallback in dev)
- **Admin Operations**: `/admin/orders` (lifecycle transitions + notifications), `/admin/returns`, `/admin/customers`, `/admin/reports` (Sales & 5% VAT summary), and `/admin/reviews` (moderation)

## Phase 7: Security, Info/Legal Pages, Analytics, Monitoring & Deployment Guide
Status: **Completed** (verified with typecheck, lint, tests, and build)

- **Security**: HTTP security headers in `next.config.ts`, sliding-window rate limiter (`src/lib/rate-limit.ts`) applied to `/api/contact`, `/api/newsletter`, `/api/orders/track`, `/api/checkout/cod`, `/api/reviews`
- **Info & Legal Pages (bilingual EN/AR drafts)**: `/[locale]/info/about`, `shipping`, `returns`, `size-guide`, `privacy`, `terms` (linked from Footer and included in `sitemap.xml`)
- **Analytics & Monitoring**: `StoreAnalytics` (GA4 when `NEXT_PUBLIC_GA_ID` is set), `src/lib/monitoring.ts`, and `src/app/global-error.tsx`
- **End-to-End Flow Tests**: `src/features/e2e/main-flows.test.ts` and `src/lib/rate-limit.test.ts`
- **Deployment & Backups**: Added [DEPLOYMENT.md](DEPLOYMENT.md) with security summary, env checklist, `pg_dump` backup/restore commands, and live-domain launch checklist

## Phase 8: Growth & Retention Features
Status: **Completed** (verified with Prisma validate/generate, typecheck, lint, tests, and build)

- Updated `agent.md` with the **Phase 8 — Growth & Retention Plan**
- Added Prisma models: `FlashSale`, `BundleOffer`, `BackInStockAlert`, `ShopTheLook`, `RewardLedger`, `Referral`, `GiftCard`
- Added server-side calculations (`src/features/growth/lib/growth.ts`), demo data (`demo-growth.ts`), and APIs: `/api/growth/back-in-stock`, `/api/growth/gift-cards`, `/api/growth/abandoned-cart` (manager/super_admin protected)
- Added bilingual UI: `FlashSaleBanner` (live countdown), `BundleOffersSection`, `ShopTheLookSection` on Home Page, and dedicated `/[locale]/rewards` page with **Gift Card Balance Checker** (`SAHRA-GIFT-2026` demo)

## Phase 10: Easier Shopping (Mobile UX, Quick Add, Reorder & Fuzzy Search)
Status: **Completed** (verified with typecheck, lint, tests, and build)

- **Mobile Bottom Navigation** (`src/features/layout/components/bottom-nav.tsx`): fixed bottom bar on mobile (`Home`, `Shop`, `Search`, `Bag` with live badge, `Account`); WhatsApp button lifted to avoid overlap
- **Quick Add** on every `ProductCard` (`src/features/catalog/components/product-card.tsx`): 1-tap add default in-stock variant to bag
- **One-Tap Reorder** (`src/features/orders/components/reorder-button.tsx`): wired onto customer order detail page
- **Typo-Tolerant Bilingual Search** (`src/features/catalog/lib/fuzzy-search.ts`): English Levenshtein typo tolerance (`abya`, `kandora`, `sheila`) + Arabic normalization (`ة/ه`, `أ/إ/آ/ا`, `ى/ي`)
- **Pre-Checkout Clarity**: Delivery rates/ETA (`AED 20 / 30 / Free over AED 300 • 1–3 days`) and 14-day return policy displayed directly on PDP

### Pending Live DB Steps
Once PostgreSQL is running and `.env` is populated from `.env.example`:
```bash
npm run db:migrate -- --name init
npm run db:seed
```
