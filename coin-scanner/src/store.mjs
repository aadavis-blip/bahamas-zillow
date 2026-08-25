// Persistence: append every idea to a JSONL log, keep the latest cycle in a
// single JSON file, and remember emitted tickers so the next cycle does not
// re-serve the same idea five minutes later.

import fs from 'node:fs';
import path from 'node:path';
import { CONFIG } from './config.mjs';

const SEEN_LIMIT = 500;

function ensureDir() {
  fs.mkdirSync(CONFIG.dataDir, { recursive: true });
}

const file = (name) => path.join(CONFIG.dataDir, name);

export function loadSeen() {
  ensureDir();
  const seenFile = file('seen.json');
  if (!fs.existsSync(seenFile)) return { tickers: [], slugs: [] };
  try {
    const parsed = JSON.parse(fs.readFileSync(seenFile, 'utf8'));
    return {
      tickers: Array.isArray(parsed.tickers) ? parsed.tickers : [],
      slugs: Array.isArray(parsed.slugs) ? parsed.slugs : [],
    };
  } catch {
    return { tickers: [], slugs: [] };
  }
}

export function saveSeen(seen) {
  ensureDir();
  fs.writeFileSync(
    file('seen.json'),
    JSON.stringify(
      {
        tickers: seen.tickers.slice(-SEEN_LIMIT),
        slugs: seen.slugs.slice(-SEEN_LIMIT),
      },
      null,
      2,
    ),
  );
}

export function saveCycle(cycle) {
  ensureDir();
  fs.writeFileSync(file('latest.json'), JSON.stringify(cycle, null, 2));
  const lines = cycle.ideas.map((idea) =>
    JSON.stringify({ scannedAt: cycle.scannedAt, ...idea }),
  );
  if (lines.length) fs.appendFileSync(file('ideas.jsonl'), `${lines.join('\n')}\n`);
  return { latest: file('latest.json'), log: file('ideas.jsonl') };
}
