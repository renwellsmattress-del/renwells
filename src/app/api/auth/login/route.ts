import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db/store';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createSupabaseServerClient, createSupabaseAdminClient } from '@/lib/supabase/server';
import { setSessionCookie } from '@/lib/auth/session';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(4),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Valid email and password are required.' }, { status: 400 });
    }

    const { email, password } = parsed.data;

    if (isSupabaseConfigured()) {
      const supabase = await createSupabaseServerClient();
      if (!supabase) {
        return NextResponse.json({ error: 'Supabase client unavailable.' }, { status: 500 });
      }
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        return NextResponse.json({ error: error?.message || 'Invalid credentials.' }, { status: 401 });
      }
      const admin = createSupabaseAdminClient();
      const { data: profile } = await (admin || supabase)
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .single();

      if (!profile || !profile.is_active) {
        return NextResponse.json({ error: 'Account is disabled or profile missing.' }, { status: 403 });
      }
      await setSessionCookie(profile);
      return NextResponse.json({ user: profile });
    }

    const profile = await db.authenticateLocalUser(email, password);
    if (!profile) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }
    await setSessionCookie(profile);
    return NextResponse.json({ user: profile });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Login failed.' },
      { status: 500 }
    );
  }
}
