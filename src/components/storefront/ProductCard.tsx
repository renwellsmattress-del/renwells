'use client';

import Link from 'next/link';
import { Heart, ShoppingBag, ShieldCheck, Layers } from 'lucide-react';
import type { ProductWithDetails } from '@/types/database';
import { formatINR, useStore } from '@/components/providers/StoreProvider';
import { CATEGORY_RATE_RULES } from '@/lib/utils/pricing';

export function ProductCard({ product }: { product: ProductWithDetails }) {
  const { addToCart, wishlistIds, toggleWishlist } = useStore();
  const primaryImage =
    product.images.find((i) => i.is_primary) || product.images[0];

  const activeVariants = product.variants.filter((v) => v.is_active);
  const defaultVariant = activeVariants[0];
  const lowestPrice = activeVariants.length
    ? Math.min(...activeVariants.map((v) => Number(v.selling_price)))
    : 0;
  const rateRule = product.category?.slug
    ? CATEGORY_RATE_RULES[product.category.slug]
    : undefined;
  const lowestRatePerSqFt = rateRule
    ? Math.min(...rateRule.rates.map((r) => r.ratePerSqFt))
    : null;
  const matchingMrp = defaultVariant ? Number(defaultVariant.mrp) : 0;
  const discountPct = defaultVariant
    ? Math.round(Number(defaultVariant.discount_percent))
    : 0;
  const inStock = activeVariants.some((v) => v.stock_quantity > 0);
  const isWished = wishlistIds.includes(product.id);

  function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    if (!defaultVariant || defaultVariant.stock_quantity <= 0) return;
    addToCart({
      product_id: product.id,
      variant_id: defaultVariant.id,
      slug: product.slug,
      name: product.name,
      image_url: primaryImage?.image_url || '/images/pocket-spring.jpg',
      size_label: defaultVariant.size_label,
      thickness: defaultVariant.thickness,
      sku: defaultVariant.sku,
      mrp: Number(defaultVariant.mrp),
      unit_price: Number(defaultVariant.selling_price),
      quantity: 1,
      stock_quantity: defaultVariant.stock_quantity,
    });
  }

  return (
    <div className="card-elevated rounded-2xl overflow-hidden flex flex-col justify-between group">
      <div>
        <Link href={`/products/${product.slug}`} className="block relative aspect-[4/3] bg-slate-100 overflow-hidden">
          <img
            src={primaryImage?.image_url || '/images/pocket-spring.jpg'}
            alt={primaryImage?.alt_text || product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {product.is_best_seller && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#0097B2] text-white shadow-sm">
                Best Seller
              </span>
            )}
            {discountPct > 0 && (
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#D92B2B] text-white shadow-sm">
                Save {discountPct}%
              </span>
            )}
            {product.is_demo && (
              <span className="px-2 py-1 rounded-full text-[10px] font-semibold bg-slate-900/75 text-white">
                Demo Item
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              void toggleWishlist(product.id);
            }}
            aria-label="Toggle wishlist"
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/95 backdrop-blur flex items-center justify-center shadow-sm hover:scale-105 transition"
          >
            <Heart
              className={`w-4 h-4 ${
                isWished ? 'fill-[#C81E6E] text-[#C81E6E]' : 'text-slate-600'
              }`}
            />
          </button>
        </Link>

        <div className="p-5">
          {product.category && (
            <span className="text-[11px] uppercase tracking-wider font-bold text-[#0097B2]">
              {product.category.name}
            </span>
          )}
          <Link href={`/products/${product.slug}`}>
            <h3 className="mt-1 text-lg font-bold text-slate-800 group-hover:text-[#0097B2] transition-colors line-clamp-2">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1.5 text-sm text-slate-600 line-clamp-2">
            {product.short_description}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-[#0097B2]" />
              {product.thickness_options}
            </span>
            {product.warranty && (
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C81E6E]" />
                {product.warranty.split('(')[0].trim()}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="px-5 pb-5 pt-3 border-t border-slate-100">
        <div className="flex items-baseline justify-between gap-2">
          <div>
            <span className="text-xs text-slate-500 block">
              {lowestRatePerSqFt ? `From ${formatINR(lowestRatePerSqFt)}/sq.ft • Starting` : 'Starting from'}
            </span>
            <div className="flex items-baseline gap-2">
              <span className="text-xl font-extrabold text-slate-900">
                {lowestPrice > 0 ? formatINR(lowestPrice) : 'Price on Request'}
              </span>
              {matchingMrp > lowestPrice && (
                <span className="text-xs text-slate-400 line-through">
                  {formatINR(matchingMrp)}
                </span>
              )}
            </div>
          </div>
          <span
            className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
              inStock
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-rose-50 text-rose-700'
            }`}
          >
            {inStock ? 'In Stock' : 'Out of Stock'}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Link
            href={`/products/${product.slug}`}
            className="text-center py-2.5 px-3 rounded-xl border border-slate-200 text-slate-700 font-semibold text-sm hover:border-[#0097B2] hover:text-[#0097B2] transition"
          >
            Select Size
          </Link>
          <button
            type="button"
            disabled={!inStock || !defaultVariant}
            onClick={handleQuickAdd}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#0097B2] hover:bg-[#007A91] disabled:bg-slate-300 text-white font-semibold text-sm transition cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
