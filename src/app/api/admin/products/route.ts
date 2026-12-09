import { NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { withStaffGuard } from '@/lib/auth/api-guard';

export async function GET() {
  return withStaffGuard('products', async () => {
    const products = await db.getProducts({ onlyActive: false });
    const mapped = products.map((p) => {
      const activeVariants = p.variants.filter((v) => v.is_active);
      const lowestPrice = activeVariants.length
        ? Math.min(...activeVariants.map((v) => Number(v.selling_price)))
        : 0;
      return {
        ...p,
        category_name: p.category?.name || '—',
        base_price: lowestPrice,
        images: p.images.map((img) => ({
          id: img.id,
          url: img.image_url,
          is_primary: img.is_primary,
        })),
        variants: p.variants.map((v) => ({
          ...v,
          dimensions: v.dimensions_inches,
        })),
      };
    });
    return NextResponse.json({ products: mapped });
  });
}

export async function POST(req: Request) {
  return withStaffGuard('products', async () => {
    const body = (await req.json()) as Record<string, unknown>;
    if (!body.name || !body.slug || !body.category_id) {
      return NextResponse.json(
        { error: 'Product name, slug, and category are required.' },
        { status: 400 }
      );
    }
    const slugStr = String(body.slug).trim();
    const product = await db.upsertProduct({
      name: String(body.name).trim(),
      slug: slugStr,
      category_id: String(body.category_id),
      sku_prefix: String(body.sku_prefix || `RW-${slugStr.slice(0, 6).toUpperCase()}`),
      short_description: String(body.short_description || ''),
      description: String(body.description || body.short_description || ''),
      material: String(body.material || 'High-Resilience Foam & Breathable Knitted Cover'),
      thickness_options: String(body.thickness_options || '6 inch'),
      warranty: String(body.warranty || '10 Years Guarantee'),
      firmness: String(body.firmness || 'Medium Firm'),
      highlights: Array.isArray(body.highlights)
        ? (body.highlights as string[])
        : Array.isArray(body.tags)
          ? (body.tags as string[])
          : [],
      is_active: body.is_active !== false,
      is_featured: Boolean(body.is_featured),
      is_best_seller: Boolean(body.is_best_seller),
      is_demo: Boolean(body.is_demo),
    });
    return NextResponse.json({ product });
  });
}

export async function PUT(req: Request) {
  return withStaffGuard('products', async () => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Product ID required' }, { status: 400 });

    const existing = await db.getProductById(id);
    if (!existing) return NextResponse.json({ error: 'Product not found' }, { status: 404 });

    const body = (await req.json()) as Record<string, unknown>;
    const updatePayload = {
      id,
      name: body.name !== undefined ? String(body.name).trim() : existing.name,
      slug: body.slug !== undefined ? String(body.slug).trim() : existing.slug,
      category_id: body.category_id !== undefined ? String(body.category_id) : existing.category_id,
      ...(body.short_description !== undefined && { short_description: String(body.short_description) }),
      ...(body.description !== undefined && { description: String(body.description) }),
      ...(body.material !== undefined && { material: String(body.material) }),
      ...(body.thickness_options !== undefined && { thickness_options: String(body.thickness_options) }),
      ...(body.warranty !== undefined && { warranty: String(body.warranty) }),
      ...(body.firmness !== undefined && { firmness: String(body.firmness) }),
      ...(body.is_active !== undefined && { is_active: Boolean(body.is_active) }),
      ...(body.is_featured !== undefined && { is_featured: Boolean(body.is_featured) }),
      ...(body.is_best_seller !== undefined && { is_best_seller: Boolean(body.is_best_seller) }),
      ...(Array.isArray(body.highlights) && { highlights: body.highlights as string[] }),
      ...(Array.isArray(body.tags) && { highlights: body.tags as string[] }),
    };

    const product = await db.upsertProduct(updatePayload);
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
