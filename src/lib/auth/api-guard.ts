import { NextResponse } from 'next/server';
import { requireStaffSession, type SessionPayload } from './session';
import type { AdminModule } from './rbac';

export async function withStaffGuard(
  module: AdminModule,
  handler: (session: SessionPayload) => Promise<NextResponse>
): Promise<NextResponse> {
  try {
    const session = await requireStaffSession(module);
    return await handler(session);
  } catch (err) {
    if (err instanceof Error) {
      if (err.message === 'UNAUTHORIZED') {
        return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
      }
      if (err.message === 'FORBIDDEN') {
        return NextResponse.json(
          { error: `Your role does not have permission to access ${module}.` },
          { status: 403 }
        );
      }
      return NextResponse.json({ error: err.message }, { status: 400 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
