# FinSight 📈

### See Beyond the Numbers.

**An AI-powered Indian Stock Market Research Platform**

FinSight is a web-based stock research platform designed to simplify stock market analysis through intelligent insights, financial data, and AI-driven research.

The platform helps users explore Indian stocks, compare company performance, understand market trends, and generate structured research reports.

---

## 🚀 Project Overview

FinSight bridges the gap between financial market data and intelligent stock research.

Users can select Indian stock tickers (NSE / BSE), view quote cards, and generate research reports containing performance insights, key takeaways, potential opportunities, risks, and an overall assessment.

The project is currently in its **live Gemini API integration and UI polish phase**.

## ✨ Features

- **Multi-Stock Research:** Queue and manage stock tickers with removable chip controls.
- **Indian Market Support:** Designed for NSE and BSE-listed companies.
- **Stock Performance Cards:** Responsive quote cards displaying prices, exchange tags, and delta badges.
- **AI-Powered Insights:** Live structured research reports generated via the Gemini API (`@google/genai`).
- **Structured Report Sheet:** Sectioned cards (`.ai-section`, `.ai-section--balance`, `.ai-section--verdict`), metric chips, justified report paragraphs, and one-click clipboard copy.
- **Key Takeaways, Opportunities & Risks, Final Assessment:** Organized sections for readable equity analysis.

## 🖥️ Current Development Status

### Implemented

- [x] Project structure and responsive frontend setup.
- [x] Sticky header, market status indicator, and FinSight logo integration using Lucide Icons.
- [x] Stock ticker input interface, add/generate controls, and removable ticker chips.
- [x] Stock research banner, quote cards grid, and structured report sheet layout.
- [x] CSS design system, responsive adjustments, and justified typography for report paragraphs.
- [x] Node.js and Express backend with live Gemini API (`@google/genai`) report generation.
- [x] Copy-to-clipboard support for generated reports.

### In Progress / Verification

- [ ] Heading-to-card style mapping audit for balance/risk and verdict sections.
- [ ] Metric chip wrapping checks inside justified lines.
- [ ] Edge-case testing for invalid tickers, rate limits, and error recovery states.
- [ ] Market data feed hardening and live quote synchronization.

## 🛠️ Technology Stack

| Technology         | Purpose                                     |
| ------------------ | ------------------------------------------- |
| HTML5              | Frontend structure                          |
| CSS3               | Design tokens, Grid/Flexbox, responsive UI  |
| JavaScript         | Ticker state, rendering, clipboard actions  |
| Lucide Icons       | Interface icons                             |
| Node.js            | Backend runtime                             |
| Express.js         | Backend server and API routing              |
| `@google/genai`    | Gemini API integration for research reports |
| NSE / BSE Feeds    | Indian equity market data integration       |

## 📊 Target Market Coverage

FinSight is built for Indian stock market research.

Example supported ticker formats:

| Company                   | NSE Symbol |
| ------------------------- | ---------- |
| Reliance Industries       | `RELIANCE` |
| Tata Consultancy Services | `TCS`      |
| Infosys                   | `INFY`     |
| HDFC Bank                 | `HDFCBANK` |
| Wipro                     | `WIPRO`    |

## 📂 Project Structure

```text
FinSight/
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── server.js
├── package.json
├── .env.example
├── .gitignore
└── README.md