import type { Metadata } from 'next';
import Link from 'next/link';
import { db } from '@/lib/db/store';
import { ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Sleep Science Blog & Buying Guides',
  description:
    'Expert guides on choosing pocket spring, PU foam, and custom-sized mattresses for better sleep.',
  alternates: { canonical: '/blog' },
};

export default async function BlogIndexPage() {
  const posts = await db.getBlogs(true);

  return (
    <div className="bg-white pb-20">
      <div className="bg-[#F8FAFC] border-b border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <span className="text-xs font-bold uppercase tracking-widest text-[#0097B2]">
            Sleep Education
          </span>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold text-slate-900">
            Renwells Sleep Guide & Blog
          </h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((post) => (
          <Link
            key={post.id}
            href={`/blog/${post.slug}`}
            className="card-elevated rounded-2xl overflow-hidden flex flex-col group"
          >
            <img
              src={post.cover_image || '/images/mattress-layers.jpg'}
              alt={post.title}
              className="aspect-[16/10] w-full object-cover"
            />
            <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
              <div>
                <span className="text-xs font-bold text-[#0097B2] uppercase">
                  {post.category_tag}
                </span>
                <h2 className="mt-1.5 text-lg font-extrabold text-slate-900 group-hover:text-[#0097B2] transition">
                  {post.title}
                </h2>
                <p className="mt-2 text-sm text-slate-600 line-clamp-3">{post.excerpt}</p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#0097B2]">
                Read Guide <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
