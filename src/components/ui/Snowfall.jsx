const SNOWFLAKES = [
  { id: 1, left: '6%', size: 5, delay: '0s', duration: '11s', opacity: 0.65 },
  { id: 2, left: '14%', size: 3, delay: '2.5s', duration: '9s', opacity: 0.45 },
  { id: 3, left: '22%', size: 6, delay: '1.2s', duration: '13s', opacity: 0.7 },
  { id: 4, left: '31%', size: 4, delay: '4.1s', duration: '10s', opacity: 0.5 },
  { id: 5, left: '40%', size: 5, delay: '0.8s', duration: '12s', opacity: 0.6 },
  { id: 6, left: '49%', size: 3, delay: '3.2s', duration: '8.5s', opacity: 0.4 },
  { id: 7, left: '58%', size: 6, delay: '1.9s', duration: '14s', opacity: 0.72 },
  { id: 8, left: '67%', size: 4, delay: '5s', duration: '10.5s', opacity: 0.55 },
  { id: 9, left: '76%', size: 5, delay: '2.1s', duration: '11.5s', opacity: 0.62 },
  { id: 10, left: '84%', size: 3, delay: '0.4s', duration: '9.5s', opacity: 0.48 },
  { id: 11, left: '92%', size: 6, delay: '3.7s', duration: '12.5s', opacity: 0.68 },
  { id: 12, left: '18%', size: 4, delay: '6s', duration: '11s', opacity: 0.45 },
  { id: 13, left: '53%', size: 5, delay: '4.8s', duration: '13.2s', opacity: 0.58 },
  { id: 14, left: '88%', size: 4, delay: '1.6s', duration: '10.2s', opacity: 0.5 },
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
    </div>
  );
}
