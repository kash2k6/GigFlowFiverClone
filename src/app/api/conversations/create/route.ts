import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { sellerUserId, buyerUserId, gigId } = body as { sellerUserId?: string; buyerUserId?: string; gigId?: string };

    if (buyerUserId) {
      const { data: seller } = await supabase
        .from('seller_accounts')
        .select('id')
        .eq('user_id', user.id)
        .single();
      if (!seller) {
        return NextResponse.json({ error: 'Not a seller' }, { status: 403 });
      }
      if (user.id === buyerUserId) {
        return NextResponse.json({ error: 'Cannot message yourself' }, { status: 400 });
      }

      const { data: existing } = await supabase
        .from('conversations')
        .select('id')
        .eq('buyer_user_id', buyerUserId)
        .eq('seller_user_id', user.id)
        .is('gig_id', gigId || null)
        .single();

      if (existing) {
        return NextResponse.json({ conversationId: existing.id });
      }

      const { data: conv, error } = await supabase
        .from('conversations')
        .insert({
          buyer_user_id: buyerUserId,
          seller_user_id: user.id,
          gig_id: gigId || null,
        })
        .select('id')
        .single();

      if (error) {
        if (error.code === '23505') {
          const { data: retry } = await supabase
            .from('conversations')
            .select('id')
            .eq('buyer_user_id', buyerUserId)
            .eq('seller_user_id', user.id)
            .is('gig_id', gigId || null)
            .single();
          if (retry) return NextResponse.json({ conversationId: retry.id });
        }
        console.error('[conversations create]', error);
        return NextResponse.json({ error: 'Failed to create conversation' }, { status: 500 });
      }
      return NextResponse.json({ conversationId: conv!.id });
    }

    if (!sellerUserId) {
      return NextResponse.json({ error: 'Missing sellerUserId or buyerUserId' }, { status: 400 });
    }

    if (user.id === sellerUserId) {
      return NextResponse.json({ error: 'Cannot message yourself' }, { status: 400 });
    }

    const { data: existing } = await supabase
      .from('conversations')
      .select('id')
      .eq('buyer_user_id', user.id)
      .eq('seller_user_id', sellerUserId)
      .is('gig_id', gigId || null)
      .single();

    if (existing) {
      return NextResponse.json({ conversationId: existing.id });
    }

    const { data: conv, error } = await supabase
      .from('conversations')
      .insert({
        buyer_user_id: user.id,
        seller_user_id: sellerUserId,
        gig_id: gigId || null,
      })
      .select('id')
      .single();

    if (error) {
      if (error.code === '23505') {
        const { data: retry } = await supabase
          .from('conversations')
          .select('id')
          .eq('buyer_user_id', user.id)
          .eq('seller_user_id', sellerUserId)
          .is('gig_id', gigId || null)
          .single();
        if (retry) return NextResponse.json({ conversationId: retry.id });
      }
      console.error('[conversations create]', error);
      return NextResponse.json({ error: 'Failed to create conversation' }, { status: 500 });
    }

    return NextResponse.json({ conversationId: conv!.id });
  } catch (err) {
    console.error('[conversations create]', err);
    return NextResponse.json({ error: 'Failed to create conversation' }, { status: 500 });
  }
}
