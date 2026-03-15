import { NextResponse } from 'next/server';
import Whop from '@whop/sdk';
import { createClient } from '@/lib/supabase/server';

/**
 * Returns a short-lived Whop access token for embedding Whop Chat (ChatElement).
 * Prefers user OAuth token (from whop_refresh_token) so both buyer and seller
 * can chat. Falls back to company-scoped token for sellers without linked Whop.
 * See: https://docs.whop.com/developer/guides/chat/chat-element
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
      .select('whop_refresh_token')
      .eq('user_id', user.id)
      .single();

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
        { error: 'Link your Whop account in settings to use chat, or Whop is not configured' },
        { status: 503 }
      );
    }

    const { data: seller } = await supabase
      .from('seller_accounts')
      .select('whop_company_id')
      .eq('user_id', user.id)
      .single();

    if (!seller?.whop_company_id) {
      return NextResponse.json(
        { error: 'Link your Whop account in Account Settings to use live chat' },
        { status: 403 }
      );
    }

    const whop = new Whop({ apiKey });
    const { token } = await whop.accessTokens.create({
      company_id: seller.whop_company_id,
      scoped_actions: ['chat:read', 'chat:message:create', 'dms:read', 'dms:message:manage', 'dms:channel:manage'],
    });

    return NextResponse.json({ token });
  } catch (err) {
    console.error('[chat token]', err);
    return NextResponse.json({ error: 'Failed to create chat token' }, { status: 500 });
  }
}
