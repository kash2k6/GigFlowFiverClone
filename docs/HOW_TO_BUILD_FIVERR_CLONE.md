# How to Build a Fiverr Clone with Next.js, Supabase, and Whop

An implementation guide based on the **actual GigFlow codebase**.

This document is intentionally detailed. It explains:

- what is implemented,
- where it is implemented (exact file paths),
- why each architectural choice was made,
- and what tradeoffs that choice introduces.

---

## Table of contents

1. [Goals and product shape](#goals-and-product-shape)
2. [System architecture (with diagrams)](#system-architecture-with-diagrams)
3. [Repository map and module boundaries](#repository-map-and-module-boundaries)
4. [Frontend routes by persona (guest/buyer/seller/admin)](#frontend-routes-by-persona-guestbuyerselleradmin)
5. [Authentication and session lifecycle](#authentication-and-session-lifecycle)
6. [Data model and migration timeline](#data-model-and-migration-timeline)
7. [RLS model and security boundaries](#rls-model-and-security-boundaries)
8. [Seller onboarding and KYC gating](#seller-onboarding-and-kyc-gating)
9. [Gig catalog and discovery architecture](#gig-catalog-and-discovery-architecture)
10. [Checkout and order creation pipeline](#checkout-and-order-creation-pipeline)
11. [Order lifecycle state machine](#order-lifecycle-state-machine)
12. [Messaging architecture (Supabase + Whop)](#messaging-architecture-supabase--whop)
13. [Seller dashboard, payouts, and withdrawals](#seller-dashboard-payouts-and-withdrawals)
14. [Admin moderation and operations](#admin-moderation-and-operations)
15. [Environment variables and deployment surfaces](#environment-variables-and-deployment-surfaces)
16. [Why each major choice was made (tradeoffs)](#why-each-major-choice-was-made-tradeoffs)
17. [Hardening checklist before scale](#hardening-checklist-before-scale)
18. [How to move from this to fuller Fiverr parity](#how-to-move-from-this-to-fuller-fiverr-parity)

---

## Goals and product shape

This codebase targets a Fiverr-style marketplace:

- buyers browse and purchase services,
- sellers publish service packages and deliver work,
- the platform handles trust, payments, and moderation.

### What already exists

The implemented surface includes:

- Public discovery:
  - `/`, `/search`, `/categories/[slug]`, `/g/[slug]`, `/s/[username]`
- Buyer workspace:
  - `/orders`, `/orders/[id]`, `/messages`, `/notifications`, `/account`
- Seller workspace:
  - `/sell/onboarding`, `/sell/kyc`, `/sell/dashboard`, `/sell/gigs`, `/sell/orders`
- Admin workspace:
  - `/admin/*` dashboard, gigs review, sellers, disputes, webhooks

### Why this scope

A Fiverr clone lives or dies on operational flow, not static pages. This app prioritizes:

1. **Money movement correctness** (checkout -> order -> payout),
2. **Trust controls** (KYC gating + moderation),
3. **Execution tooling** (requirements, delivery, revisions, messaging).

---

## System architecture (with diagrams)

### High-level architecture

```mermaid
flowchart LR
  U[Browser Client] --> N[Next.js App Router]
  N --> API[Next API Route Handlers]
  API --> SB[(Supabase Postgres + Storage)]
  API --> WH[Whop APIs]
  N --> SC[Server Components]
  SC --> SB
```

### Request and auth lifecycle

```mermaid
sequenceDiagram
  participant B as Browser
  participant M as Next Middleware
  participant A as App/API Route
  participant S as Supabase Auth

  B->>M: Request /any-route
  M->>S: getUser() (refresh cookie/session state)
  S-->>M: user or anonymous
  M-->>A: continue request
  A->>S: getUser() (route-level auth)
  S-->>A: user identity
```

### Purchase lifecycle overview

```mermaid
sequenceDiagram
  participant Buyer
  participant UI as OrderOptionsSlideOut
  participant API as /api/checkout/*
  participant Whop
  participant DB as Supabase DB

  Buyer->>UI: Select package + extras
  UI->>API: POST /checkout/create
  API->>Whop: create checkout configuration
  Whop-->>API: sessionId
  API-->>UI: sessionId
  UI->>Whop: WhopCheckoutEmbed(sessionId)
  Whop-->>Buyer: Payment success redirect
  UI->>API: POST /checkout/confirm
  API->>Whop: retrieve config metadata
  API->>DB: insert order + notifications
  API-->>UI: orderId
```

---

## Repository map and module boundaries

### Core directories

- `src/app/**`
  - Pages and API handlers (Next App Router)
- `src/components/**`
  - UI modules by domain (gig, checkout, orders, messages, sell, layout, admin)
- `src/lib/**`
  - Shared utilities and third-party adapters
- `supabase/migrations/*.sql`
  - Schema + policy evolution
- `docs/*.md`
  - Operational and integration docs

### Why this split

- Keeps feature logic close to routes (`src/app`).
- Keeps UI components reusable and domain-grouped (`src/components`).
- Keeps infrastructure adapters isolated (`src/lib`).
- Keeps data model history explicit (`supabase/migrations`), which is critical for marketplaces.

---

## Frontend routes by persona (guest/buyer/seller/admin)

### Guest routes

- Home: `src/app/page.tsx`
- Search: `src/app/search/page.tsx`
- Category listing: `src/app/categories/[slug]/page.tsx`
- Gig page: `src/app/g/[slug]/page.tsx`
- Seller profile: `src/app/s/[username]/page.tsx`
- Login/signup: `src/app/login/page.tsx`
- Checkout completion landing: `src/app/checkout/complete/page.tsx`

`src/app/checkout/page.tsx` intentionally redirects to `/search`, because checkout is embedded inside gig detail UX rather than a standalone page.

**Why:** reduces context switching and cart abandonment by keeping buyers in-flow.

### Buyer routes

- Orders list: `src/app/orders/page.tsx`
- Order detail: `src/app/orders/[id]/page.tsx`
  - Buyer experience: `src/components/orders/OrderTrackClient.tsx`
- Messages: `src/app/messages/page.tsx`
- Notifications: `src/app/notifications/page.tsx`
- Account workspace: `src/app/account/page.tsx`
- Account settings: `src/app/account/settings/page.tsx`
- Favorites: `src/app/account/favorites/page.tsx`

### Seller routes

- Onboarding: `src/app/sell/onboarding/page.tsx`
- KYC status: `src/app/sell/kyc/page.tsx`
- KYC return callback UX: `src/app/sell/kyc/return/page.tsx`
- Seller dashboard: `src/app/sell/dashboard/page.tsx`
- Seller gigs list/new/edit:
  - `src/app/sell/gigs/page.tsx`
  - `src/app/sell/gigs/new/page.tsx`
  - `src/app/sell/gigs/[id]/edit/page.tsx`
- Seller orders: `src/app/sell/orders/page.tsx`
- Seller notifications: `src/app/sell/notifications/page.tsx`

### Admin routes

- Login: `src/app/admin/login/page.tsx`
- Role gate layout: `src/app/admin/(dashboard)/layout.tsx`
- Dashboard pages:
  - `src/app/admin/(dashboard)/page.tsx`
  - `src/app/admin/(dashboard)/gigs/page.tsx`
  - `src/app/admin/(dashboard)/gigs/[id]/page.tsx`
  - `src/app/admin/(dashboard)/orders/page.tsx`
  - `src/app/admin/(dashboard)/sellers/page.tsx`
  - `src/app/admin/(dashboard)/disputes/page.tsx`
  - `src/app/admin/(dashboard)/webhooks/page.tsx`
  - `src/app/admin/(dashboard)/settings/page.tsx`

---

## Authentication and session lifecycle

### Session refresh middleware

- `src/middleware.ts`
- `src/lib/supabase/middleware.ts`

Middleware calls `supabase.auth.getUser()` for incoming requests to keep cookie/session state synchronized.

**Why:** reduces stale-session edge cases in App Router apps with mixed server/client rendering.

### Server/client Supabase clients

- Server user-scoped:
  - `src/lib/supabase/server.ts#createClient`
- Server privileged:
  - `src/lib/supabase/server.ts#createAdminClient`
- Browser:
  - `src/lib/supabase/client.ts`

**Why this separation:**

- User-scoped client enforces RLS naturally.
- Admin client is used only where elevated operations are necessary (cross-user notifications, system reconciliation, storage writes).

### Whop OAuth auth/link flow

- Start OAuth:
  - `/api/auth/whop/authorize`
  - `/api/auth/whop/link`
- Callback:
  - `/api/auth/callback/whop`

PKCE + state is stored via cookie `whop_oauth_pkce`, then callback:

1. validates state,
2. exchanges code for token,
3. fetches userinfo,
4. links existing profile or creates user/magic link path.

**Why:** supports both:

- direct Whop sign-in,
- and linking Whop to an existing account for chat and payouts.

---

## Data model and migration timeline

Migrations live in `supabase/migrations`.

### Timeline

1. `20250311000000_initial_schema.sql`  
   full foundation schema + enums + RLS + KYC trigger
2. `20250311000001_seed_categories.sql`  
   category seed
3. `20250311000002_signup_role.sql`  
   signup role behavior
4. `20250311000003_category_images.sql`
5. `20250311000004_avatars_bucket.sql`
6. `20250311000005_gig_gallery.sql`
7. `20250311000006_gig_status_requires_modification.sql`
8. `20250314000000_gig_requirements_schema.sql`
9. `20250315000000_user_favorites.sql`
10. `20250315000001_conversations_messages.sql`
11. `20250316000000_notifications.sql`
12. `20250317000000_profile_bio_skills.sql`
13. `20250318000000_conversations_seller_insert.sql`
14. `20250319000000_profile_banner.sql`
15. `20250320000000_conversations_whop_channel.sql`
16. `20250321000000_profiles_whop_user.sql`
17. `20250322000000_profile_portfolio_fields.sql`

### Core entities

- Identity:
  - `profiles`, `seller_accounts`
- Marketplace:
  - `categories`, `gigs`, `gig_packages`, `gig_extras`
- Transactional workflow:
  - `orders`, `order_requirements`, `order_deliveries`, `order_messages`, `reviews`
- Payment and operational audit:
  - `whop_checkout_configs`, `whop_payments`, `webhook_events`, `admin_actions`
- Collaboration/engagement:
  - `conversations`, `conversation_messages`, `notifications`, `user_favorites`

### Entity relationship diagram

```mermaid
erDiagram
  profiles ||--o| seller_accounts : has
  profiles ||--o{ gigs : owns
  gigs ||--o{ gig_packages : has
  gigs ||--o{ gig_extras : has
  gigs ||--o{ orders : purchased_as
  orders ||--o| order_requirements : has
  orders ||--o{ order_deliveries : has
  orders ||--o{ order_messages : has
  orders ||--o| reviews : has
  profiles ||--o{ conversations : buyer_or_seller
  conversations ||--o{ conversation_messages : has
```

---

## RLS model and security boundaries

### Policy intent

RLS in initial migration establishes core guarantees:

- users manage their own profiles/seller rows,
- published gigs are public; non-published are owner/admin scoped,
- order data is buyer/seller/admin scoped,
- admin-only visibility for sensitive operational tables.

### KYC publish enforcement

`enforce_kyc_before_gig_publish` trigger blocks `gigs.status = 'published'` unless seller has verified KYC.

**Why DB trigger instead of UI-only check:**

- UI checks are bypassable.
- Trigger is source-of-truth enforcement for compliance-critical rule.

### Storage policies

`avatars` and `gig-media` policies enforce object writes within user UID folders.

**Why:** prevents cross-account object overwrite/leak through storage API misuse.

---

## Seller onboarding and KYC gating

### Entry points

- Seller onboarding page:
  - `src/app/sell/onboarding/page.tsx`
- Onboarding API:
  - `src/app/api/sell/onboard/route.ts`
  - `src/app/api/sell/onboard/link/route.ts`

### Flow (sequence)

```mermaid
sequenceDiagram
  participant User
  participant SellOnboard as /sell/onboarding
  participant API as /api/sell/onboard
  participant Whop
  participant DB

  User->>SellOnboard: Click continue to verification
  SellOnboard->>API: GET onboard
  API->>DB: check/create seller_accounts
  API->>Whop: companies.create(parent_company_id)
  Whop-->>API: company.id
  API->>DB: persist whop_company_id + kyc_status
  API->>Whop: accountLinks.create(account_onboarding)
  API-->>User: redirect to Whop onboarding URL
```

### KYC sync

- Status endpoint:
  - `src/app/api/sell/kyc/status/route.ts`
- Sync endpoint:
  - `src/app/api/sell/kyc/sync/route.ts`
- UI status page:
  - `src/app/sell/kyc/page.tsx`
- Return bridge page:
  - `src/app/sell/kyc/return/page.tsx`

`/sell/kyc/return` posts `whop-verification-complete` to parent/opener when embedded/popup to keep UX smooth.

**Why:** supports iframe/popup/direct return variants without trapping user.

---

## Gig catalog and discovery architecture

### Core discovery pages

- Home (`src/app/page.tsx`) loads categories, featured gigs, seller metadata.
- Search (`src/app/search/page.tsx`) performs query + in-memory filter/sort pass for budget/rating/delivery.
- Gig detail (`src/app/g/[slug]/page.tsx`) joins:
  - gig core data,
  - packages + extras,
  - seller profile,
  - review aggregates,
  - seller performance rollups.

### Gig detail composition

- Main renderer: `src/components/gig/GigDetailClient.tsx`
- Sidebar/actions: `src/components/gig/GigDetailSidebar.tsx`
- Checkout slideout: `src/components/gig/OrderOptionsSlideOut.tsx`

**Why split component responsibilities:**

- `page.tsx` keeps data loading server-side,
- client components manage interactive state and checkout transitions,
- easier to isolate expensive server joins from fast client interactions.

---

## Checkout and order creation pipeline

### Components and endpoints involved

- UI:
  - `src/components/gig/OrderOptionsSlideOut.tsx`
  - `src/app/checkout/complete/page.tsx`
  - `src/components/checkout/CheckoutCompleteHandler.tsx`
- API:
  - `POST /api/checkout/create`
  - `POST /api/checkout/confirm`

### Why two-step create/confirm

1. `create` stage:
   - configure Whop checkout session from selected package/extras.
2. `confirm` stage:
   - after payment completion callback/return, resolve metadata and create internal `orders` record.

This decoupling prevents premature order creation for abandoned checkout sessions.

### Pipeline diagram

```mermaid
flowchart TD
  A[Buyer picks package/extras] --> B[POST /api/checkout/create]
  B --> C[Whop checkout config created]
  C --> D[WhopCheckoutEmbed payment]
  D --> E[Return to /checkout/complete]
  E --> F[POST /api/checkout/confirm]
  F --> G[Insert orders row]
  G --> H[Insert notifications]
  H --> I[Redirect buyer to order workspace]
```

---

## Order lifecycle state machine

### State transitions currently implemented

```mermaid
stateDiagram-v2
  [*] --> awaiting_requirements
  awaiting_requirements --> in_progress: buyer submits requirements
  in_progress --> delivered: seller delivers
  delivered --> revision_requested: buyer requests revision
  revision_requested --> delivered: seller re-delivers
  delivered --> completed: buyer accepts delivery
```

### Endpoint mapping

- `awaiting_requirements` -> `in_progress`
  - `POST /api/orders/[id]/requirements`
- `in_progress` -> `delivered`
  - `POST /api/orders/[id]/deliver`
- `delivered` -> `revision_requested`
  - `POST /api/orders/[id]/request-revision`
- `delivered` -> `completed`
  - `POST /api/orders/[id]/accept-delivery`
- review insertion and completion logic
  - `POST /api/orders/[id]/review`

### Buyer and seller interfaces

- Buyer UX:
  - `src/components/orders/OrderTrackClient.tsx`
- Seller UX:
  - `src/components/orders/OrderTrackSellerClient.tsx`

**Why explicit status machine:**  
marketplace trust requires clear and auditable state transitions, not ad-hoc mutable records.

---

## Messaging architecture: Supabase + Whop

### Native messaging path (base layer)

Tables:

- `conversations`
- `conversation_messages`

Routes:

- `POST /api/conversations/create`
- `POST /api/conversations/[id]/messages`

UI:

- `src/app/messages/page.tsx`
- `src/components/messages/MessagesView.tsx`
- `src/components/messages/ChatPanel.tsx`

Realtime:

- `conversation_messages` is added to `supabase_realtime` publication in
  - `20250315000001_conversations_messages.sql`

### Whop-enhanced chat path (optional)

Routes:

- `GET /api/conversations/[id]/whop-channel` (create/retrieve DM channel id)
- `GET /api/chat/token` and alias `GET /api/token`

UI:

- `src/components/messages/WhopChatEmbed.tsx`

Fallback behavior:

- If token/channel fails, the chat panel keeps using Supabase messaging.

**Why dual-layer design:**

- guarantees baseline messaging availability,
- while enabling richer Whop-native DM when both sides are linked.

---

## Seller dashboard, payouts, and withdrawals

### Seller dashboard aggregation

- Page:
  - `src/app/sell/dashboard/page.tsx`
- Client:
  - `src/components/sell/SellerDashboardClient.tsx`

Computed metrics include:

- monthly earnings,
- active orders,
- completed orders,
- review aggregates,
- per-gig performance summaries.

### Whop payout embedding

- Provider:
  - `src/components/sell/SellPayoutsProvider.tsx`
- Token endpoint:
  - `GET /api/sell/payouts-token`

### Financial endpoints

- Balance:
  - `GET /api/sell/balance`
- Payout methods:
  - `GET /api/sell/payout-methods`
- Withdraw:
  - `POST /api/sell/withdraw`

**Why this architecture:**

- keep sensitive financial operations server-side,
- expose only short-lived tokens and curated response fields to client.

---

## Admin moderation and operations

### Access control design

- Admin login verifies credentials + role:
  - `src/app/admin/login/page.tsx`
  - `GET /api/auth/verify-admin`
- Admin layout rechecks role:
  - `src/app/admin/(dashboard)/layout.tsx`

**Why both checks:**

- login-time UX guard and route-time enforcement.

### Moderation and audit actions

- Approve/reject APIs:
  - `/api/admin/gigs/[id]/approve`
  - `/api/admin/gigs/[id]/reject`
- Both log to `admin_actions`.

### Operations views

- Disputes:
  - `GET /api/admin/disputes`
- Webhooks:
  - `src/app/admin/(dashboard)/webhooks/page.tsx`
  - backed by `webhook_events`

---

## Environment variables and deployment surfaces

### Supabase

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

### Whop

- `WHOP_API_KEY`
- `WHOP_APP_API_KEY` (optional but useful for DM channel permissions)
- `WHOP_PLATFORM_COMPANY_ID`
- `WHOP_OAUTH_CLIENT_ID`
- `WHOP_OAUTH_CLIENT_SECRET`
- `NEXT_PUBLIC_WHOP_OAUTH_REDIRECT_URI`
- `NEXT_PUBLIC_WHOP_ENVIRONMENT`

### App URL/canonical redirects

- `NEXT_PUBLIC_APP_URL`
- `VERCEL_URL` fallback handling in `src/lib/app-url.ts`

Reference docs:

- `docs/VERCEL_ENV.md`
- `docs/WHOP_CHAT_SETUP.md`

---

## Why each major choice was made (tradeoffs)

### 1) App Router + server components for marketplace pages

**Why:** better server-side data fetching for search/catalog and cleaner auth-aware rendering.  
**Tradeoff:** more careful split needed between server and client component responsibilities.

### 2) Supabase RLS for row-level isolation

**Why:** policy-driven safety model for buyer/seller scoped data.  
**Tradeoff:** requires strict policy maintenance as schema grows.

### 3) Service-role admin client in selected endpoints

**Why:** required for cross-user/system writes (notifications, certain reconciliations, storage writes).  
**Tradeoff:** larger blast radius if endpoint auth checks are weak.

### 4) Whop embedded checkout instead of fully custom payments UI

**Why:** faster compliant payment integration with less PCI complexity in app code.  
**Tradeoff:** checkout UX flexibility constrained by provider embed behavior.

### 5) DB trigger enforcing KYC before publish

**Why:** irreversible business rule must be enforced at data layer.  
**Tradeoff:** additional operational complexity when debugging status transitions.

### 6) Two-tier messaging (native + Whop)

**Why:** availability-first baseline + optional richer chat layer.  
**Tradeoff:** more moving parts and potential sync divergence if not monitored.

---

## Hardening checklist for production

Before scaling traffic, validate:

1. Payment confirmation endpoints have strict auth/payment reconciliation guarantees.
2. Idempotency on all state transitions (deliver, revision, accept, review).
3. RLS policies reviewed after every migration.
4. Rate limiting on chat, uploads, and checkout session creation.
5. Structured logs with correlation IDs:
   - order id,
   - whop session id,
   - whop payment id,
   - seller company id.
6. Incident tooling for:
   - webhook failures,
   - payout errors,
   - dispute spikes.
7. Admin actions are fully auditable and reviewable.

---

## How to move from this to fuller Fiverr parity

The foundation is strong. Next high-impact steps:

1. Custom offers and negotiation threads
2. Milestone-based contracts
3. Better ranking model (relevancy + conversion + quality)
4. Rich dispute center and evidence workflow
5. Advanced seller insights (funnel, retention, repeat buyer rates)
6. SLA automation (late delivery rules, quality throttles)

---

## Final takeaway

This codebase already solves the hard engineering backbone of a Fiverr clone:

- identity and seller onboarding,
- KYC publish gating,
- payment and payout rails,
- order lifecycle state machine,
- messaging and collaboration,
- admin moderation surface.

From here, the highest-leverage work is **marketplace intelligence and UX depth**, not foundational plumbing.

