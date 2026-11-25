import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db/store';
import { verifyRazorpayPaymentSignature } from '@/lib/razorpay';

const verifySchema = z.object({
  orderId: z.string().min(1),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Missing payment verification parameters.' }, { status: 400 });
    }

    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;
    const order = await db.getOrderById(orderId);
    if (!order) {
      return NextResponse.json({ error: 'Order not found.' }, { status: 404 });
    }
    if (order.razorpay_order_id !== razorpay_order_id) {
      return NextResponse.json({ error: 'Razorpay order ID mismatch.' }, { status: 400 });
    }

    const isValid = verifyRazorpayPaymentSignature({
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
    });

    if (!isValid) {
      await db.recordPaymentTransaction({
        order_id: order.id,
        gateway: 'razorpay',
        gateway_order_id: razorpay_order_id,
        gateway_payment_id: razorpay_payment_id,
        amount: order.total_amount,
        currency: 'INR',
        status: 'signature_verification_failed',
        method: 'razorpay',
        verified_by_server: false,
      });
      await db.updateOrder(order.id, { payment_status: 'failed' });
      return NextResponse.json(
        { error: 'Payment signature verification failed.' },
        { status: 400 }
      );
    }

    // Only mark paid after server-side cryptographic signature verification succeeds
    const updatedOrder = await db.updateOrder(order.id, {
      payment_status: 'paid',
      order_status: order.order_status === 'new_order' ? 'confirmed' : order.order_status,
      razorpay_payment_id,
      razorpay_signature,
    });

    await db.recordPaymentTransaction({
      order_id: order.id,
      gateway: 'razorpay',
      gateway_order_id: razorpay_order_id,
      gateway_payment_id: razorpay_payment_id,
      amount: order.total_amount,
      currency: 'INR',
      status: 'captured_verified',
      method: 'razorpay',
      verified_by_server: true,
    });

    return NextResponse.json({ verified: true, order: updatedOrder });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Verification error' },
      { status: 500 }
    );
  }
}
