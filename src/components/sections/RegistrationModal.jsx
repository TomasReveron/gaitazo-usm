import { useEffect } from 'react';
import { REGISTRATION_CHECKLIST, USEMISTAS_CONTACTS } from '../../data/eventData';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icons';

export function RegistrationModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="registro-modal-titulo"
      onClick={onClose}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-card__close"
          aria-label="Cerrar ventana"
          onClick={onClose}
        >
          <Icon name="close" />
        </button>

        <span className="modal-card__eyebrow">Próximamente · Registro de Emprendimientos</span>
        <h2 id="registro-modal-titulo" className="modal-card__title">
          Prepara tu información para el registro
        </h2>
        <p className="modal-card__intro">
          Muy pronto habilitaremos el formulario en línea junto con el flujo de pago y verificación de referencia. Ten a la mano estos datos de tu marca:
        </p>

        <ul className="modal-checklist">
          {REGISTRATION_CHECKLIST.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <div className="modal-finance">
          <p className="modal-finance__label">
            ¿Quieres ir consultando disponibilidad con +Usemistas?
          </p>
          <div className="modal-finance__links">
            {USEMISTAS_CONTACTS.map((contact) => (
              <a
                key={contact.id}
                href={contact.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="modal-finance__chip"
              >
                <Icon name="whatsapp" className="modal-finance__icon" />
                <span>
                  {contact.name} ({contact.displayPhone})
                </span>
              </a>
            ))}
          </div>
        </div>

        <div className="modal-card__actions">
          <Button variant="crimson" size="md" onClick={onClose}>
            Entendido
          </Button>
        </div>
      </div>
    </div>
  );
}
