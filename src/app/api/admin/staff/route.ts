import { NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { withStaffGuard } from '@/lib/auth/api-guard';

export async function POST(req: Request) {
  return withStaffGuard('staff', async () => {
    const body = await req.json();
    if (!body.full_name || !body.email || !body.role) {
      return NextResponse.json(
        { error: 'Full name, email, and role are required.' },
        { status: 400 }
      );
    }
    const staff = await db.upsertStaff(body);
    return NextResponse.json({ staff });
  });
}
