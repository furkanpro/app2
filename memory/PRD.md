# Finasist — Modern Dark Trading Dashboard (BIST + US + Crypto)

## Goal
Comprehensive financial assistant covering Borsa Istanbul, US equities (NASDAQ/NYSE), and major cryptocurrencies, inspired by the vectorbt repo. Modern dark "Bloomberg-terminal / TradingView" UI. Turkish-first UX.

## Features (all delivered in v1)
- Symbol search across BIST/US/CRYPTO (global Cmd/Ctrl-K command palette) with quick quotes
- Markets overview: top gainers/losers/most-active per market + complete symbol table
- Symbol Detail page: candlestick chart (lightweight-charts), SMA20/50/200 + Bollinger overlays, RSI + MACD sub-panels, OHLC strip, period & interval selectors, news feed, AI commentary panel with model selector
- Backtester: vectorbt strategies (SMA crossover, RSI mean reversion, MACD), parameter controls, metrics (return, Sharpe, drawdown, win rate, trades), equity curve, drawdown chart, trades table
- Portfolio: manual positions, live P&L (auto-poll every 30s), allocation pie chart, P&L summary cards
- Watchlists: multiple lists, live polled quotes, add/remove symbols, delete lists
- Alerts: price_above/below + rsi_above/below, manual evaluate endpoint, active/triggered tabs
- AI Chat: multi-model (OpenAI / Anthropic / Gemini) via Emergent Universal LLM Key, symbol context grounding (uses quote + TA), persistent session via MongoDB
- Multi-provider model switcher in top bar; TR/EN language toggle

## Data Sources
- BIST + US equities: yfinance (BIST tickers auto-suffixed with .IS)
- Crypto: CoinGecko (primary, region-safe) + yfinance (BTC-USD) fallback
- News: yfinance per-symbol news

## Stack
- Backend: FastAPI + MongoDB + yfinance + vectorbt + ta + emergentintegrations
- Frontend: React + Tailwind + shadcn/ui + lightweight-charts + recharts + framer-motion
- Auth: none (single user)

## Important Setup / Env
- /app/backend/.env: MONGO_URL, DB_NAME, CORS_ORIGINS, EMERGENT_LLM_KEY
- /app/frontend/.env: REACT_APP_BACKEND_URL

## Important Routes
- /              Markets overview
- /symbol/:market/:symbol  Symbol detail
- /watchlists, /portfolio, /backtester, /alerts, /chat

## Notes
- yfinance per-symbol news payloads sometimes have varying shapes — handled in `_news_sync`.
- Emergent LLM key has per-call budget; for analyze/chat we expose 3 providers and 4-6 models so the user can pick cheaper ones (Gemini Flash, Claude Haiku, GPT-4o-mini).
- vectorbt is heavy; backtest runs offloaded to a thread (`asyncio.to_thread`).
- Quotes / OHLCV / News have short-TTL in-memory caches to keep UI snappy.
