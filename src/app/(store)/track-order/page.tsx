'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, Package, Truck, CheckCircle2 } from 'lucide-react';
import type { Order } from '@/types/database';
import { formatINR } from '@/components/providers/StoreProvider';

const STATUS_STEPS = [
  'new_order',
  'confirmed',
  'processing',
  'dispatched',
  'delivered',
];

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(
    searchParams.get('orderNumber') || ''
  );
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleTrack(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setOrder(null);
    try {
      const res = await fetch(
        `/api/storefront/orders/track?orderNumber=${encodeURIComponent(
          orderNumber.trim()
        )}&phone=${encodeURIComponent(phone.trim())}`
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not locate order.');
      } else {
        setOrder(data.order);
      }
    } catch {
      setError('Unable to check order status right now.');
    } finally {
      setLoading(false);
    }
  }

  const stepIndex = order ? STATUS_STEPS.indexOf(order.order_status) : -1;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      <div className="text-center space-y-2">
        <span className="text-xs font-bold uppercase tracking-widest text-[#0097B2]">
          Live Fulfillment Status
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900">Track Your Order</h1>
        <p className="text-sm text-slate-600">
          Enter your Renwells order number (e.g. RW-DEMO-1001) and registered phone number.
        </p>
      </div>

      <form
        onSubmit={handleTrack}
        className="bg-slate-50 border border-slate-200 rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-3 gap-3"
      >
        <input
          type="text"
          required
          placeholder="Order Number (e.g. RW-DEMO-1001)"
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          className="px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm"
        />
        <input
          type="tel"
          required
          placeholder="Phone Number (e.g. 9825012345)"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="px-4 py-3 rounded-xl border border-slate-300 bg-white text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#0097B2] hover:bg-[#007A91] text-white font-bold text-sm transition cursor-pointer"
        >
          <Search className="w-4 h-4" />
          {loading ? 'Searching...' : 'Track Order'}
        </button>
      </form>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm">
          {error}
        </div>
      )}

      {order && (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <p className="text-xs font-bold uppercase text-[#0097B2]">
                Order #{order.order_number}
              </p>
              <h2 className="text-xl font-extrabold text-slate-900 capitalize mt-0.5">
                Status: {order.order_status.replace('_', ' ')}
              </h2>
            </div>
            <div className="text-right text-sm">
              <p className="font-bold text-slate-900">
                {formatINR(Number(order.total_amount))}
              </p>
              <p className="text-xs text-slate-500 uppercase">
                Payment: {order.payment_status.replace('_', ' ')}
              </p>
            </div>
          </div>

          {stepIndex >= 0 && (
            <div className="grid grid-cols-5 gap-2 text-center">
              {STATUS_STEPS.map((st, idx) => {
                const done = idx <= stepIndex;
                return (
                  <div key={st} className="space-y-1.5">
                    <div
                      className={`h-2 rounded-full ${
                        done ? 'bg-[#0097B2]' : 'bg-slate-200'
                      }`}
                    />
                    <span
                      className={`block text-[11px] font-bold capitalize ${
                        done ? 'text-[#0097B2]' : 'text-slate-400'
                      }`}
                    >
                      {st.replace('_', ' ')}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {order.tracking_number && (
            <div className="p-4 rounded-xl bg-[#E6F7FA] text-sm flex items-center gap-3">
              <Truck className="w-5 h-5 text-[#0097B2]" />
              <div>
                <p className="font-bold text-slate-900">
                  Courier: {order.courier_name || 'Partner Logistics'}
                </p>
                <p className="text-xs text-slate-700">
                  Tracking ID: <strong>{order.tracking_number}</strong>
                </p>
              </div>
            </div>
          )}

          <div className="space-y-2">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <Package className="w-4 h-4 text-[#0097B2]" /> Items
            </h3>
            {(order.items || []).map((item) => (
              <div
                key={item.id}
                className="flex justify-between text-sm p-3 rounded-xl bg-slate-50"
              >
                <span>
                  {item.product_name} ({item.size_label}) × {item.quantity}
                </span>
                <span className="font-bold">{formatINR(Number(item.line_total))}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading tracker...</div>}>
      <TrackOrderContent />
    </Suspense>
  );
}
