# plan.md

## 1. Objectives
- Build a modern dark trading dashboard financial assistant for **BIST + US stocks + Crypto**.
- Provide: **watchlists + quotes + charts + TA indicators + news/sentiment + alerts + portfolio P&L + vectorbt backtesting + AI chat/analysis**.
- Use **yfinance** (BIST .IS + US) and **Binance public API** (crypto); **FastAPI + MongoDB** backend; **React + shadcn/ui + lightweight-charts** frontend.
- Support **LLM model selection** in UI via **Emergent Universal LLM Key** (GPT-5 / Claude Sonnet 4.5 / Gemini 2.5).

## 2. Implementation Steps

### Phase 1 — Core POC (isolation; do not proceed until green)
**Goal:** prove the end-to-end core flow works with real data: *symbol → data → indicators → backtest → AI commentary*.

**POC user stories**
1. As a user, I can fetch BIST OHLCV for `THYAO.IS` and see valid timestamps/values.
2. As a user, I can fetch US OHLCV for `AAPL` and compute RSI/MACD/Bollinger.
3. As a user, I can fetch Binance klines for `BTCUSDT` and normalize them to the same OHLCV schema.
4. As a user, I can run a simple **vectorbt** SMA crossover backtest and get return/Sharpe/DD.
5. As a user, I can ask the LLM for “TSLA technical summary” and receive a response with the selected model.

**Steps**
- Web research (quick): confirm best-practice usage/limits for yfinance news/intervals and Binance klines rate limits.
- Create `poc_core.py`:
  - yfinance: download daily + intraday (where available) for `THYAO.IS`, `ASELS.IS`, `AAPL`, `TSLA`.
  - Binance: public klines for `BTCUSDT`, `ETHUSDT`.
  - Normalize to a shared `DataFrame` schema: `timestamp, open, high, low, close, volume`.
  - Indicators via `pandas-ta` (or `ta`): RSI, MACD, BBANDS, SMA/EMA.
  - vectorbt: SMA cross strategy with parameter sweep; output key metrics + sample trades.
  - Emergent LLM call: model argument switch; prompt returns structured markdown (summary, risks, levels).
  - yfinance news: fetch and print top items per symbol.
- Define POC acceptance checks:
  - Non-empty OHLCV for all three markets.
  - Indicators computed without NaNs beyond warmup.
  - Backtest returns metrics object + equity curve length matches candles.
  - LLM call succeeds for each model option.
- Fix until all checks pass; only then move on.

### Phase 2 — V1 App Development (MVP dashboard around proven core)
**Goal:** ship a working single-user app (no auth) that exposes the core flows.

**V1 user stories**
1. As a user, I can search `THYAO` and the app resolves it to `THYAO.IS`, then opens a symbol page.
2. As a user, I can view an interactive dark chart with candles + volume + RSI/MACD/BB.
3. As a user, I can run a backtest (SMA/RSI/MACD templates) and see metrics + equity curve + trades.
4. As a user, I can chat with the AI about a symbol and switch models (GPT-5/Claude/Gemini) per message.
5. As a user, I can add manual positions and see live P&L and allocation.

**Backend (FastAPI + MongoDB)**
- Data modules:
  - `market_data_service`: yfinance fetch + caching; Binance kline fetch; unified OHLCV DTO.
  - `ta_service`: indicator computation endpoints.
  - `backtest_service`: vectorbt wrappers for strategy templates.
  - `llm_service`: emergentintegrations client + model routing.
- Core endpoints (MVP):
  - `GET /api/symbols/search?q=` (BIST/US via yfinance lookup heuristics + local mapping; crypto via known pairs list).
  - `GET /api/quotes?symbols=` (batch quotes; “real-time-ish” via polling).
  - `GET /api/ohlcv?symbol=&market=&interval=&start=&end=`
  - `GET /api/news?symbol=`
  - `POST /api/ta` (symbol + indicator set → series)
  - `POST /api/backtest` (symbol/market/interval + template + params → metrics, equity curve, trades)
  - `POST /api/ai/analyze` and `POST /api/ai/chat`
  - `CRUD /api/watchlists`, `CRUD /api/portfolio`, `CRUD /api/alerts`
- Mongo collections: `watchlists`, `portfolio_positions`, `alerts`, `chat_sessions` (optional), `app_settings`.
- Background-ish alert evaluation:
  - Simple polling endpoint `POST /api/alerts/evaluate` (called by frontend timer) to mark triggered alerts.

**Frontend (React + shadcn/ui + lightweight-charts)**
- Layout: TradingView/Bloomberg-like dark theme, left nav + top bar.
- Pages:
  - Markets (watchlists + movers + search)
  - Symbol Detail (chart + indicators + news + AI panel)
  - Backtester (template selector, params, results)
  - Portfolio (positions, P&L, allocation)
  - Alerts (create/list/triggered)
  - AI Chat (global chat + per-symbol context)
- UX basics:
  - Poll quotes every N seconds; show last update.
  - Consistent symbol badges: `BIST / US / CRYPTO`.
  - Error states: empty data, rate limit, market closed, invalid symbol.

**End of Phase 2**
- Run one full end-to-end test pass (UI search → chart → TA → backtest → AI → add portfolio → set alert).
- Fix top UX and data bugs before expanding scope.

### Phase 3 — Feature Expansion + Hardening
**Goal:** improve reliability, breadth, and “trading terminal” feel.

**Expansion user stories**
1. As a user, I can create multiple watchlists and reorder symbols via drag-drop.
2. As a user, I can create indicator-based alerts (e.g., RSI<30) and see triggers in-app.
3. As a user, I can run parameter sweeps in backtesting and compare top configurations.
4. As a user, I can view basic sentiment from headlines and a short AI summary of today’s news.
5. As a user, I can export backtest results (JSON/CSV) and portfolio snapshot.

**Work items**
- Caching + rate limit handling: server-side cache per symbol/interval; exponential backoff.
- Better symbol resolution:
  - BIST: append `.IS` automatically; handle common aliases.
  - Crypto: normalize `BTC/USDT` ↔ `BTCUSDT`.
- Add more vectorbt outputs: drawdown plot, trade list filters, benchmark vs buy&hold.
- Add “strategy library” saved presets in Mongo.
- Observability: request logging, structured errors, performance timing.

### Phase 4 — Optional enhancements (post-v1)
**User stories**
1. As a user, I can schedule periodic alert checks server-side (if cron is available later).
2. As a user, I can add additional data sources later (optional paid APIs) without changing the UI.
3. As a user, I can create reusable AI prompts per strategy/symbol.
4. As a user, I can manage multiple portfolios (paper/live tracking).
5. As a user, I can share a backtest link/snapshot.

## 3. Next Actions (immediate)
1. Unzip/review `vectorbt-master.zip` to confirm install path and minimal usage pattern.
2. Implement and run **Phase 1 POC script** (`poc_core.py`) until all acceptance checks pass.
3. Freeze unified OHLCV schema + interval conventions (1d, 1h, 15m) for all markets.
4. Scaffold FastAPI + Mongo models and implement the minimal endpoints powering Symbol Detail.

## 4. Success Criteria
- POC passes: yfinance (BIST+US) + Binance + indicators + vectorbt backtest + LLM call all succeed with real data.
- V1 app: user can search symbols, view chart+TA, run a backtest with results, chat with AI (model switch), track a manual portfolio, and create alerts.
- Stability: graceful handling of missing data/rate limits; no crashes across core flows.
- UX: consistent modern dark dashboard with fast navigation and clear loading/error states.
