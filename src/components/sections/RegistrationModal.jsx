import { useCallback, useEffect, useState } from 'react';
import { REGISTRATION_CHECKLIST, USEMISTAS_CONTACTS } from '../../data/eventData';
import { Button } from '../ui/Button';
import { Icon, OrnamentIcon } from '../ui/Icons';

export function RegistrationModal({ isOpen, onClose }) {
  const [rendered, setRendered] = useState(isOpen);
  const [closing, setClosing] = useState(false);

  const handleClose = useCallback(() => {
    setClosing(true);
    setTimeout(() => {
      setClosing(false);
      setRendered(false);
      onClose();
    }, 220);
  }, [onClose]);

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      setClosing(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!rendered) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [rendered, handleClose]);

  if (!rendered) return null;

  return (
    <div
      className={`modal-backdrop ${closing ? 'modal-backdrop--closing' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="registro-modal-titulo"
      onClick={handleClose}
    >
      <div
        className={`modal-card ${closing ? 'modal-card--closing' : ''}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="modal-card__close"
          aria-label="Cerrar ventana"
          onClick={handleClose}
        >
          <Icon name="close" />
        </button>

        <div className="modal-card__header-row">
          <OrnamentIcon className="modal-card__ornament" />
          <span className="modal-card__eyebrow">Próximamente · Registro de Emprendimientos</span>
        </div>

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
          <Button variant="crimson" size="md" onClick={handleClose}>
            Entendido
          </Button>
        </div>
      </div>
    </div>
  );
}
