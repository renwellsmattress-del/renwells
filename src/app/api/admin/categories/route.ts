import { NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { withStaffGuard } from '@/lib/auth/api-guard';

export async function GET() {
  return withStaffGuard('categories', async () => {
    const [categories, products] = await Promise.all([
      db.getCategories(false),
      db.getProducts({ onlyActive: false }),
    ]);
    const counts = new Map<string, number>();
    for (const p of products) {
      counts.set(p.category_id, (counts.get(p.category_id) || 0) + 1);
    }
    return NextResponse.json({
      categories: categories.map((c) => ({
        ...c,
        product_count: counts.get(c.id) || 0,
      })),
    });
  });
}

function sanitizeCategoryPayload(body: Record<string, unknown>, id?: string) {
  return {
    ...(id ? { id } : {}),
    name: String(body.name || '').trim(),
    slug: String(body.slug || '').trim(),
    description: body.description !== undefined ? String(body.description || '') : '',
    image_url: body.image_url !== undefined ? String(body.image_url || '') : '/images/pu-foam.jpg',
    display_order: Number(body.display_order ?? 0),
    is_active: body.is_active !== false,
    ...(body.seo_title ? { seo_title: String(body.seo_title) } : {}),
    ...(body.seo_description ? { seo_description: String(body.seo_description) } : {}),
  };
}

export async function POST(req: Request) {
  return withStaffGuard('categories', async () => {
    const body = (await req.json()) as Record<string, unknown>;
    if (!body.name || !body.slug) {
      return NextResponse.json({ error: 'Category name and slug are required.' }, { status: 400 });
    }
    const category = await db.upsertCategory(sanitizeCategoryPayload(body));
    return NextResponse.json({ category });
  });
}

export async function PUT(req: Request) {
  return withStaffGuard('categories', async () => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Category ID required' }, { status: 400 });
    const body = (await req.json()) as Record<string, unknown>;
    if (!body.name || !body.slug) {
      return NextResponse.json({ error: 'Category name and slug are required.' }, { status: 400 });
    }
    const category = await db.upsertCategory(sanitizeCategoryPayload(body, id));
    return NextResponse.json({ category });
  });
}

export async function DELETE(req: Request) {
  return withStaffGuard('categories', async () => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Category ID required' }, { status: 400 });
    await db.deleteCategory(id);
    return NextResponse.json({ ok: true });
  });
}
