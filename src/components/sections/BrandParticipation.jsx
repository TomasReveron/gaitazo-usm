import { EVENT_INFO, HERO_HIGHLIGHTS, REGISTRATIONS_OPEN } from '../../data/eventData';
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
