// Baut arbeitsstand/index.html aus PLAN.md und arbeitsstand/vorlage.html.
// PLAN.md ist die einzige Quelle. Das Artifact "Unterrichtsorganizer Pakete" wird nie von Hand geändert.
import { readFileSync, writeFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const plan = readFileSync(new URL('PLAN.md', root), 'utf8').replace(/\r/g, '');
const vorlage = readFileSync(new URL('arbeitsstand/vorlage.html', root), 'utf8');

const START = 'Wir arbeiten am Unterrichtsorganizer. Lies zuerst CLAUDE.md im Repo smt-esz/unterrichtsorganizer (Zweig main) und arbeite genau nach dem Protokoll dort. Du darfst am Ende nach main mergen und pushen.';

function fehler(text) { throw new Error('PLAN.md: ' + text); }

// Abschnitte nach "## Titel"
const abschnitte = {};
let aktuell = null;
for (const zeile of plan.split('\n')) {
  const m = zeile.match(/^## (.+)$/);
  if (m) { aktuell = m[1].trim(); abschnitte[aktuell] = []; continue; }
  if (aktuell) abschnitte[aktuell].push(zeile);
}
const noetig = ['Stand', 'Als Nächstes', 'Paketliste', 'Offene Fragen an Leonart', 'Erledigt', 'Funktionskatalog'];
for (const n of noetig) if (!abschnitte[n]) fehler(`Abschnitt "## ${n}" fehlt`);

const ohneMd = t => t.replace(/`([^`]*)`/g, '$1').replace(/\*\*([^*]*)\*\*/g, '$1');
const liste = zeilen => zeilen.filter(z => /^- /.test(z)).map(z => ohneMd(z.slice(2).trim()));

// Stand: alle Absätze zu einem Text
const STAND = ohneMd(abschnitte['Stand'].map(z => z.trim()).filter(Boolean).join(' '));

// Als Nächstes: Schlüssel: Wert, Listen unter "Punkte:" und "Abnahme:"
const werk = { punkte: [], abnahme: [] };
let liste_ = null;
for (const z of abschnitte['Als Nächstes']) {
  const m = z.match(/^(Paket|Titel|Modell|Umfang|Ziel|Phase):\s*(.*)$/);
  if (m) { werk[m[1].toLowerCase()] = ohneMd(m[2].trim()); liste_ = null; continue; }
  if (/^Punkte:\s*$/.test(z)) { liste_ = werk.punkte; continue; }
  if (/^Abnahme:\s*$/.test(z)) { liste_ = werk.abnahme; continue; }
  if (/^- /.test(z) && liste_) liste_.push(ohneMd(z.slice(2).trim()));
}
for (const k of ['paket', 'titel', 'modell', 'ziel']) if (!werk[k]) fehler(`"${k[0].toUpperCase() + k.slice(1)}:" fehlt unter "Als Nächstes"`);
if (!werk.punkte.length) fehler('"Punkte:" unter "Als Nächstes" ist leer');
const WERK = {
  nr: werk.paket, titel: werk.titel, modell: werk.modell, ziel: werk.ziel,
  punkte: werk.punkte, abnahme: werk.abnahme,
  tags: [werk.phase, werk.umfang].filter(Boolean),
};

// Paketliste: Tabelle Nr | Titel | Inhalt | Modell | Phase | Umfang
const PAKETE = abschnitte['Paketliste']
  .filter(z => /^\|/.test(z) && !/^\|\s*-/.test(z))
  .map(z => z.split('|').slice(1, -1).map(s => s.trim()))
  .filter(z => z[0] !== 'Nr');
for (const p of PAKETE) if (p.length !== 6) fehler(`Zeile der Paketliste hat ${p.length} statt 6 Spalten: ${p.join(' | ')}`);

const DICH = liste(abschnitte['Offene Fragen an Leonart'])
  .filter(z => !/^\[x\]/i.test(z))
  .map(z => z.replace(/^\[ \]\s*/, ''));

const ERL = liste(abschnitte['Erledigt']);

// Funktionskatalog: ### Titel, darunter Text
const KAT = [];
for (const z of abschnitte['Funktionskatalog']) {
  const m = z.match(/^### (.+)$/);
  if (m) { KAT.push([m[1].trim(), '']); continue; }
  if (KAT.length && z.trim()) KAT[KAT.length - 1][1] = (KAT[KAT.length - 1][1] + ' ' + z.trim()).trim();
}

const GEBAUT = new Date().toLocaleDateString('de-DE', { timeZone: 'Europe/Berlin', day: '2-digit', month: '2-digit', year: 'numeric' });
const j = v => JSON.stringify(v).replace(/</g, '\\u003c');
const daten = [
  `const STAND=${j(STAND)};`,
  `const WERK=${j(WERK)};`,
  `const KAT=${j(KAT)};`,
  `const PAKETE=${j(PAKETE)};`,
  `const DICH=${j(DICH)};`,
  `const ERL=${j(ERL)};`,
  `const START=${j(START)};`,
  `const GEBAUT=${j(GEBAUT)};`,
].join('\n');

if (!vorlage.includes('/*DATEN*/')) throw new Error('Platzhalter /*DATEN*/ fehlt in arbeitsstand/vorlage.html');
writeFileSync(new URL('arbeitsstand/index.html', root), vorlage.replace('/*DATEN*/', () => daten));
console.log(`arbeitsstand/index.html geschrieben: Als Nächstes Paket ${WERK.nr}, ${PAKETE.length} Pakete, ${DICH.length} offene Fragen, ${ERL.length} erledigt`);
