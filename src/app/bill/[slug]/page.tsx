import type { Metadata } from 'next';
import Link from 'next/link';
import { billsDb } from '@/lib/db/bills';
import { PublicBillViewer } from '@/components/billing/PublicBillViewer';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const bill = await billsDb.getBySlugOrNumber(decodeURIComponent(slug));
  if (!bill) return { title: 'Document Not Found | RENWELLS MATTRESS' };
  const label = bill.bill_type === 'estimate' ? 'Estimate to' : 'Bill to';
  return {
    title: `RENWELLS MATTRESS ${label} ${bill.customer_name} (${bill.bill_number})`,
    description: `Download official A5 PDF ${bill.bill_type === 'estimate' ? 'Estimate' : 'GST Tax Invoice'} from RENWELLS ENTERPRISE LLP.`,
    robots: { index: false, follow: false },
  };
}

export default async function PublicBillPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bill = await billsDb.getBySlugOrNumber(decodeURIComponent(slug));

  if (!bill) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 max-w-md w-full text-center space-y-4">
          <h1 className="text-xl font-extrabold text-slate-900">Bill / Estimate Not Found</h1>
          <p className="text-sm text-slate-600">
            This invoice or estimate link may have been removed or the bill number is incorrect.
          </p>
          <Link
            href="/"
            className="inline-block px-5 py-2.5 rounded-xl bg-[#0097B2] text-white text-sm font-bold"
          >
            Go to Renwells Mattress
          </Link>
        </div>
      </div>
    );
  }

  return <PublicBillViewer bill={bill} />;
}
