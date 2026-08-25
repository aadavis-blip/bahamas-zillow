// Photo hunting. Signals often already carry an image (X media, RSS
// media:content, pump.fun token art). When the strongest members of a cluster
// have none, we go get the article's og:image.

import { fetchText } from './http.mjs';

const BAD_IMAGE = /(sprite|logo-?default|placeholder|1x1|pixel|blank|avatar_default)/i;

function metaContent(html, patterns) {
  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match) return match[1];
  }
  return '';
}

export async function fetchOgImage(pageUrl) {
  try {
    const html = await fetchText(pageUrl, { retries: 0, timeoutMs: 8000 });
    const head = html.slice(0, 200_000);
    const found = metaContent(head, [
      /<meta[^>]+property=["']og:image(?::secure_url)?["'][^>]+content=["']([^"']+)["']/i,
      /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i,
      /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i,
    ]);
    if (!found) return '';
    const absolute = new URL(found, pageUrl).toString();
    return BAD_IMAGE.test(absolute) ? '' : absolute;
  } catch {
    return '';
  }
}

async function mapWithConcurrency(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await worker(items[index], index);
    }
  });
  await Promise.all(runners);
  return results;
}

// Collects up to `max` distinct image URLs for a cluster, fetching og:image
// for the top members that arrived without one.
export async function collectImages(cluster, { max = 4, lookups = 3 } = {}) {
  const images = [];
  const seen = new Set();

  const push = (url, credit) => {
    if (!url || seen.has(url) || BAD_IMAGE.test(url)) return;
    seen.add(url);
    images.push({ url, credit: credit.origin, sourceUrl: credit.url, from: credit.source });
  };

  for (const member of cluster.members) {
    if (images.length >= max) break;
    push(member.imageUrl, member);
  }

  if (images.length < max) {
    const needsLookup = cluster.members
      .filter((member) => !member.imageUrl && /^https?:\/\//.test(member.url || ''))
      .slice(0, lookups);

    const found = await mapWithConcurrency(needsLookup, 3, (member) =>
      fetchOgImage(member.url),
    );
    found.forEach((url, index) => {
      if (images.length < max) push(url, needsLookup[index]);
    });
  }

  return images;
}
