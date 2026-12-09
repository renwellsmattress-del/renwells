import Link from 'next/link';
import { CheckCircle2, Clock, Package, ArrowRight } from 'lucide-react';
import { db } from '@/lib/db/store';
import { formatINR } from '@/lib/utils/format';

export const dynamic = 'force-dynamic';

export default async function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ orderNumber: string }>;
}) {
  const { orderNumber } = await params;
  const orders = await db.getOrders({ orderNumber });
  const order = orders[0];

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-slate-900">Order Not Found</h1>
        <Link
          href="/mattresses"
          className="inline-block px-6 py-3 rounded-xl bg-[#0097B2] text-white font-bold text-sm"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm space-y-8">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center">
            {order.payment_status === 'paid' || order.payment_method === 'cod' ? (
              <CheckCircle2 className="w-9 h-9" />
            ) : (
              <Clock className="w-9 h-9 text-amber-600" />
            )}
          </div>
          <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-[#E6F7FA] text-[#0097B2]">
            Order #{order.order_number}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Thank You for Your Purchase with Renwells Mattress!
          </h1>
          <p className="text-sm text-slate-600">
            Dear <strong className="text-slate-800">{order.customer_name}</strong>, your order has
            been registered with RENWELLS ENTERPRISE LLP. Payment Status:{' '}
            <strong className="uppercase">{order.payment_status.replace('_', ' ')}</strong>
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-5 rounded-2xl border border-slate-200 text-sm">
          <div>
            <p className="text-xs font-bold uppercase text-slate-400">Delivery Address</p>
            <p className="mt-1 font-semibold text-slate-800">{order.shipping_address}</p>
            <p className="text-slate-600">
              {order.city}, {order.state} – {order.pincode}
            </p>
            <p className="text-slate-600 mt-1">Phone: {order.customer_phone}</p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase text-slate-400">Payment Summary</p>
            <p className="mt-1 text-slate-700">
              Method: <strong className="uppercase">{order.payment_method}</strong>
            </p>
            {order.razorpay_payment_id && (
              <p className="text-xs text-slate-500">
                Payment ID: {order.razorpay_payment_id}
              </p>
            )}
            <p className="mt-2 text-lg font-extrabold text-slate-900">
              Total: {formatINR(Number(order.total_amount))}
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="font-bold text-slate-900 flex items-center gap-2">
            <Package className="w-4 h-4 text-[#0097B2]" /> Ordered Items
          </h2>
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl">
            {(order.items || []).map((item) => (
              <div key={item.id} className="p-4 flex justify-between text-sm">
                <div>
                  <p className="font-bold text-slate-900">{item.product_name}</p>
                  <p className="text-xs text-slate-500">
                    {item.size_label} • {item.thickness} • Qty {item.quantity}
                  </p>
                </div>
                <span className="font-bold text-slate-900">
                  {formatINR(Number(item.line_total))}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            href={`/track-order?orderNumber=${encodeURIComponent(order.order_number)}`}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0097B2] text-white font-bold text-sm hover:bg-[#007A91] transition"
          >
            Track Order Status <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/mattresses"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm hover:bg-slate-50 transition"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
