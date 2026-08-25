// Console output + optional webhook push.

const ESC = '\x1b';
const color = (code, text) =>
  process.stdout.isTTY ? `${ESC}[${code}m${text}${ESC}[0m` : text;

const bold = (text) => color('1', text);
const dim = (text) => color('2', text);
const green = (text) => color('32', text);
const yellow = (text) => color('33', text);
const cyan = (text) => color('36', text);

function scoreColor(score) {
  if (score >= 70) return green(String(score));
  if (score >= 45) return yellow(String(score));
  return dim(String(score));
}

export function printCycle(cycle) {
  const time = new Date(cycle.scannedAt).toLocaleTimeString();
  console.log(`\n${bold(`-- scan ${time}`)} ${dim(`(${cycle.durationMs}ms)`)}`);

  for (const status of cycle.sources) {
    const label = status.ok ? green('ok') : yellow('skip');
    const detail = status.detail ? dim(` - ${status.detail}`) : '';
    console.log(`   ${label} ${status.name}: ${status.count} signals${detail}`);
  }
  if (cycle.llmNote) console.log(`   ${dim(cycle.llmNote)}`);

  if (!cycle.ideas.length) {
    console.log(dim('   no fresh ideas this cycle'));
    return;
  }

  console.log(`\n${bold(`   ${cycle.ideas.length} coin ideas`)}`);
  for (const idea of cycle.ideas) {
    console.log(
      `\n   ${scoreColor(idea.score)}  ${bold(idea.name)} ${cyan(idea.ticker)}` +
        `${idea.tickerTaken ? yellow('  (ticker may be taken)') : ''}`,
    );
    console.log(`      ${idea.tagline}`);
    console.log(
      dim(
        `      trend "${idea.trend}" | ${idea.sources.join('+')} | momentum ${idea.momentum}` +
          (idea.virality !== undefined ? ` | virality ${idea.virality}` : ''),
      ),
    );
    if (idea.caution) console.log(yellow(`      ! ${idea.caution}`));
    if (idea.images.length) {
      console.log(dim(`      photo: ${idea.images[0].url}`));
      if (idea.images.length > 1) {
        console.log(dim(`             +${idea.images.length - 1} more`));
      }
    } else {
      console.log(dim(`      art prompt: ${idea.imagePrompt.slice(0, 90)}...`));
    }
    for (const item of idea.evidence.slice(0, 2)) {
      console.log(dim(`      -> ${item.url}`));
    }
  }
}

function discordPayload(cycle) {
  return {
    content: `**${cycle.ideas.length} coin ideas** - ${new Date(cycle.scannedAt).toISOString()}`,
    embeds: cycle.ideas.slice(0, 5).map((idea) => ({
      title: `${idea.name} ${idea.ticker}`,
      description: [idea.tagline, idea.caution && `Caution: ${idea.caution}`]
        .filter(Boolean)
        .join('\n')
        .slice(0, 400),
      url: idea.evidence[0]?.url,
      color: idea.score >= 70 ? 0x2ecc71 : 0x95a5a6,
      image: idea.images[0] ? { url: idea.images[0].url } : undefined,
      footer: {
        text: `score ${idea.score} | momentum ${idea.momentum} | ${idea.sources.join('+')}`,
      },
    })),
  };
}

function slackPayload(cycle) {
  const lines = cycle.ideas
    .slice(0, 5)
    .map(
      (idea) =>
        `*${idea.name}* ${idea.ticker} - ${idea.tagline} _(score ${idea.score})_` +
        (idea.images[0] ? `\n${idea.images[0].url}` : ''),
    );
  return { text: [`*${cycle.ideas.length} coin ideas*`, ...lines].join('\n\n') };
}

export async function pushWebhook(cycle, webhook) {
  if (!webhook.url || !cycle.ideas.length) return null;
  const body =
    webhook.kind === 'slack'
      ? slackPayload(cycle)
      : webhook.kind === 'raw'
        ? cycle
        : discordPayload(cycle);

  try {
    const response = await fetch(webhook.url, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });
    return response.ok ? 'sent' : `webhook HTTP ${response.status}`;
  } catch (error) {
    return `webhook failed: ${error?.message || error}`;
  }
}
