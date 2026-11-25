'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Search, Filter, ChevronDown, Eye, Package, Truck, CheckCircle2, XCircle, Loader2, IndianRupee } from 'lucide-react';
import { formatINR, formatDateTime } from '@/lib/utils/format';

interface OrderItem {
  product_name: string;
  size_label: string;
  quantity: number;
  unit_price: number;
}

interface Order {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  shipping_address: {
    address_line1: string;
    city: string;
    state: string;
    pincode: string;
  };
  items: OrderItem[];
  subtotal: number;
  discount_amount: number;
  shipping_charge: number;
  total_amount: number;
  status: string;
  payment_status: string;
  payment_method: string;
  tracking_number?: string;
  courier_name?: string;
  notes?: string;
  created_at: string;
}

const ORDER_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  shipped: 'bg-cyan-100 text-cyan-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  paid: 'bg-green-100 text-green-700',
  pending_payment: 'bg-amber-100 text-amber-700',
  cod: 'bg-amber-100 text-amber-700',
  failed: 'bg-red-100 text-red-700',
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [updating, setUpdating] = useState(false);
  const [updateForm, setUpdateForm] = useState({
    status: '',
    tracking_number: '',
    courier_name: '',
    notes: '',
  });

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      const res = await fetch(`/api/admin/orders?${params}`);
      const data = await res.json();
      setOrders(data.orders || []);
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => { void load(); }, [load]);

  function openOrder(order: Order) {
    setSelectedOrder(order);
    setUpdateForm({
      status: order.status,
      tracking_number: order.tracking_number || '',
      courier_name: order.courier_name || '',
      notes: order.notes || '',
    });
  }

  async function handleUpdate() {
    if (!selectedOrder) return;
    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/orders?id=${selectedOrder.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateForm),
      });
      if (res.ok) {
        setSelectedOrder(null);
        await load();
      }
    } finally {
      setUpdating(false);
    }
  }

  const filtered = orders.filter((o) => {
    const q = search.toLowerCase();
    return (
      o.order_number.toLowerCase().includes(q) ||
      o.customer_name.toLowerCase().includes(q) ||
      o.customer_phone.includes(q)
    );
  });

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900">Orders</h1>
        <p className="text-sm text-slate-500">{orders.length} orders{statusFilter ? ` (${statusFilter})` : ''}</p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by order #, name, phone…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="pl-9 pr-8 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2] appearance-none"
          >
            <option value="">All Statuses</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s} className="capitalize">{s}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
        </div>
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="font-black text-slate-900">Order #{selectedOrder.order_number}</h2>
                <p className="text-xs text-slate-500">{formatDateTime(selectedOrder.created_at)}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-1 hover:bg-slate-100 rounded-lg">
                <XCircle className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Customer */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-xl text-sm">
                <div>
                  <p className="text-xs text-slate-500 font-semibold uppercase mb-1">Customer</p>
                  <p className="font-semibold text-slate-900">{selectedOrder.customer_name}</p>
                  <p className="text-slate-600">{selectedOrder.customer_email}</p>
                  <p className="text-slate-600">{selectedOrder.customer_phone}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-semibold uppercase mb-1">Ship to</p>
                  <p className="text-slate-700">
                    {selectedOrder.shipping_address?.address_line1}<br />
                    {selectedOrder.shipping_address?.city}, {selectedOrder.shipping_address?.state} {selectedOrder.shipping_address?.pincode}
                  </p>
                </div>
              </div>

              {/* Items */}
              <div>
                <p className="text-xs text-slate-500 font-semibold uppercase mb-2">Items</p>
                <div className="divide-y divide-slate-100 border border-slate-100 rounded-xl overflow-hidden">
                  {selectedOrder.items?.map((item, i) => (
                    <div key={i} className="flex items-center justify-between px-4 py-3 text-sm">
                      <div>
                        <p className="font-semibold text-slate-900">{item.product_name}</p>
                        <p className="text-slate-500 text-xs">{item.size_label} × {item.quantity}</p>
                      </div>
                      <p className="font-bold text-slate-900">{formatINR(item.unit_price * item.quantity)}</p>
                    </div>
                  ))}
                  <div className="px-4 py-3 bg-slate-50 flex flex-col gap-1 text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal</span><span>{formatINR(selectedOrder.subtotal)}</span>
                    </div>
                    {selectedOrder.discount_amount > 0 && (
                      <div className="flex justify-between text-green-600">
                        <span>Discount</span><span>−{formatINR(selectedOrder.discount_amount)}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-slate-600">
                      <span>Shipping</span>
                      <span>{selectedOrder.shipping_charge === 0 ? 'Free' : formatINR(selectedOrder.shipping_charge)}</span>
                    </div>
                    <div className="flex justify-between font-black text-slate-900 pt-1 border-t border-slate-200">
                      <span>Total</span><span>{formatINR(selectedOrder.total_amount)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Update Form */}
              <div className="space-y-4">
                <p className="text-xs text-slate-500 font-semibold uppercase">Update Order</p>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Status</label>
                    <select
                      value={updateForm.status}
                      onChange={(e) => setUpdateForm((f) => ({ ...f, status: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s} className="capitalize">{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Courier Name</label>
                    <input
                      type="text"
                      value={updateForm.courier_name}
                      onChange={(e) => setUpdateForm((f) => ({ ...f, courier_name: e.target.value }))}
                      placeholder="Delhivery, BlueDart…"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Tracking Number</label>
                    <input
                      type="text"
                      value={updateForm.tracking_number}
                      onChange={(e) => setUpdateForm((f) => ({ ...f, tracking_number: e.target.value }))}
                      placeholder="AWB / tracking ID"
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Internal Notes</label>
                    <textarea
                      rows={2}
                      value={updateForm.notes}
                      onChange={(e) => setUpdateForm((f) => ({ ...f, notes: e.target.value }))}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 bg-white px-6 py-4 border-t border-slate-100 flex gap-3">
              <button
                onClick={() => setSelectedOrder(null)}
                className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50"
              >
                Close
              </button>
              <button
                onClick={handleUpdate}
                disabled={updating}
                className="flex-1 py-2.5 bg-[#0097B2] text-white rounded-xl text-sm font-semibold hover:bg-[#007a90] disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {updating ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                {updating ? 'Updating…' : 'Update Order'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-4 border-[#0097B2] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Order</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Customer</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Amount</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Payment</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Date</th>
                  <th className="text-right px-5 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-5 py-10 text-center text-sm text-slate-400">No orders found</td>
                  </tr>
                ) : (
                  filtered.map((order) => (
                    <tr key={order.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-4 font-mono font-semibold text-slate-900 text-xs">#{order.order_number}</td>
                      <td className="px-5 py-4">
                        <p className="font-semibold text-slate-900">{order.customer_name}</p>
                        <p className="text-xs text-slate-400">{order.customer_phone}</p>
                      </td>
                      <td className="px-5 py-4 font-bold text-slate-900">{formatINR(order.total_amount)}</td>
                      <td className="px-5 py-4">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${STATUS_STYLES[order.payment_status] || 'bg-slate-100 text-slate-600'}`}>
                          {order.payment_method?.toUpperCase() || order.payment_status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${STATUS_STYLES[order.status] || 'bg-slate-100 text-slate-600'}`}>
                          {order.status}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-xs text-slate-500">
                        {formatDateTime(order.created_at)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => openOrder(order)}
                          className="flex items-center gap-1 ml-auto px-3 py-1.5 rounded-lg border border-[#0097B2] text-[#0097B2] text-xs font-semibold hover:bg-[#0097B2] hover:text-white transition-colors"
                        >
                          <Eye className="w-3 h-3" /> View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
