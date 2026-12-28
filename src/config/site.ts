/**
 * Fuente única de los datos de Turbo Racing.
 *
 * Un canal de contacto, una red social o una zona solo aparece en el sitio
 * cuando su campo tiene un valor real: un campo vacío no se muestra.
 */

export const SITE = {
  name: 'Turbo Racing',
  legalName: 'Turbo Racing México',
  url: 'https://turbo-racing.mx',
  lang: 'es-MX',
  locale: 'es_MX',
  description:
    'Eventos, experiencias y competencias de radio control y drones en México: team building corporativo, planes familiares y la Pro Liga de RC y FPV.',
  ogImage: '/og-default.jpg',
  logo: '/favicon.svg',
  themeColor: '#111111',
  modoDemo: false,
};

export const CONTACT = {
  /** Solo dígitos con lada de país. Vacío = no se muestra. */
  whatsapp: '',
  email: '',
  /** Formato internacional. Vacío = no se muestra. */
  phone: '',
  /** Dirección que recibe el formulario. Vacía = el formulario usa WhatsApp o correo. */
  formEndpoint: '',
  schedule: '',
};

export const PRIVACIDAD = {
  /** Nombre o razón social del responsable de los datos personales. */
  responsable: '',
  domicilio: '',
};

/** Enlace de WhatsApp con el mensaje escrito, o cadena vacía si no hay número. */
export function waUrl(mensaje: string): string {
  const numero = CONTACT.whatsapp.replace(/\D/g, '');
  return numero ? `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}` : '';
}

/** Enlace de llamada, o cadena vacía si no hay teléfono. */
export function telUrl(): string {
  return CONTACT.phone ? `tel:${CONTACT.phone.replace(/[^\d+]/g, '')}` : '';
}

export const MESSAGES = {
  general: 'Hola, quiero información sobre Turbo Racing.',
};

export const SOCIAL: { label: string; href: string }[] = [];

export const LEGAL = [{ label: 'Aviso de privacidad', href: '/aviso-de-privacidad/' }];

export const QUOTE = { label: 'Cotizar evento', href: '/contacto/' };

export interface NavLink {
  label: string;
  href: string;
  strip?: string;
  children?: { label: string; href: string }[];
}

export const NAV: NavLink[] = [
  { label: 'Corporativo', href: '/servicios/corporativo/', strip: 'Team building con pista' },
  { label: 'Familias', href: '/servicios/familias/', strip: 'Renta, talleres y recorridos' },
  { label: 'Pro Liga', href: '/servicios/pro-liga/', strip: 'Drift RC y drones FPV' },
  {
    label: 'Carros RC',
    href: '/catalogo/carros-rc/',
    strip: 'Seis gamas, de 1:76 a 1:10',
    children: [
      { label: 'Turbo Racing micro 1:76', href: '/catalogo/carros-rc/#micro-176' },
      { label: 'Kyosho Mini-Z 1:28', href: '/catalogo/carros-rc/#mini-z' },
      { label: 'Kyosho Fazer 1:10', href: '/catalogo/carros-rc/#fazer' },
      { label: 'Traxxas para basheo', href: '/catalogo/carros-rc/#traxxas-bashers' },
      { label: 'Rock crawlers', href: '/catalogo/carros-rc/#rock-crawlers' },
      { label: 'Carros de drift RC', href: '/catalogo/carros-rc/#pro-drift' },
    ],
  },
  {
    label: 'Drones',
    href: '/catalogo/drones-pro/',
    strip: 'FPV, cine e industriales',
    children: [
      { label: 'Drones FPV de carreras', href: '/catalogo/drones-pro/#fpv-racing' },
      { label: 'Cinewhoop para interiores', href: '/catalogo/drones-pro/#cinewhoop' },
      { label: 'Drones con video DJI O3', href: '/catalogo/drones-pro/#digital-o3' },
      { label: 'Drones de menos de 250 g', href: '/catalogo/drones-pro/#sub-250' },
      { label: 'Drones de largo alcance', href: '/catalogo/drones-pro/#long-range' },
      { label: 'Drones industriales', href: '/catalogo/drones-pro/#enterprise' },
    ],
  },
  {
    label: 'Noticias',
    href: '/noticias/',
    strip: 'Guías de RC y drones',
    children: [
      { label: 'Guía de carros de control remoto', href: '/noticias/carros-de-control-remoto-guia-completa/' },
      { label: 'Drones FPV para empezar', href: '/noticias/que-es-un-dron-fpv-guia-para-empezar/' },
      { label: 'Carros RC o drones FPV', href: '/noticias/carros-rc-vs-drones-fpv-cual-elegir/' },
      { label: 'Seguridad con baterías LiPo', href: '/noticias/baterias-lipo-guia-seguridad-rc-drones/' },
    ],
  },
];

/** Por qué elegir Turbo Racing. Cada razón sale de lo que ya describen los servicios. */
export const RAZONES = [
  { titulo: 'Eventos, equipo y comunidad', texto: 'Reunimos la pista, el soporte técnico y las competencias en una sola experiencia de radio control.', href: '/servicios/pro-liga/', enlace: 'Pro Liga de RC y drones' },
  { titulo: 'La pista va a tu sede', texto: 'Llevamos el equipo, montamos el circuito y ponemos al personal técnico en el lugar de tu evento.', href: '/servicios/corporativo/', enlace: 'Team building para empresas' },
  { titulo: 'Sin experiencia previa', texto: 'Puedes rentar equipo por sesión y manejar o volar con la supervisión de instructores.', href: '/servicios/familias/', enlace: 'Planes de RC en familia' },
  { titulo: 'Refacciones y puesta a punto', texto: 'Si se rompe, te ayudamos a repararlo. Trabajamos con refacciones para marcas como Traxxas, DJI y Arrma.', href: '/contacto/?servicio=soporte', enlace: 'Refacciones para RC y drones' },
];

/** Cómo trabajamos un evento. */
export const PROCESO = [
  { titulo: 'Datos del evento', texto: 'Nos cuentas la fecha, el número de personas y la ciudad. Con eso preparamos una propuesta a la medida.' },
  { titulo: 'Consultoría', texto: 'Analizamos tus objetivos y el tipo de terreno para recomendar la mejor configuración técnica.' },
  { titulo: 'Planificación técnica', texto: 'Diseñamos el circuito, te orientamos con los permisos de la AFAC y preparamos la logística.' },
  { titulo: 'Montaje y soporte', texto: 'Llevamos el equipo, montamos la pista y damos soporte técnico durante la actividad.' },
];

export const COBERTURA = {
  title: 'Eventos de radio control en México',
  resumen: 'Trabajamos en la sede que elijas. La ciudad y el tipo de terreno definen la logística, por eso los pedimos desde la primera solicitud.',
  /** Zonas confirmadas. Vacío = no se muestra la lista. */
  zonas: [] as string[],
  sedes: [
    { titulo: 'Interiores', texto: 'Mini-Z, drift y drones con hélices protegidas aprovechan superficies lisas y circuitos compactos.', href: '/catalogo/carros-rc/#mini-z', enlace: 'Kyosho Mini-Z 1:28' },
    { titulo: 'Tierra, pasto o lodo', texto: 'Los carros off-road y los crawlers están hechos para saltos, piedras y terreno irregular.', href: '/catalogo/carros-rc/#traxxas-bashers', enlace: 'Traxxas para terracería' },
    { titulo: 'Campo abierto con drones', texto: 'La NOM-107 pide al menos 9.2 km de distancia a cualquier aeródromo y 0.9 km a helipuertos.', href: '/noticias/drones-en-eventos-corporativos-regulacion/', enlace: 'Regulación de drones en eventos' },
  ],
};

export const KEYWORDS = ['radio control', 'carros RC', 'drones FPV'];

export const CONTENIDO_PORTADA = {
  eyebrow: 'Guía rápida',
  title: 'Cómo empezar en el radio control',
  body: [
    'Un carro RC se disfruta desde la primera tarde: en media hora ya das vueltas y en unas semanas trazas líneas limpias. Para un primer carro de hobby, la escala 1:10 equilibra tamaño, resistencia y disponibilidad de refacciones.',
    'El vuelo FPV pide más paciencia. Conviene practicar en simulador con el radio que vas a usar, seguir con un dron pequeño de hélices protegidas y pasar después a campo abierto. En ambos casos la batería LiPo merece cuidado: se carga con cargador balanceador y siempre con supervisión.',
  ],
  links: [
    { label: 'Escalas y tipos de carros de control remoto', href: '/noticias/carros-de-control-remoto-guia-completa/' },
    { label: 'Carros RC 4x4, crawlers y monster trucks', href: '/noticias/carros-rc-4x4-crawlers-monster-trucks/' },
    { label: 'Drift RC para principiantes', href: '/noticias/drift-rc-guia-para-empezar/' },
    { label: 'Simuladores de drones FPV', href: '/noticias/simuladores-fpv-aprender-a-volar/' },
    { label: 'Tipos de drones y sus usos', href: '/noticias/tipos-de-drones-clasificacion/' },
    { label: 'Portal de drones en México', href: '/noticias/dronn-portal-de-drones-en-mexico/' },
  ],
};
