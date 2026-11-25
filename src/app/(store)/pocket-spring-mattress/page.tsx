import type { Metadata } from 'next';
import { CategoryShowcase } from '@/components/storefront/CategoryShowcase';
import { db } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const cats = await db.getCategories(true);
  const cat = cats.find((c) => c.slug === 'pocket-spring-mattress');
  return {
    title: cat?.seo_title || cat?.name || 'Pocket Spring Mattress',
    description: cat?.seo_description || cat?.description,
    alternates: { canonical: '/pocket-spring-mattress' },
  };
}

export default function PocketSpringPage() {
  return <CategoryShowcase slug="pocket-spring-mattress" />;
}
