import { NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { withStaffGuard } from '@/lib/auth/api-guard';

export async function POST(req: Request) {
  return withStaffGuard('images', async () => {
    const body = await req.json();
    if (!body.product_id || !body.image_url) {
      return NextResponse.json({ error: 'Product ID and image URL required.' }, { status: 400 });
    }
    const image = await db.addProductImage({
      product_id: body.product_id,
      image_url: body.image_url,
      alt_text: body.alt_text || '',
      display_order: Number(body.display_order ?? 1),
      is_primary: Boolean(body.is_primary),
    });
    return NextResponse.json({ image });
  });
}

export async function PATCH(req: Request) {
  return withStaffGuard('images', async () => {
    const body = await req.json();
    if (!body.product_id || !body.image_id) {
      return NextResponse.json({ error: 'Product ID and image ID required.' }, { status: 400 });
    }
    await db.setPrimaryProductImage(body.product_id, body.image_id);
    return NextResponse.json({ ok: true });
  });
}

export async function DELETE(req: Request) {
  return withStaffGuard('images', async () => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Image ID required' }, { status: 400 });
    await db.deleteProductImage(id);
    return NextResponse.json({ ok: true });
  });
}
