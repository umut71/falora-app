# Render'a Backend Deploy Etme (DEPLOY_RENDER.md)

## 1. Kodu GitHub'a Gönderme

```bash
git add .
git commit -m "Deploy hazırlığı"
git push origin main
```

## 2. Render Servisi Oluşturma

1. https://render.com üzerinde hesap açın / giriş yapın, GitHub hesabınızı
   bağlayın.
2. **New > Blueprint** seçin ve bu repoyu seçin — kök dizindeki
   `render.yaml` otomatik algılanır (backend servisini `astro-coffee-backend`
   adıyla oluşturur). Blueprint kullanmak istemiyorsanız, alternatif olarak
   **New > Web Service** ile manuel oluşturabilirsiniz:
   - Root Directory: `astro-coffee-platform/backend`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Health Check Path: `/health`

## 3. Ortam Değişkenlerini Girme

Render panelinde **Environment** sekmesinden aşağıdaki değerleri girin
(hepsi `render.yaml` içinde `sync: false` olarak işaretli, yani Render sizden
manuel girmenizi ister):

- `DATABASE_URL` → Supabase connection string (bkz. `SUPABASE_SETUP.md`)
- `REDIS_URL` → boş bırakabilirsiniz (Redis olmadan da çalışır, işler satır
  içi/senkron işlenir). Gerçek bir Redis kullanmak isterseniz Render'ın
  Redis add-on'ını ekleyip URL'sini buraya girin.
- `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET` → rastgele, uzun, gizli string'ler
- `ADMIN_BOOTSTRAP_EMAIL`, `ADMIN_BOOTSTRAP_PASSWORD` → ilk admin hesabı
- `ABACUS_API_KEY`, `ABACUS_BASE_URL` → gerçek AI için (MOCK_MODE=false
  yapacaksanız gerekli)
- `GOOGLE_VISION_API_KEY` → gerçek görsel analiz için (opsiyonel)
- `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` → bkz.
  `SUPABASE_SETUP.md`
- `CORS_ORIGINS` → Vercel'e deploy ettikten SONRA, web uygulamanızın tam
  domain'ini buraya ekleyin (örn.
  `https://astro-coffee.vercel.app,http://localhost:5173`)

`MOCK_MODE` başlangıçta `true` olarak ayarlıdır — gerçek API anahtarları
olmadan da servis sorunsuz açılır. Gerçek AI/Vision/TTS kullanmaya hazır
olduğunuzda `MOCK_MODE=false` yapıp yukarıdaki anahtarları doldurun.

## 4. Deploy ve Doğrulama

1. **Manual Deploy > Deploy latest commit** ile ilk deploy'u başlatın.
2. Loglarda `Server listening on port ...` mesajını görene kadar bekleyin.
3. Tarayıcıdan `https://<servis-adiniz>.onrender.com/health` adresini açın —
   `{"success":true,"data":{"server":"ok","database":"ok",...}}` benzeri bir
   yanıt görmelisiniz.
4. Veritabanı tablolarını oluşturmak için (Supabase'de `schema.sql` çalıştırılmadıysa)
   Render **Shell** sekmesinden `npm run migrate` çalıştırabilirsiniz.

## 5. CORS'u Güncelleme

Web uygulamasını Vercel'e deploy ettikten sonra (bkz. `DEPLOY_VERCEL.md`),
Render'daki `CORS_ORIGINS` değişkenine Vercel domain'inizi ekleyip servisi
yeniden deploy edin (Environment değişikliği otomatik yeniden başlatmayı
tetikler).

## Notlar

- Render'ın ücretsiz planı hareketsiz kaldığında (uykuya) geçebilir; ilk
  istek birkaç saniye sürebilir. Hiçbir barındırma sağlayıcısı "kalıcı olarak
  ücretsiz" değildir — ciddi trafik için ücretli plana geçmeniz gerekecektir.
- Render'da kalıcı disk yoksa (free plan) `LOCAL_UPLOADS_DIR` içine yazılan
  dosyalar her deploy'da silinir — bu yüzden production'da Supabase Storage
  kullanmanız (yani `SUPABASE_URL`/`SUPABASE_SERVICE_ROLE_KEY` girilmiş olması)
  önemlidir.
