import type { Metadata } from 'next';
import { CategoryShowcase } from '@/components/storefront/CategoryShowcase';
import { db } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const cats = await db.getCategories(true);
  const cat = cats.find((c) => c.slug === 'pillows-accessories');
  return {
    title: cat?.seo_title || cat?.name || 'Pillows & Accessories',
    description: cat?.seo_description || cat?.description,
    alternates: { canonical: '/pillows-accessories' },
  };
}

export default function PillowsAccessoriesPage() {
  return <CategoryShowcase slug="pillows-accessories" />;
}
