import { NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { withStaffGuard } from '@/lib/auth/api-guard';

export async function POST(req: Request) {
  return withStaffGuard('coupons', async () => {
    const body = await req.json();
    if (!body.code || !body.discount_type || !body.discount_value) {
      return NextResponse.json(
        { error: 'Coupon code, discount type, and value are required.' },
        { status: 400 }
      );
    }
    const coupon = await db.upsertCoupon(body);
    return NextResponse.json({ coupon });
  });
}

export async function DELETE(req: Request) {
  return withStaffGuard('coupons', async () => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Coupon ID required' }, { status: 400 });
    await db.deleteCoupon(id);
    return NextResponse.json({ ok: true });
  });
}
