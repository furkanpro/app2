import { Search, Menu, Globe, Sparkles } from "lucide-react";
import { useApp } from "../state/AppContext";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";

export function TopBar({ onOpenSearch, onOpenNav }) {
  const { provider, setProvider, model, setModel, language, setLanguage, models } = useApp();
  const providerModels = (models.providers && models.providers[provider]) || [];

  return (
    <header
      data-testid="app-topbar"
      className="sticky top-0 z-30 flex items-center gap-3 px-3 sm:px-5 lg:px-6 py-3 bg-[hsl(var(--bg-0))]/85 backdrop-blur border-b border-[hsl(var(--border-0))]"
    >
      <Button variant="ghost" size="icon" className="md:hidden" onClick={onOpenNav} data-testid="open-nav">
        <Menu className="h-5 w-5" />
      </Button>
      <button
        onClick={onOpenSearch}
        data-testid="open-search"
        className="flex-1 max-w-2xl flex items-center gap-2 px-3 py-2 rounded-lg bg-[hsl(var(--bg-1))] hover:bg-[hsl(var(--bg-2))] border border-[hsl(var(--border-0))] text-left text-sm text-[hsl(var(--fg-2))]"
      >
        <Search className="h-4 w-4" />
        <span>Sembol ara (BIST, ABD, Kripto)...</span>
        <span className="ml-auto hidden sm:inline-flex items-center gap-1 text-[10px]">
          <kbd className="px-1.5 py-0.5 rounded border border-[hsl(var(--border-0))] bg-[hsl(var(--bg-2))] font-mono">⌘/Ctrl</kbd>
          <kbd className="px-1.5 py-0.5 rounded border border-[hsl(var(--border-0))] bg-[hsl(var(--bg-2))] font-mono">K</kbd>
        </span>
      </button>

      <div className="ml-auto flex items-center gap-2">
        <div className="hidden md:flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[hsl(var(--accent-1))]" />
          <Select value={provider} onValueChange={(v) => { setProvider(v); setModel(""); }}>
            <SelectTrigger className="w-[130px] h-9 text-xs bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))]" data-testid="provider-select">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="openai">OpenAI</SelectItem>
              <SelectItem value="anthropic">Anthropic</SelectItem>
              <SelectItem value="gemini">Gemini</SelectItem>
            </SelectContent>
          </Select>
          <Select value={model || (models.defaults && models.defaults[provider]) || ""} onValueChange={setModel}>
            <SelectTrigger className="w-[210px] h-9 text-xs bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))]" data-testid="model-select">
              <SelectValue placeholder="Model seç" />
            </SelectTrigger>
            <SelectContent>
              {providerModels.map((m) => (
                <SelectItem key={m.id} value={m.id}>{m.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <button
          onClick={() => setLanguage(language === "tr" ? "en" : "tr")}
          className="h-9 px-2 rounded-md border border-[hsl(var(--border-0))] bg-[hsl(var(--bg-1))] text-xs flex items-center gap-1"
          data-testid="lang-toggle"
        >
          <Globe className="h-3.5 w-3.5" />
          <span className="font-mono">{language.toUpperCase()}</span>
        </button>
      </div>
    </header>
  );
}
