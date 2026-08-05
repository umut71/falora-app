import React from 'react';

// İade ve İptal Şartları — PayTR mağaza onayı için zorunlu hukuki sayfa.
export default function RefundPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto mt-10 p-6">
      <div className="bg-mystic-900/70 border border-gold-500/20 backdrop-blur rounded-xl shadow p-8 text-gold-100 leading-relaxed">
        <h1 className="text-3xl font-bold text-gold-300 mb-6">İade ve İptal Şartları</h1>
        <p className="text-sm text-gold-100/60 mb-6">Son güncelleme: 5 Ağustos 2026</p>

        <h2 className="text-xl font-bold text-gold-300 mt-6 mb-2">1. Genel Bilgi</h2>
        <p className="mb-4">
          Falora üzerinden satın alınan tüm ürünler <strong>dijital hizmetlerdir</strong>{' '}
          (fal ve soru kredisi paketleri, yapay zekâ destekli fal/astroloji yorumları).
          Fiziksel teslimat söz konusu olmadığından iade süreçleri, Mesafeli Sözleşmeler
          Yönetmeliği'nin dijital içeriklere ilişkin hükümlerine tabidir.
        </p>

        <h2 className="text-xl font-bold text-gold-300 mt-6 mb-2">2. Cayma Hakkının İstisnası</h2>
        <p className="mb-4">
          Mesafeli Sözleşmeler Yönetmeliği'nin 15/1-ğ maddesi uyarınca, elektronik ortamda
          anında ifa edilen hizmetlerde ve tüketiciye anında teslim edilen gayrimaddi
          mallarda <strong>cayma hakkı kullanılamaz</strong>. Satın alınan krediler ödeme
          sonrası hesabınıza anında tanımlandığı için bu istisna kapsamındadır.
        </p>

        <h2 className="text-xl font-bold text-gold-300 mt-6 mb-2">3. İade Yapılabilecek Durumlar</h2>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gold-100/90">
          <li>
            <strong>Hiç kullanılmamış paketler:</strong> Satın alma tarihinden itibaren{' '}
            <strong>14 gün</strong> içinde, paketteki fal ve soru haklarının{' '}
            <strong>hiçbiri kullanılmamışsa</strong>, talebiniz üzerine ücretin tamamı
            iade edilir.
          </li>
          <li>
            <strong>Teknik hata:</strong> Ödemeniz alındığı hâlde krediler hesabınıza
            tanımlanmadıysa veya sistemsel bir hata nedeniyle hizmet üretilemediyse
            (ör. fal yorumu oluşturulamadıysa), ilgili kredi otomatik olarak hesabınıza
            iade edilir; talep hâlinde ücret iadesi yapılır.
          </li>
          <li>
            <strong>Mükerrer ödeme:</strong> Aynı paket için yanlışlıkla birden fazla
            ödeme alınmışsa fazla tahsilat iade edilir.
          </li>
        </ul>

        <h2 className="text-xl font-bold text-gold-300 mt-6 mb-2">4. İade Yapılamayacak Durumlar</h2>
        <ul className="list-disc list-inside mb-4 space-y-2 text-gold-100/90">
          <li>Paketteki fal veya soru haklarından en az biri kullanılmışsa (kısmi kullanım dahil),</li>
          <li>Satın alma üzerinden 14 gün geçmişse,</li>
          <li>
            Üretilen fal/astroloji yorumunun içeriğinin beğenilmemesi — yorumlar eğlence
            amaçlı dijital içeriktir ve içerik beğenisi iade sebebi değildir.
          </li>
        </ul>

        <h2 className="text-xl font-bold text-gold-300 mt-6 mb-2">5. İade Talebi Nasıl Yapılır?</h2>
        <ol className="list-decimal list-inside mb-4 space-y-2 text-gold-100/90">
          <li>
            Kayıtlı e-posta adresinizden{' '}
            <a href="mailto:berkyurekumut@gmail.com" className="text-gold-400 underline">
              berkyurekumut@gmail.com
            </a>{' '}
            adresine "İade Talebi" konulu bir e-posta gönderin.
          </li>
          <li>E-postada ödeme tarihinizi ve satın aldığınız paketi belirtin.</li>
          <li>Talebiniz en geç <strong>48 saat</strong> içinde incelenir ve sonuç size bildirilir.</li>
          <li>
            Onaylanan iadeler, ödemenin yapıldığı karta/yönteme <strong>7–14 iş günü</strong>{' '}
            içinde yansıtılır (bankanıza bağlı olarak süre değişebilir).
          </li>
        </ol>

        <h2 className="text-xl font-bold text-gold-300 mt-6 mb-2">6. Abonelik / Otomatik Yenileme</h2>
        <p className="mb-4">
          Falora'da paketler <strong>tek seferlik satın alımdır</strong>; otomatik yenileme
          yoktur. Bu nedenle ayrıca bir "abonelik iptali" işlemi gerekmez. Hesabınızı
          dilediğiniz zaman Profil &gt; Tehlikeli Bölge üzerinden kalıcı olarak
          silebilirsiniz.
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
