'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, ChevronDown, ChevronUp, Search, X, Check, Upload, Loader2 } from 'lucide-react';
import { formatINR } from '@/lib/utils/format';

interface Variant {
  id: string;
  size_label: string;
  dimensions: string;
  thickness: string;
  mrp: number;
  selling_price: number;
  stock_quantity: number;
  sku: string;
  is_active: boolean;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  category_id: string;
  category_name?: string;
  short_description: string;
  base_price: number;
  images: Array<{ id: string; url: string; is_primary: boolean }>;
  variants: Variant[];
  is_active: boolean;
  is_featured: boolean;
  tags: string[];
  created_at: string;
}

interface Category {
  id: string;
  name: string;
}

const EMPTY_PRODUCT = {
  name: '',
  slug: '',
  category_id: '',
  short_description: '',
  description: '',
  base_price: 0,
  is_active: true,
  is_featured: false,
  tags: [] as string[],
};

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState<Partial<typeof EMPTY_PRODUCT> | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [tagInput, setTagInput] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        fetch('/api/admin/products'),
        fetch('/api/admin/categories'),
      ]);
      const [pData, cData] = await Promise.all([pRes.json(), cRes.json()]);
      setProducts(pData.products || []);
      setCategories(cData.categories || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadData(); }, [loadData]);

  function openCreate() {
    setEditingId(null);
    setEditProduct({ ...EMPTY_PRODUCT });
    setTagInput('');
    setShowForm(true);
  }

  function openEdit(p: Product) {
    setEditingId(p.id);
    setEditProduct({
      name: p.name,
      slug: p.slug,
      category_id: p.category_id,
      short_description: p.short_description,
      base_price: p.base_price,
      is_active: p.is_active,
      is_featured: p.is_featured,
      tags: p.tags || [],
    });
    setTagInput('');
    setShowForm(true);
  }

  async function handleSave() {
    if (!editProduct) return;
    setSaving(true);
    try {
      const url = editingId ? `/api/admin/products?id=${editingId}` : '/api/admin/products';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editProduct),
      });
      if (res.ok) {
        setShowForm(false);
        setEditProduct(null);
        await loadData();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this product? This cannot be undone.')) return;
    await fetch(`/api/admin/products?id=${id}`, { method: 'DELETE' });
    await loadData();
  }

  async function toggleActive(id: string, current: boolean) {
    await fetch(`/api/admin/products?id=${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !current }),
    });
    await loadData();
  }

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.slug.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Products</h1>
          <p className="text-sm text-slate-500">{products.length} products total</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#0097B2] text-white rounded-xl font-semibold text-sm hover:bg-[#007a90] transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder="Search products…"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
        />
      </div>

      {/* Product Form Modal */}
      {showForm && editProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-black text-slate-900">{editingId ? 'Edit Product' : 'Add Product'}</h2>
              <button onClick={() => setShowForm(false)} className="p-1 hover:bg-slate-100 rounded-lg">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Product Name *</label>
                  <input
                    type="text"
                    value={editProduct.name || ''}
                    onChange={(e) => {
                      const name = e.target.value;
                      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                      setEditProduct((p) => ({ ...p, name, slug }));
                    }}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Slug</label>
                  <input
                    type="text"
                    value={editProduct.slug || ''}
                    onChange={(e) => setEditProduct((p) => ({ ...p, slug: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm bg-slate-50 focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Category *</label>
                  <select
                    value={editProduct.category_id || ''}
                    onChange={(e) => setEditProduct((p) => ({ ...p, category_id: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
                  >
                    <option value="">Select…</option>
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Base Price (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={editProduct.base_price || 0}
                    onChange={(e) => setEditProduct((p) => ({ ...p, base_price: Number(e.target.value) }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Short Description</label>
                  <textarea
                    rows={2}
                    value={editProduct.short_description || ''}
                    onChange={(e) => setEditProduct((p) => ({ ...p, short_description: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tags (comma-separated)</label>
                  <input
                    type="text"
                    value={tagInput || (editProduct.tags || []).join(', ')}
                    onChange={(e) => {
                      setTagInput(e.target.value);
                      setEditProduct((p) => ({
                        ...p,
                        tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
                      }));
                    }}
                    placeholder="orthopedic, pocket spring, luxury"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={editProduct.is_active !== false}
                    onChange={(e) => setEditProduct((p) => ({ ...p, is_active: e.target.checked }))}
                    className="accent-[#0097B2]"
                  />
                  <label htmlFor="is_active" className="text-sm font-medium text-slate-700">Active</label>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="is_featured"
                    checked={editProduct.is_featured === true}
                    onChange={(e) => setEditProduct((p) => ({ ...p, is_featured: e.target.checked }))}
                    className="accent-[#0097B2]"
                  />
                  <label htmlFor="is_featured" className="text-sm font-medium text-slate-700">Featured</label>
                </div>
              </div>
            </div>
            <div className="sticky bottom-0 bg-white px-6 py-4 border-t border-slate-100 flex gap-3">
              <button
                onClick={() => setShowForm(false)}
                className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-2.5 bg-[#0097B2] text-white rounded-xl text-sm font-semibold hover:bg-[#007a90] transition-colors disabled:opacity-60 flex items-center justify-center gap-2"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                {saving ? 'Saving…' : 'Save Product'}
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
                  <th className="text-left px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wider">Product</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wider">Category</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wider">Price</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wider">Variants</th>
                  <th className="text-left px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wider">Status</th>
                  <th className="text-right px-5 py-3 font-semibold text-slate-600 text-xs uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-5 py-10 text-center text-sm text-slate-400">
                      No products found
                    </td>
                  </tr>
                ) : (
                  filtered.map((product) => (
                    <React.Fragment key={product.id}>
                      <tr className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            {product.images?.[0] && (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={product.images[0].url}
                                alt={product.name}
                                className="w-10 h-10 rounded-lg object-cover border border-slate-100"
                              />
                            )}
                            <div>
                              <p className="font-semibold text-slate-900 leading-tight">{product.name}</p>
                              <p className="text-xs text-slate-400 font-mono">{product.slug}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4 text-slate-600">{product.category_name || '—'}</td>
                        <td className="px-5 py-4 font-semibold text-slate-900">
                          {formatINR(product.base_price)}
                        </td>
                        <td className="px-5 py-4">
                          <button
                            onClick={() => setExpandedId(expandedId === product.id ? null : product.id)}
                            className="flex items-center gap-1 text-[#0097B2] text-xs font-semibold hover:underline"
                          >
                            {product.variants?.length || 0} variants
                            {expandedId === product.id ? (
                              <ChevronUp className="w-3 h-3" />
                            ) : (
                              <ChevronDown className="w-3 h-3" />
                            )}
                          </button>
                        </td>
                        <td className="px-5 py-4">
                          <button
                            onClick={() => toggleActive(product.id, product.is_active)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-colors ${
                              product.is_active
                                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                                : 'bg-red-100 text-red-600 hover:bg-red-200'
                            }`}
                          >
                            {product.is_active ? '● Active' : '○ Inactive'}
                          </button>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => openEdit(product)}
                              className="p-2 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-[#0097B2] transition-colors"
                              title="Edit"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(product.id)}
                              className="p-2 rounded-lg hover:bg-red-50 text-slate-600 hover:text-red-600 transition-colors"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                      {/* Variants expansion */}
                      {expandedId === product.id && product.variants?.length > 0 && (
                        <tr>
                          <td colSpan={6} className="bg-slate-50 px-5 py-3">
                            <div className="overflow-x-auto">
                              <table className="w-full text-xs">
                                <thead>
                                  <tr className="text-slate-500">
                                    <th className="text-left pb-2 font-semibold">Size</th>
                                    <th className="text-left pb-2 font-semibold">Dimensions</th>
                                    <th className="text-left pb-2 font-semibold">Thickness</th>
                                    <th className="text-left pb-2 font-semibold">MRP</th>
                                    <th className="text-left pb-2 font-semibold">Price</th>
                                    <th className="text-left pb-2 font-semibold">Stock</th>
                                    <th className="text-left pb-2 font-semibold">SKU</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                  {product.variants.map((v) => (
                                    <tr key={v.id}>
                                      <td className="py-1.5 font-medium text-slate-800">{v.size_label}</td>
                                      <td className="py-1.5 text-slate-600">{v.dimensions}</td>
                                      <td className="py-1.5 text-slate-600">{v.thickness}</td>
                                      <td className="py-1.5 text-slate-500 line-through">{formatINR(v.mrp)}</td>
                                      <td className="py-1.5 font-semibold text-slate-900">{formatINR(v.selling_price)}</td>
                                      <td className="py-1.5">
                                        <span className={`font-semibold ${v.stock_quantity > 0 ? 'text-green-600' : 'text-red-600'}`}>
                                          {v.stock_quantity > 0 ? v.stock_quantity : 'Out of stock'}
                                        </span>
                                      </td>
                                      <td className="py-1.5 font-mono text-slate-400">{v.sku}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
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
