import { REGISTRATION_STEPS } from '../../data/eventData';
import { EditorialCard } from '../ui/EditorialCard';
import { SectionHeader } from '../ui/SectionHeader';

export function RegistrationSteps() {
  return (
    <section id="proceso" className="section section--cream">
      <div className="container">
        <SectionHeader
          id="proceso-titulo"
          align="center"
          title="¿Cómo aseguras tu espacio?"
          description="Un proceso claro y organizado para confirmar la ubicación de cada marca dentro de los toldos."
        />

        <div className="steps-grid">
          {REGISTRATION_STEPS.map((item) => (
            <EditorialCard key={item.step} className="step-card">
              <span className="step-card__number" aria-hidden="true">
                {item.step}
              </span>
              <h3 className="step-card__title">{item.title}</h3>
              <p className="step-card__desc">{item.description}</p>
            </EditorialCard>
          ))}
        </div>
      </div>
    </section>
  );
}
