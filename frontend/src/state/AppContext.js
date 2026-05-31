import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { api } from "../lib/api";

const Ctx = createContext(null);

const SESSION_KEY = "finasist_chat_session_id";
const PROVIDER_KEY = "finasist_provider";
const MODEL_KEY = "finasist_model";
const LANG_KEY = "finasist_lang";

export function AppProvider({ children }) {
  const [chatSessionId] = useState(() => {
    let id = localStorage.getItem(SESSION_KEY);
    if (!id) {
      id = "sess-" + Math.random().toString(36).slice(2, 10);
      localStorage.setItem(SESSION_KEY, id);
    }
    return id;
  });
  const [provider, setProvider] = useState(() => localStorage.getItem(PROVIDER_KEY) || "openai");
  const [model, setModel] = useState(() => localStorage.getItem(MODEL_KEY) || "");
  const [language, setLanguage] = useState(() => localStorage.getItem(LANG_KEY) || "tr");
  const [models, setModels] = useState({ providers: {}, defaults: {} });

  useEffect(() => { localStorage.setItem(PROVIDER_KEY, provider); }, [provider]);
  useEffect(() => { localStorage.setItem(MODEL_KEY, model || ""); }, [model]);
  useEffect(() => { localStorage.setItem(LANG_KEY, language); }, [language]);

  useEffect(() => {
    api.get("/ai/models").then(r => setModels(r.data)).catch(() => {});
  }, []);

  const value = {
    chatSessionId,
    provider, setProvider,
    model, setModel,
    language, setLanguage,
    models,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useApp = () => useContext(Ctx);
