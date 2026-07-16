import React from 'react';

// Placeholder ad slot for AdSense (web). Only rendered for FREE-tier users.
// Replace the inner div with the real AdSense <ins> snippet + your
// data-ad-client / data-ad-slot IDs, and load the AdSense script in index.html.
export default function AdBanner({ user }) {
  if (!user || user.subscription_tier !== 'FREE') return null;

  return (
    <div className="w-full bg-mystic-900/50 border border-dashed border-gold-500/40 text-center py-6 my-4 text-gold-200/70">
      [ Reklam Alanı — sadece ücretsiz kullanıcılara gösterilir ]
    </div>
  );
}
