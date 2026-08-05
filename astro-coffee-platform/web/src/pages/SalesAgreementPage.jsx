import React from 'react';

// Mesafeli Satış Sözleşmesi — PayTR mağaza onayı için zorunlu hukuki sayfa.
export default function SalesAgreementPage() {
  return (
    <div className="max-w-3xl mx-auto mt-10 p-6">
      <div className="bg-mystic-900/70 border border-gold-500/20 backdrop-blur rounded-xl shadow p-8 text-gold-100 leading-relaxed">
        <h1 className="text-3xl font-bold text-gold-300 mb-6">Mesafeli Satış Sözleşmesi</h1>
        <p className="text-sm text-gold-100/60 mb-6">Son güncelleme: 5 Ağustos 2026</p>

        <h2 className="text-xl font-bold text-gold-300 mt-6 mb-2">1. Taraflar</h2>
        <p className="mb-4">
          İşbu Mesafeli Satış Sözleşmesi ("Sözleşme"); bir tarafta{' '}
          <strong>Falora</strong> ("SATICI") ile diğer tarafta falora.com.tr web sitesi veya
          Falora mobil uygulaması üzerinden dijital hizmet satın alan kullanıcı ("ALICI")
          arasında, aşağıda belirtilen hüküm ve şartlar çerçevesinde elektronik ortamda
          kurulmuştur.
        </p>
        <ul className="list-disc list-inside mb-4 space-y-1 text-gold-100/90">
          <li>Satıcı Web Sitesi: falora.com.tr</li>
          <li>
            Satıcı E-posta:{' '}
            <a href="mailto:berkyurekumut@gmail.com" className="text-gold-400 underline">
              berkyurekumut@gmail.com
            </a>
          </li>
        </ul>

        <h2 className="text-xl font-bold text-gold-300 mt-6 mb-2">2. Sözleşmenin Konusu</h2>
        <p className="mb-4">
          İşbu Sözleşme'nin konusu; ALICI'nın, SATICI'ya ait falora.com.tr web sitesi ve/veya
          Falora mobil uygulaması üzerinden elektronik ortamda sipariş verdiği, nitelikleri ve
          satış fiyatı platformda belirtilen <strong>dijital içerik hizmetlerinin</strong>{' '}
          (kahve falı yorumu, yıldız haritası analizi, günlük burç yorumu ve fal/soru kredisi
          paketleri) satışı ve ifası ile ilgili olarak 6502 sayılı Tüketicinin Korunması
          Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği hükümleri gereğince tarafların
          hak ve yükümlülüklerinin belirlenmesidir.
        </p>

        <h2 className="text-xl font-bold text-gold-300 mt-6 mb-2">3. Hizmetin Nitelikleri ve Fiyat</h2>
        <ul className="list-disc list-inside mb-4 space-y-1 text-gold-100/90">
          <li>
            Satın alınan hizmet, yapay zekâ destekli dijital fal/astroloji yorumu ve/veya
            kredi paketidir; fiziksel bir teslimat söz konusu değildir.
          </li>
          <li>
            Paket içerikleri (fal hakkı ve soru hakkı adetleri) ve KDV dahil satış fiyatları,
            ödeme sayfasında ve "Planlar" sayfasında açıkça gösterilir.
          </li>
          <li>Ödemeler, PayTR güvenli ödeme altyapısı üzerinden tahsil edilir.</li>
        </ul>

        <h2 className="text-xl font-bold text-gold-300 mt-6 mb-2">4. Hizmetin İfası</h2>
        <p className="mb-4">
          Ödemenin başarıyla tamamlanmasının ardından satın alınan krediler ALICI'nın
          hesabına <strong>anında ve otomatik olarak</strong> tanımlanır. Dijital içerik,
          ALICI'nın talebi (fal gönderimi, soru sorma vb.) üzerine üretilerek hesabında
          görüntülenir.
        </p>

        <h2 className="text-xl font-bold text-gold-300 mt-6 mb-2">5. Cayma Hakkı</h2>
        <p className="mb-4">
          Mesafeli Sözleşmeler Yönetmeliği'nin 15/1-ğ maddesi uyarınca,{' '}
          <strong>
            elektronik ortamda anında ifa edilen hizmetler ve tüketiciye anında teslim edilen
            gayrimaddi mallara ilişkin sözleşmelerde cayma hakkı kullanılamaz.
          </strong>{' '}
          Bu kapsamda, hesabına kredi tanımlanan ve/veya dijital içeriği (fal yorumu vb.)
          üretilen ALICI cayma hakkını kullanamaz. Henüz hiç kullanılmamış kredi paketleri
          için iade koşulları "İade ve İptal Şartları" sayfasında düzenlenmiştir.
        </p>

        <h2 className="text-xl font-bold text-gold-300 mt-6 mb-2">6. Genel Hükümler</h2>
        <ul className="list-disc list-inside mb-4 space-y-1 text-gold-100/90">
          <li>
            Falora'daki tüm yorumlar yalnızca <strong>eğlence amaçlıdır</strong>; tıbbi,
            hukuki veya finansal tavsiye niteliği taşımaz.
          </li>
          <li>Hizmetten yararlanmak için 18 yaşını doldurmuş olmak gerekir.</li>
          <li>
            ALICI, satın alma öncesinde işbu Sözleşme'yi, Gizlilik Politikası'nı ve Kullanım
            Koşulları'nı okuduğunu ve kabul ettiğini beyan eder.
          </li>
        </ul>

        <h2 className="text-xl font-bold text-gold-300 mt-6 mb-2">7. Uyuşmazlıkların Çözümü</h2>
        <p className="mb-4">
          İşbu Sözleşme'den doğan uyuşmazlıklarda, Ticaret Bakanlığı'nca ilan edilen parasal
          sınırlar dahilinde ALICI'nın yerleşim yerindeki Tüketici Hakem Heyetleri ve Tüketici
          Mahkemeleri yetkilidir.
        </p>

        <p className="text-sm text-gold-100/60 mt-8">
          Sorularınız için:{' '}
          <a href="mailto:berkyurekumut@gmail.com" className="text-gold-400 underline">
            berkyurekumut@gmail.com
          </a>
        </p>
      </div>
    </div>
  );
}
