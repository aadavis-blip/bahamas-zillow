// News / meme feeds. Deliberately hand-rolled RSS+Atom parsing so the scanner
// runs with zero npm install — feeds are simple enough for it.

import { CONFIG } from '../config.mjs';
import { fetchText } from '../http.mjs';

const decodeEntities = (input = '') =>
  input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;|&#x27;/gi, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&amp;/g, '&');

const stripTags = (input = '') => decodeEntities(input.replace(/<[^>]*>/g, ' '))
  .replace(/\s+/g, ' ')
  .trim();

function tagValue(block, tag) {
  const match = block.match(new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, 'i'));
  return match ? decodeEntities(match[1]).trim() : '';
}

function attrValue(block, tag, attr) {
  const match = block.match(new RegExp(`<${tag}\\b[^>]*\\b${attr}=["']([^"']+)["']`, 'i'));
  return match ? decodeEntities(match[1]) : '';
}

function extractLink(block) {
  const plain = tagValue(block, 'link');
  if (plain && !plain.startsWith('<')) return plain;
  // Atom: <link rel="alternate" href="...">
  const alternate = block.match(/<link\b[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["']/i);
  if (alternate) return decodeEntities(alternate[1]);
  const href = attrValue(block, 'link', 'href');
  if (href) return href;
  return tagValue(block, 'guid');
}

function extractImage(block) {
  const candidates = [
    attrValue(block, 'media:content', 'url'),
    attrValue(block, 'media:thumbnail', 'url'),
    attrValue(block, 'enclosure', 'url'),
    attrValue(block, 'itunes:image', 'href'),
  ];
  const inline = block.match(/<img\b[^>]*src=["']([^"']+)["']/i);
  if (inline) candidates.push(decodeEntities(inline[1]));
  return candidates.find((url) => url && /^https?:\/\//i.test(url)) || '';
}

function parseFeed(xml, feedUrl) {
  const blocks = [
    ...xml.matchAll(/<item\b[\s\S]*?<\/item>/gi),
    ...xml.matchAll(/<entry\b[\s\S]*?<\/entry>/gi),
  ].map((match) => match[0]);

  const feedTitle = stripTags(
    (xml.match(/<title(?:\s[^>]*)?>([\s\S]*?)<\/title>/i) || [, feedUrl])[1],
  );

  return blocks.slice(0, CONFIG.news.maxItemsPerFeed).map((block, rank) => {
    const published =
      tagValue(block, 'pubDate') ||
      tagValue(block, 'published') ||
      tagValue(block, 'updated') ||
      tagValue(block, 'dc:date');
    const timestamp = published ? Date.parse(published) : NaN;
    const summaryRaw =
      tagValue(block, 'content:encoded') ||
      tagValue(block, 'description') ||
      tagValue(block, 'summary') ||
      tagValue(block, 'content');

    return {
      source: 'news',
      origin: feedTitle || feedUrl,
      title: stripTags(tagValue(block, 'title')),
      text: stripTags(summaryRaw).slice(0, 500),
      url: extractLink(block),
      imageUrl: extractImage(block),
      createdAt: Number.isFinite(timestamp) ? timestamp : Date.now(),
      // Feeds carry no engagement numbers; position in the feed is the proxy.
      engagement: Math.max(0, 40 - rank),
    };
  });
}

export async function fetchNewsSignals() {
  const maxAgeMs = CONFIG.news.maxAgeHours * 3600 * 1000;
  const cutoff = Date.now() - maxAgeMs;

  const results = await Promise.allSettled(
    CONFIG.news.feeds.map(async (feedUrl) => {
      const xml = await fetchText(feedUrl, { retries: 1 });
      return parseFeed(xml, feedUrl);
    }),
  );

  const signals = [];
  const failures = [];
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      signals.push(...result.value);
    } else {
      failures.push({
        feed: CONFIG.news.feeds[index],
        error: result.reason?.message || String(result.reason),
      });
    }
  });

  const fresh = signals.filter(
    (signal) => signal.title && signal.createdAt >= cutoff,
  );

  return { signals: fresh, failures };
}
