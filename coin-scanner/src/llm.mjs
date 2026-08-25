// Optional enrichment pass: hands the raw trend clusters to Claude and gets
// back sharper names, tickers and pitches than string templates can produce.
//
// Entirely optional. The SDK is imported lazily so the scanner still runs in a
// bare checkout with no node_modules; if the import or the call fails, the
// heuristic ideas are returned untouched.

import { CONFIG } from './config.mjs';

const IDEA_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['ideas'],
  properties: {
    ideas: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: [
          'slug',
          'name',
          'ticker',
          'tagline',
          'description',
          'image_prompt',
          'virality',
          'caution',
        ],
        properties: {
          slug: { type: 'string', description: 'The slug of the trend being reworked' },
          name: { type: 'string', description: 'Coin name, max 32 chars' },
          ticker: {
            type: 'string',
            description: 'Ticker, 3-10 uppercase letters/digits, no $ prefix',
          },
          tagline: { type: 'string', description: 'One line, max 90 chars' },
          description: { type: 'string', description: '1-2 sentences of pitch' },
          image_prompt: {
            type: 'string',
            description: 'Prompt for generating the coin art if no photo fits',
          },
          virality: { type: 'integer', description: '0-100 gut call on spread potential' },
          caution: {
            type: 'string',
            description:
              'Short note on why this could flop or be a bad idea (tragedy, trademark, already launched, etc). Empty string if none.',
          },
        },
      },
    },
  },
};

const SYSTEM = `You name memecoins from live internet trends.

For each trend you are given, produce one coin concept:
- name: short, pronounceable, obviously tied to the trend
- ticker: 3-10 chars, uppercase, memorable, and NOT in the taken list
- tagline: what a poster on X would actually say
- description: 1-2 sentences, no hype filler, no financial advice
- image_prompt: art direction for the coin's mascot/logo
- virality: honest 0-100, most trends are boring
- caution: flag it plainly when a trend is built on a death, disaster, real
  private person, or an obvious trademark, or when the ticker is likely already
  launched. An empty string means nothing to flag.

Keep one concept per input slug and reuse the slug verbatim.`;

function buildPrompt(ideas, takenTickers) {
  const trends = ideas.map((idea) => ({
    slug: idea.slug,
    trend: idea.trend,
    momentum: idea.momentum,
    sources: idea.sources,
    headlines: idea.evidence.map((item) => `[${item.source}] ${item.title}`),
    has_photo: idea.images.length > 0,
  }));

  return [
    'Live trends from the last few hours:',
    JSON.stringify(trends, null, 2),
    '',
    `Tickers already live on pump.fun (avoid): ${
      [...takenTickers].slice(0, 120).join(', ') || 'none seen this cycle'
    }`,
  ].join('\n');
}

export async function enrichIdeas(ideas, takenTickers) {
  if (!CONFIG.llm.enabled || ideas.length === 0) {
    return { ideas, note: CONFIG.llm.enabled ? null : 'llm disabled (SCAN_LLM=0)' };
  }

  let Anthropic;
  try {
    ({ default: Anthropic } = await import('@anthropic-ai/sdk'));
  } catch {
    return {
      ideas,
      note: 'llm skipped — run `npm install` to enable Claude enrichment',
    };
  }

  try {
    const client = new Anthropic();
    const response = await client.messages.create({
      model: CONFIG.llm.model,
      max_tokens: CONFIG.llm.maxTokens,
      system: SYSTEM,
      output_config: {
        effort: CONFIG.llm.effort,
        format: { type: 'json_schema', schema: IDEA_SCHEMA },
      },
      messages: [{ role: 'user', content: buildPrompt(ideas, takenTickers) }],
    });

    if (response.stop_reason === 'refusal') {
      return {
        ideas,
        note: `llm declined (${response.stop_details?.category || 'refusal'}) — kept heuristic names`,
      };
    }

    const text = response.content
      .filter((block) => block.type === 'text')
      .map((block) => block.text)
      .join('');
    const parsed = JSON.parse(text);
    const bySlug = new Map(
      (parsed.ideas || []).map((idea) => [idea.slug, idea]),
    );

    const merged = ideas.map((idea) => {
      const enriched = bySlug.get(idea.slug);
      if (!enriched) return idea;
      const ticker = String(enriched.ticker || '')
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, 10);
      return {
        ...idea,
        name: enriched.name?.slice(0, 32) || idea.name,
        ticker: ticker.length >= 3 ? `$${ticker}` : idea.ticker,
        tickerTaken: ticker ? takenTickers.has(ticker) : idea.tickerTaken,
        tagline: enriched.tagline || idea.tagline,
        description: enriched.description || idea.description,
        imagePrompt: enriched.image_prompt || idea.imagePrompt,
        virality: Number.isFinite(enriched.virality) ? enriched.virality : undefined,
        caution: enriched.caution || '',
        generatedBy: 'claude',
      };
    });

    return { ideas: merged, note: null, usage: response.usage };
  } catch (error) {
    const name = error?.name || 'Error';
    const hint = /authentication|401/i.test(`${name}${error?.message}`)
      ? 'set ANTHROPIC_API_KEY'
      : error?.message || String(error);
    return { ideas, note: `llm skipped — ${hint}` };
  }
}
