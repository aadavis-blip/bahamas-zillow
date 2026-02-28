import { Metadata } from 'next';
import { Newspaper, RefreshCw } from 'lucide-react';
import NewsCard from '@/components/NewsCard';
import { getAllNews } from '@/lib/rss';
import { NewsSource } from '@/types';

export const metadata: Metadata = {
  title: 'Bahamas Real Estate News',
  description: 'Latest real estate and property news from Tribune 242, Eyewitness News, and OurNews.',
};

export const revalidate = 1800;

const sources: NewsSource[] = ['Tribune 242', 'Eyewitness News', 'OurNews'];

const sourceInfo: Record<NewsSource, { desc: string; color: string; url: string }> = {
  'Tribune 242': {
    desc: 'The Bahamas\' leading daily newspaper',
    color: 'border-red-400 bg-red-50',
    url: 'https://www.tribune242.com',
  },
  'Eyewitness News': {
    desc: 'Breaking news from Nassau and beyond',
    color: 'border-blue-400 bg-blue-50',
    url: 'https://ewnews.com',
  },
  'OurNews': {
    desc: 'Community news for The Bahamas',
    color: 'border-green-400 bg-green-50',
    url: 'https://www.ournews.bs',
  },
};

export default async function NewsPage() {
  const articles = await getAllNews();
  const articlesBySource: Record<string, typeof articles> = {};

  sources.forEach((source) => {
    articlesBySource[source] = articles.filter((a) => a.source === source);
  });

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-ocean-500 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 mb-3">
            <Newspaper className="w-8 h-8 text-turquoise-300" />
            <h1 className="font-display text-4xl font-bold">Bahamas Real Estate News</h1>
          </div>
          <p className="text-ocean-100 text-lg">
            Live news from The Bahamas' most trusted sources — updated every 30 minutes
          </p>
          <div className="flex items-center gap-2 mt-3 text-ocean-200 text-sm">
            <RefreshCw className="w-4 h-4" />
            <span>Auto-refreshed from Tribune 242 · Eyewitness News · OurNews</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* All Sources — Latest First */}
        <div className="mb-10">
          <h2 className="font-display text-2xl font-bold text-gray-900 mb-6">Latest Stories</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article) => (
              <NewsCard key={article.id} article={article} />
            ))}
          </div>
        </div>

        {/* By Source */}
        <div className="border-t border-gray-200 pt-10">
          <h2 className="font-display text-2xl font-bold text-gray-900 mb-8">By Publication</h2>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {sources.map((source) => {
              const info = sourceInfo[source];
              const sourceArticles = articlesBySource[source] || [];
              return (
                <div key={source} className={`rounded-2xl border-2 ${info.color} overflow-hidden`}>
                  <div className="p-5 border-b border-current/10">
                    <h3 className="font-display text-lg font-bold text-gray-900">{source}</h3>
                    <p className="text-sm text-gray-500">{info.desc}</p>
                    <a
                      href={info.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-ocean-500 hover:underline mt-1 inline-block"
                    >
                      Visit website →
                    </a>
                  </div>
                  <div className="divide-y divide-gray-100 bg-white">
                    {sourceArticles.map((article) => (
                      <a
                        key={article.id}
                        href={article.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block p-4 hover:bg-gray-50 transition-colors"
                      >
                        <p className="text-sm font-medium text-gray-800 line-clamp-2 hover:text-ocean-500 transition-colors">
                          {article.title}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(article.publishedAt).toLocaleDateString('en-US', {
                            month: 'short', day: 'numeric', year: 'numeric'
                          })}
                        </p>
                      </a>
                    ))}
                    {sourceArticles.length === 0 && (
                      <p className="p-4 text-sm text-gray-400">No articles available</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-10 bg-white rounded-2xl p-6 border border-gray-100 text-center">
          <p className="text-sm text-gray-500">
            News content is pulled live from third-party RSS feeds and belongs to the respective publishers.
            BahamasHomes is not responsible for the content of external articles.
            <br />
            <span className="text-xs text-gray-400 mt-1 block">
              For real estate-related inquiries, contact our team directly.
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}
