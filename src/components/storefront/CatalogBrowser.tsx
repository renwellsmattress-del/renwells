'use client';

import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { Category, ProductWithDetails } from '@/types/database';
import { ProductCard } from './ProductCard';

const STANDARD_SIZES = [
  '6 × 4',
  '6 × 5',
  '6 × 6',
  '6 × 7',
  'Custom',
];

export function CatalogBrowser({
  products,
  categories,
  initialCategory = '',
  initialSize = '',
  initialQuery = '',
}: {
  products: ProductWithDetails[];
  categories: Category[];
  initialCategory?: string;
  initialSize?: string;
  initialQuery?: string;
}) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedSize, setSelectedSize] = useState(initialSize);
  const [query, setQuery] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc'>('featured');

  const filtered = useMemo(() => {
    let list = [...products];
    if (selectedCategory) {
      list = list.filter((p) => p.category?.slug === selectedCategory);
    }
    if (selectedSize) {
      const s = selectedSize.toLowerCase();
      list = list.filter((p) =>
        p.variants.some((v) => v.size_label.toLowerCase().includes(s))
      );
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.short_description.toLowerCase().includes(q) ||
          p.material.toLowerCase().includes(q) ||
          (p.category?.name.toLowerCase().includes(q) ?? false)
      );
    }

    const minPrice = (p: ProductWithDetails) => {
      const prices = p.variants.map((v) => Number(v.selling_price));
      return prices.length ? Math.min(...prices) : 0;
    };

    if (sortBy === 'price_asc') {
      list.sort((a, b) => minPrice(a) - minPrice(b));
    } else if (sortBy === 'price_desc') {
      list.sort((a, b) => minPrice(b) - minPrice(a));
    }
    return list;
  }, [products, selectedCategory, selectedSize, query, sortBy]);

  return (
    <div className="space-y-8">
      {/* Filter Bar */}
      <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search mattress name, material, firmness..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <select
              value={selectedSize}
              onChange={(e) => setSelectedSize(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
            >
              <option value="">All Sizes</option>
              {STANDARD_SIZES.map((sz) => (
                <option key={sz} value={sz}>
                  {sz === 'Custom' ? 'Custom sizes' : `${sz} feet`}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'featured' | 'price_asc' | 'price_desc')
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
            >
              <option value="featured">Featured First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {(selectedCategory || selectedSize || query) && (
          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <span className="inline-flex items-center gap-1 text-slate-500 font-semibold">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Active Filters:
            </span>
            {selectedCategory && (
              <button
                type="button"
                onClick={() => setSelectedCategory('')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E6F7FA] text-[#0097B2] font-semibold cursor-pointer"
              >
                {categories.find((c) => c.slug === selectedCategory)?.name || selectedCategory}
                <X className="w-3 h-3" />
              </button>
            )}
            {selectedSize && (
              <button
                type="button"
                onClick={() => setSelectedSize('')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E6F7FA] text-[#0097B2] font-semibold cursor-pointer"
              >
                Size: {selectedSize}
                <X className="w-3 h-3" />
              </button>
            )}
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-200 text-slate-700 font-semibold cursor-pointer"
              >
                &ldquo;{query}&rdquo;
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 rounded-2xl border border-slate-200">
          <p className="text-lg font-bold text-slate-800">
            No matching products found
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing filters or contact our Ahmedabad desk for custom specifications.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('');
              setSelectedSize('');
              setQuery('');
            }}
            className="mt-4 px-5 py-2.5 rounded-xl bg-[#0097B2] text-white text-sm font-semibold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
