import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

const MODEL_CANDIDATES = [
  process.env.GEMINI_MODEL || 'gemini-3.5-flash',
  'gemini-helium',
];

const REPORT_CACHE_TTL_MS = 2 * 60 * 1000; // 2 minutes
const reportCache = new Map();

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getCacheKey(marketData) {
  return (marketData || [])
    .map((item) => `${item.exchange || 'NSE'}:${item.symbol}:${item.price ?? 'na'}`)
    .sort()
    .join('|');
}

function isTransientError(err) {
  const status = Number(err?.status ?? err?.code);
  const msg = String(err?.message || '').toLowerCase();
  return (
    status === 503 ||
    status === 429 ||
    status === 500 ||
    msg.includes('unavailable') ||
    msg.includes('high demand') ||
    msg.includes('resource_exhausted') ||
    msg.includes('rate limit')
  );
}

export async function generateStockReport(marketData) {
  if (!process.env.GEMINI_API_KEY) {
    const err = new Error('Missing GEMINI_API_KEY in environment');
    err.status = 500;
    throw err;
  }

  const cacheKey = getCacheKey(marketData);
  const cached = reportCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    return { ...cached.value, cached: true };
  }

  const prompt = [
    'You are an equity research assistant focused on Indian stocks (NSE/BSE).',
    'Analyze the following stock snapshots and return concise, structured research notes.',
    'Cover: Stock Performance, Key Insights, Opportunities & Risks, and Final Verdict.',
    'Do not invent live prices that are missing or null; note any missing fields.',
    'Data:',
    JSON.stringify(marketData, null, 2),
  ].join('\n');

  let lastError;

  for (const model of MODEL_CANDIDATES) {
    const maxAttempts = 3;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
        });

        const result = {
          model,
          summary: response.text,
          generatedAt: new Date().toISOString(),
          cached: false,
        };

        reportCache.set(cacheKey, {
          value: result,
          expiresAt: Date.now() + REPORT_CACHE_TTL_MS,
        });

        return result;
      } catch (err) {
        lastError = err;
        if (!isTransientError(err)) {
          throw err;
        }
        if (attempt < maxAttempts) {
          const backoff = 1200 * 2 ** (attempt - 1) + Math.floor(Math.random() * 400);
          await sleep(backoff);
        }
      }
    }
  }

  throw lastError;
}