import { useEffect, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { api, fmtPrice, fmtPct, fmtNum, cls, fmtDateShort } from "../lib/api";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";
import { ToggleGroup, ToggleGroupItem } from "../components/ui/toggle-group";
import { Sparkles, Newspaper, Loader2, ExternalLink, Brain } from "lucide-react";
import { CandleChart, SubChart } from "../components/CandleChart";
import { MarketBadge } from "../components/MarketBadge";
import { useApp } from "../state/AppContext";
import { toast } from "sonner";

export default function SymbolPage() {
  const { symbol, market } = useParams();
  const { provider, model, language } = useApp();
  const [quote, setQuote] = useState(null);
  const [candles, setCandles] = useState([]);
  const [ta, setTa] = useState(null);
  const [news, setNews] = useState([]);
  const [interval, setInterval] = useState("1d");
  const [period, setPeriod] = useState("6mo");
  const [overlays, setOverlays] = useState({ sma20: true, sma50: true, sma200: false, bbands: false });
  const [subs, setSubs] = useState({ rsi: true, macd: true });
  const [loading, setLoading] = useState(true);
  const [aiText, setAiText] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    let on = true;
    const load = async () => {
      setLoading(true);
      try {
        const [q, oh, n] = await Promise.all([
          api.get(`/quote`, { params: { symbol, market } }).then(r => r.data).catch(() => null),
          api.get(`/ohlcv`, { params: { symbol, market, interval, period } }).then(r => r.data).catch(() => ({ candles: [] })),
          api.get(`/news`, { params: { symbol, market, limit: 12 } }).then(r => r.data.items || []).catch(() => []),
        ]);
        if (!on) return;
        setQuote(q);
        setCandles(oh.candles || []);
        setNews(n);
        // TA
        const indList = ["rsi", "macd", "bbands", "sma20", "sma50", "sma200"];
        const taR = await api.post(`/ta`, { symbol, market, interval, period, indicators: indList }).then(r => r.data.indicators).catch(() => null);
        if (!on) return;
        setTa(taR);
      } finally {
        if (on) setLoading(false);
      }
    };
    load();
    return () => { on = false; };
  }, [symbol, market, interval, period]);

  // Poll quote every 20s
  useEffect(() => {
    const t = setInterval(() => {
      api.get(`/quote`, { params: { symbol, market } }).then(r => setQuote(r.data)).catch(() => {});
    }, 20000);
    return () => clearInterval(t);
  }, [symbol, market]);

  const chartOverlays = useMemo(() => {
    if (!ta) return {};
    const o = { time: ta.time };
    if (overlays.sma20) o.sma20 = ta.sma20;
    if (overlays.sma50) o.sma50 = ta.sma50;
    if (overlays.sma200) o.sma200 = ta.sma200;
    if (overlays.bbands) { o.bb_upper = ta.bb_upper; o.bb_lower = ta.bb_lower; o.bb_middle = ta.bb_middle; }
    return o;
  }, [ta, overlays]);

  const askAI = async () => {
    setAiLoading(true);
    setAiText("");
    try {
      const r = await api.post(`/ai/analyze`, { symbol, market, provider, model: model || undefined, language });
      setAiText(r.data.analysis || "");
      toast.success("AI analizi tamamlandı");
    } catch (e) {
      toast.error("AI hatası: " + (e.response?.data?.detail || e.message));
    } finally {
      setAiLoading(false);
    }
  };

  const up = (quote?.change_pct || 0) > 0;
  const down = (quote?.change_pct || 0) < 0;

  return (
    <div className="space-y-3" data-testid="page-symbol-detail">
      {/* Header */}
      <div className="flex flex-wrap items-end gap-4 justify-between">
        <div className="flex items-center gap-3 flex-wrap">
          <MarketBadge market={market} className="text-sm py-1 px-2" />
          <div>
            <div className="flex items-baseline gap-3">
              <h1 className="text-3xl font-semibold font-mono tracking-tight">{symbol}</h1>
              <span className="text-sm text-[hsl(var(--fg-2))]">{quote?.name}</span>
            </div>
            <div className="mt-1 flex items-baseline gap-4">
              <span className="text-2xl font-mono tabular">{quote ? fmtPrice(quote.price, market, quote.currency) : "--"}</span>
              <span className={cls("text-base font-mono tabular", up && "text-up", down && "text-down")}>{quote ? fmtPct(quote.change_pct) : "--"}</span>
              <span className={cls("text-sm font-mono tabular text-[hsl(var(--fg-2))]", up && "text-up", down && "text-down")}>
                {quote && quote.change != null ? (quote.change > 0 ? "+" : "") + Number(quote.change).toFixed(2) : ""}
              </span>
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <ToggleGroup type="single" value={period} onValueChange={(v) => v && setPeriod(v)} className="bg-[hsl(var(--bg-2))] rounded-md">
            {["1mo", "3mo", "6mo", "1y", "2y", "5y"].map(p => (
              <ToggleGroupItem key={p} value={p} className="px-2 py-1 text-xs data-[state=on]:bg-[hsl(var(--accent-2))] data-[state=on]:text-white" data-testid={`period-${p}`}>{p}</ToggleGroupItem>
            ))}
          </ToggleGroup>
          <ToggleGroup type="single" value={interval} onValueChange={(v) => v && setInterval(v)} className="bg-[hsl(var(--bg-2))] rounded-md">
            {["1d", "1wk"].map(i => (
              <ToggleGroupItem key={i} value={i} className="px-2 py-1 text-xs data-[state=on]:bg-[hsl(var(--accent-2))] data-[state=on]:text-white" data-testid={`interval-${i}`}>{i}</ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4">
        {/* Main column */}
        <div className="space-y-3">
          <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))] p-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs uppercase tracking-wide text-[hsl(var(--fg-2))]">Göstergeler:</span>
              {[
                { k: "sma20", label: "SMA20", testid: "indicator-toggle-sma20" },
                { k: "sma50", label: "SMA50", testid: "indicator-toggle-sma50" },
                { k: "sma200", label: "SMA200", testid: "indicator-toggle-sma200" },
                { k: "bbands", label: "Bollinger", testid: "indicator-toggle-bollinger" },
              ].map((it) => (
                <button
                  key={it.k}
                  data-testid={it.testid}
                  onClick={() => setOverlays((o) => ({ ...o, [it.k]: !o[it.k] }))}
                  className={cls(
                    "px-2 py-1 rounded-md text-xs font-mono border",
                    overlays[it.k] ? "bg-[hsl(var(--accent-2))] text-white border-[hsl(var(--accent-1))]" : "bg-[hsl(var(--bg-2))] text-[hsl(var(--fg-1))] border-[hsl(var(--border-0))]"
                  )}
                >{it.label}</button>
              ))}
              <span className="text-xs uppercase tracking-wide text-[hsl(var(--fg-2))] ml-4">Alt panel:</span>
              {[
                { k: "rsi", label: "RSI", testid: "indicator-toggle-rsi" },
                { k: "macd", label: "MACD", testid: "indicator-toggle-macd" },
              ].map((it) => (
                <button
                  key={it.k}
                  data-testid={it.testid}
                  onClick={() => setSubs((o) => ({ ...o, [it.k]: !o[it.k] }))}
                  className={cls(
                    "px-2 py-1 rounded-md text-xs font-mono border",
                    subs[it.k] ? "bg-[hsl(var(--accent-2))] text-white border-[hsl(var(--accent-1))]" : "bg-[hsl(var(--bg-2))] text-[hsl(var(--fg-1))] border-[hsl(var(--border-0))]"
                  )}
                >{it.label}</button>
              ))}
            </div>
            <div className="mt-3">
              {loading ? (
                <div className="h-[380px] flex items-center justify-center text-[hsl(var(--fg-2))]"><Loader2 className="h-5 w-5 animate-spin mr-2" /> Yükleniyor...</div>
              ) : (
                <CandleChart candles={candles} overlays={chartOverlays} height={400} />
              )}
            </div>
            {ta && subs.rsi && ta.rsi && (
              <div className="mt-2">
                <div className="text-[10px] uppercase tracking-wide text-[hsl(var(--fg-2))] mb-1 font-mono">RSI(14)</div>
                <SubChart time={ta.time} series={[ta.rsi]} colors={["#67e8f9"]} height={110} />
              </div>
            )}
            {ta && subs.macd && ta.macd && (
              <div className="mt-2">
                <div className="text-[10px] uppercase tracking-wide text-[hsl(var(--fg-2))] mb-1 font-mono">MACD(12/26/9)</div>
                <SubChart time={ta.time} series={[ta.macd, ta.macd_signal]} colors={["#a78bfa", "#fbbf24"]} height={120} />
              </div>
            )}
          </Card>

          {/* OHLC strip */}
          <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))] p-3 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-sm">
            {[["Açılış", quote?.open], ["Yüksek", quote?.high], ["Düşük", quote?.low], ["Önceki", quote?.prev_close], ["Hacim", quote?.volume], ["Para Birimi", quote?.currency]].map(([k, v], i) => (
              <div key={i} className="flex flex-col gap-0.5">
                <div className="text-[10px] uppercase tracking-wide text-[hsl(var(--fg-2))]">{k}</div>
                <div className="font-mono tabular">{k === "Para Birimi" ? (v || "--") : (k === "Hacim" ? fmtNum(v) : fmtPrice(v, market, quote?.currency))}</div>
              </div>
            ))}
          </Card>
        </div>

        {/* Right rail */}
        <div className="space-y-3">
          <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))] p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2"><Brain className="h-4 w-4 text-[hsl(var(--accent-1))]" /><div className="text-xs font-semibold uppercase tracking-wide text-[hsl(var(--fg-2))]">AI Yorumu</div></div>
              <Button size="sm" onClick={askAI} disabled={aiLoading} data-testid="ai-analyze-button" className="bg-[hsl(var(--accent-2))] hover:bg-[hsl(var(--accent-0))] text-white">
                {aiLoading ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-2" /> : <Sparkles className="h-3.5 w-3.5 mr-2" />}
                Analiz et
              </Button>
            </div>
            {!aiText && !aiLoading && <div className="text-xs text-[hsl(var(--fg-2))]">"Analiz et" diyerek sembol hakkında yapay zeka yorumu al.</div>}
            {aiText && (
              <div data-testid="ai-analysis-output" className="text-sm whitespace-pre-wrap leading-6 text-[hsl(var(--fg-1))] max-h-[420px] overflow-auto">{aiText}</div>
            )}
          </Card>

          <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))] p-3" data-testid="symbol-news-feed">
            <div className="flex items-center gap-2 mb-2"><Newspaper className="h-4 w-4" /><div className="text-xs font-semibold uppercase tracking-wide text-[hsl(var(--fg-2))]">Haberler</div></div>
            <div className="space-y-2 max-h-[480px] overflow-auto pr-1">
              {news.length === 0 && <div className="text-xs text-[hsl(var(--fg-2))]">Haber bulunamadı.</div>}
              {news.map((n, i) => (
                <a key={i} href={n.link || "#"} target="_blank" rel="noreferrer" className="block rounded-md p-2 hover:bg-[hsl(var(--bg-3))] border border-transparent hover:border-[hsl(var(--border-0))]">
                  <div className="text-sm font-medium leading-snug">{n.title}</div>
                  <div className="mt-1 flex items-center justify-between gap-2">
                    <div className="text-[10px] font-mono text-[hsl(var(--fg-2))]">{n.publisher || ""}{n.published_at ? " • " + fmtDateShort(n.published_at) : ""}</div>
                    {n.link && <ExternalLink className="h-3 w-3 text-[hsl(var(--fg-2))]" />}
                  </div>
                </a>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
