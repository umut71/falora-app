import React from 'react';

// İletişim sayfası — PayTR ve Play Store denetimleri için zorunlu destek kanalı bilgileri.
export default function ContactPage() {
  return (
    <div className="max-w-2xl mx-auto mt-10 p-6">
      <div className="bg-mystic-900/70 border border-gold-500/20 backdrop-blur rounded-xl shadow p-8 text-gold-100 leading-relaxed">
        <h1 className="text-3xl font-bold text-gold-300 mb-6">İletişim</h1>

        <p className="mb-6">
          Falora ekibi olarak her türlü soru, öneri, şikâyet ve destek talebiniz için buradayız.
          Mesajlarınıza en geç 48 saat içinde yanıt veriyoruz.
        </p>

        <div className="space-y-4">
          <div className="flex items-start gap-3 bg-mystic-950/60 border border-gold-500/20 rounded-lg p-4">
            <span className="text-2xl">📧</span>
            <div>
              <h2 className="font-bold text-gold-300">Destek E-postası</h2>
              <a href="mailto:berkyurekumut@gmail.com" className="text-gold-400 underline">
                berkyurekumut@gmail.com
              </a>
              <p className="text-sm text-gold-100/70 mt-1">
                Hesap işlemleri, ödeme sorunları ve teknik destek için.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-mystic-950/60 border border-gold-500/20 rounded-lg p-4">
            <span className="text-2xl">🌐</span>
            <div>
              <h2 className="font-bold text-gold-300">Web Sitesi</h2>
              <p>falora.com.tr</p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-mystic-950/60 border border-gold-500/20 rounded-lg p-4">
            <span className="text-2xl">📍</span>
            <div>
              <h2 className="font-bold text-gold-300">Adres</h2>
              <p>Çanakkale, Türkiye</p>
            </div>
          </div>

          <div className="flex items-start gap-3 bg-mystic-950/60 border border-gold-500/20 rounded-lg p-4">
            <span className="text-2xl">🕐</span>
            <div>
              <h2 className="font-bold text-gold-300">Destek Saatleri</h2>
              <p>Hafta içi 09.00 – 18.00 (GMT+3)</p>
              <p className="text-sm text-gold-100/70 mt-1">
                Mesai saatleri dışındaki talepler ilk iş gününde yanıtlanır.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-8 border-t border-gold-500/20 pt-6">
          <h2 className="font-bold text-gold-300 mb-2">Hesap Silme Talepleri</h2>
          <p className="text-sm text-gold-100/80">
            Hesabınızı ve tüm verilerinizi kalıcı olarak silmek için web sitemizde giriş yaptıktan
            sonra <strong>Profilim &gt; Tehlikeli Bölge &gt; Hesabımı Kalıcı Olarak Sil</strong>{' '}
            adımlarını, mobil uygulamada ise <strong>Ayarlar &gt; Hesabımı Sil</strong> adımlarını
            izleyebilirsiniz. Dilerseniz kayıtlı e-posta adresinizden{' '}
            <a href="mailto:berkyurekumut@gmail.com" className="text-gold-400 underline">berkyurekumut@gmail.com</a>{' '}
            adresine "Hesap Silme Talebi" konulu bir e-posta da gönderebilirsiniz; talebiniz en geç
            48 saat içinde işleme alınır.
          </p>
        </div>
      </div>
    </div>
  );
}
