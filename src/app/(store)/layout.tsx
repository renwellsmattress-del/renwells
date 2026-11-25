import { db } from '@/lib/db/store';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { WhatsAppFloat } from '@/components/layout/WhatsAppFloat';

export const dynamic = 'force-dynamic';

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [categories, settings] = await Promise.all([
    db.getCategories(true),
    db.getSettings(),
  ]);

  return (
    <>
      <SiteHeader categories={categories} settings={settings.general} />
      <main className="flex-1">{children}</main>
      <SiteFooter categories={categories} settings={settings.general} />
      <WhatsAppFloat settings={settings.general} />
    </>
  );
}
