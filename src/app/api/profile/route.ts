import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// Username: 3-30 chars, lowercase letters, numbers, underscores, hyphens
const USERNAME_REGEX = /^[a-z0-9_-]{3,30}$/;

export async function PATCH(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  const { display_name, username, bio, skills } = body;

  const updates: Record<string, unknown> = {};
  if (display_name !== undefined) {
    const v = String(display_name).trim();
    if (v.length > 100) {
      return NextResponse.json({ error: 'Display name too long' }, { status: 400 });
    }
    updates.display_name = v || null;
  }

  if (username !== undefined) {
    const v = String(username).trim().toLowerCase();
    if (!v) {
      updates.username = null;
    } else {
      if (!USERNAME_REGEX.test(v)) {
        return NextResponse.json(
          { error: 'Username must be 3–30 characters: letters, numbers, underscores, or hyphens' },
          { status: 400 }
        );
      }
      const { data: existing } = await supabase
        .from('profiles')
        .select('user_id')
        .eq('username', v)
        .single();
      if (existing && existing.user_id !== user.id) {
        return NextResponse.json({ error: 'Username is already taken' }, { status: 409 });
      }
      updates.username = v;
    }
  }

  if (bio !== undefined) {
    const v = typeof bio === 'string' ? bio.trim() : '';
    if (v.length > 2000) {
      return NextResponse.json({ error: 'About me is too long (max 2000 characters)' }, { status: 400 });
    }
    updates.bio = v || null;
  }

  if (skills !== undefined) {
    const arr = Array.isArray(skills)
      ? skills.map((s) => String(s).trim()).filter(Boolean)
      : typeof skills === 'string'
        ? skills.split(',').map((s) => s.trim()).filter(Boolean)
        : [];
    if (arr.length > 20) {
      return NextResponse.json({ error: 'Maximum 20 skills' }, { status: 400 });
    }
    updates.skills = arr;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ ok: true });
  }

  updates.updated_at = new Date().toISOString();

  const { error } = await supabase
    .from('profiles')
    .update(updates)
    .eq('user_id', user.id);

  if (error) {
    console.error('Profile update error:', error);
    return NextResponse.json({ error: 'Failed to update profile' }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
