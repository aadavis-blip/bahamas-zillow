// Cluster -> coin idea: name, ticker, pitch, art, and a score that says how
// much of a hurry you should be in.

import { collectImages } from './images.mjs';

const TICKER_SUFFIXES = ['COIN', 'INU', 'AI', '69', '420', 'CTO', 'X'];
const NAME_TEMPLATES = [
  (phrase) => phrase,
  (phrase) => `${phrase} Coin`,
  (phrase) => `${phrase} Inu`,
  (phrase) => `Baby ${phrase}`,
  (phrase) => `${phrase} 2.0`,
];

const titleCase = (phrase) =>
  phrase
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

export const slugify = (input) =>
  input.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

function tickerCandidates(phrase) {
  const words = phrase.split(/\s+/).filter(Boolean);
  const clean = (value) => value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const candidates = [];

  if (words.length === 1) {
    candidates.push(clean(words[0]));
    candidates.push(clean(words[0]).slice(0, 4));
  } else {
    candidates.push(clean(words.join('')));
    candidates.push(clean(words.map((word) => word[0]).join('')));
    candidates.push(clean(words[0]));
    candidates.push(clean(words[0].slice(0, 3) + words[1].slice(0, 3)));
  }

  const viable = candidates.filter((value) => value.length >= 3 && value.length <= 10);
  const base = viable[0] || clean(phrase).slice(0, 8) || 'MEME';

  for (const suffix of TICKER_SUFFIXES) {
    const combined = (base.slice(0, 10 - suffix.length) + suffix).slice(0, 10);
    if (combined.length >= 3) viable.push(combined);
  }
  return [...new Set(viable)];
}

// Picks the first ticker that is not already live on pump.fun and was not
// emitted by an earlier cycle.
function pickTicker(phrase, taken, seen) {
  const candidates = tickerCandidates(phrase);
  const free = candidates.find(
    (value) => !taken.has(value) && !seen.has(value),
  );
  return {
    ticker: free || candidates[0] || 'MEME',
    collision: !free,
    alternates: candidates.filter((value) => value !== free).slice(0, 4),
  };
}

function pickName(phrase, index) {
  const pretty = titleCase(phrase);
  const template = NAME_TEMPLATES[index % NAME_TEMPLATES.length];
  const name = phrase.split(/\s+/).length >= 2 ? pretty : template(pretty);
  return name.slice(0, 32);
}

function scoreIdea({ cluster, images, collision }) {
  const momentum = cluster.momentum; // 0-100, relative to the hottest cluster
  const spread = Math.min(100, (cluster.sources.length - 1) * 35 + 30);
  const novelty = collision ? 25 : 100;
  const memeability = cluster.memey ? 90 : 55;
  const art = images.length ? Math.min(100, 55 + images.length * 15) : 20;

  const total =
    momentum * 0.34 +
    spread * 0.16 +
    novelty * 0.2 +
    memeability * 0.15 +
    art * 0.15;

  return {
    total: Math.round(total),
    breakdown: { momentum, spread, novelty, memeability, art },
  };
}

function pitchFor(cluster) {
  const headline = cluster.members[0];
  const others = cluster.members.slice(1, 3).map((member) => member.origin);
  const where = [...new Set([headline.origin, ...others])].join(', ');
  return {
    hook: headline.title,
    whyNow: `Trending across ${cluster.sources.join(' + ')} (${where}) in the last few hours.`,
  };
}

export async function buildIdeas(clusters, { taken, seen, limit }) {
  const takenTickers = new Set([...taken].map((value) => value.toUpperCase()));
  const seenTickers = new Set(seen.tickers.map((value) => value.toUpperCase()));
  const seenSlugs = new Set(seen.slugs);

  const ideas = [];
  for (const [index, cluster] of clusters.entries()) {
    if (ideas.length >= limit) break;

    const slug = slugify(cluster.phrase);
    if (!slug || seenSlugs.has(slug)) continue;

    const images = await collectImages(cluster);
    const { ticker, collision, alternates } = pickTicker(
      cluster.phrase,
      takenTickers,
      seenTickers,
    );
    const name = pickName(cluster.phrase, index);
    const pitch = pitchFor(cluster);
    const score = scoreIdea({ cluster, images, collision });

    seenTickers.add(ticker);

    ideas.push({
      slug,
      trend: cluster.phrase,
      name,
      ticker: `$${ticker}`,
      tickerAlternates: alternates.map((value) => `$${value}`),
      tickerTaken: collision,
      tagline: pitch.hook.slice(0, 120),
      whyNow: pitch.whyNow,
      description: `${name} (${ticker}) rides "${pitch.hook}". ${pitch.whyNow}`,
      score: score.total,
      scoreBreakdown: score.breakdown,
      momentum: cluster.momentum,
      sources: cluster.sources,
      images,
      imagePrompt: `${titleCase(cluster.phrase)} as a bold, high-contrast memecoin mascot, sticker art, thick outline, flat colors, centered on a plain background, no text`,
      evidence: cluster.members.slice(0, 4).map((member) => ({
        source: member.source,
        origin: member.origin,
        title: member.title,
        url: member.url,
        engagement: member.engagement,
      })),
      generatedBy: 'heuristic',
    });
  }

  return ideas.sort((a, b) => b.score - a.score);
}
