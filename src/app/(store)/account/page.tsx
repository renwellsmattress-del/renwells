'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { LogOut, Package, Heart, User as UserIcon, LayoutDashboard } from 'lucide-react';
import { formatINR, useStore } from '@/components/providers/StoreProvider';
import type { Order, ProductWithDetails } from '@/types/database';
import { ProductCard } from '@/components/storefront/ProductCard';
import { isStaffRole } from '@/lib/auth/rbac';

export default function AccountPage() {
  const { user, refreshUser } = useStore();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [tab, setTab] = useState<'orders' | 'wishlist'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<ProductWithDetails[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [regForm, setRegForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    password: '',
    city: '',
    pincode: '',
  });

  useEffect(() => {
    if (user) {
      void loadCustomerData();
    }
  }, [user]);

  async function loadCustomerData() {
    const [oRes, wRes] = await Promise.all([
      fetch('/api/storefront/orders/track?mine=1', { cache: 'no-store' }),
      fetch('/api/storefront/wishlist', { cache: 'no-store' }),
    ]);
    if (oRes.ok) {
      const oData = await oRes.json();
      setOrders(oData.orders || []);
    }
    if (wRes.ok) {
      const wData = await wRes.json();
      setWishlistProducts(wData.items || []);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(loginForm),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || 'Login failed.');
      return;
    }
    await refreshUser();
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(regForm),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || 'Registration failed.');
      return;
    }
    await refreshUser();
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    await refreshUser();
    setOrders([]);
    setWishlistProducts([]);
  }

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14 sm:py-20">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
          <div className="text-center">
            <h1 className="text-2xl font-extrabold text-slate-900">
              {mode === 'login' ? 'Sign In to Renwells' : 'Create Customer Account'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Track orders, manage your sleep wishlist, and faster checkout.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                mode === 'login' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`py-2 rounded-lg text-xs font-bold cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600'
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-medium">
              {error}
            </div>
          )}

          {mode === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-3.5">
              <input
                type="email"
                required
                placeholder="Email address"
                value={loginForm.email}
                onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="password"
                required
                placeholder="Password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-[#0097B2] hover:bg-[#007A91] text-white font-bold text-sm transition cursor-pointer"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] text-slate-600 space-y-1">
                <p className="font-bold text-slate-800">Demo Customer Account:</p>
                <p>Email: customer@example.com | Password: Renwells@2026</p>
              </div>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="space-y-3">
              <input
                type="text"
                required
                placeholder="Full Name"
                value={regForm.full_name}
                onChange={(e) => setRegForm({ ...regForm, full_name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                value={regForm.email}
                onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <input
                type="tel"
                required
                placeholder="Phone Number"
                value={regForm.phone}
                onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="City"
                  value={regForm.city}
                  onChange={(e) => setRegForm({ ...regForm, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
                <input
                  type="text"
                  placeholder="PIN Code"
                  value={regForm.pincode}
                  onChange={(e) => setRegForm({ ...regForm, pincode: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <input
                type="password"
                required
                minLength={6}
                placeholder="Password (min 6 chars)"
                value={regForm.password}
                onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-[#0097B2] hover:bg-[#007A91] text-white font-bold text-sm transition cursor-pointer"
              >
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-8">
      <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-full bg-[#0097B2] text-white flex items-center justify-center">
            <UserIcon className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">{user.full_name}</h1>
            <p className="text-xs text-slate-500">
              {user.email} {user.phone ? `• ${user.phone}` : ''}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          {isStaffRole(user.role) && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-[#0097B2] transition"
            >
              <LayoutDashboard className="w-4 h-4" /> Open Admin & CRM
            </Link>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-bold hover:bg-slate-50 cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      <div className="flex gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setTab('orders')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition cursor-pointer inline-flex items-center gap-2 ${
            tab === 'orders'
              ? 'border-[#0097B2] text-[#0097B2]'
              : 'border-transparent text-slate-500'
          }`}
        >
          <Package className="w-4 h-4" /> Order History ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('wishlist')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition cursor-pointer inline-flex items-center gap-2 ${
            tab === 'wishlist'
              ? 'border-[#C81E6E] text-[#C81E6E]'
              : 'border-transparent text-slate-500'
          }`}
        >
          <Heart className="w-4 h-4" /> Wishlist ({wishlistProducts.length})
        </button>
      </div>

      {tab === 'orders' ? (
        orders.length === 0 ? (
          <div className="p-10 text-center bg-slate-50 rounded-2xl border border-slate-200">
            <p className="font-bold text-slate-700">You have not placed any orders yet.</p>
            <Link
              href="/mattresses"
              className="mt-3 inline-block px-5 py-2.5 rounded-xl bg-[#0097B2] text-white text-xs font-bold"
            >
              Browse Mattresses
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <span className="font-extrabold text-slate-900">
                      #{order.order_number}
                    </span>
                    <span className="ml-3 text-xs text-slate-500">
                      {new Date(order.created_at).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#E6F7FA] text-[#0097B2] capitalize">
                      {order.order_status.replace('_', ' ')}
                    </span>
                    <span className="font-extrabold text-slate-900">
                      {formatINR(Number(order.total_amount))}
                    </span>
                  </div>
                </div>
                <div className="space-y-1 text-sm text-slate-600">
                  {(order.items || []).map((i) => (
                    <div key={i.id} className="flex justify-between">
                      <span>
                        {i.product_name} ({i.size_label}) × {i.quantity}
                      </span>
                      <span>{formatINR(Number(i.line_total))}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )
      ) : wishlistProducts.length === 0 ? (
        <div className="p-10 text-center bg-slate-50 rounded-2xl border border-slate-200">
          <p className="font-bold text-slate-700">Your wishlist is empty.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
