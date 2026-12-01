import polarLogo from '../../assets/polar-logo.webp';
import pepsiLogo from '../../assets/pepsi-logo.png';
import kabalLogo from '../../assets/KABAL LOGOTIPO POSITIVO PNG.png';
import contigoLogo from '../../assets/contigo-logo.png';
import prolatLogo from '../../assets/prolat-logo.png';
import kePerrosLogo from '../../assets/ke-perros-logo.png';
import { CAROUSEL_SPONSORS, MAIN_SPONSOR } from '../../data/eventData';
import { Badge } from '../ui/Badge';
import { FestiveDivider, Icon } from '../ui/Icons';
import { ScrollReveal } from '../ui/ScrollReveal';
import { SectionHeader } from '../ui/SectionHeader';

export function SponsorsSection() {
  const logoMap = {
    pepsi: pepsiLogo,
    kabal: kabalLogo,
    contigo: contigoLogo,
    prolat: prolatLogo,
    'ke-perros': kePerrosLogo,
  };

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

            <div className="main-sponsor-card__logo-box">
              <img
                src={polarLogo}
                alt={`Logo oficial de ${MAIN_SPONSOR.name}`}
                width={420}
                height={334}
                loading="lazy"
                decoding="async"
                className="main-sponsor-card__img"
              />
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
                  {sponsor.logo && logoMap[sponsor.id] ? (
                    <div className="sponsor-slot__logo">
                      <img
                        src={logoMap[sponsor.id]}
                        alt={`Logo de ${sponsor.name}`}
                        width={200}
                        height={200}
                        loading="lazy"
                        decoding="async"
                        className="sponsor-slot__img"
                      />
                    </div>
                  ) : (
                    <div className="sponsor-slot__placeholder">
                      <Icon name="sparkles" className="sponsor-slot__icon" />
                      <span className="sponsor-slot__label">{sponsor.name}</span>
                    </div>
                  )}
                  <span className="sponsor-slot__status">{sponsor.name}</span>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
