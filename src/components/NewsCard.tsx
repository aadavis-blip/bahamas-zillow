import Link from 'next/link';
import { ExternalLink, Clock } from 'lucide-react';
import { NewsArticle } from '@/types';
import { formatDistanceToNow } from 'date-fns';

const sourceColors: Record<string, { bg: string; text: string; dot: string }> = {
  'Tribune 242': { bg: 'bg-red-50', text: 'text-red-700', dot: 'bg-red-500' },
  'Eyewitness News': { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500' },
  'OurNews': { bg: 'bg-green-50', text: 'text-green-700', dot: 'bg-green-500' },
};

interface NewsCardProps {
  article: NewsArticle;
  compact?: boolean;
}

export default function NewsCard({ article, compact = false }: NewsCardProps) {
  const colors = sourceColors[article.source] || { bg: 'bg-gray-50', text: 'text-gray-700', dot: 'bg-gray-500' };

  let timeAgo = '';
  try {
    timeAgo = formatDistanceToNow(new Date(article.publishedAt), { addSuffix: true });
  } catch {
    timeAgo = article.publishedAt;
  }

  return (
    <a
      href={article.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block card hover:border-ocean-200 border border-transparent transition-all"
    >
      {/* Image */}
      {!compact && article.imageUrl && (
        <div className="h-44 overflow-hidden bg-gray-100">
          <img
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}

      <div className={compact ? 'p-3' : 'p-4'}>
        {/* Source Badge */}
        <div className="flex items-center justify-between mb-2">
          <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${colors.bg} ${colors.text}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${colors.dot}`} />
            {article.source}
          </span>
          <ExternalLink className="w-3.5 h-3.5 text-gray-300 group-hover:text-ocean-400 transition-colors flex-shrink-0" />
        </div>

        {/* Title */}
        <h3 className={`font-semibold text-gray-800 group-hover:text-ocean-500 transition-colors line-clamp-2 leading-snug mb-2 ${compact ? 'text-sm' : ''}`}>
          {article.title}
        </h3>

        {/* Summary */}
        {!compact && article.summary && (
          <p className="text-sm text-gray-500 line-clamp-2 mb-3">{article.summary}</p>
        )}

        {/* Time */}
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <Clock className="w-3 h-3" />
          <span>{timeAgo}</span>
        </div>
      </div>
    </a>
  );
}
