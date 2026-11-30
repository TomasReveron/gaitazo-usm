import { REGISTRATION_STEPS } from '../../data/eventData';
import { EditorialCard } from '../ui/EditorialCard';
import { FestiveDivider } from '../ui/Icons';
import { ScrollReveal } from '../ui/ScrollReveal';
import { SectionHeader } from '../ui/SectionHeader';

export function RegistrationSteps() {
  return (
    <section id="proceso" className="section section--cream">
      <div className="container">
        <FestiveDivider />
        <ScrollReveal variant="up">
          <SectionHeader
            id="proceso-titulo"
            align="center"
            title="¿Cómo aseguras tu espacio?"
            description="Un proceso claro y organizado para confirmar la ubicación de cada marca dentro de los toldos."
          />
        </ScrollReveal>

        <div className="steps-grid">
          {REGISTRATION_STEPS.map((item, idx) => (
            <ScrollReveal key={item.step} variant="up" delay={idx * 100}>
              <EditorialCard className="step-card">
                <span className="step-card__number" aria-hidden="true">
                  {item.step}
                </span>
                <h3 className="step-card__title">{item.title}</h3>
                <p className="step-card__desc">{item.description}</p>
              </EditorialCard>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
