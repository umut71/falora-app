import React from 'react';
import { Link } from 'react-router-dom';

// Site altbilgisi — hukuki sayfalara erişim PayTR ve mağaza denetimleri için zorunludur.
export default function Footer() {
  return (
    <footer className="mt-16 border-t border-gold-500/20 bg-mystic-950/80 text-gold-200">
      <div className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-4 text-sm">
          <Link to="/about" className="hover:text-gold-400">Hakkımızda</Link>
          <Link to="/privacy" className="hover:text-gold-400">Gizlilik Politikası</Link>
          <Link to="/terms" className="hover:text-gold-400">Kullanım Koşulları</Link>
          <Link to="/sales-agreement" className="hover:text-gold-400">Mesafeli Satış Sözleşmesi</Link>
          <Link to="/refund-policy" className="hover:text-gold-400">İade ve İptal Şartları</Link>
          <Link to="/contact" className="hover:text-gold-400">İletişim</Link>
        </div>
        <p className="text-center text-xs text-gold-100/50 mb-1">
          Falora'daki tüm yorumlar yalnızca eğlence amaçlıdır; tıbbi, hukuki veya finansal tavsiye değildir.
        </p>
        <p className="text-center text-xs text-gold-100/50">
          © {new Date().getFullYear()} Falora — falora.com.tr · Çanakkale, Türkiye · Destek:{' '}
          <a href="mailto:berkyurekumut@gmail.com" className="underline hover:text-gold-400">
            berkyurekumut@gmail.com
          </a>
        </p>
      </div>
    </footer>
  );
}
