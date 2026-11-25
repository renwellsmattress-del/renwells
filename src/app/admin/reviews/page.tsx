'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { CheckCircle2, XCircle, Star, MessageSquare, Loader2 } from 'lucide-react';
import { formatDate } from '@/lib/utils/format';

interface Review {
  id: string;
  product_id: string;
  product_name?: string;
  customer_name: string;
  customer_email?: string;
  rating: number;
  title: string;
  body: string;
  is_approved: boolean;
  is_verified_purchase: boolean;
  created_at: string;
}

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'pending' | 'approved' | 'all'>('pending');
  const [updating, setUpdating] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filter === 'pending') params.set('approved', 'false');
      if (filter === 'approved') params.set('approved', 'true');
      const res = await fetch(`/api/admin/reviews?${params}`);
      const data = await res.json();
      setReviews(data.reviews || []);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => { void load(); }, [load]);

  async function handleApprove(id: string, approved: boolean) {
    setUpdating(id);
    try {
      await fetch(`/api/admin/reviews?id=${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_approved: approved }),
      });
      await load();
    } finally {
      setUpdating(null);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this review?')) return;
    await fetch(`/api/admin/reviews?id=${id}`, { method: 'DELETE' });
    await load();
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Reviews</h1>
        <p className="text-sm text-slate-500">{reviews.length} reviews</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 border-b border-slate-200">
        {(['pending', 'approved', 'all'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 text-sm font-semibold capitalize border-b-2 -mb-px transition-colors ${
              filter === f
                ? 'border-[#0097B2] text-[#0097B2]'
                : 'border-transparent text-slate-500 hover:text-slate-700'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <div className="w-8 h-8 border-4 border-[#0097B2] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : reviews.length === 0 ? (
        <div className="text-center py-16 text-slate-400">
          <Star className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p>No {filter} reviews</p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((review) => (
            <div key={review.id} className="bg-white rounded-2xl border border-slate-100 p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <span className="font-bold text-slate-900">{review.customer_name}</span>
                    {review.is_verified_purchase && (
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs font-semibold rounded-full">✓ Verified</span>
                    )}
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${review.is_approved ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                      {review.is_approved ? 'Approved' : 'Pending'}
                    </span>
                  </div>
                  <div className="flex gap-0.5 mb-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${i < review.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'}`}
                      />
                    ))}
                  </div>
                  {review.product_name && (
                    <p className="text-xs text-[#0097B2] font-semibold mb-1">{review.product_name}</p>
                  )}
                  <p className="font-semibold text-slate-800">{review.title}</p>
                  <p className="text-slate-600 text-sm mt-1">{review.body}</p>
                  <p className="text-xs text-slate-400 mt-2">{formatDate(review.created_at)}</p>
                </div>
                <div className="flex flex-col gap-2 shrink-0">
                  {!review.is_approved && (
                    <button
                      onClick={() => handleApprove(review.id, true)}
                      disabled={updating === review.id}
                      className="flex items-center gap-1 px-3 py-1.5 bg-green-100 text-green-700 hover:bg-green-200 rounded-lg text-xs font-semibold transition-colors disabled:opacity-60"
                    >
                      {updating === review.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
                      Approve
                    </button>
                  )}
                  {review.is_approved && (
                    <button
                      onClick={() => handleApprove(review.id, false)}
                      disabled={updating === review.id}
                      className="flex items-center gap-1 px-3 py-1.5 bg-amber-100 text-amber-700 hover:bg-amber-200 rounded-lg text-xs font-semibold transition-colors disabled:opacity-60"
                    >
                      Unapprove
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(review.id)}
                    className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-xs font-semibold transition-colors"
                  >
                    <XCircle className="w-3 h-3" /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
