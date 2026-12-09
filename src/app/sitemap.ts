import type { MetadataRoute } from 'next';
import { db } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, categories, products, blogs] = await Promise.all([
    db.getSettings(),
    db.getCategories(true),
    db.getProducts({ onlyActive: true }),
    db.getBlogs(true),
  ]);

  const baseUrl = settings.seo.canonicalBaseUrl || 'https://renwellsmattress.com';
  const now = new Date();

  const staticRoutes = [
    '',
    '/mattresses',
    '/mattress-by-size',
    '/about',
    '/manufacturing',
    '/quality-certification',
    '/contact',
    '/blog',
    '/faqs',
    '/track-order',
    '/privacy-policy',
    '/terms-conditions',
    '/return-refund-policy',
    '/shipping-policy',
  ];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: now,
    changeFrequency: route === '' ? 'daily' : 'weekly',
    priority: route === '' ? 1.0 : 0.8,
  }));

  for (const cat of categories) {
    entries.push({
      url: `${baseUrl}/category/${cat.slug}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    });
  }

  for (const prod of products) {
    entries.push({
      url: `${baseUrl}/products/${prod.slug}`,
      lastModified: new Date(prod.updated_at || now),
      changeFrequency: 'weekly',
      priority: 0.9,
    });
  }

  for (const post of blogs) {
    entries.push({
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: new Date(post.updated_at || now),
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  }

  return entries;
}
