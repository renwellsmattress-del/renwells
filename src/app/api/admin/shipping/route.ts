import { NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { withStaffGuard } from '@/lib/auth/api-guard';

export async function POST(req: Request) {
  return withStaffGuard('shipping', async () => {
    const body = await req.json();
    if (body.type === 'rule') {
      const rule = await db.upsertShippingRule(body);
      return NextResponse.json({ rule });
    }
    if (body.type === 'pincode') {
      if (!body.pincode || !body.city || !body.state) {
        return NextResponse.json(
          { error: 'PIN code, city, and state are required.' },
          { status: 400 }
        );
      }
      const pincode = await db.upsertPincode(body);
      return NextResponse.json({ pincode });
    }
    return NextResponse.json({ error: 'Specify type: rule or pincode' }, { status: 400 });
  });
}

export async function DELETE(req: Request) {
  return withStaffGuard('shipping', async () => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'PIN code ID required' }, { status: 400 });
    await db.deletePincode(id);
    return NextResponse.json({ ok: true });
  });
}
