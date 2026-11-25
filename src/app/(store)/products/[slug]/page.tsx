import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db/store';
import { ProductDetailClient } from '@/components/storefront/ProductDetailClient';
import { ProductCard } from '@/components/storefront/ProductCard';
import { BreadcrumbJsonLd, ProductJsonLd } from '@/components/seo/StructuredData';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await db.getProductBySlug(slug);
  if (!product) return { title: 'Product Not Found' };
  const primaryImage = product.images.find((i) => i.is_primary) || product.images[0];
  return {
    title: product.seo_title || product.name,
    description: product.seo_description || product.short_description,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: product.seo_title || product.name,
      description: product.seo_description || product.short_description,
      images: primaryImage ? [{ url: primaryImage.image_url }] : undefined,
    },
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [product, allProducts, settings] = await Promise.all([
    db.getProductBySlug(slug),
    db.getProducts({ onlyActive: true }),
    db.getSettings(),
  ]);

  if (!product) notFound();

  const reviews = await db.getReviews(true, product.id);
  const related = allProducts
    .filter((p) => p.id !== product.id)
    .slice(0, 3);
  const baseUrl = settings.seo.canonicalBaseUrl || 'https://renwellsmattress.com';

  return (
    <div className="bg-white py-8 sm:py-12">
      <ProductJsonLd product={product} baseUrl={baseUrl} reviews={reviews} />
      <BreadcrumbJsonLd
        baseUrl={baseUrl}
        items={[
          { name: 'Home', path: '/' },
          {
            name: product.category?.name || 'Mattresses',
            path: product.category ? `/${product.category.slug}` : '/mattresses',
          },
          { name: product.name, path: `/products/${product.slug}` },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-12">
        <nav className="text-xs font-semibold text-slate-500 flex flex-wrap items-center gap-2">
          <Link href="/" className="hover:text-[#0097B2]">
            Home
          </Link>
          <span>/</span>
          <Link
            href={product.category ? `/${product.category.slug}` : '/mattresses'}
            className="hover:text-[#0097B2]"
          >
            {product.category?.name || 'Mattresses'}
          </Link>
          <span>/</span>
          <span className="text-slate-900">{product.name}</span>
        </nav>

        <ProductDetailClient product={product} reviews={reviews} />

        {related.length > 0 && (
          <div className="border-t border-slate-200 pt-12">
            <h2 className="text-2xl font-extrabold text-slate-900 mb-6">
              Related Sleep Products
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
