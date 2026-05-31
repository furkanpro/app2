import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, fmtPrice, fmtPct, fmtNum, cls } from "../lib/api";
import { MarketBadge } from "../components/MarketBadge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";
import { Card } from "../components/ui/card";
import { TrendingUp, TrendingDown, Activity } from "lucide-react";

function Row({ q, onClick }) {
  const up = (q.change_pct || 0) > 0;
  const down = (q.change_pct || 0) < 0;
  return (
    <button
      onClick={onClick}
      data-testid={`mover-row-${q.market}-${q.symbol}`}
      className="w-full grid grid-cols-[auto_1fr_auto_auto] items-center gap-3 px-3 py-2.5 rounded-md hover:bg-[hsl(var(--bg-3))] border border-transparent hover:border-[hsl(var(--border-0))] text-left"
    >
      <MarketBadge market={q.market} />
      <div className="min-w-0">
        <div className="font-mono text-sm font-semibold">{q.symbol}</div>
        <div className="text-[11px] text-[hsl(var(--fg-2))] truncate">{q.name}</div>
      </div>
      <div className="font-mono text-sm text-right tabular">{fmtPrice(q.price, q.market, q.currency)}</div>
      <div className={cls("font-mono text-sm text-right tabular w-[80px]", up && "text-up", down && "text-down")}>
        {fmtPct(q.change_pct)}
      </div>
    </button>
  );
}

function MoversCard({ title, items, icon: Icon, accent, navigate }) {
  return (
    <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))] overflow-hidden">
      <div className="flex items-center gap-2 px-3 py-2 border-b border-[hsl(var(--border-0))]">
        <Icon className={cls("h-4 w-4", accent)} />
        <div className="text-xs font-semibold tracking-wide uppercase text-[hsl(var(--fg-2))]">{title}</div>
      </div>
      <div className="p-1">
        {(items || []).slice(0, 5).map((q) => (
          <Row key={`${q.market}:${q.symbol}`} q={q} onClick={() => navigate(`/symbol/${q.market}/${q.symbol}`)} />
        ))}
        {(!items || items.length === 0) && <div className="text-xs text-[hsl(var(--fg-2))] p-3">Veri yükleniyor...</div>}
      </div>
    </Card>
  );
}

export default function MarketsPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("US");
  const [data, setData] = useState({ gainers: [], losers: [], active: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get(`/markets/movers`, { params: { market: tab } })
      .then((r) => setData(r.data))
      .catch(() => setData({ gainers: [], losers: [], active: [] }))
      .finally(() => setLoading(false));
  }, [tab]);

  return (
    <div className="space-y-4" data-testid="page-markets-overview">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Piyasalar</h1>
          <p className="text-sm text-[hsl(var(--fg-2))]">BIST, ABD ve Kripto - kazananlar, kaybedenler ve hacim liderleri</p>
        </div>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="bg-[hsl(var(--bg-2))]" data-testid="market-tabs">
            <TabsTrigger value="BIST" data-testid="market-tab-BIST">BIST</TabsTrigger>
            <TabsTrigger value="US" data-testid="market-tab-US">ABD</TabsTrigger>
            <TabsTrigger value="CRYPTO" data-testid="market-tab-CRYPTO">Kripto</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <MoversCard title="Yükselenler" items={data.gainers} icon={TrendingUp} accent="text-up" navigate={navigate} />
        <MoversCard title="Düşenler" items={data.losers} icon={TrendingDown} accent="text-down" navigate={navigate} />
        <MoversCard title="Hacim Liderleri" items={data.active} icon={Activity} accent="text-[hsl(var(--accent-1))]" navigate={navigate} />
      </div>

      <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))]">
        <div className="px-3 py-2 border-b border-[hsl(var(--border-0))] flex items-center justify-between">
          <div className="text-xs font-semibold tracking-wide uppercase text-[hsl(var(--fg-2))]">Tüm semboller</div>
          <div className="text-[11px] text-[hsl(var(--fg-2))]">{loading ? "Yükleniyor..." : `${(data.all || []).length} sembol`}</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" data-testid="terminal-table">
            <thead>
              <tr className="text-[10px] uppercase text-[hsl(var(--fg-2))] border-b border-[hsl(var(--border-0))]">
                <th className="text-left px-3 py-2">Piyasa</th>
                <th className="text-left px-3 py-2">Sembol</th>
                <th className="text-left px-3 py-2">Ad</th>
                <th className="text-right px-3 py-2">Fiyat</th>
                <th className="text-right px-3 py-2">Değişim</th>
                <th className="text-right px-3 py-2">% Değişim</th>
                <th className="text-right px-3 py-2">Hacim</th>
              </tr>
            </thead>
            <tbody>
              {(data.all || []).map((q) => {
                const up = (q.change_pct || 0) > 0;
                const down = (q.change_pct || 0) < 0;
                return (
                  <tr
                    key={`${q.market}:${q.symbol}`}
                    className="hover:bg-[hsl(var(--bg-3))] cursor-pointer border-b border-[hsl(var(--border-0))]/60"
                    onClick={() => navigate(`/symbol/${q.market}/${q.symbol}`)}
                    data-testid={`row-${q.market}-${q.symbol}`}
                  >
                    <td className="px-3 py-2"><MarketBadge market={q.market} /></td>
                    <td className="px-3 py-2 font-mono font-semibold">{q.symbol}</td>
                    <td className="px-3 py-2 text-[hsl(var(--fg-1))]">{q.name}</td>
                    <td className="px-3 py-2 text-right font-mono">{fmtPrice(q.price, q.market, q.currency)}</td>
                    <td className={cls("px-3 py-2 text-right font-mono", up && "text-up", down && "text-down")}>{q.change != null ? (q.change > 0 ? "+" : "") + Number(q.change).toFixed(2) : "--"}</td>
                    <td className={cls("px-3 py-2 text-right font-mono", up && "text-up", down && "text-down")}>{fmtPct(q.change_pct)}</td>
                    <td className="px-3 py-2 text-right font-mono text-[hsl(var(--fg-2))]">{fmtNum(q.volume)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
