import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db/store';

const reviewSchema = z.object({
  product_id: z.string().min(1),
  customer_name: z.string().min(2),
  city: z.string().optional(),
  rating: z.number().int().min(1).max(5),
  title: z.string().min(3),
  comment: z.string().min(5),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = reviewSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid review fields.' },
        { status: 400 }
      );
    }
    const review = await db.createReview({
      ...parsed.data,
      city: parsed.data.city || null,
      is_verified_purchase: false,
      is_approved: false,
      is_demo: false,
    });
    return NextResponse.json(
      { review, message: 'Review submitted for moderation and approval.' },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Review submission failed' },
      { status: 500 }
    );
  }
}
