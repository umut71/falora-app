import React from 'react';
import { Link } from 'react-router-dom';

// Hakkımızda sayfası — Falora'nın ne yaptığını anlatan kurumsal tanıtım metni.
export default function AboutPage() {
  return (
    <div className="max-w-3xl mx-auto mt-10 p-6">
      <div className="bg-mystic-900/70 border border-gold-500/20 backdrop-blur rounded-xl shadow p-8 text-gold-100 leading-relaxed">
        <h1 className="text-3xl font-bold text-gold-300 mb-6">Hakkımızda</h1>

        <p className="mb-4">
          <strong className="text-gold-300">Falora</strong>, köklü Türk fal kültürünü modern yapay
          zeka teknolojisiyle buluşturan dijital bir eğlence platformudur. Amacımız; kahve falı,
          burç yorumu ve yıldız haritası gibi geleneksel mistik deneyimleri, teknolojinin
          sunduğu imkânlarla herkes için erişilebilir, keyifli ve güvenli hâle getirmektir.
        </p>

        <h2 className="text-xl font-bold text-gold-300 mb-2 mt-6">Neler Sunuyoruz?</h2>
        <div className="space-y-4 mb-6">
          <div className="bg-mystic-950/60 border border-gold-500/20 rounded-lg p-4">
            <h3 className="font-bold text-gold-300 mb-1">☕ Kahve Falı Analizi</h3>
            <p className="text-gold-100/80">
              Kahve fincanınızın fotoğrafını yükleyin; gelişmiş görüntü işleme teknolojimiz
              fincanınızdaki şekilleri analiz etsin, yapay zekamız size özel sıcacık bir fal
              yorumu hazırlasın. Dilerseniz falınızı sesli olarak da dinleyebilirsiniz.
            </p>
          </div>
          <div className="bg-mystic-950/60 border border-gold-500/20 rounded-lg p-4">
            <h3 className="font-bold text-gold-300 mb-1">✨ Günlük Burç Yorumları</h3>
            <p className="text-gold-100/80">
              12 burç için her gün yenilenen; aşk, kariyer ve enerji başlıklarını kapsayan
              motive edici günlük yorumlar.
            </p>
          </div>
          <div className="bg-mystic-950/60 border border-gold-500/20 rounded-lg p-4">
            <h3 className="font-bold text-gold-300 mb-1">🌌 Yıldız Haritası</h3>
            <p className="text-gold-100/80">
              Doğum tarihi, saati ve yerinize göre gerçek astronomik hesaplamalarla Güneş
              burcunuzu, Ay burcunuzu ve Yükselen burcunuzu belirliyor; kişiliğinize dair
              detaylı ve kişisel bir yorum sunuyoruz. Sevdikleriniz için de harita
              çıkarabilirsiniz.
            </p>
          </div>
        </div>

        <h2 className="text-xl font-bold text-gold-300 mb-2">Değerlerimiz</h2>
        <ul className="list-disc list-inside space-y-1 mb-6">
          <li><strong>Gizlilik önceliğimiz:</strong> Verileriniz şifrelenerek saklanır, asla üçüncü kişilere satılmaz.</li>
          <li><strong>Şeffaflık:</strong> Tüm yorumlarımızın eğlence amaçlı olduğunu her zaman açıkça belirtiriz.</li>
          <li><strong>Erişilebilirlik:</strong> Ücretsiz kullanım hakkıyla herkes Falora deneyimini yaşayabilir.</li>
          <li><strong>Güvenli ödeme:</strong> Tüm ödemeler lisanslı ödeme kuruluşları üzerinden güvenle gerçekleştirilir.</li>
        </ul>

        <p className="text-gold-100/70 text-sm border-t border-gold-500/20 pt-4">
          Falora'daki tüm içerikler yalnızca eğlence amaçlıdır; tıbbi, hukuki veya finansal
          tavsiye niteliği taşımaz. Sorularınız için{' '}
          <Link to="/contact" className="text-gold-400 underline">İletişim</Link> sayfamızı
          ziyaret edebilirsiniz.
        </p>
      </div>
    </div>
  );
}
