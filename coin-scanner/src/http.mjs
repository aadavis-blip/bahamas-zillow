// Small fetch wrapper: timeouts, retries with backoff, and errors that never
// take the whole scan cycle down — a dead source should degrade, not crash.

import { CONFIG } from './config.mjs';

export class HttpError extends Error {
  constructor(status, url, body) {
    super(`HTTP ${status} for ${url}`);
    this.name = 'HttpError';
    this.status = status;
    this.url = url;
    this.body = body;
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function request(url, options = {}) {
  const {
    retries = 2,
    timeoutMs = CONFIG.requestTimeoutMs,
    headers = {},
    ...rest
  } = options;

  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...rest,
        headers: {
          'user-agent': CONFIG.userAgent,
          accept: '*/*',
          ...headers,
        },
        signal: AbortSignal.timeout(timeoutMs),
      });

      if (!response.ok) {
        const body = await response.text().catch(() => '');
        const error = new HttpError(response.status, url, body.slice(0, 400));
        // 4xx other than 429 will not get better by retrying.
        if (response.status !== 429 && response.status < 500) throw error;
        lastError = error;
      } else {
        return response;
      }
    } catch (error) {
      if (error instanceof HttpError && error.status !== 429 && error.status < 500) {
        throw error;
      }
      lastError = error;
    }

    if (attempt < retries) await sleep(600 * 2 ** attempt);
  }
  throw lastError;
}

export async function fetchText(url, options) {
  const response = await request(url, options);
  return response.text();
}

export async function fetchJson(url, options) {
  const response = await request(url, {
    ...options,
    headers: { accept: 'application/json', ...(options?.headers || {}) },
  });
  return response.json();
}

// Runs sources concurrently and reports per-source status instead of throwing.
export async function collect(tasks) {
  const settled = await Promise.allSettled(tasks.map((task) => task.run()));
  return settled.map((result, index) => ({
    name: tasks[index].name,
    ok: result.status === 'fulfilled',
    value: result.status === 'fulfilled' ? result.value : [],
    error: result.status === 'rejected' ? result.reason : null,
  }));
}
