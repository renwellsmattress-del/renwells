import { NextResponse } from 'next/server';
import { getStorageMode } from '@/lib/db/store';
import { isRazorpayConfigured } from '@/lib/supabase/config';

export async function GET() {
  return NextResponse.json({
    ok: true,
    storageMode: getStorageMode(),
    razorpayConfigured: isRazorpayConfigured(),
  });
}
