import { useEffect, useState } from "react";
import { api, fmtPrice, fmtPct, fmtNum, cls } from "../lib/api";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "../components/ui/dialog";
import { Plus, Trash2, Briefcase, Loader2 } from "lucide-react";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import { MarketBadge } from "../components/MarketBadge";
import { toast } from "sonner";

const COLORS = ["#26d07c", "#7dd3fc", "#a78bfa", "#fbbf24", "#e85a4f", "#67e8f9", "#f472b6", "#fde68a", "#10b981"];

export default function PortfolioPage() {
  const [data, setData] = useState({ positions: [], summary: {} });
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ symbol: "", market: "US", quantity: 1, avg_price: 0, notes: "" });

  const load = () => {
    setLoading(true);
    api.get(`/portfolio`).then(r => setData(r.data)).catch(() => {}).finally(() => setLoading(false));
  };
  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, []);

  const add = async () => {
    try {
      await api.post(`/portfolio`, {
        symbol: form.symbol.toUpperCase(),
        market: form.market,
        quantity: Number(form.quantity),
        avg_price: Number(form.avg_price),
        notes: form.notes || null,
      });
      toast.success("Pozisyon eklendi");
      setOpen(false);
      setForm({ symbol: "", market: "US", quantity: 1, avg_price: 0, notes: "" });
      load();
    } catch (e) {
      toast.error("Hata: " + (e.response?.data?.detail || e.message));
    }
  };

  const remove = async (id) => {
    await api.delete(`/portfolio/${id}`);
    toast.success("Pozisyon silindi");
    load();
  };

  const pieData = (data.positions || []).map((p, i) => ({ name: p.symbol, value: p.value || 0, color: COLORS[i % COLORS.length] }));

  return (
    <div className="space-y-4" data-testid="page-portfolio">
      <div className="flex items-end justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Portföy</h1>
          <p className="text-sm text-[hsl(var(--fg-2))]">Manuel pozisyon takibi ve canlı P&L hesaplaması</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[hsl(var(--accent-0))] text-black hover:bg-[hsl(var(--accent-1))]" data-testid="add-position-button"><Plus className="h-4 w-4 mr-2" />Pozisyon Ekle</Button>
          </DialogTrigger>
          <DialogContent className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))]">
            <DialogHeader><DialogTitle>Yeni Pozisyon</DialogTitle></DialogHeader>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Sembol</Label><Input value={form.symbol} onChange={e => setForm({ ...form, symbol: e.target.value })} className="bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))] font-mono" data-testid="position-symbol" /></div>
              <div><Label>Piyasa</Label>
                <Select value={form.market} onValueChange={(v) => setForm({ ...form, market: v })}>
                  <SelectTrigger className="bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))]" data-testid="position-market"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="US">ABD</SelectItem><SelectItem value="BIST">BIST</SelectItem><SelectItem value="CRYPTO">Kripto</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Miktar</Label><Input type="number" step="any" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} className="bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))] font-mono" data-testid="position-qty" /></div>
              <div><Label>Ortalama Fiyat</Label><Input type="number" step="any" value={form.avg_price} onChange={e => setForm({ ...form, avg_price: e.target.value })} className="bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))] font-mono" data-testid="position-avg" /></div>
              <div className="col-span-2"><Label>Not (opsiyonel)</Label><Input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))]" /></div>
            </div>
            <Button onClick={add} className="bg-[hsl(var(--accent-0))] text-black hover:bg-[hsl(var(--accent-1))]" data-testid="position-save">Kaydet</Button>
          </DialogContent>
        </Dialog>
      </div>

      {/* P&L cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3" data-testid="portfolio-pnl-cards">
        <Stat label="Toplam Değer" value={"$" + fmtNum(data.summary?.total_value)} />
        <Stat label="Toplam Maliyet" value={"$" + fmtNum(data.summary?.total_cost)} />
        <Stat label="Toplam P&L" value={"$" + fmtNum(data.summary?.total_pnl)} color={(data.summary?.total_pnl || 0) >= 0 ? "up" : "down"} />
        <Stat label="P&L %" value={fmtPct(data.summary?.total_pnl_pct)} color={(data.summary?.total_pnl || 0) >= 0 ? "up" : "down"} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4">
        <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))] overflow-hidden" data-testid="portfolio-positions-table">
          <div className="px-3 py-2 border-b border-[hsl(var(--border-0))]">
            <div className="text-xs uppercase tracking-wide text-[hsl(var(--fg-2))] font-semibold">Pozisyonlar</div>
          </div>
          {loading && <div className="p-6 text-center text-[hsl(var(--fg-2))]"><Loader2 className="h-5 w-5 animate-spin inline mr-2" />Yükleniyor</div>}
          {!loading && (!data.positions || data.positions.length === 0) && (
            <div className="p-8 text-center text-[hsl(var(--fg-2))]"><Briefcase className="h-8 w-8 mx-auto mb-2 opacity-50" />Henüz pozisyon yok</div>
          )}
          {data.positions && data.positions.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-[10px] uppercase text-[hsl(var(--fg-2))] border-b border-[hsl(var(--border-0))]">
                    <th className="text-left px-3 py-2">Sembol</th>
                    <th className="text-right px-3 py-2">Miktar</th>
                    <th className="text-right px-3 py-2">Ort. Fiyat</th>
                    <th className="text-right px-3 py-2">Son Fiyat</th>
                    <th className="text-right px-3 py-2">Değer</th>
                    <th className="text-right px-3 py-2">P&L</th>
                    <th className="text-right px-3 py-2">%</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {data.positions.map((p) => (
                    <tr key={p.id} className="hover:bg-[hsl(var(--bg-3))] border-b border-[hsl(var(--border-0))]/60">
                      <td className="px-3 py-2 flex items-center gap-2"><MarketBadge market={p.market} /><span className="font-mono font-semibold">{p.symbol}</span></td>
                      <td className="px-3 py-2 text-right font-mono">{fmtNum(p.quantity, 4)}</td>
                      <td className="px-3 py-2 text-right font-mono">{fmtPrice(p.avg_price, p.market, p.currency)}</td>
                      <td className="px-3 py-2 text-right font-mono">{fmtPrice(p.last_price, p.market, p.currency)}</td>
                      <td className="px-3 py-2 text-right font-mono">${fmtNum(p.value)}</td>
                      <td className={cls("px-3 py-2 text-right font-mono", p.pnl > 0 ? "text-up" : p.pnl < 0 ? "text-down" : "")}>${fmtNum(p.pnl)}</td>
                      <td className={cls("px-3 py-2 text-right font-mono", p.pnl_pct > 0 ? "text-up" : p.pnl_pct < 0 ? "text-down" : "")}>{fmtPct(p.pnl_pct)}</td>
                      <td className="px-3 py-2"><button onClick={() => remove(p.id)} className="text-[hsl(var(--fg-2))] hover:text-[hsl(var(--down))]" data-testid={`position-del-${p.symbol}`}><Trash2 className="h-3.5 w-3.5" /></button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))] p-3" data-testid="portfolio-allocation-pie">
          <div className="text-xs uppercase tracking-wide text-[hsl(var(--fg-2))] font-semibold mb-2">Dağılım</div>
          {pieData.length === 0 ? (
            <div className="text-xs text-[hsl(var(--fg-2))] py-8 text-center">Pozisyon ekledikçe görünecek</div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} stroke="#0a0d12">
                  {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                </Pie>
                <Tooltip contentStyle={{ background: "#10141b", border: "1px solid #232a36", fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
          <div className="mt-2 space-y-1">
            {pieData.map((d, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2"><span className="h-2 w-2 rounded-sm" style={{ background: d.color }} /> <span className="font-mono">{d.name}</span></div>
                <span className="font-mono">${fmtNum(d.value)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, value, color }) {
  return (
    <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))] p-3">
      <div className="text-[10px] uppercase tracking-wide text-[hsl(var(--fg-2))]">{label}</div>
      <div className={cls("mt-1 text-xl font-mono tabular font-semibold", color === "up" && "text-up", color === "down" && "text-down")}>{value}</div>
    </Card>
  );
}
