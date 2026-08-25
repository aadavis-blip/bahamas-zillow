// pump.fun — two jobs:
//   1. signal:  what themes are actually being launched/traded right now
//   2. novelty: the set of tickers already taken, so we do not "discover" an
//               idea that shipped an hour ago
//
// The public frontend API is unofficial and sits behind Cloudflare, so every
// failure here is soft: the cycle still produces ideas without it.

import { CONFIG } from '../config.mjs';
import { fetchJson } from '../http.mjs';

function resolveImage(uri) {
  if (!uri) return '';
  if (uri.startsWith('ipfs://')) {
    return CONFIG.pumpfun.ipfsGateway + uri.slice('ipfs://'.length);
  }
  return /^https?:\/\//i.test(uri) ? uri : '';
}

function normalize(coin, feed) {
  const createdAt = Number(coin.created_timestamp) || Date.now();
  const marketCap = Number(coin.usd_market_cap ?? coin.market_cap ?? 0);
  const name = String(coin.name || '').trim();
  const symbol = String(coin.symbol || '').trim();

  return {
    source: 'pumpfun',
    origin: `pump.fun/${feed}`,
    title: [name, symbol && `($${symbol})`].filter(Boolean).join(' '),
    text: String(coin.description || '').replace(/\s+/g, ' ').slice(0, 500),
    url: coin.mint ? `https://pump.fun/coin/${coin.mint}` : 'https://pump.fun',
    imageUrl: resolveImage(coin.image_uri || coin.metadata_uri_image || ''),
    createdAt,
    // Market cap is the crowd voting with money — a much better engagement
    // proxy than anything a feed gives us, but it needs damping.
    engagement: Math.round(Math.min(500, Math.sqrt(Math.max(0, marketCap)))),
    meta: { symbol, name, marketCap, mint: coin.mint || '', feed },
  };
}

async function fetchFeed(feed, params) {
  const url = new URL('/coins', CONFIG.pumpfun.apiBase);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, String(value));
  }
  const payload = await fetchJson(url.toString(), { retries: 1 });
  const coins = Array.isArray(payload) ? payload : payload?.coins || [];
  return coins.map((coin) => normalize(coin, feed));
}

export async function fetchPumpfunSignals() {
  const limit = CONFIG.pumpfun.limit;
  const feeds = [
    ['new', { offset: 0, limit, sort: 'created_timestamp', order: 'DESC', includeNsfw: false }],
    ['hot', { offset: 0, limit, sort: 'last_trade_timestamp', order: 'DESC', includeNsfw: false }],
  ];

  const results = await Promise.allSettled(
    feeds.map(([feed, params]) => fetchFeed(feed, params)),
  );

  const signals = [];
  const failures = [];
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      signals.push(...result.value);
    } else {
      failures.push({
        feed: feeds[index][0],
        error: result.reason?.message || String(result.reason),
      });
    }
  });

  // Deduplicate across the two feeds by mint.
  const byMint = new Map();
  for (const signal of signals) {
    const key = signal.meta.mint || signal.title;
    if (!byMint.has(key)) byMint.set(key, signal);
  }
  const unique = [...byMint.values()];

  const takenTickers = new Set(
    unique.map((signal) => signal.meta.symbol.toUpperCase()).filter(Boolean),
  );

  return { signals: unique, takenTickers, failures };
}
