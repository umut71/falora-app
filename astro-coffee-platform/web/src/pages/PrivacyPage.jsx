import React from 'react';

// Gizlilik Politikası — PayTR ve Google Play Store onay süreçleri için zorunlu sayfa.
export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto mt-10 p-6">
      <div className="bg-mystic-900/70 border border-gold-500/20 backdrop-blur rounded-xl shadow p-8 text-gold-100 leading-relaxed">
        <h1 className="text-3xl font-bold text-gold-300 mb-6">Gizlilik Politikası</h1>
        <p className="text-gold-100/60 text-sm mb-6">Son güncelleme: 4 Ağustos 2026</p>

        <section className="mb-6">
          <h2 className="text-xl font-bold text-gold-300 mb-2">1. Genel Bilgilendirme</h2>
          <p>
            Falora ("Uygulama", "Platform") olarak kişisel verilerinizin gizliliğine ve güvenliğine
            büyük önem veriyoruz. Bu Gizlilik Politikası, falora.com.tr web sitesi ve Falora mobil
            uygulaması üzerinden topladığımız kişisel verilerin nasıl işlendiğini, saklandığını ve
            korunduğunu 6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") ve ilgili mevzuat
            kapsamında açıklamaktadır.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-bold text-gold-300 mb-2">2. Toplanan Veriler</h2>
          <ul className="list-disc list-inside space-y-1">
            <li><strong>Hesap bilgileri:</strong> E-posta adresi, görünen ad ve şifre (şifreler geri döndürülemez şekilde şifrelenerek saklanır).</li>
            <li><strong>Fal içerikleri:</strong> Yüklediğiniz kahve fincanı fotoğrafları ve oluşturulan fal yorumları.</li>
            <li><strong>Yıldız haritası verileri:</strong> Doğum tarihi, doğum saati ve doğum yeri bilgileri (yalnızca harita hesaplaması için kullanılır).</li>
            <li><strong>Kullanım verileri:</strong> Uygulama içi işlem geçmişi, kredi hareketleri ve tercih edilen dil bilgisi.</li>
            <li><strong>Ödeme bilgileri:</strong> Ödemeler PayTR gibi lisanslı ödeme kuruluşları üzerinden gerçekleştirilir. Kredi kartı bilgileriniz sunucularımızda kesinlikle saklanmaz.</li>
          </ul>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-bold text-gold-300 mb-2">3. Verilerin Kullanım Amaçları</h2>
          <ul className="list-disc list-inside space-y-1">
            <li>Fal ve yıldız haritası yorumlarının oluşturulması ve size sunulması,</li>
            <li>Hesabınızın yönetilmesi ve kimlik doğrulamanın sağlanması,</li>
            <li>Abonelik ve ödeme işlemlerinin gerçekleştirilmesi,</li>
            <li>Yasal yükümlülüklerin yerine getirilmesi,</li>
            <li>Hizmet kalitesinin iyileştirilmesi.</li>
          </ul>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-bold text-gold-300 mb-2">4. Verilerin Paylaşımı</h2>
          <p>
            Kişisel verileriniz; yasal zorunluluklar dışında üçüncü kişilerle paylaşılmaz, satılmaz
            veya kiralanmaz. Fal yorumlarının üretilmesi için görsel ve metin verileri, veri işleme
            sözleşmeleri kapsamında çalıştığımız yapay zeka hizmet sağlayıcılarına yalnızca yorum
            oluşturma amacıyla iletilir. Ödeme işlemleri, BDDK lisanslı ödeme kuruluşu PayTR
            aracılığıyla güvenli şekilde gerçekleştirilir.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-bold text-gold-300 mb-2">5. Verilerin Saklanması ve Güvenliği</h2>
          <p>
            Verileriniz, endüstri standardı şifreleme yöntemleri ile korunan sunucularda saklanır.
            Hesabınızı sildiğinizde tüm fallarınız, yıldız haritalarınız ve profil bilgileriniz
            kalıcı olarak silinir. Hesap silme işlemini uygulama içindeki "Hesabımı Sil" seçeneği
            ile veya berkyurekumut@gmail.com adresine e-posta göndererek talep edebilirsiniz.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-bold text-gold-300 mb-2">6. KVKK Kapsamındaki Haklarınız</h2>
          <p className="mb-2">KVKK'nın 11. maddesi uyarınca aşağıdaki haklara sahipsiniz:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Kişisel verilerinizin işlenip işlenmediğini öğrenme,</li>
            <li>İşlenmişse buna ilişkin bilgi talep etme,</li>
            <li>Verilerin düzeltilmesini veya silinmesini isteme,</li>
            <li>İşlemenin sonuçlarına itiraz etme,</li>
            <li>Zarara uğramanız hâlinde zararın giderilmesini talep etme.</li>
          </ul>
          <p className="mt-2">
            Bu haklarınızı kullanmak için <a href="mailto:berkyurekumut@gmail.com" className="text-gold-400 underline">berkyurekumut@gmail.com</a> adresine
            başvurabilirsiniz.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-bold text-gold-300 mb-2">7. Çerezler</h2>
          <p>
            Web sitemizde oturum yönetimi ve temel işlevsellik için zorunlu çerezler kullanılmaktadır.
            Üçüncü taraf reklam çerezleri kullanılması durumunda ayrıca bilgilendirme yapılır.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-bold text-gold-300 mb-2">8. İletişim</h2>
          <p>
            Gizlilik Politikamız hakkındaki tüm soru ve talepleriniz için:{' '}
            <a href="mailto:berkyurekumut@gmail.com" className="text-gold-400 underline">berkyurekumut@gmail.com</a>
          </p>
        </section>
      </div>
    </div>
  );
}
