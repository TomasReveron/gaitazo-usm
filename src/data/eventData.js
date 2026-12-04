export const REGISTRATIONS_OPEN = true;

export const EVENT_INFO = {
  title: 'Bazar Navideño USM',
  subtitle: 'Uniendo facultades',
  venue: 'Plaza Central de la Universidad Santa María',
  shortVenue: 'Plaza Central USM',
  confirmedDate: 'Miércoles 9 de diciembre',
  schedule: '12:00 p. m. a 7:30 p. m.',
  targetDateIso: '2026-12-09T12:00:00-04:00', // Fecha confirmada
  ctaPrompt: '¿Quieres formar parte?',
  mainSponsor: 'Empresas Polar',
  expectedAttendees: '500+',
  brandPitch:
    'Trae tus productos al bazar y dale a la comunidad usemista la oportunidad de conocerte y comprarte ese día.',
  canopyDescription:
    'La inscripción incluye un espacio bajo un toldo de 3 × 3 metros. La distribución exacta de los puestos dentro de los toldos se definirá el día del evento según las medidas de cada emprendimiento. En el registro, cuéntanos cuánto mide tu mesa y qué equipos llevarás.',
  canopyExtras:
    'Si vendes comida, deberas llevarla lista para servir, no se permitira prepararla en el lugar. Si necesitas electricidad, dinos qué equipo vas a conectar para que podamos confirmar la disponibilidad.',
};

export const NAV_LINKS = [
  { label: 'El Evento', href: '#evento' },
  { label: 'Tu Espacio', href: '#espacio' },
  { label: 'Categorías', href: '#categorias' },
  { label: 'Patrocinadores', href: '#patrocinadores' },
  { label: 'Proceso', href: '#proceso' },
  { label: 'Contacto', href: '#contacto' },
];

export const HERO_HIGHLIGHTS = [
  { id: 'attendees', value: '500+', label: 'Estudiantes esperados' },
  { id: 'music', value: 'DJs en vivo', label: 'Música y ambiente festivo' },
  { id: 'canopy', value: 'Toldos 3 × 3 m', label: 'Ubicación definida el día del evento' },
];

export const MAIN_SPONSOR = {
  id: 'polar',
  name: 'Empresas Polar',
  badge: 'Patrocinador Principal',
  description: 'Acompañando el cierre de año y el talento emprendedor de la comunidad usemista.',
  status: 'Logo oficial por confirmar',
};

export const CAROUSEL_SPONSORS = [
  { id: 'pepsi', name: 'Pepsi', status: 'Logo por confirmar', logo: 'pepsi-logo.png' },
  { id: 'kabal', name: 'Kabal', status: 'Logo por confirmar', logo: 'KABAL LOGOTIPO POSITIVO PNG.png' },
  { id: 'contigo', name: 'Contigo', status: 'Logo por confirmar', logo: 'contigo-logo.png' },
  { id: 'prolat', name: 'Prolat', status: 'Logo por confirmar', logo: 'prolat-logo.png' },
  { id: 'ke-perros', name: 'Ke Perros', status: 'Logo por confirmar', logo: 'ke-perros-logo.png' },
];

export const CANOPY_ZONES = [
  {
    id: 'espacio-1',
    label: 'Espacio 1',
    note: 'Zona lateral izquierda referencial dentro del toldo de 3 × 3 m; la distribución final se define el día del evento.',
  },
  {
    id: 'espacio-2',
    label: 'Espacio 2',
    note: 'Zona central referencial adaptada según ancho y fondo de tu mesa el día del evento.',
  },
  {
    id: 'espacio-3',
    label: 'Espacio 3',
    note: 'Zona lateral derecha referencial dentro del toldo de 3 × 3 m; la ubicación exacta se define ese día.',
  },
];

export const BAZAAR_CATEGORIES = [
  {
    id: 'comida',
    title: 'Gastronomía',
    description: 'Platos navideños, postres, snacks y cocina preparada.',
    icon: 'utensils',
  },
  {
    id: 'bebidas',
    title: 'Bebidas',
    description: 'Café, infusiones, coctelería festiva y bebidas frías para acompañar la tarde.',
    icon: 'cup',
  },
  {
    id: 'ropa',
    title: 'Ropa y Accesorios',
    description: 'Moda independiente, joyería, bolsos y diseño hecho por talento universitario.',
    icon: 'shirt',
  },
  {
    id: 'regalos',
    title: 'Artesanía y Regalos',
    description: 'Detalles hechos a mano, velas, papelería y obsequios listos para diciembre.',
    icon: 'gift',
  },
];

export const REGISTRATION_STEPS = [
  {
    step: '01',
    title: 'Registra tu marca',
    description:
      'Completa los datos del responsable, tu categoría, qué venderás, las medidas de tu mesa y si necesitas electricidad.',
  },
  {
    step: '02',
    title: 'Confirmación por WhatsApp',
    description:
      'El equipo organizador revisa tu puesto para el toldo 3 × 3 m y valida la disponibilidad eléctrica para tus equipos.',
  },
  {
    step: '03',
    title: 'Pago y reserva oficial',
    description:
      'Una vez confirmado tu espacio, recibirás los datos de pago por privado y registrarás tu número de referencia para cerrar la reserva.',
  },
];

export const FAQ_ITEMS = [
  {
    id: 'mesa-sillas',
    question: '¿Qué incluye el toldo y puedo solicitar mesas o sillas?',
    answer:
      'Tu inscripción incluye un espacio bajo un toldo de 3 × 3 metros (la distribución exacta dentro de los toldos se definirá el día del evento). Por eso en el registro te pediremos el ancho y fondo de tu mesa. Si necesitas mobiliario, puedes solicitar mesas adicionales ($12 USD c/u) o sillas ($5 USD c/u) a tasa BCV en el registro o al momento de pagar.',
  },
  {
    id: 'electricidad',
    question: '¿Qué pasa si mi puesto necesita electricidad?',
    answer:
      'Durante el registro podrás indicar si necesitas toma eléctrica y detallar exactamente qué equipo vas a conectar para que el equipo organizador confirme la disponibilidad antes de asignar tu toldo.',
  },
  {
    id: 'pago',
    question: '¿Cuándo se realiza el pago de la inscripción y cuál es el precio?',
    answer:
      'La inscripción por emprendimiento es de $42 USD calculados a la tasa oficial del BCV del día. Primero envías tu registro; nuestro equipo confirmará el espacio disponible por WhatsApp y te habilitará el Pago Móvil con el monto en bolívares y los datos bancarios correspondientes.',
  },
];

export const USEMISTAS_CONTACTS = [
  {
    id: 'mariangel',
    name: 'Mariángel Morón',
    role: '+Usemistas',
    displayPhone: '+58 412-8601260',
    whatsappUrl: 'https://wa.me/584128601260',
  },
  {
    id: 'isa',
    name: 'Isa Rodríguez',
    role: '+Usemistas',
    displayPhone: '+58 412-5558987',
    whatsappUrl: 'https://wa.me/584125558987',
  },
];

export const PAYMENT_INFO = {
  method: 'Pago Móvil',
  bank: 'Venezolano de Crédito',
  bankCode: '0104',
  phone: '0424-2078321',
  cedula: '28.101.014',
  priceUsd: 42,
  extraTableUsd: 12,
  extraChairUsd: 5,
  rateSource: 'BCV',
};

export const VENEZUELA_BANKS = [
  { value: '0102 · Banco de Venezuela', label: '0102 · Banco de Venezuela' },
  { value: '0134 · Banesco', label: '0134 · Banesco' },
  { value: '0105 · Banco Mercantil', label: '0105 · Banco Mercantil' },
  { value: '0108 · BBVA Provincial', label: '0108 · BBVA Provincial' },
  { value: '0172 · Bancamiga', label: '0172 · Bancamiga' },
  { value: '0191 · Banco Nacional de Crédito (BNC)', label: '0191 · Banco Nacional de Crédito (BNC)' },
  { value: '0104 · Venezolano de Crédito', label: '0104 · Venezolano de Crédito' },
  { value: '0174 · Banplus', label: '0174 · Banplus' },
  { value: '0114 · Bancaribe', label: '0114 · Bancaribe' },
  { value: '0115 · Banco Exterior', label: '0115 · Banco Exterior' },
  { value: '0163 · Banco del Tesoro', label: '0163 · Banco del Tesoro' },
  { value: '0175 · Banco Digital de los Trabajadores', label: '0175 · Banco Digital de los Trabajadores' },
  { value: '0151 · BFC Banco Fondo Común', label: '0151 · BFC Banco Fondo Común' },
  { value: '0156 · 100% Banco', label: '0156 · 100% Banco' },
  { value: '0138 · Banco Plaza', label: '0138 · Banco Plaza' },
  { value: '0171 · Banco Activo', label: '0171 · Banco Activo' },
  { value: '0128 · Banco Caroní', label: '0128 · Banco Caroní' },
  { value: '0137 · Banco Sofitasa', label: '0137 · Banco Sofitasa' },
  { value: '0157 · DelSur Banco Universal', label: '0157 · DelSur Banco Universal' },
  { value: '0168 · Bancrecer', label: '0168 · Bancrecer' },
  { value: '0169 · R4 Banco Microfinanciero', label: '0169 · R4 Banco Microfinanciero' },
  { value: '0146 · Bangente', label: '0146 · Bangente' },
  { value: '0166 · Banco Agrícola de Venezuela', label: '0166 · Banco Agrícola de Venezuela' },
  { value: '0177 · Banfanb', label: '0177 · Banfanb' },
  { value: '0178 · N58 Banco Digital', label: '0178 · N58 Banco Digital' },
];

export const REGISTRATION_CHECKLIST = [
  'Nombre, apellido y cédula del responsable',
  'Número de WhatsApp de contacto',
  'Nombre y categoría del emprendimiento',
  'Productos que ofrecerás al público',
  'Medidas de tu mesa (ancho y fondo) y equipos',
  'Si necesitas electricidad (y qué conectarás)',
];
