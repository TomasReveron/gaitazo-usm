import { CAROUSEL_SPONSORS, MAIN_SPONSOR } from '../../data/eventData';
import { Badge } from '../ui/Badge';
import { FestiveDivider, Icon } from '../ui/Icons';
import { ScrollReveal } from '../ui/ScrollReveal';
import { SectionHeader } from '../ui/SectionHeader';

export function SponsorsSection() {
  const marqueeItems = [...CAROUSEL_SPONSORS, ...CAROUSEL_SPONSORS];

  return (
    <section id="patrocinadores" className="section section--cream-alt">
      <div className="container">
        <FestiveDivider />
        <ScrollReveal variant="up">
          <SectionHeader
            id="patrocinadores-titulo"
            align="center"
            title="Nuestros Patrocinadores"
            description="Marcas aliadas que impulsan el Bazar Navideño USM. Muy pronto verás aquí sus logos oficiales."
          />
        </ScrollReveal>

        <ScrollReveal variant="up" delay={80}>
          <div className="main-sponsor-card">
            <div className="main-sponsor-card__info">
              <Badge tone="crimson">{MAIN_SPONSOR.badge}</Badge>
              <h3 className="main-sponsor-card__name">{MAIN_SPONSOR.name}</h3>
              <p className="main-sponsor-card__desc">{MAIN_SPONSOR.description}</p>
            </div>

            <div className="main-sponsor-card__logo-box" aria-label={`Espacio para logo de ${MAIN_SPONSOR.name}`}>
              <Icon name="sparkles" className="main-sponsor-card__icon" />
              <span className="main-sponsor-card__logo-text">Logo {MAIN_SPONSOR.name}</span>
              <span className="main-sponsor-card__logo-status">{MAIN_SPONSOR.status}</span>
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal variant="up" delay={140}>
          <div
            className="sponsors-carousel"
            role="region"
            aria-label="Carrusel de marcas aliadas"
          >
            <div className="sponsors-track">
              {marqueeItems.map((sponsor, index) => (
                <div
                  key={`${sponsor.id}-${index}`}
                  className="sponsor-slide"
                  aria-hidden={index >= CAROUSEL_SPONSORS.length}
                >
                  <div className="sponsor-slot__placeholder">
                    <Icon name="sparkles" className="sponsor-slot__icon" />
                    <span className="sponsor-slot__label">{sponsor.name}</span>
                  </div>
                  <span className="sponsor-slot__status">{sponsor.status}</span>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
