import { NextRequest, NextResponse } from 'next/server';
import Whop from '@whop/sdk';
import { createClient, createAdminClient } from '@/lib/supabase/server';

/**
 * Ensure a Whop DM channel exists for this conversation (seller + buyer).
 * Returns the channel ID for use with Whop ChatElement. Creates the channel if missing.
 * See: https://docs.whop.com/api-reference/dm-channels/create-dm-channel
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: conversationId } = await params;
    // Use App API key for DM create if set (has dms:channel:manage); else Company API key
    const apiKey = process.env.WHOP_APP_API_KEY?.trim() || process.env.WHOP_API_KEY?.trim();
    if (!apiKey) {
      return NextResponse.json({ error: 'Whop not configured (set WHOP_API_KEY or WHOP_APP_API_KEY)' }, { status: 503 });
    }

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: conv } = await supabase
      .from('conversations')
      .select('id, buyer_user_id, seller_user_id, whop_channel_id')
      .eq('id', conversationId)
      .single();

    if (!conv || (conv.buyer_user_id !== user.id && conv.seller_user_id !== user.id)) {
      return NextResponse.json({ error: 'Conversation not found' }, { status: 404 });
    }

    if (conv.whop_channel_id) {
      return NextResponse.json({ channelId: conv.whop_channel_id });
    }

    if (!conv.buyer_user_id) {
      return NextResponse.json(
        { error: 'This conversation has no buyer. Whop chat is for buyer–seller conversations.', code: 'NO_BUYER' },
        { status: 400 }
      );
    }

    const admin = createAdminClient();
    const [
      { data: sellerAccount },
      { data: buyerProfile },
      { data: sellerProfile },
    ] = await Promise.all([
      admin.from('seller_accounts').select('whop_company_id').eq('user_id', conv.seller_user_id).single(),
      admin.from('profiles').select('email, whop_user_id').eq('user_id', conv.buyer_user_id).single(),
      admin.from('profiles').select('whop_user_id').eq('user_id', conv.seller_user_id).single(),
    ]);

    const whopUserIds: string[] = [];
    if (sellerProfile?.whop_user_id) whopUserIds.push(sellerProfile.whop_user_id);
    if (buyerProfile?.whop_user_id) whopUserIds.push(buyerProfile.whop_user_id);
    const buyerEmail = buyerProfile?.email?.trim();
    const withUserIds: string[] = [...whopUserIds];
    if (withUserIds.length < 2 && buyerEmail) withUserIds.push(buyerEmail);

    if (withUserIds.length < 2) {
      const message =
        whopUserIds.length === 0
          ? 'Both buyer and seller must link their Whop account in Account Settings to use live chat.'
          : 'Both users must link their Whop account in Account Settings to use live chat (one is still missing).';
      return NextResponse.json(
        { error: message, code: 'NEED_TWO_PARTICIPANTS' },
        { status: 400 }
      );
    }

    const companyId =
      sellerAccount?.whop_company_id && whopUserIds.length >= 2
        ? sellerAccount.whop_company_id
        : undefined;

    const whop = new Whop({ apiKey });
    try {
      const dmChannel = await whop.dmChannels.create({
        ...(companyId && { company_id: companyId }),
        with_user_ids: withUserIds,
        custom_name: 'Gig conversation',
      });

      await admin
        .from('conversations')
        .update({ whop_channel_id: dmChannel.id })
        .eq('id', conversationId);

      return NextResponse.json({ channelId: dmChannel.id });
    } catch (err: unknown) {
      console.error('[whop-channel] create DM failed', err);
      const errStr = typeof err === 'object' && err !== null ? JSON.stringify(err) : String(err);
      const isPermissionError = errStr.includes('dms:channel:manage');
      if (isPermissionError) {
        return NextResponse.json(
          {
            error: 'Whop API key is missing dms:channel:manage. Add it in Whop Dashboard → Developer → API Keys → your key → Permissions.',
            code: 'WHOP_KEY_PERMISSION',
          },
          { status: 502 }
        );
      }
      return NextResponse.json(
        { error: 'Could not create Whop chat channel. The buyer may need a Whop account, or your API key may need dms:channel:manage.' },
        { status: 502 }
      );
    }
  } catch (err) {
    console.error('[whop-channel]', err);
    return NextResponse.json({ error: 'Failed to get Whop channel' }, { status: 500 });
  }
}
