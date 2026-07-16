# Supabase Kurulumu (SUPABASE_SETUP.md)

Bu proje production veritabanı, dosya depolama ve (ileride) kimlik doğrulama
için **Supabase**'i kullanır. Bu belge sıfırdan bir Supabase projesi kurup
backend'e bağlamak için gereken tüm adımları içerir.

> Not: Supabase'in ücretsiz katmanı MVP/test amaçlıdır; ~1 hafta hareketsizlik
> sonrası proje otomatik olarak duraklatılabilir (pause). Üretim trafiği ciddi
> hale gelince ücretli plana geçmeniz gerekir.

## 1. Proje Oluşturma

1. https://supabase.com adresinde bir hesap açın / giriş yapın.
2. "New Project" tıklayın, bir isim (örn. `astro-coffee`) ve güçlü bir
   veritabanı şifresi belirleyin, en yakın bölgeyi seçin.
3. Proje oluşturulduktan sonra (1-2 dakika sürer) **Project Settings**
   sayfasına gidin.

## 2. Şemayı Kurma

1. Sol menüden **SQL Editor** > **New query** açın.
2. Bu depodaki `supabase/schema.sql` dosyasının TAMAMINI kopyalayıp
   editöre yapıştırın.
3. **Run** butonuna basın. Script idempotent'tir (tekrar çalıştırılabilir),
   hata almazsınız.
4. Bu işlem şunları oluşturur: `users`, `subscriptions`,
   `credit_transactions`, `horoscopes`, `fortunes`, `pricing_table`,
   `audit_logs` tabloları + indeksler + RLS politikaları + `fortune-images`
   storage bucket'ı + varsayılan fiyatlandırma verisi (FREE/STARTER/PREMIUM/
   VIP).

## 3. Gerekli Ortam Değişkenlerini Kopyalama

**Project Settings > API** sayfasından:

| Değer | .env değişkeni | Notlar |
|---|---|---|
| Project URL | `SUPABASE_URL` | `https://xxxx.supabase.co` |
| `anon` `public` key | `SUPABASE_ANON_KEY` | İstemci tarafında (web/mobile) da güvenle kullanılabilir |
| `service_role` `secret` key | `SUPABASE_SERVICE_ROLE_KEY` | **SADECE backend'de**. Asla web/mobile koduna veya Git'e koymayın |

**Project Settings > Database** sayfasından:

| Değer | .env değişkeni |
|---|---|
| Connection string (URI, "Connection pooling" değil "Session") | `DATABASE_URL` |

`backend/.env` dosyanıza şu satırları ekleyin/güncelleyin:

```
DATABASE_URL=postgres://postgres:[YOUR-PASSWORD]@db.xxxx.supabase.co:5432/postgres
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...
SUPABASE_STORAGE_BUCKET=fortune-images
```

## 4. Storage Bucket Kontrolü

`schema.sql` bucket'ı otomatik oluşturur. Doğrulamak için: **Storage** sayfasına
gidin, `fortune-images` bucket'ının listelendiğini ve "Public" olarak
işaretlendiğini kontrol edin. Eksikse "New bucket" ile aynı isimle (public
işaretli) manuel oluşturabilirsiniz.

## 5. Test Etme

`backend/.env` içinde `MOCK_MODE=false` ve yukarıdaki değerler girildikten
sonra:

```bash
cd backend
npm run migrate   # sequelize modelleri Supabase tablolarıyla eşleşiyor, hata vermemeli
npm run dev
curl http://localhost:4000/health
```

`/health` yanıtında `"database": "ok"` ve `"storage": "supabase"` görmelisiniz.

## 6. Güvenlik Uyarıları

- `SUPABASE_SERVICE_ROLE_KEY` tüm RLS kurallarını atlar — **kesinlikle**
  web/mobile istemci koduna, `.env.example` dosyalarına gerçek değer olarak,
  veya Git commit'lerine eklenmemelidir. Sadece Render'daki backend ortam
  değişkenlerinde tutulur.
- Web ve mobile uygulamalar Supabase'e hiç doğrudan bağlanmaz; her şey
  backend API'si üzerinden JWT auth ile yapılır (mevcut kimlik doğrulama
  sistemi değişmedi).
