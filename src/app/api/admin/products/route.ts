import { NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { withStaffGuard } from '@/lib/auth/api-guard';

export async function POST(req: Request) {
  return withStaffGuard('products', async () => {
    const body = await req.json();
    if (!body.name || !body.slug || !body.category_id) {
      return NextResponse.json(
        { error: 'Product name, slug, and category are required.' },
        { status: 400 }
      );
    }
    const product = await db.upsertProduct(body);
    return NextResponse.json({ product });
  });
}

export async function DELETE(req: Request) {
  return withStaffGuard('products', async () => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Product ID required' }, { status: 400 });
    await db.deleteProduct(id);
    return NextResponse.json({ ok: true });
  });
}
