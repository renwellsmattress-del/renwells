import { NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { getCurrentSession } from '@/lib/auth/session';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orderNumber = searchParams.get('orderNumber')?.trim();
  const phone = searchParams.get('phone')?.trim();
  const mine = searchParams.get('mine');

  if (mine === '1') {
    const session = await getCurrentSession();
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const orders = await db.getOrders({ userId: session.userId });
    return NextResponse.json({ orders });
  }

  if (!orderNumber) {
    return NextResponse.json({ error: 'Order number is required.' }, { status: 400 });
  }

  const orders = await db.getOrders({ orderNumber });
  const order = orders[0];
  if (!order) {
    return NextResponse.json({ error: 'No order found with that order number.' }, { status: 404 });
  }

  const session = await getCurrentSession();
  const isOwner = session && order.user_id === session.userId;
  const phoneMatches =
    phone &&
    order.customer_phone.replace(/\D/g, '').slice(-10) ===
      phone.replace(/\D/g, '').slice(-10);

  if (!isOwner && !phoneMatches) {
    return NextResponse.json(
      { error: 'Please provide the matching phone number to track this order.' },
      { status: 403 }
    );
  }

  return NextResponse.json({ order });
}
