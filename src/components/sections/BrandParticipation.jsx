import { EVENT_INFO, HERO_HIGHLIGHTS } from '../../data/eventData';
import { Button } from '../ui/Button';
import { EditorialCard } from '../ui/EditorialCard';
import { SectionHeader } from '../ui/SectionHeader';
import { CanopyDiagram } from './CanopyDiagram';

export function BrandParticipation({ onRegisterClick }) {
  return (
    <section id="espacio" className="section section--cream">
      <div className="container">
        <div className="brand-split">
          <div className="brand-split__copy">
            <SectionHeader
              id="espacio-titulo"
              title="¿Quieres participar con tu marca?"
              description={EVENT_INFO.brandPitch}
            />

            <div className="highlights-grid">
              {HERO_HIGHLIGHTS.map((item) => (
                <EditorialCard key={item.id} className="highlight-card">
                  <span className="highlight-card__value">{item.value}</span>
                  <span className="highlight-card__label">{item.label}</span>
                </EditorialCard>
              ))}
            </div>

            <div className="brand-space-details">
              <h3 className="brand-space-details__heading">Tu espacio de venta</h3>
              <p>{EVENT_INFO.canopyDescription}</p>
              <p>{EVENT_INFO.canopyExtras}</p>
            </div>

            <div className="brand-split__cta">
              <Button variant="crimson" size="md" onClick={onRegisterClick}>
                Registrar mi emprendimiento
              </Button>
            </div>
          </div>

          <div className="brand-split__visual">
            <CanopyDiagram />
          </div>
        </div>
      </div>
    </section>
  );
}
