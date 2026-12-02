import polarLogo from '../../assets/polar-logo.webp';
import { EVENT_INFO, REGISTRATIONS_OPEN } from '../../data/eventData';
import { Button } from '../ui/Button';
import { Countdown } from '../ui/Countdown';
import {
  ChristmasGarland,
  HolidayRibbonBanner,
  Icon,
  PineBranchDecor,
} from '../ui/Icons';
import { Snowfall } from '../ui/Snowfall';

export function Hero({ onRegisterClick }) {
  return (
    <section id="inicio" className="hero">
      <Snowfall />
      <ChristmasGarland className="hero__garland" />

      <div className="hero__bokeh" aria-hidden="true">
        <span className="hero__orb hero__orb--1" />
        <span className="hero__orb hero__orb--2" />
        <span className="hero__orb hero__orb--3" />
        <span className="hero__orb hero__orb--4" />
        <span className="hero__orb hero__orb--5" />
      </div>

      <PineBranchDecor className="hero__pine hero__pine--left" />
      <PineBranchDecor className="hero__pine hero__pine--right" />

      <div className="container hero__content">
        <h1 className="hero__title">{EVENT_INFO.title}</h1>
        <HolidayRibbonBanner className="hero__subtitle">
          {EVENT_INFO.subtitle}
        </HolidayRibbonBanner>

        <Countdown targetDateIso={EVENT_INFO.targetDateIso} />

        <div className="hero__facts" role="list" aria-label="Datos clave del evento">
          <div className="hero__fact" role="listitem">
            <Icon name="calendar" className="hero__fact-icon" />
            <span>{EVENT_INFO.confirmedDate}</span>
          </div>
          <div className="hero__fact" role="listitem">
            <Icon name="map-pin" className="hero__fact-icon" />
            <span>{EVENT_INFO.venue}</span>
          </div>
          <div className="hero__fact" role="listitem">
            <Icon name="clock" className="hero__fact-icon" />
            <span>De {EVENT_INFO.schedule}</span>
          </div>
        </div>

        <p className="hero__cta-prompt">{EVENT_INFO.ctaPrompt}</p>

        <div className="hero__cta-group">
          <Button
            variant="crimson"
            size="lg"
            onClick={onRegisterClick}
            disabled={!REGISTRATIONS_OPEN}
          >
            {REGISTRATIONS_OPEN ? 'Registrar mi emprendimiento' : 'Inscripciones cerradas'}
          </Button>
          <Button variant="outline-light" size="lg" href="#espacio">
            Ver espacios disponibles
          </Button>
        </div>

        <a href="#patrocinadores" className="hero__sponsor">
          <span className="hero__sponsor-label">Patrocinador principal</span>
          <span className="hero__sponsor-divider" aria-hidden="true" />
          <span className="hero__sponsor-logo-pill">
            <img
              src={polarLogo}
              alt={EVENT_INFO.mainSponsor}
              width={420}
              height={334}
              decoding="async"
              className="hero__sponsor-img"
            />
            <span>{EVENT_INFO.mainSponsor}</span>
          </span>
        </a>
      </div>
    </section>
  );
}
