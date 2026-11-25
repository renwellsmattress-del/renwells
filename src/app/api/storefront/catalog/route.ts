import { NextResponse } from 'next/server';
import { db } from '@/lib/db/store';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const categorySlug = searchParams.get('category') || undefined;
    const search = searchParams.get('q') || undefined;
    const sizeFilter = searchParams.get('size') || undefined;

    const [categories, products, settings, banners, reviews] = await Promise.all([
      db.getCategories(true),
      db.getProducts({ onlyActive: true, categorySlug, search, sizeFilter }),
      db.getSettings(),
      db.getBanners(true),
      db.getReviews(true),
    ]);

    return NextResponse.json({ categories, products, settings, banners, reviews });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed loading catalog' },
      { status: 500 }
    );
  }
}
