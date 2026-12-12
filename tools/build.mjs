// Baut dist/index.html: setzt src/core.js in src/app.html ein.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const core = readFileSync(new URL('src/core.js', root), 'utf8');
const html = readFileSync(new URL('src/app.html', root), 'utf8');
if (!html.includes('/*CORE*/')) throw new Error('Platzhalter /*CORE*/ fehlt');
mkdirSync(new URL('dist/', root), { recursive: true });
const basis = /```\n([\s\S]*?)\n```/.exec(readFileSync(new URL('prompts/00-projektanweisung.md', root), 'utf8'));
if (!basis) throw new Error('Basisprompt in prompts/00-projektanweisung.md nicht gefunden');
// SOUL-Symbole als SVG-Sprite (wie tools/build-tafelmuster.mjs; 24er-Dateien bekommen einen Rand).
const ordner = new URL('icons/', root);
const sprite = '<svg width="0" height="0" style="position:absolute" aria-hidden="true">' + readdirSync(ordner).filter((f) => f.endsWith('.svg')).sort().map((f) => {
  const svg = readFileSync(new URL(f, ordner), 'utf8');
  const vb = svg.match(/viewBox="([^"]+)"/)[1];
  const innen = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/\s+id="[^"]*"/g, '');
  return '<symbol id="sym-' + f.replace(/^ic_|\.svg$/g, '') + '" viewBox="' + (vb === '0 0 24 24' ? '-2.6 -2.6 29.2 29.2' : vb) + '">' + innen + '</symbol>';
}).join('') + '</svg>';
if (!html.includes('<!--SYMBOLE-->')) throw new Error('Platzhalter <!--SYMBOLE--> fehlt');
const sicher = (t) => t.replace(/<\/script/gi, '<\\/script');
if (!html.includes("/*BASIS*/''")) throw new Error('Platzhalter /*BASIS*/ fehlt');
writeFileSync(new URL('dist/index.html', root), html.replace('<!--SYMBOLE-->', () => sprite).replace('/*CORE*/', () => sicher(core)).replace("/*BASIS*/''", () => sicher(JSON.stringify(basis[1]))));
console.log('dist/index.html geschrieben');
