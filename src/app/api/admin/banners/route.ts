import { NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { withStaffGuard } from '@/lib/auth/api-guard';

export async function POST(req: Request) {
  return withStaffGuard('banners', async () => {
    const body = await req.json();
    if (!body.title || !body.image_url) {
      return NextResponse.json({ error: 'Banner title and image URL required.' }, { status: 400 });
    }
    const banner = await db.upsertBanner(body);
    return NextResponse.json({ banner });
  });
}

export async function DELETE(req: Request) {
  return withStaffGuard('banners', async () => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Banner ID required' }, { status: 400 });
    await db.deleteBanner(id);
    return NextResponse.json({ ok: true });
  });
}
