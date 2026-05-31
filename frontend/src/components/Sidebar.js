import { Link, useLocation } from "react-router-dom";
import { Sheet, SheetContent } from "./ui/sheet";
import { ScrollArea } from "./ui/scroll-area";
import { Separator } from "./ui/separator";
import { LineChart, Briefcase, Bell, MessageSquare, BarChart3, Star, Layers, Activity } from "lucide-react";
import { cls } from "../lib/api";

const nav = [
  { to: "/", label: "Piyasalar", icon: Activity },
  { to: "/watchlists", label: "İzleme Listeleri", icon: Star },
  { to: "/portfolio", label: "Portföy", icon: Briefcase },
  { to: "/backtester", label: "Geri Test", icon: BarChart3 },
  { to: "/alerts", label: "Uyarılar", icon: Bell },
  { to: "/chat", label: "AI Asistan", icon: MessageSquare },
];

function NavContent() {
  const loc = useLocation();
  return (
    <div className="flex flex-col h-full">
      <div className="px-4 py-4 border-b border-[hsl(var(--border-0))]">
        <Link to="/" className="flex items-center gap-2" data-testid="app-logo">
          <div className="h-9 w-9 rounded-md bg-gradient-to-br from-[hsl(var(--accent-0))] to-[hsl(var(--info))] grid place-items-center">
            <LineChart className="h-5 w-5 text-black/80" />
          </div>
          <div>
            <div className="text-base font-semibold tracking-tight">Finasist</div>
            <div className="text-[10px] uppercase tracking-widest text-[hsl(var(--fg-2))]">terminal</div>
          </div>
        </Link>
      </div>
      <ScrollArea className="flex-1">
        <nav className="p-2">
          {nav.map((it) => {
            const Active = loc.pathname === it.to || (it.to !== "/" && loc.pathname.startsWith(it.to));
            const Icon = it.icon;
            return (
              <Link
                key={it.to}
                to={it.to}
                data-testid={`nav-${it.to.slice(1) || "home"}`}
                className={cls(
                  "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm",
                  "hover:bg-[hsl(var(--bg-3))]",
                  Active ? "bg-[hsl(var(--bg-3))] text-white border border-[hsl(var(--border-1))]" : "text-[hsl(var(--fg-1))] border border-transparent"
                )}
              >
                <Icon className="h-4 w-4 opacity-90" />
                <span>{it.label}</span>
              </Link>
            );
          })}
        </nav>
        <Separator className="my-2 bg-[hsl(var(--border-0))]" />
        <div className="px-3 pb-3 text-[11px] text-[hsl(var(--fg-2))]">
          <div className="font-semibold uppercase tracking-wider mb-2">Kısayollar</div>
          <div className="flex items-center justify-between py-1">
            <span>Arama</span>
            <kbd className="bg-[hsl(var(--bg-2))] border border-[hsl(var(--border-0))] rounded px-1.5 py-0.5 text-[10px] font-mono">⌘/Ctrl + K</kbd>
          </div>
          <div className="flex items-center justify-between py-1">
            <span>Kapat</span>
            <kbd className="bg-[hsl(var(--bg-2))] border border-[hsl(var(--border-0))] rounded px-1.5 py-0.5 text-[10px] font-mono">Esc</kbd>
          </div>
        </div>
      </ScrollArea>
      <div className="p-3 border-t border-[hsl(var(--border-0))] text-[11px] text-[hsl(var(--fg-2))]">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[hsl(var(--up))] animate-pulse" />
          <span>Veri akışı aktif</span>
        </div>
        <div className="mt-1 opacity-60">v1.0 • Bilgi amaçlıdır</div>
      </div>
    </div>
  );
}

export function Sidebar({ open, onOpenChange }) {
  return (
    <>
      <aside
        data-testid="app-sidebar"
        className="hidden md:flex w-[260px] shrink-0 border-r border-[hsl(var(--border-0))] bg-[hsl(var(--bg-1))]/85 backdrop-blur"
      >
        <NavContent />
      </aside>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent side="left" className="p-0 w-[280px] bg-[hsl(var(--bg-1))] border-r border-[hsl(var(--border-0))]">
          <NavContent />
        </SheetContent>
      </Sheet>
    </>
  );
}
