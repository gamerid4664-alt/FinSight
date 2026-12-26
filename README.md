# FinSight 📈

### See Beyond the Numbers.

**An AI-powered Indian Stock Market Research Platform**

FinSight is a web-based stock research platform designed to simplify stock market analysis through financial data and AI-powered insights.

Users can explore Indian stocks, compare company performance, understand market trends, and generate structured research reports.

---

## 🚀 Project Overview

FinSight bridges the gap between financial market data and intelligent stock research.

Users can select Indian stock tickers (NSE / BSE), view stock quote cards, and generate research reports containing performance insights, key takeaways, potential opportunities, risks, and an overall assessment.

**Current phase:** Backend testing, API reliability improvements, and CI/CD learning and implementation.

## ✨ Features

- **Multi-Stock Research:** Add and manage multiple stock tickers with removable chip controls.
- **Indian Market Support:** Designed for NSE and BSE-listed companies.
- **Stock Performance Cards:** Responsive quote cards displaying prices, exchange tags, and price-change indicators.
- **AI-Powered Insights:** Research reports generated using Google's Gemini API (`@google/genai`).
- **Structured Research Reports:** Organized sections for key takeaways, opportunities, risks, and final assessment.
- **Copy to Clipboard:** Easily copy generated research reports.
- **Input Validation:** Backend validation for empty ticker lists and maximum ticker limits.
- **Ticker Normalization:** Converts ticker symbols to uppercase, removes extra spaces, and eliminates duplicates.

## 🖥️ Current Development Status

### Implemented

- [x] Project structure and responsive frontend setup.
- [x] Sticky header, market status indicator, and FinSight logo using Lucide Icons.
- [x] Stock ticker input interface, add/generate controls, and removable ticker chips.
- [x] Stock research banner and responsive quote card layout.
- [x] Structured AI research report interface.
- [x] CSS design system and responsive UI adjustments.
- [x] Node.js and Express backend integration.
- [x] Gemini API integration using `@google/genai`.
- [x] Copy-to-clipboard functionality.
- [x] Separated Express application configuration (`app.js`) from server startup (`server.js`).
- [x] API validation for missing and empty ticker inputs.
- [x] Maximum ticker limit validation (up to four stocks).
- [x] Ticker normalization and duplicate-removal logic.

### In Progress / Next Steps

- [ ] Complete automated API test coverage using Node.js test runner and Supertest.
- [ ] Mock external stock data and Gemini services for isolated API testing.
- [ ] Test invalid inputs, duplicate tickers, and ticker normalization.
- [ ] Improve error handling and API failure recovery.
- [ ] Verify Gemini API rate-limit and service-unavailability responses.
- [ ] Harden market data handling and quote synchronization.
- [ ] Implement a GitHub Actions CI/CD pipeline.
- [ ] Automate testing on GitHub whenever code is pushed.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| HTML5 | Frontend structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend interactions and application logic |
| Lucide Icons | Interface icons |
| Node.js | Backend runtime |
| Express.js | Backend server and API routing |
| `@google/genai` | Gemini API integration |
| Supertest | HTTP API testing |
| Node.js Test Runner | Automated testing |
| Git & GitHub | Version control and collaboration |
| GitHub Actions | CI/CD automation (planned) |

## 📊 Target Market Coverage

FinSight focuses on Indian stock market research.

Example supported ticker symbols:

| Company | NSE Symbol |
|---|---|
| Reliance Industries | `RELIANCE` |
| Tata Consultancy Services | `TCS` |
| Infosys | `INFY` |
| HDFC Bank | `HDFCBANK` |
| Wipro | `WIPRO` |

## 📂 Project Structure

```text
FinSight/
│
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── routes/
│   └── reportRoutes.js
│
├── services/
│   ├── stockService.js
│   └── geminiService.js
│
├── tests/
│   ├── api.test.js
│   ├── app.test.js
│   └── server.test.js
│
├── app.js
├── server.js
├── package.json
├── package-lock.json
├── .env.example
├── .gitignore
└── README.md
```

## 🧪 Testing

FinSight uses the built-in Node.js test runner and Supertest for API testing.

Current testing focus:

- Empty and missing ticker inputs.
- Maximum ticker limit enforcement.
- Duplicate ticker removal.
- Uppercase conversion and whitespace trimming.
- API response status codes and error messages.
- External service failure handling.

The next testing milestone is to mock external service dependencies so API tests can run without making real stock-data or Gemini API requests.

Run the test suite:

```bash
npm test
```

## ⚙️ Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/gamerid4664-alt/FinSight.git
```

### 2. Navigate to the project directory

```bash
cd FinSight
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file and add your Gemini API key:

```env
GEMINI_API_KEY=your_api_key_here
PORT=3000
```

### 5. Start the application

```bash
node server.js
```

Open `http://localhost:3000` in your browser.

## 🎯 Project Goals

FinSight is also a hands-on learning project focused on developing practical software engineering skills, including:

- Frontend and backend development.
- REST API design and validation.
- Automated testing.
- Error handling and reliability.
- Git and GitHub workflows.
- CI/CD with GitHub Actions.

---

**FinSight — See Beyond the Numbers.**