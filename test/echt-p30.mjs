// Paket 30: Klassen und Stundenplan. Teil 1: leere Datenbank bis zur ersten unterrichteten Stunde. Teil 2: Kopie der echten Daten.
// Aufruf nach node tools/build.mjs: node test/echt-p30.mjs .daten/store.json [Bilderordner]
// Schreibt nur in den Speicher der Testseite.
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const { typ } = require('./browser.cjs'), UO = require('../src/core.js');
const [, , datei, out] = process.argv;
if (!datei) { console.log('Aufruf: node test/echt-p30.mjs <store.json> [Bilderordner]'); process.exit(2); }
if (out) mkdirSync(out, { recursive: true });
const echt = JSON.parse(readFileSync(datei)), b = await typ.launch();
async function seite(store, tag, breite, name) {
  const page = await b.newPage({ viewport: { width: breite, height: 900 }, hasTouch: breite < 700 }), fehler = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  await page.addInitScript(([d, h]) => {
    window.__UO_HEUTE = h; const store = d, hoerer = {};
    const kinder = (c) => Object.keys(store).filter((p) => p.startsWith(c + '/') && !p.slice(c.length + 1).includes('/'));
    const snap = (p) => ({ id: p.split('/').pop(), exists: p in store, data: () => store[p], metadata: {} });
    const melde = (c) => (hoerer[c] || []).forEach((cb) => cb({ docs: kinder(c).map(snap), metadata: {} }));
    window.__store = store;
    window.claude = { use: async (n) => n !== 'db' ? null : {
      collection: (c) => ({ onSnapshot: (cb) => { (hoerer[c] = hoerer[c] || []).push(cb); setTimeout(() => melde(c), 5); return () => {}; } }),
      doc: (p) => ({ get: async () => snap(p), set: async (v) => { store[p] = JSON.parse(JSON.stringify(v)); melde(p.split('/').slice(0, -1).join('/')); }, delete: async () => { delete store[p]; melde(p.split('/').slice(0, -1).join('/')); } }) } };
  }, [store, tag]);
  await page.goto('file://' + process.cwd() + '/dist/index.html#heute'); await page.waitForTimeout(700);
  const h = { page, fehler, st: (p) => page.evaluate((x) => window.__store[x], p), warte: (ms) => page.waitForTimeout(ms || 400),
    klick: async (s) => { await page.click(s); await page.waitForTimeout(400); },
    bild: async (n) => {
      const x = await page.evaluate(() => { const d = document.querySelector('dialog[open]'); return [document.documentElement.scrollWidth - window.innerWidth, d ? d.scrollWidth - d.clientWidth : 0]; });
      assert.ok(x[0] <= 1 && x[1] <= 1, name + ' ' + n + ': zu breit ' + x);
      if (out) await page.screenshot({ path: out + '/' + n + '-' + name + '.png', fullPage: !(await page.locator('dialog[open]').count()) });
    } };
  return h;
}
async function leer(name, breite) {
  const { page, fehler, st, klick, warte, bild } = await seite({}, '2026-12-14', breite, name);
  assert.match(await page.textContent('main'), /In drei Schritten zur ersten Stunde/); await bild('leer-1');
  await klick('#start-fach'); await klick('#fach-dialog-ok'); assert.match(await page.textContent('#fach-dialog-meld'), /Namen/);
  await page.fill('#kfa-name', 'Geschichte'); await page.click('.kl-farben label:has-text("Blau")'); await bild('leer-2-fach'); await klick('#fach-dialog-ok');
  assert.deepEqual(await st('faecher/geschichte'), { schemaVersion: 2, name: 'Geschichte', sprache: 'de', farbe: '#1F4E79' });
  await klick('#start-klasse'); await page.fill('#kg-name', 'Klasse 7a'); await page.fill('#kg-jg', '7'); await bild('leer-3-klasse'); await klick('#gruppe-dialog-ok');
  const G = 'faecher/geschichte/lerngruppen/klasse-7a-2026-27';
  assert.equal((await st(G)).jahrgang, 7);
  assert.equal(await page.locator('#plan-dialog').count(), 1, 'der Stundenplan kommt von selbst');
  await klick('#plan-dialog-ok'); assert.match(await page.textContent('#plan-dialog-meld'), /mindestens eine Stunde/);
  await page.click('#kp-Mo1'); await page.click('#kp-Mo2'); await page.click('#kp-Mi3'); await page.click('#kp-Mi3'); await bild('leer-4-plan');
  await klick('#plan-dialog-ok'); assert.match(await page.textContent('#plan-dialog-meld'), /A- oder B-Woche/);
  await page.selectOption('#kp-anker', 'B'); await klick('#plan-dialog-ok');
  assert.equal(await page.locator('#plan-dialog').count(), 0, await page.locator('#plan-dialog-meld').textContent({ timeout: 300 }).catch(() => ''));
  const g = await st(G); assert.deepEqual(g.wochenraster, [{ wochentag: 'Mo', stunde: 1 }, { wochentag: 'Mo', stunde: 2 }, { wochentag: 'Mi', stunde: 3, turnus: 'A' }], 'ohne Änderung keine Minuten im Dokument');
  assert.equal(UO.wochenTyp('2026-12-14', g.turnusAnker), 'B');
  await klick('#start-reihe'); assert.equal(await page.inputValue('#neu-jg'), '7'); await page.fill('#neu-titel', 'Die Reformation'); await klick('#neu-ok'); await warte();
  assert.equal(await page.inputValue('#ed-neu-min'), '90', 'Minuten aus dem neuen Stundenplan');
  await page.fill('#ed-neu-text', 'Luther in Wittenberg'); await page.keyboard.press('Enter'); await warte(700);
  await klick('#ed-unterrichten'); await klick('#ud-ok'); await warte(600);
  if (await page.locator('#un-los').count()) await klick('#un-los');
  await page.locator('#un-weiter').waitFor({ timeout: 3000 });
  assert.equal((await st('faecher/geschichte/laeufe/klasse-7a-2026-27-die-reformation')).status, 'laufend');
  // Paket 36: Öffnen allein schreibt nichts, die erste Handlung legt den Eintrag an
  const LOG = 'faecher/geschichte/laeufe/klasse-7a-2026-27-die-reformation/stunden/2026-12-14'; assert.ok(!await st(LOG), 'nach dem Öffnen steht noch nichts im Logbuch');
  await page.fill('#un-notiz', 'Guter Anfang'); await warte(1200); assert.equal((await st(LOG) || {}).notiz, 'Guter Anfang', 'Logbuch der ersten Stunde'); await bild('leer-5-unterricht');
  await page.click('#hauptnav a[href="#heute"]'); await warte(); assert.equal(await page.locator('.kl-start').count(), 0); assert.match(await page.textContent('main'), /Luther in Wittenberg[\s\S]*Keine Fristen/); await bild('leer-6-heute');
  assert.deepEqual(fehler, []); await page.close();
}
async function daten(name, breite) {
  const { page, fehler, st, klick, warte, bild } = await seite(JSON.parse(JSON.stringify(echt)), '2026-12-14', breite, name);
  const LK = 'faecher/englisch/lerngruppen/lk11-2026-27', GK = 'faecher/religion/lerngruppen/gk11-2026-27';
  const heuteVorher = await page.textContent('.d-spalten');
  await klick('#nav-mehr > summary'); await klick('#hauptnav a[href="#klassen"]');
  assert.match(await page.textContent('.kl-woche'), /A-Woche|B-Woche/); await bild('echt-1-klassen');
  // Halbjahr: neuer Plan ab 01.02.2027. Der Knopf liegt seit Paket 46 unter "Klasse ändern".
  await klick('#kl-mehr-englisch-lk11-2026-27 > summary'); await klick('#kl-plan-englisch-lk11-2026-27'); await page.fill('#kp-ab', '2027-02-01'); await page.dispatchEvent('#kp-ab', 'change');
  assert.equal(await page.locator('#kp-anker').count(), 1);
  for (let i = 0; i < 2; i += 1) { await page.click('#kp-Mo3'); await page.click('#kp-Mo4'); }   // A, B, frei
  await page.click('#kp-Fr1'); assert.match(await page.textContent('#kp-info'), /Schon belegt: Fr 1\. Stunde: Grundkurs 11/); await bild('echt-2-plan'); await klick('#plan-dialog-ok');
  const lk = await st(LK), alt = echt[LK];
  assert.deepEqual(lk.wochenraster, alt.wochenraster); assert.equal(lk.turnusAnker, alt.turnusAnker);
  assert.deepEqual(UO.bloecke(lk, '2026-08-01', '2027-01-31'), UO.bloecke(alt, '2026-08-01', '2027-01-31'));
  assert.deepEqual(UO.bloecke(lk, '2027-02-01', '2027-02-05').map((x) => x.wochentag + x.stunde), ['Mi3', 'Mi4', 'Do3', 'Do4', 'Fr1']);
  assert.equal(await page.evaluate(() => Object.keys(window.__store).filter((p) => p.includes('/lerngruppen/lk11-2026-27/fassungen/')).length), 1);
  await klick('#kl-plan-englisch-lk11-2026-27'); await page.fill('#kp-ab', '2027-02-01'); await klick('#plan-dialog-ok'); assert.match(await page.textContent('#plan-dialog-meld'), /schon einen Plan/); await klick('#plan-dialog-zu');
  await page.fill('#kl-datum', '2027-02-03'); await page.dispatchEvent('#kl-datum', 'change'); await warte(); await bild('echt-3-ab-februar');
  assert.equal(await page.locator('.kl-wt tbody tr').first().locator('.kl-std').count(), 2, 'Freitag, 1. Stunde: beide Klassen');
  await page.click('#hauptnav a[href="#heute"]'); await warte(); assert.equal(await page.textContent('.d-spalten'), heuteVorher, 'Heute bleibt gleich');
  // Religion: 90 Minuten ohne Eintrag, Korrektur schreibt sie nicht ungefragt um
  assert.deepEqual(UO.bloecke(echt[GK], '2026-12-18', '2026-12-18').map((x) => x.minuten), [45, 45]);
  // Plan wieder entfernen
  await page.goto(page.url().split('#')[0] + '#klassen'); await warte(); await klick('#kl-korr-englisch-lk11-2026-27-2027-02-01'); await klick('#kp-weg'); await klick('#kp-weg'); assert.deepEqual(await st(LK), alt);
  // Eine Klasse mit Lauf lässt sich nicht entfernen, eine leere schon
  await klick('#kl-aendern-englisch-lk11-2026-27'); assert.equal(await page.locator('#kg-weg').count(), 0); await klick('#gruppe-dialog-zu');
  await klick('#kl-neu'); await page.fill('#kg-name', 'Versuch'); await page.fill('#kg-jg', '5'); await klick('#gruppe-dialog-ok'); await klick('#plan-dialog-zu');
  await klick('#kl-aendern-englisch-versuch-2026-27'); await klick('#kg-weg'); await klick('#kg-weg'); assert.equal(await st('faecher/englisch/lerngruppen/versuch-2026-27'), undefined);
  // Nächstes Schuljahr
  await klick('#kl-weiter-englisch-lk11-2026-27'); assert.equal(await page.inputValue('#kg-name'), 'Leistungskurs Englisch 12'); await page.check('#kg-plan'); await bild('echt-4-weiter'); await klick('#gruppe-dialog-ok');
  const neu = await st('faecher/englisch/lerngruppen/leistungskurs-englisch-12-2027-28');
  assert.deepEqual([neu.jahrgang, neu.schuljahr, neu.vorgaenger, neu.wochenraster.length], [12, '2027-28', 'lk11-2026-27', 6]); assert.deepEqual(await st(LK), alt);
  assert.match(await page.textContent('.kl'), /Leistungskurs Englisch 12/); await bild('echt-5-neues-jahr');
  assert.deepEqual(fehler, []); await page.close();
  // Ein Jahr später: die alte Klasse bleibt lesbar
  const s = await seite(JSON.parse(JSON.stringify(echt)), '2027-09-01', breite, name);
  assert.match(await s.page.textContent('.kl-start'), /Neues Schuljahr 2027\/28/); await s.bild('spaeter-1-heute'); await s.klick('#start-alte');
  await s.klick('#kl-verlauf-englisch-lk11-2026-27 > summary'); assert.match(await s.page.textContent('#kl-verlauf-englisch-lk11-2026-27'), /Individual and Society[\s\S]*2026: /); await s.bild('spaeter-2-alt');
  assert.deepEqual(s.fehler, []); await s.page.close();
}
for (const [n, w] of [['1280', 1280], ['390', 390]]) { await leer(n, w); await daten(n, w); console.log(n + ' in Ordnung'); }
await b.close(); console.log('Paket 30 bestanden');
