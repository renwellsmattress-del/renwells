import type { Metadata } from 'next';
import { CategoryShowcase } from '@/components/storefront/CategoryShowcase';
import { db } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cats = await db.getCategories(true);
  const cat = cats.find((c) => c.slug === slug);
  return {
    title: cat?.seo_title || cat?.name || 'Category',
    description: cat?.seo_description || cat?.description,
    alternates: { canonical: `/category/${slug}` },
  };
}

export default async function DynamicCategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CategoryShowcase slug={slug} />;
}
