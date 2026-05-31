{
  "design_system_name": "Terminal Noir (BIST + US + Crypto)",
  "product_goals": {
    "audience": "Turkish retail traders & investors (intermediate–advanced)",
    "primary_actions": [
      "Global symbol search (BIST/US/Crypto)",
      "Monitor watchlists with live quotes",
      "Analyze symbol with candles + indicators + news",
      "Backtest strategies and review metrics",
      "Track portfolio P&L",
      "Create alerts",
      "Chat with AI models (switchable)"
    ],
    "success_criteria": [
      "Feels like a premium trading terminal (Bloomberg/TradingView vibe)",
      "High information density without clutter",
      "Fast scanning: numbers align, minimal jitter",
      "Keyboard-friendly navigation",
      "Dark theme with strong contrast and low glare"
    ],
    "localization": {
      "default_language": "tr-TR",
      "secondary_language": "en-US",
      "ui_copy_tone": "Serious, concise, finance-native. Prefer short Turkish labels with optional English sublabels in tooltips."
    }
  },

  "brand_attributes": [
    "Trustworthy",
    "Terminal-grade",
    "Fast",
    "Data-dense",
    "Premium"
  ],

  "inspiration_refs": {
    "visual_vibe": [
      {
        "name": "TradingView (dark theme + chart clarity)",
        "url": "https://www.tradingview.com/lightweight-charts/"
      },
      {
        "name": "Bloomberg Terminal (density + alignment discipline)",
        "url": "https://pineify.app/resources/blog/bloomberg-terminal-vs-tradingview-2025-comparison-for-traders-analysts-and-teams"
      }
    ],
    "ui_search_queries_used": [
      "2026 dark trading dashboard design Bloomberg Terminal TradingView vibe typography color tokens UI patterns",
      "2026 lightweight-charts dark theme trading dashboard UI examples watchlist table microinteractions"
    ]
  },

  "typography": {
    "font_pairing": {
      "ui": {
        "google_font": "IBM Plex Sans",
        "fallback": "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial"
      },
      "numbers": {
        "google_font": "IBM Plex Mono",
        "fallback": "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Liberation Mono, monospace"
      }
    },
    "usage_rules": [
      "Use IBM Plex Sans for all UI labels, navigation, headings.",
      "Use IBM Plex Mono for prices, % change, P&L, timestamps, OHLC, indicator values.",
      "Enable tabular numerals where possible (Tailwind: tabular-nums) to reduce number jitter.",
      "Keep line-height tight in tables (leading-5) and looser in reading areas like news (leading-6)."
    ],
    "type_scale_tailwind": {
      "h1": "text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight",
      "h2": "text-base md:text-lg font-medium text-muted-foreground",
      "section_title": "text-sm font-semibold tracking-wide uppercase text-muted-foreground",
      "table_value": "text-sm font-medium tabular-nums",
      "table_label": "text-xs text-muted-foreground",
      "kpi_value": "text-2xl font-semibold tabular-nums",
      "kpi_delta": "text-xs font-medium tabular-nums",
      "mono_small": "text-xs font-medium font-mono tabular-nums"
    }
  },

  "color_system": {
    "mode": "dark-first",
    "notes": [
      "Avoid pure black/white to reduce glare.",
      "Use one primary accent for focus/selection; use semantic colors for up/down.",
      "Tables should be mostly solid colors; gradients only as subtle section accents (<=20% viewport)."
    ],
    "tokens_css_variables": {
      "implementation_location": "/app/frontend/src/index.css",
      "replace_shadcn_defaults": true,
      "css": ":root {\n  /* Terminal Noir tokens (dark-first) */\n  --bg-0: 222 22% 6%;      /* app shell */\n  --bg-1: 222 20% 8%;      /* panels */\n  --bg-2: 222 18% 10%;     /* elevated */\n  --bg-3: 222 16% 12%;     /* hover */\n\n  --fg-0: 210 40% 98%;     /* primary text */\n  --fg-1: 215 18% 78%;     /* secondary */\n  --fg-2: 215 12% 62%;     /* muted */\n\n  --border-0: 220 14% 18%;\n  --border-1: 220 12% 24%;\n\n  /* Brand accent (no purple): ocean-cyan */\n  --accent-0: 190 92% 45%;\n  --accent-1: 190 92% 55%;\n  --accent-2: 190 70% 35%;\n\n  /* Semantics */\n  --up: 152 72% 45%;       /* green */\n  --down: 8 78% 55%;       /* red */\n  --warn: 38 92% 55%;      /* amber */\n  --info: 205 90% 55%;     /* blue */\n\n  /* Chart */\n  --chart-grid: 220 10% 22%;\n  --chart-crosshair: 210 10% 55%;\n\n  /* Shadcn mapping */\n  --background: var(--bg-0);\n  --foreground: var(--fg-0);\n  --card: var(--bg-1);\n  --card-foreground: var(--fg-0);\n  --popover: var(--bg-2);\n  --popover-foreground: var(--fg-0);\n  --primary: var(--accent-0);\n  --primary-foreground: 222 22% 8%;\n  --secondary: var(--bg-2);\n  --secondary-foreground: var(--fg-0);\n  --muted: var(--bg-2);\n  --muted-foreground: var(--fg-2);\n  --accent: var(--bg-2);\n  --accent-foreground: var(--fg-0);\n  --destructive: var(--down);\n  --destructive-foreground: 210 40% 98%;\n  --border: var(--border-0);\n  --input: var(--border-0);\n  --ring: var(--accent-1);\n\n  --radius: 0.65rem;\n}\n\n.dark {\n  /* keep .dark for compatibility; same tokens */\n  --background: var(--bg-0);\n  --foreground: var(--fg-0);\n  --card: var(--bg-1);\n  --card-foreground: var(--fg-0);\n  --popover: var(--bg-2);\n  --popover-foreground: var(--fg-0);\n  --primary: var(--accent-0);\n  --primary-foreground: 222 22% 8%;\n  --secondary: var(--bg-2);\n  --secondary-foreground: var(--fg-0);\n  --muted: var(--bg-2);\n  --muted-foreground: var(--fg-2);\n  --accent: var(--bg-2);\n  --accent-foreground: var(--fg-0);\n  --destructive: var(--down);\n  --destructive-foreground: 210 40% 98%;\n  --border: var(--border-0);\n  --input: var(--border-0);\n  --ring: var(--accent-1);\n }\n"
    },
    "semantic_usage": {
      "positive": "text-[hsl(var(--up))]",
      "negative": "text-[hsl(var(--down))]",
      "warning": "text-[hsl(var(--warn))]",
      "focus_ring": "focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] focus-visible:ring-offset-0"
    },
    "allowed_gradients": {
      "rule": "Gradients only as large section backgrounds / decorative overlays; never on tables/cards; never >20% viewport.",
      "examples_tailwind": [
        "bg-[radial-gradient(1200px_circle_at_20%_0%,hsla(190,92%,45%,0.18),transparent_55%)]",
        "bg-[radial-gradient(900px_circle_at_80%_10%,hsla(152,72%,45%,0.10),transparent_50%)]"
      ]
    },
    "texture_noise": {
      "use": "Add subtle noise overlay to reduce banding and add premium feel.",
      "css_snippet": "/* Add once on app shell */\n.terminal-noise::before {\n  content: \"\";\n  position: fixed;\n  inset: 0;\n  pointer-events: none;\n  background-image: url('data:image/svg+xml;utf8,<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"160\" height=\"160\"><filter id=\"n\"><feTurbulence type=\"fractalNoise\" baseFrequency=\"0.8\" numOctaves=\"3\" stitchTiles=\"stitch\"/></filter><rect width=\"160\" height=\"160\" filter=\"url(%23n)\" opacity=\"0.08\"/></svg>');\n  mix-blend-mode: overlay;\n  opacity: 0.35;\n}\n"
    }
  },

  "layout": {
    "grid": {
      "desktop_shell": "[sidebar 280px] + [main fluid] + [right rail 360px optional]",
      "mobile_shell": "Top bar + bottom nav (optional) + drawers for watchlist/news/chat",
      "max_width": "No max-width on terminal pages; use full viewport with internal padding",
      "padding": {
        "page": "px-3 sm:px-4 lg:px-6",
        "panel": "p-3 sm:p-4",
        "dense_table": "px-2 py-1.5"
      },
      "spacing_scale": {
        "xs": "2",
        "sm": "3",
        "md": "4",
        "lg": "6",
        "xl": "8"
      }
    },
    "navigation_pattern": {
      "sidebar": {
        "style": "Terminal sidebar with grouped nav + watchlist shortcuts",
        "components": [
          "sheet (mobile)",
          "scroll-area",
          "separator",
          "button (ghost)",
          "badge"
        ],
        "tailwind": "bg-[hsl(var(--bg-1))] border-r border-[hsl(var(--border-0))]"
      },
      "topbar": {
        "contains": [
          "Global symbol search (Command)",
          "Market selector chips (BIST / US / Crypto)",
          "Connection status pill",
          "Language toggle (TR/EN)",
          "Theme toggle (optional, default dark)"
        ],
        "tailwind": "sticky top-0 z-40 bg-[hsl(var(--bg-0))]/80 backdrop-blur border-b border-[hsl(var(--border-0))]"
      }
    }
  },

  "components": {
    "component_path": {
      "shadcn_primary": "/app/frontend/src/components/ui/",
      "use_only_for": [
        "dropdown-menu",
        "dialog",
        "sheet",
        "command",
        "tabs",
        "table",
        "select",
        "calendar",
        "sonner",
        "tooltip",
        "hover-card",
        "resizable",
        "scroll-area"
      ]
    },

    "shell_components": {
      "AppShell": {
        "description": "3-column terminal shell with resizable panels.",
        "shadcn": ["resizable", "scroll-area", "separator", "sheet"],
        "notes": [
          "Use ResizablePanelGroup for desktop: sidebar | main | right rail.",
          "On mobile: collapse sidebar/right rail into Sheet drawers."
        ],
        "data_testids": [
          "app-shell",
          "app-sidebar",
          "app-topbar",
          "app-right-rail"
        ]
      },
      "ModuleCard": {
        "description": "Terminal module container (dense header + content).",
        "shadcn": ["card", "separator"],
        "tailwind": "bg-[hsl(var(--bg-1))] border border-[hsl(var(--border-0))] shadow-[0_0_0_1px_rgba(255,255,255,0.02)]",
        "header": "flex items-center justify-between gap-3 px-3 py-2",
        "title": "text-xs font-semibold tracking-wide uppercase text-[hsl(var(--fg-2))]",
        "data_testids": ["module-card"]
      }
    },

    "search": {
      "GlobalSymbolSearch": {
        "shadcn": ["command", "badge", "dialog"],
        "behavior": [
          "Cmd/Ctrl+K opens Command palette.",
          "Results grouped: BIST, US, Crypto.",
          "Each result row shows: symbol, name, last price, % change, market badge.",
          "Keyboard: arrows navigate, Enter opens /symbol/:id."
        ],
        "row_tailwind": "flex items-center justify-between gap-3 px-2 py-2 rounded-md hover:bg-[hsl(var(--bg-3))]",
        "badges": {
          "BIST": "bg-[hsl(var(--bg-2))] text-[hsl(var(--fg-1))] border border-[hsl(var(--border-0))]",
          "US": "bg-[hsl(var(--bg-2))] text-[hsl(var(--fg-1))] border border-[hsl(var(--border-0))]",
          "CRYPTO": "bg-[hsl(var(--bg-2))] text-[hsl(var(--fg-1))] border border-[hsl(var(--border-0))]"
        },
        "data_testids": [
          "global-symbol-search",
          "global-symbol-search-input",
          "global-symbol-search-result-row"
        ]
      }
    },

    "tables": {
      "TerminalTable": {
        "shadcn": ["table", "scroll-area"],
        "rules": [
          "Use sticky header for long lists.",
          "Use mono + tabular-nums for numeric columns.",
          "Right-align numeric columns.",
          "Row hover uses bg-3; selected row uses subtle accent outline.",
          "Flash updates: when price changes, briefly tint cell background (up/down) with 150–250ms fade."
        ],
        "tailwind": {
          "table": "w-full text-sm",
          "th": "sticky top-0 bg-[hsl(var(--bg-1))] text-[hsl(var(--fg-2))] text-xs font-semibold uppercase tracking-wide",
          "td": "py-2 px-2 border-b border-[hsl(var(--border-0))]",
          "row": "hover:bg-[hsl(var(--bg-3))] transition-colors",
          "num": "text-right font-mono tabular-nums"
        },
        "data_testids": [
          "terminal-table",
          "terminal-table-row"
        ]
      }
    },

    "watchlists": {
      "WatchlistPanel": {
        "shadcn": ["tabs", "button", "dropdown-menu", "dialog", "input", "table"],
        "layout": "Tabs for multiple watchlists + dense table.",
        "actions": [
          "Create watchlist",
          "Rename",
          "Delete",
          "Add symbol",
          "Pin symbol"
        ],
        "data_testids": [
          "watchlists-tabs",
          "watchlist-create-button",
          "watchlist-add-symbol-button",
          "watchlist-table"
        ]
      }
    },

    "charts": {
      "library_recommendation": {
        "primary": "tradingview/lightweight-charts",
        "why": [
          "Best performance for candles + crosshair",
          "TradingView-like feel",
          "Easy real-time updates",
          "Works well in dense dashboards"
        ],
        "secondary": "recharts (for equity curve, drawdown, allocation pie)",
        "install": {
          "lightweight_charts": "npm i lightweight-charts",
          "recharts": "npm i recharts"
        }
      },
      "LightweightChartTheme": {
        "candles": {
          "upColor": "hsl(var(--up))",
          "downColor": "hsl(var(--down))",
          "wickUpColor": "hsl(var(--up))",
          "wickDownColor": "hsl(var(--down))"
        },
        "layout": {
          "background": "hsl(var(--bg-1))",
          "textColor": "hsl(var(--fg-1))"
        },
        "grid": {
          "vertLines": "rgba(255,255,255,0.06)",
          "horzLines": "rgba(255,255,255,0.06)"
        },
        "crosshair": {
          "color": "rgba(255,255,255,0.22)",
          "labelBackground": "rgba(20,24,30,0.9)"
        },
        "js_scaffold": "// SymbolChart.js (scaffold)\nimport { useEffect, useRef } from 'react';\nimport { createChart } from 'lightweight-charts';\n\nexport default function SymbolChart({ candles, indicators }) {\n  const ref = useRef(null);\n\n  useEffect(() => {\n    if (!ref.current) return;\n\n    const chart = createChart(ref.current, {\n      layout: {\n        background: { type: 'solid', color: 'hsl(var(--bg-1))' },\n        textColor: 'hsl(var(--fg-1))',\n        fontFamily: 'IBM Plex Sans, ui-sans-serif, system-ui',\n      },\n      grid: {\n        vertLines: { color: 'rgba(255,255,255,0.06)' },\n        horzLines: { color: 'rgba(255,255,255,0.06)' },\n      },\n      rightPriceScale: { borderColor: 'rgba(255,255,255,0.10)' },\n      timeScale: { borderColor: 'rgba(255,255,255,0.10)' },\n      crosshair: {\n        vertLine: { color: 'rgba(255,255,255,0.22)' },\n        horzLine: { color: 'rgba(255,255,255,0.22)' },\n      },\n      handleScroll: true,\n      handleScale: true,\n    });\n\n    const candleSeries = chart.addCandlestickSeries({\n      upColor: 'hsl(var(--up))',\n      downColor: 'hsl(var(--down))',\n      wickUpColor: 'hsl(var(--up))',\n      wickDownColor: 'hsl(var(--down))',\n      borderVisible: false,\n    });\n\n    candleSeries.setData(candles || []);\n\n    const ro = new ResizeObserver(() => {\n      chart.applyOptions({ width: ref.current.clientWidth, height: ref.current.clientHeight });\n    });\n    ro.observe(ref.current);\n\n    return () => {\n      ro.disconnect();\n      chart.remove();\n    };\n  }, [candles]);\n\n  return (\n    <div\n      ref={ref}\n      data-testid=\"symbol-candlestick-chart\"\n      className=\"h-[360px] w-full rounded-lg border border-[hsl(var(--border-0))] bg-[hsl(var(--bg-1))]\"\n    />\n  );\n}\n"
      },
      "IndicatorControls": {
        "shadcn": ["toggle-group", "select", "slider", "popover", "tooltip"],
        "behavior": [
          "Overlay toggles: SMA(20/50/200), Bollinger.",
          "Subpanel toggles: RSI, MACD.",
          "Indicator settings in Popover (period, source)."
        ],
        "data_testids": [
          "indicator-toggle-sma",
          "indicator-toggle-rsi",
          "indicator-toggle-macd",
          "indicator-toggle-bollinger"
        ]
      }
    },

    "backtester": {
      "StrategyTemplateSelector": {
        "shadcn": ["select", "tabs", "card"],
        "templates": ["SMA crossover", "RSI mean-reversion", "MACD"],
        "data_testids": ["backtester-strategy-select"]
      },
      "ParameterForm": {
        "shadcn": ["form", "input", "select", "slider", "button"],
        "rules": [
          "Use compact inline labels.",
          "Show defaults + validation hints.",
          "Primary CTA: 'Backtest Çalıştır' (Run Backtest)."
        ],
        "data_testids": [
          "backtester-run-button",
          "backtester-parameter-input"
        ]
      },
      "ResultsDashboard": {
        "shadcn": ["card", "tabs", "table", "badge"],
        "charts": ["Equity curve (Recharts LineChart)", "Drawdown (AreaChart)"],
        "metrics": ["Return", "Sharpe", "Max Drawdown", "Win rate", "Trades"],
        "data_testids": [
          "backtest-metrics",
          "backtest-equity-curve",
          "backtest-drawdown-chart",
          "backtest-trades-table"
        ]
      }
    },

    "portfolio": {
      "PositionsTable": {
        "shadcn": ["table", "badge", "dropdown-menu"],
        "columns": ["Symbol", "Qty", "Avg", "Last", "P&L", "%", "Value"],
        "data_testids": ["portfolio-positions-table"]
      },
      "AllocationChart": {
        "library": "recharts",
        "chart": "PieChart",
        "data_testids": ["portfolio-allocation-pie"]
      },
      "PnLCards": {
        "shadcn": ["card"],
        "data_testids": ["portfolio-pnl-cards"]
      }
    },

    "alerts": {
      "CreateAlertForm": {
        "shadcn": ["dialog", "form", "select", "input", "button", "switch"],
        "fields": ["Symbol", "Condition (price/RSI/MACD)", "Threshold", "Direction", "Repeat"],
        "data_testids": [
          "alerts-create-button",
          "alerts-create-form",
          "alerts-submit-button"
        ]
      },
      "AlertsList": {
        "shadcn": ["table", "badge", "button"],
        "states": ["active", "triggered", "paused"],
        "data_testids": ["alerts-list-table"]
      }
    },

    "news": {
      "NewsFeed": {
        "shadcn": ["scroll-area", "hover-card", "badge", "separator"],
        "rules": [
          "Show source + timestamp in mono.",
          "Headline in UI font; summary truncated.",
          "HoverCard reveals full summary + open link."
        ],
        "data_testids": ["symbol-news-feed"]
      }
    },

    "ai_chat": {
      "ChatLayout": {
        "shadcn": ["tabs", "select", "textarea", "button", "scroll-area", "badge"],
        "model_selector": ["OpenAI GPT-5", "Claude Sonnet 4.5", "Gemini 2.5"],
        "behavior": [
          "Sticky composer at bottom.",
          "Messages grouped with subtle separators.",
          "Symbol-context badges above composer (click to remove)."
        ],
        "data_testids": [
          "ai-chat-model-select",
          "ai-chat-history",
          "ai-chat-input",
          "ai-chat-send-button"
        ]
      }
    },

    "toasts": {
      "library": "sonner",
      "component": "/app/frontend/src/components/ui/sonner.jsx",
      "rules": [
        "Use for: alert created, watchlist saved, backtest completed, polling disconnected.",
        "Keep copy short in Turkish; include symbol when relevant."
      ],
      "data_testids": ["toast"]
    }
  },

  "motion_microinteractions": {
    "principles": [
      "Motion communicates state changes (price ticks, selection, connection).",
      "Avoid decorative motion in dense tables.",
      "Respect prefers-reduced-motion."
    ],
    "recommended_library": {
      "name": "framer-motion",
      "install": "npm i framer-motion",
      "use_cases": [
        "Panel entrance (Sheet/Drawer)",
        "Price tick flash (opacity fade)",
        "Chat message appear",
        "Alert triggered pulse"
      ]
    },
    "hover_states": {
      "buttons": "hover:bg-[hsl(var(--bg-3))]",
      "rows": "hover:bg-[hsl(var(--bg-3))]",
      "links": "hover:text-[hsl(var(--accent-1))]"
    },
    "press_states": {
      "buttons": "active:translate-y-[1px] active:opacity-95"
    },
    "price_flash": {
      "rule": "On quote update, flash cell background for 180ms then fade out over 220ms.",
      "classes": {
        "up": "bg-[hsla(152,72%,45%,0.14)]",
        "down": "bg-[hsla(8,78%,55%,0.14)]"
      }
    }
  },

  "accessibility": {
    "requirements": [
      "WCAG AA contrast for text on dark surfaces.",
      "Visible focus rings on all interactive elements.",
      "Keyboard navigation: Cmd/Ctrl+K search, Esc closes dialogs, arrow navigation in Command.",
      "Use aria-labels for icon-only buttons.",
      "Prefer reduced motion support."
    ],
    "focus_style": "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--ring))] focus-visible:ring-offset-0",
    "table_accessibility": [
      "Use <TableHead> for headers.",
      "Ensure row actions are reachable via keyboard (DropdownMenuTrigger as button)."
    ]
  },

  "data_density_rules": {
    "tables": [
      "Default row height: 36–40px.",
      "Numeric columns right-aligned.",
      "Use separators instead of heavy borders.",
      "Avoid zebra striping; use hover + selected states only."
    ],
    "cards": [
      "Use KPI cards sparingly; prefer tables for lists.",
      "KPI cards should have compact headers and mono values."
    ]
  },

  "page_blueprints": {
    "routes": {
      "/": {
        "name": "Markets Overview",
        "layout": "Main: Movers tables + mini charts; Right rail: News + Alerts summary",
        "modules": [
          "Top Gainers/Losers (BIST/US/Crypto tabs)",
          "Most Active",
          "Top Crypto",
          "Connection status"
        ],
        "data_testids": ["page-markets-overview"]
      },
      "/symbol/:id": {
        "name": "Symbol Detail",
        "layout": "Main: Chart + indicator controls; Below: RSI/MACD panels; Right rail: News + AI commentary",
        "modules": [
          "OHLC strip (mono)",
          "Candlestick chart",
          "Indicator toggles",
          "News feed",
          "AI commentary panel"
        ],
        "data_testids": ["page-symbol-detail"]
      },
      "/backtester": {
        "name": "Backtester",
        "layout": "Left: strategy + params; Main: results metrics + charts; Bottom: trades table",
        "data_testids": ["page-backtester"]
      },
      "/portfolio": {
        "name": "Portfolio",
        "layout": "Top: P&L cards; Main: positions table; Right: allocation pie + notes",
        "data_testids": ["page-portfolio"]
      },
      "/watchlists": {
        "name": "Watchlists",
        "layout": "Full: watchlist tabs + table; Right rail optional: quick add + notes",
        "data_testids": ["page-watchlists"]
      },
      "/alerts": {
        "name": "Alerts",
        "layout": "Top: create alert; Main: active/triggered tabs; Right: recent triggers",
        "data_testids": ["page-alerts"]
      },
      "/chat": {
        "name": "AI Chat",
        "layout": "Main: chat history; Right rail: symbol context + quick prompts",
        "data_testids": ["page-ai-chat"]
      }
    }
  },

  "icons": {
    "library": "lucide-react",
    "usage": [
      "Use icons only as functional affordances (search, bell, star, settings).",
      "Icon buttons must have aria-label and data-testid."
    ]
  },

  "images": {
    "image_urls": [
      {
        "category": "background_texture",
        "description": "No external images required; use CSS noise overlay for premium terminal feel.",
        "urls": []
      }
    ]
  },

  "instructions_to_main_agent": [
    "Update /app/frontend/src/index.css tokens to Terminal Noir palette (dark-first).",
    "Remove any centered App layout; keep full-width terminal shell.",
    "Use shadcn/ui components from /app/frontend/src/components/ui (JS files) for dialogs, dropdowns, command palette, tables, tabs, sheets.",
    "All interactive and key informational elements MUST include data-testid (kebab-case).",
    "Use lightweight-charts for candlesticks + indicators overlays; use recharts for equity curve/drawdown/pie.",
    "Implement Cmd/Ctrl+K global search using Command component.",
    "Ensure numeric columns use font-mono + tabular-nums and right alignment.",
    "Add microinteractions: row hover, selected state, price flash on updates, subtle panel transitions (no transition: all).",
    "UI language default Turkish; keep labels short (e.g., 'İzleme Listesi', 'Uyarılar', 'Portföy', 'Geri Test')."
  ],

  "general_ui_ux_design_guidelines_appendix": "<General UI UX Design Guidelines>\n    - You must **not** apply universal transition. Eg: `transition: all`. This results in breaking transforms. Always add transitions for specific interactive elements like button, input excluding transforms\n    - You must **not** center align the app container, ie do not add `.App { text-align: center; }` in the css file. This disrupts the human natural reading flow of text\n   - NEVER: use AI assistant Emoji characters like`🤖🧠💭💡🔮🎯📚🎭🎬🎪🎉🎊🎁🎀🎂🍰🎈🎨🎰💰💵💳🏦💎🪙💸🤑📊📈📉💹🔢🏆🥇 etc for icons. Always use **FontAwesome cdn** or **lucid-react** library already installed in the package.json\n\n **GRADIENT RESTRICTION RULE**\nNEVER use dark/saturated gradient combos (e.g., purple/pink) on any UI element.  Prohibited gradients: blue-500 to purple 600, purple 500 to pink-500, green-500 to blue-500, red to pink etc\nNEVER use dark gradients for logo, testimonial, footer etc\nNEVER let gradients cover more than 20% of the viewport.\nNEVER apply gradients to text-heavy content or reading areas.\nNEVER use gradients on small UI elements (<100px width).\nNEVER stack multiple gradient layers in the same viewport.\n\n**ENFORCEMENT RULE:**\n    • Id gradient area exceeds 20% of viewport OR affects readability, **THEN** use solid colors\n\n**How and where to use:**\n   • Section backgrounds (not content backgrounds)\n   • Hero section header content. Eg: dark to light to dark color\n   • Decorative overlays and accent elements only\n   • Hero section with 2-3 mild color\n   • Gradients creation can be done for any angle say horizontal, vertical or diagonal\n\n- For AI chat, voice application, **do not use purple color. Use color like light green, ocean blue, peach orange etc**\n\n</Font Guidelines>\n\n- Every interaction needs micro-animations - hover states, transitions, parallax effects, and entrance animations. Static = dead. \n   \n- Use 2-3x more spacing than feels comfortable. Cramped designs look cheap.\n\n- Subtle grain textures, noise overlays, custom cursors, selection states, and loading animations: separates good from extraordinary.\n   \n- Before generating UI, infer the visual style from the problem statement (palette, contrast, mood, motion) and immediately instantiate it by setting global design tokens (primary, secondary/accent, background, foreground, ring, state colors), rather than relying on any library defaults. Don't make the background dark as a default step, always understand problem first and define colors accordingly\n    Eg: - if it implies playful/energetic, choose a colorful scheme\n           - if it implies monochrome/minimal, choose a black–white/neutral scheme\n\n**Component Reuse:**\n\t- Prioritize using pre-existing components from src/components/ui when applicable\n\t- Create new components that match the style and conventions of existing components when needed\n\t- Examine existing components to understand the project's component patterns before creating new ones\n\n**IMPORTANT**: Do not use HTML based component like dropdown, calendar, toast etc. You **MUST** always use `/app/frontend/src/components/ui/ ` only as a primary components as these are modern and stylish component\n\n**Best Practices:**\n\t- Use Shadcn/UI as the primary component library for consistency and accessibility\n\t- Import path: ./components/[component-name]\n\n**Export Conventions:**\n\t- Components MUST use named exports (export const ComponentName = ...)\n\t- Pages MUST use default exports (export default function PageName() {...})\n\n**Toasts:**\n  - Use `sonner` for toasts\"\n  - Sonner component are located in `/app/src/components/ui/sonner.tsx`\n\nUse 2–4 color gradients, subtle textures/noise overlays, or CSS-based noise to avoid flat visuals.\n</General UI UX Design Guidelines>"
}
