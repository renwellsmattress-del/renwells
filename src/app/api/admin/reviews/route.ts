import { NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { withStaffGuard } from '@/lib/auth/api-guard';

export async function PATCH(req: Request) {
  return withStaffGuard('reviews', async () => {
    const body = await req.json();
    if (!body.id) return NextResponse.json({ error: 'Review ID required' }, { status: 400 });
    await db.updateReview(body.id, {
      is_approved: body.is_approved,
      is_verified_purchase: body.is_verified_purchase,
    });
    return NextResponse.json({ ok: true });
  });
}

export async function DELETE(req: Request) {
  return withStaffGuard('reviews', async () => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Review ID required' }, { status: 400 });
    await db.deleteReview(id);
    return NextResponse.json({ ok: true });
  });
}
