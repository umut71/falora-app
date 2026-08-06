
# FALORA — Google Play Store Yükleme Rehberi

Build tamamlandığında elinizde bir **.aab** (Android App Bundle) dosyası olacak.
Build durumunu buradan takip edebilirsiniz:
https://expo.dev/accounts/umut71/projects/falora/builds

Build bittiğinde aynı sayfadan **"Download"** butonuyla `.aab` dosyasını indirin.

---

## 1. Google Play Console Hesabı

1. https://play.google.com/console adresine gidin.
2. Google hesabınızla giriş yapın ve **25 USD** (tek seferlik) geliştirici kayıt ücretini ödeyin.
3. Kimlik doğrulama adımlarını tamamlayın (1-2 gün sürebilir).

## 2. Uygulama Oluşturma

1. Play Console → **"Uygulama oluştur"** (Create app).
2. Bilgiler:
   - **Uygulama adı:** FALORA
   - **Varsayılan dil:** Türkçe (tr-TR)
   - **Uygulama mı, oyun mu:** Uygulama
   - **Ücretsiz mi, ücretli mi:** Ücretsiz (uygulama içi satın alma var)
3. Beyanları onaylayıp oluşturun.

## 3. Mağaza Kaydı (Store Listing)

**Büyüme → Mağaza kaydı** bölümünde doldurulması gerekenler:

- **Kısa açıklama** (80 karakter): örn. "Yapay zekâ destekli kahve falı, astroloji ve günlük burç yorumları."
- **Tam açıklama** (4000 karakter): Uygulamanın özelliklerini anlatın (kahve falı, doğum haritası, günlük burçlar, sesli fal vb.). Eğlence amaçlı olduğunu mutlaka belirtin.
- **Uygulama simgesi:** 512×512 PNG
- **Öne çıkan görsel (feature graphic):** 1024×500 PNG/JPG
- **Ekran görüntüleri:** En az 2 adet telefon ekran görüntüsü (16:9 veya 9:16)

## 4. Zorunlu Politika Formları

**Politika → Uygulama içeriği** altında:

1. **Gizlilik politikası URL'si:** Web sitenizdeki gizlilik politikası sayfasının linki (örn. `https://siteniz.com/privacy`). Zorunludur.
2. **Veri güvenliği formu (Data safety):**
   - Toplanan veriler: e-posta, ad, doğum bilgileri, fotoğraf (fincan fotoğrafı)
   - Verilerin şifreli iletildiğini (HTTPS) belirtin.
3. **İçerik derecelendirmesi:** Anketi doldurun. "Fal/astroloji" eğlence kategorisidir; genellikle **3+ / Herkes** çıkar.
4. **Hedef kitle:** 18+ önerilir (fal içeriği ve ödeme içerdiği için).
5. **Reklam beyanı:** Uygulamada reklam yoksa "Hayır".

## 5. AAB Dosyasını Yükleme

1. **Test et ve yayınla → Üretim (Production)** → **"Yeni sürüm oluştur"**.
2. **Play App Signing**'i kabul edin (imzalama anahtarınız zaten EAS/Expo sunucusunda güvenle saklanıyor).
3. İndirdiğiniz `.aab` dosyasını sürükleyip bırakın.
4. **Sürüm notları** yazın (örn. "İlk sürüm 🎉").
5. **Kaydet → İncele → Üretime sun**.

> 💡 İlk yayında Google, üretime göndermeden önce **kapalı test** (closed testing) zorunluluğu getirebilir: 12 test kullanıcısıyla 14 gün test şartı (kişisel geliştirici hesapları için). Bu durumda önce "Kapalı test" kanalına yükleyip test süreci sonrası üretime geçersiniz.

## 6. İnceleme Süreci

- Google incelemesi genellikle **1-7 gün** sürer.
- Onaylandığında uygulama Play Store'da yayınlanır.
- Sonraki güncellemelerde sadece şu komutu çalıştırmanız yeterli
  (versionCode otomatik artar):

```
cd astro-coffee-platform\mobile
npx eas-cli build --platform android --profile production
```

---

## Önemli Hatırlatmalar

- ✅ İmzalama anahtarı (keystore) EAS tarafından oluşturuldu ve Expo hesabınızda saklanıyor — kaybolmaz.
- ⚠️ Yayına almadan önce Render'daki `ADMIN_BOOTSTRAP_PASSWORD` değerini güçlü bir şifreyle değiştirin.
- ⚠️ Uygulama içi satın alma / abonelik satıyorsanız Google, **Google Play Billing** kullanımını zorunlu tutar. Web üzerinden ödeme alıp mobilde sadece içerik gösteriyorsanız, mobil uygulamada harici ödeme linki bulundurmamaya dikkat edin (politika ihlali sayılabilir).
- 📷 Fincan fotoğrafı için kamera/galeri izin açıklamaları `app.json`'da tanımlı.
