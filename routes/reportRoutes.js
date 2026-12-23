import { Router } from 'express';
import { getStockSnapshots } from '../services/stockService.js';
import { generateStockReport } from '../services/geminiService.js';

const router = Router();
const MAX_TICKERS = 4;

router.post('/report', async (req, res) => {
  try {
    const rawTickers = Array.isArray(req.body?.tickers) ? req.body.tickers : [];
    const tickers = [
      ...new Set(
        rawTickers
          .map((t) => String(t || '').trim().toUpperCase())
          .filter(Boolean)
      ),
    ];

    if (tickers.length === 0) {
      return res.status(400).json({ error: 'Add at least one NSE/BSE ticker.' });
    }

    if (tickers.length > MAX_TICKERS) {
      return res
        .status(400)
        .json({ error: `You can compare up to ${MAX_TICKERS} tickers at once.` });
    }

    const marketData = await getStockSnapshots(tickers);
    const analysis = await generateStockReport(marketData);

    return res.json({ tickers, marketData, analysis });
  } catch (err) {
    console.error('Report route error:', err);
    const status = Number(err?.status ?? err?.code);

    if (status === 429 || status === 503) {
      return res.status(status).json({
        error: 'Gemini is temporarily overloaded. Wait a few seconds and try again.',
      });
    }

    return res.status(502).json({ error: 'Failed to generate the stock report.' });
  }
});

export default router;