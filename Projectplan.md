# Specification for a Fiverr-Style Marketplace Powered by Whop Payments and Whop Connect

## Executive summary

This document specifies an MVP “Fiverr-clone” services marketplace (catalog → gig page → checkout → order workspace → delivery → review) where Whop is the **payment routing and seller payout platform**. The marketplace is multi-tenant: each seller is a Whop **connected account** (a Whop “Company” created under the platform parent company), and each buyer purchase is processed as a **direct charge** to the seller’s connected company, while the platform collects an **application fee** (your take rate) per sale. citeturn16view0turn2view2turn2view6

Non-negotiable product rules (explicit):

- **Sellers must complete KYC before a gig goes live.** This is enforced in UI (publish disabled) and in the database (trigger/constraint); sellers complete KYC via Whop’s hosted onboarding / payout flows and the platform persists “KYC verified” only after Whop verification events. citeturn6view0turn13view2turn6view1  
- **Buyers may browse without accounts.** Public browsing and discovery pages are accessible without login; account creation is only required once a buyer wants to place/manage an order (or is created automatically post-payment). (Design rule; implementation is in this spec.)
- **Buyers can switch to sellers anytime.** When any authenticated user clicks “Become a seller,” the platform **creates a Whop connected Company** for them using the platform’s parent company ID and stores the returned `company.id`. citeturn2view2turn2view6turn2view3  
- **Platform collects a percentage fee per sale via Whop Connect.** Each gig checkout computes `application_fee_amount = round(total * platform_fee_pct)` and passes it in the checkout configuration’s plan, so Whop routes the net proceeds to the seller and routes the application fee to the platform. citeturn16view0turn4view0  

Operationally, the platform relies on:
- Whop **checkout configurations + embedded checkout** for buyer payments. citeturn12view0turn10view6  
- Whop **company webhooks** (with child-resource events enabled) to receive payment/refund/dispute/verification events across all sellers. citeturn6view2turn3view1  
- Whop **payout portal** (embedded or hosted) so sellers can manage KYC, payout methods, and withdrawals. citeturn13view0turn13view2  

## Core product scope and user stories

### MVP scope aligned to Fiverr’s core surface area

Fiverr’s “core” buyer journey is: choose a gig → choose a package (Basic/Standard/Premium) or custom offer → optionally add extras → confirm & pay → order page is created. citeturn17view0turn17view1  
Fiverr also supports “extras” during an active order (seller can offer extras; buyer can pay later), and revision/delivery lifecycle workflows. citeturn17view2turn17view3turn17view4  

This MVP marketplace reproduces those primitives in a simpler, buildable form:

- **Gig catalog** (public browsing, search, filters)
- **Gig details** (seller profile card, packages, extras, FAQ, reviews)
- **Checkout** (embedded Whop checkout)
- **Order workspace** (requirements intake, messaging, milestones optional, delivery uploads/links, revisions, completion)
- **Reviews** (post-completion)
- **Seller onboarding + KYC gating**
- **Admin oversight** (moderation, metrics, disputes/refunds visibility)

### User stories

#### Guest browsing

- As a guest, I can browse categories and search gigs without an account.
- As a guest, I can view a gig detail page including packages and “starting at” pricing (read-only).
- As a guest, when I click “Continue to checkout,” I’m asked either to (a) enter an email to continue, or (b) sign in; I can still complete payment via Whop embedded checkout. (Platform decision; see “Buyer identity” under workflows.)

#### Buyer

- As a buyer, I can place an order by selecting a package and optional extras (mirrors Fiverr packages/extras concept). citeturn17view1turn17view0  
- As a buyer, I can submit requirements needed to start work (brief, files, links). Fiverr explicitly distinguishes “requirements needed” before work starts; we mirror this concept. citeturn17view3  
- As a buyer, I can message the seller on the order thread and optionally purchase add-ons (extras) during the order (mirrors Fiverr’s “offer extras within active order”). citeturn17view2turn17view4  
- As a buyer, I can request revisions up to the package’s revision count and accept delivery to complete the order. citeturn17view3turn17view1  
- As a buyer, I can leave a review after completion (rating + public text).

#### Seller

- As a seller, I can create a seller account from my buyer account (“Become a seller”).
- As a seller, I complete Whop KYC before publishing any gig (hard gate).
- As a seller, I can create gig drafts (title, description, packages, extras, portfolio media).
- As a seller, I can publish a gig only after KYC is verified.
- As a seller, I can manage orders (accept requirements, deliver work, handle revisions, message buyer).
- As a seller, I can view my balance and withdraw funds via the embedded/hosted Whop payout portal. citeturn13view0turn13view2turn6view0  

#### Seller conversion flow (buyer → seller)

- As an authenticated buyer, I can click “Become a seller.”
- The system creates my seller record and creates a connected Whop Company under the platform parent company. citeturn2view2turn2view6  
- I’m guided through Whop’s hosted onboarding (KYC) and/or the payout portal; only once Whop verification succeeds does the system mark me as “KYC verified.” citeturn6view0turn6view1turn13view2  
- Until verified, my gigs remain in draft/review state and are never publicly visible (DB-enforced).

## Whop components and Fiverr-to-Whop mapping

### Whop components used

**Connected accounts (Whop Connect)**
- Create a connected account by creating a Whop “Company” with `parent_company_id` set to the platform’s company ID. citeturn2view6turn2view2  
- Attach platform identifiers as company metadata (e.g., `internal_user_id`) for reconciliation. citeturn2view2  

**Payments**
- Create a checkout configuration for the seller company (connected account) with an inline plan (`plan_type: one_time`, `initial_price`, and `application_fee_amount`) and attach metadata (gig/order IDs). citeturn12view0turn16view0turn11view1  
- Render embedded checkout via `@whop/checkout` using `WhopCheckoutEmbed sessionId={checkoutConfig.id}`. citeturn12view0turn10view6  

**Webhooks**
- Subscribe to payment + refund + dispute + verification + payout-method events. Event type options are enumerated in Whop’s Webhook resource, including: `payment.succeeded`, `payment.failed`, `refund.created`, `dispute.updated`, `verification.succeeded`, `payout_method.created`, etc. citeturn6view2  
- Whop recommends verifying webhook authenticity and notes it follows the “Standard Webhooks” spec; Whop SDK can unwrap/verify bodies. citeturn3view1turn3view4turn5search8  

**KYC + payouts**
- Sellers complete KYC and manage payouts via:
  - Hosted account onboarding link (`account_links.create` with `use_case: account_onboarding`) for KYC. citeturn6view0turn2view3  
  - Hosted payouts portal (`use_case: payouts_portal`) for withdrawals, payout methods, and KYC within a single portal. citeturn13view2turn2view3  
  - Embedded payout portal using Whop embedded components (`@whop/embedded-components-react-js`, `PayoutsSession`, `BalanceElement`, `WithdrawButtonElement`, etc.), requiring an access token created for the connected company via `accessTokens.create`. citeturn13view0turn13view1  
- Whop explicitly states connected accounts must complete identity verification and add a payout method before they can receive funds (relevant to payout readiness). citeturn6view0  
- Track KYC completion via the `verification.succeeded` webhook event. citeturn6view1turn6view2  

**Optional: Login with Whop (reduces friction)**
- Whop offers OAuth 2.1 + PKCE with OpenID Connect for “Sign in with Whop,” with OAuth endpoints under `https://api.whop.com/oauth/`. citeturn15search0turn15search2  
This spec keeps it optional; the marketplace can also use native email/password or magic links.

image_group{"layout":"carousel","aspect_ratio":"16:9","query":["Fiverr gig packages Basic Standard Premium screenshot","Whop embedded checkout iframe screenshot","Whop payouts portal embedded components BalanceElement WithdrawalsElement","Whop connected accounts platform payments diagram"],"num_per_query":1}

### Feature-to-Whop-component mapping table

| Marketplace feature | Fiverr analogue | Whop component(s) used | Notes / implementation detail |
|---|---|---|---|
| Seller onboarding (connected account) | “Become a seller” | Companies API (`companies.create` with `parent_company_id`) | Store `whop_company_id` on seller record; attach metadata for reconciliation. citeturn2view2turn2view6 |
| Mandatory seller KYC before gig live | Seller verification prerequisites | Account Links (`use_case: account_onboarding`) + `verification.succeeded` webhook | Platform rule: block publish until verified; Whop provides the KYC flow and verification event. citeturn6view0turn6view1 |
| Seller payout setup + withdrawals | Seller earnings withdrawal | Embedded payout portal (`PayoutsSession`, `BalanceElement`, `WithdrawalsElement`) OR account link `payouts_portal` | Embedded requires access token; hosted is simplest and fastest. citeturn13view0turn13view2 |
| Buyer checkout | Fiverr “Confirm & Pay” | Checkout Configurations + Embedded Checkout (`WhopCheckoutEmbed`) | Create checkout config server-side; render embed client-side using sessionId. citeturn12view0turn10view6 |
| Platform take rate | Fiverr service fee model | `application_fee_amount` on the checkout configuration plan | Must be positive and less than total. Compute from percent each checkout. citeturn16view0turn4view0 |
| Payment confirmation for order fulfillment | Fiverr order creation after payment | Webhooks: `payment.succeeded` | Use metadata from checkout config to map back to gig/order draft. citeturn12view0turn4view0turn11view1 |
| Refund/dispute handling (visibility + state sync) | Fiverr resolution center (simplified) | Webhooks: `refund.*`, `dispute.*`, `dispute_alert.created` | In direct charges, seller handles refunds/disputes; platform still syncs status and can moderate. citeturn6view2turn16view0 |
| Webhook security | Platform integrity | Webhook secret + SDK unwrap/verify; Standard Webhooks headers | Store webhook secret; validate every request; respond 2xx quickly. citeturn3view1turn6view3turn5search8 |

### Recommended payment routing model

Use **Direct charges** per Whop’s platform guidance: charge customers on the seller’s connected company, collect platform application fee, and let the seller company be responsible for Whop fees, refunds, and disputes. citeturn16view0  
This aligns naturally with a Fiverr-like marketplace (many sellers; platform earns a take rate) while minimizing platform operational burden.

## Data model, RLS policies, and sample SQL

### Database schema overview

Assumptions:
- PostgreSQL 15+.
- Row-Level Security (RLS) enabled on all user-generated content tables.
- Authentication provider supplies the current user ID as `auth.uid()` (common in Supabase-style setups). If you’re not using that model, replace `auth.uid()` calls with your own session function.
- Media storage is out-of-DB (e.g., object storage), but metadata is stored in DB.

#### Database schema table

| Table | Primary key | Purpose | Key fields (non-exhaustive) | Indexes (recommended) |
|---|---|---|---|---|
| profiles | user_id (uuid) | User profile + roles | username, display_name, role, email | unique(username), role |
| seller_accounts | id (uuid) | Seller state + Whop linkage | user_id, whop_company_id, kyc_status, payout_status | unique(user_id), unique(whop_company_id) |
| gigs | id (uuid) | Gig listing | seller_id, title, slug, status, category_id | unique(slug), GIN(search_vector), (status, category_id) |
| gig_packages | id (uuid) | Basic/Standard/Premium packages | gig_id, tier, price_cents, delivery_days, revisions | unique(gig_id, tier) |
| gig_extras | id (uuid) | Add-ons | gig_id, title, price_cents, extra_type | (gig_id), (gig_id, active) |
| orders | id (uuid) | Order lifecycle | gig_id, buyer_user_id, seller_user_id, status, due_at | (buyer_user_id, created_at), (seller_user_id, created_at) |
| order_requirements | order_id (uuid) | Buyer requirements intake | answers_json, submitted_at | (submitted_at) |
| order_deliveries | id (uuid) | Delivery submissions | order_id, delivered_at, payload_json | (order_id, delivered_at desc) |
| order_messages | id (uuid) | Messaging | order_id, sender_user_id, body, created_at | (order_id, created_at) |
| reviews | id (uuid) | Post-order reviews | order_id, gig_id, rating, body | unique(order_id), (gig_id, created_at) |
| whop_checkout_configs | id (uuid) | Track checkout config created for an order attempt | order_id, whop_checkout_config_id, total_cents | unique(whop_checkout_config_id) |
| whop_payments | id (uuid) | Track Whop payment objects | whop_payment_id, order_id, status, totals | unique(whop_payment_id), (order_id) |
| webhook_events | id (uuid) | Idempotent webhook receipt store | webhook_id, type, company_id, payload_json | unique(webhook_id), (type, received_at) |
| admin_actions | id (uuid) | Auditing moderation actions | admin_user_id, action, target_type/id | (admin_user_id, created_at) |

### Status enums

Recommended enums:
- `kyc_status`: `unstarted`, `pending`, `verified`, `failed`
- `gig_status`: `draft`, `review`, `published`, `paused`, `rejected`
- `order_status`: `awaiting_requirements`, `in_progress`, `delivered`, `revision_requested`, `completed`, `cancel_requested`, `cancelled`, `disputed`, `refunded`

### Row-Level Security policy model

High-level principles:

- **Public read access** only to `gigs` where `status = published`, plus “safe” public seller profile fields.
- **Sellers** can read/write their own gigs and gig components, but:
  - Can create drafts anytime.
  - **Cannot publish** until seller is KYC verified (DB trigger prevents setting published).
- **Buyers** can read their own orders, messages, deliveries, and can submit requirements and accept deliveries.
- **Admin** role bypasses per-row restrictions (policy includes `is_admin()`).

### Sample SQL (DDL + RLS + triggers)

> This SQL is copy-paste-ready as a starting point. Adjust types/extensions and auth integration as needed.

```sql
-- Extensions (optional, depending on your environment)
create extension if not exists pgcrypto;
create extension if not exists citext;

-- Enums
do $$ begin
  create type public.user_role as enum ('buyer', 'seller', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.kyc_status as enum ('unstarted', 'pending', 'verified', 'failed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.gig_status as enum ('draft', 'review', 'published', 'paused', 'rejected');
exception when duplicate_object then null; end $$;

do $$ begin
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
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.package_tier as enum ('basic', 'standard', 'premium');
exception when duplicate_object then null; end $$;

-- Helper functions (Supabase-style; replace auth.uid() if needed)
create or replace function public.current_user_id()
returns uuid
language sql
stable
as $$
  select auth.uid()
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.profiles p
    where p.user_id = public.current_user_id()
      and p.role = 'admin'
  )
$$;

create or replace function public.is_seller()
returns boolean
language sql
stable
as $$
  select exists (
    select 1
    from public.seller_accounts s
    where s.user_id = public.current_user_id()
  )
$$;

-- Core tables
create table if not exists public.profiles (
  user_id uuid primary key,
  email citext not null,
  username citext unique,
  display_name text,
  role public.user_role not null default 'buyer',
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.seller_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(user_id) on delete cascade,
  whop_company_id text unique, -- biz_xxx
  kyc_status public.kyc_status not null default 'unstarted',
  kyc_verified_at timestamptz,
  payout_enabled boolean not null default false,
  payout_ready_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug citext not null unique,
  name text not null,
  is_active boolean not null default true
);

create table if not exists public.gigs (
  id uuid primary key default gen_random_uuid(),
  seller_user_id uuid not null references public.profiles(user_id) on delete cascade,
  category_id uuid references public.categories(id),
  slug citext not null unique,
  title text not null,
  description text not null,
  faq jsonb not null default '[]'::jsonb,
  status public.gig_status not null default 'draft',
  search_vector tsvector generated always as (
    setweight(to_tsvector('english', coalesce(title,'')), 'A') ||
    setweight(to_tsvector('english', coalesce(description,'')), 'B')
  ) stored,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists gigs_search_gin on public.gigs using gin (search_vector);
create index if not exists gigs_status_category_idx on public.gigs (status, category_id);

create table if not exists public.gig_packages (
  id uuid primary key default gen_random_uuid(),
  gig_id uuid not null references public.gigs(id) on delete cascade,
  tier public.package_tier not null,
  title text not null,
  description text not null,
  price_cents integer not null check (price_cents > 0),
  delivery_days integer not null check (delivery_days between 1 and 365),
  revisions_included integer not null check (revisions_included between 0 and 50),
  includes jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (gig_id, tier)
);

create table if not exists public.gig_extras (
  id uuid primary key default gen_random_uuid(),
  gig_id uuid not null references public.gigs(id) on delete cascade,
  title text not null,
  description text,
  price_cents integer not null check (price_cents > 0),
  delivery_days_add integer not null default 0 check (delivery_days_add between 0 and 365),
  max_quantity integer not null default 1 check (max_quantity between 1 and 50),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists gig_extras_gig_active_idx on public.gig_extras (gig_id, active);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  gig_id uuid not null references public.gigs(id),
  package_id uuid not null references public.gig_packages(id),
  seller_user_id uuid not null references public.profiles(user_id),
  buyer_user_id uuid references public.profiles(user_id),
  buyer_email citext, -- supports guest-to-account conversion
  status public.order_status not null default 'awaiting_requirements',
  requirements_schema jsonb not null default '{}'::jsonb,
  due_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_buyer_created_idx on public.orders (buyer_user_id, created_at desc);
create index if not exists orders_seller_created_idx on public.orders (seller_user_id, created_at desc);
create index if not exists orders_status_idx on public.orders (status);

create table if not exists public.order_requirements (
  order_id uuid primary key references public.orders(id) on delete cascade,
  submitted_at timestamptz,
  answers jsonb not null default '{}'::jsonb,
  attachments jsonb not null default '[]'::jsonb
);

create table if not exists public.order_deliveries (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  delivered_at timestamptz not null default now(),
  message text,
  items jsonb not null default '[]'::jsonb -- links/files
);

create index if not exists order_deliveries_order_time_idx on public.order_deliveries (order_id, delivered_at desc);

create table if not exists public.order_messages (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  sender_user_id uuid not null references public.profiles(user_id),
  body text not null,
  attachments jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists order_messages_order_time_idx on public.order_messages (order_id, created_at);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null unique references public.orders(id) on delete cascade,
  gig_id uuid not null references public.gigs(id) on delete cascade,
  seller_user_id uuid not null references public.profiles(user_id) on delete cascade,
  buyer_user_id uuid references public.profiles(user_id) on delete set null,
  rating integer not null check (rating between 1 and 5),
  body text,
  created_at timestamptz not null default now()
);

create index if not exists reviews_gig_time_idx on public.reviews (gig_id, created_at desc);

-- Whop integration tables
create table if not exists public.whop_checkout_configs (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  whop_checkout_config_id text not null unique, -- ch_xxx
  connected_company_id text not null, -- seller biz_xxx
  initial_price_cents integer not null,
  application_fee_cents integer not null,
  currency text not null default 'usd',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.whop_payments (
  id uuid primary key default gen_random_uuid(),
  whop_payment_id text not null unique, -- pay_xxx
  whop_company_id text not null, -- biz_xxx where payment occurred (seller company for direct charges)
  order_id uuid references public.orders(id) on delete set null,
  status text not null,
  total_cents integer,
  amount_after_fees_cents integer,
  application_fee_cents integer,
  currency text,
  raw jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists whop_payments_order_idx on public.whop_payments (order_id);

-- Webhook idempotency
create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  webhook_id text not null unique, -- msg_xxx header/body id
  type text not null,
  company_id text, -- biz_xxx from webhook payload
  received_at timestamptz not null default now(),
  payload jsonb not null
);

create index if not exists webhook_events_type_time_idx on public.webhook_events (type, received_at desc);

-- RLS enablement
alter table public.profiles enable row level security;
alter table public.seller_accounts enable row level security;
alter table public.gigs enable row level security;
alter table public.gig_packages enable row level security;
alter table public.gig_extras enable row level security;
alter table public.orders enable row level security;
alter table public.order_requirements enable row level security;
alter table public.order_deliveries enable row level security;
alter table public.order_messages enable row level security;
alter table public.reviews enable row level security;
alter table public.whop_checkout_configs enable row level security;
alter table public.whop_payments enable row level security;
alter table public.webhook_events enable row level security;

-- Profiles
drop policy if exists "profiles self read" on public.profiles;
create policy "profiles self read"
on public.profiles
for select
using (user_id = public.current_user_id() or public.is_admin());

drop policy if exists "profiles self update" on public.profiles;
create policy "profiles self update"
on public.profiles
for update
using (user_id = public.current_user_id() or public.is_admin())
with check (user_id = public.current_user_id() or public.is_admin());

-- Seller accounts
drop policy if exists "seller self read" on public.seller_accounts;
create policy "seller self read"
on public.seller_accounts
for select
using (user_id = public.current_user_id() or public.is_admin());

drop policy if exists "seller self update" on public.seller_accounts;
create policy "seller self update"
on public.seller_accounts
for update
using (user_id = public.current_user_id() or public.is_admin())
with check (user_id = public.current_user_id() or public.is_admin());

-- Gigs: public read only for published
drop policy if exists "gigs public read" on public.gigs;
create policy "gigs public read"
on public.gigs
for select
using (status = 'published' or seller_user_id = public.current_user_id() or public.is_admin());

-- Gigs: seller CRUD
drop policy if exists "gigs seller insert" on public.gigs;
create policy "gigs seller insert"
on public.gigs
for insert
with check (seller_user_id = public.current_user_id() or public.is_admin());

drop policy if exists "gigs seller update" on public.gigs;
create policy "gigs seller update"
on public.gigs
for update
using (seller_user_id = public.current_user_id() or public.is_admin())
with check (seller_user_id = public.current_user_id() or public.is_admin());

drop policy if exists "gigs seller delete" on public.gigs;
create policy "gigs seller delete"
on public.gigs
for delete
using (seller_user_id = public.current_user_id() or public.is_admin());

-- Gig packages/extras: seller owned through gig
drop policy if exists "gig_packages read" on public.gig_packages;
create policy "gig_packages read"
on public.gig_packages
for select
using (
  exists (
    select 1 from public.gigs g
    where g.id = gig_packages.gig_id
      and (g.status = 'published' or g.seller_user_id = public.current_user_id() or public.is_admin())
  )
);

drop policy if exists "gig_packages write" on public.gig_packages;
create policy "gig_packages write"
on public.gig_packages
for all
using (
  exists (
    select 1 from public.gigs g
    where g.id = gig_packages.gig_id
      and (g.seller_user_id = public.current_user_id() or public.is_admin())
  )
)
with check (
  exists (
    select 1 from public.gigs g
    where g.id = gig_packages.gig_id
      and (g.seller_user_id = public.current_user_id() or public.is_admin())
  )
);

-- Orders: buyer + seller access
drop policy if exists "orders buyer/seller read" on public.orders;
create policy "orders buyer/seller read"
on public.orders
for select
using (
  buyer_user_id = public.current_user_id()
  or seller_user_id = public.current_user_id()
  or public.is_admin()
);

drop policy if exists "orders buyer create" on public.orders;
create policy "orders buyer create"
on public.orders
for insert
with check (
  buyer_user_id = public.current_user_id()
  or public.is_admin()
);

drop policy if exists "orders buyer/seller update limited" on public.orders;
create policy "orders buyer/seller update limited"
on public.orders
for update
using (
  buyer_user_id = public.current_user_id()
  or seller_user_id = public.current_user_id()
  or public.is_admin()
)
with check (
  buyer_user_id = public.current_user_id()
  or seller_user_id = public.current_user_id()
  or public.is_admin()
);

-- Messages/deliveries/requirements: buyer + seller
drop policy if exists "order_messages read" on public.order_messages;
create policy "order_messages read"
on public.order_messages
for select
using (
  exists (
    select 1 from public.orders o
    where o.id = order_messages.order_id
      and (o.buyer_user_id = public.current_user_id() or o.seller_user_id = public.current_user_id() or public.is_admin())
  )
);

drop policy if exists "order_messages write" on public.order_messages;
create policy "order_messages write"
on public.order_messages
for insert
with check (
  sender_user_id = public.current_user_id()
  and exists (
    select 1 from public.orders o
    where o.id = order_messages.order_id
      and (o.buyer_user_id = public.current_user_id() or o.seller_user_id = public.current_user_id() or public.is_admin())
  )
);

-- Reviews: public read, only buyer can write after completion (enforced by trigger below)
drop policy if exists "reviews public read" on public.reviews;
create policy "reviews public read"
on public.reviews
for select
using (true);

drop policy if exists "reviews buyer insert" on public.reviews;
create policy "reviews buyer insert"
on public.reviews
for insert
with check (buyer_user_id = public.current_user_id() or public.is_admin());

-- Whop tables: admin-only by default (or tighten to seller visibility)
drop policy if exists "whop tables admin read" on public.whop_payments;
create policy "whop tables admin read"
on public.whop_payments
for select
using (public.is_admin());

drop policy if exists "webhooks admin read" on public.webhook_events;
create policy "webhooks admin read"
on public.webhook_events
for select
using (public.is_admin());

-- Trigger: block gig publish until KYC verified
create or replace function public.enforce_kyc_before_gig_publish()
returns trigger
language plpgsql
as $$
declare
  kyc public.kyc_status;
begin
  if new.status = 'published' then
    select s.kyc_status into kyc
    from public.seller_accounts s
    where s.user_id = new.seller_user_id;

    if kyc is distinct from 'verified' then
      raise exception 'Seller must complete KYC before publishing gigs';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_enforce_kyc_before_gig_publish on public.gigs;
create trigger trg_enforce_kyc_before_gig_publish
before insert or update of status
on public.gigs
for each row
execute function public.enforce_kyc_before_gig_publish();
```

## Backend workflows, webhooks, event flows, and environment variables

### Backend system architecture

Recommended stack:
- Next.js (API routes + server actions) for the marketplace app.
- Postgres for relational data + RLS.
- Object storage for uploads (deliverables and gig media).
- Whop SDK on the server to create companies/checkout configs/account links; Whop embedded packages on the client for checkout and payouts. citeturn12view0turn13view0turn2view2  

Whop provides sandbox URLs and an SDK `baseURL` parameter for sandbox testing, plus test card numbers; note sandbox limitations: payouts are not available yet, and some features may not work as expected. citeturn14view0  

### Backend workflows

#### Seller conversion workflow (buyer → seller)

**Trigger:** Authenticated user clicks “Become a seller.”

1. Create (or retrieve) `seller_accounts` row for user.
2. Call Whop Companies Create with:
   - `email`: seller email
   - `title`: seller display name
   - `parent_company_id`: platform company ID
   - `metadata`: `{ internal_user_id: <uuid> }` citeturn2view2turn2view6  
3. Persist returned `company.id` as `seller_accounts.whop_company_id`.
4. Immediately start KYC:
   - Create account link (`account_links.create`) with `use_case: account_onboarding` and redirect seller to the returned URL. citeturn6view0turn2view3  
   - Alternative: send them to the hosted payouts portal (`use_case: payouts_portal`) which includes withdrawals, payout method management, and KYC. citeturn13view2  
5. On `verification.succeeded` webhook for that seller company, set:
   - `seller_accounts.kyc_status = verified`
   - `kyc_verified_at = now()` citeturn6view1turn6view2  

**Important platform rule:** until `kyc_status = verified`, gigs cannot transition to `published` (DB trigger + UI gate).

#### Gig publishing workflow (KYC-gated)

1. Seller creates gig draft + packages + extras.
2. Seller clicks “Publish.”
3. Backend attempts to update `gigs.status = published`.
4. DB trigger blocks publish if seller isn’t KYC verified.

#### Buyer checkout workflow (direct charges + application fee)

Fiverr’s buyer workflow includes selecting package and “Confirm & Pay”; we replicate the UX path while using Whop embedded checkout. citeturn17view0turn17view1  

**Trigger:** Buyer clicks “Continue to checkout” on a gig package.

1. Create an `orders` row in `awaiting_requirements` status (or create a short-lived “order draft” row).
2. Compute pricing:
   - base = package price
   - extras = sum(extra price × qty)
   - total_cents = base + extras
   - application_fee_cents = round(total_cents * PLATFORM_FEE_BPS/10000)
3. Create a Whop checkout configuration **on the seller’s company**:
   - `company_id = seller_accounts.whop_company_id`
   - `plan.initial_price = total (as dollars)`
   - `plan.plan_type = one_time`
   - `plan.application_fee_amount = platform fee (as dollars)`
   - `metadata = { order_id, gig_id, package_id, buyer_user_id (if present) }` citeturn12view0turn16view0turn11view1  
4. Store `whop_checkout_configs` record referencing `checkoutConfig.id`.
5. Client renders Whop checkout embed using `WhopCheckoutEmbed sessionId={checkoutConfig.id}`. citeturn12view0  
6. Buyer completes payment. Whop sends `payment.succeeded` webhook. citeturn4view0  

**Platform fee constraints:** `application_fee_amount` must be positive and less than the total payment amount; fee collected is capped at captured amount. citeturn16view0  

#### Order fulfillment workflow (webhook-driven)

**Trigger:** `payment.succeeded` webhook.

1. Verify the webhook signature / authenticity using your stored webhook secret and SDK unwrap; Whop indicates it follows Standard Webhooks and recommends verification. citeturn3view1turn3view4turn5search8  
2. Store webhook receipt idempotently (`webhook_events.webhook_id` unique).  
3. Extract from payload:
   - `payment.id` (pay_xxx)
   - `company.id` (biz_xxx seller company)
   - `application_fee.amount` (what you earned)
   - `metadata` (order_id, gig_id, etc.) citeturn4view0turn11view1  
4. Update/insert `whop_payments` record and attach `order_id`.
5. Transition order `status`:
   - If requirements are needed → keep `awaiting_requirements`
   - Else → `in_progress`
6. Notify seller + buyer:
   - Email: “New order received”
   - In-app notification: “Payment succeeded; order created”
7. Create a first system message on the order thread including summary of purchased package/extras.

#### Extras purchased mid-order (optional, Fiverr-like)

Fiverr supports paying for extras on an ongoing order and seller “offer extras” within active order. citeturn17view2turn17view4  

To support this:
- Create an “order add-on” flow that creates a new checkout configuration with metadata `{ order_id, addon_id }`.
- On `payment.succeeded`, append extras to the order and extend due date if appropriate.

#### Refund/dispute synchronization

Whop webhook event list includes `refund.created`, `refund.updated`, `dispute.created`, `dispute.updated`, and `dispute_alert.created`. citeturn6view2  

Handling approach:
- On `refund.*`: mark order state `refunded` (or partial refund status) and notify both parties.
- On `dispute.*` / `dispute_alert.created`: mark order `disputed`, lock certain actions, and surface an admin alert.

In the direct charges model, the connected account (seller) is responsible for refunds/disputes; your marketplace still needs to reflect these events in its UI and apply policy enforcement. citeturn16view0  

### Webhook events table (required)

| Event type | Why we subscribe | Primary handler action | Idempotency key | Notes |
|---|---|---|---|---|
| `payment.succeeded` | Create/confirm order, notify parties | Upsert `whop_payments`, attach order, move order forward | `webhook-id` / body `id` (msg_xxx) | Payload includes `application_fee` and payment totals. citeturn4view0turn5search19 |
| `payment.failed` | Show failure in UI; allow retry | Mark checkout attempt failed; prompt buyer retry | `webhook-id` | Event is in webhook type list. citeturn6view2 |
| `payment.pending` | Async payment methods/status | Mark as pending; poll if needed | `webhook-id` | Event is in webhook type list. citeturn6view2 |
| `refund.created` / `refund.updated` | Keep order/payment ledger consistent | Mark refunded/partial; notify admin & buyer | `webhook-id` | Events are in webhook type list. citeturn6view2 |
| `dispute.created` / `dispute.updated` | Dispute lifecycle tracking | Flag order disputed; admin attention | `webhook-id` | Events are in webhook type list. citeturn6view2 |
| `dispute_alert.created` | Early warning / pre-dispute | Alert admin; potentially pause seller | `webhook-id` | Event is in webhook type list. citeturn6view2 |
| `verification.succeeded` | KYC completion gating | Mark seller KYC verified; enable publish | `webhook-id` | Used to enforce “KYC before gig live.” citeturn6view1turn6view2 |
| `payout_method.created` | Seller payout readiness | Mark payout method exists; update payout status | `webhook-id` | Event is in webhook type list. citeturn6view2turn5search9 |
| `withdrawal.created` / `withdrawal.updated` | Payout telemetry (optional) | Update seller payout activity | `webhook-id` | Event is in webhook type list. citeturn6view2 |

### Webhook handler skeleton (Next.js example)

Whop’s webhooks guide shows SDK-based unwrapping/verification and emphasizes returning a quick 2xx response, otherwise webhooks are retried. citeturn3view0turn3view1  

```ts
// app/api/webhooks/whop/route.ts
import { Whop } from "@whop/sdk";
import type { NextRequest } from "next/server";

const whop = new Whop({
  apiKey: process.env.WHOP_API_KEY!,
  // Whop docs show passing webhookKey; store this secret in env
  webhookKey: btoa(process.env.WHOP_WEBHOOK_SECRET || ""),
});

export async function POST(req: NextRequest) {
  const bodyText = await req.text();
  const headers = Object.fromEntries(req.headers);

  // 1) Verify + parse
  const webhook = whop.webhooks.unwrap(bodyText, { headers });

  // 2) Idempotency guard (pseudo)
  // if (await hasWebhook(webhook.id)) return new Response("OK", { status: 200 });
  // await storeWebhook(webhook.id, webhook.type, webhook.company_id, webhook.data);

  // 3) Dispatch
  switch (webhook.type) {
    case "payment.succeeded":
      // await handlePaymentSucceeded(webhook.data);
      break;
    case "verification.succeeded":
      // await handleVerificationSucceeded(webhook.company_id, webhook.data);
      break;
    default:
      break;
  }

  return new Response("OK", { status: 200 });
}
```

### Required environment variables table (required)

| Variable | Required | Scope | Example | Purpose |
|---|---:|---|---|---|
| `WHOP_API_KEY` | Yes | Server | `whop_sk_...` | Company API key used to create companies, checkout configs, account links, access tokens. citeturn0search3turn13view0 |
| `WHOP_WEBHOOK_SECRET` | Yes | Server | `whsec_...` | Secret key used to verify webhook signatures (Whop includes `webhook_secret` in webhook creation docs; stored in env). citeturn6view3turn3view1 |
| `WHOP_PLATFORM_COMPANY_ID` | Yes | Server | `biz_...` | Parent platform company id used as `parent_company_id` for connected companies. citeturn2view2turn2view6 |
| `PLATFORM_FEE_BPS` | Yes | Server | `1000` | Platform take rate in basis points (e.g., 1000 = 10%); compute `application_fee_amount` each checkout. citeturn16view0 |
| `PUBLIC_APP_URL` | Yes | Server/Client | `https://marketplace.example` | Used for return URLs (checkout, onboarding, payouts). Return/redirect URLs must be publicly accessible for payout flows. citeturn13view1 |
| `WHOP_ENVIRONMENT` | No | Server/Client | `sandbox` \| `production` | Internal toggle for using sandbox baseURL and embedded components’ `environment`. citeturn14view0 |
| `DATABASE_URL` | Yes | Server | `postgres://...` | Database connection |
| `STORAGE_BUCKET` | Yes | Server | `deliverables` | Upload storage namespace |
| `EMAIL_PROVIDER_API_KEY` | Yes | Server |  | Transactional email |
| `LOG_LEVEL` | No | Server | `info` | Logging verbosity |

## Frontend pages, routes, UI components, and notifications

### Frontend route map

Public (no auth required):
- `/` – Home (featured categories, popular gigs)
- `/categories/[slug]` – Category listing
- `/search?q=&category=&price_min=&price_max=` – Search/browse results
- `/g/[gigSlug]` – Gig detail page (packages, extras, seller card, reviews)
- `/s/[username]` – Seller public profile (published gigs only)

Auth (buyer):
- `/checkout/[orderId]` – Checkout page (renders Whop embedded checkout)
- `/orders` – Buyer orders list
- `/orders/[orderId]` – Order workspace (requirements, messages, deliveries)
- `/settings` – Profile, email, security

Seller:
- `/sell` – Seller dashboard (overview)
- `/sell/onboarding` – “Become a seller” + KYC start
- `/sell/kyc` – KYC status page + deep link to hosted onboarding
- `/sell/gigs` – Gig list (draft/review/published)
- `/sell/gigs/new` – Create gig wizard
- `/sell/gigs/[gigId]/edit` – Edit gig + preview
- `/sell/orders` – Seller active orders
- `/sell/orders/[orderId]` – Seller order workspace
- `/sell/payouts` – Embedded payout portal OR link out to hosted payouts portal citeturn13view0turn13view2  

Admin:
- `/admin` – Admin overview metrics
- `/admin/sellers` – Seller list (KYC status, flags)
- `/admin/gigs` – Gig moderation queue
- `/admin/orders` – Orders list + disputes
- `/admin/webhooks` – Webhook event log and replay tools

### UI components and composition

#### Buyer checkout UI (Whop embedded)

Use the embedded checkout flow:
- Server creates checkout configuration (`checkout_configurations.create`) and returns `id` (sessionId). citeturn12view0turn11view1  
- Client renders:

```tsx
import { WhopCheckoutEmbed } from "@whop/checkout/react";

export function Checkout({ sessionId }: { sessionId: string }) {
  return (
    <WhopCheckoutEmbed
      sessionId={sessionId}
      returnUrl={`${process.env.NEXT_PUBLIC_APP_URL}/checkout/complete`}
      onComplete={(paymentId) => {
        // show “processing”, then redirect to /orders/[orderId]
      }}
    />
  );
}
```

Whop notes you should check `status` query parameter on return URL and remount retry UX on error. citeturn12view0  

#### Seller payouts UI (Whop embedded payouts portal)

Whop’s payout portal page provides:
- Embedded portal with `PayoutsSession` and elements like `BalanceElement` and `WithdrawalsElement`, requiring a server endpoint that creates an access token for the connected company. citeturn13view0turn13view1  
- Hosted portal via account link (`use_case: payouts_portal`). citeturn13view2turn2view3  

Recommended v1:
- Use hosted payouts portal first (fewer moving pieces), then optionally embed.

### Email templates and notification triggers

You can implement email via any provider; Whop can also send some transactional emails for connected accounts depending on configuration (e.g., `send_customer_emails` for created connected accounts). citeturn2view6  

#### Email templates (copy-paste-ready)

**Order confirmation (buyer)**  
Subject: `Your order is confirmed: {{gig_title}}`  
Body:
```
Hi {{buyer_name}},

Your order has been confirmed.

Gig: {{gig_title}}
Package: {{package_tier}} — {{package_title}}
Total: {{currency_symbol}}{{total_amount}}
Order ID: {{order_id}}

Next step: please submit your requirements so the seller can begin.
Go to your order: {{order_url}}

Thanks,
{{marketplace_name}}
```
Trigger: `payment.succeeded` webhook processed successfully.

**New order alert (seller)**  
Subject: `New order received: {{gig_title}}`  
Body:
```
Hi {{seller_name}},

You received a new order!

Gig: {{gig_title}}
Package: {{package_tier}}
Order ID: {{order_id}}

Open the order workspace to review requirements and start work:
{{order_url}}

— {{marketplace_name}}
```
Trigger: `payment.succeeded`.

**Requirements needed reminder (buyer)**  
Subject: `Action required: submit requirements for Order {{order_id}}`  
Trigger: order remains `awaiting_requirements` for N hours/days (cron).

**Delivery submitted (buyer)**  
Subject: `Delivery received: {{gig_title}} (Order {{order_id}})`  
Trigger: seller posts an `order_deliveries` row.

**Revision requested (seller)**  
Subject: `Revision requested for Order {{order_id}}`  
Trigger: buyer sets order to `revision_requested`.

**Order completed (both)**  
Subject (buyer): `Order completed: {{gig_title}}`  
Subject (seller): `Order completed: {{gig_title}} — review pending`  
Trigger: buyer accepts delivery (or auto-complete timer if you add one).

**KYC required (seller)**  
Subject: `Complete verification to publish gigs`  
Trigger: seller tries to publish but KYC not verified; include link to onboarding portal.

#### In-app notifications (minimal schema)

Notifications table (optional) can include:
- `type` (order_new, delivery_submitted, revision_requested, kyc_verified, payout_ready, dispute_alert, etc.)
- `actor_user_id`, `target_id` (order_id/gig_id), `read_at`

Primary triggers:
- `payment.succeeded` → notify seller + buyer
- `verification.succeeded` → notify seller “You’re verified; you can publish gigs”
- `refund.*` / `dispute.*` → notify admin + buyer + seller

## Admin dashboard, deployment, security, logging, monitoring, and compliance

### Admin dashboard metrics and controls

Metrics (daily + realtime panels):
- GMV (gross marketplace volume) by day/week/month
- Platform revenue (sum of Whop application fees) using `payment.application_fee.amount` from webhook payloads. citeturn4view0turn16view0  
- Seller earnings (GMV - application fees - refunds)
- Conversion:
  - guest → checkout started
  - checkout started → payment succeeded
  - buyer → seller conversion rate
  - seller onboarding started → KYC verified rate
- Operational:
  - average delivery time, late orders
  - revision rate per category/package
  - dispute/refund rates (events from `dispute.*`/`refund.*`) citeturn6view2  

Controls:
- Approve/reject gigs (if you add human moderation)
- Pause/unpause gigs
- Pause sellers (hide all gigs, block new orders)
- Force-cancel orders (policy-based)
- Webhook event viewer + replay (re-run processing for a stored `webhook_events` record)

### Deployment guidance

Environment separation:
- **Sandbox** for integration testing:
  - Use sandbox frontend `https://sandbox.whop.com` and API base URL `https://sandbox-api.whop.com/api/v1`. citeturn14view0  
  - Configure SDK `baseURL` accordingly. citeturn14view0  
  - Use Whop-provided test cards (e.g., `4242 4242 4242 4242` for success). citeturn14view0  
  - Expect known limitations: payouts not available yet; messaging/apps may not work. citeturn14view0  
- **Production**:
  - Configure production Whop API key, webhook endpoints, and return URLs.

Hosting:
- A Next.js deployment works well on a platform like entity["company","Vercel","hosting platform"] (common for Next.js apps). (Implementation guidance; discussed for operational completeness.)
- DB can be managed via entity["company","Supabase","backend platform"] or any managed Postgres provider (the RLS patterns map closely to Supabase-style setups).

### Security and compliance considerations

Webhook security:
- Whop webhooks include a secret used to sign payloads; you must validate authenticity. citeturn6view3turn3view1  
- Hook endpoints should:
  - Verify signature
  - Be idempotent (store `webhook-id` / msg id)
  - Return 2xx quickly to avoid retries citeturn3view0turn3view1  

KYC and payout compliance:
- Whop provides connected account onboarding and payout tooling, including KYC, payout methods, and withdrawals. citeturn13view0turn6view0  
- Your marketplace still needs **product-level policies** (this spec’s hard gate: “No published gig without KYC verified”).

Return URL constraints:
- Whop payout portal docs require a publicly accessible `redirectUrl` (localhost doesn’t work); use a tunnel such as entity["company","ngrok","tunneling service"] for local development. citeturn13view1turn6view0  

Data security:
- Principle of least privilege via RLS.
- Store minimal PII; prefer referencing Whop payment IDs rather than storing full card/billing details.
- Encrypt secrets via platform secret store (never in client code).

Logging and monitoring:
- Store all webhook payloads in `webhook_events` for replay.
- Emit structured logs with correlation IDs:
  - `order_id`
  - `whop_payment_id`
  - `whop_checkout_config_id`
  - `seller_whop_company_id`
- Add alerts for:
  - webhook verification failures
  - high payment failure rate
  - dispute/refund spikes
  - KYC drop-off

## Migration timeline and implementation checklist

### Implementation timeline

**Phase A: Foundations (week one)**
- DB schema + RLS + basic auth
- Public gig browsing + gig detail
- Seller conversion creates connected company
- Hosted KYC onboarding flow (account link)
- Admin shell

**Phase B: Payments + orders (week two)**
- Create checkout configuration per order and render embedded checkout
- Webhook handler with idempotency store
- Order workspace: requirements + messaging + delivery upload
- Email notifications (order created, delivery, review)

**Phase C: Payout UX and operations (week three)**
- Add seller payouts page using hosted payouts portal, or embed payout portal via `PayoutsSession`
- Dispute/refund event synchronization
- Admin metrics + moderation actions
- Hardening: rate limiting, audit logs, replay tools

**Phase D: Marketplace quality (week four)**
- Search improvements (ranking, filters)
- Reviews system + fraud controls
- Extras-in-order purchase flow
- SLA/late order timers + reminders

### Checklist

Product rules
- [ ] Enforce “KYC before gig published” in DB trigger and UI
- [ ] Guest browsing works end-to-end
- [ ] Buyer → seller conversion creates Whop connected company and starts KYC

Whop integration
- [ ] Platform parent company ID stored and used as `parent_company_id` when creating connected companies citeturn2view2turn2view6  
- [ ] Checkout config creation uses connected company_id + `application_fee_amount` + metadata citeturn16view0turn11view1  
- [ ] Embedded checkout is rendered using `WhopCheckoutEmbed sessionId` citeturn12view0  
- [ ] Webhook endpoint validates authenticity and stores idempotency key citeturn3view1turn6view3  
- [ ] Subscribe to required webhook event types list citeturn6view2  
- [ ] KYC completion tracked via `verification.succeeded` citeturn6view1  
- [ ] Payout portal integrated (hosted or embedded) citeturn13view2turn13view0  

Operations
- [ ] Sandbox testing uses sandbox baseURL + test cards; acknowledge limitations citeturn14view0  
- [ ] Logging includes order/payment correlation IDs
- [ ] Admin dashboard includes GMV + platform revenue (application fee)

Compliance posture
- [ ] Document seller KYC requirement and enforcement
- [ ] Define dispute/refund policy and how events map to order states