import { createClient as createSupabaseAdmin } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const STORAGE_KEY = 'whop_oauth_pkce';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  const cookieStore = await cookies();
  const storedRaw = cookieStore.get(STORAGE_KEY)?.value;
  cookieStore.delete(STORAGE_KEY);

  if (error) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/login?error=${error}`
    );
  }

  if (!code || !state || !storedRaw) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/login?error=invalid_callback`
    );
  }

  const stored = JSON.parse(storedRaw) as {
    codeVerifier: string;
    state: string;
    intent?: string;
    userId?: string;
  };
  if (state !== stored.state) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/login?error=invalid_state`
    );
  }

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const clientId = process.env.WHOP_OAUTH_CLIENT_ID;
  const clientSecret = process.env.WHOP_OAUTH_CLIENT_SECRET;
  const redirectUri =
    process.env.NEXT_PUBLIC_WHOP_OAUTH_REDIRECT_URI ||
    `${baseUrl}/api/auth/callback/whop`;

  if (!clientId || !clientSecret) {
    return NextResponse.redirect(new URL('/login?error=config', baseUrl));
  }

  const tokenRes = await fetch('https://api.whop.com/oauth/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      grant_type: 'authorization_code',
      code,
      redirect_uri: redirectUri,
      client_id: clientId,
      client_secret: clientSecret,
      code_verifier: stored.codeVerifier,
    }),
  });

  if (!tokenRes.ok) {
    return NextResponse.redirect(new URL('/login?error=token_exchange', baseUrl));
  }

  const tokens = await tokenRes.json();
  const accessToken = tokens.access_token;

  const userInfoRes = await fetch('https://api.whop.com/oauth/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  if (!userInfoRes.ok) {
    return NextResponse.redirect(new URL('/login?error=userinfo', baseUrl));
  }

  const userInfo = await userInfoRes.json();
  const email = userInfo.email;
  const name = userInfo.name || userInfo.preferred_username || email?.split('@')[0];

  if (!email) {
    return NextResponse.redirect(new URL('/login?error=no_email', baseUrl));
  }

  const supabaseAdmin = createSupabaseAdmin(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );

  // "Link Whop" flow: update existing user's profile and redirect to settings
  if (stored.intent === 'link' && stored.userId) {
    const { data: profile } = await supabaseAdmin
      .from('profiles')
      .select('user_id, email')
      .eq('user_id', stored.userId)
      .single();
    if (profile && profile.email?.toLowerCase() === email?.toLowerCase()) {
      await supabaseAdmin
        .from('profiles')
        .update({
          whop_user_id: userInfo.sub,
          whop_refresh_token: tokens.refresh_token ?? null,
          updated_at: new Date().toISOString(),
        })
        .eq('user_id', stored.userId);
      return NextResponse.redirect(new URL('/account/settings?whop_linked=1', baseUrl));
    }
    return NextResponse.redirect(new URL('/account/settings?error=whop_email_mismatch', baseUrl));
  }

  const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
  const existingUser = existingUsers?.users?.find((u) => u.email === email);

  let userId: string;

  if (existingUser) {
    userId = existingUser.id;
    await supabaseAdmin
      .from('profiles')
      .update({
        whop_user_id: userInfo.sub,
        whop_refresh_token: tokens.refresh_token ?? null,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', userId);
  } else {
    const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
      email,
      email_confirm: true,
      user_metadata: {
        full_name: name,
        whop_sub: userInfo.sub,
        avatar_url: userInfo.picture,
      },
    });
    if (createError || !newUser.user) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/login?error=create_user`
      );
    }
    userId = newUser.user.id;
  }

  const { data: linkData, error: linkError } = await supabaseAdmin.auth.admin.generateLink({
    type: 'magiclink',
    email,
  });

  if (linkError || !linkData?.properties?.action_link) {
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/login?error=link`
    );
  }

  return NextResponse.redirect(linkData.properties.action_link);
}
