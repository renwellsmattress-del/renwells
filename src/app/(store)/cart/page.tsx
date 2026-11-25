'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Trash2, Plus, Minus, ArrowRight, Tag, ShoppingBag } from 'lucide-react';
import { formatINR, useStore } from '@/components/providers/StoreProvider';

export default function CartPage() {
  const { cart, cartSubtotal, updateQuantity, removeFromCart } = useStore();
  const [couponCode, setCouponCode] = useState('');
  const [couponResult, setCouponResult] = useState<{
    valid: boolean;
    discount: number;
    message: string;
  } | null>(null);

  async function handleApplyCoupon(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/storefront/coupon-check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: couponCode, subtotal: cartSubtotal }),
    });
    const data = await res.json();
    setCouponResult(data);
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-20 h-20 rounded-full bg-slate-100 mx-auto flex items-center justify-center">
          <ShoppingBag className="w-9 h-9 text-slate-400" />
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900">Your Shopping Cart is Empty</h1>
        <p className="text-slate-600 text-sm">
          Explore our Pocket Spring, PU Foam, and Premium Euro-Top mattresses.
        </p>
        <Link
          href="/mattresses"
          className="inline-block px-7 py-3.5 rounded-xl bg-[#0097B2] text-white font-bold text-sm hover:bg-[#007A91] transition"
        >
          Shop Mattresses
        </Link>
      </div>
    );
  }

  const discount = couponResult?.valid ? couponResult.discount : 0;
  const netSubtotal = Math.max(0, cartSubtotal - discount);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-8">
        Shopping Cart ({cart.length} {cart.length === 1 ? 'item' : 'items'})
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 space-y-4">
          {cart.map((item) => (
            <div
              key={item.key}
              className="flex flex-col sm:flex-row gap-4 p-4 sm:p-5 rounded-2xl border border-slate-200 bg-white"
            >
              <img
                src={item.image_url}
                alt={item.name}
                className="w-full sm:w-32 h-32 rounded-xl object-cover bg-slate-100 shrink-0"
              />
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <Link
                    href={`/products/${item.slug}`}
                    className="font-bold text-lg text-slate-900 hover:text-[#0097B2]"
                  >
                    {item.name}
                  </Link>
                  <p className="text-sm text-slate-600 mt-1">
                    Size: <strong>{item.size_label}</strong> • Thickness:{' '}
                    <strong>{item.thickness}</strong>
                  </p>
                  {item.custom_dimensions && (
                    <p className="text-xs font-semibold text-[#0097B2] mt-0.5">
                      Custom Dimensions: {item.custom_dimensions}
                    </p>
                  )}
                  <p className="text-xs text-slate-400 mt-0.5">SKU: {item.sku}</p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="inline-flex items-center border border-slate-300 rounded-xl">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity - 1)}
                      className="p-2 text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                    <span className="px-3 text-sm font-bold">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.key, item.quantity + 1)}
                      className="p-2 text-slate-600 hover:text-slate-900 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-lg font-extrabold text-slate-900">
                        {formatINR(item.unit_price * item.quantity)}
                      </p>
                      {item.mrp > item.unit_price && (
                        <p className="text-xs text-slate-400 line-through">
                          {formatINR(item.mrp * item.quantity)}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      className="p-2 rounded-xl text-slate-400 hover:text-[#D92B2B] hover:bg-rose-50 transition cursor-pointer"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-4 bg-[#F8FAFC] rounded-2xl border border-slate-200 p-6 space-y-5">
          <h2 className="text-lg font-extrabold text-slate-900">Order Summary</h2>

          <form onSubmit={handleApplyCoupon} className="space-y-2">
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-[#0097B2]" /> Apply Promo Coupon
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value)}
                placeholder="e.g. RENWELLS10"
                className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm uppercase"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-[#0097B2] transition cursor-pointer"
              >
                Apply
              </button>
            </div>
            {couponResult && (
              <p
                className={`text-xs font-semibold ${
                  couponResult.valid ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {couponResult.message}
              </p>
            )}
          </form>

          <div className="space-y-2.5 text-sm border-t border-slate-200 pt-4">
            <div className="flex justify-between text-slate-600">
              <span>Cart Subtotal</span>
              <span className="font-semibold text-slate-900">
                {formatINR(cartSubtotal)}
              </span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Coupon Discount</span>
                <span>− {formatINR(discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-500 text-xs">
              <span>Shipping</span>
              <span>Calculated by PIN code at checkout</span>
            </div>
            <div className="flex justify-between text-base font-extrabold text-slate-900 border-t border-slate-200 pt-3">
              <span>Estimated Total</span>
              <span>{formatINR(netSubtotal)}</span>
            </div>
          </div>

          <Link
            href={
              couponResult?.valid
                ? `/checkout?coupon=${encodeURIComponent(couponCode.toUpperCase())}`
                : '/checkout'
            }
            className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#0097B2] hover:bg-[#007A91] text-white font-bold text-sm transition"
          >
            Proceed to Checkout <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
