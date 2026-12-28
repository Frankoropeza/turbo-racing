import { stripTags } from './texto';

export interface Pregunta { pregunta: string; respuesta: string }
export interface Seccion { id: string; titulo: string }

interface ConHtml { id: string; rendered?: { html: string } }

/** HTML del cuerpo Markdown, con tablas desplazables y enlaces externos marcados. */
export function cuerpoHtml(entry: ConHtml): string {
  const html = entry.rendered?.html;
  if (html === undefined) throw new Error(`${entry.id}: la entrada no trae contenido procesado.`);
  let encabezado = '';
  return html
    .replace(/<h[23][^>]*>([\s\S]*?)<\/h[23]>|<table>([\s\S]*?)<\/table>/g, (todo, titulo, tabla) => {
      if (titulo !== undefined) { encabezado = stripTags(titulo); return todo; }
      const nombre = `Tabla: ${encabezado || 'comparación'}`.replace(/"/g, '&quot;');
      return `<div class="tabla" role="region" aria-label="${nombre}" tabindex="0"><table>${tabla}</table></div>`;
    })
    .replace(/<a href="(https?:\/\/[^"]+)">/g, '<a href="$1" rel="noopener external">');
}

/** Párrafos sueltos de un cuerpo corto (páginas de servicio, catálogo y contacto). */
export function parrafos(entry: ConHtml): string[] {
  return [...cuerpoHtml(entry).matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => m[1]);
}

/**
 * Separa un artículo en sus piezas: los dos párrafos de entrada van al encabezado,
 * la sección «Preguntas frecuentes» se pinta como acordeón y el resto es el cuerpo.
 */
export function partirArticulo(entry: ConHtml) {
  const html = cuerpoHtml(entry);
  const inicio = html.search(/<h2\b/);
  const entrada = [...html.slice(0, inicio).matchAll(/<p>([\s\S]*?)<\/p>/g)];
  if (inicio < 0 || entrada.length < 2) throw new Error(`${entry.id}: el artículo necesita dos párrafos antes del primer subtítulo.`);
  const finEntrada = entrada[1].index + entrada[1][0].length;

  const secciones = html.slice(finEntrada).split(/(?=<h2\b)/);
  const iFaq = secciones.findIndex((s) => /^<h2\b[^>]*>[^<]*preguntas frecuentes/i.test(s));
  if (iFaq < 0) throw new Error(`${entry.id}: falta la sección de preguntas frecuentes.`);
  const faq: Pregunta[] = [...secciones[iFaq].matchAll(/<h3\b[^>]*>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h3\b|$)/g)].map(([, p, r]) => ({
    pregunta: stripTags(p),
    respuesta: [...r.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => m[1]).join(' '),
  }));
  if (!faq.length) throw new Error(`${entry.id}: la sección de preguntas no tiene preguntas.`);

  const titulo = (s: string) => {
    const m = s.match(/^<h2 id="([^"]+)">([\s\S]*?)<\/h2>/);
    return m ? { id: m[1], titulo: stripTags(m[2]) } : null;
  };
  const antes = secciones.slice(0, iFaq);
  const despues = secciones.slice(iFaq + 1);
  return {
    entrada: [entrada[0][1], entrada[1][1]] as [string, string],
    cuerpo: antes.join(''),
    faq,
    faqTitulo: titulo(secciones[iFaq])?.titulo ?? 'Preguntas frecuentes',
    cierre: despues.join(''),
    indice: [...antes, ...despues].map(titulo).filter((s): s is Seccion => s !== null),
  };
}
