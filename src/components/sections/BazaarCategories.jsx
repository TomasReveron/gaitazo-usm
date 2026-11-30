import { BAZAAR_CATEGORIES } from '../../data/eventData';
import { EditorialCard } from '../ui/EditorialCard';
import { FestiveDivider, Icon } from '../ui/Icons';
import { ScrollReveal } from '../ui/ScrollReveal';
import { SectionHeader } from '../ui/SectionHeader';

export function BazaarCategories() {
  return (
    <section id="categorias" className="section section--cream-alt">
      <div className="container">
        <FestiveDivider />
        <ScrollReveal variant="up">
          <SectionHeader
            id="categorias-titulo"
            align="center"
            title="Categorías del Bazar"
            description="Un espacio abierto para todo el talento emprendedor de la comunidad usemista."
          />
        </ScrollReveal>

        <div className="categories-grid">
          {BAZAAR_CATEGORIES.map((category, idx) => (
            <ScrollReveal key={category.id} variant="up" delay={idx * 90}>
              <EditorialCard
                withPineCorners
                className="category-card"
              >
                <div className="category-card__icon-wrap">
                  <Icon name={category.icon} className="category-card__icon" />
                </div>
                <h3 className="category-card__title">{category.title}</h3>
                <p className="category-card__desc">{category.description}</p>
              </EditorialCard>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
}
