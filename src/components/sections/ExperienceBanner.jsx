import { EVENT_INFO } from '../../data/eventData';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Icon, PineBranchDecor } from '../ui/Icons';
import { ScrollReveal } from '../ui/ScrollReveal';

export function ExperienceBanner({ onRegisterClick }) {
  return (
    <section id="evento" className="experience-band">
      <PineBranchDecor className="experience-band__pine experience-band__pine--left" />
      <PineBranchDecor className="experience-band__pine experience-band__pine--right" />

      <div className="container experience-band__inner">
        <ScrollReveal variant="left" className="experience-band__copy">
          <h2 className="experience-band__title">
            Música, comunidad <em>y cierre de año</em>
          </h2>
          <p className="experience-band__text">
            Más que un bazar: una tarde entera en la {EVENT_INFO.shortVenue} para compartir entre facultades, apoyar marcas estudiantiles y disfrutar el cierre de año con DJs en vivo.
          </p>

          <div className="experience-band__badges">
            <Badge tone="gold-outline">
              <Icon name="sparkles" className="experience-band__icon" />
              <span>Patrocinador Principal: {EVENT_INFO.sponsor}</span>
            </Badge>
            <Badge tone="gold-outline">
              <Icon name="clock" className="experience-band__icon" />
              <span>{EVENT_INFO.schedule} · {EVENT_INFO.shortVenue}</span>
            </Badge>
          </div>
        </ScrollReveal>

        <ScrollReveal variant="right" delay={140}>
          <div className="experience-card">
            <div className="experience-card__top">
              <Icon name="music" className="experience-card__music-icon" />
              <span className="experience-card__eyebrow">Ambiente Navideño USM</span>
            </div>
            <h3 className="experience-card__heading">
              ¡Nuestros DJs ponen la música y tú traes los pasos!
            </h3>
            <p className="experience-card__body">
              Esperamos recibir a más de 500 estudiantes de todas las facultades en una jornada pensada para comprar regalos navideños, disfrutar gastronomía y celebrar juntos.
            </p>
            <Button variant="gold" size="md" onClick={onRegisterClick}>
              Postular mi emprendimiento
            </Button>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
