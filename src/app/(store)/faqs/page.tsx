import type { Metadata } from 'next';
import { FaqAccordionSection } from '@/components/storefront/HomeInteractive';
import { HOME_FAQS } from '@/lib/data/faqs';
import { BreadcrumbJsonLd, FaqJsonLd } from '@/components/seo/StructuredData';
import { db } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions',
  description:
    'Answers about Renwells mattresses, custom sizing, ISO 9001:2015 manufacturing, payments, and shipping.',
  alternates: { canonical: '/faqs' },
};

export default async function FaqsPage() {
  const settings = await db.getSettings();
  const baseUrl = settings.seo.canonicalBaseUrl || 'https://renwellsmattress.com';

  return (
    <div className="bg-white">
      <FaqJsonLd items={HOME_FAQS} />
      <BreadcrumbJsonLd
        baseUrl={baseUrl}
        items={[
          { name: 'Home', path: '/' },
          { name: 'FAQs', path: '/faqs' },
        ]}
      />
      <div className="bg-[#F8FAFC] border-b border-slate-200 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Sleep, Sizing & Order FAQs
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Everything you need to know before ordering your Renwells mattress.
          </p>
        </div>
      </div>
      <FaqAccordionSection />
    </div>
  );
}
