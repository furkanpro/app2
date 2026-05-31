import { useState } from "react";
import { api, fmtPct, fmtNum, cls } from "../lib/api";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Loader2, Play, BarChart3 } from "lucide-react";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, AreaChart, Area, CartesianGrid } from "recharts";
import { MarketBadge } from "../components/MarketBadge";
import { toast } from "sonner";

const STRATS = [
  { id: "sma_crossover", label: "SMA Crossover (Hareketli Ortalama Kesişimi)", params: [
    { k: "fast", label: "Hızlı SMA", default: 10, type: "number" },
    { k: "slow", label: "Yavaş SMA", default: 30, type: "number" },
  ]},
  { id: "rsi_mean_reversion", label: "RSI Mean Reversion", params: [
    { k: "length", label: "RSI Periyodu", default: 14, type: "number" },
    { k: "buy_below", label: "Al eşiği (altında)", default: 30, type: "number" },
    { k: "sell_above", label: "Sat eşiği (üstünde)", default: 70, type: "number" },
  ]},
  { id: "macd", label: "MACD Sinyal Kesişimi", params: [
    { k: "fast", label: "Hızlı", default: 12, type: "number" },
    { k: "slow", label: "Yavaş", default: 26, type: "number" },
    { k: "signal", label: "Sinyal", default: 9, type: "number" },
  ]},
];

export default function BacktesterPage() {
  const [symbol, setSymbol] = useState("AAPL");
  const [market, setMarket] = useState("US");
  const [period, setPeriod] = useState("2y");
  const [interval, setInterval] = useState("1d");
  const [stratId, setStratId] = useState("sma_crossover");
  const [initCash, setInitCash] = useState(10000);
  const [fees, setFees] = useState(0.1);
  const strat = STRATS.find(s => s.id === stratId);
  const [params, setParams] = useState(() => Object.fromEntries(STRATS.find(s => s.id === "sma_crossover").params.map(p => [p.k, p.default])));
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);

  const onStratChange = (id) => {
    setStratId(id);
    const s = STRATS.find(x => x.id === id);
    setParams(Object.fromEntries(s.params.map(p => [p.k, p.default])));
  };

  const run = async () => {
    setRunning(true);
    setResult(null);
    try {
      const r = await api.post(`/backtest`, {
        symbol, market, interval, period,
        strategy: stratId, params,
        init_cash: Number(initCash), fees: Number(fees) / 100,
      });
      setResult(r.data);
      toast.success("Geri test tamamlandı");
    } catch (e) {
      toast.error("Hata: " + (e.response?.data?.detail || e.message));
    } finally {
      setRunning(false);
    }
  };

  const equity = (result?.equity_curve || []).map(p => ({ time: new Date(p.time * 1000).toLocaleDateString("tr-TR"), value: p.value }));
  const drawdown = (result?.drawdown || []).map(p => ({ time: new Date(p.time * 1000).toLocaleDateString("tr-TR"), value: p.value }));

  return (
    <div className="space-y-4" data-testid="page-backtester">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Geri Test</h1>
          <p className="text-sm text-[hsl(var(--fg-2))]">vectorbt motoru ile strateji geri testi</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-4">
        <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))] p-4 space-y-3">
          <div className="text-xs uppercase tracking-wide text-[hsl(var(--fg-2))] font-semibold">Strateji</div>
          <Select value={stratId} onValueChange={onStratChange}>
            <SelectTrigger className="bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))]" data-testid="backtester-strategy-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STRATS.map(s => <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>)}
            </SelectContent>
          </Select>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs">Sembol</Label>
              <Input value={symbol} onChange={e => setSymbol(e.target.value.toUpperCase())} className="bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))] font-mono" data-testid="bt-symbol" />
            </div>
            <div>
              <Label className="text-xs">Piyasa</Label>
              <Select value={market} onValueChange={setMarket}>
                <SelectTrigger className="bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))]" data-testid="bt-market"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="US">ABD</SelectItem>
                  <SelectItem value="BIST">BIST</SelectItem>
                  <SelectItem value="CRYPTO">Kripto</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Periyot</Label>
              <Select value={period} onValueChange={setPeriod}>
                <SelectTrigger className="bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {["3mo", "6mo", "1y", "2y", "5y"].map(p => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Aralık</Label>
              <Select value={interval} onValueChange={setInterval}>
                <SelectTrigger className="bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))]"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1d">Günlük</SelectItem>
                  <SelectItem value="1wk">Haftalık</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs">Başlangıç sermayesi</Label>
              <Input type="number" value={initCash} onChange={e => setInitCash(e.target.value)} className="bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))] font-mono" data-testid="bt-cash" />
            </div>
            <div>
              <Label className="text-xs">Komisyon %</Label>
              <Input type="number" value={fees} onChange={e => setFees(e.target.value)} step="0.01" className="bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))] font-mono" data-testid="bt-fees" />
            </div>
          </div>

          <div className="pt-2 border-t border-[hsl(var(--border-0))]">
            <div className="text-xs uppercase tracking-wide text-[hsl(var(--fg-2))] font-semibold mb-2">Parametreler</div>
            <div className="grid grid-cols-2 gap-2">
              {strat.params.map(p => (
                <div key={p.k}>
                  <Label className="text-xs">{p.label}</Label>
                  <Input
                    type="number"
                    value={params[p.k] ?? p.default}
                    onChange={(e) => setParams({ ...params, [p.k]: Number(e.target.value) })}
                    className="bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))] font-mono"
                    data-testid={`backtester-parameter-input-${p.k}`}
                  />
                </div>
              ))}
            </div>
          </div>

          <Button onClick={run} disabled={running} className="w-full bg-[hsl(var(--accent-0))] hover:bg-[hsl(var(--accent-1))] text-black" data-testid="backtester-run-button">
            {running ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Play className="h-4 w-4 mr-2" />}
            Geri Test Çalıştır
          </Button>
        </Card>

        <div className="space-y-3">
          {!result && !running && (
            <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))] p-8 text-center text-[hsl(var(--fg-2))]">
              <BarChart3 className="h-8 w-8 mx-auto mb-3 opacity-50" />
              Stratejini seç, parametreleri ayarla ve “Geri Test Çalıştır” butonuna tıkla.
            </Card>
          )}
          {running && (
            <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))] p-8 text-center text-[hsl(var(--fg-2))]">
              <Loader2 className="h-8 w-8 mx-auto mb-3 animate-spin" />
              Hesaplanıyor...
            </Card>
          )}
          {result && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3" data-testid="backtest-metrics">
                <Metric label="Toplam Getiri" value={fmtPct(result.metrics.total_return_pct)} color={result.metrics.total_return_pct > 0 ? "up" : "down"} />
                <Metric label="Alı-Tut Getirisi" value={fmtPct(result.metrics.buy_hold_return_pct)} />
                <Metric label="Sharpe" value={result.metrics.sharpe != null ? Number(result.metrics.sharpe).toFixed(2) : "--"} />
                <Metric label="Max Drawdown" value={fmtPct(result.metrics.max_drawdown_pct)} color="down" />
                <Metric label="Kazanma Oranı" value={fmtPct(result.metrics.win_rate_pct)} />
                <Metric label="İşlem Sayısı" value={result.metrics.trades_count} />
                <Metric label="Başlangıç" value={"$" + fmtNum(result.metrics.init_cash)} />
                <Metric label="Final" value={"$" + fmtNum(result.metrics.final_value)} />
              </div>

              <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))] p-3" data-testid="backtest-equity-curve">
                <div className="text-xs uppercase tracking-wide text-[hsl(var(--fg-2))] font-semibold mb-2">Sermaye Eğrisi</div>
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={equity}>
                    <CartesianGrid stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#9ca3af" }} />
                    <YAxis tick={{ fontSize: 10, fill: "#9ca3af" }} domain={["auto", "auto"]} />
                    <Tooltip contentStyle={{ background: "#10141b", border: "1px solid #232a36", fontSize: 12 }} />
                    <Line type="monotone" dataKey="value" stroke="#26d07c" strokeWidth={1.6} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </Card>

              <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))] p-3" data-testid="backtest-drawdown-chart">
                <div className="text-xs uppercase tracking-wide text-[hsl(var(--fg-2))] font-semibold mb-2">Drawdown</div>
                <ResponsiveContainer width="100%" height={160}>
                  <AreaChart data={drawdown}>
                    <CartesianGrid stroke="rgba(255,255,255,0.05)" />
                    <XAxis dataKey="time" tick={{ fontSize: 10, fill: "#9ca3af" }} />
                    <YAxis tick={{ fontSize: 10, fill: "#9ca3af" }} />
                    <Tooltip contentStyle={{ background: "#10141b", border: "1px solid #232a36", fontSize: 12 }} />
                    <Area dataKey="value" stroke="#e85a4f" fill="rgba(232,90,79,0.25)" />
                  </AreaChart>
                </ResponsiveContainer>
              </Card>

              <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))]" data-testid="backtest-trades-table">
                <div className="px-3 py-2 border-b border-[hsl(var(--border-0))]">
                  <div className="text-xs uppercase tracking-wide text-[hsl(var(--fg-2))] font-semibold">İşlemler ({result.trades.length})</div>
                </div>
                <div className="max-h-[360px] overflow-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="text-[10px] uppercase text-[hsl(var(--fg-2))] sticky top-0 bg-[hsl(var(--bg-1))]">
                        <th className="text-left px-3 py-2">Giriş</th>
                        <th className="text-left px-3 py-2">Çıkış</th>
                        <th className="text-right px-3 py-2">Boyut</th>
                        <th className="text-right px-3 py-2">Giriş $</th>
                        <th className="text-right px-3 py-2">Çıkış $</th>
                        <th className="text-right px-3 py-2">PnL</th>
                        <th className="text-right px-3 py-2">Getiri</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.trades.map((t, i) => (
                        <tr key={i} className="border-b border-[hsl(var(--border-0))]/50 hover:bg-[hsl(var(--bg-3))]">
                          <td className="px-3 py-1.5 font-mono">{(t.entry_time || "").slice(0, 10)}</td>
                          <td className="px-3 py-1.5 font-mono">{(t.exit_time || "").slice(0, 10)}</td>
                          <td className="px-3 py-1.5 text-right font-mono">{fmtNum(t.size)}</td>
                          <td className="px-3 py-1.5 text-right font-mono">{fmtNum(t.entry_price)}</td>
                          <td className="px-3 py-1.5 text-right font-mono">{fmtNum(t.exit_price)}</td>
                          <td className={cls("px-3 py-1.5 text-right font-mono", t.pnl > 0 ? "text-up" : t.pnl < 0 ? "text-down" : "")}>{fmtNum(t.pnl)}</td>
                          <td className={cls("px-3 py-1.5 text-right font-mono", t.return_pct > 0 ? "text-up" : t.return_pct < 0 ? "text-down" : "")}>{fmtPct(t.return_pct)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value, color }) {
  const cl = color === "up" ? "text-up" : color === "down" ? "text-down" : "";
  return (
    <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))] p-3">
      <div className="text-[10px] uppercase tracking-wide text-[hsl(var(--fg-2))]">{label}</div>
      <div className={cls("mt-1 text-xl font-mono tabular font-semibold", cl)}>{value}</div>
    </Card>
  );
}
