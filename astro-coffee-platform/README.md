# Astro & Coffee Fortune Platform

Astroloji (günlük burç yorumları) ve yapay zeka destekli kahve fincanı falı sunan tam kapsamlı platform. Üç bileşen içerir:

- **backend/** — Node.js/Express REST API (web ve mobil tarafından paylaşılır)
- **web/** — React + Vite + Tailwind web uygulaması
- **mobile/** — Expo/React Native mobil uygulama

---

## 1. Mimari Özeti

```
                     ┌──────────────┐
                     │   Postgres   │
                     └──────┬───────┘
                            │
web (React) ──┐      ┌──────▼───────┐      ┌───────────────┐
               ├─────▶│  Express API │─────▶│ RouteLLM (Abacus)│
mobile (Expo)──┘      │  (backend)   │      └───────────────┘
                       └──────┬───────┘      ┌───────────────┐
                            │ BullMQ         ├─▶ Google Vision │
                     ┌──────▼───────┐        └───────────────┘
                     │    Redis     │        ┌───────────────┐
                     └──────────────┘        ├─▶ S3 Storage    │
                                              └───────────────┘
```

Fal (fortune) işleme akışı asenkron bir kuyruk (`fortune.worker.js`) üzerinden yürür:

1. Kullanıcı fotoğrafı yükler → S3'e kaydedilir, `fortunes` tablosuna `PENDING` statüsüyle satır eklenir, BullMQ job kuyruğa alınır.
2. Worker: Google Vision ile görsel analiz → NSFW filtre → RouteLLM (cheap-tier) ile yorum üretimi → kalite kontrolü.
3. Kalite kontrolü başarısız olursa veya kullanıcı PREMIUM/VIP ise → premium LLM katmanına yükseltme (escalation).
4. Sonuç `fortunes` tablosuna yazılır (`COMPLETED`/`FAILED`), istemci 2 saniyede bir polling ile sonucu sorgular.

Tüm dış servisler (RouteLLM, Google Vision, S3, TTS) **API anahtarı tanımlı değilse mock moda düşer**, böylece proje hiçbir gerçek kimlik bilgisi olmadan yerelde çalışabilir.

---

## 2. Tek Tıkla Başlatma (One-Click Start)

Gerçek API anahtarı olmadan (tam mock modda) 3 terminalde çalıştırın:

```bash
# 1) Postgres + Redis
docker compose -f astro-coffee-platform/docker-compose.yml up -d postgres redis

# 2) Backend
cd astro-coffee-platform/backend
cp .env.example .env          # MOCK_MODE=true varsayılan olarak açık gelir
npm install
npm run migrate && npm run seed
npm run dev                   # http://localhost:4000

# 3) Web
cd astro-coffee-platform/web
cp .env.example .env
npm install
npm run dev                   # http://localhost:5173

# 4) Mobil (opsiyonel)
cd astro-coffee-platform/mobile
npm install
npx expo start
```

`MOCK_MODE=true` iken: fal/burç yorumları sahte AI metniyle üretilir, görsel analiz sahte etiketlerle simüle edilir, yüklenen fotoğraflar `backend/uploads/` klasörüne kaydedilir (Supabase Storage/S3 gerekmez), Redis gerekmez (kuyruk devre dışı, işlemler eş zamanlı/inline yapılır), TTS sahte URL döner. Gerçek sağlayıcılara geçmek için `MOCK_MODE=false` yapıp ilgili API anahtarlarını (`ABACUS_API_KEY`, `GOOGLE_VISION_API_KEY`, `SUPABASE_*`/`S3_*`, `TTS_PROVIDER`) doldurmanız yeterlidir — kod değişikliği gerekmez.

## 2.1 Prodüksiyon Mimarisi ve Gerekli Hesaplar

Yerel mock mimarinin yanında, bu proje aşağıdaki (tamamı ücretsiz katmanla başlanabilen) servislerle prodüksiyona alınacak şekilde hazırlanmıştır:

- **Supabase** — Yönetilen PostgreSQL veritabanı + dosya depolama (`fortune-images` bucket'ı). Kurulum: [`SUPABASE_SETUP.md`](./SUPABASE_SETUP.md).
- **Render** — Backend (Express API) barındırma. Kurulum: [`DEPLOY_RENDER.md`](./DEPLOY_RENDER.md).
- **Vercel** — Web (React) barındırma. Kurulum: [`DEPLOY_VERCEL.md`](./DEPLOY_VERCEL.md).
- **Expo** — Mobil uygulamayı yerel cihaz/emülatörde çalıştırma. Kurulum: [`MOBILE_RUN.md`](./MOBILE_RUN.md).
- **Google Play Console** — Kullanıcının belirttiğine göre zaten mevcut; mobil uygulamanın yerel test/geliştirmesi için **gerekli değildir**, sadece gerçek mağaza yayını (AAB yükleme) için gerekir.
- **ABACUS_API_KEY / GOOGLE_VISION_API_KEY / TTS sağlayıcısı** — Sadece `MOCK_MODE=false` yapıldığında gerekir; mock modda hiçbiri gerekmez.

> **Önemli:** Hiçbir barındırma sağlayıcısının ücretsiz katmanı "kalıcı olarak ücretsiz" değildir — Render free web servisleri hareketsizlikte uykuya geçer, Supabase free projeler uzun süre kullanılmazsa duraklatılabilir. Bu proje MVP/test aşaması için ücretsiz katmanlarla çalışacak şekilde tasarlanmıştır; gerçek/ölçekli production için ücretli plana geçiş önerilir. Alan adı (domain) satın alımı bu kapsamda ele alınmamıştır.

## 3. Kurulum

### Gereksinimler
- Node.js 18+
- Docker Desktop (Postgres + Redis için) — veya yerel Postgres 14+ / Redis 6+
- (Mobil için) Expo CLI: `npm install -g expo-cli` (opsiyonel, `npx expo` de kullanılabilir)

### Backend

```bash
cd astro-coffee-platform/backend
cp .env.example .env
npm install
docker compose -f ../docker-compose.yml up -d postgres redis
npm run migrate
npm run seed
npm run dev
```

API varsayılan olarak `http://localhost:4000` üzerinde ayağa kalkar. Sağlık kontrolü: `GET /health` (db/redis/storage/mock_mode durumunu raporlar).

> **Not:** Bu ortamda Docker Desktop servisi çalışır durumda değildi, bu nedenle Postgres/Redis konteynerleri ile canlı entegrasyon testleri (`npm run sanity`) tam çalıştırılamadı. Kod tabanı `node --check` ile tüm dosyalarda sözdizimi doğrulamasından geçti; `npm run sanity` çalıştırıldığında sunucu doğru şekilde ayağa kalktı, `/health` testi geçti, sadece veritabanı gerektiren testler (signup/login/plans) Postgres kapalı olduğu için 500 döndü — bu beklenen bir durumdur, kod hatası değildir. Docker Desktop başlatıldıktan sonra veya Supabase `DATABASE_URL` eklendikten sonra tam doğrulama yapılabilir. Redis tanımlı değilse (`REDIS_URL` boş) uygulama otomatik olarak "inline" (kuyruksuz) işleme moduna düşer — bu bir hata değil, tasarım kararıdır.

### Web

```bash
cd astro-coffee-platform/web
cp .env.example .env
npm install
npm run dev
```

Varsayılan: `http://localhost:5173`, backend'e `VITE_API_BASE_URL` üzerinden bağlanır.

### Mobil (Expo)

```bash
cd astro-coffee-platform/mobile
npm install
npx expo start
```

`src/api/client.js` içindeki `API_BASE_URL`'i (veya `app.json > extra.apiBaseUrl`) gerçek backend adresinize göre güncelleyin (emülatörde `10.0.2.2`, fiziksel cihazda bilgisayarınızın LAN IP'si).

---

## 4. API Dokümantasyonu

Taban URL: `http://localhost:4000/api`. Kimlik doğrulama gerektiren uçlar `Authorization: Bearer <accessToken>` header'ı ister. Yanıt dili `Accept-Language: tr|en|es` header'ı veya `?lang=` ile seçilir (varsayılan `en`).

### Auth

**POST `/auth/signup`**
```json
// İstek
{ "email": "ayse@example.com", "password": "Sifre123!", "name": "Ayşe", "birthDate": "1995-04-12" }
// Yanıt 201
{
  "user": { "id": "uuid", "email": "ayse@example.com", "name": "Ayşe", "tier": "FREE", "zodiacSign": "aries" },
  "accessToken": "eyJ...", "refreshToken": "eyJ..."
}
```

**POST `/auth/login`**
```json
{ "email": "ayse@example.com", "password": "Sifre123!" }
```
Yanıt: `signup` ile aynı şekil.

**POST `/auth/refresh`**
```json
{ "refreshToken": "eyJ..." }
```
Yanıt: `{ "accessToken": "eyJ...", "refreshToken": "eyJ..." }`

**GET `/auth/me`** (auth) → Giriş yapmış kullanıcının profilini döner.

### Burç Yorumları (Horoscope)

**GET `/horoscopes?sign=aries&period=daily`** → Herkese açık, belirli burç için önceden üretilmiş yorumu döner (cron ile günlük 03:00 UTC'de tüm burçlar × diller için üretilir, DB'den okunur — LLM her istekte çağrılmaz).

**GET `/horoscopes/:sign`** → Aynı, path param ile.

### Fal (Coffee Fortune)

**POST `/fortunes/upload`** (auth, `multipart/form-data`, alan adı `image`)
```
image=<file>, question="Aşk hayatım nasıl?"
```
```json
// Yanıt 202
{ "fortuneId": "uuid", "status": "PENDING" }
```
Kredi yetersizse `402 Payment Required` döner.

**GET `/fortunes/:id`** (auth) → Polling için.
```json
{
  "id": "uuid", "status": "COMPLETED",
  "interpretation": "Fincanınızda gördüğümüz kuş figürü...",
  "audioUrl": "https://.../tts/uuid.mp3",
  "disclaimer": "Bu yorum eğlence amaçlıdır, bilimsel bir dayanağı yoktur."
}
```

**GET `/fortunes`** (auth) → Kullanıcının geçmiş falları (sayfalanmış).

**POST `/fortunes/:id/tts`** (auth, PREMIUM/VIP) → Yorum için sesli anlatım üretimini tetikler (aksi halde gece toplu iş ile otomatik üretilir).

### Abonelik & Kredi

**GET `/subscriptions/plans`** → Ülkeye göre yerelleştirilmiş fiyatlarla plan listesi (FREE/STARTER/PREMIUM/VIP).

**POST `/subscriptions/purchase`** (auth)
```json
{ "tier": "PREMIUM", "provider": "mock" }
```

**GET `/subscriptions/history`** (auth) → Kredi/abonelik işlem geçmişi.

### Fiyatlandırma

**GET `/pricing/:tier`** → Belirli bir üyelik seviyesinin, kullanıcının IP'sinden çözümlenen ülke/para birimine göre yerel fiyatı (vergi + komisyon dahil).

### Admin (auth + admin rolü)

- `GET /admin/users` — kullanıcı listesi/arama
- `GET /admin/fortunes` — tüm fal kayıtları, statü filtresi
- `PATCH /admin/pricing/:tier` — fiyat/komisyon güncelleme
- `GET /admin/stats` — kullanım/gelir özet istatistikleri

### Sağlık

**GET `/health`** → `{ "status": "ok" }`

---

## 5. Dağıtım Notları ve Maliyet Optimizasyonu

### 5.0 Adım Adım Dağıtım Rehberleri
1. [`SUPABASE_SETUP.md`](./SUPABASE_SETUP.md) — Supabase projesi oluşturma, `supabase/schema.sql` çalıştırma, storage bucket kontrolü.
2. [`DEPLOY_RENDER.md`](./DEPLOY_RENDER.md) — Backend'i Render'a dağıtma (`render.yaml` blueprint ile).
3. [`DEPLOY_VERCEL.md`](./DEPLOY_VERCEL.md) — Web uygulamasını Vercel'e dağıtma.
4. [`MOBILE_RUN.md`](./MOBILE_RUN.md) — Mobil uygulamayı yerel/emülatör/fiziksel cihazda çalıştırma.
5. [`IMPLEMENTATION_AUDIT.md`](./IMPLEMENTATION_AUDIT.md) — Bu dağıtım-hazır hale getirme çalışmasının tam denetim raporu (değişen dosyalar, doğrulama sonuçları, bilinçli kararlar).

### Ortam Değişkenleri
`backend/.env.example` içinde tüm değişkenler listelenmiştir: `MOCK_MODE`, `DATABASE_URL`, `REDIS_URL`, `JWT_ACCESS_SECRET`/`JWT_REFRESH_SECRET`, `ADMIN_BOOTSTRAP_EMAIL`/`PASSWORD`, `ABACUS_API_KEY`, `ROUTELLM_*_MODEL`, `GOOGLE_VISION_API_KEY`, `NSFW_CONFIDENCE_THRESHOLD`, `LOCAL_UPLOADS_DIR`, `S3_*`, `TTS_PROVIDER`, `RATE_LIMIT_*`, `CORS_ORIGINS`. Kök dizindeki `.env.example` tüm uygulamalar (backend/web/mobile) için tek bir referans dosyasıdır.

### Çalıştırma Modeli
- API sunucusu ve arka plan işçileri (`fortune.worker.js`, cron job'lar) aynı process içinde `server.js` tarafından başlatılır (basitlik için). Trafik arttıkça worker'ı ayrı bir process/servis olarak ayırmak (örn. ayrı bir Docker servisi + `node src/jobs/fortune.worker.js`) önerilir — kuyruk (BullMQ/Redis) zaten ayrık olduğundan bu ayrım kod değişikliği gerektirmez.
- Migrasyonlar: `npm run migrate` (Sequelize CLI, `.sequelizerc` ile yapılandırılmış). Seed: `npm run seed` (fiyatlandırma tablosunu doldurur).
- İlk admin kullanıcı `ADMIN_BOOTSTRAP_EMAIL`/`PASSWORD` env değişkenleri tanımlıysa uygulama açılışında otomatik oluşturulur (`bootstrap/adminBootstrap.js`).

### Maliyet Optimizasyonu Kararları (zaten uygulanmıştır)
1. **Ucuz/Premium LLM Katmanlaması**: Tüm fal yorumları varsayılan olarak RouteLLM'in ucuz modeliyle üretilir; sadece (a) kalite kontrolü başarısız olursa veya (b) kullanıcı PREMIUM/VIP ise premium modele yükseltme yapılır (`fortune.worker.js`). Bu, çoğu kullanıcı için LLM maliyetini en aza indirir.
2. **Burç Yorumu Önbellekleme**: Günlük burç yorumları kullanıcı isteği anında değil, günde bir kez cron ile (03:00 UTC) tüm burç × dil kombinasyonları için üretilip DB'ye yazılır. Aynı gün içindeki tüm okuma istekleri DB'den karşılanır, LLM çağrısı yapılmaz.
3. **Toplu Gece TTS Üretimi**: Sesli anlatım, her istek anında değil, gece toplu iş ile (04:00 UTC) sadece PREMIUM/VIP kullanıcıların o günkü tamamlanmış falları için üretilir; bu, TTS API çağrı sayısını azaltır.
4. **NSFW/Kalite Ön Filtreleme**: Uygunsuz veya düşük kaliteli görseller LLM'e gönderilmeden Vision/NSFW aşamasında elenir, gereksiz LLM maliyeti önlenir.
5. **Kredi Sistemi + Günlük Sıfırlama**: FREE kullanıcılar günde 1 kredi ile sınırlıdır (satır kilitleme ile transactional düşüm, `credit.service.js`), kötüye kullanım/aşırı API tüketimi önlenir.
6. **Reklam Geliri (Web)**: FREE tier kullanıcılarına `AdBanner` bileşeni ile reklam alanı gösterilir (AdSense placeholder), ücretsiz kullanıcılardan da gelir elde edilmesi hedeflenir.
7. **Net Kâr Hesabı**: Her satın alma için brüt fiyattan **%15 mağaza/platform komisyonu** ve **%20 vergi** (ülkeye göre override edilebilir) otomatik olarak düşülüp net gelir raporlanır (`pricing.service.js#getLocalizedPrice` → `netRevenue`), finans/admin raporlaması için hazır tutulur.

### Ölçeklendirme Önerileri
- Redis/BullMQ zaten job kuyruklama sağladığından, `fortune.worker.js` birden fazla process/instance olarak paralel çalıştırılabilir (yatay ölçekleme).
- Depolama varsayılan olarak yerel `/uploads` klasörüne yazar (`MOCK_MODE=true` veya S3 kimlik bilgisi yoksa); üretimde gerçek S3/uyumlu depolamaya (kimlik bilgileri girilerek) otomatik geçiş yapılır, kod değişikliği gerekmez.
- Rate limiting (`rateLimit.middleware.js`) varsayılan olarak IP bazlı; üretimde kullanıcı bazlı + tier bazlı limitler eklenmesi önerilir.

---

## 6. Varsayımlar Listesi

Geliştirme sırasında yapılan ve gerçek API anahtarları/iş kararları olmadan ilerlemek için alınan varsayımlar:

1. **Mock Sağlayıcılar / MOCK_MODE**: Kök seviyede `MOCK_MODE=true` env değişkeni (veya ilgili API anahtarlarının tanımsız olması) tüm dış servisleri (`routellm.service.js`, `vision.service.js`, `nsfw.service.js`, `s3.service.js`, `tts.service.js`) deterministik/sahte veri döndüren mock moda geçirir. Görseller bu modda `backend/uploads/` klasörüne kaydedilir (S3 yerine). Bu, uygulamanın sıfır dış bağımlılıkla yerelde tam işlevsel çalışmasını sağlar.
2. **Kimlik Doğrulama**: JWT tabanlı access (15 dk) + refresh (30 gün) token modeli; refresh token'lar DB'de saklanmaz (stateless), rotasyon istemci tarafında yönetilir.
3. **Üyelik Seviyeleri ve Kredi Miktarları** (`config/index.js`): FREE = günlük 1 kredi/0 soru hakkı; STARTER = 10 kredi/5 soru; PREMIUM = 30 kredi/20 soru; VIP = sınırsız (-1). Bu değerler ürün ekibi tarafından netleştirilene kadar makul varsayılan değerler olarak seçilmiştir.
4. **Fiyatlandırma & Net Kâr**: Varsayılan taban fiyatlar STARTER $4.99, PREMIUM $9.99, VIP $19.99 (USD). İş kuralı olarak brüt gelirden **%15 mağaza/platform komisyonu** ve **%20 vergi** düşülerek net kâr hesaplanır (`pricing.service.js` — `netRevenue = basePrice - commissionAmount - taxAmount`); ülkeye özel satırlarda vergi oranı override edilebilir (örn. DE %19). Yerelleştirme, kullanıcının IP adresinden ülke/para birimi tahmini ile yapılır (ip-api.com, mock fallback ile).
5. **NSFW Eşiği**: Güven skoru ≥ 0.75 olan görseller uygunsuz olarak işaretlenir ve fal üretimi engellenir (`NSFW_CONFIDENCE_THRESHOLD`).
6. **Kalite Kontrolü**: Üretilen yorum metni; minimum uzunluk, dil tutarlılığı ve basit toksisite/anlamsızlık sezgiselleri ile değerlendirilir (`qualityCheck.service.js`). Gerçek bir moderasyon API'si yerine kural tabanlı bir yaklaşım kullanılmıştır — üretimde daha güçlü bir moderasyon servisi ile değiştirilmesi önerilir.
7. **Diller**: Sadece `en`, `tr`, `es` desteklenir; tüm statik metinler (`i18n/*.json`) bu üç dilde sağlanmıştır.
8. **Fal Sonucu Sorgulama**: Gerçek zamanlı push/websocket yerine istemci (web + mobil) 2 saniyelik polling ile sonucu sorgular — daha basit bir mimari tercih edilmiştir; üretimde WebSocket/SSE ile değiştirilebilir.
9. **Reklam Entegrasyonu**: Gerçek bir reklam SDK'sı (AdSense/AdMob) entegre edilmemiştir; yalnızca yer tutucu bileşen (`AdBanner.jsx`) eklenmiştir, gerçek reklam birimi kodları üretimde eklenmelidir.
10. **Admin Yetkilendirme**: Basit rol tabanlı (`role: 'admin'`) yetkilendirme kullanılmıştır, ayrı bir izin/rol yönetim sistemi yoktur.
11. **Test Kapsamı**: `tests/sanity.test.js`, gerçek bir Postgres/Redis örneğine ihtiyaç duyan temel duman testleri (sağlık kontrolü, kayıt/giriş, yetkisiz erişim reddi) içerir; bu ortamda Docker Desktop çalışmadığından bu testler canlı olarak çalıştırılamamış, sadece statik sözdizimi doğrulaması (`node --check`) ve kısmi çalışma zamanı denemesi (DB bağlantısına kadar) yapılabilmiştir.

---

## 7. Proje Yapısı

```
astro-coffee-platform/
├── backend/     # Express API, worker'lar, cron job'lar, migrasyonlar
├── web/         # React + Vite web uygulaması
├── mobile/      # Expo/React Native mobil uygulama
├── supabase/    # schema.sql (Supabase DB + storage kurulumu)
└── docker-compose.yml  # yerel postgres + redis (opsiyonel backend servisi)
```

---

## 8. Sorun Giderme (Troubleshooting)

- **`docker ps` / `docker compose` bağlanamıyor**: Docker Desktop kurulu ama başlatılmamış olabilir. Docker Desktop'ı açıp tekrar deneyin, veya Docker kullanmadan yerel Postgres/Redis kurup `DATABASE_URL`/`REDIS_URL`'i buna göre ayarlayın.
- **`SequelizeConnectionRefusedError`**: `DATABASE_URL` çalışan bir Postgres'e işaret etmiyor. Yerelde Docker Postgres'i başlatın (`docker compose up -d postgres`) veya Supabase `DATABASE_URL`'inizi (Project Settings → Database → Connection string) `.env`'e girin.
- **Redis bağlanamıyor / kullanmak istemiyorum**: `REDIS_URL`'i boş bırakın — uygulama otomatik olarak Redis'siz (inline işleme) modda çalışır, hiçbir hata vermez.
- **`vite: command not found` (web)**: `npm install` çalıştırılmamış. `cd web && npm install` yapın.
- **Vercel'de CORS hatası**: Backend'in (Render) `CORS_ORIGINS` env değişkenine Vercel domain'inizi eklemeyi unutmayın, ardından Render servisini yeniden başlatın.
- **Supabase Storage'a yükleme başarısız/local'e düşüyor**: `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY` yanlış veya `fortune-images` bucket'ı oluşturulmamış olabilir — `SUPABASE_SETUP.md`'deki adımları tekrar kontrol edin. Uygulama bu durumda otomatik olarak yerel diske kaydederek çalışmaya devam eder (crash olmaz).
- **Mobil uygulama backend'e bağlanamıyor**: Fiziksel cihazda `localhost` çalışmaz — `mobile/.env` içindeki `EXPO_PUBLIC_API_BASE_URL`'i bilgisayarınızın LAN IP'sine (örn. `http://192.168.1.50:4000`) veya deploy edilmiş Render URL'ine ayarlayın.
