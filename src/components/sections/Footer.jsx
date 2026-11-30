import { EVENT_INFO, NAV_LINKS, USEMISTAS_CONTACTS } from '../../data/eventData';
import { Icon, PineBranchDecor, UsmCrest } from '../ui/Icons';

export function Footer({ onNavigateHome }) {
  const handleLinkClick = (event, href) => {
    if (window.location.pathname === '/registro' && onNavigateHome) {
      event.preventDefault();
      onNavigateHome(href);
    }
  };

  return (
    <footer className="footer">
      <PineBranchDecor className="footer__pine footer__pine--left" />
      <PineBranchDecor className="footer__pine footer__pine--right" />

      <div className="container footer__inner">
        <div className="footer__brand">
          <UsmCrest className="footer__crest" />
          <div>
            <p className="footer__title">
              {EVENT_INFO.title} · {EVENT_INFO.subtitle}
            </p>
            <p className="footer__meta">
              {EVENT_INFO.venue} · {EVENT_INFO.schedule}
            </p>
          </div>
        </div>

        <div className="footer__links">
          <nav className="footer__nav" aria-label="Navegación del pie de página">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={`/${link.href}`}
                onClick={(e) => handleLinkClick(e, link.href)}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="footer__contacts">
            {USEMISTAS_CONTACTS.map((contact) => (
              <a
                key={contact.id}
                href={contact.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="footer__wa-link"
              >
                <Icon name="whatsapp" className="footer__wa-icon" />
                <span>{contact.name}</span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
