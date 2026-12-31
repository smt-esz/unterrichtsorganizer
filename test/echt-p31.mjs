// Paket 31: Hausaufgabe und Merkzettel, an einer Kopie der echten Daten. Englisch s07 am Mittwoch, s08 am Donnerstag.
// Aufruf nach node tools/build.mjs: node test/echt-p31.mjs .daten/store.json [Bilderordner]
// Schreibt nur in den Speicher der Testseite.
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [, , datei, out] = process.argv;
if (!datei) { console.log('Aufruf: node test/echt-p31.mjs <store.json> [Bilderordner]'); process.exit(2); }
if (out) mkdirSync(out, { recursive: true });
const echt = JSON.parse(readFileSync(datei)), b = await chromium.launch();
async function seite(store, tag, breite, name) {
  const page = await b.newPage({ viewport: { width: breite, height: 900 }, hasTouch: breite < 700 }), fehler = []; page.setDefaultTimeout(6000);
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
const LAUF = 'faecher/englisch/laeufe/lk11-2026-27-individual-and-society', LOG = (d) => LAUF + '/stunden/' + d, REIHE = 'faecher/englisch/reihen/individual-and-society';
const HA = 'Read the first page of "The Rugged Individual" and mark two claims.', MERK = 'Kopien für Gruppe 3 mitbringen, GEHEIM';
const KARTE = '#mit-englisch-lk11-2026-27';
const kopie = (x) => JSON.parse(JSON.stringify(x));
// Alles, was an die Tafel geht: Kanal und Datenbank.
const TAFEL = () => { window.__gesendet = []; const P = window.BroadcastChannel && BroadcastChannel.prototype; if (P) { const alt = P.postMessage; P.postMessage = function (m) { window.__gesendet.push(JSON.stringify(m)); return alt.call(this, m); }; } };
async function lauf(name, breite) {
  const start = kopie(echt);
  Object.keys(start).filter((p) => p.startsWith(LAUF + '/stunden/')).forEach((p) => delete start[p]);
  const ph = start[REIHE + '/stunden/s07'].phasen.filter((p) => p && p.id);
  start[LAUF].position = { stundeId: 's07', phaseId: ph[ph.length - 1].id };
  start[REIHE + '/stunden/s07'].hausaufgabe = { text: HA };
  start[REIHE].stunden = start[REIHE].stunden.filter((x) => x !== 's07' && x !== 's08').concat(['s07', 's08']);   // seit Paket 29 liegt s07 in den echten Daten hinter s08
  // Mittwoch: s07
  let s = await seite(start, '2026-12-16', breite, name);
  await s.page.evaluate(TAFEL);
  assert.equal(await s.page.locator('.mit').count(), 0, 'noch nichts festgehalten');
  await s.klick('#unt-englisch-lk11-2026-27'); await s.page.locator('#un-weiter').waitFor();
  assert.match(await s.page.textContent('#un-ha-plan'), /Rugged Individual/); assert.equal(await s.page.inputValue('#un-ha'), '', 'Vorschlag, noch nicht aufgegeben');
  assert.match(await s.page.textContent('#un-ha-bis option:checked'), /17/); await s.bild('1-vorschlag');
  await s.page.fill('#un-merk', MERK); await s.klick('#un-ha-nehmen'); assert.equal(await s.page.inputValue('#un-ha'), HA); await s.warte(900);
  assert.deepEqual((await s.st(LOG('2026-12-16'))).hausaufgabe, { text: HA }); assert.deepEqual((await s.st(LOG('2026-12-16'))).merkzettel, { text: MERK });
  assert.equal((await s.st('live/tafel')).hausaufgabe, undefined, 'ungezeigt steht die Hausaufgabe nicht in den Daten der Tafel');
  await s.klick('#un-ha-tafel'); assert.match(await s.page.textContent('.un-links .tf'), /Homework[\s\S]*Rugged Individual/); await s.bild('2-tafel');
  assert.deepEqual((await s.st('live/tafel')).hausaufgabe, { text: HA, faellig: '2026-12-17' });
  await s.page.fill('#un-ha', HA + ' Bring it.'); await s.warte(900); assert.match((await s.st('live/tafel')).hausaufgabe.text, /Bring it/, 'Änderung geht mit'); await s.page.fill('#un-ha', HA); await s.warte(900);
  await s.klick('#un-abschluss'); assert.equal(await s.page.inputValue('#ab-ha'), HA); assert.equal(await s.page.inputValue('#ab-merk'), MERK); await s.bild('3-abschluss');
  if (await s.page.locator('#ab-naechste').count()) await s.page.check('#ab-naechste');
  await s.klick('#ab-ok'); await s.warte(600);
  const alles = (await s.page.evaluate(() => window.__gesendet.concat(Object.keys(window.__store).filter((p) => p.startsWith('live/')).map((p) => JSON.stringify(window.__store[p]))))).join('\n');
  assert.ok(alles.includes('Rugged Individual')); assert.ok(!/GEHEIM|merk(zettel)?"/.test(alles), 'Merkzettel nie in den Daten der Tafel');
  const karte = await s.page.evaluate(() => { location.hash = 'heute'; return new Promise((r) => setTimeout(() => r(document.querySelector('main').textContent), 400)); }); assert.ok(!karte.includes('GEHEIM'), 'am selben Tag noch nicht');
  const nach = await s.page.evaluate(() => window.__store); assert.deepEqual(s.fehler, []); await s.page.close();
  // Donnerstag: s08
  s = await seite(kopie(nach), '2026-12-17', breite, name);
  assert.match(await s.page.textContent(KARTE), /Homework|Hausaufgabe/); assert.match(await s.page.textContent(KARTE), /Rugged Individual[\s\S]*GEHEIM/); await s.bild('4-heute');
  await s.klick('#std-englisch-lk11-2026-27-2026-12-17'); assert.match(await s.page.textContent('#sd-mit'), /Rugged Individual/); await s.bild('5-dialog'); await s.klick('#sd-zu');
  await s.klick('#unt-englisch-lk11-2026-27'); await s.page.locator('#un-weiter').waitFor();
  assert.equal(await s.page.inputValue('#un-stunde'), 's08'); assert.match(await s.page.textContent('.un-rechts > :first-child'), /Homework[\s\S]*Rugged Individual[\s\S]*GEHEIM/, 'steht oben'); await s.bild('6-faellig');
  await s.page.check('#un-mit-hausaufgabe-2026-12-16'); await s.warte(500);
  assert.equal((await s.st(LOG('2026-12-16'))).hausaufgabe.besprochen, '2026-12-17'); assert.equal(await s.page.locator('.mit-zeile.fertig').count(), 1, 'bleibt heute sichtbar');
  await s.page.uncheck('#un-mit-hausaufgabe-2026-12-16'); await s.warte(500); assert.equal((await s.st(LOG('2026-12-16'))).hausaufgabe.besprochen, undefined);
  await s.page.check('#un-mit-hausaufgabe-2026-12-16'); await s.warte(500);
  const spaet = await s.page.evaluate(() => window.__store); assert.deepEqual(s.fehler, []); await s.page.close();
  // Danach: nur der offene Merkzettel steht noch da
  s = await seite(kopie(spaet), '2027-01-06', breite, name); const t = await s.page.textContent(KARTE); assert.ok(!/Rugged/.test(t) && /GEHEIM/.test(t)); await s.page.close();
  // Donnerstag fällt aus: beides rückt auf den nächsten Unterrichtstag
  const aus = kopie(nach); aus[LOG('2026-12-17')] = { schemaVersion: 2, datum: '2026-12-17', ausgefallen: true };
  s = await seite(aus, '2027-01-06', breite, name); assert.match(await s.page.textContent(KARTE), /Rugged Individual/); assert.equal(await s.page.locator(KARTE + ' input').count(), 2); await s.page.close();
  // Reihe zu Ende: die Hausaufgabe steht auch ohne laufende Reihe auf der Karte
  const ende = kopie(nach); ende[LAUF].status = 'abgeschlossen'; delete ende[LAUF].position;
  s = await seite(ende, '2026-12-17', breite, name); assert.match(await s.page.textContent(KARTE), /Rugged Individual/); await s.page.close();
  // Nachtragen im Logbuch und Planen im Editor
  s = await seite(kopie(nach), '2026-12-17', breite, name);
  await s.klick('#mehr-englisch-lk11-2026-27 > summary');   // seit Paket 46 liegt der Rückblick in der Klappe
  await s.klick('#std-englisch-lk11-2026-27-2026-12-16'); assert.equal(await s.page.inputValue('#lb-ha'), HA);
  await s.page.fill('#lb-merk', ''); await s.page.selectOption('#lb-ha-bis', { index: 1 }); await s.bild('7-nachtragen'); await s.klick('#lb-speichern'); await s.warte();
  const l = await s.st(LOG('2026-12-16')); assert.equal(l.merkzettel, undefined); assert.ok(l.hausaufgabe.bis > '2026-12-17'); assert.equal(l.abgeschlossen, true); assert.equal(await s.page.locator(KARTE).count(), 0, 'erst später fällig');
  await s.klick('#std-englisch-lk11-2026-27-2026-12-17'); await s.klick('#sd-bearbeiten'); await s.warte(500);
  await s.page.evaluate(() => { for (let n = document.querySelector('#ed-planung'); n; n = n.parentElement) if (n.tagName === 'DETAILS') n.open = true; });
  await s.page.fill('#ed-hausaufgabe', 'Finish the paragraph.'); await s.page.locator('#ed-hausaufgabe').blur(); await s.warte(300); await s.page.locator('#ed-hausaufgabe').scrollIntoViewIfNeeded(); await s.bild('8-editor'); await s.warte(3500);
  assert.deepEqual((await s.st(REIHE + '/stunden/s08')).hausaufgabe, { text: 'Finish the paragraph.' });
  assert.deepEqual(s.fehler, []); await s.page.close();
}
for (const [n, w] of [['1280', 1280], ['390', 390]]) { await lauf(n, w); console.log(n + ' in Ordnung'); }
await b.close(); console.log('Paket 31 bestanden');
