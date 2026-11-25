import { NextResponse } from 'next/server';
import { z } from 'zod';
import { db } from '@/lib/db/store';

const leadSchema = z.object({
  name: z.string().min(2, 'Please enter your full name'),
  phone: z.string().min(10, 'Please enter a valid 10-digit phone number'),
  email: z.string().email().optional().or(z.literal('')),
  city: z.string().optional(),
  pincode: z.string().optional(),
  lead_source: z
    .enum([
      'website_enquiry',
      'whatsapp_enquiry',
      'phone_enquiry',
      'contact_form',
      'custom_size_request',
    ])
    .default('website_enquiry'),
  interested_product_id: z.string().optional().nullable(),
  notes: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = leadSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid enquiry data.' },
        { status: 400 }
      );
    }
    const lead = await db.upsertLead({
      name: parsed.data.name,
      phone: parsed.data.phone,
      email: parsed.data.email || null,
      city: parsed.data.city || null,
      pincode: parsed.data.pincode || null,
      lead_source: parsed.data.lead_source,
      lead_status: 'new',
      interested_product_id: parsed.data.interested_product_id || null,
      notes: parsed.data.notes || null,
    });
    return NextResponse.json({ lead, message: 'Thank you! Our Renwells sleep specialist will reach out shortly.' }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Could not submit enquiry' },
      { status: 500 }
    );
  }
}
