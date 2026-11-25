import { NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { withStaffGuard } from '@/lib/auth/api-guard';

export async function POST(req: Request) {
  return withStaffGuard('blogs', async () => {
    const body = await req.json();
    if (!body.title || !body.slug) {
      return NextResponse.json({ error: 'Blog title and slug are required.' }, { status: 400 });
    }
    const post = await db.upsertBlog(body);
    return NextResponse.json({ post });
  });
}

export async function DELETE(req: Request) {
  return withStaffGuard('blogs', async () => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Blog ID required' }, { status: 400 });
    await db.deleteBlog(id);
    return NextResponse.json({ ok: true });
  });
}
