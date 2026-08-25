#!/usr/bin/env node
// Coin idea scanner - watches X, news and pump.fun and proposes new coins.
//
//   node coin-scanner/src/index.mjs             # loop, every 5 minutes
//   node coin-scanner/src/index.mjs --once      # single scan and exit
//   node coin-scanner/src/index.mjs --interval=90s --limit=3 --json

import { CONFIG, parseInterval } from './config.mjs';
import { runCycle } from './scan.mjs';
import { printCycle, pushWebhook } from './report.mjs';

function parseArgs(argv) {
  const options = { once: false, json: false, limit: CONFIG.ideasPerCycle, intervalMs: CONFIG.intervalMs };
  for (const arg of argv) {
    if (arg === '--once') options.once = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--no-x') CONFIG.x.enabled = false;
    else if (arg === '--no-news') CONFIG.news.enabled = false;
    else if (arg === '--no-pumpfun') CONFIG.pumpfun.enabled = false;
    else if (arg === '--no-llm') CONFIG.llm.enabled = false;
    else if (arg.startsWith('--interval=')) {
      options.intervalMs = parseInterval(arg.split('=')[1], CONFIG.intervalMs);
    } else if (arg.startsWith('--limit=')) {
      const value = Number(arg.split('=')[1]);
      if (Number.isFinite(value) && value > 0) options.limit = Math.floor(value);
    } else if (arg === '--help' || arg === '-h') {
      options.help = true;
    }
  }
  return options;
}

const HELP = `coin-scanner - scan X, news and pump.fun for new coin ideas

Usage: node coin-scanner/src/index.mjs [options]

  --once              run a single scan and exit
  --interval=5m       loop interval (default 5m, env SCAN_INTERVAL)
  --limit=5           ideas per cycle (env IDEAS_PER_CYCLE)
  --json              print the cycle as JSON instead of a report
  --no-x              skip X
  --no-news           skip news/meme RSS
  --no-pumpfun        skip pump.fun
  --no-llm            skip Claude enrichment
  -h, --help          show this

Env: X_BEARER_TOKEN, ANTHROPIC_API_KEY, SCAN_WEBHOOK_URL, NEWS_RSS_FEEDS,
     X_QUERIES, PUMPFUN_API_BASE - see coin-scanner/README.md`;

async function once(options) {
  const cycle = await runCycle({ limit: options.limit });

  if (options.json) {
    console.log(JSON.stringify(cycle, null, 2));
  } else {
    printCycle(cycle);
  }

  const webhookStatus = await pushWebhook(cycle, CONFIG.webhook);
  if (webhookStatus && !options.json) console.log(`   webhook: ${webhookStatus}`);

  return cycle;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log(HELP);
    return;
  }

  if (options.once) {
    await once(options);
    return;
  }

  const minutes = (options.intervalMs / 60000).toFixed(1).replace(/\.0$/, '');
  console.log(`coin-scanner running every ${minutes} min - ctrl-c to stop`);

  let stopping = false;
  let timer = null;
  const stop = () => {
    if (stopping) process.exit(0);
    stopping = true;
    if (timer) clearTimeout(timer);
    console.log('\nstopping after current cycle...');
  };
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);

  while (!stopping) {
    try {
      await once(options);
    } catch (error) {
      console.error(`cycle failed: ${error?.stack || error}`);
    }
    if (stopping) break;
    // Interval is measured from the end of a cycle, so a slow scan never
    // stacks up behind the next one.
    await new Promise((resolve) => {
      timer = setTimeout(resolve, options.intervalMs);
    });
  }
}

main().catch((error) => {
  console.error(error?.stack || error);
  process.exit(1);
});
