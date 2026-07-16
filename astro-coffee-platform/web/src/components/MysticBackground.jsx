import React, { useMemo } from 'react';

// Decorative, non-interactive layer: twinkling stars + drifting mystic smoke.
// Purely CSS-driven (no extra dependencies) so it stays lightweight.
function seededStars(count) {
  const stars = [];
  for (let i = 0; i < count; i += 1) {
    const seed = i * 137.5;
    stars.push({
      left: `${(seed % 100).toFixed(2)}%`,
      top: `${((seed * 1.7) % 100).toFixed(2)}%`,
      size: 1 + (i % 3),
      duration: 2 + (i % 5),
      delay: (i % 7) * 0.4,
    });
  }
  return stars;
}

const STARS = seededStars(60);

export default function MysticBackground() {
  const stars = useMemo(() => STARS, []);

  return (
    <div className="mystic-bg">
      <div
        className="mystic-smoke bg-mystic-600"
        style={{ width: 420, height: 420, left: '-8%', top: '5%', animationDuration: '14s' }}
      />
      <div
        className="mystic-smoke bg-mystic-700"
        style={{ width: 360, height: 360, right: '-6%', top: '40%', animationDuration: '18s' }}
      />
      <div
        className="mystic-smoke bg-gold-600"
        style={{ width: 260, height: 260, left: '35%', bottom: '-10%', animationDuration: '20s', opacity: 0.12 }}
      />
      {stars.map((s, i) => (
        <span
          key={i}
          className="mystic-star"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            animationDuration: `${s.duration}s`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
