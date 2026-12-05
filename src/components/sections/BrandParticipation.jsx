import {
  CANOPY_MODES,
  EVENT_INFO,
  HERO_HIGHLIGHTS,
  PAYMENT_INFO,
  REGISTRATIONS_OPEN,
} from '../../data/eventData';
import { formatBs } from '../../services/bcvService';
import { Button } from '../ui/Button';
import { EditorialCard } from '../ui/EditorialCard';
import { ScrollReveal } from '../ui/ScrollReveal';
import { SectionHeader } from '../ui/SectionHeader';
import { CanopyDiagram } from './CanopyDiagram';

export function BrandParticipation({ onRegisterClick }) {
  return (
    <section id="espacio" className="section section--cream">
      <div className="container">
        <div className="brand-split">
          <ScrollReveal variant="left" className="brand-split__copy">
            <SectionHeader
              id="espacio-titulo"
              title="¿Quieres participar con tu marca?"
              description={EVENT_INFO.brandPitch}
            />

            <div className="highlights-grid">
              {HERO_HIGHLIGHTS.map((item, idx) => (
                <ScrollReveal key={item.id} variant="up" delay={idx * 90}>
                  <EditorialCard className="highlight-card">
                    <span className="highlight-card__value">{item.value}</span>
                    <span className="highlight-card__label">{item.label}</span>
                  </EditorialCard>
                </ScrollReveal>
              ))}
            </div>

            <div className="brand-space-details">
              <h3 className="brand-space-details__heading">Tu espacio de venta</h3>
              <p>{EVENT_INFO.canopyDescription}</p>
              <p>{EVENT_INFO.canopyExtras}</p>
            </div>

            <div className="price-callout" aria-label="Costo de inscripción">
              <div className="price-callout__top">
                <span className="price-callout__label">Inversión del puesto</span>
                <span className="price-callout__tag">Máx. 2 por toldo</span>
              </div>

              <div className="price-callout__tiers">
                {CANOPY_MODES.map((mode) => (
                  <div key={mode.id} className="price-tier">
                    <span className="price-tier__label">{mode.label}</span>
                    <strong className="price-tier__amount">{formatBs(mode.priceBs)}</strong>
                    <span className="price-tier__sub">{mode.shortLabel}</span>
                  </div>
                ))}
              </div>

              <p className="price-callout__meta">
                Toldos de 3 × 3 m · Mesas (+${PAYMENT_INFO.extraTableUsd} USD) y sillas (+${PAYMENT_INFO.extraChairUsd} USD) opcionales a tasa {PAYMENT_INFO.rateSource}
              </p>
            </div>

            <div className="brand-split__cta">
              <Button
                variant="crimson"
                size="md"
                onClick={onRegisterClick}
                disabled={!REGISTRATIONS_OPEN}
              >
                {REGISTRATIONS_OPEN ? 'Registrar mi emprendimiento' : 'Inscripciones cerradas'}
              </Button>
            </div>
          </ScrollReveal>

          <ScrollReveal variant="right" delay={140} className="brand-split__visual">
            <CanopyDiagram />
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
