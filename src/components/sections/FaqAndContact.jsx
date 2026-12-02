import { useState } from 'react';
import { FAQ_ITEMS, REGISTRATIONS_OPEN, USEMISTAS_CONTACTS } from '../../data/eventData';
import { Button } from '../ui/Button';
import { Icon, OrnamentIcon } from '../ui/Icons';
import { ScrollReveal } from '../ui/ScrollReveal';
import { SectionHeader } from '../ui/SectionHeader';

export function FaqAndContact({ onRegisterClick }) {
  const [openId, setOpenId] = useState(FAQ_ITEMS[0].id);

  const toggleItem = (id) => {
    setOpenId((current) => (current === id ? null : id));
  };

  return (
    <section id="contacto" className="section section--cream-alt">
      <div className="container faq-split">
        <ScrollReveal variant="left" className="faq-split__questions">
          <SectionHeader id="faq-titulo" title="Preguntas Frecuentes" />

          <div className="faq-list">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div
                  key={item.id}
                  className={`faq-item ${isOpen ? 'faq-item--open' : ''}`}
                >
                  <button
                    type="button"
                    className="faq-item__trigger"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${item.id}`}
                    onClick={() => toggleItem(item.id)}
                  >
                    <span>{item.question}</span>
                    <Icon name="chevron-down" className="faq-item__chevron" />
                  </button>
                  <div
                    id={`faq-panel-${item.id}`}
                    className="faq-item__panel"
                    aria-hidden={!isOpen}
                  >
                    <div className="faq-item__answer">
                      <p>{item.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollReveal>

        <ScrollReveal
          as="aside"
          variant="right"
          delay={120}
          className="faq-split__aside"
        >
          <div className="cta-box" aria-label="Reserva de espacio">
            <OrnamentIcon className="cta-box__ornament" />
            <h3 className="cta-box__title">Reserva tu puesto hoy</h3>
            <p className="cta-box__desc">
              Asegura la presencia de tu emprendimiento frente a la comunidad de la Universidad Santa María.
            </p>
            <Button
              variant="gold"
              size="lg"
              onClick={onRegisterClick}
              disabled={!REGISTRATIONS_OPEN}
            >
              {REGISTRATIONS_OPEN ? 'Registrar mi emprendimiento' : 'Inscripciones cerradas'}
            </Button>
          </div>

          <div className="finance-box" aria-label="Contactos directos de +Usemistas">
            <h3 className="finance-box__title">Contacto directo · +Usemistas</h3>
            <p className="finance-box__desc">
              ¿Tienes dudas sobre el espacio, disponibilidad eléctrica o proceso de pago? Escríbenos por WhatsApp y cualquiera de nuestro equipo te atenderá:
            </p>
            <ul className="finance-list">
              {USEMISTAS_CONTACTS.map((contact) => (
                <li key={contact.id}>
                  <a
                    href={contact.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="finance-contact"
                  >
                    <span className="finance-contact__left">
                      <Icon name="whatsapp" className="finance-contact__icon" />
                      <span>
                        <strong>{contact.name}</strong>
                        <small>{contact.role}</small>
                      </span>
                    </span>
                    <span className="finance-contact__phone">{contact.displayPhone}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
