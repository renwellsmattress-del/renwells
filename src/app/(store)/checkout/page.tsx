'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Script from 'next/script';
import {
  ShieldCheck,
  CreditCard,
  Truck,
  Banknote,
  Building2,
  Tag,
  Lock,
} from 'lucide-react';
import { formatINR, useStore } from '@/components/providers/StoreProvider';

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
    };
  }
}

function CheckoutFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { cart, cartSubtotal, user, clearCart } = useStore();

  const [form, setForm] = useState({
    customer_name: '',
    customer_email: '',
    customer_phone: '',
    shipping_address: '',
    city: '',
    state: 'Gujarat',
    pincode: '',
    payment_method: 'razorpay' as 'razorpay' | 'cod' | 'manual_transfer',
    manual_payment_ref: '',
    notes: '',
  });

  const [couponCode, setCouponCode] = useState(searchParams.get('coupon') || '');
  const [discount, setDiscount] = useState(0);
  const [couponMsg, setCouponMsg] = useState('');

  const [shippingCharge, setShippingCharge] = useState(0);
  const [shippingInfo, setShippingInfo] = useState<{
    checked: boolean;
    serviceable?: boolean;
    codAvailable?: boolean;
    message?: string;
    estimatedDays?: string;
  }>({ checked: false });

  const [razorpayConfigured, setRazorpayConfigured] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (user && user.role === 'customer') {
      setForm((prev) => ({
        ...prev,
        customer_name: prev.customer_name || user.full_name || '',
        customer_email: prev.customer_email || user.email || '',
        customer_phone: prev.customer_phone || user.phone || '',
        shipping_address: prev.shipping_address || user.address || '',
        city: prev.city || user.city || '',
        state: prev.state || user.state || 'Gujarat',
        pincode: prev.pincode || user.pincode || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => {
        setRazorpayConfigured(Boolean(d.razorpayConfigured));
        if (!d.razorpayConfigured) {
          setForm((prev) => ({ ...prev, payment_method: 'cod' }));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (couponCode && cartSubtotal > 0) {
      void validateCoupon(couponCode);
    }
  }, [cartSubtotal]);

  async function validateCoupon(codeToCheck: string) {
    if (!codeToCheck.trim()) {
      setDiscount(0);
      setCouponMsg('');
      return;
    }
    const res = await fetch('/api/storefront/coupon-check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: codeToCheck, subtotal: cartSubtotal }),
    });
    const data = await res.json();
    setDiscount(data.valid ? data.discount : 0);
    setCouponMsg(data.message || '');
  }

  async function checkPincode(pin: string) {
    if (!/^\d{6}$/.test(pin)) {
      setShippingInfo({ checked: false });
      return;
    }
    const res = await fetch('/api/storefront/shipping-check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pincode: pin,
        subtotal: Math.max(0, cartSubtotal - discount),
      }),
    });
    const data = await res.json();
    setShippingCharge(Number(data.shippingCharge ?? 0));
    setShippingInfo({ checked: true, ...data });
    if (data.city && !form.city) {
      setForm((prev) => ({
        ...prev,
        city: data.city,
        state: data.state || prev.state,
      }));
    }
  }

  async function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/checkout/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          coupon_code: discount > 0 ? couponCode.trim().toUpperCase() : undefined,
          items: cart.map((item) => ({
            product_id: item.product_id,
            variant_id: item.variant_id,
            quantity: item.quantity,
            custom_dimensions: item.custom_dimensions,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Checkout failed.');
        setSubmitting(false);
        return;
      }

      const { order, razorpayOrder } = data;

      if (form.payment_method === 'razorpay' && razorpayOrder) {
        if (!window.Razorpay) {
          setErrorMsg('Razorpay SDK failed to load. Please refresh and try again.');
          setSubmitting(false);
          return;
        }
        const rzp = new window.Razorpay({
          key: razorpayOrder.keyId,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
          name: 'RENWELLS MATTRESS',
          description: `Order ${order.order_number}`,
          order_id: razorpayOrder.id,
          prefill: {
            name: form.customer_name,
            email: form.customer_email,
            contact: form.customer_phone,
          },
          theme: { color: '#0097B2' },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            const vRes = await fetch('/api/payments/razorpay/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                orderId: order.id,
                ...response,
              }),
            });
            const vData = await vRes.json();
            if (vRes.ok && vData.verified) {
              clearCart();
              router.push(`/order-confirmation/${order.order_number}`);
            } else {
              setErrorMsg(
                vData.error ||
                  'Payment signature verification failed. Order has not been marked paid.'
              );
              setSubmitting(false);
            }
          },
          modal: {
            ondismiss: () => {
              setSubmitting(false);
            },
          },
        });
        rzp.open();
        return;
      }

      clearCart();
      router.push(`/order-confirmation/${order.order_number}`);
    } catch {
      setErrorMsg('Network error during checkout.');
      setSubmitting(false);
    }
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="text-2xl font-extrabold text-slate-900">No Items to Checkout</h1>
        <Link
          href="/mattresses"
          className="inline-block px-6 py-3 rounded-xl bg-[#0097B2] text-white font-bold text-sm"
        >
          Browse Mattresses
        </Link>
      </div>
    );
  }

  const grandTotal = Math.max(0, cartSubtotal - discount + shippingCharge);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Secure Checkout
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            {user
              ? `Signed in as ${user.full_name} (${user.email})`
              : 'Checking out as Guest — or sign in on your Account page.'}
          </p>
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full">
          <Lock className="w-3.5 h-3.5" /> Server-Verified Pricing & Payment
        </div>
      </div>

      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-medium">
          {errorMsg}
        </div>
      )}

      <form
        onSubmit={handleCheckoutSubmit}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left: Shipping + Payment */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <Truck className="w-5 h-5 text-[#0097B2]" /> Delivery Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.customer_name}
                  onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={form.customer_phone}
                  onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={form.customer_email}
                  onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Street / Society / Floor / Landmark *
                </label>
                <textarea
                  rows={2}
                  required
                  value={form.shipping_address}
                  onChange={(e) =>
                    setForm({ ...form, shipping_address: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  PIN Code *
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={form.pincode}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm({ ...form, pincode: val });
                    if (val.length === 6) void checkPincode(val);
                  }}
                  placeholder="e.g. 380022"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">City *</label>
                <input
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">State *</label>
                <input
                  type="text"
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Delivery Notes
                </label>
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Optional lift/gate instructions"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            {shippingInfo.checked && (
              <div
                className={`p-3 rounded-xl text-xs font-medium ${
                  shippingInfo.serviceable
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {shippingInfo.message}{' '}
                {shippingInfo.estimatedDays ? `(${shippingInfo.estimatedDays})` : ''}
              </div>
            )}
          </div>

          {/* Payment Methods */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#0097B2]" /> Payment Method
            </h2>

            <div className="space-y-3">
              <label
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer ${
                  form.payment_method === 'razorpay'
                    ? 'border-[#0097B2] bg-[#E6F7FA]/50'
                    : 'border-slate-200'
                }`}
              >
                <input
                  type="radio"
                  name="payment_method"
                  checked={form.payment_method === 'razorpay'}
                  disabled={!razorpayConfigured}
                  onChange={() => setForm({ ...form, payment_method: 'razorpay' })}
                  className="mt-1"
                />
                <div className="flex-1">
                  <div className="font-bold text-sm text-slate-900">
                    Online Payment via Razorpay (UPI / Credit Card / Debit Card / Net Banking)
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {razorpayConfigured
                      ? 'Verified server-side via Razorpay HMAC signature & webhooks.'
                      : 'Razorpay API keys not configured in .env yet — use COD or Manual Confirmation below for testing.'}
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer ${
                  form.payment_method === 'cod'
                    ? 'border-[#0097B2] bg-[#E6F7FA]/50'
                    : 'border-slate-200'
                }`}
              >
                <input
                  type="radio"
                  name="payment_method"
                  checked={form.payment_method === 'cod'}
                  onChange={() => setForm({ ...form, payment_method: 'cod' })}
                  className="mt-1"
                />
                <div className="flex-1">
                  <div className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                    <Banknote className="w-4 h-4 text-[#0097B2]" /> Cash on Delivery (COD)
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Pay at delivery (availability verified per PIN code).
                  </p>
                </div>
              </label>

              <label
                className={`flex items-start gap-3 p-4 rounded-xl border cursor-pointer ${
                  form.payment_method === 'manual_transfer'
                    ? 'border-[#0097B2] bg-[#E6F7FA]/50'
                    : 'border-slate-200'
                }`}
              >
                <input
                  type="radio"
                  name="payment_method"
                  checked={form.payment_method === 'manual_transfer'}
                  onChange={() =>
                    setForm({ ...form, payment_method: 'manual_transfer' })
                  }
                  className="mt-1"
                />
                <div className="flex-1 space-y-2">
                  <div className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-[#C81E6E]" /> Manual UPI / Bank
                    Transfer Confirmation
                  </div>
                  <p className="text-xs text-slate-500">
                    Submit your NEFT/IMPS/UPI UTR reference for verification by the Renwells
                    accounts team.
                  </p>
                  {form.payment_method === 'manual_transfer' && (
                    <input
                      type="text"
                      required
                      placeholder="Enter UTR / UPI Transaction Reference *"
                      value={form.manual_payment_ref}
                      onChange={(e) =>
                        setForm({ ...form, manual_payment_ref: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                    />
                  )}
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Right: Order Review */}
        <div className="lg:col-span-5 bg-[#F8FAFC] rounded-2xl border border-slate-200 p-6 space-y-5">
          <h2 className="text-lg font-extrabold text-slate-900">Order Review</h2>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div
                key={item.key}
                className="flex justify-between gap-3 text-sm bg-white p-3 rounded-xl border border-slate-200"
              >
                <div>
                  <p className="font-bold text-slate-900">{item.name}</p>
                  <p className="text-xs text-slate-500">
                    {item.size_label} • {item.thickness} × {item.quantity}
                  </p>
                  {item.custom_dimensions && (
                    <p className="text-xs text-[#0097B2]">{item.custom_dimensions}</p>
                  )}
                </div>
                <span className="font-bold text-slate-900 shrink-0">
                  {formatINR(item.unit_price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Coupon code (e.g. RENWELLS10)"
              className="flex-1 px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm uppercase"
            />
            <button
              type="button"
              onClick={() => void validateCoupon(couponCode)}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <Tag className="w-3.5 h-3.5" /> Apply
            </button>
          </div>
          {couponMsg && (
            <p
              className={`text-xs font-semibold ${
                discount > 0 ? 'text-emerald-700' : 'text-rose-700'
              }`}
            >
              {couponMsg}
            </p>
          )}

          <div className="space-y-2 text-sm border-t border-slate-200 pt-4">
            <div className="flex justify-between">
              <span className="text-slate-600">Subtotal</span>
              <span className="font-bold">{formatINR(cartSubtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Discount</span>
                <span>− {formatINR(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-600">Shipping Charge</span>
              <span className="font-bold">
                {shippingCharge === 0 ? 'FREE' : formatINR(shippingCharge)}
              </span>
            </div>
            <div className="flex justify-between text-lg font-extrabold text-slate-900 border-t border-slate-200 pt-3">
              <span>Total Payable</span>
              <span>{formatINR(grandTotal)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 rounded-xl bg-[#0097B2] hover:bg-[#007A91] disabled:bg-slate-400 text-white font-bold text-sm transition cursor-pointer flex items-center justify-center gap-2 shadow-md"
          >
            <ShieldCheck className="w-5 h-5" />
            {submitting
              ? 'Processing Order...'
              : form.payment_method === 'razorpay'
              ? `Pay ${formatINR(grandTotal)} via Razorpay`
              : `Place Order (${formatINR(grandTotal)})`}
          </button>
        </div>
      </form>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading checkout...</div>}>
      <CheckoutFormContent />
    </Suspense>
  );
}
