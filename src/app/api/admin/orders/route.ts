import { NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { withStaffGuard } from '@/lib/auth/api-guard';

export async function PATCH(req: Request) {
  return withStaffGuard('orders', async () => {
    const body = await req.json();
    if (!body.id) {
      return NextResponse.json({ error: 'Order ID is required.' }, { status: 400 });
    }
    const existing = await db.getOrderById(body.id);
    if (!existing) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }

    const updated = await db.updateOrder(body.id, {
      order_status: body.order_status,
      payment_status: body.payment_status,
      tracking_number: body.tracking_number,
      courier_name: body.courier_name,
      notes: body.notes,
    });

    if (
      body.payment_status === 'paid' &&
      existing.payment_status !== 'paid' &&
      existing.payment_method !== 'razorpay'
    ) {
      await db.recordPaymentTransaction({
        order_id: existing.id,
        gateway: existing.payment_method,
        gateway_order_id: existing.order_number,
        gateway_payment_id: existing.manual_payment_ref || 'MANUAL_CONFIRMED',
        amount: existing.total_amount,
        currency: 'INR',
        status: 'manual_admin_verified',
        method: existing.payment_method,
        verified_by_server: true,
      });
    }

    return NextResponse.json({ order: updated });
  });
}
