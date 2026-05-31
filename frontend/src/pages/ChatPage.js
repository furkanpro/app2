import { useEffect, useRef, useState } from "react";
import { api, cls } from "../lib/api";
import { useApp } from "../state/AppContext";
import { Card } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Textarea } from "../components/ui/textarea";
import { Send, Loader2, Bot, User, Trash2, X } from "lucide-react";
import { MarketBadge } from "../components/MarketBadge";
import { toast } from "sonner";

const SUGGESTED = [
  "BIST'te bu hafta dikkat çeken hisseler nelerdir?",
  "AAPL için kısa vadeli teknik görüş nedir?",
  "BTC için destek/direnç seviyelerini özetler misin?",
  "RSI aşırı satım bölgesinde olan semboller için strateji öner.",
];

export default function ChatPage() {
  const { chatSessionId, provider, model, language } = useApp();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [contexts, setContexts] = useState([]); // ["AAPL:US"]
  const [ctxInput, setCtxInput] = useState({ symbol: "", market: "US" });
  const endRef = useRef(null);

  const load = async () => {
    const r = await api.get(`/ai/sessions/${chatSessionId}/messages`);
    setMessages(r.data.messages || []);
  };
  useEffect(() => { load(); }, [chatSessionId]);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);

  const send = async (text) => {
    const msg = (text ?? input).trim();
    if (!msg) return;
    setInput("");
    setSending(true);
    setMessages((m) => [...m, { id: "tmp-" + Date.now(), role: "user", content: msg, created_at: new Date().toISOString() }]);
    try {
      await api.post(`/ai/chat`, {
        session_id: chatSessionId,
        message: msg,
        provider,
        model: model || undefined,
        symbol_context: contexts,
        language,
      });
      await load();
    } catch (e) {
      toast.error("Hata: " + (e.response?.data?.detail || e.message));
    } finally {
      setSending(false);
    }
  };

  const addCtx = () => {
    if (!ctxInput.symbol) return;
    const key = `${ctxInput.symbol.toUpperCase()}:${ctxInput.market}`;
    if (!contexts.includes(key)) setContexts([...contexts, key]);
    setCtxInput({ symbol: "", market: ctxInput.market });
  };
  const clearChat = async () => { await api.delete(`/ai/sessions/${chatSessionId}`); setMessages([]); toast.success("Sohbet temizlendi"); };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-4 h-[calc(100vh-110px)]" data-testid="page-ai-chat">
      <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))] flex flex-col">
        <div className="px-3 py-2 border-b border-[hsl(var(--border-0))] flex items-center gap-2">
          <Bot className="h-4 w-4 text-[hsl(var(--accent-1))]" />
          <div className="text-xs font-semibold uppercase tracking-wide text-[hsl(var(--fg-2))]">AI Asistan</div>
          <span className="ml-2 text-[10px] font-mono text-[hsl(var(--fg-2))]">{provider}{model ? " • " + model : ""}</span>
          <Button variant="ghost" size="sm" className="ml-auto text-[hsl(var(--fg-2))]" onClick={clearChat} data-testid="chat-clear"><Trash2 className="h-3.5 w-3.5 mr-1" />Temizle</Button>
        </div>
        <div className="flex-1 overflow-auto p-4 space-y-3" data-testid="ai-chat-history">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center text-[hsl(var(--fg-2))]">
              <Bot className="h-10 w-10 mb-3 opacity-60" />
              <div className="max-w-md text-sm">Finasist AI asistanına hoş geldin. Sembol bağlamı ekleyebilir, model seçebilirsin. Birkaç öneri:</div>
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-xl">
                {SUGGESTED.map((s, i) => (
                  <button key={i} onClick={() => send(s)} className="text-xs text-left px-3 py-2 rounded-md border border-[hsl(var(--border-0))] hover:bg-[hsl(var(--bg-3))]" data-testid={`chat-suggestion-${i}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          {messages.map((m) => (
            <div key={m.id} className={cls("flex gap-3 items-start", m.role === "user" ? "justify-end" : "")}>
              {m.role === "assistant" && <div className="h-7 w-7 rounded-md bg-[hsl(var(--accent-2))] grid place-items-center shrink-0"><Bot className="h-4 w-4 text-white" /></div>}
              <div className={cls("max-w-[80%] px-3 py-2 rounded-lg text-sm leading-6 whitespace-pre-wrap",
                m.role === "user" ? "bg-[hsl(var(--accent-2))] text-white" : "bg-[hsl(var(--bg-2))] border border-[hsl(var(--border-0))] text-[hsl(var(--fg-0))]")}>{m.content}</div>
              {m.role === "user" && <div className="h-7 w-7 rounded-md bg-[hsl(var(--bg-3))] grid place-items-center shrink-0"><User className="h-4 w-4" /></div>}
            </div>
          ))}
          {sending && <div className="flex items-center gap-2 text-xs text-[hsl(var(--fg-2))]"><Loader2 className="h-3.5 w-3.5 animate-spin" />AI yazıyor...</div>}
          <div ref={endRef} />
        </div>
        <div className="border-t border-[hsl(var(--border-0))] p-3 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            {contexts.map((c) => {
              const [s, m] = c.split(":");
              return (
                <span key={c} className="flex items-center gap-1.5 text-[11px] px-2 py-1 rounded-md border border-[hsl(var(--border-0))] bg-[hsl(var(--bg-2))]">
                  <MarketBadge market={m} /><span className="font-mono">{s}</span>
                  <button onClick={() => setContexts(contexts.filter(x => x !== c))} className="text-[hsl(var(--fg-2))] hover:text-[hsl(var(--down))]"><X className="h-3 w-3" /></button>
                </span>
              );
            })}
          </div>
          <div className="flex gap-2 items-end">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
              placeholder="Soru sor... (Enter gönder, Shift+Enter yeni satır)"
              className="bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))] resize-none min-h-[60px]"
              data-testid="ai-chat-input"
            />
            <Button onClick={() => send()} disabled={sending} className="h-[60px] bg-[hsl(var(--accent-0))] text-black hover:bg-[hsl(var(--accent-1))]" data-testid="ai-chat-send-button">
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </Card>

      <Card className="bg-[hsl(var(--bg-1))] border-[hsl(var(--border-0))] p-3 h-fit">
        <div className="text-xs uppercase tracking-wide text-[hsl(var(--fg-2))] font-semibold mb-2">Sembol Bağlamı</div>
        <div className="text-[11px] text-[hsl(var(--fg-2))] mb-2">Soruna eklemek istediğin sembolleri belirle. AI bu sembollerin fiyat ve teknik bilgisini de okuyacak.</div>
        <div className="grid grid-cols-2 gap-2">
          <Input placeholder="Sembol" value={ctxInput.symbol} onChange={e => setCtxInput({ ...ctxInput, symbol: e.target.value.toUpperCase() })} className="bg-[hsl(var(--bg-2))] border-[hsl(var(--border-0))] font-mono col-span-1" data-testid="ctx-symbol" />
          <select className="bg-[hsl(var(--bg-2))] border border-[hsl(var(--border-0))] rounded-md text-sm px-2" value={ctxInput.market} onChange={e => setCtxInput({ ...ctxInput, market: e.target.value })} data-testid="ctx-market">
            <option value="US">ABD</option><option value="BIST">BIST</option><option value="CRYPTO">Kripto</option>
          </select>
        </div>
        <Button onClick={addCtx} className="w-full mt-2 bg-[hsl(var(--accent-2))] hover:bg-[hsl(var(--accent-0))] text-white" data-testid="ctx-add">Bağlama Ekle</Button>
        <div className="mt-4 text-[11px] text-[hsl(var(--fg-2))]">
          Modeli sağ üst seyrinden değiştirebilirsin (OpenAI / Anthropic / Gemini).
        </div>
      </Card>
    </div>
  );
}
