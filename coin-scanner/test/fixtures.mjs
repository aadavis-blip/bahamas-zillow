// A tiny local stand-in for the three live sources, so the pipeline can be
// tested without network access (and without burning X API quota).

import http from 'node:http';

const NOW = () => new Date().toUTCString();

const rss = (items) => `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:media="http://search.yahoo.com/mrss/">
  <channel>
    <title>Test Wire</title>
    ${items
      .map(
        (item) => `<item>
      <title><![CDATA[${item.title}]]></title>
      <link>${item.link}</link>
      <description><![CDATA[${item.description}]]></description>
      <pubDate>${NOW()}</pubDate>
      ${item.image ? `<media:content url="${item.image}" />` : ''}
    </item>`,
      )
      .join('\n')}
  </channel>
</rss>`;

const NEWS_ITEMS = [
  {
    title: 'Escaped capybara spotted riding the subway in Tokyo',
    link: 'https://example.test/capybara-subway',
    description: 'The capybara boarded at Shibuya and refused to leave.',
    image: 'https://cdn.example.test/capybara.jpg',
  },
  {
    title: 'Tokyo subway capybara now has its own fan club',
    link: 'https://example.test/capybara-fanclub',
    description: 'Thousands follow the capybara commute.',
    image: '',
  },
  {
    title: 'Central bank holds rates steady amid inflation data',
    link: 'https://example.test/rates',
    description: 'Policymakers signalled patience.',
    image: '',
  },
  {
    title: 'Golden retriever elected honorary mayor of small town',
    link: 'https://example.test/dog-mayor',
    description: 'The golden retriever won in a landslide.',
    image: 'https://cdn.example.test/dog.jpg',
  },
];

const X_PAYLOAD = {
  data: [
    {
      id: '1',
      text: 'the capybara on the tokyo subway is the funniest thing i have seen all year https://t.co/x',
      author_id: 'u1',
      created_at: new Date().toISOString(),
      public_metrics: { like_count: 42000, retweet_count: 9000, reply_count: 800, quote_count: 1200 },
      attachments: { media_keys: ['m1'] },
    },
    {
      id: '2',
      text: 'someone please launch $CAPY already',
      author_id: 'u2',
      created_at: new Date().toISOString(),
      public_metrics: { like_count: 5000, retweet_count: 700, reply_count: 90, quote_count: 60 },
    },
    {
      id: '3',
      text: 'golden retriever mayor is peak local news',
      author_id: 'u1',
      created_at: new Date().toISOString(),
      public_metrics: { like_count: 3000, retweet_count: 400, reply_count: 40, quote_count: 20 },
    },
  ],
  includes: {
    media: [{ media_key: 'm1', type: 'photo', url: 'https://pbs.example.test/capy.jpg' }],
    users: [
      { id: 'u1', username: 'memewire' },
      { id: 'u2', username: 'degen' },
    ],
  },
};

const PUMPFUN_COINS = [
  {
    mint: 'mint1',
    name: 'Dog Mayor',
    symbol: 'DOGMAYOR',
    description: 'the goodest boy in office',
    image_uri: 'ipfs://QmDog',
    created_timestamp: Date.now() - 20 * 60 * 1000,
    usd_market_cap: 41000,
  },
  {
    mint: 'mint2',
    name: 'Subway Capy',
    symbol: 'SUBCAPY',
    description: 'capybara riding the tokyo subway',
    image_uri: 'https://cdn.example.test/subcapy.png',
    created_timestamp: Date.now() - 5 * 60 * 1000,
    usd_market_cap: 120000,
  },
];

export function startFixtureServer() {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');

    if (url.pathname === '/news.xml') {
      res.writeHead(200, { 'content-type': 'application/rss+xml' });
      res.end(rss(NEWS_ITEMS));
      return;
    }
    if (url.pathname === '/2/tweets/search/recent') {
      if (!req.headers.authorization?.startsWith('Bearer ')) {
        res.writeHead(401).end('{}');
        return;
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(X_PAYLOAD));
      return;
    }
    if (url.pathname === '/coins') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(PUMPFUN_COINS));
      return;
    }
    res.writeHead(404).end('not found');
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, base: `http://127.0.0.1:${port}` });
    });
  });
}
