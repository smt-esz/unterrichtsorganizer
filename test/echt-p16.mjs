// Paket 16: Kalender für die Verlaufsplanung, an einer Kopie der echten Daten.
// Aufruf nach node tools/build.mjs: node test/echt-p16.mjs .daten/store.json [Bilderordner]
// Schreibt nur in den Speicher der Testseite.
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [, , datei, out] = process.argv;
if (!datei) { console.log('Aufruf: node test/echt-p16.mjs <store.json> [Bilderordner]'); process.exit(2); }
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
  await page.goto('file://' + process.cwd() + '/dist/index.html#kalender'); await page.waitForTimeout(700);
  const h = { page, fehler, st: (p) => page.evaluate((x) => window.__store[x], p), warte: (ms) => page.waitForTimeout(ms || 400),
    klick: async (s) => { await page.click(s); await page.waitForTimeout(400); },
    bild: async (n) => {
      const x = await page.evaluate(() => { const d = document.querySelector('dialog[open]'); return [document.documentElement.scrollWidth - window.innerWidth, d ? d.scrollWidth - d.clientWidth : 0]; });
      assert.ok(x[0] <= 1 && x[1] <= 1, name + ' ' + n + ': zu breit ' + x);
      if (out) await page.screenshot({ path: out + '/' + n + '-' + name + '.png', fullPage: !(await page.locator('dialog[open]').count()) });
    } };
  return h;
}
const kopie = (x) => JSON.parse(JSON.stringify(x));
const EIGEN = 'kalendereigen/2026-27', IAS = 'faecher/englisch/laeufe/lk11-2026-27-individual-and-society', WUW = 'faecher/religion/laeufe/gk11-2026-27-wirklichkeit-und-wahrheit';
async function lauf(name, breite) {
  const start = kopie(echt), hist = Object.keys(start).filter((p) => p.startsWith(IAS + '/stunden/')); hist.forEach((p) => delete start[p]); start[IAS].position = { stundeId: 's08' }; start[IAS].ende = '2026-12-18';
  const s = await seite(start, '2026-12-16', breite, name), { page, klick, st, warte } = s;
  const text = (sel) => page.textContent(sel);
  assert.match(await text('.kl-leisten'), /Individual and Society/); assert.match(await text('.kl-leisten'), /Wirklichkeit und Wahrheit/); assert.ok(await page.locator('.kl-ferien').count() >= 5);
  // Weihnachten unterbricht "Wirklichkeit und Wahrheit": zwei Balken
  assert.ok(await page.locator('.kl-balken[title^="Wirklichkeit und Wahrheit"]').count() >= 2, 'durch die Ferien geteilt');
  await page.selectOption('#lgwahl', 'religion|gk11-2026-27'); await warte(); assert.match(await text('.kv'), /Weihnachferien/); await bildMit(s, '1-religion');
  await page.selectOption('#lgwahl', 'englisch|lk11-2026-27'); await warte();
  const vorher = await text('.kv'); assert.match(await text('#kv-2026-12-16'), /Socratic Seminar/); const stunde17 = await text('#kv-2026-12-17');
  // Ausfall am Donnerstag: Vorschau, dann rückt alles
  await klick('#kv-2026-12-17'); await klick('#tg-aus'); assert.match(await text('#ke-vorschau'), /Leistungskurs 11: 1 Unterrichtstag fällt weg, 1 Stunde rückt/); assert.equal(await page.inputValue('#ke-von'), '2026-12-17');
  await klick('#eigen-dialog-ok'); assert.match(await text('#eigen-dialog-meld'), /kurz sagen/); await page.fill('#ke-titel', 'Exkursion Leipzig'); await page.fill('#ke-hinweis', 'Aufgaben bereitstellen'); await s.bild('2-ausfall'); await klick('#eigen-dialog-ok'); await warte();
  const e = (await st(EIGEN)).ereignisse[0]; assert.deepEqual([e.von, e.bis, e.art, e.gruppen, e.hinweis], ['2026-12-17', '2026-12-17', 'frei', ['englisch/lk11-2026-27'], 'Aufgaben bereitstellen']);
  assert.match(await text('#kv-2026-12-17'), /Exkursion Leipzig/); assert.match(await text('#kv-2027-01-06'), new RegExp(stunde17.match(/\d\. .*$/)[0].slice(0, 20).replace(/[.]/g, '\\.')));
  assert.match(await text('.kv-lage'), /nach dem geplanten Ende/); await bildMit(s, '3-verschoben');
  await page.evaluate(() => { location.hash = 'heute'; }); await warte(); assert.match(await text('.fr'), /Exkursion Leipzig[\s\S]*Aufgaben bereitstellen/); assert.ok(!/Exkursion/.test(await page.locator('.sp').nth(1).textContent()), 'andere Klasse unberührt');
  await page.evaluate(() => { location.hash = 'kalender'; }); await warte();
  await klick('#kv-2026-12-17'); await page.click('.kv-da button'); await warte(); await klick('#ke-weg'); await klick('#ke-weg'); await warte(); assert.equal(await text('.kv'), vorher, 'zurückgenommen steht alles wie vorher');
  // Hinweis am pädagogischen Tag aus dem Schulkalender
  await page.evaluate(() => { [...document.querySelectorAll('.kal-bald button')].forEach((b) => { if (/pädagogischer Tag/.test(b.textContent)) b.click(); }); }); await warte();
  await page.fill('#kn-text', 'Aufgaben in die Cloud'); await klick('#kalnotiz-dialog-ok'); assert.deepEqual(Object.values((await st(EIGEN)).notizen), ['Aufgaben in die Cloud']); assert.match(await text('.kal-bald'), /Aufgaben in die Cloud/);
  // Zeitraum einer geplanten Einheit
  await page.click('.kal-ohne .link:has-text("Kite Runner")'); await page.fill('#kz-start', '2027-01-11'); await page.fill('#kz-ende', '2027-02-05'); await klick('#zeitraum-dialog-ok'); await warte();
  assert.match(await text('.kl-leisten'), /Kite Runner/); assert.match(await text('.kv'), /Kite Runner[\s\S]*Thema offen/); await bildMit(s, '4-kite');
  // Schuljahr 2027/28
  await page.selectOption('#jahrwahl', '2027-28'); await warte(); assert.match(await text('main'), /noch keine Ferien/); await klick('#kf-neu'); await klick('#ferien-dialog-ok'); assert.match(await text('#ferien-dialog-meld'), /mindestens einmal/);
  await page.fill('#kf-von-0', '2027-10-11'); await page.fill('#kf-bis-0', '2027-10-23'); await page.fill('#kf-von-4', '2028-07-15'); await page.fill('#kf-bis-4', '2028-08-25'); await s.bild('5-ferien'); await klick('#ferien-dialog-ok'); await warte();
  assert.deepEqual((await st('kalendereigen/2027-28')).ereignisse.map((x) => [x.titel, x.von, x.bis]), [['Herbstferien', '2027-10-11', '2027-10-23'], ['Sommerferien', '2028-07-15', '2028-08-25']]); assert.ok(!/noch keine Ferien/.test(await text('main')));
  assert.deepEqual(kopie(await st('kalender/2026-27')), echt['kalender/2026-27'], 'der Schulkalender bleibt unberührt');
  await page.evaluate(() => { location.hash = 'pruefung'; }); await warte(); assert.ok(!/kalendereigen/.test(await text('main')), 'Prüfung ohne Meldung');
  assert.deepEqual(s.fehler, []); await page.close();
}
async function bildMit(s, n) { const x = await s.page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); assert.ok(x <= 1, n + ' zu breit ' + x); await s.bild(n); }
for (const [n, w] of [['1280', 1280], ['390', 390]]) { await lauf(n, w); console.log(n + ' in Ordnung'); }
await b.close(); console.log('Paket 16 bestanden');
