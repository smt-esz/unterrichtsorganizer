// Pakete 32, 33 und 23: PDF und Sicherung, Suche, Nachbereitung, an einer Kopie der echten Daten.
// Aufruf nach node tools/build.mjs: node test/echt-p32.mjs .daten/store.json [Bilderordner]
// Schreibt nur in den Speicher der Testseite.
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const [, , datei, out] = process.argv;
if (!datei) { console.log('Aufruf: node test/echt-p32.mjs <store.json> [Bilderordner]'); process.exit(2); }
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
    window.claude = { use: async (n) => n === 'downloads' ? { save: async (r) => { if (window.__ablehnen) throw { code: 'declined' }; (window.__dateien = window.__dateien || []).push({ name: r.filename, text: typeof r.data === 'string' ? r.data : Array.from(r.data, (c) => String.fromCharCode(c)).join('') }); return { status: 'saved' }; } } : n !== 'db' ? null : {
      collection: (c) => ({ onSnapshot: (cb) => { (hoerer[c] = hoerer[c] || []).push(cb); setTimeout(() => melde(c), 5); return () => {}; }, limit: (n) => ({ get: async () => ({ docs: kinder(c).map(snap).slice(0, n), metadata: { fromCache: false } }) }) }),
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
const kopie = (x) => JSON.parse(JSON.stringify(x));
const IAS = 'faecher/englisch/laeufe/lk11-2026-27-individual-and-society', S08 = 'faecher/englisch/reihen/individual-and-society/stunden/s08', LOG = IAS + '/stunden/2026-12-16';
const ohneLive = (s) => Object.fromEntries(Object.entries(s).filter(([p]) => !p.startsWith('live/')));
const hash = async (s, h) => { await s.page.evaluate((x) => { location.hash = x; }, h); await s.warte(); };
async function lauf(name, breite) {
  const start = kopie(echt); Object.keys(start).filter((p) => p.startsWith(IAS + '/stunden/')).forEach((p) => delete start[p]); start[IAS].position = { stundeId: 's08' };
  const s = await seite(start, '2026-12-16', breite, name), { page, klick, st, warte } = s, text = (x) => page.textContent(x);
  // Suche: "Socratic" findet Stunde, Auftrag und Termin, der Treffer öffnet die Stelle
  await klick('#such-knopf'); await page.fill('#su-feld', 'socratic'); await warte(200);
  const arten = await page.locator('#su-treffer section').evaluateAll((l) => l.map((x) => x.dataset.art)); ['stunde', 'auftrag', 'termin'].forEach((a) => assert.ok(arten.includes(a), a + ' fehlt: ' + arten));
  await s.bild('1-suche'); await page.click('[data-art=auftrag] .su-z'); await warte(600); assert.equal(await page.evaluate(() => location.hash), '#editor');
  await page.keyboard.press('Control+k'); await warte(200); assert.equal(await page.inputValue('#su-feld'), 'socratic'); await page.fill('#su-feld', 'qqqq'); assert.match(await text('#su-zahl'), /Nichts gefunden/);
  await page.fill('#su-feld', 'exam 2'); await page.click('[data-art=termin] .su-z'); await warte(); assert.equal(await page.locator('dialog[open]').count(), 1); await page.keyboard.press('Escape'); await warte(200);
  // PDF aus dem Editor
  await klick('#ed-pdf'); assert.match(await text('#pdf-info'), /[12] Seiten? A4/); await page.evaluate(() => { window.__ablehnen = true; }); await klick('#pdf-dialog-ok'); assert.match(await text('#pdf-dialog-meld'), /abgebrochen/);
  await page.evaluate(() => { window.__ablehnen = false; }); await s.bild('2-pdf'); await klick('#pdf-dialog-ok'); const pdf = await page.evaluate(() => window.__dateien[0]); assert.match(pdf.name, /\.pdf$/); assert.ok(pdf.text.startsWith('%PDF-1.4') && !/Red thread/.test(pdf.text), 'ohne Notizen');
  // Abweichung in s08, Notiz, dann übernehmen
  await hash(s, 'heute'); await klick('#unt-englisch-lk11-2026-27'); await page.locator('#un-weiter').waitFor(); await klick('#un-weiter'); await warte(900);
  const a = await page.evaluate(() => { const l = window.__store['live/tafel']; return l && l.phaseId; }); assert.ok(a, 'Stunde läuft');
  const vorher = kopie(await st(S08)), p1 = vorher.phasen[0], av = p1.auftraege[0], log = await st(LOG);
  // Die Abweichung kommt über das Logbuch wie aus der Lehreransicht. Das Eintippen prüft test/ui.mjs.
  assert.ok(log, 'Logbuch angelegt'); await klick('#ph-' + p1.id).catch(() => {});
  await page.locator('[id^="un-abw-"][id$="-start"]').first().click(); await warte(200); const id = (await page.locator('textarea[id^="un-abw-"]').first().getAttribute('id')).slice(7);
  await page.fill('#un-abw-' + id, 'THINK: Write one question. Just one minute.'); await klick('#un-abw-ok-' + id); await warte(900);
  await klick('#un-abschluss'); await page.fill('#ab-notiz', 'Bild war zu dunkel.'); await klick('#ab-ok'); await warte(700);
  assert.match(await text('#nach-dialog'), /Just one minute[\s\S]*Bild war zu dunkel/); await s.bild('3-nachbereiten');
  await klick('#nach-dialog-zu'); assert.match(await text('#nach-hinweis'), /16\.12\./); await s.bild('4-heute'); await klick('#nach-0');
  await page.locator('[id^="nb-a"][id$="-ja"]').check(); await page.check('#nb-notiz-ja'); const offene = await page.locator('[id^="nb-o"][id$="-ja"]').count(); if (offene) await page.locator('[id^="nb-o"][id$="-ja"]').first().check();
  await klick('#nach-dialog-ok'); await warte(700); assert.equal(await page.locator('#nach-hinweis').count(), 0);
  const nachher = await st(S08), geaendert = nachher.phasen.filter((p, i) => JSON.stringify(p) !== JSON.stringify(vorher.phasen[i])); assert.equal(geaendert.length, 1);
  const g = geaendert[0], alt = vorher.phasen.find((p) => p.id === g.id); assert.notEqual(g.variante, alt.variante); assert.ok(g.auftraege.some((x) => /Just one minute/.test(x.text))); assert.match(nachher.notizPrivat, /Red thread[\s\S]*16\.12\.2026: Bild war zu dunkel\./);
  const va = await page.evaluate((p) => Object.entries(window.__store).filter(([k]) => k.startsWith(p + '/varianten/')).map(([k, d]) => [d.phaseId, d.variante, d.phase]), S08);
  assert.ok(va.some(([p, v, d]) => p === g.id && v === alt.variante && JSON.stringify(d.auftraege) === JSON.stringify(alt.auftraege)), 'alte Variante bleibt'); assert.ok(va.some(([p, v]) => p === g.id && v === g.variante));
  assert.ok(await page.evaluate((p) => Object.keys(window.__store).some((k) => k.startsWith(p + '/fassungen/')), S08), 'Fassung gesichert');
  const l2 = await st(LOG); assert.equal(l2.nachbereitet, true); assert.equal(l2.abweichungen[0].entschieden, 'uebernommen'); assert.equal(l2.varianten[g.id], alt.variante, 'das Logbuch behält, was wirklich lief'); if (offene) assert.ok(Object.values(l2.auftraege).includes('ausgelassen'));
  // Alles sichern
  await hash(s, 'sichern'); await klick('#si-los'); await page.waitForSelector('#si-speichern:enabled'); await s.bild('5-sichern'); await klick('#si-speichern'); const datei = await page.evaluate(() => window.__dateien[1]); assert.match(datei.name, /^Unterrichtsorganizer Sicherung 2026-12-16\.json$/);
  const stand = ohneLive(await page.evaluate(() => window.__store)), roh = JSON.parse(datei.text); assert.deepEqual(roh.dokumente, stand, 'die Datei enthält jedes Dokument'); assert.deepEqual(s.fehler, []); await page.close();
  // In eine leere App einlesen
  const wahl = async (x, t, n) => { await x.page.setInputFiles('#si-datei', { name: n || 'sicherung.json', mimeType: 'application/json', buffer: Buffer.from(t) }); await x.warte(700); };
  const leer = await seite({}, '2026-12-16', breite, name); await hash(leer, 'sichern'); await wahl(leer, '{"a":1}'); assert.match(await leer.page.textContent('#si-meld'), /stammt nicht/);
  await wahl(leer, datei.text); await leer.bild('6-einlesen'); await leer.klick('#si-neu'); await leer.warte(1500); assert.match(await leer.page.textContent('#si-meld'), /Dokumente eingelesen/);
  assert.deepEqual(ohneLive(await leer.page.evaluate(() => window.__store)), stand, 'dieselben Daten'); await hash(leer, 'heute'); assert.match(await leer.page.textContent('main'), /Leistungskurs 11/);
  // Noch einmal: nichts zu tun. Danach ein geändertes Dokument: erst fragen, dann überschreiben.
  await hash(leer, 'sichern'); await wahl(leer, datei.text); assert.match(await leer.page.textContent('#si-vergleich'), /^.*0 Dokumente fehlen[\s\S]*0 sehen hier anders/); assert.equal(await leer.page.locator('#si-neu, #si-alles').count(), 0);
  await leer.page.evaluate((p) => { const d = JSON.parse(JSON.stringify(window.__store[p])); d.titel = 'Anders'; window.__store[p] = d; }, S08); await wahl(leer, datei.text, 'b.json'); await leer.klick('#si-alles'); assert.equal((await leer.st(S08)).titel, 'Anders', 'ein Klick reicht nicht'); await leer.klick('#si-alles'); await leer.warte(500); assert.equal((await leer.st(S08)).titel, stand[S08].titel);
  assert.deepEqual(leer.fehler, []); await leer.page.close();
}
for (const [n, w] of [['1280', 1280], ['390', 390]]) { await lauf(n, w); console.log(n + ' in Ordnung'); }
await b.close(); console.log('Pakete 32, 33, 23 bestanden');
