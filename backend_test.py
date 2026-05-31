"""
Comprehensive backend API tests for Finasist Financial Assistant
Tests all endpoints: symbols, quotes, OHLCV, news, movers, TA, backtest, AI, watchlists, portfolio, alerts
"""
import requests
import sys
import time
from datetime import datetime

BASE_URL = "https://crypto-trading-47.preview.emergentagent.com/api"

class FinasistAPITester:
    def __init__(self):
        self.tests_run = 0
        self.tests_passed = 0
        self.tests_failed = 0
        self.failed_tests = []
        
    def test(self, name, fn):
        """Run a single test"""
        self.tests_run += 1
        print(f"\n{'='*60}")
        print(f"🔍 Test {self.tests_run}: {name}")
        print(f"{'='*60}")
        try:
            fn()
            self.tests_passed += 1
            print(f"✅ PASSED: {name}")
            return True
        except AssertionError as e:
            self.tests_failed += 1
            self.failed_tests.append({"name": name, "error": str(e)})
            print(f"❌ FAILED: {name}")
            print(f"   Error: {e}")
            return False
        except Exception as e:
            self.tests_failed += 1
            self.failed_tests.append({"name": name, "error": str(e)})
            print(f"❌ ERROR: {name}")
            print(f"   Exception: {e}")
            return False
    
    def summary(self):
        """Print test summary"""
        print(f"\n{'='*60}")
        print(f"📊 TEST SUMMARY")
        print(f"{'='*60}")
        print(f"Total Tests: {self.tests_run}")
        print(f"✅ Passed: {self.tests_passed}")
        print(f"❌ Failed: {self.tests_failed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        if self.failed_tests:
            print(f"\n{'='*60}")
            print(f"❌ FAILED TESTS DETAILS:")
            print(f"{'='*60}")
            for i, test in enumerate(self.failed_tests, 1):
                print(f"{i}. {test['name']}")
                print(f"   Error: {test['error']}")
        
        return 0 if self.tests_failed == 0 else 1

# Initialize tester
tester = FinasistAPITester()

# ========== SYMBOL TESTS ==========
def test_symbols_popular():
    """Test GET /api/symbols/popular returns BIST/US/CRYPTO lists"""
    r = requests.get(f"{BASE_URL}/symbols/popular", timeout=10)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    data = r.json()
    assert "bist" in data, "Missing 'bist' in response"
    assert "us" in data, "Missing 'us' in response"
    assert "crypto" in data, "Missing 'crypto' in response"
    assert len(data["bist"]) > 0, "BIST list is empty"
    assert len(data["us"]) > 0, "US list is empty"
    assert len(data["crypto"]) > 0, "CRYPTO list is empty"
    print(f"   ✓ BIST symbols: {len(data['bist'])}")
    print(f"   ✓ US symbols: {len(data['us'])}")
    print(f"   ✓ CRYPTO symbols: {len(data['crypto'])}")

def test_symbols_search_bist():
    """Test GET /api/symbols/search?q=THY returns BIST THYAO"""
    r = requests.get(f"{BASE_URL}/symbols/search", params={"q": "THY"}, timeout=10)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    data = r.json()
    assert "results" in data, "Missing 'results' in response"
    assert len(data["results"]) > 0, "No results found for THY"
    thyao = next((s for s in data["results"] if s["symbol"] == "THYAO"), None)
    assert thyao is not None, "THYAO not found in search results"
    assert thyao["market"] == "BIST", f"Expected market BIST, got {thyao['market']}"
    print(f"   ✓ Found THYAO: {thyao['name']}")

# ========== QUOTE TESTS ==========
def test_quote_us():
    """Test GET /api/quote?symbol=AAPL&market=US returns price/change"""
    r = requests.get(f"{BASE_URL}/quote", params={"symbol": "AAPL", "market": "US"}, timeout=10)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    data = r.json()
    assert data["symbol"] == "AAPL", f"Expected symbol AAPL, got {data.get('symbol')}"
    assert data["market"] == "US", f"Expected market US, got {data.get('market')}"
    assert "price" in data, "Missing 'price' in response"
    assert "change_pct" in data, "Missing 'change_pct' in response"
    print(f"   ✓ AAPL price: {data.get('price')} {data.get('currency')}")
    print(f"   ✓ Change: {data.get('change_pct')}%")

def test_quote_bist():
    """Test GET /api/quote?symbol=THYAO&market=BIST returns TRY price"""
    r = requests.get(f"{BASE_URL}/quote", params={"symbol": "THYAO", "market": "BIST"}, timeout=10)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    data = r.json()
    assert data["symbol"] == "THYAO", f"Expected symbol THYAO, got {data.get('symbol')}"
    assert data["market"] == "BIST", f"Expected market BIST, got {data.get('market')}"
    assert data.get("currency") == "TRY", f"Expected currency TRY, got {data.get('currency')}"
    print(f"   ✓ THYAO price: {data.get('price')} {data.get('currency')}")

def test_quote_crypto():
    """Test GET /api/quote?symbol=BTC&market=CRYPTO returns USD price"""
    r = requests.get(f"{BASE_URL}/quote", params={"symbol": "BTC", "market": "CRYPTO"}, timeout=10)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    data = r.json()
    assert data["symbol"] == "BTC", f"Expected symbol BTC, got {data.get('symbol')}"
    assert data["market"] == "CRYPTO", f"Expected market CRYPTO, got {data.get('market')}"
    assert data.get("currency") == "USD", f"Expected currency USD, got {data.get('currency')}"
    print(f"   ✓ BTC price: {data.get('price')} {data.get('currency')}")

# ========== OHLCV TESTS ==========
def test_ohlcv():
    """Test GET /api/ohlcv?symbol=AAPL&market=US&period=3mo returns candles array"""
    r = requests.get(f"{BASE_URL}/ohlcv", params={"symbol": "AAPL", "market": "US", "period": "3mo", "interval": "1d"}, timeout=15)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    data = r.json()
    assert "candles" in data, "Missing 'candles' in response"
    assert len(data["candles"]) > 0, "Candles array is empty"
    candle = data["candles"][0]
    assert "time" in candle, "Missing 'time' in candle"
    assert "open" in candle, "Missing 'open' in candle"
    assert "high" in candle, "Missing 'high' in candle"
    assert "low" in candle, "Missing 'low' in candle"
    assert "close" in candle, "Missing 'close' in candle"
    print(f"   ✓ Received {len(data['candles'])} candles")
    print(f"   ✓ First candle: O={candle['open']}, H={candle['high']}, L={candle['low']}, C={candle['close']}")

# ========== NEWS TESTS ==========
def test_news():
    """Test GET /api/news?symbol=AAPL&market=US returns news items"""
    r = requests.get(f"{BASE_URL}/news", params={"symbol": "AAPL", "market": "US", "limit": 10}, timeout=15)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    data = r.json()
    assert "items" in data, "Missing 'items' in response"
    # News might be empty, so just check structure
    if len(data["items"]) > 0:
        news = data["items"][0]
        assert "title" in news, "Missing 'title' in news item"
        print(f"   ✓ Received {len(data['items'])} news items")
        print(f"   ✓ First news: {news.get('title', '')[:60]}...")
    else:
        print(f"   ⚠ No news items returned (this is OK, news may not be available)")

# ========== MOVERS TESTS ==========
def test_movers_us():
    """Test GET /api/markets/movers?market=US returns gainers/losers/active"""
    r = requests.get(f"{BASE_URL}/markets/movers", params={"market": "US"}, timeout=20)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    data = r.json()
    assert "gainers" in data, "Missing 'gainers' in response"
    assert "losers" in data, "Missing 'losers' in response"
    assert "active" in data, "Missing 'active' in response"
    assert "all" in data, "Missing 'all' in response"
    print(f"   ✓ Gainers: {len(data['gainers'])}")
    print(f"   ✓ Losers: {len(data['losers'])}")
    print(f"   ✓ Active: {len(data['active'])}")
    print(f"   ✓ All symbols: {len(data['all'])}")

# ========== TECHNICAL ANALYSIS TESTS ==========
def test_ta():
    """Test POST /api/ta with rsi+macd+bbands returns indicator series"""
    payload = {
        "symbol": "AAPL",
        "market": "US",
        "interval": "1d",
        "period": "6mo",
        "indicators": ["rsi", "macd", "bbands"]
    }
    r = requests.post(f"{BASE_URL}/ta", json=payload, timeout=15)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    data = r.json()
    assert "indicators" in data, "Missing 'indicators' in response"
    indicators = data["indicators"]
    assert "rsi" in indicators, "Missing 'rsi' in indicators"
    assert "macd" in indicators, "Missing 'macd' in indicators"
    assert "bb_upper" in indicators, "Missing 'bb_upper' in indicators"
    assert len(indicators["rsi"]) > 0, "RSI array is empty"
    print(f"   ✓ RSI values: {len(indicators['rsi'])}")
    print(f"   ✓ MACD values: {len(indicators['macd'])}")
    print(f"   ✓ Bollinger Bands: upper={len(indicators['bb_upper'])}, lower={len(indicators['bb_lower'])}")

# ========== BACKTEST TESTS ==========
def test_backtest_sma_crossover():
    """Test POST /api/backtest sma_crossover on AAPL returns metrics + equity_curve + trades"""
    payload = {
        "symbol": "AAPL",
        "market": "US",
        "interval": "1d",
        "period": "2y",
        "strategy": "sma_crossover",
        "params": {"fast": 10, "slow": 30},
        "init_cash": 10000.0,
        "fees": 0.001
    }
    r = requests.post(f"{BASE_URL}/backtest", json=payload, timeout=30)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    data = r.json()
    assert "metrics" in data, "Missing 'metrics' in response"
    assert "equity_curve" in data, "Missing 'equity_curve' in response"
    assert "trades" in data, "Missing 'trades' in response"
    metrics = data["metrics"]
    assert "total_return_pct" in metrics, "Missing 'total_return_pct' in metrics"
    assert "sharpe" in metrics, "Missing 'sharpe' in metrics"
    assert "trades_count" in metrics, "Missing 'trades_count' in metrics"
    print(f"   ✓ Total Return: {metrics.get('total_return_pct')}%")
    print(f"   ✓ Sharpe: {metrics.get('sharpe')}")
    print(f"   ✓ Trades: {metrics.get('trades_count')}")
    print(f"   ✓ Equity curve points: {len(data['equity_curve'])}")

def test_backtest_rsi_mean_reversion():
    """Test POST /api/backtest rsi_mean_reversion returns valid metrics"""
    payload = {
        "symbol": "AAPL",
        "market": "US",
        "interval": "1d",
        "period": "1y",
        "strategy": "rsi_mean_reversion",
        "params": {"length": 14, "buy_below": 30, "sell_above": 70},
        "init_cash": 10000.0,
        "fees": 0.001
    }
    r = requests.post(f"{BASE_URL}/backtest", json=payload, timeout=30)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    data = r.json()
    assert "metrics" in data, "Missing 'metrics' in response"
    metrics = data["metrics"]
    assert "total_return_pct" in metrics, "Missing 'total_return_pct' in metrics"
    print(f"   ✓ RSI Strategy Total Return: {metrics.get('total_return_pct')}%")
    print(f"   ✓ Trades: {metrics.get('trades_count')}")

# ========== AI TESTS ==========
def test_ai_models():
    """Test GET /api/ai/models returns providers + defaults"""
    r = requests.get(f"{BASE_URL}/ai/models", timeout=10)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}"
    data = r.json()
    assert "providers" in data, "Missing 'providers' in response"
    assert "defaults" in data, "Missing 'defaults' in response"
    assert "openai" in data["providers"], "Missing 'openai' in providers"
    assert "gemini" in data["providers"], "Missing 'gemini' in providers"
    print(f"   ✓ Providers: {list(data['providers'].keys())}")
    print(f"   ✓ Defaults: {data['defaults']}")

def test_ai_analyze_gemini():
    """Test POST /api/ai/analyze with provider=gemini returns analysis text"""
    payload = {
        "symbol": "AAPL",
        "market": "US",
        "provider": "gemini",
        "model": "gemini-2.5-flash",
        "language": "tr"
    }
    r = requests.post(f"{BASE_URL}/ai/analyze", json=payload, timeout=45)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
    data = r.json()
    assert "analysis" in data, "Missing 'analysis' in response"
    assert len(data["analysis"]) > 0, "Analysis text is empty"
    print(f"   ✓ Analysis length: {len(data['analysis'])} chars")
    print(f"   ✓ Provider used: {data.get('provider')}")
    print(f"   ✓ Model used: {data.get('model')}")
    print(f"   ✓ Analysis preview: {data['analysis'][:100]}...")

def test_ai_chat_gemini():
    """Test POST /api/ai/chat persists messages and returns reply (using gemini)"""
    session_id = f"test-session-{int(time.time())}"
    payload = {
        "session_id": session_id,
        "message": "AAPL hakkında kısa bir yorum yap",
        "provider": "gemini",
        "model": "gemini-2.5-flash",
        "language": "tr"
    }
    r = requests.post(f"{BASE_URL}/ai/chat", json=payload, timeout=45)
    assert r.status_code == 200, f"Expected 200, got {r.status_code}: {r.text}"
    data = r.json()
    assert "reply" in data, "Missing 'reply' in response"
    assert len(data["reply"]) > 0, "Reply text is empty"
    print(f"   ✓ Reply length: {len(data['reply'])} chars")
    print(f"   ✓ Reply preview: {data['reply'][:100]}...")
    
    # Verify message was persisted
    r2 = requests.get(f"{BASE_URL}/ai/sessions/{session_id}/messages", timeout=10)
    assert r2.status_code == 200, f"Expected 200, got {r2.status_code}"
    messages = r2.json()["messages"]
    assert len(messages) >= 2, f"Expected at least 2 messages, got {len(messages)}"
    print(f"   ✓ Messages persisted: {len(messages)}")

# ========== WATCHLIST TESTS ==========
def test_watchlist_crud():
    """Test Watchlist CRUD: create -> list -> patch (add symbol) -> delete"""
    # Create
    create_payload = {"name": f"Test Watchlist {int(time.time())}", "symbols": []}
    r = requests.post(f"{BASE_URL}/watchlists", json=create_payload, timeout=10)
    assert r.status_code == 200, f"Create failed: {r.status_code}"
    wl = r.json()
    wl_id = wl["id"]
    print(f"   ✓ Created watchlist: {wl['name']} (id={wl_id})")
    
    # List
    r = requests.get(f"{BASE_URL}/watchlists", timeout=10)
    assert r.status_code == 200, f"List failed: {r.status_code}"
    items = r.json()["items"]
    assert any(w["id"] == wl_id for w in items), "Created watchlist not found in list"
    print(f"   ✓ Listed watchlists: {len(items)}")
    
    # Patch (add symbol)
    patch_payload = {"symbols": [{"symbol": "AAPL", "market": "US"}]}
    r = requests.patch(f"{BASE_URL}/watchlists/{wl_id}", json=patch_payload, timeout=10)
    assert r.status_code == 200, f"Patch failed: {r.status_code}"
    updated = r.json()
    assert len(updated["symbols"]) == 1, f"Expected 1 symbol, got {len(updated['symbols'])}"
    assert updated["symbols"][0]["symbol"] == "AAPL", "Symbol not added correctly"
    print(f"   ✓ Added symbol AAPL to watchlist")
    
    # Delete
    r = requests.delete(f"{BASE_URL}/watchlists/{wl_id}", timeout=10)
    assert r.status_code == 200, f"Delete failed: {r.status_code}"
    print(f"   ✓ Deleted watchlist")

# ========== PORTFOLIO TESTS ==========
def test_portfolio_crud():
    """Test Portfolio CRUD: POST add position -> GET /api/portfolio returns positions with live P&L and summary"""
    # Add position
    position_payload = {
        "symbol": "AAPL",
        "market": "US",
        "quantity": 5,
        "avg_price": 200,
        "notes": "Test position"
    }
    r = requests.post(f"{BASE_URL}/portfolio", json=position_payload, timeout=10)
    assert r.status_code == 200, f"Add position failed: {r.status_code}"
    pos = r.json()
    pos_id = pos["id"]
    print(f"   ✓ Added position: {pos['symbol']} x{pos['quantity']} @ ${pos['avg_price']}")
    
    # Get portfolio with live P&L
    r = requests.get(f"{BASE_URL}/portfolio", timeout=15)
    assert r.status_code == 200, f"Get portfolio failed: {r.status_code}"
    data = r.json()
    assert "positions" in data, "Missing 'positions' in response"
    assert "summary" in data, "Missing 'summary' in response"
    positions = data["positions"]
    assert len(positions) > 0, "No positions returned"
    
    # Find our position
    our_pos = next((p for p in positions if p["id"] == pos_id), None)
    assert our_pos is not None, "Our position not found"
    assert "last_price" in our_pos, "Missing 'last_price' in position"
    assert "value" in our_pos, "Missing 'value' in position"
    assert "pnl" in our_pos, "Missing 'pnl' in position"
    assert "pnl_pct" in our_pos, "Missing 'pnl_pct' in position"
    print(f"   ✓ Position with live P&L: last_price=${our_pos['last_price']}, value=${our_pos['value']:.2f}, pnl=${our_pos['pnl']:.2f} ({our_pos['pnl_pct']:.2f}%)")
    
    # Check summary
    summary = data["summary"]
    assert "total_value" in summary, "Missing 'total_value' in summary"
    assert "total_pnl" in summary, "Missing 'total_pnl' in summary"
    print(f"   ✓ Portfolio summary: total_value=${summary['total_value']:.2f}, total_pnl=${summary['total_pnl']:.2f}")
    
    # Delete position
    r = requests.delete(f"{BASE_URL}/portfolio/{pos_id}", timeout=10)
    assert r.status_code == 200, f"Delete position failed: {r.status_code}"
    print(f"   ✓ Deleted position")

# ========== ALERTS TESTS ==========
def test_alerts_crud():
    """Test Alerts: POST create -> GET list -> POST /api/alerts/evaluate (price_above with low threshold should trigger) -> delete"""
    # Create alert with very low threshold (should trigger)
    alert_payload = {
        "symbol": "AAPL",
        "market": "US",
        "condition": "price_above",
        "threshold": 1.0,  # Very low threshold, should trigger
        "note": "Test alert"
    }
    r = requests.post(f"{BASE_URL}/alerts", json=alert_payload, timeout=10)
    assert r.status_code == 200, f"Create alert failed: {r.status_code}"
    alert = r.json()
    alert_id = alert["id"]
    print(f"   ✓ Created alert: {alert['symbol']} {alert['condition']} {alert['threshold']}")
    
    # List alerts
    r = requests.get(f"{BASE_URL}/alerts", timeout=10)
    assert r.status_code == 200, f"List alerts failed: {r.status_code}"
    items = r.json()["items"]
    assert any(a["id"] == alert_id for a in items), "Created alert not found in list"
    print(f"   ✓ Listed alerts: {len(items)}")
    
    # Evaluate alerts
    r = requests.post(f"{BASE_URL}/alerts/evaluate", timeout=20)
    assert r.status_code == 200, f"Evaluate alerts failed: {r.status_code}"
    result = r.json()
    assert "triggered" in result, "Missing 'triggered' in response"
    assert "checked" in result, "Missing 'checked' in response"
    print(f"   ✓ Evaluated {result['checked']} alerts, {len(result['triggered'])} triggered")
    
    # Check if our alert was triggered
    r = requests.get(f"{BASE_URL}/alerts", timeout=10)
    items = r.json()["items"]
    our_alert = next((a for a in items if a["id"] == alert_id), None)
    if our_alert:
        print(f"   ✓ Alert status: {our_alert['status']}")
        if our_alert['status'] == 'triggered':
            print(f"   ✓ Alert triggered successfully at price: {our_alert.get('last_price')}")
    
    # Delete alert
    r = requests.delete(f"{BASE_URL}/alerts/{alert_id}", timeout=10)
    assert r.status_code == 200, f"Delete alert failed: {r.status_code}"
    print(f"   ✓ Deleted alert")

# ========== RUN ALL TESTS ==========
print(f"\n{'#'*60}")
print(f"# FINASIST API BACKEND TESTS")
print(f"# Base URL: {BASE_URL}")
print(f"# Started: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
print(f"{'#'*60}\n")

# Symbol tests
tester.test("GET /api/symbols/popular", test_symbols_popular)
tester.test("GET /api/symbols/search (BIST THYAO)", test_symbols_search_bist)

# Quote tests
tester.test("GET /api/quote (US AAPL)", test_quote_us)
tester.test("GET /api/quote (BIST THYAO)", test_quote_bist)
tester.test("GET /api/quote (CRYPTO BTC)", test_quote_crypto)

# OHLCV tests
tester.test("GET /api/ohlcv (AAPL 3mo)", test_ohlcv)

# News tests
tester.test("GET /api/news (AAPL)", test_news)

# Movers tests
tester.test("GET /api/markets/movers (US)", test_movers_us)

# Technical Analysis tests
tester.test("POST /api/ta (RSI+MACD+BBands)", test_ta)

# Backtest tests
tester.test("POST /api/backtest (SMA Crossover)", test_backtest_sma_crossover)
tester.test("POST /api/backtest (RSI Mean Reversion)", test_backtest_rsi_mean_reversion)

# AI tests
tester.test("GET /api/ai/models", test_ai_models)
tester.test("POST /api/ai/analyze (Gemini)", test_ai_analyze_gemini)
tester.test("POST /api/ai/chat (Gemini)", test_ai_chat_gemini)

# Watchlist tests
tester.test("Watchlist CRUD (create/list/patch/delete)", test_watchlist_crud)

# Portfolio tests
tester.test("Portfolio CRUD (add/get with P&L/delete)", test_portfolio_crud)

# Alerts tests
tester.test("Alerts CRUD (create/list/evaluate/delete)", test_alerts_crud)

# Print summary and exit
sys.exit(tester.summary())
