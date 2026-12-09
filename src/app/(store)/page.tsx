import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ShieldCheck,
  Award,
  Layers,
  Headphones,
  Factory,
  Star,
  ArrowRight,
  CheckCircle,
} from 'lucide-react';
import { db } from '@/lib/db/store';
import { ProductCard } from '@/components/storefront/ProductCard';
import {
  SizeGuideSection,
  FaqAccordionSection,
  ContactEnquirySection,
} from '@/components/storefront/HomeInteractive';
import { HOME_FAQS } from '@/lib/data/faqs';
import {
  WebSiteJsonLd,
  LocalBusinessJsonLd,
  FaqJsonLd,
} from '@/components/seo/StructuredData';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const settings = await db.getSettings();
  return {
    title: settings.seo.siteTitle,
    description: settings.seo.defaultDescription,
    alternates: { canonical: '/' },
  };
}

export default async function HomePage() {
  const [categories, bestSellers, allProducts, banners, reviews, settings] =
    await Promise.all([
      db.getCategories(true),
      db.getProducts({ onlyActive: true, bestSellersOnly: true }),
      db.getProducts({ onlyActive: true }),
      db.getBanners(true),
      db.getReviews(true),
      db.getSettings(),
    ]);

  const heroBanner = banners.find((b) => b.position === 'hero') || {
    title: 'Experience the Science of Better Sleep',
    subtitle: 'Premium Comfort. Quality Craftsmanship. Better Living.',
    cta_primary_text: 'SHOP MATTRESSES',
    cta_primary_link: '/mattresses',
    cta_secondary_text: 'EXPLORE COLLECTION',
    cta_secondary_link: '/premium-mattress',
    image_url: '/images/hero-bedroom.jpg',
  };

  const featuredProducts = bestSellers.length > 0 ? bestSellers : allProducts.slice(0, 4);

  return (
    <div className="bg-white">
      <WebSiteJsonLd settings={settings} />
      <LocalBusinessJsonLd settings={settings} />
      <FaqJsonLd items={HOME_FAQS} />
      {/* Section 3: Hero Banner */}
      <section className="relative bg-slate-900 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroBanner.image_url}
            alt="RENWELLS MATTRESS luxury modern bedroom"
            className="w-full h-full object-cover object-center opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/85 via-slate-900/55 to-slate-900/20" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 py-20 sm:py-28 lg:py-36">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-xs font-semibold text-cyan-200">
              <ShieldCheck className="w-4 h-4 text-[#0097B2]" />
              {settings.general.certification} Certified Manufacturing •{' '}
              {settings.general.companyName}
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.1]">
              {heroBanner.title}
            </h1>

            <p className="text-base sm:text-xl text-slate-200 font-medium leading-relaxed">
              {heroBanner.subtitle}
            </p>

            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                href={heroBanner.cta_primary_link || '/mattresses'}
                className="inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-[#0097B2] hover:bg-[#007A91] text-white font-bold text-sm tracking-wide shadow-lg shadow-[#0097B2]/30 transition"
              >
                {heroBanner.cta_primary_text || 'SHOP MATTRESSES'}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href={heroBanner.cta_secondary_link || '/premium-mattress'}
                className="inline-flex items-center gap-2 px-7 py-4 rounded-xl bg-white/95 hover:bg-white text-slate-900 font-bold text-sm tracking-wide transition"
              >
                {heroBanner.cta_secondary_text || 'EXPLORE COLLECTION'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4: Shop by Category (Admin Configured) */}
      {categories.length > 0 && (
        <section className="py-16 sm:py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#0097B2]">
                  Curated Sleep Collections
                </span>
                <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Shop by Category
                </h2>
              </div>
              <Link
                href="/mattresses"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0097B2] hover:text-[#007A91]"
              >
                View All Mattresses <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="card-elevated rounded-2xl overflow-hidden group flex flex-col"
                >
                  <div className="aspect-[4/3] bg-slate-100 overflow-hidden">
                    <img
                      src={cat.image_url || '/images/pocket-spring.jpg'}
                      alt={cat.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900 group-hover:text-[#0097B2] transition">
                        {cat.name}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-slate-600 line-clamp-2">
                        {cat.description}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0097B2]">
                      Explore Range <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 5: Best Selling Products */}
      {featuredProducts.length > 0 && (
        <section className="py-16 sm:py-20 bg-[#F8FAFC] border-y border-slate-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#D92B2B]">
                  Customer Favorites
                </span>
                <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
                  Best Selling Products
                </h2>
                {settings.general.showDemoBanner && (
                  <p className="mt-1.5 text-xs text-slate-500">
                    Sample catalog items labelled &ldquo;Demo Item&rdquo; can be edited or replaced anytime from the Admin Panel.
                  </p>
                )}
              </div>
              <Link
                href="/mattresses"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0097B2] hover:text-[#007A91]"
              >
                Explore All Products <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 6: Why Choose Renwells? */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-[#C81E6E]">
              The Renwells Advantage
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
              Why Choose Renwells?
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              Built in Ahmedabad by {settings.general.companyName} under{' '}
              {settings.general.certification} quality systems.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                icon: Award,
                color: 'text-[#0097B2] bg-[#E6F7FA]',
                title: 'Quality Manufacturing',
                desc: `Manufactured at our Baherampura, Ahmedabad plant under ${settings.general.certification} certified quality processes.`,
              },
              {
                icon: Layers,
                color: 'text-[#C81E6E] bg-pink-50',
                title: 'Premium Comfort',
                desc: 'Engineered multi-layer constructions combining breathable knitted fabrics, resilient foams, and pocketed coils.',
              },
              {
                icon: CheckCircle,
                color: 'text-[#D92B2B] bg-red-50',
                title: 'Multiple Mattress Options',
                desc: 'Choose across Pocket Spring, PU Foam, Premium Euro-Top, and standard or custom cot sizes.',
              },
              {
                icon: Headphones,
                color: 'text-[#0097B2] bg-[#E6F7FA]',
                title: 'Customer Support',
                desc: 'Direct guidance from our factory sleep desk via phone, WhatsApp, and trackable order service.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-2xl border border-slate-200 bg-white hover:border-[#0097B2] transition"
                >
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${item.color}`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 7: Mattress Size Guide */}
      <SizeGuideSection />

      {/* Section 8: Manufacturing Excellence */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#0097B2]">
              <Factory className="w-4 h-4" /> Direct From Factory
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Manufacturing Excellence in Ahmedabad
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Every Renwells mattress is crafted at {settings.general.companyName}’s production
              unit in Baherampura, Ahmedabad. From automated quilting and precision foam bonding to
              strict dimensional verification, our {settings.general.certification} workflow ensures
              consistent quality across every standard and custom mattress.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-bold text-[#0097B2] uppercase">Certification</p>
                <p className="mt-1 font-extrabold text-slate-900">
                  {settings.general.certification}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-xs font-bold text-[#C81E6E] uppercase">Custom Sizing</p>
                <p className="mt-1 font-extrabold text-slate-900">Made to Order</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/manufacturing"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0097B2] hover:bg-[#007A91] text-white font-bold text-sm transition"
              >
                Explore Our Factory <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/quality-certification"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-300 text-slate-800 hover:border-[#0097B2] font-bold text-sm transition"
              >
                Quality Standards
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2 rounded-2xl overflow-hidden border border-slate-200 shadow-sm aspect-[16/9]">
              <img
                src="/images/manufacturing-facility.jpg"
                alt="Renwells Mattress automated quilting and manufacturing line in Ahmedabad"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm aspect-[4/3]">
              <img
                src="/images/quality-inspection.jpg"
                alt="Renwells quality control team inspecting mattress dimensions"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm aspect-[4/3]">
              <img
                src="/images/mattress-layers.jpg"
                alt="Renwells multi-layer pocket spring and comfort foam structure"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section 9: Customer Reviews */}
      {reviews.length > 0 && (
        <section className="py-16 sm:py-20 bg-[#F8FAFC] border-y border-slate-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto mb-12">
              <span className="text-xs font-bold uppercase tracking-widest text-[#0097B2]">
                Verified Feedback
              </span>
              <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
                Customer Reviews
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.slice(0, 6).map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: rev.rating }).map((_, idx) => (
                          <Star key={idx} className="w-4 h-4 fill-current" />
                        ))}
                      </div>
                      {rev.is_demo && (
                        <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-500">
                          Demo Sample
                        </span>
                      )}
                    </div>
                    <h3 className="font-bold text-slate-900 text-base">{rev.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
                    <span className="font-bold text-slate-800">{rev.customer_name}</span>
                    <span>{rev.city || 'India'}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Section 10: FAQ */}
      <FaqAccordionSection />

      {/* Section 11: Contact & WhatsApp Enquiry */}
      <ContactEnquirySection settings={settings.general} products={allProducts} />
    </div>
  );
}
