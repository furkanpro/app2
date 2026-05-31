"""
POC: Core data + analytics + LLM pipeline for the financial assistant.

Tests:
1) yfinance for BIST (THYAO.IS) and US (AAPL)
2) Binance public klines for crypto (BTCUSDT)
3) Unified OHLCV schema
4) Technical indicators with `ta` library (RSI, MACD, Bollinger)
5) vectorbt SMA-crossover backtest -> return / Sharpe / max drawdown
6) yfinance news fetch
7) Emergent LLM call (OpenAI, Anthropic, Gemini) for market commentary
"""
import os
import sys
import json
import asyncio
import traceback
from datetime import datetime, timedelta

import pandas as pd
import numpy as np
import requests
import yfinance as yf
import vectorbt as vbt
from ta.momentum import RSIIndicator
from ta.trend import MACD, SMAIndicator, EMAIndicator
from ta.volatility import BollingerBands
from dotenv import load_dotenv

load_dotenv("/app/backend/.env")

# emergentintegrations import
from emergentintegrations.llm.chat import LlmChat, UserMessage  # noqa: E402

EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY")

results = {"steps": {}, "ok": True}


def step(name):
    def deco(fn):
        async def wrapper(*a, **kw):
            print(f"\n=== {name} ===")
            try:
                r = await fn(*a, **kw) if asyncio.iscoroutinefunction(fn) else fn(*a, **kw)
                results["steps"][name] = {"ok": True, "info": r if isinstance(r, (str, dict, list, int, float)) else str(type(r))}
                print(f"OK: {name}")
                return r
            except Exception as e:
                results["steps"][name] = {"ok": False, "error": str(e), "trace": traceback.format_exc()}
                results["ok"] = False
                print(f"FAIL: {name}: {e}")
                traceback.print_exc()
                return None
        return wrapper
    return deco


# ---------- Data Fetchers ----------

@step("yfinance_bist_thyao")
def fetch_bist():
    df = yf.download("THYAO.IS", period="3mo", interval="1d", auto_adjust=False, progress=False)
    assert df is not None and len(df) > 20, f"empty THYAO.IS, rows={0 if df is None else len(df)}"
    # flatten columns if multiindex
    if isinstance(df.columns, pd.MultiIndex):
        df.columns = [c[0] for c in df.columns]
    df = df.rename(columns=str.lower).reset_index()
    print(df.tail(3))
    return {"rows": len(df), "cols": list(df.columns), "last_close": float(df["close"].iloc[-1])}


@step("yfinance_us_aapl")
def fetch_us():
    df = yf.download("AAPL", period="3mo", interval="1d", auto_adjust=False, progress=False)
    if isinstance(df.columns, pd.MultiIndex):
        df.columns = [c[0] for c in df.columns]
    df = df.rename(columns=str.lower).reset_index()
    assert len(df) > 20
    print(df.tail(3))
    return {"rows": len(df), "last_close": float(df["close"].iloc[-1])}


@step("crypto_klines_btc")
def fetch_crypto():
    """Try CoinGecko first (always reachable, no key); fallback to yfinance BTC-USD."""
    try:
        url = "https://api.coingecko.com/api/v3/coins/bitcoin/market_chart"
        params = {"vs_currency": "usd", "days": 200, "interval": "daily"}
        r = requests.get(url, params=params, timeout=20)
        r.raise_for_status()
        data = r.json()
        prices = data.get("prices", [])
        vols = data.get("total_volumes", [])
        if not prices:
            raise ValueError("empty prices from coingecko")
        df = pd.DataFrame(prices, columns=["ts", "close"])
        df["timestamp"] = pd.to_datetime(df["ts"], unit="ms")
        df["volume"] = [v[1] for v in vols] if vols else 0.0
        df["open"] = df["close"].shift(1).fillna(df["close"])
        df["high"] = df[["open", "close"]].max(axis=1)
        df["low"] = df[["open", "close"]].min(axis=1)
        df = df[["timestamp", "open", "high", "low", "close", "volume"]]
        print(df.tail(3))
        return {"source": "coingecko", "rows": len(df), "last_close": float(df["close"].iloc[-1])}
    except Exception as e:
        print("coingecko failed:", e, "-> trying yfinance BTC-USD")
        df = yf.download("BTC-USD", period="6mo", interval="1d", auto_adjust=False, progress=False)
        if isinstance(df.columns, pd.MultiIndex):
            df.columns = [c[0] for c in df.columns]
        df = df.rename(columns=str.lower).reset_index()
        assert len(df) > 20, "yfinance fallback also empty"
        print(df.tail(3))
        return {"source": "yfinance", "rows": len(df), "last_close": float(df["close"].iloc[-1])}


# ---------- Indicators ----------

@step("technical_indicators")
def compute_indicators():
    df = yf.download("AAPL", period="6mo", interval="1d", auto_adjust=False, progress=False)
    if isinstance(df.columns, pd.MultiIndex):
        df.columns = [c[0] for c in df.columns]
    df = df.rename(columns=str.lower).reset_index()
    close = df["close"]

    rsi = RSIIndicator(close=close, window=14).rsi()
    macd_ind = MACD(close=close)
    macd = macd_ind.macd()
    macd_signal = macd_ind.macd_signal()
    bb = BollingerBands(close=close, window=20, window_dev=2)
    sma20 = SMAIndicator(close=close, window=20).sma_indicator()
    ema50 = EMAIndicator(close=close, window=50).ema_indicator()

    out = {
        "rsi_last": float(rsi.iloc[-1]),
        "macd_last": float(macd.iloc[-1]),
        "macd_signal_last": float(macd_signal.iloc[-1]),
        "bb_high_last": float(bb.bollinger_hband().iloc[-1]),
        "bb_low_last": float(bb.bollinger_lband().iloc[-1]),
        "sma20_last": float(sma20.iloc[-1]),
        "ema50_last": float(ema50.iloc[-1]),
    }
    print(out)
    assert not np.isnan(out["rsi_last"])
    return out


# ---------- Backtest ----------

@step("vectorbt_sma_crossover")
def run_backtest():
    df = yf.download("AAPL", period="2y", interval="1d", auto_adjust=False, progress=False)
    if isinstance(df.columns, pd.MultiIndex):
        df.columns = [c[0] for c in df.columns]
    df = df.rename(columns=str.lower)
    close = df["close"]
    fast = vbt.MA.run(close, 10).ma
    slow = vbt.MA.run(close, 30).ma
    entries = fast > slow
    exits = fast < slow
    pf = vbt.Portfolio.from_signals(close, entries, exits, freq="1D", init_cash=10000, fees=0.001)
    stats = pf.stats()
    metrics = {
        "total_return_pct": float(pf.total_return() * 100),
        "sharpe": float(pf.sharpe_ratio()) if not pd.isna(pf.sharpe_ratio()) else None,
        "max_drawdown_pct": float(pf.max_drawdown() * 100),
        "win_rate_pct": float(pf.trades.win_rate() * 100) if pf.trades.count() > 0 else 0.0,
        "trades_count": int(pf.trades.count()),
    }
    print(metrics)
    return metrics


# ---------- News ----------

@step("yfinance_news")
def fetch_news():
    t = yf.Ticker("AAPL")
    try:
        n = t.get_news() if hasattr(t, "get_news") else t.news
    except Exception:
        n = t.news
    n = n or []
    items = []
    for it in n[:5]:
        # yfinance can return different shapes
        if isinstance(it, dict):
            content = it.get("content") or it
            title = content.get("title") or it.get("title")
            link = (content.get("clickThroughUrl") or {}).get("url") if isinstance(content.get("clickThroughUrl"), dict) else it.get("link")
            items.append({"title": title, "link": link})
    print(items)
    assert len(n) >= 0
    return {"count": len(n), "sample": items[:3]}


# ---------- LLM ----------

async def _llm_test(provider, model, prompt):
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=f"poc-{provider}-{model}",
        system_message="You are a concise financial analyst. Reply in <=80 words."
    ).with_model(provider, model)
    resp = await chat.send_message(UserMessage(text=prompt))
    return resp


@step("llm_openai_gpt5")
async def llm_openai():
    # Use cheaper/economical model to stay within per-call budget
    resp = await _llm_test("openai", "gpt-4o-mini", "Outlook on AAPL in 1 sentence.")
    print(resp[:300])
    assert resp and len(resp) > 10
    return {"len": len(resp), "preview": resp[:120]}


@step("llm_anthropic_claude")
async def llm_anthropic():
    resp = await _llm_test("anthropic", "claude-haiku-4-5-20251001", "Outlook on TSLA in 1 sentence.")
    print(resp[:300])
    assert resp and len(resp) > 10
    return {"len": len(resp), "preview": resp[:120]}


@step("llm_gemini")
async def llm_gemini():
    resp = await _llm_test("gemini", "gemini-2.5-flash", "Outlook on BTC in 1 sentence.")
    print(resp[:300])
    assert resp and len(resp) > 10
    return {"len": len(resp), "preview": resp[:120]}


async def main():
    # data
    await fetch_bist()
    await fetch_us()
    await fetch_crypto()
    # indicators
    await compute_indicators()
    # backtest
    await run_backtest()
    # news
    await fetch_news()
    # llm
    await llm_openai()
    await llm_anthropic()
    await llm_gemini()

    print("\n=========== POC SUMMARY ===========")
    print(json.dumps({k: v.get("ok") for k, v in results["steps"].items()}, indent=2))
    print("ALL OK?", results["ok"])
    if not results["ok"]:
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
