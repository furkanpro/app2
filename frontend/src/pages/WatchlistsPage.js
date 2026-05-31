import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, fmtPrice, fmtPct, cls } from "../lib/api";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Plus, Star, Trash2, X } from "lucide-react";
import { MarketBadge } from "../components/MarketBadge";
import { toast } from "sonner";

export default function WatchlistsPage() {
  const [items, setItems] = useState([]);
  const [active, setActive] = useState(null);
  const [quotes, setQuotes] = useState({});
  const navigate = useNavigate();
  const [addSym, setAddSym] = useState({ symbol: "", market: "US" });
  const [newName, setNewName] = useState("");

  const load = async () => {
    const r = await api.get(`/watchlists`);
    setItems(r.data.items || []);
    if (!active && r.data.items?.length) setActive(r.data.items[0].id);
  };
  useEffect(() => { load(); }, []);

  const current = useMemo(() => items.find(x => x.id === active), [items, active]);

  useEffect(() => {
    if (!current || !current.symbols?.length) { setQuotes({}); return; }
    const pairs = current.symbols.map(s => `${s.symbol}:${s.market}`).join(",");
    const fn = () => api.get(`/quotes`, { params: { symbols: pairs } }).then(r => {
      const m = {}; (r.data.quotes || []).forEach(q => { m[`${q.symbol}:${q.market}`] = q; });
      setQuotes(m);
    }).catch(() => {});
    fn();
    const t = setInterval(fn, 15000);
    return () => clearInterval(t);
  }, [current]);

  const createList = async () => {
    if (!newName.trim()) return;
    await api.post(`/watchlists`, { name: newName.trim(), symbols: [] });
    setNewName("");
    toast.success("Liste oluşturuldu");
    load();
  };

  const deleteList = async (id) => {
    await api.delete(`/watchlists/${id}`);
    toast.success("Liste silindi");
    if (active === id) setActive(null);
    load();
  };

  const addSymbol = async () => {
    if (!current || !addSym.symbol.trim()) return;
    const next = [...(current.symbols || []), { symbol: addSym.symbol.toUpperCase(), market: addSym.market }];
    await api.patch(`/watchlists/${current.id}`, { symbols: next });
    setAddSym({ symbol: "", market: addSym.market });
    load();
  };

  const removeSymbol = async (sym) => {
    if (!current) return;
    const next = (current.symbols || []).filter(s => !(s.symbol === sym.symbol && s.market === sym.market));
    await api.patch(`/watchlists/${current.id}`, { symbols: next });
    load();
  };

  return (
    <div className="space-y-4" data-testid="page-watchlists">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">İzleme Listeleri</h1>
          <p className="text-sm text-[hsl(var(--fg-2))]">Birden fazla liste oluştur, canlı fiyatları takip et</p>
        </div>
        <div className="flex items-center gap-2">
          <Input placeholder="Yeni liste adı" value={newName} onChange={e => setNewName(e.target.value)} className="bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))] w-48" data-testid="watchlist-new-name" />
          <Button onClick={createList} className="bg-[hsl(var(--accent-0))] text-black hover:bg-[hsl(var(--accent-1))]" data-testid="watchlist-create-button"><Plus className="h-4 w-4 mr-1" />Oluştur</Button>
        </div>
      </div>

      {items.length === 0 && (
        <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))] p-8 text-center text-[hsl(var(--fg-2))]">
          <Star className="h-8 w-8 mx-auto mb-2 opacity-50" />Henüz liste yok. Yukarıdan oluştur.
        </Card>
      )}

      {items.length > 0 && (
        <>
          <Tabs value={active || ""} onValueChange={setActive}>
            <TabsList className="bg-[hsl(var(--bg-2))]" data-testid="watchlists-tabs">
              {items.map(w => (
                <TabsTrigger key={w.id} value={w.id} className="data-[state=active]:bg-[hsl(var(--bg-3))]" data-testid={`watchlist-tab-${w.id}`}>
                  {w.name} <span className="ml-2 text-[10px] text-[hsl(var(--fg-2))]">{(w.symbols||[]).length}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          {current && (
            <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))]">
              <div className="px-3 py-2 border-b border-[hsl(var(--border-0))] flex items-center gap-2 flex-wrap">
                <div className="text-xs uppercase tracking-wide text-[hsl(var(--fg-2))] font-semibold mr-auto">{current.name}</div>
                <Input placeholder="Sembol (ör. AAPL, THYAO, BTC)" value={addSym.symbol} onChange={e => setAddSym({ ...addSym, symbol: e.target.value.toUpperCase() })} className="bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))] w-44 font-mono" data-testid="watchlist-add-symbol-input" />
                <Select value={addSym.market} onValueChange={(v) => setAddSym({ ...addSym, market: v })}>
                  <SelectTrigger className="w-28 bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))]" data-testid="watchlist-add-symbol-market"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="US">ABD</SelectItem><SelectItem value="BIST">BIST</SelectItem><SelectItem value="CRYPTO">Kripto</SelectItem></SelectContent>
                </Select>
                <Button onClick={addSymbol} className="bg-[hsl(var(--accent-2))] hover:bg-[hsl(var(--accent-0))] text-white" data-testid="watchlist-add-symbol-button"><Plus className="h-4 w-4 mr-1" />Ekle</Button>
                <Button variant="ghost" onClick={() => deleteList(current.id)} className="text-[hsl(var(--down))]" data-testid="watchlist-delete"><Trash2 className="h-4 w-4" /></Button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm" data-testid="watchlist-table">
                  <thead>
                    <tr className="text-[10px] uppercase text-[hsl(var(--fg-2))] border-b border-[hsl(var(--border-0))]">
                      <th className="text-left px-3 py-2">Piyasa</th>
                      <th className="text-left px-3 py-2">Sembol</th>
                      <th className="text-left px-3 py-2">Ad</th>
                      <th className="text-right px-3 py-2">Fiyat</th>
                      <th className="text-right px-3 py-2">%</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {(current.symbols || []).length === 0 && <tr><td colSpan={6} className="px-3 py-6 text-center text-[hsl(var(--fg-2))]">Bu listede sembol yok</td></tr>}
                    {(current.symbols || []).map((s) => {
                      const q = quotes[`${s.symbol}:${s.market}`] || {};
                      const up = (q.change_pct || 0) > 0; const down = (q.change_pct || 0) < 0;
                      return (
                        <tr key={`${s.symbol}:${s.market}`} className="hover:bg-[hsl(var(--bg-3))] cursor-pointer border-b border-[hsl(var(--border-0))]/60" onClick={() => navigate(`/symbol/${s.market}/${s.symbol}`)}>
                          <td className="px-3 py-2"><MarketBadge market={s.market} /></td>
                          <td className="px-3 py-2 font-mono font-semibold">{s.symbol}</td>
                          <td className="px-3 py-2">{q.name || ""}</td>
                          <td className="px-3 py-2 text-right font-mono">{fmtPrice(q.price, s.market, q.currency)}</td>
                          <td className={cls("px-3 py-2 text-right font-mono", up && "text-up", down && "text-down")}>{fmtPct(q.change_pct)}</td>
                          <td className="px-3 py-2" onClick={e => e.stopPropagation()}>
                            <button onClick={() => removeSymbol(s)} className="text-[hsl(var(--fg-2))] hover:text-[hsl(var(--down))]" data-testid={`wl-remove-${s.symbol}`}><X className="h-3.5 w-3.5" /></button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
