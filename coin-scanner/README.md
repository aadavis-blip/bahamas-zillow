# coin-scanner

Scans X, live news/meme feeds and pump.fun every 5 minutes and proposes new
coin ideas — name, ticker, pitch, and photos pulled straight from whatever is
trending.

It is a standalone Node program. No build step and **no npm install required**
(everything uses Node 18+ built-ins); the Anthropic SDK is the one optional
extra.

```bash
npm run scan          # loop forever, one scan every 5 minutes
npm run scan:once     # single scan, print, exit
npm run scan:test     # offline smoke tests against a fixture server

node coin-scanner/src/index.mjs --interval=90s --limit=3 --no-x --json
```

## What a cycle does

1. **Collect signals** from three sources, in parallel. A source that is
   unconfigured, rate-limited or down is reported and skipped — it never takes
   the cycle down.
   - **news / memes** — RSS: Google News, BBC, Hacker News, CoinDesk,
     Cointelegraph, Decrypt, r/all, r/CryptoCurrency, KnowYourMeme.
     Images come from `media:content`, `enclosure`, or inline `<img>`.
   - **X** — v2 recent search, ranked by relevancy, with photos and
     like/RT/reply/quote counts.
   - **pump.fun** — the newest and most recently traded coins, used both as a
     trend signal and as the list of tickers already taken.
2. **Cluster into trends.** Words and word-pairs are scored by engagement,
   with a two-hour half-life on recency and a bonus for showing up in more than
   one source. Cashtags and hashtags count double — someone already named it.
   Near-duplicate clusters are merged.
3. **Name the coin.** Ticker candidates are generated from the trend phrase and
   checked against live pump.fun tickers and everything earlier cycles already
   emitted, so the same idea is not served twice.
4. **Find the photo.** Images attached to the cluster's signals, falling back to
   scraping `og:image` from the top articles. If nothing usable turns up, the
   idea carries an art-direction prompt instead.
5. **Score it** 0-100 from momentum, cross-source spread, ticker novelty,
   meme-ability, and whether art exists.
6. **Optionally sharpen with Claude** (see below), then print, save, and
   optionally push to a webhook.

## Output

```
   91  Tokyo Subway Capybara $CAPYRIDE
      the chillest commuter in tokyo
      trend "tokyo subway" | news+x+pumpfun | momentum 100 | virality 78
      photo: https://pbs.twimg.com/media/...jpg
      -> https://x.com/memewire/status/1
```

Every cycle is written to `coin-scanner/data/` (gitignored):

| file | contents |
| --- | --- |
| `latest.json` | the full last cycle: source status, top trends, ideas |
| `ideas.jsonl` | append-only log of every idea ever emitted |
| `seen.json` | recent tickers/slugs, so ideas do not repeat |

## Configuration

Everything is env-driven; put values in `.env` at the repo root (see
`.env.example`) or export them. Nothing is required to get a first scan.

| variable | default | purpose |
| --- | --- | --- |
| `SCAN_INTERVAL` | `5m` | loop interval (`90s`, `5m`, `1h`) |
| `IDEAS_PER_CYCLE` | `5` | ideas surfaced per cycle |
| `X_BEARER_TOKEN` | — | X API v2 app-only token; **without it the X source is skipped** |
| `X_QUERIES` | two defaults | comma/newline separated search queries |
| `NEWS_RSS_FEEDS` | 9 feeds | replace the default feed list |
| `NEWS_MAX_AGE_HOURS` | `24` | ignore anything older |
| `PUMPFUN_API_BASE` | `https://frontend-api-v3.pump.fun` | unofficial public API |
| `SCAN_WEBHOOK_URL` / `SCAN_WEBHOOK_KIND` | — | push top ideas to `discord`, `slack`, or `raw` JSON |
| `SCAN_LLM` | `1` | set `0` to skip Claude enrichment |
| `ANTHROPIC_MODEL` | `claude-opus-5` | enrichment model |

CLI flags `--no-x`, `--no-news`, `--no-pumpfun`, `--no-llm` override per run.

### X access

Recent search (`/2/tweets/search/recent`) requires a paid X API tier. With no
token the scanner says `skip x: no X_BEARER_TOKEN set` and runs on news +
pump.fun — X chatter still leaks in through r/CryptoCurrency and the crypto
feeds, it is just weaker signal.

### Claude enrichment (optional)

With the SDK installed and `ANTHROPIC_API_KEY` set, the shortlist goes to
Claude, which returns better names, tickers, taglines, a virality call, and a
`caution` note when a trend is built on a death, a real private person, or an
obvious trademark.

```bash
npm i @anthropic-ai/sdk    # add --legacy-peer-deps if the app's react-leaflet
                           # peer conflict trips npm in this repo
```

Not installed, no key, or the call fails? The cycle prints why and keeps the
heuristic names. Nothing else changes.

## Tests

`npm run scan:test` runs the whole pipeline against a local fixture server —
no network, no API keys. The Claude test is skipped automatically when the SDK
is not installed.

## Use it sensibly

This finds trends and suggests names; it does not launch anything, move money,
or give financial advice. Trending stories are often somebody's worst day —
read the `caution` field, and check tickers, trademarks, and whether a coin
already exists before doing anything with an idea.
