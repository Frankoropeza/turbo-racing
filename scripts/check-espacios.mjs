import { readdirSync, readFileSync } from 'node:fs';
import { parse, TEXT_NODE } from 'ultrahtml';
import { decodeHTML } from 'entities';

const inline = new Set(['a', 'b', 'em', 'i', 'small', 'span', 'strong', 'time', 'svg']);
const prosa = new Set(['p', 'li', 'dt', 'dd', 'th', 'td', 'h1', 'h2', 'h3', 'h4', 'figcaption']);
const omitidos = new Set(['head', 'script', 'style', 'svg', 'template']);
const archivos = readdirSync('dist', { recursive: true }).filter(f => f.endsWith('.html'));
const fallas = new Set();
function revisar(nodo, archivo) {
  if (omitidos.has(nodo.name)) return nodo.name === 'svg' ? '◇' : '';
  if (nodo.type === TEXT_NODE) return decodeHTML(nodo.value);
  // El logotipo es una sola marca aunque lleve marcado.
  const marca = nodo.attributes?.translate === 'no';
  let texto = '';
  let anterior;
  for (const hijo of nodo.children ?? []) {
    const valor = revisar(hijo, archivo);
    if (!valor) continue;
    if (!marca && (hijo.type === TEXT_NODE || anterior?.type === TEXT_NODE || prosa.has(nodo.name)) &&
        (inline.has(hijo.name) || inline.has(anterior?.name)) &&
        /[\p{L}\p{N}.!?◇]$/u.test(texto) && /^[\p{L}\p{N}¿¡]/u.test(valor)) {
      fallas.add(archivo + ' · ' + texto.slice(-32) + '|' + valor.slice(0, 32));
    }
    texto += valor;
    anterior = hijo;
  }
  return inline.has(nodo.name) ? texto : ' ' + texto + ' ';
}
for (const archivo of archivos) revisar(parse(readFileSync('dist/' + archivo, 'utf8')), archivo);
for (const falla of fallas) console.error(falla);
console.log('check-espacios: ' + archivos.length + ' páginas, ' + fallas.size + ' uniones sin espacio.');
if (fallas.size) process.exitCode = 1;
