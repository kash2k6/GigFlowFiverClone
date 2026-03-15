# Whop Chat Setup

What’s needed to use [Whop’s embedded chat](https://docs.whop.com/developer/guides/chat/quickstart) in this app.

## 1. Install the SDK (with Chat support)

The quickstart uses `ChatElement`, `ChatSession`, and `Elements` from the embedded components:

```bash
npm install @whop/embedded-components-react-js @whop/embedded-components-vanilla-js
```

- **Current:** We use `0.0.13-beta.10`, which exports **Chat** (`ChatElement`, `ChatSession`, `DmsListElement`). The app uses them in `WhopChatEmbed` and `ChatPanel`.
- **Stable:** When a stable release includes Chat, you can switch back to `^0.0.x`.

```tsx
import { ChatElement, ChatSession, Elements } from "@whop/embedded-components-react-js";
import { loadWhopElements } from "@whop/embedded-components-vanilla-js";
```

## 2. Authentication (token endpoint)

Chat needs a **user** identity, not just a company. Per [Whop Chat Authentication](https://docs.whop.com/developer/guides/chat/authentication):

- **Option A – SDK OAuth:** User signs in with Whop; SDK manages tokens.
- **Option B – Bring your own tokens:** Your backend exposes an endpoint that returns a valid **OAuth access token** for the current user (with the scopes below). The chat UI calls `getToken()` → `fetch("/api/token")` and uses `data.token`.

Required OAuth scopes for chat:

- `openid`, `profile`, `email`
- `chat:message:create`, `chat:read`
- `dms:read`, `dms:message:manage`, `dms:channel:manage`
- `support_chat:read`, `support_chat:message:create`

We currently have:

- `/api/chat/token`: (1) **User OAuth** — if profile has `whop_refresh_token`, we return a fresh OAuth access token (user sees Whop once when linking). (2) **Create Access Token** — for sellers with `whop_company_id`, we call [Create access token](https://docs.whop.com/api-reference/access-tokens/create-access-token) with API key + `company_id`; **sellers never see "Whop" for chat**.
- Whop OAuth callback at `/api/auth/callback/whop` persists `whop_refresh_token` and `whop_user_id` on profiles (link flow at `/api/auth/whop/link`) for “bring your own tokens.”

**Avoiding "Whop" in the UI:** Sellers get a token via Create Access Token (API key + company_id) only — they never see Whop for chat. Buyers need to link Whop once (OAuth) to get a user identity in DMs; Whop has no API to create a user by email and then call Create Access Token with user_id without that user having a Whop identity.

We have implemented the above: link flow, profile storage, and `/api/chat/token`; the frontend calls it in `getToken()` for `ChatSession`.

## 3. Create a Whop DM channel

To show a conversation in Whop chat you need a **channel ID** (e.g. a DM channel).

- We have `GET /api/conversations/[id]/whop-channel`, which calls [Create DM channel](https://docs.whop.com/api-reference/dm-channels/create-dm-channel) with:
  - `company_id`: seller’s Whop company
  - `with_user_ids`: `[buyerEmail]` (Whop accepts email, username, or user ID)

If the buyer has no Whop account (or the email doesn’t match a Whop user), the API returns an error and we return **502**. So for Whop chat to work, **both** buyer and seller need to be identifiable in Whop (e.g. Whop accounts linked to the same emails).

## 4. Display the chat

Once you have:

- A token endpoint that returns a **user** OAuth token (see §2), and  
- A `channelId` (from §3),

you can render Whop chat as in the quickstart:

```tsx
const elements = loadWhopElements();

async function getToken() {
  const response = await fetch("/api/token");  // or /api/chat/token
  const data = await response.json();
  return data.token;
}

<Elements elements={elements}>
  <ChatSession token={getToken}>
    <ChatElement
      options={{ channelId: "chat_XXXXXXXXXXXXXX" }}
      style={{ height: "100dvh", width: "100%" }}
    />
  </ChatSession>
</Elements>
```

When token and channelId are available (user linked or seller company + both sides with Whop identity), the embed is used; otherwise the app falls back to Supabase messages.

## Summary

| Requirement              | Status |
|--------------------------|--------|
| SDK with ChatElement     | Using 0.0.13-beta+ with Chat |
| Token                    | User OAuth (refresh) or Create Access Token (company_id) for sellers |
| Channel ID (DM)          | API exists; both users need Whop identity for DMs |
| Frontend ChatElement     | Ready; WhopChatEmbed in ChatPanel |

Refs: [Chat quickstart](https://docs.whop.com/developer/guides/chat/quickstart), [Chat authentication](https://docs.whop.com/developer/guides/chat/authentication), [Chat element](https://docs.whop.com/developer/guides/chat/chat-element).
