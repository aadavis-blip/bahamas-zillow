// End-to-end smoke test against the local fixture server.
// Run: node --test coin-scanner/test/

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { startFixtureServer } from './fixtures.mjs';

const { server, base } = await startFixtureServer();
const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'coin-scanner-test-'));

// config.mjs reads the environment at import time, so set it up first.
process.env.SCAN_DATA_DIR = dataDir;
process.env.NEWS_RSS_FEEDS = `${base}/news.xml`;
process.env.X_API_BASE = `${base}/2`;
process.env.X_BEARER_TOKEN = 'test-token';
process.env.X_QUERIES = 'test query';
process.env.PUMPFUN_API_BASE = base;
process.env.SCAN_LLM = '0';
process.env.IDEAS_PER_CYCLE = '5';

const { fetchNewsSignals } = await import('../src/sources/news.mjs');
const { fetchXSignals } = await import('../src/sources/x.mjs');
const { fetchPumpfunSignals } = await import('../src/sources/pumpfun.mjs');
const { buildClusters } = await import('../src/trends.mjs');
const { runCycle } = await import('../src/scan.mjs');

test.after(() => {
  server.close();
  fs.rmSync(dataDir, { recursive: true, force: true });
});

test('news feeds parse into signals with images', async () => {
  const { signals, failures } = await fetchNewsSignals();
  assert.equal(failures.length, 0);
  assert.equal(signals.length, 4);

  const capybara = signals.find((signal) => /capybara/i.test(signal.title));
  assert.ok(capybara, 'expected the capybara headline');
  assert.equal(capybara.imageUrl, 'https://cdn.example.test/capybara.jpg');
  assert.equal(capybara.source, 'news');
  assert.ok(capybara.engagement > 0, 'feed position should weight the signal');
});

test('x search parses metrics, media and author handles', async () => {
  const { signals, failures } = await fetchXSignals();
  assert.equal(failures.length, 0);
  assert.equal(signals.length, 3);

  const top = signals[0];
  assert.equal(top.source, 'x');
  assert.equal(top.origin, '@memewire');
  assert.equal(top.imageUrl, 'https://pbs.example.test/capy.jpg');
  // 42000 likes + 3*9000 rt + 2*1200 quotes + 800 replies
  assert.equal(top.engagement, 42000 + 27000 + 2400 + 800);
  assert.ok(top.url.includes('/status/1'));
});

test('pump.fun yields signals plus the set of taken tickers', async () => {
  const { signals, takenTickers, failures } = await fetchPumpfunSignals();
  assert.equal(failures.length, 0);
  assert.equal(signals.length, 2, 'the two feeds are deduplicated by mint');
  assert.ok(takenTickers.has('SUBCAPY'));
  assert.ok(takenTickers.has('DOGMAYOR'));

  const ipfsCoin = signals.find((signal) => signal.meta.symbol === 'DOGMAYOR');
  assert.ok(ipfsCoin.imageUrl.startsWith('https://ipfs.io/ipfs/QmDog'), 'ipfs:// is rewritten');
});

test('clustering surfaces the cross-source trend first', async () => {
  const [news, x, pumpfun] = await Promise.all([
    fetchNewsSignals(),
    fetchXSignals(),
    fetchPumpfunSignals(),
  ]);
  const clusters = buildClusters([...news.signals, ...x.signals, ...pumpfun.signals]);

  assert.ok(clusters.length > 0, 'expected at least one cluster');
  assert.equal(clusters[0].momentum, 100);

  const capy = clusters.find((cluster) => /capybara|capy/.test(cluster.phrase));
  assert.ok(capy, 'the capybara story appears in every source and must cluster');
  assert.ok(capy.sources.length >= 2, 'cluster should span more than one source');
  // Boring macro news should not beat a story that is live on X.
  const rates = clusters.find((cluster) => /inflation|central bank/.test(cluster.phrase));
  if (rates) assert.ok(capy.score > rates.score);
});

test('a full cycle produces scored ideas and persists them', async () => {
  const cycle = await runCycle({ limit: 3 });

  assert.ok(cycle.ideas.length > 0 && cycle.ideas.length <= 3);
  assert.equal(cycle.signalCount, 9);
  assert.deepEqual(
    cycle.sources.map((source) => source.ok),
    [true, true, true],
  );

  for (const idea of cycle.ideas) {
    assert.match(idea.ticker, /^\$[A-Z0-9]{3,10}$/);
    assert.ok(idea.name.length > 0 && idea.name.length <= 32);
    assert.ok(idea.score >= 0 && idea.score <= 100);
    assert.ok(idea.evidence.length > 0, 'every idea cites its sources');
    assert.equal(idea.generatedBy, 'heuristic');
  }

  // Sorted best-first.
  const scores = cycle.ideas.map((idea) => idea.score);
  assert.deepEqual(scores, [...scores].sort((a, b) => b - a));

  const latest = JSON.parse(fs.readFileSync(path.join(dataDir, 'latest.json'), 'utf8'));
  assert.equal(latest.ideas.length, cycle.ideas.length);
  const logLines = fs
    .readFileSync(path.join(dataDir, 'ideas.jsonl'), 'utf8')
    .trim()
    .split('\n');
  assert.equal(logLines.length, cycle.ideas.length);
});

test('the next cycle does not repeat the ideas it just emitted', async () => {
  const previous = JSON.parse(fs.readFileSync(path.join(dataDir, 'latest.json'), 'utf8'));
  const emitted = new Set(previous.ideas.map((idea) => idea.slug));

  const cycle = await runCycle({ limit: 3 });
  for (const idea of cycle.ideas) {
    assert.ok(!emitted.has(idea.slug), `idea ${idea.slug} was already served`);
  }
});

// Only runs when the optional SDK is installed. Points the SDK at a local stub
// so the enrichment path is exercised without spending tokens.
const sdkInstalled = await import('@anthropic-ai/sdk').then(
  () => true,
  () => false,
);

test('claude enrichment rewrites names and keeps the evidence', { skip: !sdkInstalled }, async () => {
  const { createServer } = await import('node:http');
  const stub = createServer((req, res) => {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(
      JSON.stringify({
        id: 'msg_1',
        type: 'message',
        role: 'assistant',
        model: 'claude-opus-5',
        stop_reason: 'end_turn',
        usage: { input_tokens: 10, output_tokens: 10 },
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              ideas: [
                {
                  slug: 'tokyo-subway',
                  name: 'Subway Capybara',
                  ticker: 'CAPYRIDE',
                  tagline: 'the chillest commuter in tokyo',
                  description: 'A capybara rode the line and the internet lost it.',
                  image_prompt: 'capybara on a subway seat, sticker art',
                  virality: 78,
                  caution: 'confirm the ticker is still free',
                },
              ],
            }),
          },
        ],
      }),
    );
  });
  await new Promise((resolve) => stub.listen(0, '127.0.0.1', resolve));

  process.env.ANTHROPIC_BASE_URL = `http://127.0.0.1:${stub.address().port}`;
  process.env.ANTHROPIC_API_KEY = 'test-key';
  process.env.SCAN_LLM = '1';

  const { CONFIG } = await import('../src/config.mjs');
  CONFIG.llm.enabled = true;
  const { enrichIdeas } = await import('../src/llm.mjs');

  const heuristic = [
    {
      slug: 'tokyo-subway',
      trend: 'tokyo subway',
      name: 'Tokyo Subway',
      ticker: '$TOKYO',
      tagline: 'placeholder',
      description: 'placeholder',
      imagePrompt: 'placeholder',
      momentum: 100,
      sources: ['news', 'x'],
      images: [],
      evidence: [{ source: 'x', title: 'capybara on the tokyo subway', url: 'https://x.test/1' }],
      generatedBy: 'heuristic',
    },
  ];

  const { ideas, note } = await enrichIdeas(heuristic, new Set(['SUBCAPY']));
  stub.close();

  assert.equal(note, null);
  assert.equal(ideas[0].name, 'Subway Capybara');
  assert.equal(ideas[0].ticker, '$CAPYRIDE');
  assert.equal(ideas[0].virality, 78);
  assert.equal(ideas[0].generatedBy, 'claude');
  assert.deepEqual(ideas[0].evidence, heuristic[0].evidence, 'evidence survives enrichment');
});
