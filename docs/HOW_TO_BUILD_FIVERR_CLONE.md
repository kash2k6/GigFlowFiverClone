# How to Build a Fiverr Clone with Next.js, Supabase, and Whop

If you want to build a Fiverr-style marketplace, you need more than a landing page and a payment button. You need seller onboarding, identity checks, discovery, checkout, order management, payouts, and admin moderation.

This article walks through how I built that system using my GigFlow codebase:

- **Frontend:** Next.js App Router + React + Tailwind
- **Backend:** Next.js route handlers + Supabase
- **Database:** Postgres + RLS + SQL migrations
- **Payments + seller payouts:** Whop Connect + embedded checkout/components

This is a practical "how to build a Fiverr clone" guide based on what is actually implemented in this repo.

---

## What I built

At a high level, GigFlow supports:

- Public service discovery (`/`, `/search`, `/categories/[slug]`, `/g/[slug]`)
- Buyer and seller accounts
- "Become a seller" onboarding + KYC flow (`/sell/onboarding`, `/sell/kyc`)
- Gig/package/extras setup (`/sell/gigs`, `/sell/gigs/new`, `/sell/gigs/[id]/edit`)
- Embedded checkout and order creation
- Full order lifecycle (requirements -> in progress -> delivery -> revision/completion)
- Seller dashboard + payout and withdrawal support
- Admin moderation and operations (`/admin/...`)

If you are building a Fiverr-style platform, this gives you the key marketplace infrastructure: seller onboarding, money movement, and order operations.

---

## 1) Project structure and stack

The repo is a Next.js app (`next@16`, `react@19`) with Whop and Supabase SDKs:

- `@supabase/supabase-js`
- `@whop/sdk`
- `@whop/checkout`
- `@whop/embedded-components-react-js`

Main app code lives in `src/app`, with route handlers in `src/app/api`.

---

## 2) Data model: sellers, gigs, orders, and payments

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

That means sellers cannot publish until KYC is verified, even if UI checks are bypassed.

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

## 4) Discovery and seller pages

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

This is the backbone for a Fiverr-style marketplace where buyers and sellers collaborate after payment.

---

## 7) Payouts and withdrawals for sellers

Sellers can access payout functionality from the seller dashboard:

- `src/app/sell/dashboard/page.tsx`
- `src/components/sell/SellPayoutsProvider.tsx`
- `src/app/api/sell/payouts-token/route.ts`
- `src/app/api/sell/withdraw/route.ts`

The app issues a Whop access token for the seller's company and wraps dashboard UI in `PayoutsSession` so payout components can run in-app.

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

For Fiverr-style products, this matters because trust and abuse prevention become critical once money and seller reputation are involved.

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

## 10) How this maps to a true Fiverr clone

This repo already solves major Fiverr-like infrastructure:

- Seller onboarding
- KYC + payout readiness
- Real payment rails
- Buyer checkout and order creation
- Seller dashboards
- Admin tooling and moderation

If I wanted to make it even closer to Fiverr, I'd add:

1. **Custom offers and quote negotiation** before checkout
2. **Milestones and partial deliveries** for larger projects
3. **Stronger ranking/relevancy search** for marketplace discovery
4. **Dispute center UX** with clearer buyer/seller resolution flows
5. **Advanced seller analytics** (impressions, clicks, conversion, repeat buyers)

But the hard part (identity, payouts, order/payment architecture, and platform governance) is already in place.

---

## Final thoughts

Building a Fiverr-style platform is not mostly a UI problem. It is a systems problem:

- payment safety
- seller identity/compliance
- order/state transitions
- payout reliability
- moderation controls

This codebase gives you a strong foundation to ship a Fiverr-style marketplace quickly. From here, you can focus on better discovery, conversion, and seller tooling.

