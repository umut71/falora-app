# Vercel'e Web Uygulamasını Deploy Etme (DEPLOY_VERCEL.md)

## 1. Projeyi İçe Aktarma

1. https://vercel.com üzerinde hesap açın / giriş yapın, GitHub reponuzu
   bağlayın.
2. **Add New > Project** ile bu repoyu seçin.
3. **Root Directory** olarak `astro-coffee-platform/web` seçin (çok
   önemli — repo kökünü değil, web klasörünü seçmelisiniz).
4. Vercel Vite projelerini otomatik algılar:
   - Build Command: `npm run build`
   - Output Directory: `dist`
   (Bu ayarlar `web/vercel.json` içinde de tanımlıdır, gerekirse manuel
   girin.)

## 2. Ortam Değişkeni Ayarlama

**Project Settings > Environment Variables** kısmına ekleyin:

```
VITE_API_BASE_URL=https://<render-backend-adresiniz>.onrender.com/api
```

Render backend'inizi henüz deploy etmediyseniz önce `DEPLOY_RENDER.md`
adımlarını tamamlayın, sonra bu adrese geri dönün.

## 3. Deploy

1. **Deploy** butonuna basın.
2. Build tamamlandığında Vercel size bir domain verir (örn.
   `https://astro-coffee.vercel.app`).

## 4. CORS'u Güncelleme (Render tarafında)

Render'daki backend servisinin `CORS_ORIGINS` ortam değişkenine bu Vercel
domain'ini ekleyin (bkz. `DEPLOY_RENDER.md` adım 5), aksi halde web
uygulaması API isteklerinde CORS hatası alır.

## 5. Doğrulama

Deploy edilen Vercel URL'sini açın ve şunları test edin:

- Giriş / kayıt (login/register) çalışıyor mu?
- Kahve fincanı fotoğrafı yükleme çalışıyor mu?
- Yükleme sonrası durum sorgulama (polling) sonuç döndürüyor mu?

Herhangi bir adımda ağ hatası görürseniz, önce tarayıcı konsolunda CORS
hatası olup olmadığını kontrol edin (adım 4).

## Notlar

- Vercel'in ücretsiz (Hobby) planı kişisel/test projeleri için uygundur;
  hiçbir barındırma sağlayıcısı kalıcı olarak ücretsiz değildir.
- Özel bir domain (kendi alan adınız) bağlamak isteğe bağlıdır ve bu görevde
  ele alınmamıştır (domain satın alma ileriye bırakıldı).
