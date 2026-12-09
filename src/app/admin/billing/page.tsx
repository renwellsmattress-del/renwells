'use client';

import React, { useEffect, useState, useCallback } from 'react';
import {
  Plus,
  Search,
  Download,
  ExternalLink,
  Copy,
  Check,
  Pencil,
  Trash2,
  X,
  FileText,
  Receipt,
  ArrowRightLeft,
  Loader2,
  ShieldCheck,
  Share2,
} from 'lucide-react';
import type { BillItem, BillPaymentStatus, BillType, GstBill } from '@/lib/db/bills';
import { downloadBillA5Pdf } from '@/lib/utils/bill-pdf';
import { calculateSqFt, parseDimensionsInches, STANDARD_MATTRESS_SIZES } from '@/lib/utils/pricing';
import { formatINR } from '@/lib/utils/format';

const QUICK_PRESETS = [
  { label: 'PU Foam 4" (₹200/sq.ft • 5 Yr)', name: 'Renwells DuraFirm PU Foam Mattress', thickness: '4 inch', rate: 200, guarantee: '5 Years Guarantee' },
  { label: 'PU Foam 5" (₹260/sq.ft • 5 Yr)', name: 'Renwells DuraFirm PU Foam Mattress', thickness: '5 inch', rate: 260, guarantee: '5 Years Guarantee' },
  { label: 'PU Foam 6" (₹300/sq.ft • 5 Yr)', name: 'Renwells DuraFirm PU Foam Mattress', thickness: '6 inch', rate: 300, guarantee: '5 Years Guarantee' },
  { label: 'Latex 6" (₹650/sq.ft • Lifetime)', name: 'Renwells Pure Natural Latex Mattress', thickness: '6 inch', rate: 650, guarantee: 'Lifetime Guarantee' },
  { label: 'Latex 8" (₹850/sq.ft • Lifetime)', name: 'Renwells Pure Natural Latex Mattress', thickness: '8 inch', rate: 850, guarantee: 'Lifetime Guarantee' },
  { label: 'Memory Foam 6" (₹480/sq.ft • 10 Yr)', name: 'Renwells OrthoMemory Foam Mattress', thickness: '6 inch', rate: 480, guarantee: '10 Years Guarantee' },
  { label: 'Pocket Spring 8" (₹400/sq.ft • 10 Yr)', name: 'Renwells OrthoCoil Pocket Spring Mattress', thickness: '8 inch', rate: 400, guarantee: '10 Years Guarantee' },
  { label: 'Hotel Mattress 8" (₹360/sq.ft • 10 Yr)', name: 'Renwells Royale Hotel Mattress', thickness: '8 inch', rate: 360, guarantee: '10 Years Guarantee' },
];

function makeEmptyItem(defaultGst = 18): BillItem {
  return {
    id: Math.random().toString(36).slice(2, 10),
    product_name: 'Renwells DuraFirm PU Foam Mattress',
    hsn_code: '9404',
    size_inches: '60 × 72 in',
    thickness: '6 inch',
    guarantee: '5 Years Guarantee',
    sq_ft: 30,
    rate_per_sq_ft: 300,
    quantity: 1,
    unit_price: 9000,
    gst_rate: defaultGst,
    line_total: 9000,
  };
}

function previewSlug(type: BillType, customer: string, billNum: string) {
  const prefix = type === 'estimate' ? 'renwells-mattress-estimate-to' : 'renwells-mattress-bill-to';
  const c = (customer || 'customer').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'customer';
  const n = (billNum || '0001').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  return `${prefix}-${c}-${n}`;
}

export default function AdminBillingPage() {
  const [bills, setBills] = useState<GstBill[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | BillType>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [form, setForm] = useState<{
    bill_type: BillType;
    bill_number: string;
    bill_date: string;
    customer_name: string;
    customer_phone: string;
    customer_email: string;
    customer_address: string;
    customer_gstin: string;
    place_of_supply: string;
    is_igst: boolean;
    gst_inclusive: boolean;
    discount_amount: number;
    payment_status: BillPaymentStatus;
    payment_method: string;
    paid_amount: number;
    notes: string;
    terms: string;
    items: BillItem[];
  }>({
    bill_type: 'invoice',
    bill_number: '',
    bill_date: new Date().toISOString().slice(0, 10),
    customer_name: '',
    customer_phone: '',
    customer_email: '',
    customer_address: '',
    customer_gstin: '',
    place_of_supply: '24 - Gujarat',
    is_igst: false,
    gst_inclusive: true,
    discount_amount: 0,
    payment_status: 'paid',
    payment_method: 'UPI',
    paid_amount: 0,
    notes: '',
    terms: 'Covered under official Renwells Mattress Guarantee as stated per item. Subject to Ahmedabad Jurisdiction.',
    items: [makeEmptyItem(18)],
  });

  const loadBills = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) params.set('q', searchQuery.trim());
      if (filterType !== 'all') params.set('type', filterType);
      const res = await fetch(`/api/admin/bills?${params.toString()}`);
      const data = await res.json();
      setBills(data.bills || []);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, filterType]);

  useEffect(() => {
    void loadBills();
  }, [loadBills]);

  async function openCreate(type: BillType) {
    setEditingId(null);
    setErrorMsg('');
    const today = new Date().toISOString().slice(0, 10);
    const nextRes = await fetch(`/api/admin/bills?nextNumber=${type}&date=${today}`);
    const nextData = await nextRes.json();
    setForm({
      bill_type: type,
      bill_number: nextData.nextNumber || '',
      bill_date: today,
      customer_name: '',
      customer_phone: '',
      customer_email: '',
      customer_address: '',
      customer_gstin: '',
      place_of_supply: '24 - Gujarat',
      is_igst: false,
      gst_inclusive: true,
      discount_amount: 0,
      payment_status: type === 'estimate' ? 'unpaid' : 'paid',
      payment_method: 'UPI',
      paid_amount: 0,
      notes: '',
      terms: 'Covered under official Renwells Mattress Guarantee as stated per item. Subject to Ahmedabad Jurisdiction.',
      items: [makeEmptyItem(type === 'estimate' ? 18 : 18)],
    });
    setShowModal(true);
  }

  function openEdit(b: GstBill) {
    setEditingId(b.id);
    setErrorMsg('');
    setForm({
      bill_type: b.bill_type,
      bill_number: b.bill_number,
      bill_date: b.bill_date,
      customer_name: b.customer_name,
      customer_phone: b.customer_phone,
      customer_email: b.customer_email || '',
      customer_address: b.customer_address || '',
      customer_gstin: b.customer_gstin || '',
      place_of_supply: b.place_of_supply || '24 - Gujarat',
      is_igst: b.is_igst,
      gst_inclusive: b.gst_inclusive !== false,
      discount_amount: b.discount_amount || 0,
      payment_status: b.payment_status,
      payment_method: b.payment_method || 'UPI',
      paid_amount: b.paid_amount || 0,
      notes: b.notes || '',
      terms: b.terms || '',
      items: b.items.length > 0 ? b.items : [makeEmptyItem(18)],
    });
    setShowModal(true);
  }

  async function convertEstimateToInvoice(b: GstBill) {
    const today = new Date().toISOString().slice(0, 10);
    const nextRes = await fetch(`/api/admin/bills?nextNumber=invoice&date=${today}`);
    const nextData = await nextRes.json();
    setEditingId(null);
    setErrorMsg('');
    setForm({
      bill_type: 'invoice',
      bill_number: nextData.nextNumber || '',
      bill_date: today,
      customer_name: b.customer_name,
      customer_phone: b.customer_phone,
      customer_email: b.customer_email || '',
      customer_address: b.customer_address || '',
      customer_gstin: b.customer_gstin || '',
      place_of_supply: b.place_of_supply || '24 - Gujarat',
      is_igst: b.is_igst,
      gst_inclusive: b.gst_inclusive !== false,
      discount_amount: b.discount_amount || 0,
      payment_status: 'paid',
      payment_method: b.payment_method || 'UPI',
      paid_amount: b.grand_total,
      notes: b.notes || `Converted from Estimate ${b.bill_number}`,
      terms: b.terms || '',
      items: b.items,
    });
    setShowModal(true);
  }

  function updateItem(idx: number, patch: Partial<BillItem>) {
    setForm((prev) => {
      const nextItems = [...prev.items];
      const cur = { ...nextItems[idx], ...patch };

      let exactSqFt = Number(cur.sq_ft) || 0;
      if (patch.size_inches !== undefined) {
        const parsed = parseDimensionsInches(patch.size_inches);
        if (parsed) {
          exactSqFt = (parsed.dimA * parsed.dimB) / 144;
          cur.sq_ft = calculateSqFt(parsed.dimA, parsed.dimB);
        }
      }

      if (
        patch.unit_price === undefined &&
        (patch.sq_ft !== undefined ||
          patch.rate_per_sq_ft !== undefined ||
          patch.size_inches !== undefined)
      ) {
        if (exactSqFt > 0 && Number(cur.rate_per_sq_ft) > 0) {
          cur.unit_price = Math.round(exactSqFt * Number(cur.rate_per_sq_ft));
        }
      }

      cur.line_total = Math.round(
        (Number(cur.unit_price) || 0) * Math.max(1, Number(cur.quantity) || 1)
      );
      nextItems[idx] = cur;
      return { ...prev, items: nextItems };
    });
  }

  function applyPreset(idx: number, presetLabel: string) {
    const preset = QUICK_PRESETS.find((p) => p.label === presetLabel);
    if (!preset) return;
    updateItem(idx, {
      product_name: preset.name,
      thickness: preset.thickness,
      rate_per_sq_ft: preset.rate,
      guarantee: preset.guarantee,
    });
  }

  // Live totals preview (Exact GST Inclusive / Exclusive calculation)
  const liveSubtotal = form.items.reduce((s, i) => s + (i.line_total || 0), 0);
  const liveNetAfterDiscount = Math.max(0, liveSubtotal - (Number(form.discount_amount) || 0));
  const discountFactor = liveSubtotal > 0 ? liveNetAfterDiscount / liveSubtotal : 0;

  let liveTaxable = 0;
  let liveGst = 0;
  let liveGrandTotal = 0;

  if (form.gst_inclusive) {
    liveGrandTotal = Math.round(liveNetAfterDiscount);
    let taxableSum = 0;
    for (const item of form.items) {
      const rate = Math.max(0, Number(item.gst_rate) || 0);
      const itemNet = (item.line_total || 0) * discountFactor;
      taxableSum += itemNet / (1 + rate / 100);
    }
    liveTaxable = Number(taxableSum.toFixed(2));
    liveGst = Number(Math.max(0, liveGrandTotal - liveTaxable).toFixed(2));
  } else {
    liveTaxable = Number(liveNetAfterDiscount.toFixed(2));
    let gstSum = 0;
    for (const item of form.items) {
      const rate = Math.max(0, Number(item.gst_rate) || 0);
      gstSum += ((item.line_total || 0) * discountFactor * rate) / 100;
    }
    liveGst = Number(gstSum.toFixed(2));
    liveGrandTotal = Math.round(liveTaxable + liveGst);
  }

  async function handleSave() {
    setSaving(true);
    setErrorMsg('');
    try {
      const payload = {
        ...form,
        paid_amount: form.payment_status === 'paid' ? liveGrandTotal : Number(form.paid_amount || 0),
      };
      const url = editingId ? `/api/admin/bills?id=${editingId}` : '/api/admin/bills';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Could not save bill.');
        return;
      }
      setShowModal(false);
      await loadBills();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this bill / estimate?')) return;
    await fetch(`/api/admin/bills?id=${id}`, { method: 'DELETE' });
    await loadBills();
  }

  function copyClientLink(bill: GstBill) {
    const url = `${window.location.origin}/bill/${bill.slug}`;
    navigator.clipboard.writeText(url);
    setCopiedId(bill.id);
    setTimeout(() => setCopiedId(null), 2000);
  }

  function shareWhatsApp(bill: GstBill) {
    const url = `${window.location.origin}/bill/${bill.slug}`;
    const label = bill.bill_type === 'estimate' ? 'Estimate' : 'GST Tax Invoice';
    const msg = `Hello ${bill.customer_name},\nThank you for choosing RENWELLS MATTRESS!\nYour ${label} (${bill.bill_number}) for ${formatINR(bill.grand_total)} is ready.\nDownload A5 PDF here (no login required):\n${url}`;
    const phone = bill.customer_phone.replace(/\D/g, '');
    const waUrl = phone.length >= 10
      ? `https://wa.me/${phone.length === 10 ? '91' + phone : phone}?text=${encodeURIComponent(msg)}`
      : `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(waUrl, '_blank');
  }

  const totalInvoices = bills.filter((b) => b.bill_type === 'invoice').length;
  const totalEstimates = bills.filter((b) => b.bill_type === 'estimate').length;
  const totalBilledAmount = bills
    .filter((b) => b.bill_type === 'invoice')
    .reduce((s, b) => s + (b.grand_total || 0), 0);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">
            GST Billing & Estimates (A5 PDF)
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            RENWELLS ENTERPRISE LLP • GSTIN: <strong className="text-slate-700">24ABKFR6426L1ZS</strong>
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => void openCreate('estimate')}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#C81E6E] text-white rounded-xl font-semibold text-sm hover:bg-[#a6175a] transition cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Create Estimate
          </button>
          <button
            onClick={() => void openCreate('invoice')}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#0097B2] text-white rounded-xl font-semibold text-sm hover:bg-[#007a90] transition cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Create Tax Invoice
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-5">
          <p className="text-xs font-semibold text-slate-500">Tax Invoices</p>
          <p className="text-2xl font-black text-slate-900 mt-1">{totalInvoices}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-5">
          <p className="text-xs font-semibold text-slate-500">Estimates / Quotations</p>
          <p className="text-2xl font-black text-[#C81E6E] mt-1">{totalEstimates}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-5">
          <p className="text-xs font-semibold text-slate-500">Total Invoiced Value</p>
          <p className="text-2xl font-black text-[#0097B2] mt-1">{formatINR(totalBilledAmount)}</p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by Bill Number (e.g. RW-INV-2026-0001), Customer Name, or Phone…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
          />
        </div>
        <div className="flex gap-1.5 bg-white p-1 rounded-xl border border-slate-200">
          {(['all', 'invoice', 'estimate'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold capitalize transition cursor-pointer ${
                filterType === t ? 'bg-[#0097B2] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {t === 'all' ? 'All' : t === 'invoice' ? 'Tax Invoices' : 'Estimates'}
            </button>
          ))}
        </div>
      </div>

      {/* Bills Table */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-4 border-[#0097B2] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100 text-xs uppercase text-slate-500">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold">Bill No & Date</th>
                  <th className="text-left px-5 py-3 font-semibold">Type</th>
                  <th className="text-left px-5 py-3 font-semibold">Customer</th>
                  <th className="text-left px-5 py-3 font-semibold">Amount</th>
                  <th className="text-left px-5 py-3 font-semibold">Client Share Link</th>
                  <th className="text-right px-5 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bills.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-400">
                      No bills or estimates found. Click &ldquo;Create Tax Invoice&rdquo; or &ldquo;Create Estimate&rdquo; to generate one!
                    </td>
                  </tr>
                ) : (
                  bills.map((bill) => (
                    <tr key={bill.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-4">
                        <div className="font-bold text-slate-900">{bill.bill_number}</div>
                        <div className="text-xs text-slate-500">{bill.bill_date}</div>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                            bill.bill_type === 'estimate'
                              ? 'bg-pink-50 text-[#C81E6E]'
                              : 'bg-cyan-50 text-[#0097B2]'
                          }`}
                        >
                          {bill.bill_type === 'estimate' ? (
                            <FileText className="w-3 h-3" />
                          ) : (
                            <Receipt className="w-3 h-3" />
                          )}
                          {bill.bill_type === 'estimate' ? 'Estimate' : 'Tax Invoice'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-semibold text-slate-900">{bill.customer_name}</div>
                        <div className="text-xs text-slate-500">{bill.customer_phone}</div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="font-extrabold text-slate-900">{formatINR(bill.grand_total)}</div>
                        <div className="text-[11px] uppercase font-bold text-slate-500">
                          {bill.payment_status}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5">
                          <a
                            href={`/bill/${bill.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-[#E6F7FA] text-slate-700 hover:text-[#0097B2] text-xs font-semibold transition"
                          >
                            <ExternalLink className="w-3 h-3" /> Open
                          </a>
                          <button
                            onClick={() => copyClientLink(bill)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold cursor-pointer"
                            title="Copy direct public link"
                          >
                            {copiedId === bill.id ? (
                              <Check className="w-3 h-3 text-emerald-600" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            {copiedId === bill.id ? 'Copied' : 'Copy'}
                          </button>
                          <button
                            onClick={() => shareWhatsApp(bill)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold cursor-pointer"
                            title="Share on WhatsApp"
                          >
                            <Share2 className="w-3 h-3" /> WA
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => void downloadBillA5Pdf(bill)}
                            className="p-2 rounded-lg bg-[#E6F7FA] text-[#0097B2] hover:bg-[#0097B2] hover:text-white transition cursor-pointer"
                            title="Download A5 PDF"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          {bill.bill_type === 'estimate' && (
                            <button
                              onClick={() => void convertEstimateToInvoice(bill)}
                              className="p-2 rounded-lg hover:bg-cyan-50 text-slate-600 hover:text-[#0097B2] transition cursor-pointer"
                              title="Convert Estimate to Tax Invoice"
                            >
                              <ArrowRightLeft className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            onClick={() => openEdit(bill)}
                            className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-[#0097B2] transition cursor-pointer"
                            title="Edit"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => void handleDelete(bill.id)}
                            className="p-2 rounded-lg hover:bg-red-50 text-slate-600 hover:text-red-600 transition cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create / Edit Bill Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-[#1E293B] text-white">
              <div>
                <h2 className="font-black text-lg">
                  {editingId
                    ? `Edit ${form.bill_type === 'estimate' ? 'Estimate' : 'GST Tax Invoice'}`
                    : `Create ${form.bill_type === 'estimate' ? 'Estimate / Quotation' : 'Manual GST Tax Invoice'}`}
                </h2>
                <p className="text-xs text-cyan-200">
                  Slug: /bill/{previewSlug(form.bill_type, form.customer_name, form.bill_number)}
                </p>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 hover:bg-white/10 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5 flex-1">
              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
                  {errorMsg}
                </div>
              )}

              {/* Bill Type, Number & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Document Type</label>
                  <select
                    value={form.bill_type}
                    onChange={(e) => {
                      const t = e.target.value as BillType;
                      setForm((f) => ({ ...f, bill_type: t }));
                    }}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white font-semibold"
                  >
                    <option value="invoice">GST Tax Invoice</option>
                    <option value="estimate">Estimate / Quotation</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Unique Bill Number *</label>
                  <input
                    type="text"
                    value={form.bill_number}
                    onChange={(e) => setForm((f) => ({ ...f, bill_number: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Bill Date *</label>
                  <input
                    type="date"
                    value={form.bill_date}
                    onChange={(e) => setForm((f) => ({ ...f, bill_date: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">GST Mode & Supply</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    <select
                      value={form.gst_inclusive ? 'incl' : 'excl'}
                      onChange={(e) => setForm((f) => ({ ...f, gst_inclusive: e.target.value === 'incl' }))}
                      className="w-full px-2 py-2 border border-slate-200 rounded-lg text-xs bg-white font-semibold text-[#007A91]"
                    >
                      <option value="incl">GST Included</option>
                      <option value="excl">GST Extra</option>
                    </select>
                    <select
                      value={form.is_igst ? 'igst' : 'cgst'}
                      onChange={(e) => setForm((f) => ({ ...f, is_igst: e.target.value === 'igst' }))}
                      className="w-full px-2 py-2 border border-slate-200 rounded-lg text-xs bg-white"
                    >
                      <option value="cgst">CGST+SGST</option>
                      <option value="igst">IGST</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Customer Details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Customer Name *</label>
                  <input
                    type="text"
                    value={form.customer_name}
                    onChange={(e) => setForm((f) => ({ ...f, customer_name: e.target.value }))}
                    placeholder="e.g. Rajesh Patel"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number *</label>
                  <input
                    type="text"
                    value={form.customer_phone}
                    onChange={(e) => setForm((f) => ({ ...f, customer_phone: e.target.value }))}
                    placeholder="10-digit mobile"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Customer GSTIN (Optional)</label>
                  <input
                    type="text"
                    value={form.customer_gstin}
                    onChange={(e) => setForm((f) => ({ ...f, customer_gstin: e.target.value.toUpperCase() }))}
                    placeholder="B2B GSTIN if any"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm uppercase"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">Customer Address</label>
                  <input
                    type="text"
                    value={form.customer_address}
                    onChange={(e) => setForm((f) => ({ ...f, customer_address: e.target.value }))}
                    placeholder="House/Shop No, Area, City, State"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Place of Supply</label>
                  <input
                    type="text"
                    value={form.place_of_supply}
                    onChange={(e) => setForm((f) => ({ ...f, place_of_supply: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm"
                  />
                </div>
              </div>

              {/* Items Builder */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-black text-slate-900">Items & Guarantee</h3>
                  <button
                    type="button"
                    onClick={() => setForm((f) => ({ ...f, items: [...f.items, makeEmptyItem(18)] }))}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-[#0097B2] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Item
                  </button>
                </div>

                {form.items.map((item, idx) => (
                  <div key={item.id} className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <select
                        value=""
                        onChange={(e) => applyPreset(idx, e.target.value)}
                        className="px-3 py-1.5 rounded-lg border border-cyan-300 bg-cyan-50 text-xs font-bold text-[#007A91]"
                      >
                        <option value="">⚡ Quick Fill Renwells Mattress Rate…</option>
                        {QUICK_PRESETS.map((p) => (
                          <option key={p.label} value={p.label}>{p.label}</option>
                        ))}
                      </select>
                      {form.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setForm((f) => ({
                              ...f,
                              items: f.items.filter((_, i) => i !== idx),
                            }))
                          }
                          className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                        >
                          Remove Item
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5">
                      <div className="col-span-2 sm:col-span-3">
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Item / Mattress Name *</label>
                        <input
                          type="text"
                          value={item.product_name}
                          onChange={(e) => updateItem(idx, { product_name: e.target.value })}
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white font-semibold"
                        />
                      </div>
                      <div className="col-span-2">
                        <label className="block text-[11px] font-bold text-[#C81E6E] mb-1 flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3" /> Guarantee / Warranty
                        </label>
                        <input
                          type="text"
                          value={item.guarantee}
                          onChange={(e) => updateItem(idx, { guarantee: e.target.value })}
                          placeholder="e.g. 5 Years Guarantee"
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">HSN</label>
                        <input
                          type="text"
                          value={item.hsn_code}
                          onChange={(e) => updateItem(idx, { hsn_code: e.target.value })}
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Size (Inches)</label>
                        <input
                          type="text"
                          list={`sizes-${idx}`}
                          value={item.size_inches}
                          onChange={(e) => updateItem(idx, { size_inches: e.target.value })}
                          placeholder="72 × 60 in"
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white"
                        />
                        <datalist id={`sizes-${idx}`}>
                          {STANDARD_MATTRESS_SIZES.map((s) => (
                            <option key={s.code} value={s.dimensionsText} />
                          ))}
                        </datalist>
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Thickness</label>
                        <input
                          type="text"
                          value={item.thickness}
                          onChange={(e) => updateItem(idx, { thickness: e.target.value })}
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Sq. Ft.</label>
                        <input
                          type="number"
                          step="0.01"
                          value={item.sq_ft}
                          onChange={(e) => updateItem(idx, { sq_ft: Number(e.target.value) })}
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Rate / Sq.Ft (₹)</label>
                        <input
                          type="number"
                          value={item.rate_per_sq_ft}
                          onChange={(e) => updateItem(idx, { rate_per_sq_ft: Number(e.target.value) })}
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">Qty</label>
                        <input
                          type="number"
                          min={1}
                          value={item.quantity}
                          onChange={(e) => updateItem(idx, { quantity: Number(e.target.value) })}
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 mb-1">GST %</label>
                        <select
                          value={item.gst_rate}
                          onChange={(e) => updateItem(idx, { gst_rate: Number(e.target.value) })}
                          className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg text-xs bg-white"
                        >
                          <option value={18}>18% GST</option>
                          <option value={12}>12% GST</option>
                          <option value={5}>5% GST</option>
                          <option value={0}>0% (No GST)</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500">Unit Price (₹):</span>
                        <input
                          type="number"
                          value={item.unit_price}
                          onChange={(e) => updateItem(idx, { unit_price: Number(e.target.value) })}
                          className="w-28 px-2 py-1 border border-slate-200 rounded bg-white font-bold"
                        />
                      </div>
                      <div className="font-extrabold text-[#0097B2]">
                        Line Total ({form.gst_inclusive ? 'Incl. GST' : 'Ex-GST'}): {formatINR(item.line_total)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Payment & Totals */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-3">
                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Payment Status</label>
                      <select
                        value={form.payment_status}
                        onChange={(e) => setForm((f) => ({ ...f, payment_status: e.target.value as BillPaymentStatus }))}
                        className="w-full px-2.5 py-2 border border-slate-200 rounded-lg text-xs font-semibold"
                      >
                        <option value="paid">Paid</option>
                        <option value="partial">Partial</option>
                        <option value="unpaid">Unpaid</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Mode</label>
                      <select
                        value={form.payment_method}
                        onChange={(e) => setForm((f) => ({ ...f, payment_method: e.target.value }))}
                        className="w-full px-2.5 py-2 border border-slate-200 rounded-lg text-xs"
                      >
                        <option value="UPI">UPI</option>
                        <option value="Cash">Cash</option>
                        <option value="Bank Transfer">Bank Transfer</option>
                        <option value="Card">Card</option>
                        <option value="Cheque">Cheque</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">Paid (₹)</label>
                      <input
                        type="number"
                        value={form.payment_status === 'paid' ? liveGrandTotal : form.paid_amount}
                        disabled={form.payment_status === 'paid'}
                        onChange={(e) => setForm((f) => ({ ...f, paid_amount: Number(e.target.value) }))}
                        className="w-full px-2.5 py-2 border border-slate-200 rounded-lg text-xs"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">Notes</label>
                    <input
                      type="text"
                      value={form.notes}
                      onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                      placeholder="Optional delivery or custom notes"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-xs"
                    />
                  </div>
                </div>

                <div className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600">
                      Subtotal ({form.gst_inclusive ? 'GST Included' : 'Ex-GST'})
                    </span>
                    <span className="font-bold">{formatINR(liveSubtotal)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600">Discount (₹)</span>
                    <input
                      type="number"
                      min={0}
                      value={form.discount_amount}
                      onChange={(e) => setForm((f) => ({ ...f, discount_amount: Number(e.target.value) }))}
                      className="w-24 px-2 py-1 border border-slate-200 rounded bg-white text-right font-semibold"
                    />
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Taxable Value (Base)</span>
                    <span className="font-semibold">₹{liveTaxable.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">
                      {form.is_igst ? 'IGST (Included)' : 'CGST + SGST (Included)'}
                    </span>
                    <span className="font-bold">₹{liveGst.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="border-t border-slate-200 pt-2 flex justify-between items-center text-base font-black text-[#0097B2]">
                    <span>Grand Total</span>
                    <span>{formatINR(liveGrandTotal)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-slate-100 flex justify-end gap-3 bg-slate-50">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-5 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 bg-white hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void handleSave()}
                disabled={saving}
                className="px-6 py-2.5 bg-[#0097B2] text-white rounded-xl text-sm font-bold hover:bg-[#007a90] disabled:opacity-60 flex items-center gap-2 cursor-pointer"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                {saving ? 'Saving…' : 'Save & Generate A5 Bill'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
