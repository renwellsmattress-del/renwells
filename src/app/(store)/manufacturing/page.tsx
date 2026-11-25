import type { Metadata } from 'next';
import Link from 'next/link';
import { Factory, CheckCircle2 } from 'lucide-react';
import { db } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Manufacturing Facility',
  description:
    'Inside RENWELLS ENTERPRISE LLP’s ISO 9001:2015 certified mattress manufacturing plant in Baherampura, Ahmedabad.',
  alternates: { canonical: '/manufacturing' },
};

export default async function ManufacturingPage() {
  const settings = await db.getSettings();
  return (
    <div className="bg-white pb-20">
      <div className="bg-[#F8FAFC] border-b border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-4">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#0097B2]">
            <Factory className="w-4 h-4" /> Ahmedabad Production Unit
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Manufacturing Excellence
          </h1>
          <p className="text-slate-600 max-w-3xl text-sm sm:text-base">
            Located at {settings.general.address}, our manufacturing unit produces Pocket Spring,
            PU Foam, and Hybrid Euro-Top mattresses in both standard and custom bed dimensions.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <img
            src="/images/manufacturing-facility.jpg"
            alt="Renwells automated quilting line"
            className="rounded-2xl border border-slate-200 aspect-[16/10] object-cover w-full"
          />
          <img
            src="/images/quality-inspection.jpg"
            alt="Renwells finished mattress dimensional inspection"
            className="rounded-2xl border border-slate-200 aspect-[16/10] object-cover w-full"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              step: '01. Material Sourcing & Testing',
              text: 'Virgin high-density PU foams, tempered pocket coil units, and breathable knitted fabrics are verified before assembly.',
            },
            {
              step: '02. Precision Quilting & Bonding',
              text: 'Multi-needle quilting and tailored tape-edge stitching secure comfort layers for long-term durability.',
            },
            {
              step: '03. Final Dimensional Verification',
              text: 'Every standard and custom-cut mattress undergoes length, width, thickness, and seam inspection prior to dispatch.',
            },
          ].map((s) => (
            <div key={s.step} className="p-6 rounded-2xl border border-slate-200 bg-slate-50">
              <CheckCircle2 className="w-6 h-6 text-[#0097B2] mb-3" />
              <h2 className="font-bold text-slate-900">{s.step}</h2>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">{s.text}</p>
            </div>
          ))}
        </div>

        <div className="text-center">
          <Link
            href="/contact"
            className="inline-block px-7 py-3.5 rounded-xl bg-[#0097B2] text-white font-bold text-sm hover:bg-[#007A91] transition"
          >
            Request Custom Factory Order
          </Link>
        </div>
      </div>
    </div>
  );
}
