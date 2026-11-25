import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { db } from '@/lib/db/store';
import { ArticleJsonLd, BreadcrumbJsonLd } from '@/components/seo/StructuredData';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await db.getBlogBySlug(slug);
  if (!post) return { title: 'Article Not Found' };
  return {
    title: post.seo_title || post.title,
    description: post.seo_description || post.excerpt,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      title: post.seo_title || post.title,
      description: post.seo_description || post.excerpt,
      images: post.cover_image ? [{ url: post.cover_image }] : undefined,
    },
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, settings] = await Promise.all([
    db.getBlogBySlug(slug),
    db.getSettings(),
  ]);
  if (!post || !post.is_published) notFound();
  const baseUrl = settings.seo.canonicalBaseUrl || 'https://renwellsmattress.com';

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
      <ArticleJsonLd post={post} baseUrl={baseUrl} />
      <BreadcrumbJsonLd
        baseUrl={baseUrl}
        items={[
          { name: 'Home', path: '/' },
          { name: 'Blog', path: '/blog' },
          { name: post.title, path: `/blog/${post.slug}` },
        ]}
      />
      <Link href="/blog" className="text-xs font-bold text-[#0097B2] hover:underline">
        ← Back to Sleep Blog
      </Link>
      <div className="space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-[#C81E6E]">
          {post.category_tag}
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">{post.title}</h1>
        <p className="text-xs text-slate-500">
          By {post.author_name} •{' '}
          {post.published_at
            ? new Date(post.published_at).toLocaleDateString('en-IN')
            : ''}
        </p>
      </div>
      <img
        src={post.cover_image || '/images/mattress-layers.jpg'}
        alt={post.title}
        className="w-full rounded-2xl border border-slate-200 aspect-[16/9] object-cover"
      />
      <div className="prose prose-slate max-w-none whitespace-pre-line text-slate-700 leading-relaxed">
        {post.content}
      </div>
    </article>
  );
}
