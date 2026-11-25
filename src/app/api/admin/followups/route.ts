import { NextResponse } from 'next/server';
import { db } from '@/lib/db/store';
import { withStaffGuard } from '@/lib/auth/api-guard';

export async function POST(req: Request) {
  return withStaffGuard('followups', async (session) => {
    const body = await req.json();
    if (!body.lead_id || !body.scheduled_at || !body.notes) {
      return NextResponse.json(
        { error: 'Lead, scheduled date, and notes are required.' },
        { status: 400 }
      );
    }
    const followUp = await db.upsertFollowUp({
      ...body,
      staff_id: body.staff_id || session.userId,
      completed_at: body.status === 'completed' ? new Date().toISOString() : body.completed_at,
    });
    return NextResponse.json({ followUp });
  });
}
