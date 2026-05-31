import axios from "axios";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const api = axios.create({ baseURL: API, timeout: 60000 });

export const fmtNum = (v, digits = 2) => {
  if (v === null || v === undefined || isNaN(v)) return "--";
  const abs = Math.abs(v);
  if (abs >= 1e9) return (v / 1e9).toFixed(2) + "B";
  if (abs >= 1e6) return (v / 1e6).toFixed(2) + "M";
  if (abs >= 1e3) return (v / 1e3).toFixed(2) + "K";
  return Number(v).toFixed(digits);
};

export const fmtPrice = (v, market, currency) => {
  if (v === null || v === undefined || isNaN(v)) return "--";
  const cur = currency || (market === "BIST" ? "TRY" : "USD");
  const sym = cur === "TRY" ? "₺" : cur === "USD" ? "$" : "";
  const v2 = Math.abs(v) < 1 ? Number(v).toFixed(4) : Number(v).toFixed(2);
  return `${sym}${v2}`;
};

export const fmtPct = (v) => {
  if (v === null || v === undefined || isNaN(v)) return "--";
  const sign = v > 0 ? "+" : "";
  return `${sign}${Number(v).toFixed(2)}%`;
};

export const fmtDateShort = (ts) => {
  if (!ts) return "";
  const d = new Date((typeof ts === "number" && ts < 1e12) ? ts * 1000 : ts);
  return d.toLocaleDateString("tr-TR", { day: "2-digit", month: "short" });
};

export const marketColor = (m) => {
  if (m === "BIST") return "text-amber-400 border-amber-400/30 bg-amber-500/5";
  if (m === "US") return "text-sky-300 border-sky-400/30 bg-sky-500/5";
  if (m === "CRYPTO") return "text-fuchsia-300 border-fuchsia-400/30 bg-fuchsia-500/5";
  return "text-slate-300 border-slate-500/30";
};

export const cls = (...xs) => xs.filter(Boolean).join(" ");
