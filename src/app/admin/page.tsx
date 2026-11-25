'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ShoppingCart,
  MessageSquare,
  Package,
  Star,
  TrendingUp,
  Users,
  IndianRupee,
  RefreshCw,
} from 'lucide-react';
import { formatINR } from '@/lib/utils/format';

interface DashboardData {
  session: {
    full_name: string;
    role: string;
    allowedModules: string[];
  };
  analytics: {
    metrics: {
      totalOrders: number;
      totalRevenue: number;
      paidRevenue: number;
      totalLeads: number;
      newEnquiries: number;
      convertedLeads: number;
      pendingFollowUps: number;
      totalCustomers: number;
      activeProducts: number;
      activeCategories: number;
    };
  };
  recentOrders: Array<{
    id: string;
    order_number: string;
    customer_name: string;
    total_amount: number;
    status: string;
    payment_status: string;
    created_at: string;
  }>;
  recentLeads: Array<{
    id: string;
    name: string;
    phone: string;
    source: string;
    status: string;
    created_at: string;
  }>;
  orders: Array<{
    id: string;
    order_number: string;
    customer_name: string;
    total_amount: number;
    order_status: string;
    payment_status: string;
    created_at: string;
  }>;
  leads: Array<{
    id: string;
    name: string;
    phone: string;
    source: string;
    lead_status: string;
    created_at: string;
  }>;
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  confirmed: 'bg-blue-100 text-blue-700',
  processing: 'bg-purple-100 text-purple-700',
  shipped: 'bg-cyan-100 text-cyan-700',
  delivered: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  paid: 'bg-green-100 text-green-700',
  cod: 'bg-amber-100 text-amber-700',
  new: 'bg-blue-100 text-blue-700',
  contacted: 'bg-purple-100 text-purple-700',
  qualified: 'bg-green-100 text-green-700',
  lost: 'bg-red-100 text-red-700',
};

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/bootstrap');
      const d = await res.json();
      setData(d);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-[#0097B2] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!data) return null;

  const m = data.analytics?.metrics ?? {} as Record<string, number>;
  const recentOrders = (data.orders ?? []).slice(0, 6);
  const recentLeads = (data.leads ?? []).slice(0, 6);

  const kpis = [
    {
      label: 'Total Orders',
      value: (m.totalOrders as number) ?? 0,
      icon: ShoppingCart,
      color: 'text-blue-600 bg-blue-50',
      href: '/admin/orders',
    },
    {
      label: 'Open Leads',
      value: (m.newEnquiries as number) ?? 0,
      icon: MessageSquare,
      color: 'text-purple-600 bg-purple-50',
      href: '/admin/leads',
    },
    {
      label: 'Revenue',
      value: formatINR((m.totalRevenue as number) ?? 0),
      icon: IndianRupee,
      color: 'text-green-600 bg-green-50',
      href: '/admin/orders',
    },
    {
      label: 'Customers',
      value: (m.totalCustomers as number) ?? 0,
      icon: Users,
      color: 'text-amber-600 bg-amber-50',
      href: '/admin/customers',
    },
    {
      label: 'Products',
      value: (m.activeProducts as number) ?? 0,
      icon: Package,
      color: 'text-cyan-600 bg-cyan-50',
      href: '/admin/products',
    },
    {
      label: 'Follow-ups',
      value: (m.pendingFollowUps as number) ?? 0,
      icon: Star,
      color: 'text-orange-600 bg-orange-50',
      href: '/admin/leads',
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Welcome back, {data.session.full_name} 👋
          </p>
        </div>
        <button
          onClick={loadData}
          className="flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpis.map((kpi) => (
          <Link
            key={kpi.label}
            href={kpi.href}
            className="bg-white rounded-2xl p-4 border border-slate-100 hover:shadow-md hover:border-slate-200 transition-all group"
          >
            <div className={`w-10 h-10 rounded-xl ${kpi.color} flex items-center justify-center mb-3`}>
              <kpi.icon className="w-5 h-5" />
            </div>
            <p className="text-xl font-black text-slate-900 group-hover:text-[#0097B2] transition-colors">
              {kpi.value}
            </p>
            <p className="text-xs text-slate-500 mt-0.5 font-medium">{kpi.label}</p>
          </Link>
        ))}
      </div>

      {/* Recent Orders + Leads */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#0097B2]" />
              Recent Orders
            </h2>
            <Link href="/admin/orders" className="text-xs text-[#0097B2] font-semibold hover:underline">
              View all →
            </Link>
          </div>
          <div className="divide-y divide-slate-50">
            {recentOrders.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-400">No orders yet</div>
            ) : (
              recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/admin/orders?id=${order.id}`}
                  className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      #{order.order_number}
                    </p>
                    <p className="text-xs text-slate-500 truncate">{order.customer_name}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-slate-900">{formatINR(order.total_amount)}</p>
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize ${
                        STATUS_COLORS[order.order_status] || 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {order.order_status}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Recent Leads */}
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-[#0097B2]" />
              CRM Leads
            </h2>
            <Link href="/admin/leads" className="text-xs text-[#0097B2] font-semibold hover:underline">
              View all →
            </Link>
          </div>
          <div className="divide-y divide-slate-50">
            {recentLeads.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-400">No leads yet</div>
            ) : (
              recentLeads.map((lead) => (
                <Link
                  key={lead.id}
                  href={`/admin/leads?id=${lead.id}`}
                  className="flex items-center gap-3 px-5 py-3 hover:bg-slate-50 transition-colors"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0097B2]/20 to-[#0097B2]/10 flex items-center justify-center shrink-0">
                    <span className="text-[#0097B2] font-bold text-xs">
                      {lead.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{lead.name}</p>
                    <p className="text-xs text-slate-500">{lead.phone} · {lead.source}</p>
                  </div>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold capitalize shrink-0 ${
                      STATUS_COLORS[lead.lead_status ?? ''] || 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {lead.lead_status}
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick links */}
      <div className="bg-gradient-to-r from-[#0097B2] to-[#007a90] rounded-2xl p-5 text-white">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1">
            <p className="font-black text-lg">Quick Actions</p>
            <p className="text-white/70 text-sm">Jump to common tasks</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { href: '/admin/orders', label: '📦 Orders' },
              { href: '/admin/products', label: '🛏 Products' },
              { href: '/admin/leads', label: '💬 Leads' },
              { href: '/admin/reviews', label: '⭐ Reviews' },
              { href: '/', label: '🌐 View Store', target: '_blank' },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                target={(link as { target?: string }).target}
                className="px-3 py-2 bg-white/15 hover:bg-white/25 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
