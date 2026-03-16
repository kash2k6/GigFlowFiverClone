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

Per [Whop Chat Authentication](https://docs.whop.com/developer/guides/chat/authentication) and [Create access token](https://docs.whop.com/api-reference/access-tokens/create-access-token): the token endpoint can return **either** an OAuth access token **or** a token from Create Access Token (API key + `company_id` or `user_id`). Both work with embedded components — **OAuth is not required** when we can issue a token via the API.

We use `/api/chat/token` in this order:

1. **OAuth refresh** — if profile has `whop_refresh_token`, return a fresh OAuth access token.
2. **Create Access Token with `user_id`** — if profile has `whop_user_id`, call the API with API key + `user_id` and chat scopes; **no OAuth needed**.
3. **Create Access Token with `company_id`** — for sellers with `whop_company_id`; **no OAuth needed**.

So once a user has `whop_user_id` (e.g. from linking once or from another flow), we can issue a chat token without OAuth. Sellers with `whop_company_id` always get a company-scoped token without linking.

Required scopes for chat: `chat:read`, `chat:message:create`, `dms:read`, `dms:message:manage`, `dms:channel:manage`.

- Whop OAuth callback at `/api/auth/callback/whop` stores `whop_refresh_token` and `whop_user_id` (link flow at `/api/auth/whop/link`).
- If the API key does not have permission to create a token for a given `user_id`, we fall back to seller company token or 403.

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
| Token                    | OAuth refresh, or Create Access Token (user_id or company_id) — OAuth not required when we have whop_user_id or company |
| Channel ID (DM)          | API exists; both users need Whop identity for DMs |
| Frontend ChatElement     | Ready; WhopChatEmbed in ChatPanel |

Refs: [Chat quickstart](https://docs.whop.com/developer/guides/chat/quickstart), [Chat authentication](https://docs.whop.com/developer/guides/chat/authentication), [Chat element](https://docs.whop.com/developer/guides/chat/chat-element).
