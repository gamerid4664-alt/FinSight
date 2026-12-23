const MAX_TICKERS = 4;
const selectedTickers = [];

const inputEl = document.querySelector('#ticker-input');
const chipsEl = document.querySelector('#ticker-chips') || document.querySelector('.ticker-chips');
const addBtn = document.querySelector('#add-ticker-btn');
const generateBtn = document.querySelector('#generate-report-btn');
const errorEl = document.querySelector('#report-error');
const bannerSectionEl = document.querySelector('#banner-section');
const bannerMetaEl = document.querySelector('#report-banner-meta');
const resultsEl = document.querySelector('#report-results') || document.querySelector('#report-result');

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getSectionMeta(title, index) {
  const normalized = title.toLowerCase();
  if (normalized.includes('performance') || normalized.includes('price') || normalized.includes('snapshot')) {
    return { icon: '📈', tone: 'performance' };
  }
  if (normalized.includes('insight') || normalized.includes('key') || normalized.includes('overview')) {
    return { icon: '🔍', tone: 'insights' };
  }
  if (normalized.includes('opportunit') || normalized.includes('risk') || normalized.includes('factor')) {
    return { icon: '⚖️', tone: 'balance' };
  }
  if (normalized.includes('verdict') || normalized.includes('conclusion') || normalized.includes('summary')) {
    return { icon: '🎯', tone: 'verdict' };
  }
  const fallback = ['📌', '📊', '💡', '🧭'];
  return { icon: fallback[index % fallback.length], tone: 'default' };
}

function formatInlineMarkdown(text) {
  const escaped = escapeHtml(text);
  return escaped
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(
      /(₹[\d,]+(?:\.\d+)?|[+-]?\d+(?:\.\d+)?%\s*(?:YoY|QoQ|upside|downside|gain|drop)?)/g,
      '<span class="ai-metric-chip">$1</span>'
    );
}

function formatSummaryToHtml(summary) {
  const raw = String(summary || '').trim();
  if (!raw) {
    return '<p class="ai-empty">No AI analysis text was returned.</p>';
  }

  const lines = raw.split(/\r?\n/);
  const sections = [];
  let current = {
    title: 'Executive Overview',
    icon: '🧭',
    tone: 'default',
    blocks: [],
    listItems: [],
  };
  let sectionIndex = 0;

  const flushList = () => {
    if (current.listItems.length > 0) {
      current.blocks.push(`<ul class="ai-list">${current.listItems.join('')}</ul>`);
      current.listItems = [];
    }
  };

  const commitSection = () => {
    flushList();
    if (current.blocks.length > 0) {
      sections.push(current);
      sectionIndex += 1;
    }
  };

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed) {
      flushList();
      continue;
    }

    const isHeading = /^(?:#{1,4}\s+|\d+[.)]\s+\*\*.+\*\*|\*\*(.+?)\*\*:?$)/.test(trimmed);
    if (isHeading) {
      commitSection();
      const cleanTitle = trimmed
        .replace(/^#{1,4}\s+/, '')
        .replace(/^\d+[.)]\s+/, '')
        .replace(/\*\*/g, '')
        .replace(/:$/, '')
        .trim();
      const meta = getSectionMeta(cleanTitle, sectionIndex);
      current = {
        title: cleanTitle,
        icon: meta.icon,
        tone: meta.tone,
        blocks: [],
        listItems: [],
      };
      continue;
    }

    if (/^[-*•]\s+/.test(trimmed)) {
      const itemText = trimmed.replace(/^[-*•]\s+/, '');
      current.listItems.push(`<li>${formatInlineMarkdown(itemText)}</li>`);
      continue;
    }

    if (/^\d+[.)]\s+/.test(trimmed)) {
      const itemText = trimmed.replace(/^\d+[.)]\s+/, '');
      current.listItems.push(`<li>${formatInlineMarkdown(itemText)}</li>`);
      continue;
    }

    flushList();
    current.blocks.push(`<p class="ai-paragraph">${formatInlineMarkdown(trimmed)}</p>`);
  }

  commitSection();

  return sections
    .map(
      (sec, idx) => `
        <section class="ai-section ai-section--${escapeHtml(sec.tone)}">
          <div class="ai-section-head">
            <span class="ai-section-num">0${idx + 1}</span>
            <span class="ai-section-icon" aria-hidden="true">${sec.icon}</span>
            <h4 class="ai-heading">${escapeHtml(sec.title)}</h4>
          </div>
          <div class="ai-section-body">${sec.blocks.join('')}</div>
        </section>
      `
    )
    .join('');
}

function renderError(message) {
  if (!errorEl) return;
  errorEl.hidden = !message;
  errorEl.textContent = message || '';
}

function setLoadingState(isLoading) {
  if (generateBtn) {
    generateBtn.disabled = isLoading;
    generateBtn.textContent = isLoading ? 'Generating...' : 'Generate Report 🐦‍🔥';
  }
  if (addBtn) {
    addBtn.disabled = isLoading;
  }
}

function renderChips() {
  if (!chipsEl) return;
  chipsEl.innerHTML = selectedTickers
    .map(
      (symbol) => `
        <button type="button" class="ticker-chip" data-symbol="${escapeHtml(symbol)}" title="Remove ${escapeHtml(symbol)}">
          ${escapeHtml(symbol)} ×
        </button>
      `
    )
    .join('');
}

function addTickersFromInput() {
  renderError('');
  const raw = inputEl?.value || '';
  const candidates = raw
    .split(',')
    .map((s) => s.trim().toUpperCase().replace(/[^A-Z0-9.-]/g, ''))
    .filter(Boolean);

  for (const symbol of candidates) {
    if (selectedTickers.includes(symbol)) continue;
    if (selectedTickers.length >= MAX_TICKERS) {
      renderError(`You can add up to ${MAX_TICKERS} NSE/BSE tickers.`);
      break;
    }
    selectedTickers.push(symbol);
  }

  if (inputEl) inputEl.value = '';
  renderChips();
}

async function generateReport(tickers) {
  const response = await fetch('/api/report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tickers }),
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload?.error || `Request failed (${response.status})`);
  }
  return payload;
}

function renderReport(payload) {
  const tickers = payload.tickers || selectedTickers;

  if (bannerSectionEl) {
    bannerSectionEl.hidden = false;
  }
  if (bannerMetaEl) {
    const modelLabel = payload.analysis?.model ? ` • ${payload.analysis.model}` : '';
    const cacheLabel = payload.analysis?.cached ? ' (cached)' : '';
    bannerMetaEl.textContent = `Report ready for: ${tickers.join(', ')}${modelLabel}${cacheLabel}`;
  }

  if (!resultsEl) return;

  const cardsHtml = (payload.marketData || [])
    .map((item) => {
      const priceText =
        typeof item.price === 'number'
          ? `₹${item.price.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
          : 'N/A';

      const change = typeof item.changePercent === 'number' ? item.changePercent : null;
      const changeClass =
        change === null ? 'neutral' : change >= 0 ? 'positive' : 'negative';
      const changeText =
        change === null ? '—' : `${change >= 0 ? '▲ +' : '▼ '}${change.toFixed(2)}%`;

      const highText =
        typeof item.fiftyTwoWeekHigh === 'number'
          ? `₹${item.fiftyTwoWeekHigh.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
          : '—';
      const lowText =
        typeof item.fiftyTwoWeekLow === 'number'
          ? `₹${item.fiftyTwoWeekLow.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
          : '—';

      return `
        <article class="stock-card">
          <div class="stock-card-top">
            <div>
              <h3>${escapeHtml(item.symbol)}</h3>
              <span class="stock-exchange">${escapeHtml(item.exchange || 'NSE')}</span>
            </div>
            <span class="stock-delta ${changeClass}">${escapeHtml(changeText)}</span>
          </div>
          <p class="stock-price">${escapeHtml(priceText)}</p>
          <div class="stock-meta">
            <span>52W L: ${escapeHtml(lowText)}</span>
            <span>52W H: ${escapeHtml(highText)}</span>
          </div>
        </article>
      `;
    })
    .join('');

  const rawSummary = payload.analysis?.summary || '';
  const formattedSummary = formatSummaryToHtml(rawSummary);
  const generatedAt = payload.analysis?.generatedAt
    ? new Date(payload.analysis.generatedAt).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Just now';

  resultsEl.innerHTML = `
    <div class="cards-grid">${cardsHtml}</div>
    <article class="report-sheet" aria-label="AI Equity Research Report">
      <div class="report-sheet-header">
        <div class="report-sheet-title-group">
          <span class="report-pill">✨ FinSight Brief</span>
          <div>
            <h3>Human Intelligence Research Notes</h3>
            <p class="report-timestamp">Generated at ${escapeHtml(generatedAt)} • NSE / BSE Snapshot</p>
          </div>
        </div>
        <div class="report-actions">
          <button type="button" id="toggle-raw-btn" class="copy-report-btn">Raw Text</button>
          <button type="button" id="copy-report-btn" class="copy-report-btn">Copy Report</button>
        </div>
      </div>
      <div id="ai-formatted-view" class="ai-summary">${formattedSummary}</div>
      <pre id="ai-raw-view" class="ai-raw-pre" hidden>${escapeHtml(rawSummary)}</pre>
    </article>
  `;

  const toggleRawBtn = document.querySelector('#toggle-raw-btn');
  const formattedView = document.querySelector('#ai-formatted-view');
  const rawView = document.querySelector('#ai-raw-view');

  toggleRawBtn?.addEventListener('click', () => {
    const showingRaw = !rawView?.hidden;
    if (rawView) rawView.hidden = showingRaw;
    if (formattedView) formattedView.hidden = !showingRaw;
    toggleRawBtn.textContent = showingRaw ? 'Raw Text' : 'Formatted';
  });

  const copyBtn = document.querySelector('#copy-report-btn');
  copyBtn?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(rawSummary);
      copyBtn.textContent = 'Copied ✓';
      setTimeout(() => {
        copyBtn.textContent = 'Copy Report';
      }, 1800);
    } catch {
      copyBtn.textContent = 'Copy failed';
    }
  });
}

addBtn?.addEventListener('click', addTickersFromInput);

inputEl?.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    event.preventDefault();
    addTickersFromInput();
  }
});

chipsEl?.addEventListener('click', (event) => {
  const chip = event.target.closest('.ticker-chip');
  if (!chip) return;
  const symbol = chip.dataset.symbol;
  const idx = selectedTickers.indexOf(symbol);
  if (idx !== -1) {
    selectedTickers.splice(idx, 1);
    renderChips();
  }
});

generateBtn?.addEventListener('click', async () => {
  renderError('');

  if (selectedTickers.length === 0 && inputEl?.value.trim()) {
    addTickersFromInput();
  }

  if (selectedTickers.length === 0 || selectedTickers.length > MAX_TICKERS) {
    renderError(`Select between 1 and ${MAX_TICKERS} NSE/BSE tickers.`);
    return;
  }

  setLoadingState(true);
  try {
    const payload = await generateReport(selectedTickers);
    renderReport(payload);
  } catch (err) {
    renderError(err.message);
  } finally {
    setLoadingState(false);
  }
});