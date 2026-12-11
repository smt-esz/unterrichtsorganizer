// Baut entwuerfe/tafel.html: setzt die SOUL-Symbole als SVG-Sprite in entwuerfe/tafel-vorlage.html ein.
// Symbole wie in tools/build-entwuerfe.mjs (24er-Dateien bekommen den Rand von der Testseite).
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const ordner = new URL('icons/', root);
const symbole = readdirSync(ordner).filter(f => f.endsWith('.svg')).sort().map(f => {
  const svg = readFileSync(new URL(f, ordner), 'utf8');
  const vb = svg.match(/viewBox="([^"]+)"/)[1];
  const innen = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/\s+id="[^"]*"/g, '');
  const viewBox = vb === '0 0 24 24' ? '-2.6 -2.6 29.2 29.2' : vb;
  return `<symbol id="${f.replace(/^ic_|\.svg$/g, '')}" viewBox="${viewBox}">${innen}</symbol>`;
});
const sprite = `<svg width="0" height="0" style="position:absolute" aria-hidden="true">${symbole.join('')}</svg>`;
const html = readFileSync(new URL('entwuerfe/tafel-vorlage.html', root), 'utf8');
if (!html.includes('<!--SYMBOLE-->')) throw new Error('Platzhalter <!--SYMBOLE--> fehlt');
writeFileSync(new URL('entwuerfe/tafel.html', root), html.replace('<!--SYMBOLE-->', () => sprite));
console.log(`entwuerfe/tafel.html geschrieben, ${symbole.length} Symbole`);
