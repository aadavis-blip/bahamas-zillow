// One scan cycle: pull every enabled source, cluster, name, score, persist.

import { CONFIG } from './config.mjs';
import { fetchNewsSignals } from './sources/news.mjs';
import { fetchXSignals } from './sources/x.mjs';
import { fetchPumpfunSignals } from './sources/pumpfun.mjs';
import { buildClusters } from './trends.mjs';
import { buildIdeas } from './ideas.mjs';
import { enrichIdeas } from './llm.mjs';
import { loadSeen, saveSeen, saveCycle } from './store.mjs';

function summarizeFailures(failures = []) {
  if (!failures.length) return '';
  const first = failures[0];
  const label = first.feed || first.query || 'source';
  const more = failures.length > 1 ? ` (+${failures.length - 1} more)` : '';
  return `${failures.length} failed: ${label}: ${first.error}${more}`;
}

export async function runCycle({ limit = CONFIG.ideasPerCycle } = {}) {
  const startedAt = Date.now();

  const [news, x, pumpfun] = await Promise.all([
    CONFIG.news.enabled
      ? fetchNewsSignals().catch((error) => ({ signals: [], failures: [{ error: error.message }] }))
      : Promise.resolve({ signals: [], skipped: 'disabled', failures: [] }),
    CONFIG.x.enabled
      ? fetchXSignals().catch((error) => ({ signals: [], failures: [{ error: error.message }] }))
      : Promise.resolve({ signals: [], skipped: 'disabled', failures: [] }),
    CONFIG.pumpfun.enabled
      ? fetchPumpfunSignals().catch((error) => ({
          signals: [],
          takenTickers: new Set(),
          failures: [{ error: error.message }],
        }))
      : Promise.resolve({ signals: [], takenTickers: new Set(), failures: [] }),
  ]);

  const signals = [...news.signals, ...x.signals, ...pumpfun.signals];
  const takenTickers = pumpfun.takenTickers || new Set();

  const clusters = buildClusters(signals, { limit: Math.max(limit * 3, 12) });

  const seen = loadSeen();
  const heuristicIdeas = await buildIdeas(clusters, {
    taken: takenTickers,
    seen,
    limit,
  });

  const { ideas, note: llmNote } = await enrichIdeas(heuristicIdeas, takenTickers);

  const cycle = {
    scannedAt: startedAt,
    durationMs: Date.now() - startedAt,
    sources: [
      {
        name: 'news',
        ok: news.signals.length > 0,
        count: news.signals.length,
        detail: news.skipped || summarizeFailures(news.failures),
      },
      {
        name: 'x',
        ok: x.signals.length > 0,
        count: x.signals.length,
        detail: x.skipped || summarizeFailures(x.failures),
      },
      {
        name: 'pumpfun',
        ok: pumpfun.signals.length > 0,
        count: pumpfun.signals.length,
        detail: pumpfun.skipped || summarizeFailures(pumpfun.failures),
      },
    ],
    signalCount: signals.length,
    trends: clusters.slice(0, 10).map((cluster) => ({
      phrase: cluster.phrase,
      momentum: cluster.momentum,
      sources: cluster.sources,
    })),
    llmNote,
    ideas,
  };

  saveSeen({
    tickers: [...seen.tickers, ...ideas.map((idea) => idea.ticker.replace('$', ''))],
    slugs: [...seen.slugs, ...ideas.map((idea) => idea.slug)],
  });
  cycle.files = saveCycle(cycle);

  return cycle;
}
