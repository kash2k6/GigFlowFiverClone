# How I Built a Patreon-Style Creator Platform with Next.js, Supabase, and Whop

If you want to build a Patreon-style app, you need more than a landing page and a payment button. You need creator onboarding, identity checks, discovery, checkout, order management, payouts, and admin moderation.

This article walks through how I built that system using my GigFlow codebase:

- **Frontend:** Next.js App Router + React + Tailwind
- **Backend:** Next.js route handlers + Supabase
- **Database:** Postgres + RLS + SQL migrations
- **Payments + creator payouts:** Whop Connect + embedded checkout/components

This is the same style of build as a "Patreon clone" guide, but based on what is actually implemented in this repo.

---

## What I built

At a high level, GigFlow supports:

- Public creator/service discovery (`/`, `/search`, `/categories/[slug]`, `/g/[slug]`)
- Buyer and seller accounts
- "Become a seller" onboarding + KYC flow (`/sell/onboarding`, `/sell/kyc`)
- Gig/package/extras setup (`/sell/gigs`, `/sell/gigs/new`, `/sell/gigs/[id]/edit`)
- Embedded checkout and order creation
- Full order lifecycle (requirements -> in progress -> delivery -> revision/completion)
- Seller dashboard + payout and withdrawal support
- Admin moderation and operations (`/admin/...`)

If you are building a Patreon-style platform, this gives you the key monetization infrastructure: onboarding, money movement, and creator tooling.

---

## 1) Project structure and stack

The repo is a Next.js app (`next@16`, `react@19`) with Whop and Supabase SDKs:

- `@supabase/supabase-js`
- `@whop/sdk`
- `@whop/checkout`
- `@whop/embedded-components-react-js`

Main app code lives in `src/app`, with route handlers in `src/app/api`.

---

## 2) Data model: creators, gigs, orders, and payments

The core schema is in:

- `supabase/migrations/20250311000000_initial_schema.sql`

Key tables:

- `profiles`
- `seller_accounts` (stores `whop_company_id`, `kyc_status`)
- `gigs`, `gig_packages`, `gig_extras`
- `orders`, `order_requirements`, `order_deliveries`, `order_messages`
- `reviews`
- `whop_checkout_configs`, `whop_payments`, `webhook_events`

It also includes enum types (`kyc_status`, `gig_status`, `order_status`) and RLS policies.

One of the most important rules is enforced in SQL:

```sql
create trigger trg_enforce_kyc_before_gig_publish
before insert or update of status
on public.gigs
for each row
execute function public.enforce_kyc_before_gig_publish();
```

That means creators cannot publish until KYC is verified, even if UI checks are bypassed.

---

## 3) Seller onboarding and KYC with Whop

When a user clicks become-a-seller, the backend:

1. Creates/retrieves a seller record
2. Creates a connected Whop company
3. Saves `whop_company_id` in `seller_accounts`
4. Redirects the seller into Whop onboarding

Implementation:

- `src/app/api/sell/onboard/route.ts`

Core flow:

```ts
const company = await whop.companies.create({
  email: user.email,
  title: profile?.display_name || "Seller",
  parent_company_id: process.env.WHOP_PLATFORM_COMPANY_ID,
  metadata: { internal_user_id: user.id },
});

await supabaseAdmin.from("seller_accounts").insert({
  user_id: user.id,
  whop_company_id: company.id,
  kyc_status: "unstarted",
});
```

KYC status is synced in:

- `src/app/api/sell/kyc/sync/route.ts`

And enforced in seller UX:

- `src/app/sell/kyc/page.tsx`
- `src/app/sell/gigs/new/page.tsx`
- `src/app/sell/gigs/page.tsx`

---

## 4) Discovery and creator pages

Public discovery pages are implemented with server components querying Supabase:

- Home: `src/app/page.tsx`
- Search: `src/app/search/page.tsx`
- Gig detail: `src/app/g/[slug]/page.tsx`
- Seller profile: `src/app/s/[username]/page.tsx`

The gig detail page includes:

- Package tiers
- Extras
- Ratings and review summaries
- Seller-level metadata

Main client renderer:

- `src/components/gig/GigDetailClient.tsx`

---

## 5) Checkout flow (Whop embedded checkout)

Checkout is handled from the gig page slideout:

- `src/components/gig/OrderOptionsSlideOut.tsx`

Flow:

1. Buyer selects package + extras
2. Client calls `/api/checkout/create`
3. Backend creates a Whop checkout configuration
4. UI mounts `<WhopCheckoutEmbed sessionId={...} />`
5. On completion, UI calls `/api/checkout/confirm` to create the local order

APIs:

- `src/app/api/checkout/create/route.ts`
- `src/app/api/checkout/confirm/route.ts`

Checkout creation example:

```ts
const checkoutConfig = await client.checkoutConfigurations.create({
  mode: "payment",
  plan: {
    company_id: seller.whop_company_id,
    currency: "usd",
    initial_price: totalDollars,
    plan_type: "one_time",
    title: productTitle,
  },
  metadata: {
    gig_id: gig.id,
    package_id: packageId,
    quantity: String(quantity ?? 1),
    buyer_user_id: user?.id ?? "",
  },
});
```

After return, `/checkout/complete` handles finalization:

- `src/app/checkout/complete/page.tsx`
- `src/components/checkout/CheckoutCompleteHandler.tsx`

---

## 6) Order lifecycle (from requirements to completion)

This repo implements the lifecycle endpoints directly:

- Submit requirements: `src/app/api/orders/[id]/requirements/route.ts`
- Seller delivery: `src/app/api/orders/[id]/deliver/route.ts`
- Request revision: `src/app/api/orders/[id]/request-revision/route.ts`
- Accept delivery: `src/app/api/orders/[id]/accept-delivery/route.ts`

Statuses used in the DB enum:

- `awaiting_requirements`
- `in_progress`
- `delivered`
- `revision_requested`
- `completed`

This is the backbone for a creator monetization platform where buyers and creators collaborate after payment.

---

## 7) Payouts and withdrawals for creators

Creators can access payout functionality from the seller dashboard:

- `src/app/sell/dashboard/page.tsx`
- `src/components/sell/SellPayoutsProvider.tsx`
- `src/app/api/sell/payouts-token/route.ts`
- `src/app/api/sell/withdraw/route.ts`

The app issues a Whop access token for the creator's company and wraps dashboard UI in `PayoutsSession` so payout components can run in-app.

---

## 8) Admin dashboard and moderation

Admin routes include:

- `src/app/admin/(dashboard)/gigs/page.tsx`
- `src/app/admin/(dashboard)/orders/page.tsx`
- `src/app/admin/(dashboard)/sellers/page.tsx`
- `src/app/admin/(dashboard)/disputes/page.tsx`
- `src/app/admin/(dashboard)/webhooks/page.tsx`

And moderation APIs such as:

- `src/app/api/admin/gigs/[id]/approve/route.ts`
- `src/app/api/admin/gigs/[id]/reject/route.ts`

For Patreon-style products, this matters because trust and abuse prevention become critical once money and creator reputation are involved.

---

## 9) Environment configuration

For deployment, these env vars are critical:

- `WHOP_API_KEY`
- `WHOP_PLATFORM_COMPANY_ID`
- `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_APP_URL`

The repo already includes environment guidance in:

- `docs/VERCEL_ENV.md`
- `docs/WHOP_CHAT_SETUP.md`

---

## 10) How this maps to a true Patreon clone

This repo already solves major Patreon-like infrastructure:

- Creator onboarding
- KYC + payout readiness
- Real payment rails
- Member/customer transactions
- Creator dashboards
- Admin tooling

If I wanted to make it even closer to Patreon, I'd add:

1. **Recurring memberships** (monthly/yearly tiers instead of one-time packages)
2. **Creator post feed** (locked content by tier)
3. **Member-only communities** (chat/posts per tier)
4. **Churn + retention analytics**
5. **Tier upgrade/downgrade management**

But the hard part (identity, payouts, order/payment architecture, and platform governance) is already in place.

---

## Final thoughts

Building a Patreon-style platform is not mostly a UI problem. It is a systems problem:

- payment safety
- creator identity/compliance
- order/state transitions
- payout reliability
- moderation controls

This codebase gives you a strong foundation to ship creator monetization products quickly. If you want, you can now layer recurring subscription tiers and content gating on top of the same architecture.

