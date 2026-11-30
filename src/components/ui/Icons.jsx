import holidayRibbon from '../../assets/holiday-ribbon.webp';

export function UsmCrest({ className = '' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="1.2" strokeOpacity="0.45" />
      <path
        d="M17 44c-6-6-8-16-4-25m34 25c6-6 8-16 4-25"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M13 31l4-2m-3 7l4-1m33-4l-4-2m3 7l-4-1"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M32 10l1.9 4.1 4.5.5-3.3 3.1.9 4.4L32 19.9l-4 2.2.9-4.4-3.3-3.1 4.5-.5L32 10z"
        fill="currentColor"
      />
      <text
        x="32"
        y="39"
        textAnchor="middle"
        fill="currentColor"
        fontSize="13.5"
        fontWeight="400"
        fontFamily="Berkshire Swash, Georgia, serif"
        letterSpacing="0.8"
      >
        USM
      </text>
    </svg>
  );
}

export function ChristmasGarland({ className = '' }) {
  return (
    <svg
      viewBox="0 0 1200 76"
      fill="none"
      preserveAspectRatio="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M0 10Q150 52 300 14T600 18T900 14T1200 12"
        stroke="rgba(217, 182, 108, 0.48)"
        strokeWidth="1.8"
      />
      <path
        d="M0 14Q150 46 300 18T600 22T900 18T1200 16"
        stroke="rgba(27, 99, 66, 0.72)"
        strokeWidth="4"
        strokeDasharray="6 10"
        strokeLinecap="round"
      />
      <circle cx="95" cy="29" r="4" className="garland-bulb garland-bulb--gold" />
      <circle cx="195" cy="31" r="3.5" className="garland-bulb garland-bulb--red" />
      <circle cx="300" cy="14" r="4.5" className="garland-bulb garland-bulb--gold" />
      <circle cx="410" cy="29" r="3.5" className="garland-bulb garland-bulb--warm" />
      <circle cx="515" cy="30" r="4" className="garland-bulb garland-bulb--red" />
      <circle cx="600" cy="18" r="4.5" className="garland-bulb garland-bulb--gold" />
      <circle cx="705" cy="29" r="3.5" className="garland-bulb garland-bulb--warm" />
      <circle cx="810" cy="29" r="4" className="garland-bulb garland-bulb--red" />
      <circle cx="900" cy="14" r="4.5" className="garland-bulb garland-bulb--gold" />
      <circle cx="1010" cy="28" r="3.5" className="garland-bulb garland-bulb--warm" />
      <circle cx="1115" cy="26" r="4" className="garland-bulb garland-bulb--red" />

      {/* Hanging Christmas baubles */}
      <g className="garland-bauble garland-bauble--1">
        <line x1="150" y1="35" x2="150" y2="52" stroke="rgba(217,182,108,0.6)" strokeWidth="1.2" />
        <circle cx="150" cy="59" r="7.5" fill="#7A1C1C" stroke="#D9B66C" strokeWidth="1.2" />
      </g>
      <g className="garland-bauble garland-bauble--2">
        <line x1="455" y1="33" x2="455" y2="48" stroke="rgba(217,182,108,0.6)" strokeWidth="1.2" />
        <circle cx="455" cy="54" r="6.5" fill="#C59B48" stroke="#FAF7F0" strokeWidth="1" />
      </g>
      <g className="garland-bauble garland-bauble--3">
        <line x1="755" y1="33" x2="755" y2="51" stroke="rgba(217,182,108,0.6)" strokeWidth="1.2" />
        <circle cx="755" cy="58" r="7.5" fill="#7A1C1C" stroke="#D9B66C" strokeWidth="1.2" />
      </g>
      <g className="garland-bauble garland-bauble--2">
        <line x1="1055" y1="31" x2="1055" y2="47" stroke="rgba(217,182,108,0.6)" strokeWidth="1.2" />
        <circle cx="1055" cy="53" r="6.5" fill="#C59B48" stroke="#FAF7F0" strokeWidth="1" />
      </g>
    </svg>
  );
}

export function FestiveDivider() {
  return (
    <div className="festive-divider" aria-hidden="true">
      <span className="festive-divider__line" />
      <span className="festive-divider__holly">
        <span className="festive-divider__berry" />
        <span className="festive-divider__star">✦</span>
        <span className="festive-divider__berry" />
      </span>
      <span className="festive-divider__line" />
    </div>
  );
}

export function BancoVenezolanoLogo({ className = '' }) {
  return (
    <svg
      viewBox="0 0 280 56"
      fill="none"
      className={className}
      role="img"
      aria-label="Banco Venezolano de Crédito"
    >
      <rect x="2" y="6" width="44" height="44" rx="10" fill="#7A1C1C" />
      <rect x="6" y="10" width="36" height="36" rx="7" stroke="#D9B66C" strokeWidth="1.4" strokeOpacity="0.85" />
      <text
        x="24"
        y="34"
        textAnchor="middle"
        fill="#FAF7F0"
        fontSize="14.5"
        fontWeight="700"
        fontFamily="Georgia, 'Times New Roman', serif"
        letterSpacing="0.8"
      >
        BVC
      </text>
      <text
        x="58"
        y="26"
        fill="#0D3B26"
        fontSize="15.5"
        fontWeight="700"
        fontFamily="DM Sans, system-ui, sans-serif"
      >
        Venezolano de Crédito
      </text>
      <text
        x="58"
        y="43"
        fill="#7A1C1C"
        fontSize="11.5"
        fontWeight="600"
        fontFamily="DM Sans, system-ui, sans-serif"
        letterSpacing="0.6"
      >
        PAGO MÓVIL · BANCO 0104
      </text>
    </svg>
  );
}

export function OrnamentIcon({ className = '' }) {
  return (
    <svg
      viewBox="0 0 40 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path d="M20 2v8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <rect x="16" y="10" width="8" height="4" rx="1" fill="currentColor" />
      <circle cx="20" cy="28" r="14" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M9 28c4-3 18-3 22 0M11 34c5-2 13-2 18 0"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeOpacity="0.65"
      />
    </svg>
  );
}

export function HolidayRibbonBanner({ children, className = '' }) {
  return (
    <div className={`hero__ribbon-wrap ${className}`.trim()}>
      <img
        src={holidayRibbon}
        alt=""
        width={720}
        height={209}
        decoding="async"
        className="hero__ribbon-img"
        aria-hidden="true"
      />
      <svg
        viewBox="0 0 720 209"
        className="hero__ribbon-text-svg"
        role="img"
        aria-label={typeof children === 'string' ? children : 'Uniendo facultades'}
      >
        <defs>
          <path id="ribbonTextArc" d="M 125 94 Q 360 28 595 94" />
          <filter id="ribbonTextShadow" x="-10%" y="-20%" width="120%" height="140%">
            <feDropShadow dx="0" dy="2" stdDeviation="2.2" floodColor="#2B0505" floodOpacity="0.65" />
          </filter>
        </defs>
        <text
          className="hero__ribbon-svg-label"
          filter="url(#ribbonTextShadow)"
          dominantBaseline="central"
        >
          <textPath href="#ribbonTextArc" startOffset="50%" textAnchor="middle">
            {children}
          </textPath>
        </text>
      </svg>
    </div>
  );
}

export function PineCorner({ className = '' }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M4 4C11 11 16 16 22 22M4 4l9 1M4 4l1 9M9 9l8 1M9 9l1 8M14 14l7 1M14 14l1 7"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PineBranchDecor({ className = '' }) {
  return (
    <svg
      viewBox="0 0 220 180"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 12C65 48 122 86 196 146"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M34 26l26-14M34 26l-10 26M58 43l30-16M58 43l-12 28M86 62l34-18M86 62l-14 32M116 84l34-16M116 84l-14 34M148 108l32-12M148 108l-12 32M174 128l28-8M174 128l-10 28"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <circle cx="50" cy="48" r="4" fill="#7A1C1C" />
      <circle cx="96" cy="78" r="4.5" fill="#7A1C1C" />
      <circle cx="144" cy="116" r="3.5" fill="#C59B48" />
    </svg>
  );
}

export function Icon({ name, className = 'icon' }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.75',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    className,
    'aria-hidden': true,
  };

  switch (name) {
    case 'utensils':
      return (
        <svg {...common}>
          <path d="M4 3v7a3 3 0 0 0 6 0V3M7 3v18M16 3v18M16 3c2.5 0 4 2.2 4 5s-1.5 5-4 5" />
        </svg>
      );
    case 'cup':
      return (
        <svg {...common}>
          <path d="M5 8h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5V8zM16 10h2a2.5 2.5 0 0 1 0 5h-2M8 3l1 2M12 3l1 2" />
        </svg>
      );
    case 'shirt':
      return (
        <svg {...common}>
          <path d="M8.5 4L4 7l2 4 2.5-1V20h7V10l2.5 1 2-4-4.5-3a3.5 3.5 0 0 1-7 0z" />
        </svg>
      );
    case 'gift':
      return (
        <svg {...common}>
          <rect x="3" y="8" width="18" height="4" rx="1" />
          <path d="M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M12 8v13M12 8H8.5a2.5 2.5 0 1 1 0-5C10.5 3 12 8 12 8zM12 8h3.5a2.5 2.5 0 1 0 0-5C13.5 3 12 8 12 8z" />
        </svg>
      );
    case 'bolt':
      return (
        <svg {...common}>
          <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" />
        </svg>
      );
    case 'map-pin':
      return (
        <svg {...common}>
          <path d="M12 21s-6-5.7-6-11a6 6 0 1 1 12 0c0 5.3-6 11-6 11z" />
          <circle cx="12" cy="10" r="2.2" />
        </svg>
      );
    case 'clock':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case 'calendar':
      return (
        <svg {...common}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M16 3v4M8 3v4M3 10h18" />
        </svg>
      );
    case 'music':
      return (
        <svg {...common}>
          <path d="M9 18V6l10-2v12" />
          <circle cx="6.5" cy="18" r="2.5" />
          <circle cx="16.5" cy="16" r="2.5" />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg {...common}>
          <path d="M20 11.5a8.5 8.5 0 0 1-12.5 7.5L3 20.5l1.5-4.3A8.5 8.5 0 1 1 20 11.5z" />
          <path d="M9.5 9.2c.3-.5.7-.5 1-.1l.7 1c.2.3.1.7-.1 1l-.4.4c.6 1.1 1.5 2 2.6 2.6l.4-.4c.3-.2.7-.3 1-.1l1 .7c.4.3.4.7-.1 1-.6.6-1.5.8-2.4.5-2-.7-4-2.7-4.7-4.7-.3-.9-.1-1.8.5-2.4z" />
        </svg>
      );
    case 'chevron-down':
      return (
        <svg {...common}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      );
    case 'menu':
      return (
        <svg {...common}>
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      );
    case 'close':
      return (
        <svg {...common}>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      );
    case 'sparkles':
      return (
        <svg {...common}>
          <path d="M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3zM19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" />
        </svg>
      );
    default:
      return null;
  }
}
