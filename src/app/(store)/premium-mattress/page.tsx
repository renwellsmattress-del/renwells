import type { Metadata } from 'next';
import { CategoryShowcase } from '@/components/storefront/CategoryShowcase';
import { db } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const cats = await db.getCategories(true);
  const cat = cats.find((c) => c.slug === 'premium-mattress');
  return {
    title: cat?.seo_title || cat?.name || 'Premium Mattress',
    description: cat?.seo_description || cat?.description,
    alternates: { canonical: '/premium-mattress' },
  };
}

export default function PremiumMattressPage() {
  return <CategoryShowcase slug="premium-mattress" />;
}
