import { useEffect, useRef } from "react";
import { createChart, CandlestickSeries, LineSeries, HistogramSeries } from "lightweight-charts";

export function CandleChart({ candles, overlays = {}, height = 380 }) {
  const ref = useRef(null);
  const chartRef = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    const chart = createChart(ref.current, {
      layout: {
        background: { type: "solid", color: "rgba(0,0,0,0)" },
        textColor: "#cfd6e6",
        fontFamily: "IBM Plex Sans, ui-sans-serif",
      },
      grid: {
        vertLines: { color: "rgba(255,255,255,0.04)" },
        horzLines: { color: "rgba(255,255,255,0.04)" },
      },
      rightPriceScale: { borderColor: "rgba(255,255,255,0.10)" },
      timeScale: { borderColor: "rgba(255,255,255,0.10)", timeVisible: true, secondsVisible: false },
      crosshair: {
        vertLine: { color: "rgba(255,255,255,0.18)", labelBackgroundColor: "#10141b" },
        horzLine: { color: "rgba(255,255,255,0.18)", labelBackgroundColor: "#10141b" },
      },
      localization: { locale: "en-US" },
      autoSize: true,
    });
    chartRef.current = chart;

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: "#26d07c",
      downColor: "#e85a4f",
      wickUpColor: "#26d07c",
      wickDownColor: "#e85a4f",
      borderVisible: false,
    });
    if (candles && candles.length) candleSeries.setData(candles);

    // Volume
    const volSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: "volume" },
      priceScaleId: "vol",
      color: "rgba(120,140,170,0.45)",
    });
    chart.priceScale("vol").applyOptions({ scaleMargins: { top: 0.85, bottom: 0 } });
    if (candles && candles.length) {
      volSeries.setData(candles.map((c) => ({
        time: c.time,
        value: c.volume || 0,
        color: c.close >= c.open ? "rgba(38,208,124,0.4)" : "rgba(232,90,79,0.4)",
      })));
    }

    // Overlays (sma20/sma50/sma200/ema200/bb_upper/bb_lower)
    const overlayColors = {
      sma20: "#7dd3fc",
      sma50: "#a78bfa",
      sma200: "#fbbf24",
      ema20: "#67e8f9",
      ema50: "#c084fc",
      ema200: "#fde68a",
      bb_upper: "#94a3b8",
      bb_lower: "#94a3b8",
      bb_middle: "#64748b",
    };
    const overlaySeriesRefs = [];
    if (overlays && overlays.time) {
      Object.keys(overlays).forEach((k) => {
        if (k === "time") return;
        if (!overlayColors[k]) return;
        const arr = overlays[k];
        const lineData = overlays.time.map((t, i) => arr[i] == null ? null : { time: t, value: arr[i] }).filter(Boolean);
        if (!lineData.length) return;
        const ls = chart.addSeries(LineSeries, {
          color: overlayColors[k],
          lineWidth: 1.4,
          priceLineVisible: false,
          lastValueVisible: false,
        });
        ls.setData(lineData);
        overlaySeriesRefs.push(ls);
      });
    }

    return () => {
      try { chart.remove(); } catch {}
    };
  }, [candles, overlays]);

  return <div ref={ref} data-testid="symbol-candlestick-chart" style={{ height }} className="w-full rounded-lg border border-[hsl(var(--border-0))] bg-[hsl(var(--bg-1))]" />;
}

export function SubChart({ time, series, height = 130, type = "line", colors = ["#67e8f9"] }) {
  const ref = useRef(null);

  useEffect(() => {
    if (!ref.current) return;
    const chart = createChart(ref.current, {
      layout: { background: { type: "solid", color: "rgba(0,0,0,0)" }, textColor: "#9ca3af", fontFamily: "IBM Plex Mono" },
      grid: { vertLines: { color: "rgba(255,255,255,0.03)" }, horzLines: { color: "rgba(255,255,255,0.04)" } },
      rightPriceScale: { borderColor: "rgba(255,255,255,0.08)" },
      timeScale: { borderColor: "rgba(255,255,255,0.08)", timeVisible: false },
      crosshair: { vertLine: { color: "rgba(255,255,255,0.18)" }, horzLine: { color: "rgba(255,255,255,0.18)" } },
      localization: { locale: "en-US" },
      autoSize: true,
    });
    series.forEach((arr, idx) => {
      const seriesObj = type === "histogram"
        ? chart.addSeries(HistogramSeries, { color: colors[idx] || "#94a3b8" })
        : chart.addSeries(LineSeries, { color: colors[idx] || "#94a3b8", lineWidth: 1.4, priceLineVisible: false, lastValueVisible: true });
      const data = time.map((t, i) => arr[i] == null ? null : { time: t, value: arr[i] }).filter(Boolean);
      seriesObj.setData(data);
    });
    return () => { try { chart.remove(); } catch {} };
  }, [time, series, colors, type]);

  return <div ref={ref} style={{ height }} className="w-full rounded-lg border border-[hsl(var(--border-0))] bg-[hsl(var(--bg-1))]" />;
}
