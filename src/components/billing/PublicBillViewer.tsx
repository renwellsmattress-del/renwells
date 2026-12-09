'use client';

import React, { useState } from 'react';
import { Download, Printer, Share2, ShieldCheck, Check } from 'lucide-react';
import type { GstBill } from '@/lib/db/bills';
import { downloadBillA5Pdf } from '@/lib/utils/bill-pdf';

const COMPANY = {
  gstin: '24ABKFR6426L1ZS',
  legalName: 'RENWELLS ENTERPRISE LLP',
  brandName: 'RENWELLS MATTRESS',
  address:
    '15/1-15/2 Paiki, Plot 7 Paiki A, Suez Farm Road, Pirana, Opp. Gujarat Weight Bridge, Behrampura, Ahmedabad, Gujarat - 380022',
  phone: '+91 97239 28016 / +91 99787 29038',
};

function fmt(n: number): string {
  return `₹${Number(n || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

export function PublicBillViewer({ bill }: { bill: GstBill }) {
  const [downloading, setDownloading] = useState(false);
  const [copied, setCopied] = useState(false);
  const isEstimate = bill.bill_type === 'estimate';

  async function handleDownloadPdf() {
    setDownloading(true);
    try {
      await downloadBillA5Pdf(bill);
    } finally {
      setDownloading(false);
    }
  }

  function handleCopyLink() {
    if (typeof window === 'undefined') return;
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleWhatsApp() {
    if (typeof window === 'undefined') return;
    const label = isEstimate ? 'Estimate / Quotation' : 'GST Tax Invoice';
    const text = `Hello ${bill.customer_name},\nHere is your ${label} (${bill.bill_number}) from RENWELLS MATTRESS.\nTotal: ${fmt(bill.grand_total)}\nDownload A5 PDF: ${window.location.href}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  }

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-3 sm:px-6 print:bg-white print:p-0">
      <style>{`
        @media print {
          @page { size: A5 portrait; margin: 0; }
          body { margin: 0; background: #fff !important; }
        }
      `}</style>

      {/* Top Action Bar (hidden on print) */}
      <div className="max-w-[148mm] mx-auto mb-4 flex flex-wrap items-center justify-between gap-2 print:hidden">
        <div className="text-xs font-semibold text-slate-600">
          {isEstimate ? 'Official Estimate' : 'Official GST Tax Invoice'} • A5 Format
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={downloading}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0097B2] hover:bg-[#007A91] text-white text-xs font-bold shadow-sm transition cursor-pointer disabled:opacity-60"
          >
            <Download className="w-4 h-4" />
            {downloading ? 'Preparing PDF…' : 'Download A5 PDF'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print A5
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold transition cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Share2 className="w-3.5 h-3.5" />}
            {copied ? 'Link Copied!' : 'Copy Link'}
          </button>
          <button
            type="button"
            onClick={handleWhatsApp}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition cursor-pointer"
          >
            WhatsApp
          </button>
        </div>
      </div>

      {/* Exact A5 Sheet (148mm x 210mm) */}
      <div className="max-w-[148mm] min-h-[210mm] mx-auto bg-white shadow-2xl rounded-xl overflow-hidden border border-slate-200 flex flex-col justify-between print:shadow-none print:border-0 print:rounded-none">
        <div>
          {/* Colourful Header */}
          <div className="bg-[#1E293B] text-white px-4 py-3.5 border-b-4 border-[#0097B2]">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="bg-white rounded-lg p-1.5 shrink-0">
                  <img src="/logo.png" alt="Renwells Mattress" className="h-8 w-auto object-contain" />
                </div>
                <div className="space-y-0.5">
                  <h1 className="text-sm font-black tracking-wide text-white">
                    {COMPANY.legalName}
                  </h1>
                  <p className="text-[9.5px] leading-snug text-slate-300 max-w-[240px]">
                    {COMPANY.address}
                  </p>
                  <p className="text-[10px] font-bold text-[#67E8F9] pt-0.5">
                    GSTIN: {COMPANY.gstin} &nbsp;|&nbsp; {COMPANY.phone}
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span
                  className={`inline-block px-2.5 py-1 rounded-md text-[10px] font-black tracking-wider text-white ${
                    isEstimate ? 'bg-[#C81E6E]' : 'bg-[#0097B2]'
                  }`}
                >
                  {isEstimate ? 'ESTIMATE' : 'TAX INVOICE'}
                </span>
                <p className="text-[9px] text-slate-300 mt-1">
                  {isEstimate ? 'Quotation / Proforma' : 'Original for Recipient'}
                </p>
              </div>
            </div>
          </div>

          {/* Customer + Bill Metadata */}
          <div className="p-3.5 grid grid-cols-12 gap-2.5 bg-white">
            <div className="col-span-7 rounded-xl bg-slate-50 border border-slate-200 p-2.5 space-y-0.5">
              <div className="text-[9px] font-extrabold uppercase tracking-wider text-[#0097B2]">
                {isEstimate ? 'Estimate To' : 'Bill To'}
              </div>
              <div className="text-xs font-extrabold text-slate-900">{bill.customer_name}</div>
              <div className="text-[10px] text-slate-600">Ph: {bill.customer_phone}</div>
              {bill.customer_address && (
                <div className="text-[9.5px] text-slate-600 leading-snug">{bill.customer_address}</div>
              )}
              {bill.customer_gstin && (
                <div className="text-[9.5px] font-bold text-slate-800 pt-0.5">
                  Customer GSTIN: {bill.customer_gstin}
                </div>
              )}
            </div>

            <div className="col-span-5 rounded-xl bg-slate-50 border border-slate-200 p-2.5 text-[10px] space-y-1">
              <div>
                <span className="text-slate-400 font-bold block text-[8.5px] uppercase">
                  {isEstimate ? 'Estimate No.' : 'Invoice No.'}
                </span>
                <span className="font-extrabold text-slate-900 text-[11px]">{bill.bill_number}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date:</span>
                <span className="font-bold text-slate-800">{bill.bill_date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Supply:</span>
                <span className="font-semibold text-slate-800">{bill.place_of_supply}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span
                  className={`font-extrabold uppercase ${
                    bill.payment_status === 'paid'
                      ? 'text-emerald-600'
                      : bill.payment_status === 'partial'
                        ? 'text-amber-600'
                        : 'text-rose-600'
                  }`}
                >
                  {bill.payment_status}
                </span>
              </div>
            </div>
          </div>

          {/* Items Table */}
          <div className="px-3.5">
            <div className="rounded-xl overflow-hidden border border-slate-200">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#0097B2] text-white text-[9px] uppercase tracking-wider">
                    <th className="py-1.5 px-2">#</th>
                    <th className="py-1.5 px-2">Item & Size</th>
                    <th className="py-1.5 px-2">Guarantee</th>
                    <th className="py-1.5 px-1.5 text-center">HSN</th>
                    <th className="py-1.5 px-1.5 text-center">Qty</th>
                    <th className="py-1.5 px-1.5 text-center">GST</th>
                    <th className="py-1.5 px-2 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[10px]">
                  {bill.items.map((item, idx) => (
                    <tr key={item.id || idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/70'}>
                      <td className="py-2 px-2 font-bold text-slate-500 align-top">{idx + 1}</td>
                      <td className="py-2 px-2 align-top">
                        <div className="font-bold text-slate-900 leading-tight">{item.product_name}</div>
                        <div className="text-[9px] text-slate-500 mt-0.5">
                          {[
                            item.size_inches,
                            item.thickness,
                            item.sq_ft > 0 ? `${item.sq_ft} sq.ft @ ₹${item.rate_per_sq_ft}` : '',
                          ]
                            .filter(Boolean)
                            .join(' • ')}
                        </div>
                      </td>
                      <td className="py-2 px-2 align-top">
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-pink-50 text-[#C81E6E] font-bold text-[8.5px]">
                          <ShieldCheck className="w-2.5 h-2.5 shrink-0" />
                          {item.guarantee || 'Standard'}
                        </span>
                      </td>
                      <td className="py-2 px-1.5 text-center text-slate-600 align-top">
                        {item.hsn_code || '9404'}
                      </td>
                      <td className="py-2 px-1.5 text-center font-semibold text-slate-800 align-top">
                        {item.quantity}
                      </td>
                      <td className="py-2 px-1.5 text-center text-slate-600 align-top">
                        {item.gst_rate}%
                      </td>
                      <td className="py-2 px-2 text-right font-extrabold text-slate-900 align-top">
                        {fmt(item.line_total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Totals & Payment Summary */}
          <div className="p-3.5 grid grid-cols-12 gap-2.5">
            <div className="col-span-7 rounded-xl bg-cyan-50/70 border border-cyan-200 p-2.5 text-[9.5px] space-y-1">
              <div className="text-[8.5px] font-extrabold uppercase text-[#007A91]">Payment Details</div>
              <div className="text-slate-700">
                Mode: <strong>{bill.payment_method}</strong> &nbsp;|&nbsp; Paid:{' '}
                <strong>{fmt(bill.paid_amount)}</strong>
              </div>
              <div className="text-slate-800 font-bold">
                Balance Due: {fmt(Math.max(0, bill.grand_total - bill.paid_amount))}
              </div>
              {bill.notes && (
                <div className="text-slate-600 pt-0.5">
                  <strong>Note:</strong> {bill.notes}
                </div>
              )}
            </div>

            <div className="col-span-5 rounded-xl bg-slate-50 border border-slate-200 overflow-hidden text-[10px]">
              <div className="p-2.5 space-y-1">
                <div className="flex justify-between text-slate-600">
                  <span>Taxable Value</span>
                  <span className="font-semibold text-slate-900">{fmt(bill.taxable_amount)}</span>
                </div>
                {bill.discount_amount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount</span>
                    <span>-{fmt(bill.discount_amount)}</span>
                  </div>
                )}
                {bill.is_igst ? (
                  <div className="flex justify-between text-slate-600">
                    <span>IGST</span>
                    <span>{fmt(bill.igst_amount)}</span>
                  </div>
                ) : (
                  <>
                    <div className="flex justify-between text-slate-600">
                      <span>CGST</span>
                      <span>{fmt(bill.cgst_amount)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>SGST</span>
                      <span>{fmt(bill.sgst_amount)}</span>
                    </div>
                  </>
                )}
              </div>
              <div className="bg-[#1E293B] text-white px-2.5 py-2 flex items-center justify-between">
                <span className="text-[9.5px] font-extrabold uppercase">Grand Total</span>
                <span className="text-sm font-black text-[#67E8F9]">{fmt(bill.grand_total)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div>
          <div className="px-3.5 pb-3 flex items-end justify-between gap-4 border-t border-slate-100 pt-2.5">
            <div className="max-w-[78mm]">
              <div className="text-[8.5px] font-extrabold uppercase text-slate-500">
                Terms & Guarantee
              </div>
              <p className="text-[8.5px] text-slate-500 leading-snug mt-0.5">{bill.terms}</p>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[9.5px] font-extrabold text-slate-900">
                For, {COMPANY.legalName}
              </div>
              <div className="mt-5 text-[8.5px] text-slate-500 border-t border-slate-300 pt-0.5">
                Authorized Signatory
              </div>
            </div>
          </div>
          <div className="bg-[#0097B2] text-white text-center py-1 text-[8.5px] font-semibold">
            Thank you for choosing RENWELLS MATTRESS • www.renwellsmattress.com
          </div>
        </div>
      </div>
    </div>
  );
}
