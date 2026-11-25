import { NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { withStaffGuard } from '@/lib/auth/api-guard';

export async function POST(req: Request) {
  return withStaffGuard('categories', async () => {
    const body = await req.json();
    if (!body.name || !body.slug) {
      return NextResponse.json({ error: 'Category name and slug are required.' }, { status: 400 });
    }
    const category = await db.upsertCategory(body);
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
