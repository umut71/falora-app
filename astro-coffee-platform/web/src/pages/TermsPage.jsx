import React from 'react';

// Kullanım Koşulları — PayTR ve Google Play Store onay süreçleri için zorunlu sayfa.
export default function TermsPage() {
  return (
    <div className="max-w-3xl mx-auto mt-10 p-6">
      <div className="bg-mystic-900/70 border border-gold-500/20 backdrop-blur rounded-xl shadow p-8 text-gold-100 leading-relaxed">
        <h1 className="text-3xl font-bold text-gold-300 mb-6">Kullanım Koşulları</h1>
        <p className="text-gold-100/60 text-sm mb-6">Son güncelleme: 4 Ağustos 2026</p>

        <section className="mb-6">
          <h2 className="text-xl font-bold text-gold-300 mb-2">1. Taraflar ve Kapsam</h2>
          <p>
            Bu Kullanım Koşulları ("Koşullar"), falora.com.tr web sitesini ve Falora mobil
            uygulamasını (birlikte "Platform") kullanan tüm kullanıcılar için geçerlidir. Platformu
            kullanarak bu Koşulları okuduğunuzu, anladığınızı ve kabul ettiğinizi beyan etmiş
            olursunuz.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-bold text-gold-300 mb-2">2. Hizmetin Niteliği</h2>
          <p className="mb-2">
            Falora; yapay zeka destekli kahve falı yorumu, günlük burç yorumu ve yıldız haritası
            (doğum haritası) hizmetleri sunan bir dijital eğlence platformudur.
          </p>
          <p className="font-semibold text-gold-200">
            ÖNEMLİ: Platformda sunulan tüm yorumlar ve içerikler YALNIZCA EĞLENCE AMAÇLIDIR.
            Hiçbir içerik; tıbbi, hukuki, finansal veya psikolojik danışmanlık niteliği taşımaz ve
            bu amaçlarla kullanılamaz. Önemli kararlarınızda daima ilgili alanın uzmanlarına
            başvurunuz.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-bold text-gold-300 mb-2">3. Üyelik ve Hesap Güvenliği</h2>
          <ul className="list-disc list-inside space-y-1">
            <li>Platforma üye olmak için 18 yaşını doldurmuş olmanız gerekir.</li>
            <li>Kayıt sırasında doğru ve güncel bilgiler vermekle yükümlüsünüz.</li>
            <li>Hesap bilgilerinizin gizliliğini korumak sizin sorumluluğunuzdadır.</li>
            <li>Hesabınızı istediğiniz an uygulama içinden veya berkyurekumut@gmail.com üzerinden kalıcı olarak silebilirsiniz.</li>
          </ul>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-bold text-gold-300 mb-2">4. Ücretlendirme ve Abonelik</h2>
          <ul className="list-disc list-inside space-y-1">
            <li>Platformda ücretsiz ve ücretli hizmet paketleri bulunmaktadır.</li>
            <li>Ödemeler, BDDK lisanslı ödeme kuruluşu PayTR üzerinden güvenli şekilde tahsil edilir.</li>
            <li>Abonelik paketleri satın alındığı anda tanımlanır; kullanılmamış kredilerin iadesi, mesafeli sözleşmeler mevzuatı kapsamında değerlendirilir.</li>
            <li>Fiyatlar ve paket içerikleri önceden bildirilmek suretiyle değiştirilebilir.</li>
          </ul>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-bold text-gold-300 mb-2">5. Kullanıcı Yükümlülükleri</h2>
          <ul className="list-disc list-inside space-y-1">
            <li>Platforma hukuka aykırı, müstehcen veya üçüncü kişilerin haklarını ihlal eden içerik yüklemek yasaktır.</li>
            <li>Platformun işleyişini bozacak otomatik araçlar (bot, scraper vb.) kullanılamaz.</li>
            <li>Yüklenen fotoğrafların size ait olması veya yükleme hakkına sahip olmanız gerekir.</li>
          </ul>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-bold text-gold-300 mb-2">6. Fikri Mülkiyet</h2>
          <p>
            Platformdaki tüm marka, logo, tasarım, yazılım ve içerikler Falora'ya aittir ve fikri
            mülkiyet mevzuatı ile korunmaktadır. Yazılı izin olmaksızın kopyalanamaz ve çoğaltılamaz.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-bold text-gold-300 mb-2">7. Sorumluluğun Sınırlandırılması</h2>
          <p>
            Platformdaki yorumlar yapay zeka tarafından eğlence amaçlı üretilmektedir. Falora, bu
            yorumlara dayanılarak alınan kararlardan ve doğacak sonuçlardan sorumlu tutulamaz.
            Platform "olduğu gibi" sunulmakta olup kesintisiz erişim garanti edilmez.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-bold text-gold-300 mb-2">8. Değişiklikler</h2>
          <p>
            Falora bu Koşulları güncelleme hakkını saklı tutar. Güncel sürüm her zaman bu sayfada
            yayımlanır ve yayımlandığı tarihte yürürlüğe girer.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gold-300 mb-2">9. Uygulanacak Hukuk ve İletişim</h2>
          <p>
            Bu Koşullar Türkiye Cumhuriyeti hukukuna tabidir. Her türlü soru ve talebiniz için:{' '}
            <a href="mailto:berkyurekumut@gmail.com" className="text-gold-400 underline">berkyurekumut@gmail.com</a>
          </p>
        </section>
      </div>
    </div>
  );
}
