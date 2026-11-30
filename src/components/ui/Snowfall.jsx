const SNOWFLAKES = [
  { id: 1, left: '5%', size: 5, delay: '0s', duration: '11s', opacity: 0.7 },
  { id: 2, left: '12%', size: 3, delay: '2.5s', duration: '9s', opacity: 0.45 },
  { id: 3, left: '20%', size: 6, delay: '1.2s', duration: '13s', opacity: 0.75 },
  { id: 4, left: '28%', size: 4, delay: '4.1s', duration: '10s', opacity: 0.55 },
  { id: 5, left: '36%', size: 5, delay: '0.8s', duration: '12s', opacity: 0.62 },
  { id: 6, left: '44%', size: 3, delay: '3.2s', duration: '8.5s', opacity: 0.42 },
  { id: 7, left: '52%', size: 6, delay: '1.9s', duration: '14s', opacity: 0.72 },
  { id: 8, left: '61%', size: 4, delay: '5s', duration: '10.5s', opacity: 0.58 },
  { id: 9, left: '69%', size: 5, delay: '2.1s', duration: '11.5s', opacity: 0.64 },
  { id: 10, left: '78%', size: 3, delay: '0.4s', duration: '9.5s', opacity: 0.48 },
  { id: 11, left: '86%', size: 6, delay: '3.7s', duration: '12.5s', opacity: 0.7 },
  { id: 12, left: '94%', size: 4, delay: '1.5s', duration: '10.8s', opacity: 0.55 },
  { id: 13, left: '16%', size: 4, delay: '6s', duration: '11s', opacity: 0.45 },
  { id: 14, left: '48%', size: 5, delay: '4.8s', duration: '13.2s', opacity: 0.58 },
  { id: 15, left: '74%', size: 4, delay: '2.9s', duration: '9.8s', opacity: 0.5 },
  { id: 16, left: '90%', size: 5, delay: '4.3s', duration: '12.1s', opacity: 0.6 },
];

const SPARKLE_STARS = [
  { id: 's1', top: '18%', left: '14%', delay: '0.2s' },
  { id: 's2', top: '26%', left: '84%', delay: '1.1s' },
  { id: 's3', top: '64%', left: '10%', delay: '1.8s' },
  { id: 's4', top: '72%', left: '88%', delay: '0.7s' },
  { id: 's5', top: '42%', left: '92%', delay: '2.3s' },
  { id: 's6', top: '34%', left: '8%', delay: '1.5s' },
];

export function Snowfall() {
  return (
    <div className="snowfall" aria-hidden="true">
      {SNOWFLAKES.map((flake) => (
        <span
          key={flake.id}
          className="snowfall__flake"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            animationDelay: flake.delay,
            animationDuration: flake.duration,
            opacity: flake.opacity,
          }}
        />
      ))}
      {SPARKLE_STARS.map((star) => (
        <span
          key={star.id}
          className="snowfall__star"
          style={{
            top: star.top,
            left: star.left,
            animationDelay: star.delay,
          }}
        >
          ✦
        </span>
      ))}
    </div>
  );
}
