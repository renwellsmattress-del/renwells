import type {
  BlogPost,
  ProductWithDetails,
  Review,
  WebsiteSettings,
} from '@/types/database';

export function OrganizationJsonLd({ settings }: { settings: WebsiteSettings }) {
  const baseUrl = settings.seo.canonicalBaseUrl || 'https://renwellsmattress.com';
  const payload = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.general.brandName,
    legalName: settings.general.companyName,
    url: baseUrl,
    logo: `${baseUrl}${settings.general.logoUrl || '/logo.png'}`,
    email: settings.general.email,
    telephone: [
      `+91-${settings.general.phonePrimary}`,
      `+91-${settings.general.phoneSecondary}`,
    ],
    address: {
      '@type': 'PostalAddress',
      streetAddress:
        'Plot No. 7, New Amin State, Gujarat Wagh Bridge, Suresh Farm Road, Gulbai Nagar, Baherampura',
      addressLocality: 'Ahmedabad',
      addressRegion: 'Gujarat',
      postalCode: '380022',
      addressCountry: 'IN',
    },
    sameAs: [
      settings.general.instagramUrl,
      settings.general.facebookUrl,
      settings.general.googleBusinessUrl,
    ].filter(Boolean),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}

export function WebSiteJsonLd({ settings }: { settings: WebsiteSettings }) {
  const baseUrl = settings.seo.canonicalBaseUrl || 'https://renwellsmattress.com';
  const payload = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: settings.general.brandName,
    url: baseUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${baseUrl}/mattresses?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}

export function LocalBusinessJsonLd({ settings }: { settings: WebsiteSettings }) {
  const baseUrl = settings.seo.canonicalBaseUrl || 'https://renwellsmattress.com';
  const payload = {
    '@context': 'https://schema.org',
    '@type': 'HomeGoodsStore',
    name: settings.general.brandName,
    description: settings.seo.defaultDescription,
    url: baseUrl,
    image: `${baseUrl}/images/hero-bedroom.jpg`,
    logo: `${baseUrl}${settings.general.logoUrl || '/logo.png'}`,
    telephone: `+91-${settings.general.phonePrimary}`,
    email: settings.general.email,
    priceRange: '₹₹',
    address: {
      '@type': 'PostalAddress',
      streetAddress:
        'Plot No. 7, New Amin State, Gujarat Wagh Bridge, Suresh Farm Road, Gulbai Nagar, Baherampura',
      addressLocality: 'Ahmedabad',
      addressRegion: 'Gujarat',
      postalCode: '380022',
      addressCountry: 'IN',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        opens: '09:00',
        closes: '19:00',
      },
    ],
    sameAs: [
      settings.general.instagramUrl,
      settings.general.facebookUrl,
      settings.general.googleBusinessUrl,
    ].filter(Boolean),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}

export function BreadcrumbJsonLd({
  items,
  baseUrl,
}: {
  items: { name: string; path: string }[];
  baseUrl: string;
}) {
  const payload = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${baseUrl}${item.path}`,
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}

export function FaqJsonLd({
  items,
}: {
  items: { q: string; a: string }[];
}) {
  const payload = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}

export function ProductJsonLd({
  product,
  baseUrl,
  reviews = [],
}: {
  product: ProductWithDetails;
  baseUrl: string;
  reviews?: Review[];
}) {
  const prices = product.variants.map((v) => Number(v.selling_price)).filter((n) => n > 0);
  const lowPrice = prices.length ? Math.min(...prices) : 0;
  const highPrice = prices.length ? Math.max(...prices) : 0;
  const totalStock = product.variants.reduce((sum, v) => sum + v.stock_quantity, 0);

  const approvedReviews = reviews.filter((r) => r.is_approved);
  const avgRating = approvedReviews.length
    ? Number(
        (
          approvedReviews.reduce((sum, r) => sum + Number(r.rating), 0) /
          approvedReviews.length
        ).toFixed(1)
      )
    : null;

  const payload: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    url: `${baseUrl}/products/${product.slug}`,
    image: product.images.map((img) => `${baseUrl}${img.image_url}`),
    description: product.short_description || product.description,
    sku: product.sku_prefix,
    category: product.category?.name,
    brand: {
      '@type': 'Brand',
      name: 'RENWELLS MATTRESS',
    },
    manufacturer: {
      '@type': 'Organization',
      name: 'RENWELLS ENTERPRISE LLP',
    },
    material: product.material,
    offers: {
      '@type': 'AggregateOffer',
      url: `${baseUrl}/products/${product.slug}`,
      priceCurrency: 'INR',
      lowPrice,
      highPrice,
      offerCount: product.variants.length,
      availability:
        totalStock > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
    },
  };

  if (approvedReviews.length > 0 && avgRating !== null) {
    payload.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: avgRating,
      reviewCount: approvedReviews.length,
    };
    payload.review = approvedReviews.slice(0, 5).map((r) => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: r.customer_name },
      reviewRating: {
        '@type': 'Rating',
        ratingValue: r.rating,
        bestRating: 5,
      },
      reviewBody: r.comment,
    }));
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}

export function ArticleJsonLd({
  post,
  baseUrl,
}: {
  post: BlogPost;
  baseUrl: string;
}) {
  const payload = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.seo_description || post.excerpt,
    image: post.cover_image ? `${baseUrl}${post.cover_image}` : undefined,
    datePublished: post.published_at || post.created_at,
    dateModified: post.updated_at || post.published_at || post.created_at,
    author: {
      '@type': 'Organization',
      name: post.author_name || 'RENWELLS MATTRESS',
    },
    publisher: {
      '@type': 'Organization',
      name: 'RENWELLS MATTRESS',
      logo: {
        '@type': 'ImageObject',
        url: `${baseUrl}/logo.png`,
      },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${baseUrl}/blog/${post.slug}`,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload) }}
    />
  );
}
