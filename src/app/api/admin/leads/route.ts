import { NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { withStaffGuard } from '@/lib/auth/api-guard';

export async function POST(req: Request) {
  return withStaffGuard('leads', async () => {
    const body = await req.json();
    if (!body.name || !body.phone) {
      return NextResponse.json({ error: 'Lead name and phone are required.' }, { status: 400 });
    }
    const lead = await db.upsertLead(body);
    return NextResponse.json({ lead });
  });
}

export async function DELETE(req: Request) {
  return withStaffGuard('leads', async () => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'Lead ID required' }, { status: 400 });
    await db.deleteLead(id);
    return NextResponse.json({ ok: true });
  });
}
