// Turn a pile of raw signals into ranked, deduplicated trend clusters.
//
// The scoring intuition: a phrase is interesting when it is (a) recent,
// (b) attached to engagement, and (c) showing up in more than one place.
// Cross-source agreement is the strongest of the three — a headline that is
// also being posted about on X is a live narrative, not just a slow news day.

const STOPWORDS = new Set(`
a about after against all also an and any are as at be because been before being
between both but by can could did do does doing down during each few for from
further had has have having he her here hers him his how i if in into is it its
just me more most my new news no nor not now of off on once only or other our
out over own said same she should so some such than that the their them then
there these they this those through to too under until up very via was way we
were what when where which while who whom why will with would you your says say
report reports update updates latest breaking video watch photos live amid
first best top get make made like time day week year years people world us usa
according reuters ap bbc cnn nyt million billion percent according com www http
https rt amp gt lt nbsp today yesterday tomorrow one two three four five
`.trim().split(/\s+/));

const MEME_MARKERS = /\b(cat|dog|frog|pepe|wojak|chad|based|rizz|goblin|gigachad|shrimp|monkey|duck|hamster|bird|penguin|moon|rug|degen|ai|robot|alien|ufo|hat|banana|cheese|pizza|mustache|grandma|baby|tiny|giant|escaped|missing|weird|bizarre|hero|saves|rescued)\b/i;

const SOURCE_WEIGHT = { x: 1.35, pumpfun: 1.15, news: 1.0 };

function tokenize(text = '') {
  return text
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[^a-z0-9$#'\s-]/g, ' ')
    .split(/\s+/)
    .map((token) => token.replace(/^['-]+|['-]+$/g, ''))
    .filter(Boolean);
}

const isUseful = (token) => {
  if (token.startsWith('$') || token.startsWith('#')) return token.length >= 3;
  if (token.length < 3 || token.length > 20) return false;
  if (/^\d+$/.test(token)) return false;
  return !STOPWORDS.has(token);
};

// Half-life decay: a two-hour-old post is worth half a brand new one.
function recencyWeight(createdAt, now, halfLifeMs = 2 * 3600 * 1000) {
  const ageMs = Math.max(0, now - createdAt);
  return 2 ** (-ageMs / halfLifeMs);
}

export function signalWeight(signal, now = Date.now()) {
  const engagement = Math.log10(1 + Math.max(0, signal.engagement || 0));
  const source = SOURCE_WEIGHT[signal.source] ?? 1;
  return (1 + engagement) * source * recencyWeight(signal.createdAt || now, now);
}

function phrasesFrom(signal) {
  const titleTokens = tokenize(signal.title);
  const bodyTokens = tokenize(signal.text).slice(0, 40);
  const phrases = new Map(); // phrase -> local weight multiplier

  const add = (phrase, multiplier) => {
    if (!phrase) return;
    phrases.set(phrase, Math.max(phrases.get(phrase) || 0, multiplier));
  };

  const scan = (tokens, multiplier) => {
    const useful = tokens.filter(isUseful);
    useful.forEach((token) => add(token, multiplier));
    for (let i = 0; i < tokens.length - 1; i += 1) {
      const [left, right] = [tokens[i], tokens[i + 1]];
      // Bigrams read as names ("golden retriever", "moo deng") and are the
      // best ticker material, so they outrank single words.
      if (isUseful(left) && isUseful(right)) add(`${left} ${right}`, multiplier * 1.6);
    }
  };

  scan(titleTokens, 1);
  scan(bodyTokens, 0.4);

  // Cashtags and hashtags are explicit intent — someone already named it.
  for (const token of [...titleTokens, ...bodyTokens]) {
    if (token.startsWith('$') || token.startsWith('#')) add(token.slice(1), 2.2);
  }

  return phrases;
}

export function buildClusters(signals, { limit = 12, now = Date.now() } = {}) {
  const table = new Map();

  for (const signal of signals) {
    const base = signalWeight(signal, now);
    for (const [phrase, multiplier] of phrasesFrom(signal)) {
      let entry = table.get(phrase);
      if (!entry) {
        entry = { phrase, score: 0, signals: new Set(), sources: new Set() };
        table.set(phrase, entry);
      }
      entry.score += base * multiplier;
      entry.signals.add(signal);
      entry.sources.add(signal.source);
    }
  }

  const scored = [...table.values()]
    .filter((entry) => entry.signals.size >= 2 || entry.sources.has('x'))
    .map((entry) => ({
      ...entry,
      // Multi-source phrases get a real boost; single-source ones do not.
      score: entry.score * (1 + 0.6 * (entry.sources.size - 1)),
    }))
    .sort((a, b) => b.score - a.score);

  // Greedy de-duplication: drop phrases that are substrings of a stronger one
  // or that describe substantially the same set of signals.
  const clusters = [];
  for (const entry of scored) {
    if (clusters.length >= limit) break;

    const duplicate = clusters.some((chosen) => {
      if (
        chosen.phrase.includes(entry.phrase) ||
        entry.phrase.includes(chosen.phrase)
      ) {
        return true;
      }
      const shared = [...entry.signals].filter((signal) =>
        chosen.signals.has(signal),
      ).length;
      return shared / Math.min(entry.signals.size, chosen.signals.size) > 0.6;
    });
    if (duplicate) continue;

    const members = [...entry.signals].sort(
      (a, b) => signalWeight(b, now) - signalWeight(a, now),
    );

    clusters.push({
      phrase: entry.phrase,
      score: entry.score,
      sources: [...entry.sources],
      signals: entry.signals,
      members,
      memey: MEME_MARKERS.test(entry.phrase) || members.some((m) => MEME_MARKERS.test(m.title)),
    });
  }

  const top = clusters[0]?.score || 1;
  return clusters.map((cluster) => ({
    ...cluster,
    momentum: Math.round((cluster.score / top) * 100),
  }));
}
