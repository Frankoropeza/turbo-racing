import { readFileSync } from 'node:fs';

const espacio = [[10,28],[20,32],[56,88]];
const texto = [[14,15],[16,17],[18,20],[20,24],[24,32],[30,40],[36,52]];
const rem = n => Number((n / 16).toFixed(4)) + 'rem';
function token(prefix, [min, max]) {
  const slope = (max - min) / (1440 - 768);
  const value = `clamp(${rem(min)}, ${rem(min - slope * 768)} + ${Number((slope * 100).toFixed(4))}vi, ${rem(max)})`;
  return `--${prefix}-fluid-${min}-${max}: ${value};`;
}
const tokens = [...espacio.map(range => token('space',range)), ...texto.map(range => token('text',range))];
if (process.argv.includes('--emit')) {
  console.log(tokens.map(t => '  ' + t).join('\n'));
} else {
  const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');
  const missing = tokens.filter(t => !css.includes(t));
  if (missing.length) {
    console.error('Escala fluida desincronizada:', missing.join('\n'));
    process.exitCode = 1;
  } else {
    console.log(`Escala fluida verificada: ${tokens.length} rangos.`);
  }
}
