import { useEffect, useState } from 'react';
import { EVENT_INFO, NAV_LINKS, REGISTRATIONS_OPEN } from '../../data/eventData';
import { Button } from '../ui/Button';
import { Icon, UsmCrest } from '../ui/Icons';

export function Navbar({ isSubPage = false, onRegisterClick, onNavigateHome }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (event, href) => {
    setMenuOpen(false);
    if (isSubPage && onNavigateHome) {
      event.preventDefault();
      onNavigateHome(href);
    }
  };

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="container navbar__inner">
        <a
          href="/#inicio"
          className="navbar__brand"
          aria-label={EVENT_INFO.title}
          onClick={(e) => handleLinkClick(e, '#inicio')}
        >
          <UsmCrest className="navbar__crest" />
          <div className="navbar__brand-text">
            <span className="navbar__title">{EVENT_INFO.title}</span>
            <span className="navbar__subtitle">{EVENT_INFO.subtitle}</span>
          </div>
        </a>

        <nav className="navbar__nav" aria-label="Navegación principal">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={`/${link.href}`}
              className="navbar__link"
              onClick={(e) => handleLinkClick(e, link.href)}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="navbar__actions">
          <Button
            variant="crimson"
            size="sm"
            onClick={onRegisterClick}
            disabled={!REGISTRATIONS_OPEN}
            className="navbar__cta"
          >
            {REGISTRATIONS_OPEN ? 'Registrar mi emprendimiento' : 'Inscripciones cerradas'}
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

      <div className={`navbar__mobile ${menuOpen ? 'navbar__mobile--open' : ''}`}>
        <div className="navbar__mobile-clip">
          <div className="container navbar__mobile-inner">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={`/${link.href}`}
                className="navbar__mobile-link"
                onClick={(e) => handleLinkClick(e, link.href)}
              >
                {link.label}
              </a>
            ))}
            <Button
              variant="crimson"
              size="md"
              disabled={!REGISTRATIONS_OPEN}
              onClick={() => {
                setMenuOpen(false);
                onRegisterClick();
              }}
            >
              {REGISTRATIONS_OPEN ? 'Registrar mi emprendimiento' : 'Inscripciones cerradas'}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}
