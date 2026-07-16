# Mobil Uygulamayı Çalıştırma (MOBILE_RUN.md)

## 1. Kurulum

```bash
cd astro-coffee-platform/mobile
npm install
```

## 2. API Adresini Ayarlama

`mobile/.env.example` dosyasını `mobile/.env` olarak kopyalayın ve
`EXPO_PUBLIC_API_BASE_URL` değerini ayarlayın:

- **Emülatör (aynı bilgisayar):** `http://localhost:4000/api`
- **Gerçek telefon (aynı Wi-Fi ağı):** bilgisayarınızın yerel ağ IP adresi,
  örn. `http://192.168.1.50:4000/api` (Windows'ta `ipconfig` ile bulabilirsiniz)
- **Production backend (Render):** `https://<servis-adiniz>.onrender.com/api`

Backend koduna hiçbir gizli anahtar (API key, service-role key vb.) gömülmez
— mobil uygulama sadece bu genel API adresini kullanır.

## 3. Çalıştırma

```bash
npx expo start
```

Açılan QR kodu **Expo Go** uygulamasıyla (App Store / Play Store'dan
indirilebilir) telefonunuzla okutun, veya terminalde `a` tuşuna basarak
Android emülatöründe, `i` ile iOS simülatöründe açın.

## 4. Gerçek Cihaz Notları

- Telefon ve bilgisayar aynı Wi-Fi ağında olmalıdır.
- Windows güvenlik duvarı yerel ağ bağlantılarını engelliyorsa, Node.js için
  gelen bağlantılara izin verin.
- `localhost` bir telefondan asla backend'inize erişemez — yukarıdaki LAN IP
  veya production URL'sini kullanmanız gerekir.

## 5. Ödeme/Abonelik Entegrasyonları

Google Play / App Store içi satın alma entegrasyonları bu sürümde **mock/stub**
durumdadır — gerçek ödeme akışı bağlanmamıştır. Google Play Console
hesabınız zaten mevcut olduğundan (kullanıcı notu), yerel test için ekstra bir
hesap gerekmez; gerçek yayına almadan önce satın alma SDK'sının (örn.
`react-native-iap`) gerçek ürün kimlikleriyle entegre edilmesi ayrı bir
aşamadır.

## 6. Production Build (opsiyonel, ileri aşama)

Bu görev kapsamında ele alınmadı. Gerçek bir mağaza yayını için `eas build`
(EAS — Expo Application Services) kullanmanız gerekecek; bu ayrı bir Expo
hesabı ve yapılandırması gerektirir.
