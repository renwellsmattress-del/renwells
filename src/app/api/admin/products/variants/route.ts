import { NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { withStaffGuard } from '@/lib/auth/api-guard';

export async function POST(req: Request) {
  return withStaffGuard('inventory', async () => {
    const body = await req.json();
    if (!body.product_id || !body.size_label || !body.sku) {
      return NextResponse.json(
        { error: 'Product ID, size label, and SKU are required.' },
        { status: 400 }
      );
    }
    const variant = await db.upsertVariant({
      ...body,
      mrp: Number(body.mrp ?? 0),
      selling_price: Number(body.selling_price ?? 0),
      stock_quantity: Number(body.stock_quantity ?? 0),
    });
    return NextResponse.json({ variant });
  });
}

export async function DELETE(req: Request) {
  return withStaffGuard('products', async () => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Variant ID required' }, { status: 400 });
    await db.deleteVariant(id);
    return NextResponse.json({ ok: true });
  });
}
