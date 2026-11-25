import crypto from 'crypto';
import { cookies } from 'next/headers';
import type { Profile, UserRole } from '@/types/database';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createSupabaseAdminClient, createSupabaseServerClient } from '@/lib/supabase/server';
import { hasModulePermission, isStaffRole, type AdminModule } from './rbac';

const COOKIE_NAME = 'renwells_session';

function getSessionSecret(): string {
  return (
    process.env.AUTH_SESSION_SECRET ||
    'renwells-local-dev-secret-change-before-production-use'
  );
}

export interface SessionPayload {
  userId: string;
  email: string;
  fullName: string;
  role: UserRole;
  exp: number;
}

export function signSessionToken(payload: Omit<SessionPayload, 'exp'>): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const data = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(data)
    .digest('base64url');
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const [data, sig] = token.split('.');
    if (!data || !sig) return null;
    const expected = crypto
      .createHmac('sha256', getSessionSecret())
      .update(data)
      .digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return null;
    }
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf-8')) as SessionPayload;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function setSessionCookie(profile: Pick<Profile, 'id' | 'email' | 'full_name' | 'role'>) {
  const token = signSessionToken({
    userId: profile.id,
    email: profile.email,
    fullName: profile.full_name,
    role: profile.role,
  });
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getCurrentSession(): Promise<SessionPayload | null> {
  // 1. Check Supabase Auth if configured
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createSupabaseServerClient();
      if (supabase) {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (user) {
          const admin = createSupabaseAdminClient();
          const { data: profile } = await (admin || supabase)
            .from('profiles')
            .select('id, email, full_name, role, is_active')
            .eq('id', user.id)
            .single();
          if (profile && profile.is_active) {
            return {
              userId: profile.id,
              email: profile.email,
              fullName: profile.full_name,
              role: profile.role as UserRole,
              exp: Date.now() + 3600_000,
            };
          }
        }
      }
    } catch {
      // Fall through to signed cookie session if needed
    }
  }

  // 2. Signed HTTP-only cookie session
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function requireStaffSession(module?: AdminModule): Promise<SessionPayload> {
  const session = await getCurrentSession();
  if (!session || !isStaffRole(session.role)) {
    throw new Error('UNAUTHORIZED');
  }
  if (module && !hasModulePermission(session.role, module)) {
    throw new Error('FORBIDDEN');
  }
  return session;
}
