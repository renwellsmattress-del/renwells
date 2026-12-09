import { NextResponse } from 'next/server';
import { billsDb } from '@/lib/db/bills';

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const bill = await billsDb.getBySlugOrNumber(decodeURIComponent(slug));
  if (!bill) {
    return NextResponse.json({ error: 'Bill or Estimate not found' }, { status: 404 });
  }
  return NextResponse.json({ bill });
}
