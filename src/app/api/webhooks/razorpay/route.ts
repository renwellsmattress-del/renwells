import { NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { verifyRazorpayWebhookSignature } from '@/lib/razorpay';

export async function POST(req: Request) {
  try {
    const signature = req.headers.get('x-razorpay-signature') || '';
    const rawBody = await req.text();

    if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
      return NextResponse.json({ error: 'Invalid webhook signature.' }, { status: 401 });
    }

    const event = JSON.parse(rawBody) as {
      event: string;
      payload?: {
        payment?: {
          entity?: {
            id?: string;
            order_id?: string;
            amount?: number;
            method?: string;
            status?: string;
          };
        };
      };
    };

    const payment = event.payload?.payment?.entity;
    const rpOrderId = payment?.order_id;
    if (!rpOrderId) {
      return NextResponse.json({ received: true });
    }

    const order = await db.findOrderByRazorpayOrderId(rpOrderId);
    if (!order) {
      return NextResponse.json({ received: true });
    }

    if (event.event === 'payment.captured' || event.event === 'order.paid') {
      if (order.payment_status !== 'paid') {
        await db.updateOrder(order.id, {
          payment_status: 'paid',
          order_status: order.order_status === 'new_order' ? 'confirmed' : order.order_status,
          razorpay_payment_id: payment?.id || order.razorpay_payment_id || undefined,
        });
        await db.recordPaymentTransaction({
          order_id: order.id,
          gateway: 'razorpay_webhook',
          gateway_order_id: rpOrderId,
          gateway_payment_id: payment?.id || null,
          amount: payment?.amount ? payment.amount / 100 : order.total_amount,
          currency: 'INR',
          status: event.event,
          method: payment?.method || 'razorpay',
          verified_by_server: true,
          raw_payload: event as unknown as Record<string, unknown>,
        });
      }
    } else if (event.event === 'payment.failed') {
      if (order.payment_status !== 'paid') {
        await db.updateOrder(order.id, { payment_status: 'failed' });
        await db.recordPaymentTransaction({
          order_id: order.id,
          gateway: 'razorpay_webhook',
          gateway_order_id: rpOrderId,
          gateway_payment_id: payment?.id || null,
          amount: order.total_amount,
          currency: 'INR',
          status: 'payment.failed',
          method: payment?.method || 'razorpay',
          verified_by_server: true,
          raw_payload: event as unknown as Record<string, unknown>,
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Webhook error' },
      { status: 500 }
    );
  }
}
