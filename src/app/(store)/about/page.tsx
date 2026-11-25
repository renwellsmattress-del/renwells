import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, Factory, MapPin, Award } from 'lucide-react';
import { db } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Renwells',
  description:
    'Learn about RENWELLS MATTRESS, manufactured by RENWELLS ENTERPRISE LLP in Ahmedabad, Gujarat under ISO 9001:2015 quality systems.',
  alternates: { canonical: '/about' },
};

export default async function AboutPage() {
  const settings = await db.getSettings();
  return (
    <div className="bg-white pb-20">
      <div className="bg-[#F8FAFC] border-b border-slate-200 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#0097B2]">
              <Award className="w-4 h-4" /> {settings.general.certification} Certified
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              About {settings.general.brandName}
            </h1>
            <p className="text-base text-slate-600 leading-relaxed">
              Manufactured by <strong>{settings.general.companyName}</strong> in Ahmedabad,
              Gujarat, Renwells Mattress is committed to pairing ergonomic sleep science with
              dependable Indian manufacturing craftsmanship.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/mattresses"
                className="px-6 py-3 rounded-xl bg-[#0097B2] text-white font-bold text-sm hover:bg-[#007A91] transition"
              >
                Explore Mattresses
              </Link>
              <Link
                href="/manufacturing"
                className="px-6 py-3 rounded-xl border border-slate-300 text-slate-800 font-bold text-sm hover:border-[#0097B2] transition"
              >
                Our Factory
              </Link>
            </div>
          </div>
          <div className="lg:col-span-5">
            <img
              src="/images/hero-bedroom.jpg"
              alt="Renwells Mattress Craftsmanship"
              className="rounded-2xl border border-slate-200 shadow-sm w-full aspect-[4/3] object-cover"
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl border border-slate-200 space-y-2">
          <Factory className="w-7 h-7 text-[#0097B2]" />
          <h2 className="font-bold text-lg text-slate-900">Direct Manufacturing</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Every Pocket Spring, PU Foam, and Premium Euro-Top mattress is produced directly at
            our Ahmedabad facility without unnecessary middlemen.
          </p>
        </div>
        <div className="p-6 rounded-2xl border border-slate-200 space-y-2">
          <ShieldCheck className="w-7 h-7 text-[#C81E6E]" />
          <h2 className="font-bold text-lg text-slate-900">
            {settings.general.certification} Quality System
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Our standardized inspection procedures verify foam density, pocket spring coil
            tension, quilting uniformity, and edge finishing.
          </p>
        </div>
        <div className="p-6 rounded-2xl border border-slate-200 space-y-2">
          <MapPin className="w-7 h-7 text-[#D92B2B]" />
          <h2 className="font-bold text-lg text-slate-900">Ahmedabad Headquarters</h2>
          <p className="text-sm text-slate-600 leading-relaxed">{settings.general.address}</p>
        </div>
      </div>
    </div>
  );
}
