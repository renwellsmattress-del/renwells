import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db/store';

const schema = z.object({
  pincode: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit PIN code'),
  subtotal: z.number().min(0).default(0),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid PIN code.' },
        { status: 400 }
      );
    }
    const result = await db.calculateShipping(parsed.data.pincode, parsed.data.subtotal);
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Shipping check failed' },
      { status: 500 }
    );
  }
}
