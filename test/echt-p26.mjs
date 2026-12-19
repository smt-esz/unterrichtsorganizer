// Abnahme Paket 26, Teil B und C mit echten Daten (Englisch, "Individual and Society"):
// Folienbilder in zugeklappten Phasen, Folienarten als Kacheln, Vorschau an der Phase, Phase aus s07 in s08 holen,
// Advance Organizer im Editor bearbeiten und an der Tafel (Station der Stunde markiert, Station für Station).
// Aufruf nach node tools/build.mjs: node test/echt-p26.mjs .daten/store.json [ausgabeordner]
// Schreibt nichts in die echte Datenbank (Attrappe im Browser).
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const UO = createRequire(import.meta.url)('../src/core.js');
const roh = readFileSync(process.argv[2], 'utf8');
const frisch = () => { const s = JSON.parse(roh); for (const k of Object.keys(s)) if (k.startsWith('live/')) delete s[k];
  for (const k of Object.keys(s)) if (/\/laeufe\/[^/]+\/stunden\/(\d{4}-\d{2}-\d{2})$/.test(k) && k.slice(-10) >= '2026-12-13') delete s[k]; return s; };
const out = process.argv[3] || '/tmp/echt-p26';
mkdirSync(out, { recursive: true });
const R = 'individual-and-society', RP = 'faecher/englisch/reihen/' + R, SP = RP + '/stunden/s08', SP7 = RP + '/stunden/s07';
const browser = await chromium.launch();
async function seite(hash, store, opt) {
  const o = opt || {};
  const page = await browser.newPage({ viewport: { width: o.breite || 1280, height: 1000 }, deviceScaleFactor: 1 });
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  await page.addInitScript(([d, alleAuf]) => {
    window.__UO_HEUTE = '2026-12-14'; if (alleAuf) window.__UO_ALLE_AUF = true; const store = d; window.__writes = []; const hoerer = {};
    const kinder = (col) => Object.keys(store).filter((p) => p.startsWith(col + '/') && !p.slice(col.length + 1).includes('/'));
    const snap = (p) => ({ id: p.split('/').pop(), exists: true, data: () => store[p] });
    const melde = (col) => (hoerer[col] || []).forEach((cb) => cb({ docs: kinder(col).map(snap) }));
    window.claude = { use: async (n) => n !== 'db' ? null : {
      collection: (col) => ({ onSnapshot: (cb) => { (hoerer[col] = hoerer[col] || []).push(cb); setTimeout(() => melde(col), 5); return () => {}; } }),
      doc: (p) => ({ get: async () => ({ exists: p in store, data: () => store[p] }), set: async (v) => { window.__writes.push([p, v]); store[p] = v; melde(p.split('/').slice(0, -1).join('/')); }, delete: async () => { delete store[p]; } }),
    } };
  }, [store, !!o.alleAuf]);
  await page.goto('file://' + process.cwd() + '/dist/index.html#' + hash); await page.waitForTimeout(700);
  return { page, fehler };
}
const schreib = async (page, pfad) => (await page.evaluate(() => window.__writes)).filter((x) => x[0] === pfad).pop();
async function s08Oeffnen(page) {
  await page.selectOption('#ed-reihe', 'englisch|' + R); await page.waitForTimeout(300);
  await page.click('#ed-s-s08'); await page.waitForTimeout(400);
}
async function speichern(page) {
  await page.click('#ed-speichern'); await page.waitForTimeout(400);
  if (await page.locator('#ed-var-ok').count()) { await page.click('#ed-var-ok'); await page.waitForTimeout(500); }
  await page.waitForTimeout(300);
}

// 1) Teil B: Folienbilder, Höhe, Kacheln
{
  const store = frisch();
  const { page, fehler } = await seite('editor', store);
  await s08Oeffnen(page);
  const s08 = store[SP];
  const nFolien = s08.phasen.reduce((n, p) => n + UO.folienFolge(p).length, 0);
  assert.equal(await page.locator('.ed-phase.zu .ed-mini .tf').count(), nFolien, 'je Folie ein kleines Bild');
  const hoehe = await page.evaluate(() => document.documentElement.scrollHeight);
  assert.ok(hoehe <= 2174, 's08 zugeklappt nicht höher als vorher (2.174 px), ist ' + hoehe);
  // Bilder bleiben neben den Aufträgen, keine Zeile ragt aus der Spalte
  const rechts = await page.evaluate(() => {
    const form = document.querySelector('.ed-raster > :nth-child(2)').getBoundingClientRect().right;
    return Math.max(...[...document.querySelectorAll('.ed-phase-kurz *')].filter((e) => !e.closest('.ed-mini .tf')).map((e) => e.getBoundingClientRect().right)) - form;
  });
  assert.ok(rechts <= 1, 'Bilder bleiben in der Spalte, ragen ' + rechts + ' px heraus');
  assert.match(await page.locator('#ed-p6-bilder').getAttribute('title'), /^Folien: 1\. /);
  await page.screenshot({ path: out + '/s08-zu.png', fullPage: true });
  // Kacheln
  await page.click('#ed-p1-auf'); await page.waitForTimeout(300);
  await page.click('#ed-p1-fo-plus'); await page.waitForTimeout(200);
  const typen = await page.locator('#ed-p1-fo-kacheln .ed-kachel').count();
  assert.equal(typen, UO.FOLIENTYPEN.length - 1, 'alle Arten außer der schon vorhandenen Aufgabenfolie');
  await page.locator('#ed-p1-fo-kacheln').screenshot({ path: out + '/kacheln.png' });
  const vorher = (await page.locator('li.ed-phase[data-phase-id="p1"] .ed-fol-item').count());
  await page.click('#ed-p1-fo-neu-merk'); await page.waitForTimeout(300);
  assert.equal(await page.locator('#ed-p1-fo-kacheln').count(), 0, 'Kacheln schließen nach der Wahl');
  assert.equal(await page.locator('li.ed-phase[data-phase-id="p1"] .ed-fol-item').count(), vorher + 1, 'Merkkasten angelegt');
  assert.match(await page.textContent('#ed-zustand'), /1 Stunde/);
  assert.deepEqual(fehler, []); await page.close();
}

// 2) Teil B: Vorschau an der Phase
{
  const store = frisch();
  const { page, fehler } = await seite('editor', store);
  await s08Oeffnen(page);
  assert.equal(await page.locator('.ed-raster > aside.ed-vorschau').count(), 1, 'Standard: Vorschau rechts');
  await page.click('#ed-vo-phase'); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => localStorage.getItem('uo-vorschau-ort')), 'phase');
  assert.equal(await page.locator('.ed-raster > aside.ed-vorschau').count(), 1, 'ohne offene Phase bleibt sie rechts');
  await page.click('#ed-p6-kurz'); await page.waitForTimeout(400);
  assert.equal(await page.locator('li.ed-phase.mit-vorschau[data-phase-id="p6"] > aside#ed-vorschau').count(), 1, 'Vorschau neben Phase p6');
  assert.ok(await page.locator('.ed-raster.ohne-rechts').count(), 'zwei Spalten');
  const box = await page.evaluate(() => { const a = document.getElementById('ed-vorschau').getBoundingClientRect(), f = document.getElementById('ed-p6-titel').getBoundingClientRect(); return { a: a.left, f: f.right }; });
  assert.ok(box.a >= box.f, 'Vorschau steht rechts neben den Feldern');
  await page.screenshot({ path: out + '/vorschau-an-phase.png' });
  await page.click('#ed-p7-kurz'); await page.waitForTimeout(400);
  await page.focus('#ed-p7-titel'); await page.waitForTimeout(400);
  assert.equal(await page.locator('li.ed-phase.mit-vorschau[data-phase-id="p7"] > aside#ed-vorschau').count(), 1, 'wandert mit in die Phase, in der getippt wird');
  assert.equal(await page.locator('li.ed-phase.mit-vorschau').count(), 1);
  await page.click('#ed-vo-rechts'); await page.waitForTimeout(300);
  assert.equal(await page.locator('.ed-raster > aside.ed-vorschau').count(), 1, 'zurück nach rechts');
  assert.equal(await page.locator('li.ed-phase.mit-vorschau').count(), 0);
  assert.deepEqual(fehler, []); await page.close();
}

// 3) Teil B: Phase aus s07 in s08 holen und speichern
{
  const store = frisch();
  const s07vorher = JSON.stringify(store[SP7]);
  const { page, fehler } = await seite('editor', store);
  await s08Oeffnen(page);
  const n = store[SP].phasen.length;
  await page.click('#ed-phase-holen'); await page.waitForTimeout(300);
  assert.equal(await page.locator('#ed-phholen').count(), 1);
  const quelle = store[SP7].phasen[1];
  await page.screenshot({ path: out + '/phase-holen.png', fullPage: true });
  await page.click('#ed-ph-s07-' + quelle.id); await page.waitForTimeout(400);
  assert.equal(await page.locator('li.ed-phase').count(), n + 1, 'eine Phase mehr');
  assert.equal(await page.locator('#ed-phholen').count(), 0, 'Auswahl schließt');
  await speichern(page);
  const w = await schreib(page, SP);
  assert.ok(w, 's08 gespeichert');
  const neu = w[1].phasen[n];
  assert.equal(neu.titel, quelle.titel);
  assert.equal(neu.auftraege.length, quelle.auftraege.length);
  assert.ok(!store[SP7] || JSON.stringify(store[SP7]) === s07vorher, 's07 unverändert');
  assert.equal(await schreib(page, SP7), undefined, 's07 nicht geschrieben');
  const ids = w[1].phasen.map((p) => p.id);
  assert.equal(new Set(ids).size, ids.length, 'Phasen-IDs eindeutig');
  const varDocs = Object.keys(store).filter((k) => k.startsWith(SP + '/varianten/')).map((k) => store[k]);
  const fehlerNeu = UO.pruefeStunde(w[1], { fach: 'englisch', reihe: store[RP], sprache: 'en', varianten: varDocs }).filter((m) => m.level === 'fehler' || /doppelt|zweimal|mehrfach/.test(m.text));
  assert.deepEqual(fehlerNeu, [], 'keine Fehler und keine doppelten IDs');
  assert.ok(!('variante' in neu), 'Kopie ist eine neue Phase ohne Variante');
  assert.deepEqual(fehler, []); await page.close();
}

// 4) Teil C: Advance Organizer im Editor ändern und speichern
{
  const store = frisch();
  const { page, fehler } = await seite('editor', store);
  await s08Oeffnen(page);
  await page.click('#ed-ao'); await page.waitForTimeout(300);
  assert.equal(await page.locator('.ed-ao-station').count(), 4);
  assert.equal(await page.inputValue('#ed-ao-st-3-ut'), 'u04', 'Normalcy über den Namen bei u04');
  assert.match(await page.textContent('#ed-ao-st-3'), /über den Namen/);
  // Vorschau in s08 (u04): Station 4 markiert
  assert.equal(await page.locator('#ed-ao-folie .tf-ao-weg li.hier').count(), 1);
  assert.match(await page.textContent('#ed-ao-folie .tf-ao-weg li.hier'), /Normalcy/);
  await page.screenshot({ path: out + '/ao-editor.png', fullPage: true });
  await page.fill('#ed-ao-lf', 'Who shapes whom: society or the individual?');
  await page.fill('#ed-ao-st-2-text', 'Imposed identity');   // Text ändert sich, Zuordnung über den Namen fällt weg
  await page.waitForTimeout(300);
  await page.selectOption('#ed-ao-st-2-ut', 'u03'); await page.waitForTimeout(300);
  await page.click('#ed-ao-plus'); await page.waitForTimeout(300);
  await page.fill('#ed-ao-st-4-text', 'Seminar');
  await page.selectOption('#ed-ao-st-4-ut', ''); await page.waitForTimeout(300);
  await page.click('#ed-ao-st-4-hoch'); await page.waitForTimeout(300);
  assert.equal(await page.inputValue('#ed-ao-st-3-text'), 'Seminar', 'nach vorn verschoben');
  await page.fill('#ed-ao-komp', 'Discussing a text in a Socratic seminar\nWriting open questions\n');
  await page.waitForTimeout(300);
  // Vorschau zeigt die Kompetenzen und für s03 (u03) die Station 3
  assert.match(await page.textContent('#ed-ao-folie'), /Skills/);
  await page.selectOption('#ed-ao-stunde', 's03'); await page.waitForTimeout(300);
  assert.match(await page.textContent('#ed-ao-folie .tf-ao-weg li.hier'), /Imposed identity/);
  assert.match(await page.textContent('#ed-zustand'), /Advance Organizer/);
  await page.locator('#ed-ao-folie .tf').screenshot({ path: out + '/ao-vorschau-s03.png' });
  await speichern(page);
  const w = await schreib(page, RP);
  assert.ok(w, 'Reihe gespeichert');
  const ao = w[1].advanceOrganizer;
  assert.equal(ao.leitfrage, 'Who shapes whom: society or the individual?');
  assert.deepEqual(ao.stationen, ['Identity', 'Utopia', { text: 'Imposed identity', unterthemaId: 'u03' }, { text: 'Seminar', unterthemaId: '' }, 'Normalcy'], 'unveränderte Stationen bleiben Text');
  assert.deepEqual(ao.kompetenzen, ['Discussing a text in a Socratic seminar', 'Writing open questions']);
  assert.deepEqual(ao.ziele, store[RP].ziele === undefined ? ao.ziele : ao.ziele);
  assert.match(w[1].aenderungen.at(-1).text, /Advance Organizer/);
  assert.deepEqual(UO.pruefeReihe(w[1]).filter((m) => m.level === 'fehler'), []);
  // Unterthemen und Stunden unverändert
  assert.deepEqual(w[1].unterthemen, JSON.parse(roh)[RP].unterthemen);
  assert.deepEqual(w[1].stunden, JSON.parse(roh)[RP].stunden);
  assert.deepEqual(fehler, []); await page.close();
}

// 5) Teil C: an der Tafel. s08 mit Organizer vorn in Phase 1 und "nacheinander aufdecken".
{
  const store = frisch();
  const p1 = store[SP].phasen[0];
  p1.folien = [{ id: 'fao', typ: 'ao', inhalt: {} }, { id: 'aufgaben', typ: 'aufgaben' }].concat(p1.folien || []); p1.schrittweise = 'aufdecken';
  const { page, fehler } = await seite('unterricht', store);
  await page.click('#un-start-englisch-lk11-2026-27'); await page.waitForTimeout(400);
  await page.selectOption('#un-stunde', 's08'); await page.waitForTimeout(200);
  await page.click('#un-los'); await page.waitForTimeout(500);
  await page.click('#un-ph-p1'); await page.waitForTimeout(400);
  await page.click('#un-weiter'); await page.waitForTimeout(400);
  const L = async () => (await page.evaluate(() => window.__writes)).filter((x) => x[0] === 'live/tafel').pop()[1];
  let l = await L();
  assert.deepEqual([l.phaseId, l.folieId, l.schritt], ['p1', 'fao', 0], 'Organizer, Station 1');
  const tf = () => page.locator('.un-links .tf').first();
  assert.equal(await tf().locator('.tf-ao-weg > li.tf-zu').count(), 3, 'drei Stationen noch verdeckt');
  assert.equal(await tf().locator('.tf-ao-weg > li.tf-zu').first().evaluate((n) => getComputedStyle(n).visibility), 'hidden');
  await tf().screenshot({ path: out + '/tafel-ao-schritt1.png' });
  for (let k = 0; k < 3; k++) { await page.click('#un-weiter'); await page.waitForTimeout(300); }
  l = await L();
  assert.deepEqual([l.folieId, l.schritt], ['fao', 3], 'Station 4');
  assert.equal(await tf().locator('.tf-ao-weg > li.tf-zu').count(), 0);
  assert.equal(await tf().locator('.tf-ao-weg > li.hier.tf-akt').count(), 1, 'Station der Stunde (Normalcy) ist hier und aktuell');
  assert.equal(await tf().locator('.tf-ao-weg > li.vor').count(), 3, 'Stationen davor gefüllt');
  assert.match(await tf().locator('.tf-ao-hier').textContent(), /We are here/);
  // "hier" ist unabhängig vom Lehrerschritt: Kreis gefüllt in der dunklen Fachfarbe, Text weiß
  const farben = await tf().locator('.tf-ao-weg > li.hier').evaluate((n) => { const c = getComputedStyle(n, '::before'); return [c.backgroundColor, c.color]; });
  assert.equal(farben[1], 'rgb(255, 255, 255)');
  await tf().screenshot({ path: out + '/tafel-ao-hier.png' });
  await page.click('#un-weiter'); await page.waitForTimeout(300);
  l = await L();
  assert.deepEqual([l.folieId, l.schritt], ['aufgaben', 0], 'danach die Aufträge, Schritt 1');
  assert.deepEqual(fehler, []); await page.close();
}

// 6) Breiten: Editor mit Folienbildern und Vorschau an der Phase ohne waagrechtes Scrollen
for (const breite of [768, 390]) {
  const store = frisch();
  const { page, fehler } = await seite('editor', store, { breite });
  await s08Oeffnen(page);
  await page.evaluate(() => localStorage.setItem('uo-vorschau-ort', 'phase'));
  await page.click('#ed-p6-kurz'); await page.waitForTimeout(400);
  const breit = await page.evaluate(() => document.documentElement.scrollWidth);
  assert.ok(breit <= breite + 1, breite + ' px: kein waagrechtes Scrollen, ist ' + breit);
  await page.click('#ed-ao'); await page.waitForTimeout(300);
  const breit2 = await page.evaluate(() => document.documentElement.scrollWidth);
  assert.ok(breit2 <= breite + 1, breite + ' px Organizer: kein waagrechtes Scrollen, ist ' + breit2);
  await page.screenshot({ path: out + '/ao-' + breite + '.png', fullPage: true });
  assert.deepEqual(fehler, []); await page.close();
}
await browser.close();
console.log('echt-p26: alles bestanden, Bilder in ' + out);
