import { useEffect, useMemo, useState } from "react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "./ui/command";
import { Dialog, DialogContent } from "./ui/dialog";
import { api, fmtPrice, fmtPct, cls, marketColor } from "../lib/api";

export function CommandSearch({ open, onOpenChange, onPick }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [popular, setPopular] = useState({ bist: [], us: [], crypto: [] });
  const [loading, setLoading] = useState(false);
  const [quoteMap, setQuoteMap] = useState({});

  useEffect(() => {
    if (!open) { setQ(""); setResults([]); return; }
    api.get("/symbols/popular").then((r) => setPopular(r.data)).catch(() => {});
  }, [open]);

  useEffect(() => {
    if (!q) { setResults([]); return; }
    setLoading(true);
    const t = setTimeout(() => {
      api.get(`/symbols/search`, { params: { q } })
        .then(r => setResults(r.data.results || []))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 180);
    return () => clearTimeout(t);
  }, [q]);

  const groups = useMemo(() => {
    const list = q ? results : [...(popular.bist || []), ...(popular.us || []), ...(popular.crypto || [])];
    return {
      BIST: list.filter(x => x.market === "BIST").slice(0, 8),
      US: list.filter(x => x.market === "US").slice(0, 8),
      CRYPTO: list.filter(x => x.market === "CRYPTO").slice(0, 8),
    };
  }, [results, popular, q]);

  // Fetch quick quotes for shown items (best-effort)
  useEffect(() => {
    const all = [...groups.BIST, ...groups.US, ...groups.CRYPTO];
    if (!all.length) return;
    const pairs = all.map(x => `${x.symbol}:${x.market}`).join(",");
    api.get(`/quotes`, { params: { symbols: pairs } }).then((r) => {
      const m = {};
      (r.data.quotes || []).forEach(q => { m[`${q.symbol}:${q.market}`] = q; });
      setQuoteMap(m);
    }).catch(() => {});
  }, [groups.BIST, groups.US, groups.CRYPTO]);

  const renderItem = (x) => {
    const q = quoteMap[`${x.symbol}:${x.market}`];
    const chg = q?.change_pct;
    const isUp = chg > 0; const isDown = chg < 0;
    return (
      <CommandItem
        key={`${x.market}:${x.symbol}`}
        value={`${x.symbol} ${x.name} ${x.market}`}
        onSelect={() => onPick(x.symbol, x.market)}
        className="flex items-center justify-between gap-3 cursor-pointer"
        data-testid="global-symbol-search-result-row"
      >
        <div className="flex items-center gap-2 min-w-0">
          <span className={cls("px-1.5 py-0.5 rounded text-[10px] font-mono uppercase border", marketColor(x.market))}>{x.market}</span>
          <span className="font-mono font-semibold text-sm">{x.symbol}</span>
          <span className="text-xs text-[hsl(var(--fg-2))] truncate">{x.name}</span>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono tabular-nums">
          {q?.price !== undefined && q?.price !== null && (
            <span className="text-[hsl(var(--fg-1))]">{fmtPrice(q.price, x.market, q.currency)}</span>
          )}
          {chg !== undefined && chg !== null && (
            <span className={cls("min-w-[60px] text-right", isUp && "text-up", isDown && "text-down")}>{fmtPct(chg)}</span>
          )}
        </div>
      </CommandItem>
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 bg-[hsl(var(--bg-1))] border-[hsl(var(--border-1))]" data-testid="global-symbol-search">
        <Command className="bg-transparent">
          <CommandInput
            placeholder="BIST, ABD veya Kripto sembolü ara..."
            value={q}
            onValueChange={setQ}
            data-testid="global-symbol-search-input"
          />
          <CommandList className="max-h-[440px]">
            {!loading && results.length === 0 && q && (
              <CommandEmpty>Sonuç yok</CommandEmpty>
            )}
            {groups.BIST.length > 0 && (
              <CommandGroup heading={`BIST ${q ? "" : "(popüler)"}`}>{groups.BIST.map(renderItem)}</CommandGroup>
            )}
            {groups.US.length > 0 && (
              <CommandGroup heading={`ABD ${q ? "" : "(popüler)"}`}>{groups.US.map(renderItem)}</CommandGroup>
            )}
            {groups.CRYPTO.length > 0 && (
              <CommandGroup heading={`Kripto ${q ? "" : "(popüler)"}`}>{groups.CRYPTO.map(renderItem)}</CommandGroup>
            )}
          </CommandList>
        </Command>
      </DialogContent>
    </Dialog>
  );
}
