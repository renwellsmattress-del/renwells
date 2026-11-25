'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ChevronDown,
  Ruler,
  Send,
  CheckCircle2,
  MessageCircle,
  Phone,
  MapPin,
  ArrowRight,
} from 'lucide-react';
import type { GeneralSettings, ProductWithDetails } from '@/types/database';

const SIZE_GUIDE = [
  {
    label: '6 × 4 feet',
    inches: '72 × 48 inches',
    bestFor: 'Single Sleepers & Compact Guest Rooms',
    description:
      'Generous single-bed comfort with extra shoulder width for restful sleep without occupying large floor area.',
    query: '6 × 4',
  },
  {
    label: '6 × 5 feet',
    inches: '72 × 60 inches',
    bestFor: 'Couples & Standard Bedrooms (Queen)',
    description:
      'India’s most popular couple mattress size balancing comfortable two-person space with practical bedroom layout.',
    query: '6 × 5',
  },
  {
    label: '6 × 6 feet',
    inches: '72 × 72 inches',
    bestFor: 'Master Bedrooms & Families (King)',
    description:
      'Spacious square King layout ideal for couples who value personal sleep zones or families co-sleeping.',
    query: '6 × 6',
  },
  {
    label: '6 × 7 feet',
    inches: '72 × 84 inches',
    bestFor: 'Large Master Suites (Extended King)',
    description:
      'Maximum width mattress engineered for expansive master bed frames and luxury hotel-style comfort.',
    query: '6 × 7',
  },
  {
    label: 'Custom sizes',
    inches: 'Made to Your Cot Dimensions',
    bestFor: 'Bespoke Wood / Modular Bed Frames',
    description:
      'Direct factory custom cutting at our Ahmedabad plant for non-standard length, width, or thickness requirements.',
    query: 'Custom',
  },
];

import { HOME_FAQS } from '@/lib/data/faqs';

export function SizeGuideSection() {
  const [selectedIdx, setSelectedIdx] = useState(1);
  const current = SIZE_GUIDE[selectedIdx];

  return (
    <section className="py-16 sm:py-20 bg-[#F8FAFC] border-y border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#0097B2]">
              <Ruler className="w-4 h-4" /> Precision Sizing
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
              Mattress Size Guide
            </h2>
            <p className="mt-2 text-slate-600 max-w-2xl text-sm sm:text-base">
              Pick a standard Indian bed dimension or request factory-tailored custom sizing.
            </p>
          </div>
          <Link
            href="/mattress-by-size"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0097B2] hover:text-[#007A91]"
          >
            Browse All Sizes <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
          {SIZE_GUIDE.map((size, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={size.label}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`text-left p-4 rounded-2xl border transition cursor-pointer ${
                  active
                    ? 'bg-[#0097B2] text-white border-[#0097B2] shadow-lg shadow-[#0097B2]/20'
                    : 'bg-white text-slate-800 border-slate-200 hover:border-[#0097B2]'
                }`}
              >
                <div className="font-extrabold text-base">{size.label}</div>
                <div
                  className={`text-xs mt-1 ${
                    active ? 'text-cyan-100' : 'text-slate-500'
                  }`}
                >
                  {size.inches}
                </div>
              </button>
            );
          })}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-xs">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#E6F7FA] text-[#0097B2]">
              {current.bestFor}
            </span>
            <h3 className="text-xl font-extrabold text-slate-900">
              {current.label} ({current.inches})
            </h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              {current.description}
            </p>
          </div>
          <Link
            href={`/mattress-by-size?size=${encodeURIComponent(current.query)}`}
            className="shrink-0 inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-[#1E293B] hover:bg-[#0097B2] text-white font-bold text-sm transition"
          >
            Shop {current.label}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

export function FaqAccordionSection() {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  return (
    <section className="py-12 sm:py-16 bg-white">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <div className="flex items-baseline justify-between mb-6">
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            Quick FAQs
          </h2>
          <Link
            href="/faqs"
            className="text-xs sm:text-sm font-semibold text-[#0097B2] hover:underline"
          >
            All FAQs →
          </Link>
        </div>

        <div className="divide-y divide-slate-200 border-y border-slate-200">
          {HOME_FAQS.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full py-3.5 text-left flex items-center justify-between gap-4 font-semibold text-slate-800 hover:text-[#0097B2] transition cursor-pointer"
                >
                  <span className="text-sm">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 shrink-0 text-slate-400 transition-transform ${
                      isOpen ? 'rotate-180 text-[#0097B2]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ContactEnquirySection({
  settings,
  products,
}: {
  settings: GeneralSettings;
  products: ProductWithDetails[];
}) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    city: '',
    interested_product_id: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedMsg, setSubmittedMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');
    setSubmittedMsg('');
    try {
      const res = await fetch('/api/storefront/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          lead_source: 'website_enquiry',
          interested_product_id: form.interested_product_id || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Unable to submit enquiry.');
      } else {
        setSubmittedMsg(data.message || 'Enquiry submitted!');
        setForm({
          name: '',
          phone: '',
          email: '',
          city: '',
          interested_product_id: '',
          notes: '',
        });
      }
    } catch {
      setErrorMsg('Network error. Please try again or call us directly.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="py-16 sm:py-20 bg-[#F8FAFC] border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#D92B2B]">
              Direct Factory Support
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
              Need Custom Sizes or Sleep Advice?
            </h2>
            <p className="mt-2 text-slate-600 text-sm sm:text-base">
              Connect with our Ahmedabad manufacturing & customer care team for personalised
              mattress guidance, bulk hospitality orders, or custom bed measurements.
            </p>
          </div>

          <div className="space-y-4 bg-white p-6 rounded-2xl border border-slate-200">
            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-[#0097B2] shrink-0 mt-0.5" />
              <div className="text-sm text-slate-700">
                <p className="font-bold text-slate-900">{settings.companyName}</p>
                <p>{settings.address}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Phone className="w-5 h-5 text-[#0097B2] shrink-0" />
              <div>
                <a
                  href={`tel:+91${settings.phonePrimary}`}
                  className="font-bold text-slate-900 hover:text-[#0097B2]"
                >
                  +91 {settings.phonePrimary}
                </a>
                <span className="mx-2 text-slate-400">/</span>
                <a
                  href={`tel:+91${settings.phoneSecondary}`}
                  className="font-bold text-slate-900 hover:text-[#0097B2]"
                >
                  +91 {settings.phoneSecondary}
                </a>
              </div>
            </div>
            <a
              href={`https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
                'Hello RENWELLS MATTRESS, I would like to enquire about a mattress.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#1EB958] text-white font-bold text-sm transition"
            >
              <MessageCircle className="w-5 h-5" />
              Chat Directly on WhatsApp
            </a>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
          <h3 className="text-xl font-extrabold text-slate-900 mb-1">
            Request a Call Back / Quote
          </h3>
          <p className="text-xs text-slate-500 mb-5">
            Every enquiry goes directly to the Renwells CRM sales desk.
          </p>

          {submittedMsg && (
            <div className="mb-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 shrink-0" />
              <span>{submittedMsg}</span>
            </div>
          )}
          {errorMsg && (
            <div className="mb-5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your full name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="10-digit mobile number"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="Optional email address"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">City</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="e.g. Ahmedabad, Surat"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mattress / Product Interest
              </label>
              <select
                value={form.interested_product_id}
                onChange={(e) =>
                  setForm({ ...form, interested_product_id: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
              >
                <option value="">General Sleep / Custom Size Consultation</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Message / Dimensions Needed
              </label>
              <textarea
                rows={3}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Share your bed size, preferred firmness, or delivery PIN code..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-[#0097B2] hover:bg-[#007A91] text-white font-bold text-sm transition cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Submitting...' : 'Submit Enquiry'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
