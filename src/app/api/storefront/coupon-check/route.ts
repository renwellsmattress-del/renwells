import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db/store';

const schema = z.object({
  code: z.string().min(2),
  subtotal: z.number().min(0),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ valid: false, discount: 0, message: 'Enter a valid coupon code.' }, { status: 400 });
    }
    const result = await db.validateCoupon(parsed.data.code, parsed.data.subtotal);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { valid: false, discount: 0, message: err instanceof Error ? err.message : 'Coupon check failed' },
      { status: 500 }
    );
  }
}
