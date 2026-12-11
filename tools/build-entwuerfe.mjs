// Baut entwuerfe/index.html: setzt die SOUL-Symbole als SVG-Sprite in entwuerfe/vorlage.html ein.
// Alle Symbole bekommen dieselbe Fläche: die 24er-Dateien den Rand von der Testseite,
// die 96er-Dateien bleiben bei ihrer viewBox (dort ist der Rand schon drin).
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
const html = readFileSync(new URL('entwuerfe/vorlage.html', root), 'utf8');
if (!html.includes('<!--SYMBOLE-->')) throw new Error('Platzhalter <!--SYMBOLE--> fehlt');
writeFileSync(new URL('entwuerfe/index.html', root), html.replace('<!--SYMBOLE-->', () => sprite));
console.log(`entwuerfe/index.html geschrieben, ${symbole.length} Symbole`);
