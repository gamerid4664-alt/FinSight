// services/stockService.js

const YAHOO_HOSTS = [
  'https://query1.finance.yahoo.com',
  'https://query2.finance.yahoo.com',
];

function normalizeSymbol(rawSymbol, defaultExchange = 'NSE') {
  const cleaned = String(rawSymbol || '').trim().toUpperCase();
  if (cleaned.endsWith('.NS')) {
    return { cleanSymbol: cleaned.slice(0, -3), exchange: 'NSE', suffix: 'NS' };
  }
  if (cleaned.endsWith('.BO')) {
    return { cleanSymbol: cleaned.slice(0, -3), exchange: 'BSE', suffix: 'BO' };
  }
  const suffix = defaultExchange === 'BSE' ? 'BO' : 'NS';
  return { cleanSymbol: cleaned, exchange: defaultExchange, suffix };
}

async function fetchFromYahoo(yahooSymbol) {
  let lastError;

  for (const host of YAHOO_HOSTS) {
    const url = `${host}/v8/finance/chart/${yahooSymbol}?range=1d&interval=1d`;
    try {
      const res = await fetch(url, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          Accept: 'application/json',
        },
      });

      if (!res.ok) {
        lastError = new Error(`Quote fetch failed (${res.status}) for ${yahooSymbol}`);
        continue;
      }

      const data = await res.json();
      const meta = data?.chart?.result?.[0]?.meta;
      if (!meta) {
        lastError = new Error(`No market data found for ${yahooSymbol}`);
        continue;
      }

      return meta;
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error(`Failed to fetch ${yahooSymbol}`);
}

async function fetchOneQuote(rawSymbol, defaultExchange = 'NSE') {
  const { cleanSymbol, exchange, suffix } = normalizeSymbol(rawSymbol, defaultExchange);
  const yahooSymbol = encodeURIComponent(`${cleanSymbol}.${suffix}`);

  const meta = await fetchFromYahoo(yahooSymbol);

  const price = Number(meta.regularMarketPrice);
  const prevClose = Number(meta.chartPreviousClose ?? meta.previousClose);
  const changePercent =
    Number.isFinite(price) && Number.isFinite(prevClose) && prevClose > 0
      ? Number((((price - prevClose) / prevClose) * 100).toFixed(2))
      : null;

  return {
    symbol: cleanSymbol,
    exchange,
    currency: meta.currency || 'INR',
    price: Number.isFinite(price) ? price : null,
    changePercent,
    fiftyTwoWeekHigh: Number.isFinite(Number(meta.fiftyTwoWeekHigh))
      ? Number(meta.fiftyTwoWeekHigh)
      : null,
    fiftyTwoWeekLow: Number.isFinite(Number(meta.fiftyTwoWeekLow))
      ? Number(meta.fiftyTwoWeekLow)
      : null,
    asOf: new Date().toISOString(),
    source: 'yahoo-chart',
  };
}

export async function getStockSnapshots(tickers, defaultExchange = 'NSE') {
  const settled = await Promise.allSettled(
    tickers.map((ticker) => fetchOneQuote(ticker, defaultExchange))
  );

  return settled.map((result, idx) => {
    const { cleanSymbol, exchange } = normalizeSymbol(tickers[idx], defaultExchange);
    if (result.status === 'fulfilled') return result.value;

    return {
      symbol: cleanSymbol,
      exchange,
      currency: 'INR',
      price: null,
      changePercent: null,
      fiftyTwoWeekHigh: null,
      fiftyTwoWeekLow: null,
      asOf: new Date().toISOString(),
      source: 'error',
      error: result.reason?.message || 'Failed to fetch quote',
    };
  });
}