import { NextResponse } from 'next/server';
import { getAllNews } from '@/lib/rss';

export const revalidate = 1800; // 30 minutes

export async function GET() {
  try {
    const articles = await getAllNews();
    return NextResponse.json({ articles, total: articles.length });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch news' }, { status: 500 });
  }
}
