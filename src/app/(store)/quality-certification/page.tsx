import type { Metadata } from 'next';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import { db } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Quality & Certification (ISO 9001:2015)',
  description:
    'RENWELLS ENTERPRISE LLP follows ISO 9001:2015 quality management standards across raw material checks and final mattress inspection.',
  alternates: { canonical: '/quality-certification' },
};

export default async function QualityCertificationPage() {
  const settings = await db.getSettings();
  return (
    <div className="bg-white pb-20">
      <div className="bg-[#F8FAFC] border-b border-slate-200 py-14">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#0097B2]">
            <ShieldCheck className="w-4 h-4" /> Verified Standard
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Quality & {settings.general.certification} Certification
          </h1>
          <p className="text-slate-600 text-sm sm:text-base max-w-2xl">
            {settings.general.companyName} maintains an {settings.general.certification} certified
            quality management framework for consistent comfort, durability, and customer
            satisfaction.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-12 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        <img
          src="/images/quality-inspection.jpg"
          alt="ISO 9001:2015 mattress inspection"
          className="rounded-2xl border border-slate-200 shadow-sm w-full object-cover aspect-[4/3]"
        />
        <div className="space-y-4">
          <h2 className="text-2xl font-extrabold text-slate-900">
            Our {settings.general.certification} Quality Checkpoints
          </h2>
          <ul className="space-y-3 text-sm text-slate-700">
            {[
              'Raw foam density and resilience batch verification',
              'Pocket spring coil tempering & fabric encasement checks',
              'Multi-needle top panel quilting tension inspection',
              'Exact length, width, and thickness tolerance measurement',
              'Protective multi-layer packaging prior to dispatch',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-[#0097B2] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
