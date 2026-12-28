import { readFileSync, readdirSync } from 'node:fs';
import { parse, TEXT_NODE } from 'ultrahtml';
import { querySelectorAll } from 'ultrahtml/selector';
import { decodeHTML } from 'entities';
import publicados from './rutas-publicadas.json' with { type: 'json' };

const archivos = readdirSync('dist', { recursive: true }).filter(ruta => ruta.endsWith('.html') && !ruta.startsWith('google'));
const actuales = new Set(archivos);
const fallas = Object.keys(publicados).filter(ruta => !actuales.has(ruta)).map(ruta => 'Falta ' + ruta);
const descripciones = new Map();

function textoNodo(nodo) {
  if (!nodo) return '';
  if (nodo.type === TEXT_NODE) return nodo.value;
  return (nodo.children ?? []).map(textoNodo).join('');
}

for (const ruta of archivos) {
  const html = readFileSync('dist/' + ruta, 'utf8');
  // Las redirecciones heredadas solo deben conservar su destino.
  if (/http-equiv="refresh"/iu.test(html)) {
    if (!html.includes('href="' + publicados[ruta]?.[1] + '"')) fallas.push(ruta + ' cambió de destino.');
    continue;
  }
  const doc = parse(html);
  const valorUnico = (selector, atributo) => {
    const nodos = querySelectorAll(doc, selector);
    if (nodos.length !== 1) fallas.push(ruta + ' requiere exactamente un ' + selector);
    const valor = atributo ? nodos[0]?.attributes[atributo] : textoNodo(nodos[0]);
    return decodeHTML(valor ?? '').replace(/\s+/gu, ' ').trim();
  };
  const titulo = valorUnico('title');
  // Las páginas noindex (404 y privacidad) no llevan canonical.
  const noindex = /noindex/u.test(querySelectorAll(doc, 'meta[name="robots"]')[0]?.attributes.content ?? '');
  const canonical = noindex ? '' : valorUnico('link[rel="canonical"]', 'href');
  const h1 = valorUnico('h1');
  const descripcion = valorUnico('meta[name="description"]', 'content');
  const base = publicados[ruta];
  if (base && (base[0] !== titulo || base[1] !== canonical || base[2] !== h1)) {
    fallas.push(ruta + ' cambió el título, canonical o H1 publicado.');
  }
  // Las descripciones publicadas se conservan aunque queden cerca del mínimo editorial.
  if (ruta !== '404.html' && (descripcion.length < 120 || descripcion.length > 160 || !/[.!?]$/u.test(descripcion))) {
    fallas.push(ruta + ' tiene una descripción fuera de rango o sin cierre.');
  }
  const clave = descripcion.normalize('NFC').toLocaleLowerCase('es-MX');
  if (descripciones.has(clave)) fallas.push(ruta + ' repite la descripción de ' + descripciones.get(clave));
  descripciones.set(clave, ruta);
  for (const selector of ['meta[property="og:description"]', 'meta[name="twitter:description"]']) {
    if (valorUnico(selector, 'content') !== descripcion) fallas.push(ruta + ' difiere en ' + selector);
  }
}
for (const falla of fallas) console.error(falla);
console.log(`check-publicado: ${archivos.length} páginas, ${descripciones.size} descripciones distintas y ${fallas.length} fallas.`);
if (fallas.length) process.exitCode = 1;
