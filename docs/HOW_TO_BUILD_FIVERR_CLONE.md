# How to Build a Fiverr Clone with Next.js, Supabase, and Whop (GigFlow Deep Dive)

This is a codebase-level implementation guide for building a Fiverr-style marketplace.  
It is based on the actual GigFlow repository structure and flows, not a generic template.

---

## Table of contents

1. [What this app already implements](#what-this-app-already-implements)
2. [Tech stack and repository structure](#tech-stack-and-repository-structure)
3. [System architecture and runtime model](#system-architecture-and-runtime-model)
4. [Frontend routes and persona journeys](#frontend-routes-and-persona-journeys)
5. [Backend API reference (complete)](#backend-api-reference-complete)
6. [Database schema and migration timeline](#database-schema-and-migration-timeline)
7. [RLS and security model](#rls-and-security-model)
8. [Whop integration internals](#whop-integration-internals)
9. [Checkout-to-order pipeline deep dive](#checkout-to-order-pipeline-deep-dive)
10. [Messaging architecture: Supabase + Whop DM](#messaging-architecture-supabase--whop-dm)
11. [Seller operations, payouts, and analytics](#seller-operations-payouts-and-analytics)
12. [Admin moderation and ops surfaces](#admin-moderation-and-ops-surfaces)
13. [Docs map and environment configuration](#docs-map-and-environment-configuration)
14. [Hardening checklist for production](#hardening-checklist-for-production)
15. [How to push this closer to full Fiverr parity](#how-to-push-this-closer-to-full-fiverr-parity)

---

## What this app already implements

GigFlow already includes the major building blocks of a Fiverr-style marketplace:

- Public service discovery and category browsing
- Buyer and seller account modes
- Seller onboarding with Whop connected account creation
- KYC verification gating before gig publication
- Gig CRUD (title, description, packages, extras, gallery, FAQ, requirements)
- Embedded checkout using Whop sessions
- Order lifecycle:
  - `awaiting_requirements`
  - `in_progress`
  - `delivered`
  - `revision_requested`
  - `completed`
- In-app buyer/seller messaging + optional Whop DM embedding
- Seller dashboard (orders, earnings, levels, payout actions)
- Admin dashboard (gig review queue, disputes, webhooks visibility)

This is already a strong operational core for a Fiverr clone.

---

## Tech stack and repository structure

### Runtime stack

From `package.json`:

- Next.js App Router (`next@16.1.6`)
- React 19
- TypeScript
- Supabase:
  - `@supabase/ssr`
  - `@supabase/supabase-js`
- Whop:
  - `@whop/sdk`
  - `@whop/checkout`
  - `@whop/embedded-components-react-js`
  - `@whop/embedded-components-vanilla-js`

### Important directories

- `src/app/**` -> all pages and route handlers
- `src/app/api/**/route.ts` -> backend endpoints
- `src/components/**` -> UI modules by domain
- `src/lib/**` -> shared server/client helpers
- `supabase/migrations/*.sql` -> schema + policy evolution
- `docs/*.md` -> implementation/deployment docs
- `Projectplan.md` -> long-form product and architecture spec

---

## System architecture and runtime model

### Session and auth plumbing

- Edge middleware:
  - `src/middleware.ts`
  - delegates to `src/lib/supabase/middleware.ts#updateSession`
- Purpose: refresh Supabase auth cookie state for app/API requests.

### Supabase client model

- User-scoped server client:
  - `src/lib/supabase/server.ts#createClient`
- Privileged admin client (service role, bypasses RLS):
  - `src/lib/supabase/server.ts#createAdminClient`
- Browser client:
  - `src/lib/supabase/client.ts`

### URL canonicalization

- `src/lib/app-url.ts#getAppBaseUrl`
- Chooses `NEXT_PUBLIC_APP_URL`, else fixed production fallback on Vercel, else localhost.
- Used by redirect-heavy endpoints (auth, onboarding, signout).

### Core data/transaction flow

1. User browses gigs (`/`, `/search`, `/g/[slug]`).
2. Buyer opens order slideout and creates checkout session (`/api/checkout/create`).
3. Whop embed completes payment.
4. Local order is created (`/api/checkout/confirm`).
5. Buyer submits requirements (`/api/orders/[id]/requirements`).
6. Seller delivers (`/api/orders/[id]/deliver`).
7. Buyer accepts delivery or requests revision.
8. Seller withdraws via Whop payout routes.

---

## Frontend routes and persona journeys

### Public/guest routes

- Home: `src/app/page.tsx`
- Search: `src/app/search/page.tsx`
- Category page: `src/app/categories/[slug]/page.tsx`
- Gig detail: `src/app/g/[slug]/page.tsx`
- Seller profile: `src/app/s/[username]/page.tsx`
- Login/signup: `src/app/login/page.tsx`
- Checkout redirect stub: `src/app/checkout/page.tsx` (redirects to `/search`)
- Checkout completion: `src/app/checkout/complete/page.tsx`
- Whop callback completion page: `src/app/auth/whop/complete/page.tsx`

### Buyer routes

- Orders list: `src/app/orders/page.tsx`
- Order detail: `src/app/orders/[id]/page.tsx`
- Messages: `src/app/messages/page.tsx`
- Notifications: `src/app/notifications/page.tsx`
- Account workspace: `src/app/account/page.tsx`
- Account settings: `src/app/account/settings/page.tsx`
- Favorites: `src/app/account/favorites/page.tsx`

### Seller routes

- Onboarding: `src/app/sell/onboarding/page.tsx`
- KYC status: `src/app/sell/kyc/page.tsx`
- KYC return: `src/app/sell/kyc/return/page.tsx`
- Seller dashboard: `src/app/sell/dashboard/page.tsx`
- Seller gigs list: `src/app/sell/gigs/page.tsx`
- Seller gig create: `src/app/sell/gigs/new/page.tsx`
- Seller gig edit: `src/app/sell/gigs/[id]/edit/page.tsx`
- Seller orders: `src/app/sell/orders/page.tsx`
- Seller notifications: `src/app/sell/notifications/page.tsx`

### Admin routes

- Admin login: `src/app/admin/login/page.tsx`
- Admin layout gate: `src/app/admin/(dashboard)/layout.tsx`
- Overview: `src/app/admin/(dashboard)/page.tsx`
- Gigs list/detail:
  - `src/app/admin/(dashboard)/gigs/page.tsx`
  - `src/app/admin/(dashboard)/gigs/[id]/page.tsx`
- Sellers: `src/app/admin/(dashboard)/sellers/page.tsx`
- Orders: `src/app/admin/(dashboard)/orders/page.tsx`
- Disputes: `src/app/admin/(dashboard)/disputes/page.tsx`
- Webhooks: `src/app/admin/(dashboard)/webhooks/page.tsx`
- Settings: `src/app/admin/(dashboard)/settings/page.tsx`

### Navigation and layout components

- Main nav:
  - `src/components/layout/Navbar.tsx`
  - `src/components/layout/NavAccount.tsx`
  - `src/components/layout/NavUserAvatar.tsx`
  - `src/components/layout/NotificationBell.tsx`
- Admin nav:
  - `src/components/layout/NavAdmin.tsx`
- Footer:
  - `src/components/layout/Footer.tsx`

---

## Backend API reference (complete)

All routes are under `src/app/api/**/route.ts`.

### Auth endpoints

- `GET /api/auth/whop/authorize`
  - starts PKCE OAuth for sign-in
  - file: `src/app/api/auth/whop/authorize/route.ts`
- `GET /api/auth/whop/link`
  - starts PKCE OAuth to link Whop to existing profile
  - file: `src/app/api/auth/whop/link/route.ts`
- `GET /api/auth/callback/whop`
  - exchanges code, fetches userinfo, links/creates profile + magic link handoff
  - file: `src/app/api/auth/callback/whop/route.ts`
- `GET|POST /api/auth/signout`
  - signs out and redirects
  - file: `src/app/api/auth/signout/route.ts`
- `GET /api/auth/verify-admin`
  - returns `{ isAdmin }`
  - file: `src/app/api/auth/verify-admin/route.ts`

### Checkout endpoints

- `POST /api/checkout/create`
  - builds Whop checkout config for selected gig package/extras
  - file: `src/app/api/checkout/create/route.ts`
- `POST /api/checkout/confirm`
  - resolves checkout metadata and creates `orders` row + notifications
  - file: `src/app/api/checkout/confirm/route.ts`

### Order endpoints

- `POST /api/orders/[id]/requirements`
  - upserts `order_requirements`, sets order to `in_progress`
  - file: `src/app/api/orders/[id]/requirements/route.ts`
- `POST /api/orders/[id]/deliver`
  - seller-only delivery write, sets `delivered`
  - file: `src/app/api/orders/[id]/deliver/route.ts`
- `POST /api/orders/[id]/accept-delivery`
  - buyer-only completion
  - file: `src/app/api/orders/[id]/accept-delivery/route.ts`
- `POST /api/orders/[id]/request-revision`
  - buyer requests revisions
  - file: `src/app/api/orders/[id]/request-revision/route.ts`
- `POST /api/orders/[id]/review`
  - inserts review and completes order if needed
  - file: `src/app/api/orders/[id]/review/route.ts`

### Seller endpoints

- Gigs:
  - `POST /api/sell/gigs` -> create draft gig
  - `PATCH /api/sell/gigs/[id]` -> update gig + package/extras
  - `POST /api/sell/gigs/upload` -> media upload
- KYC/onboarding:
  - `GET /api/sell/onboard`
  - `GET /api/sell/onboard/link`
  - `GET /api/sell/kyc/status`
  - `POST /api/sell/kyc/sync`
- Finance:
  - `GET /api/sell/balance`
  - `GET /api/sell/payouts-token`
  - `GET /api/sell/payout-methods`
  - `POST /api/sell/withdraw`

### Messaging endpoints

- `POST /api/conversations/create`
- `POST /api/conversations/[id]/messages`
- `GET /api/conversations/[id]/whop-channel`
- `GET /api/chat/token`
- `GET /api/token` (alias)

### Profile/favorites/notifications endpoints

- Profile:
  - `GET /api/profile/me`
  - `PATCH /api/profile`
  - `POST /api/profile/avatar`
  - `POST /api/profile/banner`
  - `POST /api/profile/portfolio/upload`
- Favorites:
  - `POST /api/favorites/toggle`
  - `GET /api/favorites/check`
- Notifications:
  - `GET|PATCH /api/notifications`

### Admin endpoints

- `GET /api/admin/disputes`
- `GET /api/admin/pending-count`
- `POST /api/admin/gigs/[id]/approve`
- `POST /api/admin/gigs/[id]/reject`

---

## Database schema and migration timeline

The schema is managed by SQL migrations in `supabase/migrations`.

### Chronological migration list

1. `20250311000000_initial_schema.sql`  
   foundation enums/tables/indexes/functions/triggers/RLS
2. `20250311000001_seed_categories.sql`  
   seed categories
3. `20250311000002_signup_role.sql`  
   signup role injection into profile trigger
4. `20250311000003_category_images.sql`  
   category image field
5. `20250311000004_avatars_bucket.sql`  
   avatars bucket + storage policies
6. `20250311000005_gig_gallery.sql`  
   gig gallery + gig-media bucket
7. `20250311000006_gig_status_requires_modification.sql`  
   add enum value `requires_modification`
8. `20250314000000_gig_requirements_schema.sql`  
   requirement schema on gigs
9. `20250315000000_user_favorites.sql`  
   favorites table + policies
10. `20250315000001_conversations_messages.sql`  
    conversations/messages + realtime publication
11. `20250316000000_notifications.sql`  
    notifications + policies
12. `20250317000000_profile_bio_skills.sql`
13. `20250318000000_conversations_seller_insert.sql`
14. `20250319000000_profile_banner.sql`
15. `20250320000000_conversations_whop_channel.sql`
16. `20250321000000_profiles_whop_user.sql`
17. `20250322000000_profile_portfolio_fields.sql`

### Core domain tables

- Identity:
  - `profiles`
  - `seller_accounts`
- Catalog:
  - `categories`
  - `gigs`
  - `gig_packages`
  - `gig_extras`
- Orders:
  - `orders`
  - `order_requirements`
  - `order_deliveries`
  - `order_messages`
  - `reviews`
- Payments:
  - `whop_checkout_configs`
  - `whop_payments`
  - `webhook_events`
- Operations:
  - `admin_actions`
  - `notifications`
  - `conversations`
  - `conversation_messages`
  - `user_favorites`

### Business-critical trigger

From initial migration:

- Trigger: `trg_enforce_kyc_before_gig_publish`
- Function: `enforce_kyc_before_gig_publish()`

This enforces KYC before publishing at DB level (not just UI).

---

## RLS and security model

### High-level policy shape

- User self policies on `profiles`, `seller_accounts`, favorites, notifications
- Public read constraints for published marketplace content
- Buyer/seller scoped access for orders and conversations
- Admin-only read policies for sensitive financial/audit tables

### Storage policy model

Buckets and path-based ownership:

- `avatars` bucket
- `gig-media` bucket

Users can write only under their own UID-prefixed folder paths.

### Important security nuances to verify in production

- Ensure every mutation endpoint has explicit auth and ownership checks.
- Ensure notification insertion path cannot be abused by non-privileged users.
- Ensure payment confirmation path is strict about caller/session/payment linkage.

---

## Whop integration internals

Whop is wired into four subsystems:

### 1) Connected account onboarding

- `src/app/api/sell/onboard/route.ts`
- `src/app/api/sell/onboard/link/route.ts`

Creates connected company under parent:

- `WHOP_PLATFORM_COMPANY_ID`

Persists:

- `seller_accounts.whop_company_id`

### 2) KYC status and seller gating

- `src/app/api/sell/kyc/status/route.ts`
- `src/app/api/sell/kyc/sync/route.ts`
- helpers:
  - `src/lib/whop-verification.ts`
  - `src/lib/whop-owner.ts`

### 3) Checkout and payments

- Session creation:
  - `src/app/api/checkout/create/route.ts`
- Session confirmation to local order:
  - `src/app/api/checkout/confirm/route.ts`
- UI embed:
  - `src/components/gig/OrderOptionsSlideOut.tsx`

### 4) Payout operations

- Balance:
  - `src/app/api/sell/balance/route.ts`
- Payout methods:
  - `src/app/api/sell/payout-methods/route.ts`
- Withdrawals:
  - `src/app/api/sell/withdraw/route.ts`
- Embedded payouts token:
  - `src/app/api/sell/payouts-token/route.ts`

### 5) OAuth and chat DM channels

- OAuth init/callback:
  - `/api/auth/whop/authorize`
  - `/api/auth/whop/link`
  - `/api/auth/callback/whop`
- Token endpoint:
  - `/api/chat/token` and `/api/token`
- DM channel provisioning:
  - `/api/conversations/[id]/whop-channel`

Operational chat doc:

- `docs/WHOP_CHAT_SETUP.md`

---

## Checkout-to-order pipeline deep dive

### UI orchestration

Gig detail checkout path:

- `src/components/gig/GigDetailClient.tsx`
- `src/components/gig/GigDetailSidebar.tsx`
- `src/components/gig/OrderOptionsSlideOut.tsx`

### Pipeline stages

1. User selects package/extras and quantity.
2. Frontend computes total and posts to `/api/checkout/create`.
3. Backend creates Whop checkout config bound to seller company.
4. Frontend renders `WhopCheckoutEmbed` with session ID.
5. On success:
   - redirect to `/checkout/complete`
   - handler `CheckoutCompleteHandler` resolves pending `session_id` by calling `/api/checkout/confirm`.
6. Backend inserts order and notifications.
7. Buyer is routed into requirements form if required.

Relevant files:

- `src/app/checkout/complete/page.tsx`
- `src/components/checkout/CheckoutCompleteHandler.tsx`
- `src/components/checkout/OrderRequirementsForm.tsx`

---

## Messaging architecture: Supabase + Whop DM

### Native path (always available fallback)

- Tables:
  - `conversations`
  - `conversation_messages`
- Endpoints:
  - `/api/conversations/create`
  - `/api/conversations/[id]/messages`
- Components:
  - `src/components/messages/MessagesView.tsx`
  - `src/components/messages/ChatPanel.tsx`

Realtime:

- `conversation_messages` is added to realtime publication in migration:
  - `20250315000001_conversations_messages.sql`

### Whop-enhanced live chat path

1. Resolve DM channel:
   - `/api/conversations/[id]/whop-channel`
2. Obtain token:
   - `/api/token`
3. Render embed:
   - `src/components/messages/WhopChatEmbed.tsx`

Fallback handling:

- If Whop channel/token fails, chat panel falls back to native Supabase message stream.

---

## Seller operations, payouts, and analytics

### Seller dashboard data composition

Server data assembly:

- `src/app/sell/dashboard/page.tsx`

It computes:

- active order counts
- completed orders
- order-linked payment totals from `whop_payments`
- monthly earnings trends
- seller level progression (`src/lib/seller-level.ts`)

Client UI:

- `src/components/sell/SellerDashboardClient.tsx`

### Payout embedding

- Wrapper:
  - `src/components/sell/SellPayoutsProvider.tsx`
- Gets token/company via:
  - `GET /api/sell/payouts-token`
- Initializes Whop `PayoutsSession`.

### Withdraw flow

- API:
  - `POST /api/sell/withdraw`
- UI controls:
  - `src/components/sell/DashboardBalanceWithdraw.tsx`
  - `src/components/sell/AddPayoutMethodButton.tsx`

---

## Admin moderation and ops surfaces

### Admin auth layering

1. `src/app/admin/login/page.tsx` signs in with Supabase and validates with `/api/auth/verify-admin`.
2. `src/app/admin/(dashboard)/layout.tsx` re-checks role before rendering admin pages.

### Gig moderation

- Queue/list pages:
  - `src/app/admin/(dashboard)/gigs/page.tsx`
  - `src/app/admin/(dashboard)/gigs/[id]/page.tsx`
- Mutations:
  - `POST /api/admin/gigs/[id]/approve`
  - `POST /api/admin/gigs/[id]/reject`
- Audit trail:
  - inserts into `admin_actions`

### Disputes and webhooks visibility

- Disputes endpoint:
  - `GET /api/admin/disputes`
  - collects Whop dispute data across seller companies
- Webhook events page:
  - `src/app/admin/(dashboard)/webhooks/page.tsx`
  - reads `webhook_events`

---

## Docs map and environment configuration

### Existing docs

- `docs/HOW_TO_BUILD_FIVERR_CLONE.md` (this file)
- `docs/WHOP_CHAT_SETUP.md` (chat integration)
- `docs/VERCEL_ENV.md` (deployment env)
- `Projectplan.md` (extended system/product plan)
- `README.md` (currently generic Next.js template)

### Environment variables used by code

Supabase:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

Whop:

- `WHOP_API_KEY`
- `WHOP_APP_API_KEY` (optional)
- `WHOP_PLATFORM_COMPANY_ID`
- `WHOP_OAUTH_CLIENT_ID`
- `WHOP_OAUTH_CLIENT_SECRET`
- `NEXT_PUBLIC_WHOP_OAUTH_REDIRECT_URI`
- `NEXT_PUBLIC_WHOP_ENVIRONMENT` (chat/embed env)

App URL:

- `NEXT_PUBLIC_APP_URL`
- `VERCEL_URL` (fallback behavior in app-url helper)

---

## Hardening checklist for production

If you are taking this live, prioritize:

1. Tight auth coupling for payment confirmation routes.
2. Strong idempotency for all order state mutation routes.
3. Stricter policy review for notifications and operational tables.
4. Structured observability:
   - checkout session id
   - order id
   - whop payment id
   - seller company id
5. Request throttling/rate limits for:
   - message posting
   - profile uploads
   - checkout initiation
6. Admin action review tools surfaced from `admin_actions`.
7. Webhook-first reconciliation loop if shifting from callback-driven confirmation.

---

## How to push this closer to full Fiverr parity

The implementation is already strong. To get closer to Fiverr depth:

1. Pre-checkout custom offers and quote negotiation
2. Milestone-based orders and partial payment release
3. Advanced ranking and search relevance models
4. Rich dispute center UX with evidence timelines
5. Conversion analytics funnel (impressions -> clicks -> checkout -> repeat)
6. SLA automation and seller reliability scoring

---

## Final note

This codebase already solves the hardest engineering parts of a Fiverr clone:

- onboarding and seller identity
- KYC gating
- payment + payout rails
- order lifecycle state management
- messaging infrastructure
- moderation surfaces

From here, most remaining work is product depth and marketplace optimization.

