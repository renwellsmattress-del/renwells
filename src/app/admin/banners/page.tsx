'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, X, Check, Loader2, Image as ImageIcon, Upload } from 'lucide-react';
import { compressAndUploadWebP, formatFileSize } from '@/lib/utils/image-upload';

interface Banner {
  id: string;
  title: string;
  subtitle?: string;
  image_url: string;
  link_url?: string;
  link_text?: string;
  position: string;
  display_order: number;
  is_active: boolean;
  valid_from?: string;
  valid_until?: string;
}

const POSITIONS = ['hero', 'home-mid', 'category-top', 'sidebar', 'popup'];

const EMPTY: Partial<Banner> = {
  title: '',
  subtitle: '',
  image_url: '',
  link_url: '',
  link_text: '',
  position: 'hero',
  display_order: 0,
  is_active: true,
};

export default function AdminBannersPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Partial<Banner>>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadInfo, setUploadInfo] = useState('');
  const [uploadError, setUploadError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/banners');
      const data = await res.json();
      setBanners(data.banners || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  function openCreate() {
    setEditingId(null);
    setForm({ ...EMPTY });
    setUploadInfo('');
    setUploadError('');
    setShowForm(true);
  }

  function openEdit(b: Banner) {
    setEditingId(b.id);
    setForm({ ...b });
    setUploadInfo('');
    setUploadError('');
    setShowForm(true);
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError('');
    setUploadInfo('');
    try {
      const result = await compressAndUploadWebP(file, { maxWidth: 1600, maxHeight: 1000 });
      setForm((f) => ({ ...f, image_url: result.url }));
      setUploadInfo(
        `WebP compressed: ${formatFileSize(result.originalBytes)} → ${formatFileSize(result.compressedBytes)}`
      );
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleSave() {
    setSaving(true);
    try {
      const url = editingId ? `/api/admin/banners?id=${editingId}` : '/api/admin/banners';
      const method = editingId ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setShowForm(false);
        await load();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this banner?')) return;
    await fetch(`/api/admin/banners?id=${id}`, { method: 'DELETE' });
    await load();
  }

  async function toggleActive(id: string, current: boolean) {
    await fetch(`/api/admin/banners?id=${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_active: !current }),
    });
    await load();
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Banners</h1>
          <p className="text-sm text-slate-500">{banners.length} banners</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#0097B2] text-white rounded-xl font-semibold text-sm hover:bg-[#007a90] transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Banner
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h2 className="font-black text-slate-900">{editingId ? 'Edit Banner' : 'Add Banner'}</h2>
              <button onClick={() => setShowForm(false)} className="p-1 hover:bg-slate-100 rounded-lg">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {/* Banner Hero Image Upload + Preview */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Banner / Hero Image (Auto WebP Compress)
                </label>
                {form.image_url && (
                  <div className="relative rounded-xl overflow-hidden border border-slate-200 aspect-[16/9] bg-slate-50">
                    <img src={form.image_url} alt="Banner preview" className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-[#0097B2] transition cursor-pointer">
                    {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    {uploading ? 'Compressing & Uploading…' : 'Upload Image (Auto WebP)'}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploading}
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                  {uploadInfo && <span className="text-[11px] font-semibold text-emerald-700">{uploadInfo}</span>}
                </div>
                {uploadError && <p className="text-xs text-red-600">{uploadError}</p>}
              </div>

              {[
                { label: 'Title *', key: 'title' },
                { label: 'Subtitle', key: 'subtitle' },
                { label: 'Image URL *', key: 'image_url' },
                { label: 'Link URL', key: 'link_url' },
                { label: 'Link Button Text', key: 'link_text' },
              ].map(({ label, key }) => (
                <div key={key}>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">{label}</label>
                  <input
                    type="text"
                    value={(form as Record<string, unknown>)[key] as string || ''}
                    onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
                  />
                </div>
              ))}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Position</label>
                  <select value={form.position || 'hero'} onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]">
                    {POSITIONS.map((p) => <option key={p} value={p} className="capitalize">{p}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Display Order</label>
                  <input type="number" min={0} value={form.display_order || 0} onChange={(e) => setForm((f) => ({ ...f, display_order: Number(e.target.value) }))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="banner_active" checked={form.is_active !== false} onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))} className="accent-[#0097B2]" />
                <label htmlFor="banner_active" className="text-sm font-medium text-slate-700">Active</label>
              </div>
            </div>
            <div className="sticky bottom-0 bg-white px-6 py-4 border-t border-slate-100 flex gap-3">
              <button onClick={() => setShowForm(false)} className="flex-1 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
              <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 bg-[#0097B2] text-white rounded-xl text-sm font-semibold hover:bg-[#007a90] disabled:opacity-60 flex items-center justify-center gap-2">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-4 border-[#0097B2] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : banners.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <ImageIcon className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p>No banners yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {banners.map((banner) => (
            <div key={banner.id} className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
              <div className="relative h-40 bg-slate-100">
                {banner.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={banner.image_url} alt={banner.title} className="w-full h-full object-cover" />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <ImageIcon className="w-10 h-10 text-slate-300" />
                  </div>
                )}
                <div className="absolute top-2 right-2 flex gap-1">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${banner.is_active ? 'bg-green-500 text-white' : 'bg-slate-500 text-white'}`}>
                    {banner.position}
                  </span>
                </div>
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-bold text-slate-900">{banner.title}</p>
                    {banner.subtitle && <p className="text-sm text-slate-500">{banner.subtitle}</p>}
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold shrink-0 ml-2 ${banner.is_active ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                    {banner.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-50">
                  <button onClick={() => toggleActive(banner.id, banner.is_active)} className="text-xs font-semibold text-slate-500 hover:text-[#0097B2]">
                    {banner.is_active ? 'Deactivate' : 'Activate'}
                  </button>
                  <div className="ml-auto flex items-center gap-1">
                    <button onClick={() => openEdit(banner)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-[#0097B2]">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDelete(banner.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-600 hover:text-red-600">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
