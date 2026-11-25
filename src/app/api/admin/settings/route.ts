import { NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { withStaffGuard } from '@/lib/auth/api-guard';

export async function POST(req: Request) {
  const body = await req.json();
  const section = body.section === 'seo' ? 'seo' : 'general';
  return withStaffGuard(section === 'seo' ? 'seo' : 'settings', async () => {
    const settings = await db.updateSettings(section, body.value || {});
    return NextResponse.json({ settings });
  });
}
