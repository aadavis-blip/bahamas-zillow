// Configuration for the coin-idea scanner.
// Everything is env-overridable so the program can run with zero setup
// (news only) or with full X + pump.fun + Claude enrichment.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(here, '..', '..');

// Minimal .env loader — avoids a dotenv dependency. Existing process.env wins.
function loadEnvFile(file) {
  if (!fs.existsSync(file)) return;
  for (const rawLine of fs.readFileSync(file, 'utf8').split('\n')) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadEnvFile(path.join(ROOT, '.env'));
loadEnvFile(path.join(ROOT, '.env.local'));

const bool = (value, fallback) => {
  if (value === undefined || value === '') return fallback;
  return /^(1|true|yes|on)$/i.test(value);
};

const num = (value, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const list = (value, fallback) =>
  value === undefined || value.trim() === ''
    ? fallback
    : value.split(/[,\n]/).map((entry) => entry.trim()).filter(Boolean);

// "5m" | "90s" | "300" -> milliseconds
export function parseInterval(input, fallbackMs) {
  if (!input) return fallbackMs;
  const match = String(input).trim().match(/^(\d+(?:\.\d+)?)\s*(ms|s|m|h)?$/i);
  if (!match) return fallbackMs;
  const value = Number(match[1]);
  const unit = (match[2] || 's').toLowerCase();
  const factor = { ms: 1, s: 1000, m: 60_000, h: 3_600_000 }[unit];
  return Math.round(value * factor);
}

const DEFAULT_NEWS_FEEDS = [
  // Broad "what is the world talking about right now"
  'https://news.google.com/rss?hl=en-US&gl=US&ceid=US:en',
  'https://feeds.bbci.co.uk/news/world/rss.xml',
  'https://hnrss.org/frontpage',
  // Crypto-native chatter
  'https://cointelegraph.com/rss',
  'https://www.coindesk.com/arc/outboundfeeds/rss/',
  'https://decrypt.co/feed',
  // Memes / internet culture — where tickers actually come from
  'https://www.reddit.com/r/all/hot/.rss?limit=50',
  'https://www.reddit.com/r/CryptoCurrency/hot/.rss?limit=50',
  'https://knowyourmeme.com/newsfeed.rss',
];

const DEFAULT_X_QUERIES = [
  '(memecoin OR "pump.fun" OR "new coin") -is:retweet -is:reply lang:en',
  '(trending OR viral OR "this is everywhere") -is:retweet -is:reply lang:en has:images',
];

export const CONFIG = {
  intervalMs: parseInterval(process.env.SCAN_INTERVAL, 5 * 60 * 1000),
  ideasPerCycle: num(process.env.IDEAS_PER_CYCLE, 5),
  dataDir: process.env.SCAN_DATA_DIR || path.join(ROOT, 'coin-scanner', 'data'),
  requestTimeoutMs: num(process.env.SCAN_TIMEOUT_MS, 15_000),
  userAgent:
    process.env.SCAN_USER_AGENT ||
    'coin-scanner/1.0 (+https://github.com/aadavis-blip/bahamas-zillow)',

  news: {
    enabled: bool(process.env.SCAN_NEWS, true),
    feeds: list(process.env.NEWS_RSS_FEEDS, DEFAULT_NEWS_FEEDS),
    maxItemsPerFeed: num(process.env.NEWS_MAX_ITEMS, 25),
    maxAgeHours: num(process.env.NEWS_MAX_AGE_HOURS, 24),
  },

  x: {
    // X API v2 recent search. Needs an app-only bearer token
    // (developer.x.com -> project -> keys). Without it this source is skipped.
    enabled: bool(process.env.SCAN_X, true),
    bearerToken: process.env.X_BEARER_TOKEN || '',
    apiBase: process.env.X_API_BASE || 'https://api.x.com/2',
    queries: list(process.env.X_QUERIES, DEFAULT_X_QUERIES),
    maxResults: num(process.env.X_MAX_RESULTS, 50),
    // Optional RSS mirrors (nitter-style bridges) used when no bearer token
    // is configured. Empty by default — public instances are unreliable.
    rssMirrors: list(process.env.X_RSS_MIRRORS, []),
  },

  pumpfun: {
    enabled: bool(process.env.SCAN_PUMPFUN, true),
    apiBase: process.env.PUMPFUN_API_BASE || 'https://frontend-api-v3.pump.fun',
    limit: num(process.env.PUMPFUN_LIMIT, 50),
    ipfsGateway: process.env.IPFS_GATEWAY || 'https://ipfs.io/ipfs/',
  },

  llm: {
    // Optional: rewrites the heuristic shortlist into sharper concepts.
    enabled: bool(process.env.SCAN_LLM, true),
    model: process.env.ANTHROPIC_MODEL || 'claude-opus-5',
    effort: process.env.ANTHROPIC_EFFORT || 'medium',
    maxTokens: num(process.env.ANTHROPIC_MAX_TOKENS, 8000),
  },

  webhook: {
    url: process.env.SCAN_WEBHOOK_URL || '',
    // 'discord' | 'slack' | 'raw'
    kind: process.env.SCAN_WEBHOOK_KIND || 'discord',
  },
};
