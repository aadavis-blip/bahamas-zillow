// X (Twitter) via the v2 recent-search endpoint.
//
// Needs an app-only bearer token in X_BEARER_TOKEN. Recent search is available
// on the paid tiers; without a token (or on a 401/403/429) this source reports
// itself as skipped and the cycle carries on with news + pump.fun.

import { CONFIG } from '../config.mjs';
import { fetchJson, HttpError } from '../http.mjs';

const TWEET_FIELDS = 'public_metrics,created_at,entities,attachments,lang';
const EXPANSIONS = 'attachments.media_keys,author_id';
const MEDIA_FIELDS = 'url,preview_image_url,type';
const USER_FIELDS = 'username,public_metrics';

function buildUrl(query) {
  const url = new URL(`${CONFIG.x.apiBase}/tweets/search/recent`);
  url.searchParams.set('query', query);
  url.searchParams.set(
    'max_results',
    String(Math.min(100, Math.max(10, CONFIG.x.maxResults))),
  );
  url.searchParams.set('tweet.fields', TWEET_FIELDS);
  url.searchParams.set('expansions', EXPANSIONS);
  url.searchParams.set('media.fields', MEDIA_FIELDS);
  url.searchParams.set('user.fields', USER_FIELDS);
  url.searchParams.set('sort_order', 'relevancy');
  return url.toString();
}

function normalize(payload, query) {
  const mediaByKey = new Map(
    (payload.includes?.media || []).map((media) => [media.media_key, media]),
  );
  const usersById = new Map(
    (payload.includes?.users || []).map((user) => [user.id, user]),
  );

  return (payload.data || []).map((tweet) => {
    const metrics = tweet.public_metrics || {};
    const mediaKeys = tweet.attachments?.media_keys || [];
    const imageUrl =
      mediaKeys
        .map((key) => mediaByKey.get(key))
        .map((media) => media?.url || media?.preview_image_url)
        .find(Boolean) || '';
    const author = usersById.get(tweet.author_id);
    const text = (tweet.text || '').replace(/https?:\/\/\S+/g, '').trim();

    return {
      source: 'x',
      origin: author ? `@${author.username}` : 'x',
      title: text.split('\n')[0].slice(0, 160),
      text: text.slice(0, 500),
      url: author
        ? `https://x.com/${author.username}/status/${tweet.id}`
        : `https://x.com/i/status/${tweet.id}`,
      imageUrl,
      createdAt: tweet.created_at ? Date.parse(tweet.created_at) : Date.now(),
      engagement:
        (metrics.like_count || 0) +
        3 * (metrics.retweet_count || 0) +
        2 * (metrics.quote_count || 0) +
        (metrics.reply_count || 0),
      meta: { query, metrics },
    };
  });
}

export async function fetchXSignals() {
  if (!CONFIG.x.bearerToken) {
    return {
      signals: [],
      skipped: 'no X_BEARER_TOKEN set',
      failures: [],
    };
  }

  const signals = [];
  const failures = [];

  for (const query of CONFIG.x.queries) {
    try {
      const payload = await fetchJson(buildUrl(query), {
        retries: 1,
        headers: { authorization: `Bearer ${CONFIG.x.bearerToken}` },
      });
      signals.push(...normalize(payload, query));
    } catch (error) {
      const detail =
        error instanceof HttpError
          ? `HTTP ${error.status}${error.status === 429 ? ' (rate limited)' : ''}`
          : error?.message || String(error);
      failures.push({ query, error: detail });
    }
  }

  return { signals, failures };
}
