import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { decodeHTML } from 'entities';
import { parse, TEXT_NODE } from 'ultrahtml';
import { querySelector, querySelectorAll } from 'ultrahtml/selector';

const dist = path.resolve('dist');
const pagesPerQuestion = new Map();
const answerOwners = new Map();
const problems = [];
let total = 0;

function listPages(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) return listPages(file);
    return entry.isFile() && entry.name.endsWith('.html') && !entry.name.startsWith('google') ? [file] : [];
  });
}

function normalized(value) {
  return value.normalize('NFC').replace(/\s+/gu, ' ').trim();
}

function text(node) {
  if (!node) return '';
  return node.type === TEXT_NODE ? node.value : (node.children ?? []).map(text).join('');
}

function visibleText(node) {
  return normalized(decodeHTML(text(node)));
}

function faqNodes(value) {
  if (!value || typeof value !== 'object') return [];
  const found = [value['@type']].flat().includes('FAQPage') ? [value] : [];
  return found.concat(Object.values(value).flatMap(faqNodes));
}

function visibleEntries(doc, route) {
  const body = querySelector(doc, 'body');
  const fields = querySelectorAll(body, '[data-faq-question], [data-faq-answer]');
  // Comprueba también el acordeón completo: quitar ambas marcas no debe ocultar una pregunta al gate.
  for (const item of querySelectorAll(body, 'details')) {
    const summary = visibleText(querySelector(item, 'summary'));
    if (!summary.startsWith('¿') && !item.attributes.class?.split(/\s+/u).includes('faq__item')) continue;
    const q = querySelector(item, '[data-faq-question]');
    const a = querySelector(item, '[data-faq-answer]');
    if (!q || !a || visibleText(q) !== summary) problems.push(route + ' tiene un acordeón FAQ incompleto: ' + summary);
  }
  return fields.map(node => {
    const field = Object.hasOwn(node.attributes, 'data-faq-question') ? 'question' : 'answer';
    for (let parent = node; parent; parent = parent.parent) {
      if (parent.name === 'template' || Object.hasOwn(parent.attributes ?? {}, 'hidden') || parent.attributes?.['aria-hidden'] === 'true') {
        problems.push(route + ' tiene contenido FAQ oculto: ' + visibleText(node));
        break;
      }
    }
    return [field, visibleText(node)];
  });
}

const files = listPages(dist);
const exentas = new Set(["/404.html", "/aviso-de-privacidad/", "/noticias/"]);
if (!files.length) problems.push('No se encontraron páginas en dist.');
for (const file of files) {
  const route = '/' + path.relative(dist, file).replace(/index\.html$/, '');
  const html = readFileSync(file, 'utf8');
  if (/http-equiv="refresh"/iu.test(html)) continue; // redirección heredada
  const doc = parse(html);
  const schemas = querySelectorAll(doc, 'script')
    .filter(node => node.attributes.type?.toLowerCase() === 'application/ld+json')
    .flatMap(node => faqNodes(JSON.parse(text(node))));
  const visible = visibleEntries(doc, route);
  if (exentas.has(route) && schemas.length === 0 && visible.length === 0) continue;
  if (schemas.length !== 1) {
    problems.push(route + ' tiene ' + schemas.length + ' nodos FAQPage.');
    continue;
  }
  const entries = schemas[0].mainEntity;
  if (!Array.isArray(entries)) {
    problems.push(route + ' carece de lista mainEntity.');
    continue;
  }
  total += entries.length;
  // Los artículos llevan las preguntas de su tema, sin mínimo; las páginas comerciales, ocho.
  if (!exentas.has(route) && !route.startsWith('/noticias/') && entries.length < 8) problems.push(route + ' contiene solo ' + entries.length + ' preguntas.');
  if (visible.length !== entries.length * 2) problems.push(route + ' difiere en el número de preguntas o respuestas visibles.');
  entries.forEach((entry, i) => {
    const question = entry?.name;
    const answer = entry?.acceptedAnswer?.text;
    if (entry?.['@type'] !== 'Question' || entry?.acceptedAnswer?.['@type'] !== 'Answer' ||
        [question, answer].some(s => typeof s !== 'string' || !s.trim() || /<\/?[a-z][^>]*>/iu.test(s))) {
      problems.push(route + ' contiene una entrada inválida en la posición ' + (i + 1));
      return;
    }
    const q = normalized(question);
    const a = normalized(answer);
    const [qField, aField] = visible.slice(i * 2, i * 2 + 2);
    if (qField?.[0] !== 'question' || qField[1] !== q || aField?.[0] !== 'answer' || aField[1] !== a) {
      problems.push(route + ' difiere del texto visible en «' + q + '».');
    }
    const key = q.toLocaleLowerCase('es-MX');
    const pages = pagesPerQuestion.get(key) ?? new Set();
    if (pages.has(route)) problems.push(route + ' repite «' + q + '».');
    pages.add(route);
    pagesPerQuestion.set(key, pages);
    const answerKey = a.toLocaleLowerCase('es-MX');
    if (answerOwners.has(answerKey)) problems.push(route + ' repite una respuesta de ' + answerOwners.get(answerKey));
    answerOwners.set(answerKey, route);
  });
}
for (const [q, pages] of pagesPerQuestion) {
  if (pages.size > 3) problems.push('La pregunta «' + q + '» aparece en ' + pages.size + ' páginas.');
}
for (const problem of problems) console.error(problem);
console.log(`check-faq: ${files.length} páginas, ${total} pares FAQ, ${pagesPerQuestion.size} preguntas distintas, ${problems.length} fallos.`);
if (problems.length) process.exitCode = 1;
