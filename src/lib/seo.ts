import { CONTACT, COBERTURA, SITE, SOCIAL } from '@config/site';
import { sinAcento, stripTags } from './texto';
import type { Pregunta } from './prosa';

export type TipoPagina = 'inicio' | 'servicio' | 'catalogo' | 'contacto' | 'noticias' | 'articulo' | 'legal' | 'error';

export interface Migaja {
  nombre: string;
  url: string;
}

export interface SeoInput {
  tipo: TipoPagina;
  title: string;
  seoTitle?: string;
  description: string;
  path: string;
  image?: string;
  migas?: Migaja[];
  articulo?: { autor: string; seccion?: string };
  servicio?: { nombre: string; tipo: string };
  items?: { nombre: string; url: string }[];
  /** Preguntas visibles en la página; se emiten como FAQPage. */
  faq?: readonly Pregunta[];
  noindex?: boolean;
}

const ORG_ID = `${SITE.url}/#organization`;
const WEB_ID = `${SITE.url}/#website`;

/** Título final: evita duplicar la marca y respeta ~60 caracteres. */
export function tituloCompleto(title: string, seoTitle?: string): string {
  const base = sinAcento(seoTitle ?? title).trim();
  if (base.toLowerCase().includes(SITE.name.toLowerCase())) return base;
  const conMarca = `${base} | ${SITE.name}`;
  return conMarca.length <= 60 ? conMarca : base;
}

export function urlAbsoluta(path: string): string {
  return new URL(path, SITE.url).toString();
}

function organizacion() {
  const c = CONTACT;
  const sameAs = SOCIAL.map((r) => r.href);
  const contactPoint =
    c.phone || c.email
      ? [
          {
            '@type': 'ContactPoint',
            contactType: 'customer service',
            availableLanguage: ['es'],
            ...(c.phone ? { telephone: c.phone } : {}),
            ...(c.email ? { email: c.email } : {}),
          },
        ]
      : undefined;
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE.name,
    url: `${SITE.url}/`,
    logo: urlAbsoluta(SITE.logo),
    description: SITE.description,
    areaServed: COBERTURA.zonas.length ? COBERTURA.zonas : { '@type': 'Country', name: 'México' },
    ...(sameAs.length ? { sameAs } : {}),
    ...(contactPoint ? { contactPoint } : {}),
  };
}

function sitioWeb() {
  return {
    '@type': 'WebSite',
    '@id': WEB_ID,
    name: SITE.name,
    url: `${SITE.url}/`,
    inLanguage: SITE.lang,
    publisher: { '@id': ORG_ID },
  };
}

function migasDePan(migas: Migaja[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: migas.map((m, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: sinAcento(m.nombre),
      item: urlAbsoluta(m.url),
    })),
  };
}

/** JSON-LD por tipo de página. Sin reseñas ni calificaciones: el sitio no tiene datos verificables de ese tipo. */
export function jsonLd(input: SeoInput) {
  const url = urlAbsoluta(input.path);
  const imagen = urlAbsoluta(input.image ?? SITE.ogImage);
  const graph: Record<string, unknown>[] = [organizacion(), sitioWeb()];

  const pagina: Record<string, unknown> = {
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: tituloCompleto(input.title, input.seoTitle),
    description: input.description,
    inLanguage: SITE.lang,
    isPartOf: { '@id': WEB_ID },
    primaryImageOfPage: imagen,
  };

  switch (input.tipo) {
    case 'contacto':
      pagina['@type'] = 'ContactPage';
      break;
    case 'catalogo':
    case 'noticias':
      pagina['@type'] = 'CollectionPage';
      if (input.items?.length) {
        pagina.mainEntity = {
          '@type': 'ItemList',
          itemListElement: input.items.map((it, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: sinAcento(it.nombre),
            url: urlAbsoluta(it.url),
          })),
        };
      }
      break;
    case 'servicio':
      if (input.servicio) {
        graph.push({
          '@type': 'Service',
          '@id': `${url}#service`,
          name: input.servicio.nombre,
          serviceType: input.servicio.tipo,
          description: input.description,
          provider: { '@id': ORG_ID },
          areaServed: COBERTURA.zonas.length ? COBERTURA.zonas : { '@type': 'Country', name: 'México' },
          url,
        });
      }
      break;
    case 'articulo':
      if (input.articulo) {
        graph.push({
          '@type': 'BlogPosting',
          '@id': `${url}#article`,
          headline: sinAcento(input.title),
          description: input.description,
          image: imagen,
          author: { '@type': 'Organization', name: input.articulo.autor },
          publisher: { '@id': ORG_ID },
          mainEntityOfPage: { '@id': `${url}#webpage` },
          inLanguage: SITE.lang,
          ...(input.articulo.seccion ? { articleSection: input.articulo.seccion } : {}),
        });
      }
      break;
  }

  graph.push(pagina);
  if (input.faq?.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      mainEntity: input.faq.map((f) => ({
        '@type': 'Question',
        name: f.pregunta,
        acceptedAnswer: { '@type': 'Answer', text: stripTags(f.respuesta) },
      })),
    });
  }
  if (input.migas && input.migas.length > 1) graph.push(migasDePan(input.migas));

  return { '@context': 'https://schema.org', '@graph': graph };
}

/** Formato de fecha para México. */
export function fechaMx(fecha: Date, estilo: 'long' | 'short' = 'long'): string {
  return fecha.toLocaleDateString('es-MX', {
    year: 'numeric',
    month: estilo,
    day: 'numeric',
    // Las fechas del contenido son de día completo (YYYY-MM-DD, UTC): se formatean en UTC para no restar un día.
    timeZone: 'UTC',
  });
}

/** Etiquetas visibles de las categorías del blog. */
export const categoriasNoticias: Record<string, string> = {
  competicion: 'Competición',
  tecnologia: 'Tecnología',
  eventos: 'Eventos',
  comunidad: 'Comunidad',
  general: 'General',
};
