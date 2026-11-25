import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db/store';
import { getCurrentSession } from '@/lib/auth/session';

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ items: [] });
  }
  const items = await db.getWishlist(session.userId);
  return NextResponse.json({ items });
}

const toggleSchema = z.object({
  productId: z.string().min(1),
});

export async function POST(req: Request) {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: 'Please sign in to save items to your wishlist.' }, { status: 401 });
  }
  const body = await req.json();
  const parsed = toggleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid product ID.' }, { status: 400 });
  }
  const result = await db.toggleWishlist(session.userId, parsed.data.productId);
  return NextResponse.json(result);
}
