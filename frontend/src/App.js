import { useEffect, useState, useCallback } from "react";
import { Routes, Route, BrowserRouter, useNavigate, Link, useLocation } from "react-router-dom";
import "./App.css";
import { Toaster } from "./components/ui/sonner";
import { Sidebar } from "./components/Sidebar";
import { TopBar } from "./components/TopBar";
import { CommandSearch } from "./components/CommandSearch";
import MarketsPage from "./pages/MarketsPage";
import SymbolPage from "./pages/SymbolPage";
import BacktesterPage from "./pages/BacktesterPage";
import PortfolioPage from "./pages/PortfolioPage";
import WatchlistsPage from "./pages/WatchlistsPage";
import AlertsPage from "./pages/AlertsPage";
import ChatPage from "./pages/ChatPage";
import { AppProvider } from "./state/AppContext";

function Shell() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const navigate = useNavigate();
  const loc = useLocation();

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
      if (e.key === "Escape") setSearchOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const goSymbol = useCallback((symbol, market) => {
    setSearchOpen(false);
    navigate(`/symbol/${market}/${symbol}`);
  }, [navigate]);

  return (
    <div className="App terminal-noise relative" data-testid="app-shell">
      <div className="glow-ring fixed inset-0 pointer-events-none" aria-hidden />
      <div className="flex min-h-screen relative z-10">
        <Sidebar open={mobileNav} onOpenChange={setMobileNav} />
        <main className="flex-1 flex flex-col min-w-0">
          <TopBar onOpenSearch={() => setSearchOpen(true)} onOpenNav={() => setMobileNav(true)} />
          <div className="flex-1 px-3 sm:px-5 lg:px-6 py-4" data-testid="app-main">
            <Routes>
              <Route path="/" element={<MarketsPage />} />
              <Route path="/symbol/:market/:symbol" element={<SymbolPage />} />
              <Route path="/backtester" element={<BacktesterPage />} />
              <Route path="/portfolio" element={<PortfolioPage />} />
              <Route path="/watchlists" element={<WatchlistsPage />} />
              <Route path="/alerts" element={<AlertsPage />} />
              <Route path="/chat" element={<ChatPage />} />
            </Routes>
          </div>
        </main>
      </div>
      <CommandSearch open={searchOpen} onOpenChange={setSearchOpen} onPick={goSymbol} />
      <Toaster theme="dark" position="bottom-right" />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Shell />
      </BrowserRouter>
    </AppProvider>
  );
}
