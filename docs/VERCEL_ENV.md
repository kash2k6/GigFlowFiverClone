# Vercel environment variables

Set these in [Vercel Dashboard](https://vercel.com) → your project → Settings → Environment Variables so production redirects and Whop OAuth use your live URL.

**Production URL:** `https://gig-flow-fiver-clone.vercel.app`

| Variable | Value (production) |
|----------|--------------------|
| `NEXT_PUBLIC_APP_URL` | `https://gig-flow-fiver-clone.vercel.app` |
| `NEXT_PUBLIC_WHOP_OAUTH_REDIRECT_URI` | `https://gig-flow-fiver-clone.vercel.app/api/auth/callback/whop` |

Apply to **Production** (and Preview if you want the same redirects there). After saving, redeploy so the new values are used.

In Whop Dashboard → Developer → your OAuth app → Redirect URIs, add:
`https://gig-flow-fiver-clone.vercel.app/api/auth/callback/whop`
