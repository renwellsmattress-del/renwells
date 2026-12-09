import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { createSupabaseAdminClient } from '@/lib/supabase/server';

export type BillType = 'invoice' | 'estimate';
export type BillPaymentStatus = 'paid' | 'unpaid' | 'partial';

export interface BillItem {
  id: string;
  product_name: string;
  hsn_code: string;
  size_inches: string;
  thickness: string;
  guarantee: string;
  sq_ft: number;
  rate_per_sq_ft: number;
  quantity: number;
  unit_price: number;
  gst_rate: number;
  line_total: number;
}

export interface GstBill {
  id: string;
  bill_type: BillType;
  bill_number: string;
  slug: string;
  bill_date: string;
  due_date?: string;
  customer_name: string;
  customer_phone: string;
  customer_email?: string;
  customer_address: string;
  customer_gstin?: string;
  place_of_supply: string;
  is_igst: boolean;
  gst_inclusive?: boolean;
  items: BillItem[];
  subtotal: number;
  discount_amount: number;
  taxable_amount: number;
  cgst_amount: number;
  sgst_amount: number;
  igst_amount: number;
  total_gst: number;
  round_off: number;
  grand_total: number;
  payment_status: BillPaymentStatus;
  payment_method: string;
  paid_amount: number;
  notes?: string;
  terms?: string;
  created_at: string;
  updated_at: string;
}

export const RENWELLS_GST_PROFILE = {
  gstin: '24ABKFR6426L1ZS',
  legalName: 'RENWELLS ENTERPRISE LLP',
  brandName: 'RENWELLS MATTRESS',
  address:
    '15/1-15/2 Paiki, Plot 7 Paiki A, Suez Farm Road, Pirana, Opp. Gujarat Weight Bridge, Behrampura, Ahmedabad, Gujarat - 380022',
  state: 'Gujarat',
  stateCode: '24',
  phone: '+91 97239 28016 / +91 99787 29038',
  email: 'info@renwellsmattress.com',
  website: 'www.renwellsmattress.com',
};

const STORE_KEY = 'gst_bills_store';
const LOCAL_BILLS_FILE = path.join(process.cwd(), '.data', 'renwells-bills.json');

async function readAllBills(): Promise<GstBill[]> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient()!;
    const { data } = await admin
      .from('website_settings')
      .select('value')
      .eq('key', STORE_KEY)
      .maybeSingle();
    if (data?.value && Array.isArray((data.value as { bills?: GstBill[] }).bills)) {
      return (data.value as { bills: GstBill[] }).bills;
    }
    return [];
  }
  if (!fs.existsSync(LOCAL_BILLS_FILE)) return [];
  try {
    const raw = fs.readFileSync(LOCAL_BILLS_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as { bills?: GstBill[] };
    return parsed.bills || [];
  } catch {
    return [];
  }
}

async function writeAllBills(bills: GstBill[]): Promise<void> {
  if (isSupabaseConfigured()) {
    const admin = createSupabaseAdminClient()!;
    const { error } = await admin.from('website_settings').upsert({
      key: STORE_KEY,
      value: { bills },
      updated_at: new Date().toISOString(),
    });
    if (error) throw new Error(error.message);
    return;
  }
  const dir = path.dirname(LOCAL_BILLS_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(LOCAL_BILLS_FILE, JSON.stringify({ bills }, null, 2), 'utf-8');
}

export function slugifyPart(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function buildBillSlug(
  billType: BillType,
  customerName: string,
  billNumber: string
): string {
  const prefix =
    billType === 'estimate'
      ? 'renwells-mattress-estimate-to'
      : 'renwells-mattress-bill-to';
  const cust = slugifyPart(customerName || 'customer') || 'customer';
  const num = slugifyPart(billNumber || String(Date.now()));
  return `${prefix}-${cust}-${num}`;
}

export function generateUniqueBillNumber(
  billType: BillType,
  existingBills: GstBill[],
  dateStr?: string
): string {
  const year = (dateStr ? new Date(dateStr) : new Date()).getFullYear() || new Date().getFullYear();
  const typePrefix = billType === 'estimate' ? `RW-EST-${year}-` : `RW-INV-${year}-`;
  const existingSet = new Set(existingBills.map((b) => b.bill_number.toUpperCase()));

  let maxSeq = 0;
  for (const b of existingBills) {
    if (b.bill_number.toUpperCase().startsWith(typePrefix)) {
      const tail = Number(b.bill_number.slice(typePrefix.length));
      if (Number.isFinite(tail) && tail > maxSeq) maxSeq = tail;
    }
  }

  let next = maxSeq + 1;
  let candidate = `${typePrefix}${String(next).padStart(4, '0')}`;
  while (existingSet.has(candidate.toUpperCase())) {
    next += 1;
    candidate = `${typePrefix}${String(next).padStart(4, '0')}`;
  }
  return candidate;
}

export function computeBillTotals(params: {
  items: BillItem[];
  discountAmount: number;
  isIgst: boolean;
  billType: BillType;
  gstInclusive?: boolean;
}) {
  const isInclusive = params.gstInclusive !== false; // Default: GST Included in price
  const normalizedItems = params.items.map((item) => {
    const qty = Math.max(1, Number(item.quantity) || 1);
    const unitPrice = Math.max(0, Number(item.unit_price) || 0);
    const lineTotal = Math.round(unitPrice * qty);
    return {
      ...item,
      quantity: qty,
      unit_price: unitPrice,
      line_total: lineTotal,
    };
  });

  const subtotal = normalizedItems.reduce((sum, i) => sum + i.line_total, 0);
  const discountAmount = Math.max(0, Math.min(subtotal, Number(params.discountAmount) || 0));
  const netAfterDiscount = Math.max(0, subtotal - discountAmount);
  const discountFactor = subtotal > 0 ? netAfterDiscount / subtotal : 0;

  if (isInclusive) {
    // Price already includes GST: Grand Total stays exact (no 1-2 Rs rounding drift)
    const grandTotal = Math.round(netAfterDiscount);
    let taxableSum = 0;
    for (const item of normalizedItems) {
      const rate = Math.max(0, Number(item.gst_rate) || 0);
      const itemNet = item.line_total * discountFactor;
      taxableSum += itemNet / (1 + rate / 100);
    }
    const taxableAmount = Number(taxableSum.toFixed(2));
    const totalGst = Number(Math.max(0, grandTotal - taxableAmount).toFixed(2));
    const cgstAmount = params.isIgst ? 0 : Number((totalGst / 2).toFixed(2));
    const sgstAmount = params.isIgst ? 0 : Number((totalGst - cgstAmount).toFixed(2));
    const igstAmount = params.isIgst ? totalGst : 0;

    return {
      items: normalizedItems,
      subtotal,
      discount_amount: discountAmount,
      taxable_amount: taxableAmount,
      cgst_amount: cgstAmount,
      sgst_amount: sgstAmount,
      igst_amount: igstAmount,
      total_gst: totalGst,
      round_off: 0,
      grand_total: grandTotal,
    };
  }

  // Tax Exclusive fallback
  const taxableAmount = Number(netAfterDiscount.toFixed(2));
  let totalGst = 0;
  for (const item of normalizedItems) {
    const rate = Math.max(0, Number(item.gst_rate) || 0);
    const itemTaxable = item.line_total * discountFactor;
    totalGst += (itemTaxable * rate) / 100;
  }

  totalGst = Number(totalGst.toFixed(2));
  const cgstAmount = params.isIgst ? 0 : Number((totalGst / 2).toFixed(2));
  const sgstAmount = params.isIgst ? 0 : Number((totalGst - cgstAmount).toFixed(2));
  const igstAmount = params.isIgst ? totalGst : 0;

  const exactTotal = taxableAmount + totalGst;
  const grandTotal = Math.round(exactTotal);
  const roundOff = Number((grandTotal - exactTotal).toFixed(2));

  return {
    items: normalizedItems,
    subtotal,
    discount_amount: discountAmount,
    taxable_amount: taxableAmount,
    cgst_amount: cgstAmount,
    sgst_amount: sgstAmount,
    igst_amount: igstAmount,
    total_gst: totalGst,
    round_off: roundOff,
    grand_total: grandTotal,
  };
}

export const billsDb = {
  async list(params?: { query?: string; billType?: BillType }): Promise<GstBill[]> {
    let bills = await readAllBills();
    if (params?.billType) {
      bills = bills.filter((b) => b.bill_type === params.billType);
    }
    if (params?.query?.trim()) {
      const q = params.query.trim().toLowerCase();
      bills = bills.filter(
        (b) =>
          b.bill_number.toLowerCase().includes(q) ||
          b.customer_name.toLowerCase().includes(q) ||
          b.customer_phone.toLowerCase().includes(q) ||
          b.slug.toLowerCase().includes(q)
      );
    }
    return bills.sort((a, b) => b.created_at.localeCompare(a.created_at));
  },

  async getBySlugOrNumber(slugOrNumber: string): Promise<GstBill | null> {
    const bills = await readAllBills();
    const target = slugOrNumber.trim().toLowerCase();
    return (
      bills.find(
        (b) =>
          b.slug.toLowerCase() === target ||
          b.bill_number.toLowerCase() === target ||
          b.id === slugOrNumber
      ) || null
    );
  },

  async getNextNumber(billType: BillType, billDate?: string): Promise<string> {
    const bills = await readAllBills();
    return generateUniqueBillNumber(billType, bills, billDate);
  },

  async upsert(
    input: Partial<GstBill> & {
      bill_type: BillType;
      customer_name: string;
      customer_phone: string;
      items: BillItem[];
    }
  ): Promise<GstBill> {
    const bills = await readAllBills();
    const now = new Date().toISOString();
    const billDate = input.bill_date || now.slice(0, 10);

    const existingIdx = input.id ? bills.findIndex((b) => b.id === input.id) : -1;
    const requestedNumber = input.bill_number?.trim();
    const duplicateNumber = requestedNumber
      ? bills.find(
          (b) =>
            b.bill_number.toLowerCase() === requestedNumber.toLowerCase() &&
            b.id !== input.id
        )
      : undefined;

    if (duplicateNumber) {
      throw new Error(`Bill number "${requestedNumber}" already exists.`);
    }

    const billNumber =
      requestedNumber ||
      (existingIdx >= 0
        ? bills[existingIdx].bill_number
        : generateUniqueBillNumber(input.bill_type, bills, billDate));

    const totals = computeBillTotals({
      items: input.items,
      discountAmount: Number(input.discount_amount || 0),
      isIgst: Boolean(input.is_igst),
      billType: input.bill_type,
      gstInclusive: input.gst_inclusive !== false,
    });

    const slug =
      input.slug?.trim() || buildBillSlug(input.bill_type, input.customer_name, billNumber);

    const record: GstBill = {
      id: existingIdx >= 0 ? bills[existingIdx].id : crypto.randomUUID(),
      bill_type: input.bill_type,
      bill_number: billNumber,
      slug,
      bill_date: billDate,
      due_date: input.due_date || '',
      customer_name: input.customer_name.trim(),
      customer_phone: input.customer_phone.trim(),
      customer_email: input.customer_email?.trim() || '',
      customer_address: input.customer_address?.trim() || '',
      customer_gstin: input.customer_gstin?.trim().toUpperCase() || '',
      place_of_supply: input.place_of_supply?.trim() || '24 - Gujarat',
      is_igst: Boolean(input.is_igst),
      gst_inclusive: input.gst_inclusive !== false,
      ...totals,
      payment_status: input.payment_status || (input.bill_type === 'estimate' ? 'unpaid' : 'paid'),
      payment_method: input.payment_method || 'UPI',
      paid_amount:
        input.paid_amount !== undefined
          ? Number(input.paid_amount)
          : input.payment_status === 'paid'
            ? totals.grand_total
            : 0,
      notes: input.notes || '',
      terms:
        input.terms ||
        'Goods once sold will be covered under official Renwells Mattress Guarantee as mentioned per item. Subject to Ahmedabad Jurisdiction.',
      created_at: existingIdx >= 0 ? bills[existingIdx].created_at : now,
      updated_at: now,
    };

    if (existingIdx >= 0) {
      bills[existingIdx] = record;
    } else {
      bills.unshift(record);
    }

    await writeAllBills(bills);
    return record;
  },

  async remove(id: string): Promise<void> {
    const bills = await readAllBills();
    const filtered = bills.filter((b) => b.id !== id);
    await writeAllBills(filtered);
  },
};
