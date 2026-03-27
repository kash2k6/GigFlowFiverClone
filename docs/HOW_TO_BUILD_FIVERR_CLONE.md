# How to Build a Fiverr Clone with Next.js, Supabase, and Whop

This is a full implementation playbook based on the real GigFlow repository.

This version includes all requested additions:

1. **Endpoint-by-endpoint payload examples** (request/response),
2. **SQL snippets mapped to every migration**,
3. **A copy-paste runbook** to build from scratch in execution order.

---

## Table of contents

1. [Goals and product boundaries](#goals-and-product-boundaries)
2. [Architecture diagrams and flow rationale](#architecture-diagrams-and-flow-rationale)
3. [Repository structure and module responsibilities](#repository-structure-and-module-responsibilities)
4. [Frontend routes by persona](#frontend-routes-by-persona)
5. [Authentication and session lifecycle](#authentication-and-session-lifecycle)
6. [Database and migration timeline (with SQL snippets)](#database-and-migration-timeline-with-sql-snippets)
7. [RLS and security boundaries](#rls-and-security-boundaries)
8. [Whop integration deep dive](#whop-integration-deep-dive)
9. [API payload catalog (request/response examples)](#api-payload-catalog-requestresponse-examples)
10. [Order state machine and lifecycle internals](#order-state-machine-and-lifecycle-internals)
11. [Messaging architecture (Supabase + Whop DM)](#messaging-architecture-supabase--whop-dm)
12. [Seller dashboard, payouts, and finance operations](#seller-dashboard-payouts-and-finance-operations)
13. [Admin moderation and operational tooling](#admin-moderation-and-operational-tooling)
14. [Build-from-scratch copy-paste runbook](#build-from-scratch-copy-paste-runbook)
15. [Production hardening checklist](#production-hardening-checklist)
16. [How to reach fuller Fiverr parity](#how-to-reach-fuller-fiverr-parity)

---

## Goals and product boundaries

GigFlow is a Fiverr-style marketplace where:

- buyers discover and buy fixed-scope service packages,
- sellers publish gigs and deliver work in an order workspace,
- platform controls trust/compliance/payment/operations.

### What is implemented now

Public:

- `/`, `/search`, `/categories/[slug]`, `/g/[slug]`, `/s/[username]`

Buyer:

- `/orders`, `/orders/[id]`, `/messages`, `/notifications`, `/account`, `/account/settings`, `/account/favorites`

Seller:

- `/sell/onboarding`, `/sell/kyc`, `/sell/dashboard`, `/sell/gigs`, `/sell/gigs/new`, `/sell/gigs/[id]/edit`, `/sell/orders`

Admin:

- `/admin/login`, `/admin/*` dashboard routes

### Why this boundary

A marketplace succeeds only if core operating loops are robust:

1. **Conversion loop**: discovery -> checkout -> order creation.
2. **Execution loop**: requirements -> delivery -> revision/acceptance.
3. **Settlement loop**: payment -> earnings visibility -> withdrawal.
4. **Trust loop**: KYC + moderation + disputes.

This codebase focuses on those loops first.

---

## Architecture diagrams and flow rationale

### System architecture

```mermaid
flowchart LR
  Browser[Browser / React client] --> Next[Next.js App Router]
  Next --> API[Route Handlers /api/*]
  Next --> SC[Server Components]
  API --> Supabase[(Supabase Postgres + Storage)]
  SC --> Supabase
  API --> Whop[Whop APIs]
```

### Session model

```mermaid
sequenceDiagram
  participant B as Browser
  participant MW as middleware.ts
  participant SA as Supabase Auth
  participant R as Route (Page/API)

  B->>MW: request
  MW->>SA: getUser() refresh
  SA-->>MW: auth context
  MW-->>R: continue
  R->>SA: getUser() check
  SA-->>R: user or null
```

Why this is done:

- Middleware keeps auth cookies fresh across SSR/App Router transitions.
- Route-level checks ensure each endpoint/page still authorizes correctly.

### Checkout pipeline

```mermaid
sequenceDiagram
  participant U as Buyer
  participant UI as OrderOptionsSlideOut
  participant API as /api/checkout/*
  participant WH as Whop
  participant DB as Supabase DB

  U->>UI: choose package/extras
  UI->>API: POST /checkout/create
  API->>WH: checkoutConfigurations.create
  WH-->>API: sessionId
  API-->>UI: sessionId
  UI->>WH: WhopCheckoutEmbed(sessionId)
  WH-->>U: redirect success
  UI->>API: POST /checkout/confirm
  API->>WH: checkoutConfigurations.retrieve
  API->>DB: insert order + notifications
  API-->>UI: orderId
```

Why split `create` and `confirm`:

- Avoids creating local orders for abandoned checkout attempts.
- Local order is minted only after return/confirmation path.

---

## Repository structure and module responsibilities

### Key folders

- `src/app/**` - pages and API route handlers
- `src/components/**` - domain UI components
- `src/lib/**` - platform helpers (Supabase, Whop utilities, URL helpers)
- `supabase/migrations/*.sql` - schema history and policy evolution
- `docs/*.md` and `Projectplan.md` - implementation and planning docs

### Important platform files

- `src/middleware.ts`
- `src/lib/supabase/middleware.ts`
- `src/lib/supabase/server.ts`
- `src/lib/app-url.ts`

Why this split:

- separates delivery surface (`app`) from reusable domain logic (`components`),
- keeps infrastructure concerns composable (`lib`),
- keeps data changes auditable over time (SQL migrations).

---

## Frontend routes by persona

### Guest/public

- Home: `src/app/page.tsx`
- Search: `src/app/search/page.tsx`
- Category: `src/app/categories/[slug]/page.tsx`
- Gig detail: `src/app/g/[slug]/page.tsx`
- Seller profile: `src/app/s/[username]/page.tsx`
- Login: `src/app/login/page.tsx`
- Checkout completion: `src/app/checkout/complete/page.tsx`

Note: `src/app/checkout/page.tsx` redirects to `/search` because checkout is performed from gig detail slideout.

### Buyer

- Orders list/detail:
  - `src/app/orders/page.tsx`
  - `src/app/orders/[id]/page.tsx`
- Messaging:
  - `src/app/messages/page.tsx`
- Notifications:
  - `src/app/notifications/page.tsx`
- Account:
  - `src/app/account/page.tsx`
  - `src/app/account/settings/page.tsx`
  - `src/app/account/favorites/page.tsx`

### Seller

- Onboarding/KYC:
  - `src/app/sell/onboarding/page.tsx`
  - `src/app/sell/kyc/page.tsx`
  - `src/app/sell/kyc/return/page.tsx`
- Seller workspace:
  - `src/app/sell/dashboard/page.tsx`
  - `src/app/sell/gigs/page.tsx`
  - `src/app/sell/gigs/new/page.tsx`
  - `src/app/sell/gigs/[id]/edit/page.tsx`
  - `src/app/sell/orders/page.tsx`
  - `src/app/sell/notifications/page.tsx`

### Admin

- Login:
  - `src/app/admin/login/page.tsx`
- Guarded dashboard layout:
  - `src/app/admin/(dashboard)/layout.tsx`
- Overview and tooling:
  - `src/app/admin/(dashboard)/page.tsx`
  - `.../gigs/page.tsx`
  - `.../gigs/[id]/page.tsx`
  - `.../orders/page.tsx`
  - `.../sellers/page.tsx`
  - `.../disputes/page.tsx`
  - `.../webhooks/page.tsx`
  - `.../settings/page.tsx`

---

## Authentication and session lifecycle

### Supabase session lifecycle

- Middleware refresh:
  - `src/lib/supabase/middleware.ts#updateSession`
- Server client:
  - `src/lib/supabase/server.ts#createClient`
- Admin service-role client:
  - `src/lib/supabase/server.ts#createAdminClient`

Why:

- `createClient()` enforces RLS naturally for user actions.
- `createAdminClient()` is reserved for privileged server flows (e.g., system notifications, cross-user reconciliation).

### Whop OAuth lifecycle

Start routes:

- `GET /api/auth/whop/authorize`
- `GET /api/auth/whop/link`

Callback route:

- `GET /api/auth/callback/whop`

PKCE cookie key:

- `whop_oauth_pkce`

Why:

- PKCE protects OAuth code exchange.
- Dual start routes support two use cases:
  - login with Whop,
  - link Whop account to existing user.

---

## Database and migration timeline (with SQL snippets)

All migrations are in `supabase/migrations`.

## 1) `20250311000000_initial_schema.sql`

Purpose:

- establish core enums, tables, indexes, helper functions, RLS, and KYC publish trigger.

Representative SQL:

```sql
create type public.order_status as enum (
  'awaiting_requirements',
  'in_progress',
  'delivered',
  'revision_requested',
  'completed',
  'cancel_requested',
  'cancelled',
  'disputed',
  'refunded'
);
```

```sql
create trigger trg_enforce_kyc_before_gig_publish
before insert or update of status
on public.gigs
for each row
execute function public.enforce_kyc_before_gig_publish();
```

Why:

- locks in data contracts before building feature routes.
- enforces compliance-sensitive behavior at DB layer.

## 2) `20250311000001_seed_categories.sql`

```sql
insert into public.categories (slug, name) values
  ('design', 'Design'),
  ('development', 'Development'),
  ('marketing', 'Marketing'),
  ('writing', 'Writing'),
  ('video', 'Video'),
  ('music', 'Music')
on conflict (slug) do nothing;
```

Why:

- fast initial marketplace taxonomy for navigation/discovery pages.

## 3) `20250311000002_signup_role.sql`

```sql
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
declare
  signup_role text;
begin
  signup_role := new.raw_user_meta_data->>'signup_role';
  insert into public.profiles (user_id, email, display_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    case when signup_role = 'seller' then 'seller'::public.user_role else 'buyer'::public.user_role end
  );
  return new;
end;
$$;
```

Why:

- enables explicit buyer/seller onboarding path at signup.

## 4) `20250311000003_category_images.sql`

```sql
alter table public.categories add column if not exists image_url text;
```

Why:

- supports visual category cards on discovery pages.

## 5) `20250311000004_avatars_bucket.sql`

```sql
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do update set public = true;
```

```sql
create policy "Users can upload own avatar"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'avatars'
  and (storage.foldername(name))[1] = auth.uid()::text
);
```

Why:

- safe user-media uploads with folder ownership.

## 6) `20250311000005_gig_gallery.sql`

```sql
alter table public.gigs add column if not exists gallery jsonb not null default '[]'::jsonb;
```

```sql
insert into storage.buckets (id, name, public)
values ('gig-media', 'gig-media', true)
on conflict (id) do update set public = true;
```

Why:

- allows rich gig media (images/video) and public listing thumbnails.

## 7) `20250311000006_gig_status_requires_modification.sql`

```sql
do $$ begin
  alter type public.gig_status add value 'requires_modification';
exception when duplicate_object then null;
end $$;
```

Why:

- adds moderation feedback loop between draft/review/publish.

## 8) `20250314000000_gig_requirements_schema.sql`

```sql
alter table public.gigs add column if not exists requirements_schema jsonb not null default '[]'::jsonb;
```

Why:

- defines structured buyer intake requirements before seller starts.

## 9) `20250315000000_user_favorites.sql`

```sql
create table if not exists public.user_favorites (
  user_id uuid not null references auth.users(id) on delete cascade,
  gig_id uuid not null references public.gigs(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, gig_id)
);
```

Why:

- supports save/return behavior, improving buyer conversion intent.

## 10) `20250315000001_conversations_messages.sql`

```sql
create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  buyer_user_id uuid not null references auth.users(id) on delete cascade,
  seller_user_id uuid not null references auth.users(id) on delete cascade,
  gig_id uuid references public.gigs(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (buyer_user_id, seller_user_id, gig_id)
);
```

```sql
alter publication supabase_realtime add table public.conversation_messages;
```

Why:

- provides order-adjacent communication and realtime collaboration.

## 11) `20250316000000_notifications.sql`

```sql
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  link text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
```

Why:

- central user alert bus for orders/messages/system actions.

## 12) `20250317000000_profile_bio_skills.sql`

```sql
alter table public.profiles add column if not exists bio text;
alter table public.profiles add column if not exists skills text[] default '{}';
```

Why:

- improves seller profile quality and trust.

## 13) `20250318000000_conversations_seller_insert.sql`

```sql
create policy "conversations insert seller"
  on public.conversations for insert
  with check (auth.uid() = seller_user_id);
```

Why:

- allows sellers to initiate conversations too (not buyer-only).

## 14) `20250319000000_profile_banner.sql`

```sql
alter table public.profiles add column if not exists banner_url text;
```

Why:

- richer profile branding and credibility.

## 15) `20250320000000_conversations_whop_channel.sql`

```sql
alter table public.conversations
  add column if not exists whop_channel_id text;
```

Why:

- links local conversations to Whop DM channels when available.

## 16) `20250321000000_profiles_whop_user.sql`

```sql
alter table public.profiles
  add column if not exists whop_user_id text,
  add column if not exists whop_refresh_token text;
```

Why:

- needed for Whop chat token generation and account linking.

## 17) `20250322000000_profile_portfolio_fields.sql`

```sql
alter table public.profiles add column if not exists location text;
alter table public.profiles add column if not exists website text;
alter table public.profiles add column if not exists tagline text;
alter table public.profiles add column if not exists portfolio jsonb not null default '[]'::jsonb;
```

Why:

- supports seller profile conversion with stronger portfolio presentation.

---

## RLS and security boundaries

### Core enforcement patterns

- self access:
  - profiles, seller accounts, favorites, notifications
- participant access:
  - orders and conversations
- admin-only operational visibility:
  - `whop_payments`, `webhook_events`, `admin_actions`

### Why RLS is essential here

Marketplace systems are inherently multi-tenant. RLS gives row-level tenant isolation in DB, not just in application code.

### Critical DB rule

KYC publish gate trigger ensures seller cannot publish gig unless `seller_accounts.kyc_status = verified`.

Why:

- compliance/business integrity must be DB-enforced and non-bypassable.

---

## Whop integration deep dive

### Connected account creation

- `GET /api/sell/onboard`
- `GET /api/sell/onboard/link`

Creates company under `WHOP_PLATFORM_COMPANY_ID` and stores `seller_accounts.whop_company_id`.

### KYC status flow

- `GET /api/sell/kyc/status`
- `POST /api/sell/kyc/sync`
- helper: `src/lib/whop-verification.ts`

### Checkout

- `POST /api/checkout/create`
- Whop embed in `OrderOptionsSlideOut`
- `POST /api/checkout/confirm`

### Payout and balance

- `GET /api/sell/balance`
- `GET /api/sell/payouts-token`
- `GET /api/sell/payout-methods`
- `POST /api/sell/withdraw`

### OAuth and chat

- `GET /api/auth/whop/authorize`
- `GET /api/auth/whop/link`
- `GET /api/auth/callback/whop`
- `GET /api/chat/token` + alias `GET /api/token`
- `GET /api/conversations/[id]/whop-channel`

Why Whop was used:

- compresses payment/payout/KYC complexity and shortens build time for marketplace-critical rails.

---

## API payload catalog (request/response examples)

Below are practical payload examples for key API families.

## Auth APIs

### `GET /api/auth/whop/authorize`

Request:

```http
GET /api/auth/whop/authorize
```

Response:

- `302` redirect to Whop OAuth authorize URL.
- sets cookie `whop_oauth_pkce`.

### `GET /api/auth/whop/link`

Request:

```http
GET /api/auth/whop/link
```

Response:

- `302` redirect to Whop OAuth authorize URL (link-intent PKCE payload in cookie).

### `GET /api/auth/verify-admin`

Response example:

```json
{
  "isAdmin": true
}
```

### `GET|POST /api/auth/signout`

Response:

- `302` redirect to app URL (or `next` path).

## Checkout APIs

### `POST /api/checkout/create`

Request body:

```json
{
  "gigId": "2dd84b7f-8a9b-4ea7-8967-03dfbce89c90",
  "gigTitle": "I will design your SaaS landing page",
  "packageId": "044fbcd6-0f2b-4f24-bf2e-8d8b79d5dca0",
  "packageTitle": "Standard",
  "quantity": 1,
  "extras": [
    { "id": "3af232f3-a0b7-4836-8c20-6d522d9ee88d", "title": "Priority delivery", "price_cents": 5000 }
  ],
  "totalCents": 25000
}
```

Success response:

```json
{
  "sessionId": "chk_cfg_123",
  "purchaseUrl": "https://whop.com/checkout/..."
}
```

Error examples:

```json
{ "error": "Missing required fields: gigId, packageId, totalCents" }
```

```json
{ "error": "Gig not found" }
```

### `POST /api/checkout/confirm`

Request body:

```json
{
  "session_id": "chk_cfg_123",
  "receipt_id": "optional_receipt"
}
```

Success response:

```json
{
  "orderId": "a892e5c6-2127-4d91-a6ba-c1d9f2a0b2b3"
}
```

## Order APIs

### `POST /api/orders/[id]/requirements`

Request:

```json
{
  "answers": {
    "req_brand": "Acme Labs",
    "req_style": "Modern and minimal"
  },
  "attachments": [
    { "url": "https://example.com/spec.pdf", "name": "spec.pdf" }
  ]
}
```

Response:

```json
{ "ok": true }
```

### `POST /api/orders/[id]/deliver`

Request:

```json
{
  "message": "Here is your first delivery package.",
  "items": [
    { "url": "https://example.com/final.zip", "name": "final.zip" }
  ]
}
```

Response:

```json
{ "ok": true }
```

### `POST /api/orders/[id]/request-revision`

Request:

```http
POST /api/orders/{id}/request-revision
```

Response:

```json
{ "ok": true }
```

### `POST /api/orders/[id]/accept-delivery`

Response:

```json
{ "ok": true }
```

### `POST /api/orders/[id]/review`

Request:

```json
{
  "rating": 5,
  "reviewText": "Fast communication and excellent output."
}
```

Success:

```json
{ "success": true }
```

Validation error:

```json
{ "error": "Rating must be 1–5" }
```

## Messaging APIs

### `POST /api/conversations/create`

Buyer-initiated request:

```json
{
  "sellerUserId": "8f72d3fa-1eca-487f-94e2-d96bb6b7de1c",
  "gigId": "2dd84b7f-8a9b-4ea7-8967-03dfbce89c90"
}
```

Seller-initiated request:

```json
{
  "buyerUserId": "f5ca31ce-5f71-44ab-b8ef-842c5dc3fdea",
  "gigId": "2dd84b7f-8a9b-4ea7-8967-03dfbce89c90"
}
```

Response:

```json
{
  "conversationId": "76f2dc90-c79c-4f7d-9fca-c8ad16da8980"
}
```

### `POST /api/conversations/[id]/messages`

Request:

```json
{
  "body": "Hi! Can you confirm delivery timeline?"
}
```

Response (inserted message row):

```json
{
  "id": "bce0f547-12be-4e0f-82e8-f190f5243f0f",
  "conversation_id": "76f2dc90-c79c-4f7d-9fca-c8ad16da8980",
  "sender_user_id": "8f72d3fa-1eca-487f-94e2-d96bb6b7de1c",
  "body": "Hi! Can you confirm delivery timeline?",
  "created_at": "2026-03-27T14:00:00.000Z"
}
```

### `GET /api/conversations/[id]/whop-channel`

Possible success:

```json
{
  "channelId": "chat_xxx",
  "name": "Gig conversation"
}
```

Possible graceful error:

```json
{
  "error": "Both buyer and seller must link their Whop account in Account Settings to use live chat.",
  "code": "NEED_TWO_PARTICIPANTS"
}
```

## Seller APIs

### `POST /api/sell/gigs`

Request:

```json
{
  "title": "I will build your Next.js MVP",
  "description": "End-to-end MVP delivery",
  "category_id": "d6d27a57-9db3-4a3b-8662-e3386456f8b9",
  "gallery": [{ "url": "https://...", "type": "image" }],
  "faq": [{ "question": "Do you include deployment?", "answer": "Yes" }],
  "requirements_schema": [{ "id": "req_1", "type": "text", "question": "Project summary", "required": true }],
  "packages": [
    {
      "tier": "basic",
      "title": "Basic",
      "description": "Starter scope",
      "price_cents": 50000,
      "delivery_days": 7,
      "revisions_included": 1,
      "includes": ["Landing page", "Setup"]
    }
  ],
  "extras": [
    {
      "title": "Priority support",
      "description": "Fast response",
      "price_cents": 15000,
      "delivery_days_add": 0,
      "max_quantity": 1
    }
  ]
}
```

Response:

```json
{
  "id": "c1b05c2f-74b2-4fe5-9ca5-5268958df995",
  "slug": "i-will-build-your-next-js-mvp-8f4a0ea1"
}
```

### `PATCH /api/sell/gigs/[id]`

Request (partial):

```json
{
  "title": "Updated title",
  "status": "review"
}
```

Response:

```json
{
  "id": "c1b05c2f-74b2-4fe5-9ca5-5268958df995",
  "slug": "updated-title-8f4a0ea1"
}
```

### `POST /api/sell/gigs/upload`

Request:

- `multipart/form-data` with field `file`

Response:

```json
{
  "url": "https://.../storage/v1/object/public/gig-media/{userId}/{file}",
  "type": "image"
}
```

### `GET /api/sell/kyc/status`

Response:

```json
{
  "verified": false,
  "status": "pending",
  "companyId": "biz_xxx"
}
```

### `POST /api/sell/kyc/sync`

Response:

```json
{
  "verified": true,
  "synced": true
}
```

### `GET /api/sell/payout-methods`

Response:

```json
{
  "payoutMethods": [
    {
      "id": "pm_xxx",
      "account_reference": "****1234",
      "institution_name": "Bank",
      "nickname": "Primary",
      "is_default": true,
      "currency": "usd",
      "category": "bank_account",
      "name": "Checking"
    }
  ]
}
```

### `POST /api/sell/withdraw`

Request:

```json
{
  "amount": 12000,
  "currency": "usd",
  "payout_method_id": "pm_xxx"
}
```

Response:

```json
{
  "success": true,
  "withdrawalId": "wd_xxx",
  "status": "pending",
  "amount": 12000
}
```

## Notifications/profile/favorites APIs

### `GET /api/notifications`

Response:

```json
{
  "notifications": [
    {
      "id": "9f9b7f0f-6c55-4962-9620-2c6f8f993ff8",
      "type": "order",
      "title": "Order confirmed",
      "body": "I will design your SaaS landing page",
      "link": "/orders/...",
      "read_at": null,
      "created_at": "2026-03-27T10:10:00.000Z"
    }
  ],
  "unreadCount": 1
}
```

### `PATCH /api/notifications`

Mark all:

```json
{ "markAllRead": true }
```

Mark one:

```json
{ "notificationId": "9f9b7f0f-6c55-4962-9620-2c6f8f993ff8" }
```

Response:

```json
{ "ok": true }
```

### `GET /api/profile/me`

Response:

```json
{
  "avatar_url": "https://...",
  "display_name": "Jane Doe",
  "username": "janedoe",
  "email": "jane@example.com",
  "isSeller": true
}
```

### `PATCH /api/profile`

Request:

```json
{
  "display_name": "Jane Doe",
  "username": "janedoe",
  "bio": "Product designer",
  "skills": ["figma", "ux"],
  "location": "NYC",
  "website": "https://janedoe.dev",
  "tagline": "Designing clear interfaces",
  "portfolio": [
    {
      "id": "p1",
      "title": "Landing page",
      "image_url": "https://...",
      "url": "https://..."
    }
  ]
}
```

Response:

```json
{ "ok": true }
```

### `POST /api/favorites/toggle`

Request:

```json
{ "gigId": "2dd84b7f-8a9b-4ea7-8967-03dfbce89c90" }
```

Response:

```json
{ "favorited": true }
```

### `GET /api/favorites/check?gigId=...`

Response:

```json
{ "favorited": true }
```

### `GET /api/favorites/check`

Response:

```json
{ "ids": ["gig_uuid_1", "gig_uuid_2"] }
```

## Admin APIs

### `GET /api/admin/pending-count`

```json
{ "pendingCount": 4 }
```

### `POST /api/admin/gigs/[id]/approve`

```json
{ "ok": true }
```

### `POST /api/admin/gigs/[id]/reject`

```json
{ "ok": true }
```

### `GET /api/admin/disputes`

```json
{
  "disputes": [
    {
      "dispute": {
        "id": "dp_xxx",
        "amount": 12000,
        "currency": "usd",
        "status": "needs_response",
        "reason": "product_not_received",
        "created_at": "2026-03-27T09:00:00.000Z"
      },
      "sellerName": "Seller Name",
      "sellerEmail": "seller@example.com",
      "companyId": "biz_xxx"
    }
  ],
  "whopConfigured": true
}
```

---

## Order state machine and lifecycle internals

```mermaid
stateDiagram-v2
  [*] --> awaiting_requirements
  awaiting_requirements --> in_progress: requirements submitted
  in_progress --> delivered: seller delivers
  delivered --> revision_requested: buyer requests revision
  revision_requested --> delivered: seller re-delivers
  delivered --> completed: buyer accepts
```

Why this shape:

- Keeps each actor action explicit.
- Simplifies UI messaging and permission checks.
- Improves auditability of lifecycle for disputes.

---

## Messaging architecture (Supabase + Whop DM)

### Base path (always available)

- conversations table + messages table
- realtime stream on `conversation_messages`
- chat UI remains functional regardless of Whop state

### Whop enhanced path

1. create/fetch DM channel id (`/api/conversations/[id]/whop-channel`)
2. fetch token (`/api/token`)
3. render embed (`WhopChatEmbed`)

Why dual path:

- avoids single-point failure on third-party chat auth/channel provisioning.

---

## Seller dashboard, payouts, and finance operations

Key files:

- `src/app/sell/dashboard/page.tsx`
- `src/components/sell/SellerDashboardClient.tsx`
- `src/components/sell/SellPayoutsProvider.tsx`
- `src/app/api/sell/balance/route.ts`
- `src/app/api/sell/payouts-token/route.ts`
- `src/app/api/sell/payout-methods/route.ts`
- `src/app/api/sell/withdraw/route.ts`

Why this layering:

- dashboard page does heavy server-side aggregation,
- client component remains presentation/state oriented,
- finance operations remain server-routed and authenticated.

---

## Admin moderation and operational tooling

Routes and APIs:

- Admin role checks:
  - `src/app/admin/(dashboard)/layout.tsx`
  - `/api/auth/verify-admin`
- Moderation actions:
  - `/api/admin/gigs/[id]/approve`
  - `/api/admin/gigs/[id]/reject`
- Ops signals:
  - `/api/admin/pending-count`
  - `/api/admin/disputes`
  - `/admin/webhooks` page reading `webhook_events`

Why:

- separates policy actions (approve/reject) from monitoring surfaces (disputes/webhooks).

---

## Build-from-scratch copy-paste runbook

This is an execution-order runbook you can copy/paste and follow.

## Step 0: Scaffold app

```bash
npx create-next-app@latest gigflow --ts --app
cd gigflow
```

## Step 1: Install dependencies

```bash
npm install @supabase/ssr @supabase/supabase-js @whop/sdk @whop/checkout @whop/embedded-components-react-js @whop/embedded-components-vanilla-js clsx tailwind-merge lucide-react
```

## Step 2: Configure environment

Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
WHOP_API_KEY=...
WHOP_APP_API_KEY=...
WHOP_PLATFORM_COMPANY_ID=...
WHOP_OAUTH_CLIENT_ID=...
WHOP_OAUTH_CLIENT_SECRET=...
NEXT_PUBLIC_WHOP_OAUTH_REDIRECT_URI=http://localhost:3000/api/auth/callback/whop
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_WHOP_ENVIRONMENT=sandbox
```

## Step 3: Create migration files in order and apply

Create and apply all 17 migrations in timestamp order under `supabase/migrations`.

Then run (depending on your Supabase setup):

```bash
# If using Supabase CLI local dev
supabase db reset
```

or apply through your managed migration pipeline.

## Step 4: Implement Supabase helper layer

Create:

- `src/lib/supabase/server.ts`
- `src/lib/supabase/client.ts`
- `src/lib/supabase/middleware.ts`
- `src/middleware.ts`

Validate:

- authenticated pages can resolve `getUser()`,
- middleware refreshes cookies.

## Step 5: Implement base auth pages and APIs

Pages:

- `src/app/login/page.tsx`

APIs:

- `/api/auth/whop/authorize`
- `/api/auth/whop/link`
- `/api/auth/callback/whop`
- `/api/auth/signout`
- `/api/auth/verify-admin`

## Step 6: Implement discovery pages

Pages:

- `/`
- `/search`
- `/categories/[slug]`
- `/g/[slug]`
- `/s/[username]`

Components:

- gig detail client/sidebar/checkout slideout

## Step 7: Implement seller onboarding + KYC

Pages:

- `/sell/onboarding`
- `/sell/kyc`
- `/sell/kyc/return`

APIs:

- `/api/sell/onboard`
- `/api/sell/onboard/link`
- `/api/sell/kyc/status`
- `/api/sell/kyc/sync`

## Step 8: Implement seller gig CRUD

Pages:

- `/sell/gigs`
- `/sell/gigs/new`
- `/sell/gigs/[id]/edit`

APIs:

- `/api/sell/gigs`
- `/api/sell/gigs/[id]`
- `/api/sell/gigs/upload`

## Step 9: Implement checkout + order pipeline

APIs:

- `/api/checkout/create`
- `/api/checkout/confirm`

Pages/components:

- `OrderOptionsSlideOut`
- `/checkout/complete`
- `CheckoutCompleteHandler`
- `OrderRequirementsForm`

## Step 10: Implement order lifecycle endpoints

APIs:

- `/api/orders/[id]/requirements`
- `/api/orders/[id]/deliver`
- `/api/orders/[id]/request-revision`
- `/api/orders/[id]/accept-delivery`
- `/api/orders/[id]/review`

UI:

- `/orders`
- `/orders/[id]`
- buyer/seller track clients

## Step 11: Implement messaging

APIs:

- `/api/conversations/create`
- `/api/conversations/[id]/messages`
- `/api/conversations/[id]/whop-channel`
- `/api/chat/token`
- `/api/token` alias

UI:

- `/messages`
- `MessagesView`
- `ChatPanel`
- `WhopChatEmbed`

## Step 12: Implement account/profile/favorites/notifications

APIs:

- `/api/profile/me`
- `/api/profile`
- `/api/profile/avatar`
- `/api/profile/banner`
- `/api/profile/portfolio/upload`
- `/api/favorites/toggle`
- `/api/favorites/check`
- `/api/notifications`

Pages:

- `/account`
- `/account/settings`
- `/account/favorites`
- `/notifications`

## Step 13: Implement seller finance

APIs:

- `/api/sell/balance`
- `/api/sell/payouts-token`
- `/api/sell/payout-methods`
- `/api/sell/withdraw`

Pages/components:

- `/sell/dashboard`
- payout provider/components

## Step 14: Implement admin surfaces

Pages:

- `/admin/login`
- `/admin/*` dashboard pages

APIs:

- `/api/admin/pending-count`
- `/api/admin/gigs/[id]/approve`
- `/api/admin/gigs/[id]/reject`
- `/api/admin/disputes`

## Step 15: Smoke test matrix

Run these user-journey tests:

1. guest browse/search/gig view,
2. buyer signup/login and checkout create flow,
3. seller onboarding + KYC sync,
4. gig create/edit/submit review status,
5. order lifecycle transitions,
6. messaging send/receive (fallback + Whop path),
7. payout method list + balance + withdraw,
8. admin approve/reject/disputes/webhooks.

---

## Production hardening checklist

1. Add strict idempotency constraints for order/payment mutation paths.
2. Validate all privileged endpoints against role and ownership checks.
3. Re-audit notification insert policy posture.
4. Add correlation IDs to logs:
   - `order_id`, `checkout_config_id`, `whop_payment_id`, `company_id`.
5. Add request throttling on:
   - checkout creation,
   - messaging,
   - uploads.
6. Add replay/reconciliation jobs for failed sync events.
7. Build operational dashboards for disputes/refunds/payment failures.

---

## How to reach fuller Fiverr parity

After this foundation, highest-value next steps:

1. custom offers and negotiated scopes,
2. milestone orders with partial releases,
3. stronger ranking and personalization,
4. dispute center UX and evidence handling,
5. seller quality scoring and SLA automation,
6. growth loops for repeat buyer conversion.

---

## Final takeaway

This architecture already covers the hardest parts of building a Fiverr clone:

- multi-tenant identity and authorization,
- KYC gate enforcement,
- checkout and order state machine,
- messaging and collaboration,
- payout operations,
- moderation and ops visibility.

From here, the main frontier is product intelligence and marketplace optimization.

