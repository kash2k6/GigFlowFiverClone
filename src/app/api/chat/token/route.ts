import { NextResponse } from 'next/server';
import Whop from '@whop/sdk';
import { createClient } from '@/lib/supabase/server';

const CHAT_SCOPES = [
  'chat:read',
  'chat:message:create',
  'dms:read',
  'dms:message:manage',
  'dms:channel:manage',
  'support_chat:read',
  'support_chat:message:create',
] as const;

/**
 * Returns a short-lived Whop access token for embedding Whop Chat (ChatElement).
 * Whop docs: token can be OAuth OR from Create Access Token (company_id or user_id) — both work with embedded components.
 * Order: (1) OAuth refresh if we have whop_refresh_token, (2) Create token with user_id if we have whop_user_id, (3) Create token with company_id for sellers.
 * See: https://docs.whop.com/developer/guides/chat/authentication and https://docs.whop.com/api-reference/access-tokens/create-access-token
 */
export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('whop_refresh_token, whop_user_id')
      .eq('user_id', user.id)
      .single();

    // 1) OAuth: if we have a refresh token, get a new access token
    if (profile?.whop_refresh_token && process.env.WHOP_OAUTH_CLIENT_ID && process.env.WHOP_OAUTH_CLIENT_SECRET) {
      const redirectUri =
        process.env.NEXT_PUBLIC_WHOP_OAUTH_REDIRECT_URI ||
        `${process.env.NEXT_PUBLIC_APP_URL}/api/auth/callback/whop`;
      const tokenRes = await fetch('https://api.whop.com/oauth/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          grant_type: 'refresh_token',
          refresh_token: profile.whop_refresh_token,
          client_id: process.env.WHOP_OAUTH_CLIENT_ID,
          client_secret: process.env.WHOP_OAUTH_CLIENT_SECRET,
          redirect_uri: redirectUri,
        }),
      });
      if (tokenRes.ok) {
        const tokens = await tokenRes.json();
        return NextResponse.json({ token: tokens.access_token });
      }
    }

    const apiKey = process.env.WHOP_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Whop is not configured for chat' },
        { status: 503 }
      );
    }

    const whop = new Whop({ apiKey });

    // 2) Create Access Token with user_id (no OAuth needed) — works with embedded components per Whop docs
    if (profile?.whop_user_id?.trim()) {
      try {
        const { token } = await whop.accessTokens.create({
          user_id: profile.whop_user_id.trim(),
          scoped_actions: [...CHAT_SCOPES],
        });
        return NextResponse.json({ token });
      } catch {
        // API key may not have permission for this user; fall through to seller path
      }
    }

    // 3) Create Access Token with company_id for sellers (no OAuth needed)
    const { data: seller } = await supabase
      .from('seller_accounts')
      .select('whop_company_id')
      .eq('user_id', user.id)
      .single();

    if (seller?.whop_company_id) {
      const { token } = await whop.accessTokens.create({
        company_id: seller.whop_company_id,
        scoped_actions: [...CHAT_SCOPES],
      });
      return NextResponse.json({ token });
    }

    return NextResponse.json(
      { error: 'Link your Whop account in Account Settings to use live chat' },
      { status: 403 }
    );
  } catch (err) {
    console.error('[chat token]', err);
    return NextResponse.json({ error: 'Failed to create chat token' }, { status: 500 });
  }
}
