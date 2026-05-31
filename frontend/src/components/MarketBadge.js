import { cls, marketColor } from "../lib/api";

export function MarketBadge({ market, className }) {
  return (
    <span className={cls("px-1.5 py-0.5 rounded text-[10px] font-mono uppercase border", marketColor(market), className)}>
      {market}
    </span>
  );
}
