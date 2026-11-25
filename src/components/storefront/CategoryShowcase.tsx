import Link from 'next/link';
import { db } from '@/lib/db/store';
import { ProductCard } from '@/components/storefront/ProductCard';
import { BreadcrumbJsonLd } from '@/components/seo/StructuredData';

export async function CategoryShowcase({ slug }: { slug: string }) {
  const [categories, products, settings] = await Promise.all([
    db.getCategories(true),
    db.getProducts({ onlyActive: true, categorySlug: slug }),
    db.getSettings(),
  ]);

  const category = categories.find((c) => c.slug === slug);
  const baseUrl = settings.seo.canonicalBaseUrl || 'https://renwellsmattress.com';

  if (!category) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-slate-900">
          Category Currently Unavailable
        </h1>
        <p className="text-slate-600 text-sm">
          Only categories enabled by the store administrator are displayed here.
        </p>
        <Link
          href="/mattresses"
          className="inline-block px-6 py-3 rounded-xl bg-[#0097B2] text-white font-bold text-sm"
        >
          Browse All Available Mattresses
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white pb-20">
      <BreadcrumbJsonLd
        baseUrl={baseUrl}
        items={[
          { name: 'Home', path: '/' },
          { name: 'All Mattresses', path: '/mattresses' },
          { name: category.name, path: `/${category.slug}` },
        ]}
      />

      {/* Header Banner */}
      <div className="bg-[#F8FAFC] border-b border-slate-200 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <nav className="text-xs font-semibold text-slate-500 flex items-center gap-2">
              <Link href="/" className="hover:text-[#0097B2]">
                Home
              </Link>
              <span>/</span>
              <Link href="/mattresses" className="hover:text-[#0097B2]">
                Catalog
              </Link>
              <span>/</span>
              <span className="text-[#0097B2]">{category.name}</span>
            </nav>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
              {category.name}
            </h1>
            <p className="text-slate-600 text-sm sm:text-base max-w-2xl leading-relaxed">
              {category.description}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="rounded-2xl overflow-hidden border border-slate-200 aspect-[16/9] shadow-sm">
              <img
                src={category.image_url || '/images/pocket-spring.jpg'}
                alt={category.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Category Products */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12">
        {products.length === 0 ? (
          <div className="text-center py-16 bg-slate-50 rounded-2xl border border-slate-200">
            <p className="font-bold text-slate-800">
              No active products in {category.name} yet.
            </p>
            <Link
              href="/mattresses"
              className="mt-4 inline-block px-5 py-2.5 rounded-xl bg-[#0097B2] text-white text-sm font-semibold"
            >
              View All Mattresses
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
