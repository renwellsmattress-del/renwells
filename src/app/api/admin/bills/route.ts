import { NextResponse } from 'next/server';
import { withStaffGuard } from '@/lib/auth/api-guard';
import { billsDb, type BillType } from '@/lib/db/bills';

export async function GET(req: Request) {
  return withStaffGuard('billing', async () => {
    const { searchParams } = new URL(req.url);
    const nextType = searchParams.get('nextNumber') as BillType | null;
    if (nextType === 'invoice' || nextType === 'estimate') {
      const dateStr = searchParams.get('date') || undefined;
      const nextNumber = await billsDb.getNextNumber(nextType, dateStr);
      return NextResponse.json({ nextNumber });
    }

    const query = searchParams.get('q') || undefined;
    const typeParam = searchParams.get('type') as BillType | null;
    const billType =
      typeParam === 'invoice' || typeParam === 'estimate' ? typeParam : undefined;

    const bills = await billsDb.list({ query, billType });
    return NextResponse.json({ bills });
  });
}

export async function POST(req: Request) {
  return withStaffGuard('billing', async () => {
    try {
      const body = await req.json();
      if (!body.customer_name || !body.customer_phone) {
        return NextResponse.json(
          { error: 'Customer name and phone are required.' },
          { status: 400 }
        );
      }
      if (!Array.isArray(body.items) || body.items.length === 0) {
        return NextResponse.json(
          { error: 'Please add at least one item to the bill.' },
          { status: 400 }
        );
      }
      const bill = await billsDb.upsert(body);
      return NextResponse.json({ bill });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Failed to save bill' },
        { status: 400 }
      );
    }
  });
}

export async function PUT(req: Request) {
  return withStaffGuard('billing', async () => {
    try {
      const { searchParams } = new URL(req.url);
      const id = searchParams.get('id');
      const body = await req.json();
      const bill = await billsDb.upsert({ ...body, ...(id ? { id } : {}) });
      return NextResponse.json({ bill });
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : 'Failed to update bill' },
        { status: 400 }
      );
    }
  });
}

export async function DELETE(req: Request) {
  return withStaffGuard('billing', async () => {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'Bill ID required' }, { status: 400 });
    }
    await billsDb.remove(id);
    return NextResponse.json({ ok: true });
  });
}
