import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { parse } from 'parse5';
import sax from 'sax';
import { clasificarEnlace, REL_PORTAFOLIO } from './politica-enlaces.mjs';

const dist = path.resolve(process.argv[2] ?? 'dist');
const articlePath = /(?:^|\/)(?:blog|noticias|guias?)(?:\/|$)/i;
const editorial = /(?:\b(?:precios?|presupuesto|tendencias?|estilos populares)(?:\s+(?:reales|de|del|en|para|de color|de decoraci[oó]n|en decoraci[oó]n|con globos|en arcos|de globos)){0,3}\s+20\d{2}\b|\bpara (?:el )?20\d{2}\b|más recientes?\b|últimos artículos\b|actualizad[oa] en\b|a la fecha de este artículo\b)/iu;
const months = 'enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|setiembre|octubre|noviembre|diciembre';
const calendar = `(?:\\d{4}-\\d{2}-\\d{2}|\\d{1,2}[/.-]\\d{1,2}[/.-]\\d{4}|\\d{1,2}\\s+(?:de\\s+)?(?:${months})\\s+(?:de\\s+)?\\d{4})`;
const dateLabel = new RegExp(`(?:^(?:fecha[: ]+)?${calendar}[. ]*$|(?:publicad[oa]|actualizad[oa]|fecha de (?:publicación|actualización)|última actualización)[: ]+(?:el )?${calendar})`, 'iu');
let checked = 0;
let failed = 0;

function textCheck(text, report) {
  const compact = text.replace(/\s+/g, ' ').trim();
  const match = compact.match(editorial) ?? compact.match(dateLabel);
  if (match) report(`referencia temporal «${match[0]}»`);
}

function linkCheck(href, rel, report) {
  const destination = clasificarEnlace(href);
  if (destination === 'ajeno') report(`destino ajeno «${href}»`);
  if (destination === 'portafolio') {
    const tokens = (rel ?? '').toLowerCase().trim().split(/\s+/).sort().join(' ');
    if (tokens !== REL_PORTAFOLIO.split(' ').sort().join(' ')) {
      report(`rel del portafolio «${rel ?? ''}» en ${href}`);
    }
  }
}

function schemaCheck(value, blog, report) {
  if (!value || typeof value !== 'object') return;
  for (const [key, child] of Object.entries(value)) {
    if (/^(datePublished|dateModified)$/i.test(key) &&
        (blog || /article|blogposting/i.test(String(value['@type'])))) report(key);
    if (['headline', 'name', 'description', 'text'].includes(key) && typeof child === 'string') {
      textCheck(child, report);
    }
    schemaCheck(child, blog, report);
  }
}

function htmlCheck(source, file, report) {
  const legal = /(?:^|\/)aviso-de-privacidad\/(?:index\.html)?$/.test(file);
  const blog = articlePath.test(file);
  function visit(node) {
    const tag = node.tagName;
    const attrs = Object.fromEntries((node.attrs ?? []).map(a => [a.name, a.value]));
    if ('href' in attrs) linkCheck(attrs.href, attrs.rel, report);
    if (tag === 'script') {
      if (!legal && attrs.type?.toLowerCase() === 'application/ld+json') {
        schemaCheck(JSON.parse(node.childNodes.map(n => n.value).join('')), blog, report);
      }
      return '';
    }
    if (tag === 'style' || node.nodeName === '#comment') return '';
    const content = node.nodeName === '#text' ? node.value :
      (node.childNodes ?? []).map(visit).join(' ');
    if (legal) return content;
    if (tag === 'time' || /^(datePublished|dateModified)$/i.test(attrs.itemprop ?? '')) {
      report(`fecha en <${tag}>`);
    }
    if (tag === 'meta') {
      const key = attrs.property ?? attrs.name ?? '';
      if (/^article:.*_time$/i.test(key)) report(key);
      if (/description|title/i.test(key)) textCheck(attrs.content ?? '', report);
    }
    if (node.nodeName === '#text' || /^(?:p|a|h[1-6]|title|li|span|small)$/.test(tag)) {
      textCheck(content, report);
    }
    for (const key of ['aria-label', 'title', 'alt']) if (attrs[key]) textCheck(attrs[key], report);
    return content;
  }
  visit(parse(source));
}

function xmlCheck(source, file, report) {
  const parser = sax.parser(true);
  const stack = [];
  parser.ondoctype = () => { throw new Error('DOCTYPE inesperado en XML'); };
  parser.onopentag = ({ name, attributes }) => {
    stack.push({ name: name.toLowerCase(), text: '', loc: '', lastmod: false });
    if ('href' in attributes) linkCheck(attributes.href, attributes.rel, report);
  };
  parser.ontext = parser.oncdata = text => { stack.at(-1).text += text; };
  parser.onclosetag = () => {
    const node = stack.pop();
    const parent = stack.at(-1);
    if (parent?.name === 'url' && node.name === 'loc') parent.loc = node.text.trim();
    if (parent?.name === 'url' && node.name === 'lastmod') parent.lastmod = true;
    if (node.name === 'url' && node.lastmod && articlePath.test(new URL(node.loc).pathname)) {
      report(`lastmod de artículo en ${node.loc}`);
    }
    if (node.name === 'pubdate' || (parent?.name === 'entry' && /^(published|updated)$/.test(node.name))) {
      report(node.name);
    }
    if (node.name === 'link' && node.text.trim()) linkCheck(node.text.trim(), undefined, report);
    if (/^(title|description|content:encoded|content|summary)$/.test(node.name) && node.text.trim()) {
      htmlCheck(node.text, file, report);
    }
  };
  parser.write(source).close();
}

for (const relative of readdirSync(dist, { recursive: true })) {
  if (!/\.(?:html|xml|rss|atom)$/i.test(relative)) continue;
  checked++;
  const errors = new Set();
  const report = message => errors.add(message);
  const source = readFileSync(path.join(dist, relative), 'utf8');
  try {
    if (/\.html$/i.test(relative)) htmlCheck(source, relative, report);
    else xmlCheck(source, relative, report);
  } catch (error) {
    report(error.message);
  }
  if (errors.size) {
    failed++;
    console.error(`${relative}: ${[...errors].join(' · ')}`);
  }
}
console.log(`Política editorial: ${checked} archivos revisados, ${failed} con fallas.`);
if (!checked || failed) process.exitCode = 1;
