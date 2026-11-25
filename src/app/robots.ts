import type { MetadataRoute } from 'next';
import { db } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await db.getSettings();
  const baseUrl = settings.seo.canonicalBaseUrl || 'https://renwellsmattress.com';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/api/', '/checkout', '/account', '/cart'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
