import { EVENT_INFO, HERO_HIGHLIGHTS, PAYMENT_INFO, REGISTRATIONS_OPEN } from '../../data/eventData';
import { useBcvRate } from '../../hooks/useBcvRate';
import { Button } from '../ui/Button';
import { EditorialCard } from '../ui/EditorialCard';
import { ScrollReveal } from '../ui/ScrollReveal';
import { SectionHeader } from '../ui/SectionHeader';
import { CanopyDiagram } from './CanopyDiagram';

export function BrandParticipation({ onRegisterClick }) {
  const bcv = useBcvRate(PAYMENT_INFO.priceUsd);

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
                <span className="price-callout__label">Inversión por emprendimiento</span>
                <span className="price-callout__tag">Tasa oficial {PAYMENT_INFO.rateSource}</span>
              </div>

              <div className="price-callout__main">
                <strong className="price-callout__usd">${PAYMENT_INFO.priceUsd} USD</strong>
                {bcv.amountBsFormatted ? (
                  <span className="price-callout__bs">
                    Equivalente hoy: <strong>{bcv.amountBsFormatted}</strong>
                  </span>
                ) : bcv.loading ? (
                  <span className="price-callout__bs">Consultando tasa oficial BCV...</span>
                ) : (
                  <span className="price-callout__bs">
                    Monto calculado a la tasa oficial BCV del día
                  </span>
                )}
              </div>

              <p className="price-callout__meta">
                Incluye espacio bajo toldo 3 × 3 m (distribución definida el día del evento) · Mesas (+${PAYMENT_INFO.extraTableUsd}) y sillas (+${PAYMENT_INFO.extraChairUsd}) opcionales a tasa {PAYMENT_INFO.rateSource}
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
