export const REL_PORTAFOLIO = 'noopener external';

const SITE_URL = 'https://turbo-racing.mx';
const portafolio = new Set(['dronn.mx']);
/** Fuentes oficiales y canales que el sitio puede enlazar. */
const fuentes = new Set(['www.gob.mx', 'wa.me']);

/** @param {string} href */
export function clasificarEnlace(href, base = SITE_URL) {
  let url;
  try {
    url = new URL(href, base);
  } catch {
    return 'ajeno';
  }
  if (url.username || url.password || url.port) return 'ajeno';
  if (['tel:', 'mailto:'].includes(url.protocol)) return 'contacto';
  if (url.protocol !== 'https:') return 'ajeno';
  if (url.origin === SITE_URL) return 'interno';
  if (fuentes.has(url.hostname)) return 'contacto';
  return portafolio.has(url.hostname.replace(/^www\./, '')) ? 'portafolio' : 'ajeno';
}
