'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ShoppingBag,
  Zap,
  Heart,
  ShieldCheck,
  Layers,
  CheckCircle2,
  MapPin,
  Star,
  Plus,
  Minus,
  Ruler,
} from 'lucide-react';
import type { ProductWithDetails, Review } from '@/types/database';
import { formatINR, useStore } from '@/components/providers/StoreProvider';
import {
  calculatePriceFromDimensions,
  calculateSqFt,
  getVariantRatePerSqFt,
  parseDimensionsInches,
} from '@/lib/utils/pricing';

export function ProductDetailClient({
  product,
  reviews,
}: {
  product: ProductWithDetails;
  reviews: Review[];
}) {
  const router = useRouter();
  const { addToCart, wishlistIds, toggleWishlist } = useStore();
  const activeVariants = product.variants.filter((v) => v.is_active);
  const thicknessOptions = Array.from(
    new Set(activeVariants.map((v) => v.thickness).filter(Boolean))
  );
  const [selectedThickness, setSelectedThickness] = useState(
    thicknessOptions[0] || ''
  );
  const variantsForThickness = selectedThickness
    ? activeVariants.filter((v) => v.thickness === selectedThickness)
    : activeVariants;
  const [selectedVariantId, setSelectedVariantId] = useState(
    variantsForThickness[0]?.id || activeVariants[0]?.id || ''
  );
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [customLength, setCustomLength] = useState('72');
  const [customWidth, setCustomWidth] = useState('60');

  // PIN code serviceability checker
  const [pincode, setPincode] = useState('');
  const [pinStatus, setPinStatus] = useState<{
    checked: boolean;
    serviceable?: boolean;
    message?: string;
    estimatedDays?: string;
    shippingCharge?: number;
  }>({ checked: false });

  // Review submission
  const [revForm, setRevForm] = useState({
    customer_name: '',
    city: '',
    rating: 5,
    title: '',
    comment: '',
  });
  const [revMsg, setRevMsg] = useState('');

  const selectedVariant =
    variantsForThickness.find((v) => v.id === selectedVariantId) ||
    variantsForThickness[0] ||
    activeVariants[0];

  const activeRatePerSqFt = selectedVariant
    ? getVariantRatePerSqFt({
        categorySlug: product.category?.slug,
        thickness: selectedVariant.thickness,
        dimensionsInches: selectedVariant.dimensions_inches,
        sellingPrice: Number(selectedVariant.selling_price),
      })
    : null;

  const customLengthNum = Math.max(24, Math.min(96, Number(customLength) || 0));
  const customWidthNum = Math.max(24, Math.min(96, Number(customWidth) || 0));

  const computedPricing = (() => {
    if (!selectedVariant) return { sqFt: 0, sellingPrice: 0, mrp: 0, discountPct: 0 };
    if (selectedVariant.is_custom_size && activeRatePerSqFt) {
      const calc = calculatePriceFromDimensions(customLengthNum, customWidthNum, activeRatePerSqFt);
      const discountPct = calc.mrp > 0 ? Math.round(((calc.mrp - calc.sellingPrice) / calc.mrp) * 100) : 0;
      return { ...calc, discountPct };
    }
    const parsed = parseDimensionsInches(selectedVariant.dimensions_inches);
    const sqFt = parsed ? calculateSqFt(parsed.dimA, parsed.dimB) : 0;
    const sellingPrice =
      sqFt > 0 && activeRatePerSqFt
        ? Math.round(sqFt * activeRatePerSqFt)
        : Number(selectedVariant.selling_price);
    const mrp = Number(selectedVariant.mrp) || Math.round(sellingPrice * 1.2);
    const discountPct = mrp > sellingPrice ? Math.round(((mrp - sellingPrice) / mrp) * 100) : 0;
    return { sqFt, sellingPrice, mrp, discountPct };
  })();

  function handleSelectThickness(thickness: string) {
    setSelectedThickness(thickness);
    const matching = activeVariants.filter((v) => v.thickness === thickness);
    const sameSize = selectedVariant
      ? matching.find((v) => v.size_label === selectedVariant.size_label)
      : undefined;
    if (sameSize) {
      setSelectedVariantId(sameSize.id);
    } else if (matching[0]) {
      setSelectedVariantId(matching[0].id);
    }
  }
  const images =
    product.images.length > 0
      ? product.images
      : [
          {
            id: 'fallback',
            product_id: product.id,
            image_url: '/images/pocket-spring.jpg',
            alt_text: product.name,
            display_order: 1,
            is_primary: true,
          },
        ];
  const activeImage = images[activeImageIdx] || images[0];
  const isWished = wishlistIds.includes(product.id);
  const inStock = selectedVariant && selectedVariant.stock_quantity > 0;

  function buildCartPayload() {
    if (!selectedVariant) return null;
    return {
      product_id: product.id,
      variant_id: selectedVariant.id,
      slug: product.slug,
      name: product.name,
      image_url: images[0].image_url,
      size_label: selectedVariant.size_label,
      custom_dimensions: selectedVariant.is_custom_size
        ? `${customLength} × ${customWidth} inches`
        : undefined,
      thickness: selectedVariant.thickness,
      sku: selectedVariant.sku,
      mrp: computedPricing.mrp,
      unit_price: computedPricing.sellingPrice,
      quantity,
      stock_quantity: selectedVariant.stock_quantity,
    };
  }

  function handleAddToCart() {
    const payload = buildCartPayload();
    if (!payload || !inStock) return;
    addToCart(payload, true);
  }

  function handleBuyNow() {
    const payload = buildCartPayload();
    if (!payload || !inStock) return;
    addToCart(payload, false);
    router.push('/checkout');
  }

  async function handleCheckPincode(e: React.FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(pincode.trim())) {
      setPinStatus({ checked: true, serviceable: false, message: 'Enter a valid 6-digit PIN code.' });
      return;
    }
    const res = await fetch('/api/storefront/shipping-check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pincode: pincode.trim(),
        subtotal: computedPricing.sellingPrice * quantity,
      }),
    });
    const data = await res.json();
    setPinStatus({ checked: true, ...data });
  }

  async function handleSubmitReview(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch('/api/storefront/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...revForm, product_id: product.id }),
    });
    const data = await res.json();
    if (res.ok) {
      setRevMsg(data.message || 'Review submitted for approval.');
      setRevForm({ customer_name: '', city: '', rating: 5, title: '', comment: '' });
    } else {
      setRevMsg(data.error || 'Could not submit review.');
    }
  }

  return (
    <div className="space-y-16 pb-24 sm:pb-12">
      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left: Multi-Image Gallery */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 aspect-[4/3]">
            <img
              src={activeImage.image_url}
              alt={activeImage.alt_text || product.name}
              className="w-full h-full object-cover"
            />
            {product.is_demo && (
              <span className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold bg-slate-900/80 text-white">
                Demo Product
              </span>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-3">
              {images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`rounded-xl overflow-hidden border-2 aspect-[4/3] cursor-pointer transition ${
                    idx === activeImageIdx
                      ? 'border-[#0097B2] ring-2 ring-[#0097B2]/20'
                      : 'border-slate-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.image_url}
                    alt={img.alt_text || product.name}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Specifications, Variant Selector, Pricing, Actions */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex items-center justify-between gap-3">
              {product.category && (
                <Link
                  href={`/category/${product.category.slug}`}
                  className="text-xs font-extrabold uppercase tracking-wider text-[#0097B2] hover:underline"
                >
                  {product.category.name}
                </Link>
              )}
              <button
                type="button"
                onClick={() => void toggleWishlist(product.id)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#C81E6E] cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 ${
                    isWished ? 'fill-[#C81E6E] text-[#C81E6E]' : ''
                  }`}
                />
                {isWished ? 'Saved to Wishlist' : 'Save to Wishlist'}
              </button>
            </div>

            <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900">
              {product.name}
            </h1>
            <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
              {product.short_description}
            </p>
          </div>

          {/* Pricing Block */}
          {selectedVariant && (
            <div className="p-5 rounded-2xl bg-[#F8FAFC] border border-slate-200">
              <div className="flex flex-wrap items-baseline gap-3">
                <span className="text-3xl font-extrabold text-slate-900">
                  {formatINR(computedPricing.sellingPrice)}
                </span>
                {computedPricing.mrp > computedPricing.sellingPrice && (
                  <>
                    <span className="text-base text-slate-400 line-through">
                      MRP {formatINR(computedPricing.mrp)}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#D92B2B] text-white text-xs font-bold">
                      {computedPricing.discountPct}% OFF
                    </span>
                  </>
                )}
              </div>
              {computedPricing.sqFt > 0 && activeRatePerSqFt && (
                <div className="mt-2 inline-flex flex-wrap items-center gap-2 px-3 py-1.5 rounded-lg bg-[#E6F7FA] text-[#007A91] text-xs font-bold">
                  <span>Area: {computedPricing.sqFt} sq. ft.</span>
                  <span>×</span>
                  <span>{formatINR(activeRatePerSqFt)} / sq. ft.</span>
                  <span>=</span>
                  <span>{formatINR(computedPricing.sellingPrice)}</span>
                </div>
              )}
              <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-600">
                <span>
                  SKU: <strong className="text-slate-800">{selectedVariant.sku}</strong>
                </span>
                <span>
                  Thickness:{' '}
                  <strong className="text-slate-800">{selectedVariant.thickness}</strong>
                </span>
                <span
                  className={`font-bold ${
                    inStock ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {inStock
                    ? `In Stock (${selectedVariant.stock_quantity} units available)`
                    : 'Currently Out of Stock'}
                </span>
              </div>
            </div>
          )}

          {/* Thickness Selector */}
          {thicknessOptions.length > 0 && (
            <div className="space-y-2.5">
              <label className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#0097B2]" />
                Select Thickness
              </label>
              <div className="flex flex-wrap gap-2.5">
                {thicknessOptions.map((thickness) => {
                  const active = thickness === selectedThickness;
                  const sampleVariant = activeVariants.find((v) => v.thickness === thickness);
                  const rate = getVariantRatePerSqFt({
                    categorySlug: product.category?.slug,
                    thickness,
                    dimensionsInches: sampleVariant?.dimensions_inches,
                    sellingPrice: sampleVariant ? Number(sampleVariant.selling_price) : undefined,
                  });
                  return (
                    <button
                      key={thickness}
                      type="button"
                      onClick={() => handleSelectThickness(thickness)}
                      className={`px-4 py-2.5 rounded-xl border text-left transition cursor-pointer ${
                        active
                          ? 'border-[#0097B2] bg-[#E6F7FA] ring-2 ring-[#0097B2]/20'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="text-sm font-bold text-slate-900">{thickness}</div>
                      {rate && (
                        <div className="text-[11px] font-bold text-[#0097B2]">
                          {formatINR(rate)} / sq. ft.
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size Variant Selector */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Ruler className="w-4 h-4 text-[#0097B2]" />
                Select Size & Dimensions
              </label>
              <Link
                href="/mattress-by-size"
                className="text-xs font-semibold text-[#0097B2] hover:underline"
              >
                Size Guide
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {variantsForThickness.map((variant) => {
                const active = variant.id === selectedVariant?.id;
                const parsed = parseDimensionsInches(variant.dimensions_inches);
                const sqFt = parsed ? calculateSqFt(parsed.dimA, parsed.dimB) : 0;
                const displayPrice = variant.is_custom_size
                  ? active
                    ? computedPricing.sellingPrice
                    : Number(variant.selling_price)
                  : sqFt > 0 && activeRatePerSqFt
                    ? Math.round(sqFt * activeRatePerSqFt)
                    : Number(variant.selling_price);
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      active
                        ? 'border-[#0097B2] bg-[#E6F7FA] ring-2 ring-[#0097B2]/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div className="text-sm font-bold text-slate-900">
                      {variant.size_label}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {variant.dimensions_inches}
                      {sqFt > 0 ? ` • ${sqFt} sq.ft` : ''}
                    </div>
                    <div className="mt-1 text-xs font-extrabold text-[#0097B2]">
                      {variant.is_custom_size && !active
                        ? 'Calculate by sq.ft'
                        : formatINR(displayPrice)}
                    </div>
                  </button>
                );
              })}
            </div>

            {selectedVariant?.is_custom_size && (
              <div className="p-4 rounded-xl bg-cyan-50/70 border border-cyan-200 space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Length (Inches)
                    </label>
                    <input
                      type="number"
                      min={24}
                      max={96}
                      value={customLength}
                      onChange={(e) => setCustomLength(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Width (Inches)
                    </label>
                    <input
                      type="number"
                      min={24}
                      max={96}
                      value={customWidth}
                      onChange={(e) => setCustomWidth(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm"
                    />
                  </div>
                </div>
                {activeRatePerSqFt && (
                  <p className="text-xs font-semibold text-[#007A91]">
                    Auto-calculated: {customLengthNum} × {customWidthNum} in ={' '}
                    <strong>{computedPricing.sqFt} sq. ft.</strong> ×{' '}
                    {formatINR(activeRatePerSqFt)}/sq.ft ={' '}
                    <strong>{formatINR(computedPricing.sellingPrice)}</strong>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Quantity + Add to Cart + Buy Now */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="inline-flex items-center justify-between border border-slate-300 rounded-xl px-2 py-1.5 bg-white sm:w-36">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-2 text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-bold text-sm">{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) =>
                    Math.min(selectedVariant?.stock_quantity || 10, q + 1)
                  )
                }
                className="p-2 text-slate-600 hover:text-slate-900 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!inStock}
              onClick={handleAddToCart}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#0097B2] hover:bg-[#007A91] disabled:bg-slate-300 text-white font-bold text-sm transition cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              Add to Cart
            </button>

            <button
              type="button"
              disabled={!inStock}
              onClick={handleBuyNow}
              className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-[#1E293B] hover:bg-slate-900 disabled:bg-slate-300 text-white font-bold text-sm transition cursor-pointer"
            >
              <Zap className="w-4 h-4 text-[#38BDF8]" />
              Buy Now
            </button>
          </div>

          {/* PIN Code Delivery Check */}
          <form
            onSubmit={handleCheckPincode}
            className="p-4 rounded-2xl border border-slate-200 bg-white space-y-2.5"
          >
            <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#0097B2]" /> Check Delivery & Shipping Charge
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="Enter 6-digit PIN (e.g. 380022)"
                className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-[#0097B2] transition cursor-pointer"
              >
                Check
              </button>
            </div>
            {pinStatus.checked && (
              <p
                className={`text-xs font-medium ${
                  pinStatus.serviceable ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {pinStatus.message}{' '}
                {pinStatus.serviceable &&
                  `• Shipping: ${
                    pinStatus.shippingCharge === 0
                      ? 'FREE'
                      : formatINR(pinStatus.shippingCharge || 0)
                  }${pinStatus.estimatedDays ? ` • Est. ${pinStatus.estimatedDays}` : ''}`}
              </p>
            )}
          </form>

          {/* Specifications Card */}
          <div className="rounded-2xl border border-slate-200 divide-y divide-slate-100 text-sm">
            <div className="p-4 flex justify-between gap-4">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-[#0097B2]" /> Material
              </span>
              <span className="font-semibold text-slate-800 text-right">
                {product.material}
              </span>
            </div>
            <div className="p-4 flex justify-between gap-4">
              <span className="text-slate-500 font-medium">Firmness Profile</span>
              <span className="font-semibold text-slate-800">{product.firmness}</span>
            </div>
            <div className="p-4 flex justify-between gap-4">
              <span className="text-slate-500 font-medium">Available Thickness</span>
              <span className="font-semibold text-slate-800">
                {product.thickness_options}
              </span>
            </div>
            <div className="p-4 flex justify-between gap-4">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#C81E6E]" /> Warranty
              </span>
              <span className="font-semibold text-slate-800 text-right">
                {product.warranty}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Product Description & Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-slate-200 pt-12">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-2xl font-extrabold text-slate-900">
            Product Details & Engineering
          </h2>
          <p className="text-slate-600 leading-relaxed whitespace-pre-line">
            {product.description}
          </p>
        </div>
        <div className="lg:col-span-5 bg-[#F8FAFC] p-6 rounded-2xl border border-slate-200 space-y-3">
          <h3 className="font-bold text-slate-900">Key Highlights</h3>
          <ul className="space-y-2.5">
            {product.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2.5 text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-[#0097B2] shrink-0 mt-0.5" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Reviews & Submit Review */}
      <div className="border-t border-slate-200 pt-12 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-2xl font-extrabold text-slate-900">
            Customer Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-slate-500">
              No approved reviews for this product yet.
            </p>
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-5 rounded-2xl border border-slate-200 bg-white space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex gap-0.5 text-amber-400">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    {rev.is_demo && (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-500 font-semibold">
                        Demo Sample
                      </span>
                    )}
                  </div>
                  <h4 className="font-bold text-slate-900">{rev.title}</h4>
                  <p className="text-sm text-slate-600">{rev.comment}</p>
                  <p className="text-xs text-slate-400">
                    {rev.customer_name} {rev.city ? `• ${rev.city}` : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <h3 className="font-bold text-slate-900 mb-3">Write a Review</h3>
          {revMsg && (
            <div className="mb-3 p-3 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-medium">
              {revMsg}
            </div>
          )}
          <form onSubmit={handleSubmitReview} className="space-y-3">
            <input
              type="text"
              required
              placeholder="Your Name"
              value={revForm.customer_name}
              onChange={(e) =>
                setRevForm({ ...revForm, customer_name: e.target.value })
              }
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="City"
                value={revForm.city}
                onChange={(e) => setRevForm({ ...revForm, city: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              />
              <select
                value={revForm.rating}
                onChange={(e) =>
                  setRevForm({ ...revForm, rating: Number(e.target.value) })
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} Stars
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              required
              placeholder="Review Headline"
              value={revForm.title}
              onChange={(e) => setRevForm({ ...revForm, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
            />
            <textarea
              required
              rows={3}
              placeholder="Share your comfort and support experience..."
              value={revForm.comment}
              onChange={(e) => setRevForm({ ...revForm, comment: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-sm"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#0097B2] hover:bg-[#007A91] text-white font-bold text-sm transition cursor-pointer"
            >
              Submit Review
            </button>
          </form>
        </div>
      </div>

      {/* Mobile Sticky Add-to-Cart Bar */}
      {selectedVariant && (
        <div className="fixed bottom-0 left-0 right-0 z-30 lg:hidden bg-white border-t border-slate-200 px-4 py-3 shadow-[0_-4px_20px_rgba(15,23,42,0.08)] flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] text-slate-500 font-semibold">
              {selectedVariant.size_label}
            </p>
            <p className="text-lg font-extrabold text-slate-900">
              {formatINR(Number(selectedVariant.selling_price))}
            </p>
          </div>
          <button
            type="button"
            disabled={!inStock}
            onClick={handleAddToCart}
            className="flex-1 max-w-[200px] py-3 px-4 rounded-xl bg-[#0097B2] text-white font-bold text-sm flex items-center justify-center gap-1.5"
          >
            <ShoppingBag className="w-4 h-4" />
            {inStock ? 'Add to Cart' : 'Out of Stock'}
          </button>
        </div>
      )}
    </div>
  );
}
