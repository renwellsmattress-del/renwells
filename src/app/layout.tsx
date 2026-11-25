import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import Script from 'next/script';
import './globals.css';
import { db } from '@/lib/db/store';
import { StoreProvider } from '@/components/providers/StoreProvider';
import { CartDrawer } from '@/components/layout/CartDrawer';
import { OrganizationJsonLd } from '@/components/seo/StructuredData';

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await db.getSettings();
  const baseUrl = settings.seo.canonicalBaseUrl || 'https://renwellsmattress.com';

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: settings.seo.siteTitle,
      template: settings.seo.titleTemplate || '%s | RENWELLS MATTRESS',
    },
    description: settings.seo.defaultDescription,
    keywords: [
      'Renwells Mattress',
      'Renwells Enterprise LLP',
      'Pocket Spring Mattress',
      'PU Foam Mattress',
      'Orthopedic Mattress Ahmedabad',
      'Custom Size Mattress India',
      'ISO 9001:2015 Certified Mattress',
      'Buy Mattress Online India',
    ],
    authors: [{ name: settings.general.companyName }],
    creator: settings.general.brandName,
    publisher: settings.general.companyName,
    category: 'Home & Living',
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    icons: {
      icon: '/favicon.png',
      apple: '/favicon.png',
    },
    alternates: {
      canonical: '/',
    },
    openGraph: {
      type: 'website',
      locale: 'en_IN',
      url: baseUrl,
      siteName: settings.general.brandName,
      title: settings.seo.siteTitle,
      description: settings.seo.defaultDescription,
      images: [
        {
          url: '/images/hero-bedroom.jpg',
          width: 1200,
          height: 630,
          alt: 'RENWELLS MATTRESS - Experience the Science of Better Sleep',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: settings.seo.siteTitle,
      description: settings.seo.defaultDescription,
      images: ['/images/hero-bedroom.jpg'],
    },
    verification: settings.seo.gscVerification
      ? { google: settings.seo.gscVerification }
      : undefined,
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await db.getSettings();
  const gaId = settings.seo.gaMeasurementId;

  return (
    <html lang="en" className={`${jakarta.variable} antialiased`}>
      <body className="min-h-screen bg-white text-[#1E293B] flex flex-col">
        <OrganizationJsonLd settings={settings} />
        {gaId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}');`}
            </Script>
          </>
        )}
        <StoreProvider>
          {children}
          <CartDrawer />
        </StoreProvider>
      </body>
    </html>
  );
}
