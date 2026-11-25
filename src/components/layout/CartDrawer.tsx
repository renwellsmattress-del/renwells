'use client';

import Link from 'next/link';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { formatINR, useStore } from '@/components/providers/StoreProvider';

export function CartDrawer() {
  const {
    cart,
    cartSubtotal,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
  } = useStore();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
        onClick={() => setIsCartOpen(false)}
      />
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col justify-between z-10">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#0097B2]" />
            <h2 className="font-bold text-lg text-slate-900">Your Sleep Cart</h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <div className="w-16 h-16 rounded-full bg-slate-100 mx-auto flex items-center justify-center">
                <ShoppingBag className="w-7 h-7 text-slate-400" />
              </div>
              <p className="text-slate-600 font-medium">Your cart is currently empty.</p>
              <Link
                href="/mattresses"
                onClick={() => setIsCartOpen(false)}
                className="inline-block px-5 py-2.5 rounded-xl bg-[#0097B2] text-white font-semibold text-sm hover:bg-[#007A91] transition"
              >
                Explore Mattresses
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.key}
                className="flex gap-3.5 p-3.5 rounded-2xl border border-slate-200 bg-slate-50/50"
              >
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover shrink-0 bg-white"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={() => setIsCartOpen(false)}
                    className="font-bold text-sm text-slate-800 hover:text-[#0097B2] line-clamp-1"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {item.size_label} • {item.thickness}
                  </p>
                  {item.custom_dimensions && (
                    <p className="text-xs text-[#0097B2] font-medium">
                      Custom: {item.custom_dimensions}
                    </p>
                  )}
                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center border border-slate-200 rounded-lg bg-white">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        className="p-1.5 text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        className="p-1.5 text-slate-600 hover:text-slate-900 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-sm text-slate-900">
                        {formatINR(item.unit_price * item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.key)}
                        className="p-1 text-slate-400 hover:text-[#D92B2B] cursor-pointer"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600 font-medium">Subtotal</span>
              <span className="text-lg font-extrabold text-slate-900">
                {formatINR(cartSubtotal)}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Coupons & PIN code shipping are calculated at checkout.
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Link
                href="/cart"
                onClick={() => setIsCartOpen(false)}
                className="text-center py-3 rounded-xl border border-slate-300 bg-white text-slate-800 font-semibold text-sm hover:bg-slate-100 transition"
              >
                View Cart
              </Link>
              <Link
                href="/checkout"
                onClick={() => setIsCartOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 py-3 rounded-xl bg-[#0097B2] hover:bg-[#007A91] text-white font-semibold text-sm transition"
              >
                Checkout <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
