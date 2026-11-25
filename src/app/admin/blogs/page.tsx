'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { Plus, Pencil, Trash2, X, Check, Loader2, FileText, Eye } from 'lucide-react';
import { formatDate } from '@/lib/utils/format';

interface Blog {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  cover_image_url?: string;
  author_name: string;
  tags: string[];
  is_published: boolean;
  published_at?: string;
  created_at: string;
}

const EMPTY: Partial<Blog> = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  cover_image_url: '',
  author_name: 'Renwells Team',
  tags: [],
  is_published: false,
};

export default function AdminBlogsPage() {
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Partial<Blog>>(EMPTY);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/blogs');
      const data = await res.json();
      setBlogs(data.blogs || []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  function openCreate() {
    setEditingId(null);
    setForm({ ...EMPTY });
    setShowForm(true);
  }

  function openEdit(b: Blog) {
    setEditingId(b.id);
    setForm({ ...b });
    setShowForm(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const url = editingId ? `/api/admin/blogs?id=${editingId}` : '/api/admin/blogs';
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
    if (!confirm('Delete this blog post?')) return;
    await fetch(`/api/admin/blogs?id=${id}`, { method: 'DELETE' });
    await load();
  }

  async function togglePublish(id: string, current: boolean) {
    await fetch(`/api/admin/blogs?id=${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_published: !current, published_at: !current ? new Date().toISOString() : null }),
    });
    await load();
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Blog Posts</h1>
          <p className="text-sm text-slate-500">{blogs.length} posts</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#0097B2] text-white rounded-xl font-semibold text-sm hover:bg-[#007a90] transition-colors"
        >
          <Plus className="w-4 h-4" /> New Post
        </button>
      </div>

      {/* Full-screen blog editor modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-white flex flex-col">
          <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-4">
            <button onClick={() => setShowForm(false)} className="p-1 hover:bg-slate-100 rounded-lg">
              <X className="w-5 h-5 text-slate-500" />
            </button>
            <h2 className="font-black text-slate-900 flex-1">{editingId ? 'Edit Post' : 'New Blog Post'}</h2>
            <div className="flex items-center gap-2">
              <label className="flex items-center gap-2 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_published === true}
                  onChange={(e) => setForm((f) => ({ ...f, is_published: e.target.checked }))}
                  className="accent-[#0097B2]"
                />
                Publish
              </label>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 px-4 py-2 bg-[#0097B2] text-white rounded-xl text-sm font-semibold hover:bg-[#007a90] disabled:opacity-60"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                {saving ? 'Saving…' : 'Save'}
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-6 max-w-4xl mx-auto w-full space-y-5">
            <div>
              <input
                type="text"
                value={form.title || ''}
                onChange={(e) => {
                  const title = e.target.value;
                  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                  setForm((f) => ({ ...f, title, slug }));
                }}
                placeholder="Post title…"
                className="w-full text-3xl font-black text-slate-900 border-none outline-none placeholder:text-slate-300"
              />
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Slug (URL)</label>
                <input type="text" value={form.slug || ''} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Author</label>
                <input type="text" value={form.author_name || ''} onChange={(e) => setForm((f) => ({ ...f, author_name: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Cover Image URL</label>
                <input type="text" value={form.cover_image_url || ''} onChange={(e) => setForm((f) => ({ ...f, cover_image_url: e.target.value }))}
                  placeholder="https://…"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Excerpt (shown in listing)</label>
                <textarea rows={2} value={form.excerpt || ''} onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#0097B2]" />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">Tags (comma-separated)</label>
                <input type="text" value={(form.tags || []).join(', ')} onChange={(e) => setForm((f) => ({ ...f, tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean) }))}
                  placeholder="sleep tips, mattress care…"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#0097B2]" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Content (Markdown / HTML)</label>
              <textarea
                rows={20}
                value={form.content || ''}
                onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                placeholder="Write your blog post content here… (supports HTML)"
                className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm font-mono resize-y focus:outline-none focus:ring-2 focus:ring-[#0097B2]"
              />
            </div>
          </div>
        </div>
      )}

      {/* Blog grid */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-4 border-[#0097B2] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : blogs.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <FileText className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p>No blog posts yet</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {blogs.map((blog) => (
            <div key={blog.id} className="bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-md transition-shadow">
              {blog.cover_image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={blog.cover_image_url} alt={blog.title} className="w-full h-40 object-cover" />
              )}
              <div className="p-4">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${blog.is_published ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                    {blog.is_published ? 'Published' : 'Draft'}
                  </span>
                  <span className="text-xs text-slate-400">{formatDate(blog.created_at)}</span>
                </div>
                <h3 className="font-bold text-slate-900 leading-tight mb-1">{blog.title}</h3>
                {blog.excerpt && <p className="text-xs text-slate-500 line-clamp-2 mb-3">{blog.excerpt}</p>}
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-50">
                  <button
                    onClick={() => togglePublish(blog.id, blog.is_published)}
                    className="text-xs font-semibold text-slate-500 hover:text-[#0097B2] transition-colors"
                  >
                    {blog.is_published ? 'Unpublish' : 'Publish'}
                  </button>
                  <span className="text-slate-200">|</span>
                  <a href={`/blog/${blog.slug}`} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-slate-500 hover:text-[#0097B2] transition-colors flex items-center gap-1">
                    <Eye className="w-3 h-3" /> View
                  </a>
                  <div className="ml-auto flex items-center gap-1">
                    <button onClick={() => openEdit(blog)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600 hover:text-[#0097B2] transition-colors">
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button onClick={() => handleDelete(blog.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-600 hover:text-red-600 transition-colors">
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
