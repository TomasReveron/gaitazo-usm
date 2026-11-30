import { SPONSORS } from '../../data/eventData';
import { FestiveDivider, Icon } from '../ui/Icons';
import { ScrollReveal } from '../ui/ScrollReveal';
import { SectionHeader } from '../ui/SectionHeader';

export function SponsorsSection() {
  return (
    <section id="patrocinadores" className="section section--cream-alt">
      <div className="container">
        <FestiveDivider />
        <ScrollReveal variant="up">
          <SectionHeader
            id="patrocinadores-titulo"
            align="center"
            title="Nuestros Patrocinadores"
            description="Marcas e instituciones aliadas que hacen posible el Bazar Navideño USM. Muy pronto mostraremos aquí sus logos oficiales."
          />
        </ScrollReveal>

        <div className="sponsors-grid">
          {SPONSORS.map((sponsor, idx) => (
            <ScrollReveal key={sponsor.id} variant="up" delay={idx * 70}>
              <div className="sponsor-slot">
                <div className="sponsor-slot__placeholder" aria-hidden="true">
                  <Icon name="sparkles" className="sponsor-slot__icon" />
                  <span className="sponsor-slot__label">{sponsor.name}</span>
                </div>
                <span className="sponsor-slot__status">{sponsor.status}</span>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
