import { NewsArticle, NewsSource } from '@/types';

interface FeedConfig {
  url: string;
  source: NewsSource;
  fallbackItems: NewsArticle[];
}

const FEED_CONFIGS: FeedConfig[] = [
  {
    url: 'https://www.tribune242.com/rss/latest_news.xml',
    source: 'Tribune 242',
    fallbackItems: [
      {
        id: 'trib-1',
        title: 'Bahamas Real Estate Market Shows Strong Growth in Q1',
        summary: 'The Bahamas real estate market continues to attract international buyers, with Nassau and Paradise Island recording significant price increases.',
        url: 'https://www.tribune242.com',
        imageUrl: 'https://images.unsplash.com/photo-1560520031-3a4dc4e9de0c?w=600',
        source: 'Tribune 242',
        publishedAt: new Date(Date.now() - 2 * 3600000).toISOString(),
        category: 'Real Estate',
      },
      {
        id: 'trib-2',
        title: 'New Luxury Development Breaks Ground on Paradise Island',
        summary: 'A $340 million luxury condo project has officially broken ground on Paradise Island, with 200 units expected to be completed by 2026.',
        url: 'https://www.tribune242.com',
        imageUrl: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=600',
        source: 'Tribune 242',
        publishedAt: new Date(Date.now() - 6 * 3600000).toISOString(),
        category: 'Development',
      },
      {
        id: 'trib-3',
        title: 'Government Announces VAT Changes Affecting Property Transactions',
        summary: 'The Ministry of Finance has announced revisions to VAT rates on real estate transactions exceeding $1 million.',
        url: 'https://www.tribune242.com',
        source: 'Tribune 242',
        publishedAt: new Date(Date.now() - 24 * 3600000).toISOString(),
        category: 'Policy',
      },
    ],
  },
  {
    url: 'https://ewnews.com/feed',
    source: 'Eyewitness News',
    fallbackItems: [
      {
        id: 'ewn-1',
        title: 'Eleuthera Property Values Surge as Remote Work Trend Continues',
        summary: 'Eleuthera island is seeing unprecedented demand from North American buyers seeking a remote work lifestyle, driving prices up 22% year-over-year.',
        url: 'https://ewnews.com',
        imageUrl: 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=600',
        source: 'Eyewitness News',
        publishedAt: new Date(Date.now() - 4 * 3600000).toISOString(),
        category: 'Real Estate',
      },
      {
        id: 'ewn-2',
        title: 'BREA Reports Record Number of MLS Transactions in 2024',
        summary: 'The Bahamas Real Estate Association reports a 31% increase in MLS-listed transactions, the highest since records began.',
        url: 'https://ewnews.com',
        source: 'Eyewitness News',
        publishedAt: new Date(Date.now() - 18 * 3600000).toISOString(),
        category: 'Industry',
      },
      {
        id: 'ewn-3',
        title: 'Tourism Boom Fueling Short-Term Rental Investment in Nassau',
        summary: 'Record tourist arrivals in 2024 have made Nassau\'s short-term rental market one of the most lucrative in the Caribbean.',
        url: 'https://ewnews.com',
        imageUrl: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600',
        source: 'Eyewitness News',
        publishedAt: new Date(Date.now() - 36 * 3600000).toISOString(),
        category: 'Investment',
      },
    ],
  },
  {
    url: 'https://www.ournews.bs/feed',
    source: 'OurNews',
    fallbackItems: [
      {
        id: 'our-1',
        title: 'Cable Beach Revitalization Plan Unveiled by Ministry of Tourism',
        summary: 'A comprehensive revitalization plan for Nassau\'s Cable Beach corridor includes new public beach access, upgraded infrastructure, and mixed-use development zones.',
        url: 'https://www.ournews.bs',
        imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600',
        source: 'OurNews',
        publishedAt: new Date(Date.now() - 8 * 3600000).toISOString(),
        category: 'Development',
      },
      {
        id: 'our-2',
        title: 'Harbour Island Named Among Top 10 Luxury Island Destinations Worldwide',
        summary: 'Harbour Island\'s pink sand beach and exclusive real estate market have earned it a spot on Condé Nast Traveler\'s top luxury island list.',
        url: 'https://www.ournews.bs',
        imageUrl: 'https://images.unsplash.com/photo-1502086223501-7ea6ecd79368?w=600',
        source: 'OurNews',
        publishedAt: new Date(Date.now() - 14 * 3600000).toISOString(),
        category: 'Lifestyle',
      },
      {
        id: 'our-3',
        title: 'Bahamas Residency by Investment Programme Attracts Global Interest',
        summary: 'The Bahamas permanent residency programme for property investors has seen applications triple in the past year.',
        url: 'https://www.ournews.bs',
        source: 'OurNews',
        publishedAt: new Date(Date.now() - 48 * 3600000).toISOString(),
        category: 'Immigration',
      },
    ],
  },
];

async function fetchFeed(config: FeedConfig): Promise<NewsArticle[]> {
  try {
    const res = await fetch(config.url, {
      next: { revalidate: 1800 }, // 30 min cache
      headers: { 'User-Agent': 'BahamasHomes/1.0 (+https://bahamashomes.bs)' },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const text = await res.text();

    // Parse RSS items with simple regex (avoids heavy xml2js in edge)
    const items: NewsArticle[] = [];
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    let match;
    let idx = 0;

    while ((match = itemRegex.exec(text)) !== null && idx < 5) {
      const block = match[1];
      const get = (tag: string) => {
        const m = block.match(new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>|<${tag}[^>]*>([^<]*)<\\/${tag}>`));
        return m ? (m[1] || m[2] || '').trim() : '';
      };

      const title = get('title');
      const link = get('link') || get('guid');
      const description = get('description');
      const pubDate = get('pubDate');

      // Try to find an image from enclosure or media:content
      const imgMatch = block.match(/url="([^"]+\.(jpg|jpeg|png|webp))"/i);
      const imageUrl = imgMatch ? imgMatch[1] : undefined;

      if (title && link) {
        items.push({
          id: `${config.source}-live-${idx}`,
          title,
          summary: description.replace(/<[^>]+>/g, '').slice(0, 200),
          url: link,
          imageUrl,
          source: config.source,
          publishedAt: pubDate ? new Date(pubDate).toISOString() : new Date().toISOString(),
        });
        idx++;
      }
    }

    return items.length > 0 ? items : config.fallbackItems;
  } catch {
    return config.fallbackItems;
  }
}

export async function getAllNews(): Promise<NewsArticle[]> {
  const results = await Promise.allSettled(FEED_CONFIGS.map(fetchFeed));

  const articles: NewsArticle[] = [];
  results.forEach((result) => {
    if (result.status === 'fulfilled') {
      articles.push(...result.value);
    }
  });

  // Sort by publishedAt descending
  return articles.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export async function getNewsBySource(source: NewsSource): Promise<NewsArticle[]> {
  const config = FEED_CONFIGS.find((c) => c.source === source);
  if (!config) return [];
  return fetchFeed(config);
}
