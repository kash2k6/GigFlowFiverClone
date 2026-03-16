import { NextResponse } from 'next/server';
import Whop from '@whop/sdk';
import { createClient } from '@/lib/supabase/server';
import { getAppBaseUrl } from '@/lib/app-url';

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
 * Token endpoint for Whop embedded chat. Returns { token } with required scopes.
 * Chat elements call getToken() → fetch("/api/token") whenever they need to authenticate.
 * See: https://docs.whop.com/developer/guides/chat/authentication#token-endpoint
 *
 * Order: (1) Create Access Token with user_id, (2) company_id for sellers, (3) OAuth refresh as fallback.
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

    const apiKey = process.env.WHOP_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'Whop is not configured for chat' },
        { status: 503 }
      );
    }

    const whop = new Whop({ apiKey });

    // 1) Prefer Create Access Token with user_id — embedded Chat Element works best with this token type (per Whop docs)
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

    // 3) OAuth refresh fallback — embed may work better with Create Access Token above
    const clientId = process.env.WHOP_OAUTH_CLIENT_ID?.trim();
    const clientSecret = process.env.WHOP_OAUTH_CLIENT_SECRET?.trim();
    if (profile?.whop_refresh_token && clientId && clientSecret) {
      const redirectUri =
        process.env.NEXT_PUBLIC_WHOP_OAUTH_REDIRECT_URI?.trim() ||
        `${getAppBaseUrl()}/api/auth/callback/whop`;
      const tokenRes = await fetch('https://api.whop.com/oauth/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: 'Basic ' + Buffer.from(`${clientId}:${clientSecret}`).toString('base64'),
        },
        body: JSON.stringify({
          grant_type: 'refresh_token',
          refresh_token: profile.whop_refresh_token,
          client_id: clientId,
          ...(redirectUri && { redirect_uri: redirectUri }),
        }),
      });
      if (tokenRes.ok) {
        const tokens = await tokenRes.json();
        return NextResponse.json({ token: tokens.access_token });
      }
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
