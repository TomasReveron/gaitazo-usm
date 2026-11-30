import { useState } from 'react';
import { EVENT_INFO, NAV_LINKS } from '../../data/eventData';
import { Button } from '../ui/Button';
import { Icon, UsmCrest } from '../ui/Icons';

export function Navbar({ onRegisterClick }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLinkClick = () => {
    setMenuOpen(false);
  };

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <a href="#inicio" className="navbar__brand" aria-label={EVENT_INFO.title}>
          <UsmCrest className="navbar__crest" />
          <div className="navbar__brand-text">
            <span className="navbar__title">{EVENT_INFO.title}</span>
            <span className="navbar__subtitle">{EVENT_INFO.subtitle}</span>
          </div>
        </a>

        <nav className="navbar__nav" aria-label="Navegación principal">
          {NAV_LINKS.map((link) => (
            <a key={link.href} href={link.href} className="navbar__link">
              {link.label}
            </a>
          ))}
        </nav>

        <div className="navbar__actions">
          <Button
            variant="crimson"
            size="sm"
            onClick={onRegisterClick}
            className="navbar__cta"
          >
            Registrar mi emprendimiento
          </Button>
          <button
            type="button"
            className="navbar__toggle"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="navbar__mobile">
          <div className="container navbar__mobile-inner">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="navbar__mobile-link"
                onClick={handleLinkClick}
              >
                {link.label}
              </a>
            ))}
            <Button
              variant="crimson"
              size="md"
              onClick={() => {
                setMenuOpen(false);
                onRegisterClick();
              }}
            >
              Registrar mi emprendimiento
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
