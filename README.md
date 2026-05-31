# Finasist - Bireysel Finansal Asistan (BIST + ABD + Kripto)

Modern dark trading dashboard. yfinance + CoinGecko + vectorbt + multi-model AI.

Fonksiyonlar:
- Piyasalar (yükselen/düşen/hacim) - BIST, ABD, Kripto
- Sembol detayı: candlestick + SMA/Bollinger + RSI/MACD + haberler + AI yorumu
- Geri Test (vectorbt): SMA crossover / RSI mean reversion / MACD
- Portföy P&L, İzleme Listeleri, Fiyat/RSI Uyarıları
- AI Asistan (OpenAI / Anthropic / Gemini) - tek anahtarla (Emergent Universal LLM Key)

---

## ⚠️ ÖNEMLİ: İlk Kurulum Adımı (.env dosyaları)

Projeyi indirdiğinde `backend/.env` ve `frontend/.env` dosyaları **cloud önizleme** için yapılandırılmıştır (preview URL'i içerir). Localhost'ta çalıştırmak için bu iki dosyayı `.env.local` örnekleriyle değiştirmen gerekir:

**Linux / macOS:**
```bash
cp backend/.env.local backend/.env
cp frontend/.env.local frontend/.env
```

**Windows (PowerShell):**
```powershell
Copy-Item backend\.env.local backend\.env -Force
Copy-Item frontend\.env.local frontend\.env -Force
```

Sonra `backend/.env` dosyasını aç ve `EMERGENT_LLM_KEY` satırındaki `sk-emergent-REPLACE_ME` değerini kendi anahtarınla değiştir (https://app.emergent.sh → Profile → Universal Key).

> 💡 Eğer indirdiğinde `.env` dosyaları hiç gelmediyse (gitignore nedeniyle), endişelenme — `.env.local` dosyalarını `.env` adıyla kopyaladığında her şey hazır.

---

## 🪟 Windows için Tek Tıklama (.bat scriptleri)

Eğer Windows kullanıyorsan `scripts/` klasöründe hazır `.bat` dosyaları var. Sırayla çift tıkla:

| Script | Ne yapar? |
|---|---|
| `scripts\setup.bat` | `.env.local` → `.env` kopyalar (en başta bir kere çalıştır) |
| `scripts\start_docker.bat` | Docker Compose ile her şeyi başlatır (önerilen, en kolay) |
| `scripts\start_all.bat` | Mongo + Backend + Frontend'i 3 ayrı pencerede manuel başlatır |
| `scripts\dev_mongo.bat` | Sadece MongoDB'yi Docker'da başlatır |
| `scripts\dev_backend.bat` | Sadece backend'i başlatır (venv + uvicorn) |
| `scripts\dev_frontend.bat` | Sadece frontend'i başlatır (yarn) |
| `scripts\stop_all.bat` | Tüm Docker container'ları durdurur |

### Windows için adımlar:

**1.** Önce gerekli yazılımları yükle (Docker yöntemi için sadece Docker yeterli):
- **Docker Desktop** (önerilen): https://www.docker.com/products/docker-desktop
- VEYA **manuel yöntem için:** Python 3.11+, Node 18+, Yarn, MongoDB

**2.** İlk kurulum:
```cmd
scripts\setup.bat
```

**3.** `backend\.env` dosyasını Notepad ile aç ve `EMERGENT_LLM_KEY` değerini kendi anahtarınla değiştir.

**4.** Başlat (iki seçenekten birini seç):

**Seçenek A — Docker (önerilen):**
```cmd
scripts\start_docker.bat
```

**Seçenek B — Manuel (3 ayrı pencere):**
```cmd
scripts\start_all.bat
```

Tarayıcıda **http://localhost:3000** aç.

---

## Hızlı Başlangıç (Önerilen): Docker Compose

Gereksinim: Docker Desktop (Mac/Win) veya Docker + Docker Compose v2 (Linux).

```bash
# 1) Env dosyalarını oluştur
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# 2) backend/.env içine EMERGENT_LLM_KEY değerini yaz
#    (https://app.emergent.sh -> Profile -> Universal Key)

# 3) Tüm stack'i başlat
docker compose up --build
```

Açık portlar:
- Frontend: http://localhost:3000
- Backend: http://localhost:8001 (Swagger: http://localhost:8001/docs)
- MongoDB: localhost:27017

Kapatmak için `Ctrl+C`, tüm verileri silmek için `docker compose down -v`.

---

## Manuel Kurulum (Docker'sız)

### Önkoşullar
- Python 3.11+
- Node.js 18+ ve Yarn (`npm install -g yarn`)
- MongoDB 6+ (lokal kurulum **veya** `bash scripts/dev_mongo.sh` ile sadece Docker'da Mongo)

### 1) MongoDB başlat

**Seçenek A** - Lokal kurulum: https://www.mongodb.com/try/download/community

**Seçenek B** - Sadece Mongo'yu Docker'da çalıştır:
```bash
bash scripts/dev_mongo.sh
```

### 2) Backend

```bash
cp backend/.env.example backend/.env
# backend/.env içine EMERGENT_LLM_KEY ekle

cd backend
python3 -m venv .venv
source .venv/bin/activate          # Windows: .venv\Scripts\activate
pip install --upgrade pip
pip install -r requirements.txt

uvicorn server:app --host 0.0.0.0 --port 8001 --reload
```

Kolay yol (POSIX):
```bash
bash scripts/dev_backend.sh
```

Swagger UI: http://localhost:8001/docs

### 3) Frontend

Yeni terminalde:
```bash
cp frontend/.env.example frontend/.env
cd frontend
yarn install
yarn start
```

Kolay yol:
```bash
bash scripts/dev_frontend.sh
```

Uygulama: http://localhost:3000

---

## Ortam Değişkenleri

### backend/.env
| Anahtar | Açıklama |
|---|---|
| `MONGO_URL` | MongoDB bağlantı URL'i. Lokal: `mongodb://localhost:27017`, Docker compose: `mongodb://mongo:27017` |
| `DB_NAME` | Veritabanı adı, varsayılan `finasist` |
| `CORS_ORIGINS` | Virgülle ayrılmış origin listesi. Lokal: `http://localhost:3000` |
| `EMERGENT_LLM_KEY` | AI özellikleri için **zorunlu**. OpenAI/Claude/Gemini'ye tek anahtarla erişim. |

### frontend/.env
| Anahtar | Açıklama |
|---|---|
| `REACT_APP_BACKEND_URL` | Backend kök URL'i. Lokal: `http://localhost:8001` |

---

## API Hızlı Referans

| Method | Endpoint | Açıklama |
|---|---|---|
| GET | `/api/symbols/search?q=AAPL` | Sembol arama |
| GET | `/api/symbols/popular` | Popüler sembol listesi |
| GET | `/api/quote?symbol=AAPL&market=US` | Tek sembol kotasyon |
| GET | `/api/quotes?symbols=AAPL:US,BTC:CRYPTO` | Toplu kotasyon |
| GET | `/api/ohlcv?symbol=AAPL&market=US&interval=1d&period=6mo` | OHLCV mumlar |
| GET | `/api/news?symbol=AAPL&market=US` | Haberler |
| GET | `/api/markets/movers?market=US` | Yükselen/düşen/hacim liderleri |
| POST | `/api/ta` | Teknik göstergeler |
| POST | `/api/backtest` | Strateji geri testi |
| POST | `/api/ai/analyze` | AI sembol analizi |
| POST | `/api/ai/chat` | AI sohbeti |
| GET | `/api/ai/models` | Sağlayıcı + model listesi |
| CRUD | `/api/watchlists` | İzleme listeleri |
| CRUD | `/api/portfolio` | Portföy pozisyonları |
| CRUD | `/api/alerts` | Uyarılar |
| POST | `/api/alerts/evaluate` | Uyarıları manuel değerlendir |

Tüm endpointler `/api` öneki altında. Frontend `REACT_APP_BACKEND_URL + /api` çağırır.

---

## Sık Karşılaşılan Sorunlar

**1. `EMERGENT_LLM_KEY` bütçe aşımı**: GPT-5 pahalıdır. Sağ üst köşeden model'i Gemini 2.5 Flash veya Claude Haiku 4.5'a çevir.

**2. yfinance bazen boş veri döndürüyor**: Rate-limit veya geçici. 1d/1wk intervalleri tercih et. Birkaç saniye sonra tekrar dene.

**3. Binance bölgesel engel**: Bazı bölgelerden (örn. ABD/AB değil) `api.binance.com` 451 dönebilir. Kripto verisi için CoinGecko + yfinance fallback'i zaten devrede.

**4. CORS hatası**: backend/.env içindeki `CORS_ORIGINS` frontend URL'ini içermeli (örn. `http://localhost:3000`).

**5. MongoDB bağlanamıyor**: `docker ps` ile `finasist-mongo` çalışıyor mu kontrol et veya lokal MongoDB servisi açık mı bak (`mongosh`).

**6. Yarn yüklü değil**: `npm install -g yarn`

**7. Vectorbt kurulumu uzun sürüyor**: numpy/pandas C-derlemesi nedeniyle ilk kurulumda 3-5 dakika sürebilir.

---

## Lisans & Uyarı

Bu uygulama eğitim ve bilgi amaçlıdır. **Yatırım tavsiyesi değildir.** Veriler 3. parti API'lerden (yfinance, CoinGecko) çekilir ve gecikmeli/eksik olabilir.
