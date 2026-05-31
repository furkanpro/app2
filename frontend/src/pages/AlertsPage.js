import { useEffect, useState } from "react";
import { api, fmtPrice, cls } from "../lib/api";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";
import { Bell, BellRing, Trash2, RefreshCw } from "lucide-react";
import { MarketBadge } from "../components/MarketBadge";
import { toast } from "sonner";

export default function AlertsPage() {
  const [items, setItems] = useState([]);
  const [tab, setTab] = useState("active");
  const [form, setForm] = useState({ symbol: "", market: "US", condition: "price_above", threshold: 0, note: "" });
  const [loading, setLoading] = useState(false);

  const load = () => {
    api.get(`/alerts`).then(r => setItems(r.data.items || [])).catch(() => {});
  };
  useEffect(() => { load(); }, []);

  const createAlert = async () => {
    if (!form.symbol) return;
    try {
      await api.post(`/alerts`, { ...form, threshold: Number(form.threshold) });
      toast.success("Uyarı oluşturuldu");
      setForm({ ...form, symbol: "", threshold: 0, note: "" });
      load();
    } catch (e) { toast.error("Hata: " + (e.response?.data?.detail || e.message)); }
  };

  const remove = async (id) => { await api.delete(`/alerts/${id}`); toast.success("Silindi"); load(); };
  const evaluate = async () => {
    setLoading(true);
    try { const r = await api.post(`/alerts/evaluate`); toast.success(`${r.data.triggered?.length || 0} uyarı tetiklendi`); load(); }
    finally { setLoading(false); }
  };

  const condLabel = {
    price_above: "Fiyat üstünde", price_below: "Fiyat altında",
    rsi_above: "RSI üstünde", rsi_below: "RSI altında",
  };

  const filtered = items.filter(a => a.status === tab);

  return (
    <div className="space-y-4" data-testid="page-alerts">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Uyarılar</h1>
          <p className="text-sm text-[hsl(var(--fg-2))]">Fiyat veya RSI bazlı uyarılar; "Kontrol Et" ile manuel değerlendir.</p>
        </div>
        <Button onClick={evaluate} disabled={loading} className="bg-[hsl(var(--accent-2))] hover:bg-[hsl(var(--accent-0))] text-white" data-testid="alerts-evaluate-button">
          <RefreshCw className={cls("h-4 w-4 mr-2", loading && "animate-spin")} />Kontrol Et
        </Button>
      </div>

      <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))] p-3" data-testid="alerts-create-form">
        <div className="grid grid-cols-2 md:grid-cols-6 gap-2 items-end">
          <div><Label className="text-xs">Sembol</Label><Input value={form.symbol} onChange={e => setForm({ ...form, symbol: e.target.value.toUpperCase() })} className="bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))] font-mono" data-testid="alert-symbol" /></div>
          <div><Label className="text-xs">Piyasa</Label>
            <Select value={form.market} onValueChange={(v) => setForm({ ...form, market: v })}>
              <SelectTrigger className="bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))]" data-testid="alert-market"><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="US">ABD</SelectItem><SelectItem value="BIST">BIST</SelectItem><SelectItem value="CRYPTO">Kripto</SelectItem></SelectContent>
            </Select>
          </div>
          <div className="md:col-span-2"><Label className="text-xs">Koşul</Label>
            <Select value={form.condition} onValueChange={(v) => setForm({ ...form, condition: v })}>
              <SelectTrigger className="bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))]" data-testid="alert-condition"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="price_above">Fiyat üstünde</SelectItem>
                <SelectItem value="price_below">Fiyat altında</SelectItem>
                <SelectItem value="rsi_above">RSI(14) üstünde</SelectItem>
                <SelectItem value="rsi_below">RSI(14) altında</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div><Label className="text-xs">Eşik</Label><Input type="number" step="any" value={form.threshold} onChange={e => setForm({ ...form, threshold: e.target.value })} className="bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))] font-mono" data-testid="alert-threshold" /></div>
          <Button onClick={createAlert} className="bg-[hsl(var(--accent-0))] text-black hover:bg-[hsl(var(--accent-1))] mt-5" data-testid="alerts-submit-button">Uyarı Oluştur</Button>
        </div>
      </Card>

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="bg-[hsl(var(--bg-2))]" data-testid="alert-tabs">
          <TabsTrigger value="active" data-testid="alert-tab-active">Aktif ({items.filter(a => a.status === "active").length})</TabsTrigger>
          <TabsTrigger value="triggered" data-testid="alert-tab-triggered">Tetiklenen ({items.filter(a => a.status === "triggered").length})</TabsTrigger>
        </TabsList>
      </Tabs>

      <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))]" data-testid="alerts-list-table">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-[hsl(var(--fg-2))]">{tab === "active" ? <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" /> : <BellRing className="h-8 w-8 mx-auto mb-2 opacity-50" />} Liste boş</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-[10px] uppercase text-[hsl(var(--fg-2))] border-b border-[hsl(var(--border-0))]">
                <th className="text-left px-3 py-2">Sembol</th>
                <th className="text-left px-3 py-2">Koşul</th>
                <th className="text-right px-3 py-2">Eşik</th>
                <th className="text-left px-3 py-2">Durum</th>
                <th className="text-left px-3 py-2">Not</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(a => (
                <tr key={a.id} className="hover:bg-[hsl(var(--bg-3))] border-b border-[hsl(var(--border-0))]/60">
                  <td className="px-3 py-2 flex items-center gap-2"><MarketBadge market={a.market} /><span className="font-mono font-semibold">{a.symbol}</span></td>
                  <td className="px-3 py-2 text-sm">{condLabel[a.condition] || a.condition}</td>
                  <td className="px-3 py-2 text-right font-mono">{fmtPrice(a.threshold, a.market)}</td>
                  <td className="px-3 py-2"><span className={cls("px-2 py-0.5 rounded text-[10px] uppercase border", a.status === "active" ? "text-[hsl(var(--accent-1))] border-[hsl(var(--accent-2))]" : "text-up border-[hsl(var(--up))]")}>{a.status === "active" ? "Aktif" : "Tetiklendi"}</span></td>
                  <td className="px-3 py-2 text-xs text-[hsl(var(--fg-2))]">{a.note || "—"}</td>
                  <td className="px-3 py-2"><button onClick={() => remove(a.id)} className="text-[hsl(var(--fg-2))] hover:text-[hsl(var(--down))]" data-testid={`alert-del-${a.id}`}><Trash2 className="h-3.5 w-3.5" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </div>
  );
}
