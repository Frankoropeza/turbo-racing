/** Separa el titular escrito como «texto *remate*»: el remate va en color de acento. */
export function partirTitulo(texto: string): { title: string; accent: string } {
  const marcado = texto.match(/^(.*?)\s*\*([^*]+)\*\s*(.*)$/);
  if (marcado) return { title: marcado[1], accent: `${marcado[2]}${marcado[3]}` };
  const corte = texto.match(/^(.{8,}?[:?—,])\s+(.+)$/);
  if (corte) return { title: corte[1], accent: corte[2] };
  const palabras = texto.split(' ');
  const mitad = Math.ceil(palabras.length / 2);
  return { title: palabras.slice(0, mitad).join(' '), accent: palabras.slice(mitad).join(' ') };
}

/** Quita las marcas de acento para título, alt y datos estructurados. */
export function sinAcento(texto: string): string {
  return texto.replace(/\*([^*]+)\*/g, '$1');
}

/** Texto plano de un fragmento HTML ya generado. */
export function stripTags(html: string): string {
  return html
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ').trim();
}
