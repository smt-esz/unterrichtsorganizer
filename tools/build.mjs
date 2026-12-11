// Baut dist/index.html: setzt src/core.js in src/app.html ein.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const root = new URL('../', import.meta.url);
const core = readFileSync(new URL('src/core.js', root), 'utf8');
const html = readFileSync(new URL('src/app.html', root), 'utf8');
if (!html.includes('/*CORE*/')) throw new Error('Platzhalter /*CORE*/ fehlt');
mkdirSync(new URL('dist/', root), { recursive: true });
writeFileSync(new URL('dist/index.html', root), html.replace('/*CORE*/', () => core.replace(/<\/script/gi, '<\\/script')));
console.log('dist/index.html geschrieben');
