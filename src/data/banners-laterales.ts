// Banners de la barra lateral. Cada uno lleva a una página propia del sitio;
// el titular y el apoyo salen de lo que esa página ya dice.
export interface BannerLateral {
  id: string;
  titular: string;
  apoyo: string;
  /** Palabra clave de la página de destino. */
  ancla: string;
  href: string;
  alt: string;
  /** Se comparan con la dirección de la página: primero el producto, después la ocasión. */
  producto?: RegExp;
  ocasion?: RegExp;
}

export const BANNERS: BannerLateral[] = [
  { id: 'carros', titular: 'Del asfalto a la roca', apoyo: 'Micro, on-road, off-road, crawlers y drift.', ancla: 'Carros de radio control', href: '/catalogo/carros-rc/', alt: 'Camioneta de radio control sobre una roca junto al agua', producto: /(?:^|-)(?:carros|motor)/ },
  { id: 'drones', titular: 'Un dron para cada vuelo', apoyo: 'De carreras, de cine e industriales.', ancla: 'Drones FPV y de cine', href: '/catalogo/drones-pro/', alt: 'Dron FPV de carreras en vuelo', producto: /(?:^|-)(?:drones|dron|fpv|video)/ },
  { id: 'liga', titular: 'Mide tu manejo en pista', apoyo: 'Drift RC y drones FPV con ranking.', ancla: 'Competencia de drift RC', href: '/servicios/pro-liga/', alt: 'Dos carros de drift a radio control en una curva', producto: /(?:^|-)(?:drift|carreras|carrera|ligas|simuladores)/ },
  { id: 'familias', titular: 'Un plan para toda la familia', apoyo: 'Renta de equipo, talleres y recorridos.', ancla: 'Radio control en familia', href: '/servicios/familias/', alt: 'Una familia maneja un carro de radio control en un parque', producto: /(?:^|-)(?:bienvenida|cual-elegir|componentes)/ },
];

const limpia = (ruta: string) => ruta.replace(/#.*$/, '').replace(/\.html$/, '').replace(/\/+$/, '') || '/';

/** Primero por producto y después por ocasión; si ninguno coincide, reparte según la dirección. Nunca enlaza a la página actual. */
export function elegirBanner(ruta: string, excluir: string[] = []): BannerLateral | undefined {
  const actual = limpia(ruta);
  const fuera = new Set([actual, ...excluir.map(limpia)]);
  const libres = BANNERS.filter((b) => !fuera.has(limpia(b.href)));
  const slug = actual.split('/').pop() ?? '';
  const suma = [...actual].reduce((t, c) => t + c.charCodeAt(0), 0);
  // Entre varios productos gana el que se nombra antes en la dirección.
  const nombrado = libres
    .map((b) => ({ b, en: b.producto ? slug.search(b.producto) : -1 }))
    .filter((x) => x.en >= 0)
    .sort((x, y) => x.en - y.en)[0]?.b;
  return nombrado ?? libres.find((b) => b.ocasion?.test(slug)) ?? libres[suma % libres.length];
}
