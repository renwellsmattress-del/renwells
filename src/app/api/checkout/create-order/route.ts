import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db/store';
import { getCurrentSession } from '@/lib/auth/session';
import { getRazorpayInstance } from '@/lib/razorpay';
import { isRazorpayConfigured } from '@/lib/supabase/config';
import {
  calculatePriceFromDimensions,
  getVariantRatePerSqFt,
  parseDimensionsInches,
} from '@/lib/utils/pricing';

const checkoutSchema = z.object({
  customer_name: z.string().min(2),
  customer_email: z.string().email(),
  customer_phone: z.string().min(10),
  shipping_address: z.string().min(5),
  city: z.string().min(2),
  state: z.string().min(2),
  pincode: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit PIN code'),
  payment_method: z.enum(['razorpay', 'cod', 'manual_transfer']),
  manual_payment_ref: z.string().optional(),
  coupon_code: z.string().optional(),
  notes: z.string().optional(),
  items: z
    .array(
      z.object({
        product_id: z.string().min(1),
        variant_id: z.string().min(1),
        quantity: z.number().int().min(1).max(20),
        custom_dimensions: z.string().optional(),
      })
    )
    .min(1),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid checkout details.' },
        { status: 400 }
      );
    }

    const data = parsed.data;

    if (data.payment_method === 'razorpay' && !isRazorpayConfigured()) {
      return NextResponse.json(
        {
          error:
            'Razorpay API keys (NEXT_PUBLIC_RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET) are not configured in environment variables yet. Please choose Cash on Delivery or Manual Payment Confirmation, or configure Razorpay keys.',
        },
        { status: 400 }
      );
    }

    if (data.payment_method === 'manual_transfer' && !data.manual_payment_ref?.trim()) {
      return NextResponse.json(
        { error: 'Please enter your UTR / UPI / Bank transfer reference number.' },
        { status: 400 }
      );
    }

    const session = await getCurrentSession();
    const catalog = await db.getProducts({ onlyActive: true });

    let subtotal = 0;
    const orderItems = [];

    for (const reqItem of data.items) {
      const product = catalog.find((p) => p.id === reqItem.product_id);
      if (!product) {
        return NextResponse.json(
          { error: 'One or more products in your cart are no longer available.' },
          { status: 400 }
        );
      }
      const variant = product.variants.find((v) => v.id === reqItem.variant_id && v.is_active);
      if (!variant) {
        return NextResponse.json(
          { error: `Selected size for ${product.name} is unavailable.` },
          { status: 400 }
        );
      }
      if (variant.stock_quantity < reqItem.quantity) {
        return NextResponse.json(
          {
            error: `Insufficient stock for ${product.name} (${variant.size_label}). Available: ${variant.stock_quantity}`,
          },
          { status: 400 }
        );
      }
      let unitPrice = Number(variant.selling_price);
      let unitMrp = Number(variant.mrp);

      if (variant.is_custom_size && reqItem.custom_dimensions) {
        const parsedDims = parseDimensionsInches(reqItem.custom_dimensions);
        const ratePerSqFt = getVariantRatePerSqFt({
          categorySlug: product.category?.slug,
          thickness: variant.thickness,
          dimensionsInches: variant.dimensions_inches,
          sellingPrice: Number(variant.selling_price),
        });
        if (parsedDims && ratePerSqFt) {
          const lengthIn = Math.max(24, Math.min(96, parsedDims.dimA));
          const widthIn = Math.max(24, Math.min(96, parsedDims.dimB));
          const calc = calculatePriceFromDimensions(lengthIn, widthIn, ratePerSqFt);
          unitPrice = calc.sellingPrice;
          unitMrp = calc.mrp;
        }
      }

      const lineTotal = unitPrice * reqItem.quantity;
      subtotal += lineTotal;
      orderItems.push({
        product_id: product.id,
        variant_id: variant.id,
        product_name: product.name,
        size_label: variant.size_label,
        custom_dimensions: reqItem.custom_dimensions || null,
        thickness: variant.thickness,
        sku: variant.sku,
        mrp: unitMrp,
        unit_price: unitPrice,
        quantity: reqItem.quantity,
        line_total: lineTotal,
      });
    }

    let discountAmount = 0;
    let appliedCoupon: string | null = null;
    if (data.coupon_code?.trim()) {
      const couponCheck = await db.validateCoupon(data.coupon_code, subtotal);
      if (!couponCheck.valid) {
        return NextResponse.json({ error: couponCheck.message }, { status: 400 });
      }
      discountAmount = couponCheck.discount;
      appliedCoupon = couponCheck.coupon?.code || data.coupon_code.trim().toUpperCase();
    }

    const shippingInfo = await db.calculateShipping(
      data.pincode,
      Math.max(0, subtotal - discountAmount)
    );
    if (data.payment_method === 'cod' && shippingInfo.serviceable && !shippingInfo.codAvailable) {
      return NextResponse.json(
        { error: `Cash on Delivery is not available for PIN code ${data.pincode}.` },
        { status: 400 }
      );
    }

    const shippingCharge = shippingInfo.shippingCharge;
    const totalAmount = Math.max(0, subtotal - discountAmount + shippingCharge);
    const orderNumber = `RW-${Date.now().toString().slice(-6)}-${Math.floor(
      100 + Math.random() * 900
    )}`;

    let razorpayOrderPayload: {
      id: string;
      amount: number;
      currency: string;
      keyId: string;
    } | null = null;

    if (data.payment_method === 'razorpay') {
      const rp = getRazorpayInstance();
      if (!rp) {
        return NextResponse.json({ error: 'Razorpay initialization failed.' }, { status: 500 });
      }
      const rpOrder = await rp.orders.create({
        amount: Math.round(totalAmount * 100),
        currency: 'INR',
        receipt: orderNumber,
        notes: {
          customer_name: data.customer_name,
          customer_phone: data.customer_phone,
        },
      });
      razorpayOrderPayload = {
        id: rpOrder.id,
        amount: Number(rpOrder.amount),
        currency: rpOrder.currency,
        keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
      };
    }

    // Never mark an online order as paid on creation!
    const order = await db.createOrder(
      {
        order_number: orderNumber,
        user_id: session?.userId || null,
        customer_name: data.customer_name,
        customer_email: data.customer_email,
        customer_phone: data.customer_phone,
        shipping_address: data.shipping_address,
        city: data.city,
        state: data.state,
        pincode: data.pincode,
        subtotal,
        discount_amount: discountAmount,
        coupon_code: appliedCoupon,
        shipping_charge: shippingCharge,
        total_amount: totalAmount,
        payment_method: data.payment_method,
        payment_status:
          data.payment_method === 'manual_transfer' ? 'awaiting_verification' : 'pending',
        order_status: 'new_order',
        razorpay_order_id: razorpayOrderPayload?.id || null,
        manual_payment_ref: data.manual_payment_ref || null,
        notes: data.notes || null,
      },
      orderItems
    );

    return NextResponse.json(
      {
        order,
        razorpayOrder: razorpayOrderPayload,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Checkout failed' },
      { status: 500 }
    );
  }
}
