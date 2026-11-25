import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { withStaffGuard } from '@/lib/auth/api-guard';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createSupabaseAdminClient } from '@/lib/supabase/server';

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/svg+xml',
]);

export async function POST(req: Request) {
  return withStaffGuard('images', async () => {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    if (!file) {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Only JPG, PNG, WebP, and SVG images are permitted.' },
        { status: 400 }
      );
    }
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json({ error: 'Image size must be under 5MB.' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const ext = file.name.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') || 'jpg';
    const fileName = `renwells-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    if (isSupabaseConfigured()) {
      const admin = createSupabaseAdminClient()!;
      const { error } = await admin.storage
        .from('renwells-media')
        .upload(fileName, buffer, { contentType: file.type, upsert: true });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      const { data: pub } = admin.storage.from('renwells-media').getPublicUrl(fileName);
      return NextResponse.json({ url: pub.publicUrl });
    }

    const uploadDir = path.join(process.cwd(), 'public', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    fs.writeFileSync(path.join(uploadDir, fileName), buffer);
    return NextResponse.json({ url: `/uploads/${fileName}` });
  });
}
