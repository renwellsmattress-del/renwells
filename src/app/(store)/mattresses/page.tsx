import type { Metadata } from 'next';
import { db } from '@/lib/db/store';
import { CatalogBrowser } from '@/components/storefront/CatalogBrowser';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'All Mattresses & Sleep Products',
  description:
    'Browse Pocket Spring, PU Foam, Premium Euro-Top mattresses and ergonomic pillows manufactured by Renwells Enterprise LLP.',
  alternates: { canonical: '/mattresses' },
};

export default async function AllMattressesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; size?: string }>;
}) {
  const params = await searchParams;
  const [categories, products] = await Promise.all([
    db.getCategories(true),
    db.getProducts({ onlyActive: true }),
  ]);

  return (
    <div className="bg-white pb-20">
      <div className="bg-[#F8FAFC] border-b border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <span className="text-xs font-bold uppercase tracking-widest text-[#0097B2]">
            RENWELLS COLLECTION
          </span>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-slate-900">
            All Mattresses & Sleep Essentials
          </h1>
          <p className="mt-2 text-slate-600 max-w-2xl text-sm sm:text-base">
            Filter by category, standard bed size (6×4, 6×5, 6×6, 6×7 ft), or custom sizing.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-10">
        <CatalogBrowser
          products={products}
          categories={categories}
          initialCategory={params.category || ''}
          initialSize={params.size || ''}
          initialQuery={params.q || ''}
        />
      </div>
    </div>
  );
}
