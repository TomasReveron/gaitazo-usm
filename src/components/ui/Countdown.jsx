import { useEffect, useState } from 'react';

function getTimeRemaining(targetIso) {
  const targetMs = new Date(targetIso).getTime();
  const diff = Math.max(0, targetMs - Date.now());

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds };
}

function padTwo(value) {
  return String(value).padStart(2, '0');
}

export function Countdown({ targetDateIso }) {
  const [time, setTime] = useState(() => getTimeRemaining(targetDateIso));

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(getTimeRemaining(targetDateIso));
    }, 1000);

    return () => clearInterval(timer);
  }, [targetDateIso]);

  const units = [
    { label: 'Días', value: padTwo(time.days) },
    { label: 'Horas', value: padTwo(time.hours) },
    { label: 'Min', value: padTwo(time.minutes) },
    { label: 'Seg', value: padTwo(time.seconds) },
  ];

  return (
    <div className="countdown" aria-label="Cuenta regresiva al evento">
      <div className="countdown__grid">
        {units.map((unit) => (
          <div key={unit.label} className="countdown__box">
            <span className="countdown__value">{unit.value}</span>
            <span className="countdown__label">{unit.label}</span>
          </div>
        ))}
      </div>
      <span className="countdown__note">Cuenta regresiva tentativa · Fecha exacta por confirmar</span>
    </div>
  );
}
