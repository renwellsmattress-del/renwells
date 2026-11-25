import type { Metadata } from 'next';
import Link from 'next/link';
import { Ruler } from 'lucide-react';
import { db } from '@/lib/db/store';
import { CatalogBrowser } from '@/components/storefront/CatalogBrowser';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Mattress by Size | Renwells Mattress',
  description:
    'Find Renwells mattresses by exact bed size: 30×72, 36×72, 48×72, 60×72, 72×72, 60×78, 72×78, 72×84 inches. Custom made-to-order also available.',
  alternates: { canonical: '/mattress-by-size' },
};

const SIZE_CARDS = [
  { label: 'Single',       inches: '30 × 72 in', value: '30 × 72' },
  { label: 'Single Large', inches: '36 × 72 in', value: '36 × 72' },
  { label: 'Double',       inches: '48 × 72 in', value: '48 × 72' },
  { label: 'Queen',        inches: '60 × 72 in', value: '60 × 72' },
  { label: 'King',         inches: '72 × 72 in', value: '72 × 72' },
  { label: 'Queen Long',   inches: '60 × 78 in', value: '60 × 78' },
  { label: 'King Long',    inches: '72 × 78 in', value: '72 × 78' },
  { label: 'Super King',   inches: '72 × 84 in', value: '72 × 84' },
  { label: 'Custom Sizes', inches: 'Made to Order', value: 'Custom' },
];

export default async function MattressBySizePage({
  searchParams,
}: {
  searchParams: Promise<{ size?: string }>;
}) {
  const params = await searchParams;
  const activeSize = params.size || '';
  const [categories, products] = await Promise.all([
    db.getCategories(true),
    db.getProducts({ onlyActive: true }),
  ]);

  return (
    <div className="bg-white pb-20">
      <div className="bg-[#F8FAFC] border-b border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#0097B2]">
              <Ruler className="w-4 h-4" /> Precision Bed Sizing
            </span>
            <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-slate-900">
              Shop Mattress by Size
            </h1>
            <p className="mt-2 text-slate-600 text-sm sm:text-base max-w-2xl">
              Select a size below to filter matching Renwells mattresses, or choose Custom Sizes to
              enter your exact bed frame measurements.
            </p>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
            {SIZE_CARDS.map((card) => {
              const selected = activeSize.toLowerCase() === card.value.toLowerCase();
              return (
                <Link
                  key={card.value}
                  href={`/mattress-by-size?size=${encodeURIComponent(card.value)}`}
                  className={`p-4 rounded-2xl border transition ${
                    selected
                      ? 'bg-[#0097B2] text-white border-[#0097B2] shadow-md'
                      : 'bg-white text-slate-800 border-slate-200 hover:border-[#0097B2]'
                  }`}
                >
                  <div className="font-extrabold text-base">{card.label}</div>
                  <div
                    className={`text-xs mt-0.5 ${
                      selected ? 'text-cyan-100' : 'text-slate-500'
                    }`}
                  >
                    {card.inches}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10">
        <CatalogBrowser
          products={products}
          categories={categories}
          initialSize={activeSize}
        />
      </div>
    </div>
  );
}
