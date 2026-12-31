// Oberflächentest mit Attrappe der Datenbank (kein echter Datenzugriff). Aufruf: node test/ui.mjs [ausgabeordner]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { AsyncLocalStorage } from 'node:async_hooks';
import assert from 'node:assert/strict';
const { typ, name: browserName } = createRequire(import.meta.url)('./browser.cjs');
import { schule } from '../fixtures/schule.mjs';
const out = process.argv[2] || '/tmp';
mkdirSync(out, { recursive: true });
const fx = JSON.parse(readFileSync(new URL('../fixtures/test-reihe.json', import.meta.url)));
const kal = process.env.KAL ? JSON.parse(readFileSync(process.env.KAL)) : null;
const feier = process.env.FEIER ? JSON.parse(readFileSync(process.env.FEIER)) : null;

const store = {};
const put = (p, d) => { store[p] = d; };
put('faecher/test', fx.fach); put('faecher/test/lerngruppen/g1', { ...fx.lerngruppe, turnusAnker: '2026-11-02', wochenraster: [{ wochentag: 'Mi', minuten: 80 }, { wochentag: 'Do', minuten: 80 }, { wochentag: 'Mo', minuten: 80, turnus: 'A' }] });
put('faecher/test/reihen/r1', fx.reihe); put('faecher/test/laeufe/l1', fx.lauf); put('faecher/test/termine/k1', { schemaVersion: 2, lerngruppeId: 'g1', typ: 'klausur', datum: '2027-01-11', titel: 'Klausur 2', dauerMinuten: 135 });
for (const [id, s] of Object.entries(fx.stunden)) put('faecher/test/reihen/r1/stunden/' + id, s);
if (kal) put('kalender/2026-27', kal);
if (feier) for (const [j, d] of Object.entries(feier)) put('feiertage/' + j, d);

if (process.env.STORE_OUT) writeFileSync(process.env.STORE_OUT, JSON.stringify(store));
const browser = await typ.launch();
// In Firefox verlieren gleichzeitig offene Seiten den Fokus und damit getippten Text. Dort bekommt jeder der vier Läufe einen eigenen Browser.
const eigener = new AsyncLocalStorage();
const teile = [];   // Jeder Teil hat seine eigene Seite und eigene Daten, deshalb laufen vier gleichzeitig.
// Doppelte Kennungen in Dialogen: Jede Testseite meldet sie, sobald ein Dialog im Dokument steht. Am Ende wird geprüft,
// dass keine auftrat und dass jede Dialogart aus src/app.html mindestens einmal offen war.
const doppelt = new Set(), dialoge = new Set();
const dialogWache = () => {
  const gesehen = new Set();
  new MutationObserver(() => {
    const offen = document.querySelectorAll('dialog'); if (!offen.length) return;
    offen.forEach((d) => { const n = d.id || d.className; if (!gesehen.has(n)) { gesehen.add(n); console.log('__dialog ' + n); } });
    const zahl = new Map(); document.querySelectorAll('[id]').forEach((e) => zahl.set(e.id, (zahl.get(e.id) || []).concat(e)));
    for (const [id, l] of zahl) if (l.length > 1 && l.some((e) => e.closest('dialog')) && !gesehen.has('#' + id)) { gesehen.add('#' + id); console.log('__doppelt ' + id); }
  }).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ['id'] });
};
async function seite(daten, name, hash = 'reihen', heute = null, breite = 1280, auto, hoehe = 900, touch = false) {
  const page = await (eigener.getStore() || browser).newPage({ viewport: { width: breite, height: hoehe }, hasTouch: touch });
  if (touch) await page.addInitScript(() => { const alt = window.matchMedia.bind(window); window.matchMedia = (q) => q.includes('any-pointer: coarse') ? { matches: true } : alt(q); });
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  page.on('console', (m) => {
    const [art, wert] = m.text().split(' ');
    if (art === '__dialog') dialoge.add(wert);
    if (art === '__doppelt') doppelt.add(wert);
    if (m.type() === 'error' && !m.text().includes('fonts.g')) fehler.push(m.text());
  });
  await page.addInitScript(dialogWache);
  if (heute) await page.addInitScript((h) => { window.__UO_HEUTE = h; }, heute);
  await page.addInitScript((d) => {
    window.__UO_ALLE_AUF = true; const store = d; window.__writes = []; const hoerer = {};
    window.__uoStore = (p) => (p ? store[p] : JSON.parse(JSON.stringify(store)));
    const kinder = (col) => Object.keys(store).filter((p) => p.startsWith(col + '/') && !p.slice(col.length + 1).includes('/'));
    const snapDoc = (p) => ({ id: p.split('/').pop(), exists: true, data: () => store[p], metadata: {} });
    const melde = (col) => (hoerer[col] || []).forEach((cb) => cb({ docs: kinder(col).map(snapDoc), size: 0, empty: false, metadata: { fromCache: false } }));
    // Abfragen wie in der echten Datenbank: höchstens 1000 je Anfrage, ohne orderBy nach Kennung sortiert, ohne das Feld ans Ende
    const frage = (col, q) => ({
      where: (feld, op, wert) => { if (op !== '>=') throw new Error('Attrappe kennt nur >='); return frage(col, { ...q, ab: [feld, wert] }); }, orderBy: (feld) => frage(col, { ...q, nach: feld }),
      limit: (n) => { if (!(n >= 1 && n <= 1000)) throw { code: 'invalid_argument' }; return frage(col, { ...q, n }); },
      get: async () => {
        window.__fragen = (window.__fragen || 0) + 1; const x = (p, f) => (store[p] || {})[f], vgl = (a, b) => (a === b ? 0 : a === undefined ? 1 : b === undefined ? -1 : a < b ? -1 : 1);
        let l = kinder(col).sort(); if (q.ab) l = l.filter((p) => x(p, q.ab[0]) !== undefined && x(p, q.ab[0]) >= q.ab[1]); if (q.nach) l.sort((a, b) => vgl(x(a, q.nach), x(b, q.nach)) || vgl(a, b));
        return { docs: l.slice(0, q.n || 1000).map(snapDoc), metadata: { fromCache: false } };
      } });
    // Schreiben aus einem anderen Fenster oder Gerät
    window.__fremd = (p, v) => { if (v === null) delete store[p]; else store[p] = v; melde(p.split('/').slice(0, -1).join('/')); };
    window.claude = { use: async (n) => n === 'assets' ? (window.__assets || null) : n === 'downloads' ? { save: async (x) => { (window.__dateien = window.__dateien || []).push(x); } } : n !== 'db' ? null : {
      collection: (col) => ({ onSnapshot: (cb) => { (hoerer[col] = hoerer[col] || []).push(cb); setTimeout(() => melde(col), 5); return () => {}; }, ...frage(col, {}) }),
      doc: (p) => ({
        get: async () => ({ exists: p in store, data: () => store[p], id: p.split('/').pop() }),
        set: async (v) => { window.__writes.push([p, JSON.parse(JSON.stringify(v))]); store[p] = v; melde(p.split('/').slice(0, -1).join('/')); },
        delete: async () => { window.__writes.push([p, null]); delete store[p]; melde(p.split('/').slice(0, -1).join('/')); },
      }),
    } };
  }, daten);
  if (auto) await page.addInitScript(() => { window.__UO_ALLE_AUF = false; });   // so, wie Leonart die App sieht
  await page.goto(new URL('../dist/index.html', import.meta.url).href + '#' + hash);
  await page.waitForTimeout(600);
  // Der Editor öffnet seit Paket 28 die Stunde, die dran ist. Die Tests hier arbeiten an Stunde 1.
  if (hash === 'editor' && await page.locator('#ed-s-s01').count()) { await page.click('#ed-s-s01'); await page.waitForTimeout(100); }
  return { page, fehler };
}

// Uhrzeit und "Tafel einfrieren" (26.12.2026)
teile.push(async () => {
  const { page: q, fehler } = await seite(JSON.parse(JSON.stringify(store)), 'eis', 'unterricht', '2026-12-10');
  const stand = () => q.evaluate(() => { const w = window.__writes.filter((x) => x[0] === 'live/tafel'); return { n: w.length, L: w.length ? w[w.length - 1][1] : null }; });
  await q.click('#un-start-test-g1'); await q.waitForTimeout(400);
  assert.match(await q.textContent('#un-uhr'), /^\d\d:\d\d$/);
  await q.click('#un-eis'); await q.waitForTimeout(300);
  const vor = await stand(); assert.equal(vor.L.eis, true); assert.equal(await q.getAttribute('#un-eis', 'aria-pressed'), 'true');
  await q.click('#un-weiter'); await q.waitForTimeout(300); await q.click('#un-a-a1-erledigt'); await q.waitForTimeout(300);
  assert.deepEqual(await stand(), vor, 'eingefroren: nichts geht an die Tafel');
  // Pause und zurück: bleibt eingefroren
  await q.click('#un-zurueck'); await q.waitForTimeout(300); await q.evaluate(() => { location.hash = 'unterricht'; }); await q.waitForTimeout(300);
  await q.click('#un-start-test-g1'); await q.waitForTimeout(300);
  assert.equal(await q.locator('#un-eis-hinweis').count(), 1); assert.deepEqual(await stand(), vor);
  await q.screenshot({ path: out + '/ui-eis.png' });
  await q.click('#un-weiter'); await q.waitForTimeout(300); await q.click('#un-eis-zeigen'); await q.waitForTimeout(300);
  const nach = await stand(); assert.equal(nach.L.eis, undefined); assert.notEqual(nach.L.folieId, vor.L.folieId); assert.equal(nach.L.status.a1, 'erledigt');
  assert.equal(await q.locator('#un-eis-hinweis').count(), 0);
  assert.deepEqual(fehler, []); await q.close();
});
// Bildschirmtastatur auf dem iPad (Kommentar Leonart, 27.12.2026): das Feld steht in der oberen Hälfte, auch auf einer kurzen Seite
for (const [w, h] of [[820, 1180], [1180, 820]]) teile.push(async () => {
  const d = JSON.parse(JSON.stringify(store)); for (const k of Object.keys(d)) if (k.startsWith('faecher/test/reihen/r1/stunden/')) delete d[k];
  const { page: basis, fehler } = await seite(d, 'tast', 'editor', '2026-12-10', 1280, undefined, 900, browserName !== 'chromium');
  const skripte = await basis.evaluate(() => document.querySelectorAll('#ed-neu-text').length); assert.equal(skripte, 1, 'Reihe ohne Stunden zeigt das Feld');
  await basis.setViewportSize({ width: w, height: h });
  // Berührung nachstellen: in Chromium erst auf der offenen Seite, Firefox und WebKit können das nur von Anfang an (siehe seite oben)
  if (browserName === 'chromium') await (await basis.context().newCDPSession(basis)).send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await basis.evaluate(() => { const alt = window.matchMedia.bind(window); window.matchMedia = (q) => q.includes('any-pointer: coarse') ? { matches: true } : alt(q); });
  await basis.locator('#ed-neu-text').evaluate((n) => { n.blur(); }); await basis.waitForTimeout(600);
  await basis.locator('#ed-neu-text').focus(); await basis.waitForTimeout(500);
  const lage = () => basis.locator('#ed-neu-text').evaluate((n) => { const b = n.getBoundingClientRect(); return { oben: b.top, unten: b.bottom }; });
  const l = await lage(); assert.ok(l.oben >= 0 && l.unten < h * .45, 'Feld bleibt über der Tastatur: ' + JSON.stringify(l));
  await basis.keyboard.type('Neue Stunde'); assert.equal((await lage()).oben, l.oben, 'beim Tippen rollt nichts');
  if (w === 820) await basis.screenshot({ path: out + '/ui-tastatur.png' });
  await basis.click('#ed-neu-ok'); await basis.waitForTimeout(700);
  assert.ok((await basis.evaluate(() => window.__writes)).some((x) => /\/stunden\//.test(x[0])), 'Stunde anlegen klappt beim ersten Tipp');
  assert.deepEqual(fehler, []); await basis.close();
});
// 1) Leere Datenbank
teile.push(async () => {
  const { page, fehler } = await seite({}, 'leer');
  assert.match(await page.textContent('main'), /Noch keine Reihe/);
  // Paket 30: jede wählbare Fachfarbe trägt ihre Schrift mit 7:1, auch als dunkle Variante auf Weiß
  const farben = await page.evaluate(() => window.__UO_FARBEN().map(([n, c, stil]) => {
    const e = document.createElement('i'); e.style.cssText = stil + ';color:var(--fachtext);background:var(--fach);border:1px solid var(--fachdunkel)'; document.body.append(e);
    const cs = getComputedStyle(e), z = (x) => { const k = document.createElement('canvas').getContext('2d'); k.fillStyle = x; k.fillRect(0, 0, 1, 1); return [...k.getImageData(0, 0, 1, 1).data].slice(0, 3); };
    const l = (x) => { const [r, g, b] = z(x).map((v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
    const k = (a, b) => { const [h, d] = [l(a), l(b)].sort((x, y) => y - x); return (h + .05) / (d + .05); };
    const r = [n, k(cs.color, cs.backgroundColor), k(cs.borderTopColor, '#fff')]; e.remove(); return r;
  }));
  assert.ok(farben.length >= 10); farben.forEach(([n, a, b]) => assert.ok(a >= 7 && b >= 7, n + ': ' + a.toFixed(1) + ' und ' + b.toFixed(1)));
  await page.screenshot({ path: out + '/ui-leer.png' });
  assert.deepEqual(fehler, []); await page.close();
});
// 2) Fixture
teile.push(async () => {
  const { page, fehler } = await seite(store, 'voll');
  const text = await page.textContent('main');
  assert.match(text, /TESTREIHE/); assert.match(text, /Lernweg \(4 Unterthemen\)/);
  assert.match(text, /Noch keine Stunde zugeordnet/);
  assert.match(text, /Testgruppe 2026-27 \(laufend, 24\.08\.2026 bis 18\.12\.2026\)/);                       // u3 hat keine Stunde
  assert.match(await page.textContent('.tf-wo [aria-current="step"]'), /Frage eins\?/);           // Paket 13: keine Pillen mehr
  assert.equal(await page.locator('.tf-pillen').count(), 0);
  await page.fill('#pos', '2'); await page.dispatchEvent('#pos', 'input');
  assert.match(await page.textContent('.tf-fuss .tf-ut'), /Frage zwei\?/);
  assert.match(await page.textContent('.tf-fuss .tf-lab'), /TESTREIHE/);
  assert.match(await page.textContent('.tf-wo [aria-current="step"]'), /Frage zwei\?/);
  assert.equal(await page.locator('.tf-paar .tf').count(), 2);                                          // Wo sind wir + Aufgabenfolie
  await page.screenshot({ path: out + '/ui-reihe.png' });
  await page.goto(page.url().split('#')[0] + '#pruefung'); await page.waitForTimeout(300);
  assert.match(await page.textContent('main'), /Dokumente geprüft/);
  await page.screenshot({ path: out + '/ui-pruefung.png', fullPage: true });
  if (kal) { await page.goto(page.url().split('#')[0] + '#kalender'); await page.waitForTimeout(400);
    // Antippansicht: Zahlen wie im Projekt (ab 14.12. nur sinnvoll im Ganzjahres-Modus; hier ganzes Schuljahr wählen)
    await page.selectOption('#zeitwahl', 'jahr'); await page.waitForTimeout(300);
    const kopf = await page.textContent('.lg');
    assert.match(kopf, /Testgruppe/); assert.match(kopf, /Schultermine an deinen Unterrichtstagen/);
    const n0 = (await page.textContent('#kal-fragen > summary')).match(/(\d+) Schultermine/);
    assert.ok(n0 && Number(n0[1]) > 5, 'offene Fragen erwartet');
    await page.locator('.frage').first().locator('button').first().click(); await page.waitForTimeout(400);
    const w = await page.evaluate(() => window.__writes);
    assert.equal(w.length, 1); assert.equal(w[0][0], 'faecher/test/kalenderentscheidungen/g1');
    assert.equal(w[0][1].schuljahr, '2026-27'); assert.equal(Object.values(w[0][1].entscheidungen)[0].wirkung, 'ausfall');
    const n1 = (await page.textContent('#kal-fragen > summary')).match(/(\d+) Schultermine/);
    assert.equal(Number(n1[1]), Number(n0[1]) - 1, 'beantworteter Termin wandert nach unten');
    await page.screenshot({ path: out + '/ui-kalender-lg.png', fullPage: true });
    assert.match(await page.textContent('main'), /Oktoberferien/);
    assert.match(await page.textContent('main'), /Klausur 2.*135 min/);
    await page.selectOption('#artwahl', 'unterrichtsfrei'); await page.waitForTimeout(300);
    await page.screenshot({ path: out + '/ui-kalender.png', fullPage: true }); }
  assert.deepEqual(fehler, []); await page.close();
});
// 3) Dashboard mit festem Datum: Donnerstag 10.12.2026, die Testgruppe hat Unterricht
const store2 = { ...store, 'faecher/test/lerngruppen/g0': { schemaVersion: 2, name: 'Grundkurs Test 11', jahrgang: 11, schuljahr: '2026-27', wochenraster: [{ wochentag: 'Fr', stunde: 1 }, { wochentag: 'Fr', stunde: 2 }] } };
teile.push(async () => {
  const { page, fehler } = await seite(store2, 'dash', 'heute', '2026-12-10');
  assert.equal(await page.locator('.sp.jetzt').count(), 1, 'Spalte leuchtet');
  const namen = await page.locator('.sp h3').allTextContents();
  assert.deepEqual(namen, ['Testgruppe', 'Grundkurs 11'], 'heute dran zuerst, Oberstufe ohne Fach');
  const sp = await page.textContent('.sp.jetzt');
  assert.match(sp, /Stunde 2/); assert.match(sp, /Zuletzt.*Mi 09\.12\. · laut Plan.*Stunde 1/);
  assert.doesNotMatch(sp, /Danach diese Woche/, 'kein Wochenblock, wenn heute Unterricht ist');
  assert.match(sp, /2\/4/); assert.match(sp, /Klausur 2 in 32 Tagen/);
  assert.match(await page.textContent('.fr'), /32\s*Tage\s*Klausur 2/);
  await page.screenshot({ path: out + '/ui-dashboard-woche.png', fullPage: true });
  await page.click('#std-test-g1-2026-12-10'); await page.waitForTimeout(200);
  const dlg = await page.textContent('#stunden-dialog');
  assert.match(dlg, /Tagesziel/); assert.match(dlg, /Erwartung/); assert.match(dlg, /20 min · Plenum/); assert.match(dlg, /Material:\s*Bild an der Tafel/); assert.match(dlg, /1\. Einstieg/); assert.match(dlg, /Stunde 2 von 4/);
  assert.doesNotMatch(dlg, /object HTML/);
  // Paket 28: eine Phase auf einmal, ein Klick auf die Leiste zeigt die nächste
  assert.doesNotMatch(dlg, /Arbeitsblatt 1/); await page.click('#sd-ph-p2'); assert.match(await page.textContent('#stunden-dialog'), /Arbeitsblatt 1/);
  await page.screenshot({ path: out + '/ui-stunde.png' });
  await page.click('#sd-zu'); await page.waitForTimeout(100);
  assert.equal(await page.locator('#stunden-dialog').count(), 0);
  await page.click('#dash-tag'); await page.waitForTimeout(200);
  await page.click('#dash-vor'); await page.waitForTimeout(200);
  assert.match(await page.textContent('.d-kopf h2'), /Freitag, 11\. Dezember/);
  assert.deepEqual(await page.locator('.tg-std h3').allTextContents(), ['Test GK 11'], 'freitags hat nur der Grundkurs Unterricht');
  assert.match(await page.textContent('.tg-liste'), /Mo 14\.12\..*TESTGRUPPE.*Stunde 3/is, 'nach dem Freitag steht die nächste Woche da');
  await page.click('#dash-vor'); await page.waitForTimeout(200);
  assert.match(await page.textContent('.d-kopf h2'), /Montag, 14\. Dezember/, 'Wochenende übersprungen');
  await page.screenshot({ path: out + '/ui-dashboard-tag.png', fullPage: true });
  await page.click('#oeffne-test-g1'); await page.waitForTimeout(300);
  assert.match(await page.textContent('main'), /TESTREIHE/);
  assert.equal(await page.inputValue('#pos'), '1', 'Vorschau steht auf Stunde 2');
  assert.deepEqual(fehler, []); await page.close();
});
// 4) Dashboard schmal und leer
teile.push(async () => {
  const { page, fehler } = await seite(store, 'dash-schmal', 'heute', '2026-12-10', 400);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 400, 'kein seitliches Scrollen');
  await page.screenshot({ path: out + '/ui-dashboard-schmal.png', fullPage: true });
  assert.deepEqual(fehler, []); await page.close();
  const leer = await seite({}, 'dash-leer', 'heute', '2026-12-10');
  assert.match(await leer.page.textContent('main'), /In drei Schritten zur ersten Stunde/);
  assert.equal(await leer.page.locator('.fr').count(), 0, 'ohne Klassen und Fristen keine leere Spalte');
  assert.deepEqual(leer.fehler, []); await leer.page.close();
});
// 5) Katalog: Karteikarten, Filter, Reife, Einheit anlegen
const store3 = { ...store2,
  'faecher/andere': { schemaVersion: 2, name: 'Andere', sprache: 'de', farbe: '#F2C230' },
  'faecher/andere/reihen/r9': { schemaVersion: 2, titel: 'Skizze Neun', jahrgang: 7, ziele: [], unterthemen: [], stunden: [], reife: 'skizze' } };
teile.push(async () => {
  const { page, fehler } = await seite(store3, 'katalog', 'katalog', '2026-12-10');
  assert.equal(await page.locator('.kk:not(.neu)').count(), 2);
  const t = await page.textContent('main');
  assert.match(t, /2 Reihen/); assert.match(t, /Skizze Neun/); assert.match(t, /Jahrgang 7/);
  assert.match(await page.textContent('#kat-andere-r9'), /Idee.*ohne Unterthemen.*noch keine Stunden.*Noch in keiner Lerngruppe/);
  assert.match(await page.textContent('#kat-test-r1'), /Gegliedert.*4 Unterthemen.*Testgruppe 2026\/27, laufend/, 'Reife und Lauf sichtbar');
  assert.equal(await page.getAttribute('#kf-alle', 'aria-pressed'), 'true');
  await page.click('#kf-andere');
  assert.equal(await page.locator('.kk:not(.neu)').count(), 1);
  assert.match(await page.textContent('#k-zahl'), /1 von 2 Reihen/);
  await page.click('#kj-11');
  assert.equal(await page.locator('.kk:not(.neu)').count(), 0);
  assert.match(await page.textContent('main'), /Keine Reihe passt zu diesem Filter/);
  await page.click('#kf-alle');
  assert.equal(await page.locator('.kk:not(.neu)').count(), 1, 'Jahrgang 11 gilt weiter');
  await page.click('#kj-alle');
  assert.equal(await page.locator('.kk:not(.neu)').count(), 2);
  await page.screenshot({ path: out + '/ui-katalog.png', fullPage: true });
  // Einheit anlegen: Dublette abgelehnt, neue Reihe geschrieben
  await page.click('#kat-neu'); await page.waitForTimeout(100);
  await page.selectOption('#neu-fach', 'test'); await page.fill('#neu-titel', ' testreihe (Fixture, keine echten Inhalte) '); await page.fill('#neu-jg', '11');
  await page.click('#neu-ok'); await page.waitForTimeout(200);
  assert.match(await page.textContent('#neu-meld'), /schon eine Reihe mit diesem Titel/);
  assert.equal((await page.evaluate(() => window.__writes)).length, 0);
  await page.fill('#neu-titel', 'Neue Übung'); await page.fill('#neu-jg', '');
  await page.click('#neu-ok'); await page.waitForTimeout(100);
  assert.match(await page.textContent('#neu-meld'), /Jahrgang/);
  await page.fill('#neu-jg', '9'); await page.click('#neu-ok'); await page.waitForTimeout(400);
  const w = await page.evaluate(() => window.__writes);
  assert.equal(w.length, 1); assert.equal(w[0][0], 'faecher/test/reihen/neue-uebung');
  assert.equal(w[0][1].reife, 'skizze'); assert.equal(w[0][1].jahrgang, 9); assert.equal(w[0][1].schemaVersion, 2); assert.deepEqual(w[0][1].unterthemen, []);
  assert.equal(await page.locator('#neu-dialog').count(), 0);
  // Paket 47: Danach ist die neue Reihe offen
  await page.waitForSelector('#ed-neu-text'); assert.equal(await page.textContent('.ed-kopf h2'), 'Neue Übung'); await page.evaluate(() => { location.hash = 'planen'; }); await page.waitForSelector('#kat-neu');
  assert.equal(await page.locator('.kk:not(.neu)').count(), 3);
  assert.match(await page.textContent('#kat-test-neue-uebung'), /Idee/);
  await page.click('#kat-andere-r9'); await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => location.hash), '#editor');
  assert.match(await page.textContent('main'), /Skizze Neun/);
  assert.deepEqual(fehler, []); await page.close();
  const leer = await seite({}, 'katalog-leer', 'katalog');
  assert.match(await leer.page.textContent('main'), /Noch keine Reihe/);
  await leer.page.click('#kat-neu'); assert.equal(await leer.page.locator('#fach-dialog').count(), 1, 'ohne Fach öffnet der Knopf das Anlegen eines Fachs (Paket 30)');
  assert.deepEqual(leer.fehler, []); await leer.page.close();
  const schmal = await seite(store3, 'katalog-schmal', 'katalog', '2026-12-10', 400);
  assert.equal(await schmal.page.evaluate(() => document.documentElement.scrollWidth), 400, 'kein seitliches Scrollen');
  await schmal.page.screenshot({ path: out + '/ui-katalog-schmal.png', fullPage: true });
  assert.deepEqual(schmal.fehler, []); await schmal.page.close();
});
// 6) Logbuch: eintragen, ändern, Ausfall, löschen. "Zuletzt" folgt dem Logbuch.
teile.push(async () => {
  const { page, fehler } = await seite(store2, 'logbuch', 'heute', '2026-12-10');
  await page.click('#std-test-g1-2026-12-09'); await page.waitForTimeout(200);
  assert.match(await page.textContent('#stunden-dialog'), /Logbuch: Was lief tatsächlich\?/);
  assert.equal(await page.inputValue('#lb-wahl'), 's01', 'Vorbelegung aus dem Plan');
  assert.equal(await page.locator('#lb-weg').count(), 0);
  await page.selectOption('#lb-wahl', 's04'); await page.fill('#lb-notiz', 'vorgezogen');
  await page.click('#lb-speichern'); await page.waitForTimeout(500);
  let w = await page.evaluate(() => window.__writes);
  assert.equal(w.length, 1); assert.equal(w[0][0], 'faecher/test/laeufe/l1/stunden/2026-12-09');
  assert.deepEqual(w[0][1], { schemaVersion: 2, datum: '2026-12-09', stundeId: 's04', varianten: { p1: 'v1' }, notiz: 'vorgezogen' });
  let z = await page.textContent('.sp.jetzt .zuletzt');
  assert.match(z, /Mi 09\.12\. · gelaufen/); assert.match(z, /Stunde 4/);
  assert.equal(await page.locator('#stunden-dialog').count(), 0, 'Dialog schließt nach dem Speichern');
  // Ausfall eintragen, dann Eintrag löschen: zurück zu "laut Plan"
  await page.click('#std-test-g1-2026-12-09'); await page.waitForTimeout(200);
  assert.equal(await page.inputValue('#lb-wahl'), 's04'); assert.equal(await page.inputValue('#lb-notiz'), 'vorgezogen');
  await page.selectOption('#lb-wahl', '__aus__'); await page.click('#lb-speichern'); await page.waitForTimeout(500);
  w = await page.evaluate(() => window.__writes);
  assert.deepEqual(w[1][1], { schemaVersion: 2, datum: '2026-12-09', ausgefallen: true, notiz: 'vorgezogen' });
  assert.match(await page.textContent('.sp.jetzt .zuletzt'), /ausgefallen.*Unterricht ausgefallen/);
  await page.click('#std-test-g1-2026-12-09'); await page.waitForTimeout(200);
  assert.match(await page.textContent('#sd-titel'), /Unterricht ausgefallen/);
  await page.click('#lb-weg'); await page.waitForTimeout(500);
  w = await page.evaluate(() => window.__writes);
  assert.deepEqual(w[2], ['faecher/test/laeufe/l1/stunden/2026-12-09', null]);
  assert.match(await page.textContent('.sp.jetzt .zuletzt'), /Mi 09\.12\. · laut Plan.*Stunde 1/);
  // Der Prüfansicht fällt ein Logbuch auf eine unbekannte Stunde auf
  assert.deepEqual(fehler, []); await page.close();
  const fremd = { ...store2, 'faecher/test/laeufe/l1/stunden/2026-12-09': { schemaVersion: 2, datum: '2026-12-09', stundeId: 'gibts-nicht' } };
  const f2 = await seite(fremd, 'logbuch-fremd', 'heute', '2026-12-10');
  assert.match(await f2.page.textContent('.sp.jetzt .zuletzt'), /gehört nicht zur Reihe/);
  await f2.page.goto(f2.page.url().split('#')[0] + '#pruefung'); await f2.page.waitForTimeout(300);
  assert.match(await f2.page.textContent('main'), /laeufe\/l1\/stunden\/2026-12-09[\s\S]*kommt in der Reihe nicht vor/);
  assert.deepEqual(f2.fehler, []); await f2.page.close();
});
// Prompt-Seite: versteckt, Gruppe wählen, Karte kopiert den ausgefüllten Prompt
teile.push(async () => {
  const p = await seite(store2, 'prompts', 'prompts', '2026-12-10');
  assert.equal(await p.page.locator('#hauptnav > a[href="#prompts"]').count(), 0, 'nicht in der Hauptleiste');
  assert.equal(await p.page.locator('#nav-mehr a[href="#prompts"]').count(), 1, 'unter Mehr');
  assert.match(await p.page.textContent('main'), /Einheit planen[\s\S]*Verlauf abgleichen[\s\S]*Phasen ergänzen/);
  await p.page.evaluate(() => { window.__kopie = null; Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__kopie = t; } }, configurable: true }); });
  await p.page.click('#pr-abgleichen'); await p.page.waitForTimeout(200);
  const kopie = await p.page.evaluate(() => window.__kopie);
  assert.match(kopie, /Lerngruppe Testgruppe/); assert.match(kopie, /faecher\/test\/laeufe/); assert.doesNotMatch(kopie, /\u2014|\u2013/);
  assert.match(await p.page.textContent('#pr-meld'), /ist kopiert/);
  await p.page.click('#pr-einrichten'); await p.page.waitForTimeout(200);
  assert.match(await p.page.evaluate(() => window.__kopie), /^FACH-ID: test/m);
  await p.page.screenshot({ path: out + '/ui-prompts.png' });
  const klick = await seite(store2, 'heute', 'heute', '2026-12-10');
  await klick.page.dblclick('#titel'); await klick.page.waitForTimeout(200);
  assert.match(klick.page.url(), /#prompts$/);
  assert.deepEqual([...p.fehler, ...klick.fehler], []); await p.page.close(); await klick.page.close();
});
// Editor (Paket 6): Felder, Ziehen mit der Maus, Pfeiltasten, Speichern mit Sicherung, Konflikt, Pflichtfelder
teile.push(async () => {
  const { page, fehler } = await seite(store, 'editor', 'editor', '2026-12-10');
  await page.setViewportSize({ width: 1280, height: 3400 }); await page.waitForTimeout(100);
  assert.match(await page.textContent('.ed-liste'), /Frage eins\?[\s\S]*Stunde 1[\s\S]*Stunde 2[\s\S]*Frage zwei\?[\s\S]*Stunde 3/);
  assert.equal(await page.inputValue('#ed-titel'), 'Stunde 1');
  assert.match(await page.textContent('#ed-zustand'), /Alles gespeichert/);
  // Beim Neuzeichnen steht der Speicherstand sofort da, nicht erst einen Moment später (WebKit auf GitHub, 31.12.2026)
  assert.match(await page.evaluate(() => { const alt = document.getElementById('ed-zustand'); window.dispatchEvent(new HashChangeEvent('hashchange')); const neu = document.getElementById('ed-zustand'); return (neu === alt ? 'nicht neu gezeichnet ' : '') + neu.textContent; }), /^Alles gespeichert/);
  assert.ok(await page.isDisabled('#ed-speichern'));
  // Tippen ändert Entwurf und Vorschau, nicht die Datenbank
  await page.fill('#ed-p2-a2-text', 'Neuer Auftragstext'); await page.waitForTimeout(250);
  assert.match(await page.textContent('#ed-karten .ed-folie'), /Neuer Auftragstext/);
  assert.match(await page.textContent('#ed-zustand'), /Nicht gespeichert: 1 Stunde/);
  assert.equal((await page.evaluate(() => window.__writes)).length, 0);
  // Auftrag a3 per Maus in Phase p1 ziehen (vor a1)
  const ziehe = async (von, nach, oben) => {
    const a = await page.locator(von).boundingBox(); const b = await page.locator(nach).boundingBox();
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down();
    await page.mouse.move(b.x + b.width / 2, b.y + (oben ? 4 : b.height - 4), { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(200);
  };
  await ziehe('#g-auftrag-p2-a3', '#ed-p1-a1-text', true);
  let ids = await page.evaluate(() => [...document.querySelectorAll('.ed-phase')].map((p) => [...p.querySelectorAll('.ed-griff[id^="g-auftrag-"]')].map((g) => g.id.split('-').pop())));
  assert.deepEqual(ids, [['a3', 'a1'], ['a2']]);
  // Phase 2 per Pfeiltaste nach oben, Fokus bleibt auf dem Griff
  await page.focus('#g-phase-p2'); await page.keyboard.press('ArrowUp'); await page.waitForTimeout(100);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'g-phase-p2');
  ids = await page.evaluate(() => [...document.querySelectorAll('.ed-griff[id^="g-phase-"]')].map((g) => g.id));
  assert.deepEqual(ids, ['g-phase-p2', 'g-phase-p1']);
  // Rückgängig nimmt die Phasenbewegung zurück
  await page.click('#ed-zurueck'); await page.waitForTimeout(100);
  ids = await page.evaluate(() => [...document.querySelectorAll('.ed-griff[id^="g-phase-"]')].map((g) => g.id));
  assert.deepEqual(ids, ['g-phase-p1', 'g-phase-p2']);
  // Neuer Auftrag ohne Text blockiert das Speichern mit klarer Meldung
  await page.click('#ed-p2-plus'); await page.waitForTimeout(100);
  await page.click('#ed-speichern'); await page.waitForTimeout(300);
  assert.match(await page.textContent('#ed-meld'), /Stunde 1: Phase 2, Auftrag 2, Text fehlt/);
  assert.equal((await page.evaluate(() => window.__writes)).length, 0);
  await page.fill('#ed-p2-a4-text', 'Vierter Auftrag');
  // Stunde 2 per Maus ins Zweite Unterthema ziehen, hinter Stunde 3
  await ziehe('#g-stunde-s02', '#ed-s-s03', false);
  const liste = (await page.evaluate(() => [...document.querySelectorAll('.ed-liste .ed-ut-kopf > h3, .ed-liste > ol')].map((x) => x.innerText).join(' '))).replace(/[⠿\s]+/g, ' ');
  assert.match(liste, /^Frage eins\? 1\. Stunde 1 \(geändert\) Frage zwei\? 2\. Stunde 3 Mo 14\.12\. 3\. Stunde 2 Do 10\.12\. \(geändert\) Frage drei\? Frage vier\? 4\. Stunde 4 Mi 16\.12\. ?$/);
  assert.match(await page.textContent('#ed-zustand'), /2 Stunden, Reihenfolge der Stunden/);
  await page.screenshot({ path: out + '/ui-editor.png', fullPage: true });
  await page.click('#ed-speichern'); await page.waitForTimeout(300);
  // Baukasten: geänderte Phasen fragen nach neuer Variante oder Korrektur, vorher wird nichts geschrieben
  assert.equal(await page.locator('#ed-varwahl fieldset').count(), 2);
  assert.equal((await page.evaluate(() => window.__writes)).length, 0);
  await page.click('#ed-var-ok'); await page.waitForTimeout(500);
  const w = await page.evaluate(() => window.__writes);
  const pfade = w.map((x) => x[0]);
  assert.ok(pfade.some((p) => /^faecher\/test\/reihen\/r1\/stunden\/s01\/fassungen\/2\d{3}-/.test(p)), 'Sicherung s01');
  assert.ok(pfade.some((p) => /^faecher\/test\/reihen\/r1\/fassungen\//.test(p)), 'Sicherung Reihe');
  const s01 = w.find((x) => x[0] === 'faecher/test/reihen/r1/stunden/s01')[1];
  assert.deepEqual(s01.phasen.map((p) => p.auftraege.map((a) => a.id)), [['a3', 'a1'], ['a2', 'a4']]);
  assert.equal(s01.phasen[1].auftraege[0].text, 'Neuer Auftragstext');
  assert.deepEqual(s01.phasen[0].auftraege[0].symbole, ['edit'], 'unbekannte Felder bleiben');
  assert.ok(!('id' in s01), 'keine Dokument-ID im Inhalt');
  const alt = w.find((x) => x[0].startsWith('faecher/test/reihen/r1/stunden/s01/fassungen/'))[1];
  assert.equal(alt.dokument.phasen[1].auftraege[0].text, 'Auftrag 2');
  assert.equal(w.find((x) => x[0] === 'faecher/test/reihen/r1/stunden/s02')[1].unterthemaId, 'u2');
  const reihe = w.find((x) => x[0] === 'faecher/test/reihen/r1')[1];
  assert.deepEqual(reihe.stunden, ['s01', 's03', 's02', 's04']);
  assert.match(reihe.aenderungen.at(-1).text, /Reihenfolge/);
  await page.waitForTimeout(300);
  assert.match(await page.textContent('#ed-zustand'), /Alles gespeichert/);
  assert.match(await page.textContent('#ed-fassungen summary'), /\(1\)/);
  // Konflikt: Datenbank ändert sich nach Beginn des Entwurfs
  await page.fill('#ed-tagesziel', 'Mein Ziel');
  await page.evaluate(async () => { const d = await claude.use('db'); const ref = d.doc('faecher/test/reihen/r1/stunden/s01'); const s = await ref.get(); const x = JSON.parse(JSON.stringify(s.data())); x.minuten = 50; await ref.set(x); });
  await page.waitForTimeout(300);
  assert.equal(await page.inputValue('#ed-tagesziel'), 'Mein Ziel', 'Entwurf bleibt bei fremder Änderung');
  const vorher = (await page.evaluate(() => window.__writes)).length;
  await page.click('#ed-speichern'); await page.waitForTimeout(400);
  assert.match(await page.textContent('#ed-konflikt'), /Stunde 1/);
  assert.equal((await page.evaluate(() => window.__writes)).length, vorher, 'nichts geschrieben');
  await page.click('#ed-trotzdem'); await page.waitForTimeout(400);
  const w2 = (await page.evaluate(() => window.__writes)).slice(vorher);
  assert.equal(w2.length, 2); assert.equal(w2[0][1].dokument.minuten, 50); assert.equal(w2[1][1].tagesziel, 'Mein Ziel');
  // Schmal: Liste, Formular, Vorschau untereinander
  await page.setViewportSize({ width: 400, height: 900 }); await page.waitForTimeout(200);
  await page.screenshot({ path: out + '/ui-editor-400.png' });
  assert.deepEqual(fehler, []); await page.close();
  // Aus dem Stundendialog in den Editor
  const d = await seite(store, 'dlg', 'heute', '2026-12-10');
  await d.page.locator('.sp button.std').first().click(); await d.page.waitForTimeout(200);
  await d.page.click('#sd-bearbeiten'); await d.page.waitForTimeout(300); assert.match(d.page.url(), /#editor$/);
  assert.equal(await d.page.locator('.ed-stunden li[aria-current="true"]').count(), 1);
  assert.deepEqual(d.fehler, []); await d.page.close();
});
// Paket 4a: Leitfragen überall sichtbar, Unterthemen im Editor bearbeiten
teile.push(async () => {
  const { page, fehler } = await seite(store, 'leitfragen', 'reihen', '2026-12-10');
  assert.match(await page.innerText('.pfad'), /Frage eins\?\s*Erstes Unterthema/);
  assert.match(await page.innerText('.tf-paar .tf'), /Wo sind wir\?[^]*Frage eins\?[^]*Frage zwei\?/);
  await page.goto(page.url().split('#')[0] + '#heute'); await page.waitForTimeout(400);
  assert.match(await page.innerText('.sp .reihe'), /Frage (eins|zwei|drei|vier)\?/);
  await page.locator('.sp button.std').first().click(); await page.waitForTimeout(200);
  assert.match(await page.innerText('.sd-leitfrage'), /Frage (eins|zwei|vier)\?/);
  await page.click('#sd-zu');
  await page.goto(page.url().split('#')[0] + '#katalog'); await page.waitForTimeout(300);
  assert.match(await page.innerText('.kk-lf'), /Frage eins\?\s*Frage zwei\?\s*Frage drei\?\s*Frage vier\?/);
  // Editor, Bereich Unterthemen
  await page.goto(page.url().split('#')[0] + '#editor'); await page.setViewportSize({ width: 1280, height: 2000 }); await page.waitForTimeout(300);
  await page.click('#ed-uts'); await page.waitForTimeout(100);
  assert.equal(await page.getAttribute('#ed-uts', 'aria-pressed'), 'true');
  assert.ok(await page.isDisabled('#ed-ut-weg-u1'), 'Unterthema mit Stunden kann nicht ins Archiv');
  await page.fill('#ed-ut-u2-lf', 'Neue Frage zwei?'); await page.waitForTimeout(250);
  assert.match(await page.innerText('.ed-liste'), /Neue Frage zwei\?/);
  assert.match(await page.innerText('#ed-ut-folie'), /Neue Frage zwei\?/);
  // Neues Unterthema ohne Kurzname sperrt das Speichern
  await page.click('#ed-ut-plus'); await page.waitForTimeout(100);
  await page.click('#ed-speichern'); await page.waitForTimeout(300);
  assert.match(await page.innerText('#ed-meld'), /Unterthema 5, Kurzname fehlt/);
  assert.equal((await page.evaluate(() => window.__writes)).length, 0);
  await page.fill('#ed-ut-u5-lf', 'Was kommt danach?'); await page.fill('#ed-ut-u5-kurz', 'Danach');
  // u3 hat keine Stunde: ins Archiv, dann zurück und wieder ins Archiv
  await page.click('#ed-ut-weg-u3'); await page.waitForTimeout(100);
  assert.match(await page.innerText('#ed-ut-archiv'), /Frage drei\?/);
  await page.click('#ed-ut-zurueck-u3'); await page.waitForTimeout(100);
  assert.match(await page.innerText('#ed-ut-archiv summary'), /\(0\)/);
  await page.click('#ed-ut-weg-u3'); await page.waitForTimeout(100);
  // u4 per Pfeiltaste ganz nach oben: Stunde 4 rückt in der Reihe nach vorn
  await page.focus('#g-ut-u4'); for (let i = 0; i < 2; i++) { await page.keyboard.press('ArrowUp'); await page.waitForTimeout(80); }
  assert.equal(await page.evaluate(() => document.activeElement.id), 'g-ut-u4');
  await page.screenshot({ path: out + '/ui-unterthemen.png', fullPage: true });
  await page.click('#ed-speichern'); await page.waitForTimeout(500);
  const w = await page.evaluate(() => window.__writes);
  assert.deepEqual(w.map((x) => x[0].replace(/\d{4}-.*Z$/, 'ZEIT')), ['faecher/test/reihen/r1/fassungen/ZEIT', 'faecher/test/reihen/r1']);
  const r = w[1][1];
  assert.deepEqual(r.unterthemen.map((u) => u.id), ['u4', 'u1', 'u2', 'u5']);
  assert.equal(r.unterthemen[2].leitfrage, 'Neue Frage zwei?'); assert.equal(r.unterthemen[2].titel, 'Zweites Unterthema');
  assert.deepEqual(r.unterthemen[3], { id: 'u5', leitfrage: 'Was kommt danach?', kurzname: 'Danach', ziele: [] });
  assert.deepEqual(r.unterthemenArchiv.map((u) => u.id), ['u3']);
  assert.deepEqual(r.stunden, ['s04', 's01', 's02', 's03']);
  assert.match(r.aenderungen.at(-1).text, /Unterthemen und Reihenfolge der Stunden/);
  assert.equal(w[0][1].dokument.unterthemen.length, 4);
  await page.waitForTimeout(300);
  assert.match(await page.textContent('#ed-zustand'), /Alles gespeichert/);
  // Die Prüfung der App kennt das Archiv und meldet keinen Fehler
  assert.deepEqual((await page.evaluate(() => UO.pruefeReihe(window.__writes[1][1], { fach: 'test' }))).filter((m) => m.level === 'fehler'), []);
  assert.deepEqual(fehler, []); await page.close();
});
// Tippen und sofort klicken: Der Klick darf nicht verloren gehen (Fehler aus Paket 6, behoben in 4a)
teile.push(async () => {
  const { page, fehler } = await seite(store, 'klick', 'editor', '2026-12-10');
  await page.setViewportSize({ width: 1280, height: 2000 }); await page.waitForTimeout(100);
  await page.fill('#ed-titel', 'Stunde eins neu'); await page.click('#ed-phase-plus'); await page.waitForTimeout(150);
  assert.equal(await page.locator('.ed-phase').count(), 3);
  assert.equal(await page.textContent('#ed-sname-s01'), 'Stunde eins neu');
  await page.fill('#ed-p2-soz', 'Gruppenarbeit'); await page.click('#ed-p1-plus'); await page.waitForTimeout(150);
  assert.equal(await page.locator('.ed-phase').nth(0).locator('.ed-auftrag').count(), 2);
  assert.match(await page.getAttribute('#ed-pname-p2 >> xpath=ancestor::li[1]', 'class'), /sz-gruppenarbeit/);
  await page.click('#ed-uts'); await page.fill('#ed-ut-u1-lf', 'Erste Frage?'); await page.click('#ed-ut-plus'); await page.waitForTimeout(150);
  assert.equal(await page.locator('.ed-ut').count(), 5);
  assert.deepEqual(fehler, []); await page.close();
});
// Paket 5: Tafelfolie im Editor, neue Felder frage, unterpunkte, stil, nur Schülerdaten, Englisch
teile.push(async () => {
  const { page, fehler } = await seite(store, 'tafel', 'editor', '2026-12-10');
  await page.setViewportSize({ width: 1280, height: 2000 }); await page.waitForTimeout(100);
  assert.equal(await page.locator('#ed-karten .ed-folie .tf').count(), 1);
  assert.equal(await page.locator('#ed-karten .ed-folie .tf-start').count(), 1);                                // Paket 13: Startfolie vorn
  assert.match(await page.textContent('#ed-karten .ed-folie .tf-st-thema'), /Stunde 1/);
  await page.fill('#ed-frage', 'Was prüfen wir heute?'); await page.waitForTimeout(250);
  assert.match(await page.textContent('#ed-karten .ed-folie .tf-st-frage small'), /Unsere Frage heute/);
  assert.match(await page.textContent('#ed-karten .ed-folie .tf-st-frage q'), /Was prüfen wir heute\?/);
  assert.match(await page.textContent('#ed-karten .ed-folie .tf-datum'), /10\.12\.2026/);
  await page.click('#ed-p2-a2-up'); await page.fill('#ed-p2-a2-up', 'erstens\n\nzweitens'); await page.selectOption('#ed-p2-a2-stil', 'num'); await page.waitForTimeout(250);
  assert.match(await page.textContent('#ed-karten .ed-folie .tf-titel'), /Arbeit/);                              // Fokus in Phase 2 zeigt Phase 2
  assert.match(await page.textContent('#ed-karten .ed-folie q.tf-fusstext'), /Was prüfen wir heute\?/);          // Paket 13: Frage rechts in der Fußzeile
  assert.equal(await page.locator('#ed-karten .ed-folie .tf-aufgaben > li').count(), 2);
  assert.equal(await page.locator('#ed-karten .ed-folie .tf-unter.num li').count(), 2);
  assert.equal((await page.textContent('#ed-karten .ed-folie .tf-meta')).trim(), 'Partnerarbeit', 'Paket 14: keine Minuten auf der Folie');
  const folText = await page.textContent('#ed-karten .ed-folie .tf');
  assert.doesNotMatch(folText, /EH \d/);                                                                 // kein Erwartungshorizont auf der Tafel
  assert.match(await page.textContent('#ed-karten .ed-folie .tf-fuss .tf-ut'), /Frage eins\?/);
  assert.equal(await page.locator('#ed-karten .ed-folie .tf-frage, #ed-karten .ed-folie .tf-ziel').count(), 0);           // Inhaltsfolie ohne Frage und Ziel
  assert.equal(await page.locator('#ed-karten .ed-folie svg.rs').count(), 1);
  assert.equal(await page.locator('#ed-karten .ed-folie .tf-syms svg').count(), 2);                              // Symbol edit je Auftrag
  await page.click('#ed-fol-p1'); await page.waitForTimeout(100); await page.click('#ed-folf-aufgaben'); await page.waitForTimeout(100);   // Phase 1 beginnt mit der Startfolie
  assert.match(await page.textContent('#ed-karten .ed-folie .tf-titel'), /Einstieg/);
  await page.focus('#ed-p2-a2-stil'); await page.selectOption('#ed-p2-a2-stil', 'punkt'); await page.waitForTimeout(250);   // Fokus in Phase 2 holt ihre Folie zurück
  assert.equal(await page.locator('#ed-karten .ed-folie ul.tf-unter.punkt li').count(), 2);
  assert.ok(await page.isHidden('#ed-voll'));
  await page.click('#ed-p2-a2-up'); await page.fill('#ed-p2-a2-up', Array.from({ length: 14 }, (_, i) => 'Punkt ' + (i + 1)).join('\n')); await page.locator('#ed-voll').waitFor({ state: 'visible', timeout: 15000 });
  assert.ok(await page.isVisible('#ed-voll'));                                                          // volle Folie wird gemeldet
  await page.fill('#ed-p2-a2-up', 'erstens\nzweitens'); await page.waitForTimeout(300);
  assert.ok(await page.isHidden('#ed-voll'));
  await page.click('#ed-gross'); await page.waitForTimeout(150);
  assert.ok(await page.isVisible('dialog.tf-voll .tf'));
  await page.screenshot({ path: out + '/ui-tafel-gross.png' });
  await page.click('#tf-zu'); await page.waitForTimeout(100);
  assert.equal(await page.locator('dialog.tf-voll').count(), 0);
  await page.screenshot({ path: out + '/ui-tafel-editor.png' });
  await page.click('#ed-speichern'); await page.waitForTimeout(300);
  await page.click('#ed-vw-s01-p2-korr'); await page.click('#ed-var-ok'); await page.waitForTimeout(300);
  const w = await page.evaluate(() => window.__writes);
  const st = w.find(([p]) => p === 'faecher/test/reihen/r1/stunden/s01')[1];
  assert.equal(st.frage, 'Was prüfen wir heute?');
  const a2 = st.phasen.find((p) => p.id === 'p2').auftraege.find((a) => a.id === 'a2');
  assert.deepEqual(a2.unterpunkte, ['erstens', 'zweitens']); assert.equal(a2.stil, 'punkt');
  assert.equal(st.phasen.find((p) => p.id === 'p1').auftraege[0].unterpunkte, undefined);             // leere Felder werden nicht gespeichert
  assert.deepEqual(fehler, []); await page.close();
  // Englisch: Beschriftungen und Sozialform auf Englisch, Datum englisch
  const en = { ...store, 'faecher/test': { ...store['faecher/test'], sprache: 'en', farbe: '#F2C230' } };
  const e = await seite(en, 'tafel-en', 'editor', '2026-12-10');
  await e.page.click('#ed-fol-p2'); await e.page.waitForTimeout(100);
  assert.equal((await e.page.textContent('#ed-karten .ed-folie .tf-meta')).trim(), 'Pair work');
  assert.match(await e.page.textContent('#ed-karten .ed-folie .tf-datum'), /December 10th, 2026/);
  assert.doesNotMatch(await e.page.textContent('#ed-karten .ed-folie .tf-fuss'), /We are asking/);
  await e.page.click('#ed-fol-p1'); await e.page.waitForTimeout(100);
  assert.match(await e.page.textContent('#ed-karten .ed-folie .tf-ziel b'), /Today's goal/);
  assert.match(await e.page.textContent('#ed-karten .ed-folie .tf-st-einheit small'), /Unit/);
  await e.page.screenshot({ path: out + '/ui-tafel-en.png' });
  assert.deepEqual(e.fehler, []); await e.page.close();
});
// Paket 4b: Baukasten, Varianten je Phase, Wechsel, Archiv, Auftrag holen, Phasenarchiv, Nutzung aus dem Logbuch
teile.push(async () => {
  const mitLog = { ...store, 'faecher/test/laeufe/l1/stunden/2026-12-01': { schemaVersion: 2, datum: '2026-12-01', stundeId: 's01' } };
  const { page, fehler } = await seite(mitLog, 'baukasten', 'editor', '2026-12-10');
  await page.setViewportSize({ width: 1280, height: 2400 }); await page.waitForTimeout(100);
  const w = () => page.evaluate(() => window.__writes);
  assert.match(await page.textContent('#ed-p2-vm'), /^v1$/);
  assert.match(await page.textContent('#ed-var-p2 summary'), /Varianten \(1\).*01\.12\.2026 \(vermutlich\)/);
  // Ändern und als neue Variante mit Namen speichern
  await page.fill('#ed-p2-a2-text', 'Mit Rollenkarten arbeiten'); await page.waitForTimeout(200);
  await page.click('#ed-speichern'); await page.waitForTimeout(300);
  assert.match(await page.textContent('#ed-varwahl legend'), /Stunde 1, Phase 2 \(Arbeit, v1\)/);
  await page.fill('#ed-vw-s01-p2-name', 'mit Rollenkarten');
  await page.screenshot({ path: out + '/ui-baukasten-wahl.png' });
  await page.click('#ed-var-ok'); await page.waitForTimeout(500);
  let pf = (await w()).map((x) => x[0].replace(/\d{4}-.*Z$/, 'ZEIT'));
  const V = 'faecher/test/reihen/r1/stunden/s01/varianten/';
  assert.deepEqual(pf, ['faecher/test/reihen/r1/stunden/s01/fassungen/ZEIT', V + 'p2-v1', V + 'p2-v2', 'faecher/test/reihen/r1/stunden/s01']);
  const ww = await w();
  assert.equal(ww[1][1].phase.auftraege[0].text, 'Auftrag 2'); assert.equal(ww[2][1].name, 'mit Rollenkarten');
  assert.equal(ww[3][1].phasen[1].variante, 'v2'); assert.equal(ww[3][1].phasen[0].variante, undefined);
  await page.waitForTimeout(200);
  assert.match(await page.textContent('#ed-p2-vm'), /^v2$/);
  assert.match(await page.textContent('#ed-zustand'), /Alles gespeichert/);
  // Zurück auf v1: reiner Wechsel, keine Rückfrage, keine neue Variante
  await page.click('#ed-var-p2 > summary'); await page.waitForTimeout(100);
  assert.match(await page.textContent('#ed-var-p2-v2'), /v2: mit Rollenkarten\s*aktiv/);
  assert.match(await page.textContent('#ed-var-p2-v1'), /Lief mit: .*01\.12\.2026 \(vermutlich\)/);
  await page.click('#ed-var-p2-v1-sehen'); await page.waitForTimeout(150);
  assert.match(await page.textContent('dialog.tf-voll .tf'), /Auftrag 2/);
  await page.click('#tf-zu'); await page.waitForTimeout(100);
  await page.click('#ed-var-p2-v1-aktiv'); await page.waitForTimeout(200);
  assert.equal(await page.inputValue('#ed-p2-a2-text'), 'Auftrag 2'); assert.match(await page.textContent('#ed-p2-vm'), /^v1$/);
  await page.screenshot({ path: out + '/ui-baukasten-varianten.png' });
  let n0 = (await w()).length;
  await page.click('#ed-speichern'); await page.waitForTimeout(500);
  assert.equal(await page.locator('#ed-varwahl').count(), 0);
  pf = (await w()).slice(n0).map((x) => x[0].replace(/\d{4}-.*Z$/, 'ZEIT'));
  assert.deepEqual(pf, ['faecher/test/reihen/r1/stunden/s01/fassungen/ZEIT', 'faecher/test/reihen/r1/stunden/s01']);
  assert.equal((await w()).at(-1)[1].phasen[1].variante, 'v1');
  // v2 archivieren und zurückholen
  await page.waitForTimeout(200);
  if (!(await page.isVisible('#ed-var-p2-v2-archiv'))) await page.click('#ed-var-p2 > summary');
  await page.click('#ed-var-p2-v2-archiv'); await page.waitForTimeout(300);
  assert.equal((await w()).at(-1)[0], V + 'p2-v2'); assert.equal((await w()).at(-1)[1].archiviert, true);
  assert.match(await page.textContent('#ed-var-p2 summary'), /Varianten \(1\)/);
  assert.match(await page.textContent('#ed-var-p2'), /Archiv \(1\)/);
  // Auftrag holen: aus der archivierten Variante anstelle von Auftrag 1, aus einer anderen Stunde am Ende
  await page.click('#ed-p2-holen'); await page.waitForTimeout(150);
  assert.match(await page.textContent('#ed-holen-p2 h4'), /Variante v2: mit Rollenkarten \(Archiv\)/);
  await page.selectOption('#ed-holen-ziel', '0'); await page.click('#ed-holen-0-0'); await page.waitForTimeout(200);
  let ids = await page.evaluate(() => [...document.querySelectorAll('.ed-phase')][1].querySelectorAll('.ed-auftrag').length);
  assert.equal(ids, 2);
  assert.equal(await page.inputValue('#ed-p2-a4-text'), 'Mit Rollenkarten arbeiten');            // neue ID, Erwartungshorizont mit
  assert.equal(await page.inputValue('#ed-p2-a4-eh'), 'EH 2');
  await page.click('#ed-p1-holen'); await page.waitForTimeout(150);
  assert.match(await page.textContent('#ed-holen-p1 h4'), /^Stunde 2/);
  await page.click('#ed-holen-0-0'); await page.waitForTimeout(200);
  assert.equal(await page.locator('[id^="ed-p1-a"][id$="-text"]').count(), 2);
  // Phase ins Archiv und zurück
  await page.click('#ed-p1-archiv'); await page.waitForTimeout(150);
  assert.equal(await page.locator('.ed-phase').count(), 1);
  assert.match(await page.textContent('#ed-parchiv summary'), /Archivierte Phasen \(1\)/);
  await page.click('#ed-parchiv summary'); await page.click('#ed-parchiv-p1'); await page.waitForTimeout(150);
  assert.deepEqual(await page.evaluate(() => [...document.querySelectorAll('.ed-griff[id^="g-phase-"]')].map((g) => g.id)), ['g-phase-p2', 'g-phase-p1']);
  await page.click('#ed-p1-archiv'); await page.waitForTimeout(150);
  // Speichern: beide geänderten Phasen fragen; p2 korrigieren (v1 hat ein Dokument), p1 ist archiviert und fragt nicht
  n0 = (await w()).length;
  await page.click('#ed-speichern'); await page.waitForTimeout(300);
  assert.equal(await page.locator('#ed-varwahl fieldset').count(), 1);
  await page.click('#ed-vw-s01-p2-korr'); await page.click('#ed-var-ok'); await page.waitForTimeout(500);
  const neu = (await w()).slice(n0);
  pf = neu.map((x) => x[0].replace(/\d{4}-.*Z$/, 'ZEIT'));
  assert.deepEqual(pf, ['faecher/test/reihen/r1/stunden/s01/fassungen/ZEIT', V + 'p2-v1', 'faecher/test/reihen/r1/stunden/s01']);
  assert.ok(neu[1][1].geaendert); assert.equal(neu[1][1].phase.auftraege[0].text, 'Mit Rollenkarten arbeiten');
  const st = neu[2][1];
  assert.deepEqual(st.phasen.map((p) => p.id), ['p2']); assert.deepEqual(st.phasenArchiv.map((p) => p.id), ['p1']);
  assert.equal(st.phasenArchiv[0].auftraege.length, 2);
  await page.setViewportSize({ width: 400, height: 900 }); await page.waitForTimeout(200);
  await page.screenshot({ path: out + '/ui-baukasten-400.png' });
  assert.deepEqual(fehler, []); await page.close();
  // Paket 26 D: zwei Varianten nebeneinander, Notiz, und Wechsel im Fenster der Stunde
  {
    const S1 = 'faecher/test/reihen/r1/stunden/s01', alt = store[S1].phasen[1], v2 = { ...alt, minuten: 12, auftraege: alt.auftraege.map((a, i) => i ? a : { ...a, text: 'Auftrag 2 mit Rollenkarten' }) };
    const doc = (v, phase, mehr) => ({ schemaVersion: 2, phaseId: 'p2', variante: v, erstellt: '2026-12-0' + v.slice(1) + 'T10:00:00.000Z', quelle: 'Test', phase, ...mehr });
    const mitVar = { ...mitLog, [V + 'p2-v1']: doc('v1', alt), [V + 'p2-v2']: doc('v2', v2, { name: 'mit Rollenkarten', warum: 'mehr Bewegung' }), [V + 'p2-v4']: doc('v4', v2, { archiviert: true }) };
    const e = await seite(JSON.parse(JSON.stringify(mitVar)), 'vergleich', 'editor', '2026-12-10'), ew = () => e.page.evaluate(() => window.__writes);
    await e.page.click('#ed-fol-p2').catch(() => {}); if (!(await e.page.isVisible('#ed-var-p2-vergleich'))) await e.page.click('#ed-var-p2 > summary');
    await e.page.click('#ed-var-p2-vergleich'); await e.page.waitForSelector('#vergleich-dialog[open]');
    assert.equal(await e.page.inputValue('#vg-l'), 'v1'); assert.equal(await e.page.inputValue('#vg-r'), 'v2', 'die neueste, die nicht im Archiv liegt');
    assert.match(await e.page.textContent('#vg-zahl'), /^2 Unterschiede/); assert.deepEqual(await e.page.locator('#vg-zeilen h3').allTextContents(), ['Minuten', 'Auftrag 1']);
    assert.match(await e.page.textContent('.vg-zeile:has(h3:text-is("Auftrag 1")) .vg-r mark'), /mit Rollenkarten/); assert.match(await e.page.textContent('#vg-info-r'), /Warum: mehr Bewegung/); assert.match(await e.page.textContent('#vg-info-l'), /01\.12\.2026/);
    await e.page.check('#vg-alles'); assert.ok(await e.page.locator('#vg-zeilen h3').count() > 2, 'auch Gleiches'); await e.page.uncheck('#vg-alles');
    await e.page.screenshot({ path: out + '/p26d-vergleich.png' });
    await e.page.setViewportSize({ width: 390, height: 844 }); await e.page.waitForTimeout(150);
    const oben = await e.page.locator('.vg-zeile .vg-l').first().boundingBox(), unten = await e.page.locator('.vg-zeile .vg-r').first().boundingBox(); assert.ok(unten.y >= oben.y + oben.height - 1, 'am Handy untereinander');
    assert.ok(await e.page.evaluate(() => { const d = document.getElementById('vergleich-dialog'); return d.scrollWidth <= d.clientWidth + 1; }), 'kein Querrollen'); await e.page.screenshot({ path: out + '/p26d-vergleich-390.png' }); await e.page.setViewportSize({ width: 1280, height: 900 });
    await e.page.selectOption('#vg-r', 'v4'); assert.equal(await e.page.locator('#vg-nehmen-v4').count(), 0, 'aus dem Archiv erst zurückholen'); await e.page.selectOption('#vg-r', 'v1'); assert.match(await e.page.textContent('#vg-zahl'), /dieselbe Variante/); await e.page.selectOption('#vg-r', 'v2');
    await e.page.fill('#vg-warum', 'Klasse braucht mehr Zeit'); await e.page.click('#vg-nehmen-v2'); await e.page.waitForTimeout(300);
    assert.equal(await e.page.locator('#vergleich-dialog').count(), 0); assert.match(await e.page.textContent('#ed-p2-vm'), /^v2$/); assert.equal(await e.page.inputValue('#ed-var-p2-v2-warum'), 'Klasse braucht mehr Zeit');
    await e.page.click('#ed-speichern'); await e.page.waitForTimeout(500); const el = await ew(); assert.equal(el.find((x) => x[0] === V + 'p2-v2')[1].warum, 'Klasse braucht mehr Zeit'); assert.equal(el.at(-1)[1].phasen[1].variante, 'v2'); assert.ok(!el.some((x) => /p2-v[35]$/.test(x[0])), 'reiner Wechsel, keine neue Variante');
    assert.deepEqual(e.fehler, []); await e.page.close();
    // Eine vergangene Stunde zeigt nur, welche Variante lief.
    const g = await seite(JSON.parse(JSON.stringify(mitVar)), 'vergleich-gestern', 'heute', '2026-12-10');
    await g.page.locator('.sp button.std').filter({ hasText: 'Stunde 1' }).first().click(); await g.page.waitForSelector('#sd-stunde'); await g.page.click('#sd-ph-p2'); await g.page.waitForTimeout(400); assert.equal(await g.page.locator('#sd-fassung').count(), 0, 'gestern: kein Wechsel');
    assert.deepEqual(g.fehler, []); await g.page.close();
    // Heute: Fenster der Stunde. Wechsel schreibt Fassung, dann Stunde.
    const LL = 'faecher/test/laeufe/l1', h = await seite(JSON.parse(JSON.stringify({ ...mitVar, [LL]: { ...store[LL], position: { ...store[LL].position, stundeId: 's01', phaseId: 'p1' } } })), 'vergleich-heute', 'heute', '2026-12-10'), hw = () => h.page.evaluate(() => window.__writes);
    await h.page.locator('.sp button.std').filter({ hasText: 'Heute' }).first().click(); await h.page.waitForSelector('#sd-stunde'); await h.page.click('#sd-ph-p2'); await h.page.waitForSelector('#sd-fassung');
    assert.match(await h.page.textContent('.un-phasekopf h3'), /^2\. /, 'Nummer ist der Platz in der Stunde'); assert.match(await h.page.textContent('#sd-fassung'), /Variante v1/); await h.page.screenshot({ path: out + '/p26d-fenster.png' });
    await h.page.click('#sd-ph-p1'); assert.equal(await h.page.locator('#sd-fassung').count(), 0, 'nur eine Variante: kein Knopf'); await h.page.click('#sd-ph-p2');
    await h.page.click('#sd-fassung'); await h.page.fill('#vg-warum', 'heute nur 45 Minuten'); await h.page.click('#vg-nehmen-v2'); await h.page.waitForFunction(() => /Variante v2/.test((document.getElementById('sd-fassung') || {}).textContent || ''));
    const hl = (await hw()).filter((x) => x[0].startsWith(S1)).map((x) => [x[0].replace(/\d{4}-.*Z$/, 'ZEIT'), x[1]]); assert.deepEqual(hl.map((x) => x[0]), [S1 + '/fassungen/ZEIT', S1, V + 'p2-v2']);
    assert.equal(hl[1][1].phasen[1].variante, 'v2'); assert.equal(hl[1][1].phasen[1].minuten, 12); assert.deepEqual(hl[1][1].phasen[0], store[S1].phasen[0], 'andere Phasen unverändert'); assert.equal(hl[2][1].warum, 'heute nur 45 Minuten'); assert.match(await h.page.textContent('#sd-stunde'), /mit Rollenkarten/);
    assert.deepEqual(h.fehler, []); await h.page.close();
  }
  // Stundendialog zeigt, wann die Variante schon lief
  const d = await seite({ ...mitLog, 'faecher/test/reihen/r1/stunden/s01': { ...store['faecher/test/reihen/r1/stunden/s01'], phasen: store['faecher/test/reihen/r1/stunden/s01'].phasen.map((p) => p.id === 'p2' ? { ...p, variante: 'v2' } : p) } }, 'dlg-var', 'heute', '2026-12-10');
  const knopf = d.page.locator('.sp button.std').filter({ hasText: 'Stunde 1' });
  if (await knopf.count()) {
    await knopf.first().click(); await d.page.waitForTimeout(200);
    let t = await d.page.textContent('#stunden-dialog');
    await d.page.click('#sd-ph-p2'); t += await d.page.textContent('#stunden-dialog');
    assert.match(t, /Variante v2/); assert.match(t, /lief schon mit .*01\.12\.2026 \(vermutlich\)/);
  } else console.log('Hinweis: Stunde 1 im Dashboard nicht sichtbar, Dialogprüfung übersprungen');
  assert.deepEqual(d.fehler, []); await d.page.close();
});

// Paket 7: Diese Einheit unterrichten. Lehreransicht, Abhaken, Phase, Abweichung, Timer, frühere Folie, Abschluss,
// Tafel aus live/tafel (nur Schülerdaten), Hinweis im zweiten Fenster, offene Aufträge in der nächsten Stunde.
teile.push(async () => {
  const warte = (ms) => new Promise((r) => setTimeout(r, ms));
  const anwenden = (basis, writes) => { const s = { ...basis }; for (const [pp, v] of writes) { if (v === null) delete s[pp]; else s[pp] = v; } return s; };
  const u = await seite(store2, 'unterricht', 'heute', '2026-12-10');
  const pg = u.page;
  await pg.click('#unt-test-g1'); await pg.waitForTimeout(300);
  assert.match(pg.url(), /#unterricht$/);
  assert.match(await pg.textContent('.un-kopf h2'), /Stunde 2/);
  assert.equal(await pg.locator('#un-los').count(), 0, 'Paket 28: am Unterrichtstag startet die Stunde mit dem Klick');
  await pg.waitForTimeout(1200);
  let w = await pg.evaluate(() => window.__writes);
  const letzte = (pp) => w.filter((x) => x[0] === pp).pop();
  const LOG = 'faecher/test/laeufe/l1/stunden/2026-12-10';
  assert.equal(letzte(LOG), undefined, 'Paket 36: Öffnen allein schreibt nichts ins Logbuch');
  assert.equal(letzte('live/tafel')[1].aktiv, true); assert.equal(letzte('live/tafel')[1].phaseId, 'p1');
  // Abhaken und Phase weiter
  await pg.click('#un-a-a1-erledigt'); await pg.waitForTimeout(200);
  assert.equal(await pg.getAttribute('#un-a-a1-erledigt', 'aria-pressed'), 'true');
  assert.equal(await pg.locator('.un-links .tf-start').count(), 1, 'Paket 13: die Stunde beginnt mit der Startfolie');
  await pg.click('#un-weiter'); await pg.waitForTimeout(300);                                            // Startfolie -> Aufgaben der Phase 1
  assert.equal(await pg.locator('.un-links .tf-start').count(), 0);
  await pg.click('#un-weiter'); await pg.waitForTimeout(1300);
  w = await pg.evaluate(() => window.__writes);
  assert.equal(letzte(LOG)[1].stundeId, 's02'); assert.deepEqual(letzte(LOG)[1].varianten, { p1: 'v1', p2: 'v1' });
  assert.deepEqual(letzte(LOG)[1].auftraege, { a1: 'erledigt' });
  assert.deepEqual(letzte('faecher/test/laeufe/l1')[1].position, { stundeId: 's02', phaseId: 'p2' });
  assert.equal(letzte('live/tafel')[1].phaseId, 'p2');
  assert.match(await pg.textContent('.un-rechts'), /EH 2/, 'Erwartungshorizont in der Lehreransicht');
  // Abweichung nur für heute
  await pg.click('#un-abw-a2-start'); await pg.waitForTimeout(150);
  await pg.fill('#un-abw-a2', 'Auftrag 2, heute kürzer'); await pg.click('#un-abw-ok-a2'); await pg.waitForTimeout(1000);
  w = await pg.evaluate(() => window.__writes);
  const L = letzte('live/tafel')[1];
  assert.deepEqual(L.abweichungen, [{ ziel: { typ: 'auftrag', id: 'a2' }, neu: 'Auftrag 2, heute kürzer' }]);
  assert.doesNotMatch(JSON.stringify(L), /EH \d|erwartungshorizont|notiz|gedanken/i, 'live/tafel ohne Lehrerdaten');
  assert.equal(letzte(LOG)[1].abweichungen.length, 1);
  assert.equal(w.filter((x) => x[0].startsWith('faecher/test/reihen/')).length, 0, 'Plan bleibt unberührt');
  assert.match(await pg.textContent('.un-links .tf'), /heute kürzer/);
  assert.match(await pg.textContent('.un-rechts'), /nur heute geändert, im Plan: Auftrag 2/);
  // Timer und frühere Folie
  await pg.click('#un-timer-3'); await pg.waitForTimeout(300);
  w = await pg.evaluate(() => window.__writes);
  assert.ok(letzte('live/timer')[1].ende > 0);
  assert.equal(await pg.locator('.un-links .tf .timer').count(), 1);
  await pg.screenshot({ path: out + '/ui-unterricht.png', fullPage: true });
  const storeTafel = anwenden(store2, w);
  await pg.click('#un-suchen'); await pg.waitForTimeout(200);
  await pg.selectOption('#su-stunde', 's01'); await pg.waitForTimeout(100);
  await pg.click('#su-p2-aufgaben'); await pg.waitForTimeout(400);
  w = await pg.evaluate(() => window.__writes);
  assert.deepEqual([letzte('live/tafel')[1].ansicht, letzte('live/tafel')[1].frueher], ['frueher', { reiheId: 'r1', sid: 's01', phaseId: 'p2', folieId: 'aufgaben' }]);
  assert.match(await pg.textContent('.un-links .tf'), /Auftrag 3/);
  await pg.click('#un-tafel-zurueck'); await pg.waitForTimeout(300);
  await pg.click('#un-timer-stopp'); await pg.waitForTimeout(200);
  // Abschluss: a2 nicht markiert -> offen, Position auf die nächste Stunde, Tafel aus
  await pg.click('#un-abschluss'); await pg.waitForTimeout(200);
  assert.match(await pg.textContent('#abschluss-dialog'), /1\s*erledigt/);
  assert.equal(await pg.isChecked('#ab-naechste'), true);
  await pg.fill('#ab-notiz', 'lief gut'); await pg.click('#ab-ok'); await pg.waitForTimeout(800);
  w = await pg.evaluate(() => window.__writes);
  assert.deepEqual(letzte(LOG)[1].auftraege, { a1: 'erledigt', a2: 'offen' });
  assert.equal(letzte(LOG)[1].abgeschlossen, true); assert.equal(letzte(LOG)[1].notiz, 'lief gut');
  assert.deepEqual(letzte('faecher/test/laeufe/l1')[1].position, { stundeId: 's03', phaseId: 'p1' });
  assert.equal(letzte('live/tafel')[1].aktiv, false);
  assert.match(pg.url(), /#heute$/);
  const nachher = anwenden(store2, w);
  assert.deepEqual(u.fehler, []); await pg.close();

  // Tafel im zweiten Fenster: zeigt live/tafel, ohne Erwartungshorizont, folgt einer Änderung
  storeTafel['live/tafel'] = { ...storeTafel['live/tafel'], von: 'anderes-fenster', t: Date.now() };
  const ta = await seite(storeTafel, 'tafel', 'tafel', '2026-12-10');
  assert.equal(await ta.page.locator('header').isVisible(), false, 'Kopf der App ist auf der Tafel weg');
  const tt = await ta.page.textContent('#tafel');
  assert.match(tt, /heute kürzer/); assert.doesNotMatch(tt, /EH \d/);
  assert.equal(await ta.page.locator('#tafel .timer').count(), 1, 'Timer auf der Tafel');
  await ta.page.screenshot({ path: out + '/ui-tafel.png' });
  await ta.page.evaluate(async () => { const db = await window.claude.use('db'); const r = await db.doc('live/tafel').get(); await db.doc('live/tafel').set({ ...r.data(), phaseId: 'p1', t: Date.now() + 5 }); });
  await ta.page.waitForTimeout(400);
  assert.match(await ta.page.textContent('#tafel .tf-aufgaben'), /Auftrag 1/);
  const wt = await ta.page.evaluate(() => window.__writes);
  assert.ok(wt.some((x) => x[0] === 'live/tafel-da'), 'Tafel quittiert über die Datenbank');
  // Seit Paket 48 zeigt die kleine Uhr nur die Zeit, ein Tipp darauf öffnet die Knöpfe
  assert.equal(await ta.page.locator('#tf-timer-pause').count(), 0); await ta.page.click('#tf-timer-auf'); await ta.page.click('#tf-timer-pause'); await ta.page.waitForTimeout(200);
  assert.ok((await ta.page.evaluate(() => window.__writes)).some((x) => x[0] === 'live/timer' && x[1].rest > 0), 'Timer von der Tafel anhalten');
  // Paket 26 E: große Uhr an der Tafel, von beiden Seiten
  const tim = () => ta.page.evaluate(() => window.__writes.filter((x) => x[0] === 'live/timer').at(-1)[1]);
  await ta.page.click('#tf-timer-gross'); await ta.page.waitForTimeout(200); assert.equal((await tim()).gross, true); assert.ok((await tim()).rest > 0, 'bleibt angehalten');
  const uhrB = await ta.page.locator('.timer.gross').boundingBox(), knB = await ta.page.locator('#tf-timer-plus').boundingBox(); assert.ok(uhrB.width > 700 && knB.height > 44, 'groß genug für den Finger');
  await ta.page.screenshot({ path: out + '/p26e-uhr.png' }); const vorT = (await tim()).rest; await ta.page.click('#tf-timer-minus'); assert.equal((await tim()).rest, vorT - 60000); await ta.page.click('#tf-timer-plus'); await ta.page.click('#tf-timer-neu'); await ta.page.waitForTimeout(100);
  const neuT = await tim(); assert.ok(neuT.ende > Date.now() + neuT.dauer - 5000 && neuT.gross); await ta.page.click('#tf-timer-gross'); await ta.page.waitForTimeout(100); assert.equal(await ta.page.locator('.timer.gross').count(), 0);
  await ta.page.evaluate(async () => { const db = await window.claude.use('db'); await db.doc('live/timer').set({ schemaVersion: 2, ende: null, rest: 30000, dauer: 60000, gross: true, von: 'x', t: Date.now() + 50 }); }); await ta.page.waitForTimeout(300);
  assert.equal(await ta.page.textContent('.timer.gross [data-timer]'), '0:30'); assert.match(await ta.page.textContent('#tf-timer-pause'), /Weiter|Resume/); await ta.page.waitForTimeout(60); await ta.page.click('#tf-timer-minus'); assert.equal((await tim()).rest, 30000, 'unter einer Minute geht nichts mehr weg'); await ta.page.click('#tf-timer-weg'); await ta.page.waitForTimeout(100); assert.equal(await ta.page.locator('#tafel .timer').count(), 0);
  assert.deepEqual(ta.fehler, []); await ta.page.close();

  // Zweites Fenster auf dem Dashboard: Hinweis mit "Als Tafel zeigen"
  const zw = await seite(storeTafel, 'zweit', 'heute', '2026-12-10');
  assert.equal(await zw.page.locator('#als-tafel').count(), 1);
  await zw.page.click('#als-tafel'); await zw.page.waitForTimeout(300);
  assert.match(zw.page.url(), /#tafel$/); assert.equal(await zw.page.locator('#tafel .tf').count(), 1);
  assert.deepEqual(zw.fehler, []); await zw.page.close();

  // Nächste Stunde (Mi 16.12.): offener Auftrag steht vorn, nachholen schreibt nachgeholt
  const n = await seite(nachher, 'naechste', 'heute', '2026-12-16');
  assert.equal(await n.page.locator('#als-tafel').count(), 0, 'kein Hinweis nach dem Abschluss');
  await n.page.click('#unt-test-g1'); await n.page.waitForTimeout(300);
  assert.match(await n.page.textContent('.un-kopf h2'), /Stunde 3/);
  assert.match(await n.page.textContent('.un-offen'), /Noch offen von früher \(1\).*offen seit 10\.12\.2026.*Auftrag 2/s);
  await n.page.click('#un-n-s02-a2-erledigt'); await n.page.waitForTimeout(1100);
  const wn = await n.page.evaluate(() => window.__writes);
  const ln = wn.filter((x) => x[0] === 'faecher/test/laeufe/l1/stunden/2026-12-16').pop()[1];
  assert.deepEqual(ln.nachgeholt, { s02: { a2: 'erledigt' } }); assert.equal(ln.stundeId, 's03');
  await n.page.click('#un-offen-tafel'); await n.page.waitForTimeout(300);
  assert.match(await n.page.textContent('.un-links .tf'), /Noch offen von letzter Stunde.*Auftrag 2/s);
  await n.page.setViewportSize({ width: 400, height: 900 }); await n.page.waitForTimeout(200);
  assert.ok(await n.page.evaluate(() => document.documentElement.scrollWidth <= 410), 'Lehreransicht passt auf 400 px');
  await n.page.screenshot({ path: out + '/ui-unterricht-400.png', fullPage: true });
  assert.deepEqual(n.fehler, []); await n.page.close();

  // Aus der Reihenansicht: neuer Lauf für eine Gruppe ohne Lauf dieser Reihe
  const r = await seite(store2, 'reihe-unt', 'reihen', '2026-12-10');
  await r.page.click('#reihe-unterrichten'); await r.page.waitForTimeout(200);
  await r.page.selectOption('#ud-gruppe', 'g0'); await r.page.waitForTimeout(100);
  assert.match(await r.page.textContent('#ud-andere'), /beginnt die Reihe mit dieser Gruppe neu/);
  await r.page.click('#ud-ok'); await r.page.waitForTimeout(500);
  const wr = await r.page.evaluate(() => window.__writes);
  const neu = wr.find((x) => x[0] === 'faecher/test/laeufe/g0-r1');
  assert.ok(neu, 'Lauf angelegt'); assert.equal(neu[1].status, 'laufend'); assert.deepEqual(neu[1].position, { stundeId: 's01', phaseId: 'p1' });
  assert.match(r.page.url(), /#unterricht$/); assert.match(await r.page.textContent('.un-kopf h2'), /Stunde 1/);
  assert.deepEqual(r.fehler, []); await r.page.close();
});
// Paket 5b: feste Folien je Phase. Editor (anlegen, füllen, sortieren, entfernen, Exit-Erinnerung, speichern),
// Lehreransicht (Weiter durch die Folien der Phase, live/tafel mit folieId), Tafel zeigt die Folie.
teile.push(async () => {
  const { page, fehler } = await seite(store, 'folien', 'editor', '2026-12-10');
  await page.setViewportSize({ width: 1280, height: 3200 }); await page.waitForTimeout(100);
  const folgeVon = (pid) => page.evaluate((pid) => [...document.querySelectorAll('[data-phase-id="' + pid + '"] .ed-fol-item')].map((x) => x.dataset.folieId).filter((x) => x !== 'start'), pid);
  assert.equal(await page.locator('[data-phase-id="p1"] .ed-fol-item').first().getAttribute('data-folie-id'), 'start', 'Paket 13: Startfolie fest vorn in Phase 1');
  assert.equal(await page.locator('[data-phase-id="p2"] .ed-fol-start').count(), 0);
  assert.deepEqual(await folgeVon('p1'), ['aufgaben']);
  assert.ok(await page.isVisible('#ed-exit-fehlt'), 'Erinnerung: kein Exit Ticket');
  // Merkkasten in Phase 1
  await page.click('#ed-p1-fo-plus'); await page.click('#ed-p1-fo-neu-merk'); await page.waitForTimeout(200);
  assert.deepEqual(await folgeVon('p1'), ['aufgaben', 'f1']);
  await page.fill('#ed-p1-fo-f1-text', 'Wahrnehmung ist Konstruktion.'); await page.fill('#ed-p1-fo-f1-punkte', 'Sinne filtern\n\nGehirn ergänzt'); await page.waitForTimeout(250);
  assert.match(await page.textContent('#ed-karten .ed-folie .tf-merk'), /Merken.*Wahrnehmung ist Konstruktion\..*Sinne filtern.*Gehirn ergänzt/s);
  assert.equal(await page.locator('#ed-karten .ed-folie .tf-merk li').count(), 2);
  assert.equal(await page.getAttribute('#ed-folf-f1', 'aria-pressed'), 'true');
  await page.click('#ed-p1-fo-f1-hoch'); await page.waitForTimeout(150);
  assert.deepEqual(await folgeVon('p1'), ['f1', 'aufgaben'], 'Aufgabenfolie ist sortierbar');
  // Tabelle und Mindmap in Phase 2
  await page.click('#ed-fol-p2'); await page.waitForTimeout(100); await page.click('#ed-p2-fo-plus'); await page.click('#ed-p2-fo-neu-tabelle'); await page.waitForTimeout(200);
  await page.fill('#ed-p2-fo-f2-titel', 'Sinne im Vergleich'); await page.fill('#ed-p2-fo-f2-kopf', 'Sinn | Beispiel'); await page.fill('#ed-p2-fo-f2-zeilen', 'Sehen | Farbe\n | \n'); await page.waitForTimeout(250);
  assert.equal(await page.locator('#ed-karten .ed-folie .tf-tab th').count(), 2);
  assert.equal(await page.locator('#ed-karten .ed-folie .tf-tab tbody tr').count(), 2);
  assert.match(await page.textContent('#ed-karten .ed-folie .tf-titel'), /Sinne im Vergleich/);
  await page.click('#ed-fol-p2'); await page.waitForTimeout(100); await page.click('#ed-p2-fo-plus'); await page.click('#ed-p2-fo-neu-mindmap'); await page.waitForTimeout(200);
  await page.fill('#ed-p2-fo-f3-mitte', 'Ich'); await page.fill('#ed-p2-fo-f3-aeste', 'Familie\n- Eltern\n- Geschwister\nSchule\nFreunde\nVerein'); await page.waitForTimeout(250);
  assert.equal(await page.locator('#ed-karten .ed-folie .tf-mm-ast').count(), 5, '4 Äste und ein leerer zum Weiterschreiben');
  assert.equal(await page.locator('#ed-karten .ed-folie .tf-mm-ast li').count(), 2);
  assert.equal(await page.locator('#ed-karten .ed-folie .tf-mm line').count(), 5);
  await page.screenshot({ path: out + '/ui-folie-mindmap.png' });
  // Exit Ticket über die Erinnerung, landet in der letzten Phase
  await page.click('#ed-exit-plus'); await page.waitForTimeout(200);
  assert.equal(await page.locator('#ed-exit-fehlt').count(), 0);
  assert.deepEqual(await folgeVon('p2'), ['aufgaben', 'f2', 'f3', 'f4']);
  assert.equal(await page.locator('#ed-karten .ed-folie .tf-exit li').count(), 3);
  assert.match(await page.textContent('#ed-karten .ed-folie .tf-exit'), /3\s*Dinge, die ich heute gelernt habe/);
  await page.fill('#ed-p2-fo-f4-zeilen', '2 Dinge, die ich mitnehme\n1 Frage'); await page.waitForTimeout(250);
  assert.equal(await page.locator('#ed-karten .ed-folie .tf-exit li').count(), 2);
  // Titel und Advance Organizer in Phase 1, Titel wieder entfernen
  await page.click('#ed-fol-p1'); await page.waitForTimeout(100); await page.click('#ed-p1-fo-plus'); await page.click('#ed-p1-fo-neu-titel'); await page.waitForTimeout(200);
  assert.match(await page.textContent('#ed-karten .ed-folie .tf-tgross'), /Stunde 1.*TESTREIHE|Stunde 1/si);
  await page.click('#ed-p1-fo-plus'); await page.click('#ed-p1-fo-neu-ao'); await page.waitForTimeout(200);
  assert.equal(await page.locator('#ed-karten .ed-folie .tf-ao-weg li').count(), 4);
  assert.match(await page.textContent('#ed-karten .ed-folie .tf-ao'), /Testfrage\?.*I can test\./s);
  await page.click('#ed-p1-fo-f5-weg'); await page.waitForTimeout(150);
  assert.deepEqual(await folgeVon('p1'), ['f1', 'aufgaben', 'f6']);
  assert.match(await page.textContent('#ed-karten .ed-folie .tf-titel'), /Einstieg/, 'nach dem Entfernen zeigt die Vorschau die Folie davor');
  await page.click('#ed-folf-f6'); await page.waitForTimeout(100);
  assert.doesNotMatch(await page.textContent('#ed-karten .ed-folie'), /EH \d/);
  await page.click('#ed-gross'); await page.waitForTimeout(150);
  assert.ok(await page.isVisible('dialog.tf-voll .tf-ao'));
  await page.screenshot({ path: out + '/ui-folie-ao.png' });
  await page.click('#tf-zu'); await page.waitForTimeout(100);
  // Speichern
  await page.click('#ed-speichern'); await page.waitForTimeout(300);
  await page.click('#ed-vw-s01-p1-korr'); await page.click('#ed-vw-s01-p2-korr'); await page.click('#ed-var-ok'); await page.waitForTimeout(300);
  const w = await page.evaluate(() => window.__writes);
  const st = w.filter(([p]) => p === 'faecher/test/reihen/r1/stunden/s01').pop()[1];
  const [p1, p2] = st.phasen;
  assert.deepEqual(p1.folien.map((f) => f.typ), ['merk', 'aufgaben', 'ao']);
  assert.deepEqual(p1.folien[0].inhalt, { text: 'Wahrnehmung ist Konstruktion.', punkte: ['Sinne filtern', 'Gehirn ergänzt'] });
  assert.equal('inhalt' in p1.folien[1], false);
  assert.deepEqual(p2.folien.map((f) => f.id), ['aufgaben', 'f2', 'f3', 'f4']);
  assert.deepEqual(p2.folien[1].inhalt, { titel: 'Sinne im Vergleich', kopf: ['Sinn', 'Beispiel'], zeilen: [['Sehen', 'Farbe'], ['', '']] });
  assert.deepEqual(p2.folien[2].inhalt.aeste[0], { text: 'Familie', punkte: ['Eltern', 'Geschwister'] });
  assert.deepEqual(p2.folien[3].inhalt.zeilen, [{ zahl: 2, text: 'Dinge, die ich mitnehme' }, { zahl: 1, text: 'Frage' }]);
  assert.deepEqual(fehler, []); await page.close();
});
teile.push(async () => {
  const s02 = JSON.parse(JSON.stringify(store['faecher/test/reihen/r1/stunden/s02']));
  s02.phasen[0].folien = [{ id: 'aufgaben', typ: 'aufgaben' }, { id: 'f1', typ: 'merk', inhalt: { text: 'Merksatz eins' } }];
  s02.phasen[1].folien = [{ id: 'aufgaben', typ: 'aufgaben' }, { id: 'f2', typ: 'exit' }];
  const sf = { ...store2, 'faecher/test/reihen/r1/stunden/s02': s02 };
  const u = await seite(sf, 'unterricht-folien', 'heute', '2026-12-10');
  const pg = u.page;
  await pg.click('#unt-test-g1'); await pg.waitForTimeout(300);
  await pg.waitForTimeout(1200);
  const live = async () => (await pg.evaluate(() => window.__writes)).filter((x) => x[0] === 'live/tafel').pop()[1];
  assert.equal(await pg.getAttribute('#un-fo-start', 'aria-current'), 'step', 'Paket 13: erst die Startfolie');
  await pg.click('#un-fo-aufgaben'); await pg.waitForTimeout(300);
  assert.equal(await pg.getAttribute('#un-fo-aufgaben', 'aria-current'), 'step');
  assert.match(await pg.textContent('.un-naechste'), /Merksatz eins/, 'Danach zeigt die nächste Folie der Phase');
  await pg.click('#un-weiter'); await pg.waitForTimeout(1300);
  assert.deepEqual([(await live()).phaseId, (await live()).folieId], ['p1', 'f1']);
  assert.match(await pg.textContent('.un-links .tf'), /Merksatz eins/);
  assert.match(await pg.textContent('.un-links h3'), /Merkkasten" \(Folie 3 von 3\)/);
  assert.match(await pg.textContent('.un-rechts'), /Auftrag 1/, 'rechts bleiben die Aufträge der Phase');
  await pg.keyboard.press('ArrowRight'); await pg.waitForTimeout(1300);
  assert.deepEqual([(await live()).phaseId, (await live()).folieId], ['p2', 'aufgaben']);
  const w = await pg.evaluate(() => window.__writes);
  assert.deepEqual(w.filter((x) => x[0] === 'faecher/test/laeufe/l1').pop()[1].position, { stundeId: 's02', phaseId: 'p2' });
  await pg.click('#un-fo-f2'); await pg.waitForTimeout(400);
  assert.equal(await pg.locator('.un-links .tf-exit li').count(), 3);
  assert.ok(await pg.isDisabled('#un-weiter'), 'letzte Folie der Stunde');
  assert.match(await pg.textContent('.un-links'), /Letzte Folie der Stunde/);
  await pg.click('#un-suchen'); await pg.waitForTimeout(200);
  assert.equal(await pg.locator('#su-p1-f1').count(), 1, 'Folie suchen zeigt die Folien der Stunde');
  await pg.click('#su-zu'); await pg.waitForTimeout(100);
  await pg.screenshot({ path: out + '/ui-unterricht-folien.png', fullPage: true });
  await pg.keyboard.press('ArrowLeft'); await pg.waitForTimeout(400);
  assert.equal(await pg.getAttribute('#un-fo-aufgaben', 'aria-current'), 'step');
  await pg.click('#un-fo-f2'); await pg.waitForTimeout(1300);
  // Tafel im zweiten Fenster zeigt das Exit Ticket
  const st = { ...sf }; for (const [pp, v] of await pg.evaluate(() => window.__writes)) { if (v === null) delete st[pp]; else st[pp] = v; }
  st['live/tafel'] = { ...st['live/tafel'], von: 'anderes-fenster', t: Date.now() };
  assert.deepEqual(u.fehler, []); await pg.close();
  const ta = await seite(st, 'tafel-folien', 'tafel', '2026-12-10');
  assert.equal(await ta.page.locator('#tafel .tf-exit li').count(), 3);
  await ta.page.evaluate(async () => { const db = await window.claude.use('db'); const r = await db.doc('live/tafel').get(); await db.doc('live/tafel').set({ ...r.data(), phaseId: 'p1', folieId: 'f1', t: Date.now() + 5 }); });
  await ta.page.waitForTimeout(400);
  assert.match(await ta.page.textContent('#tafel .tf-merk'), /Merksatz eins/);
  await ta.page.screenshot({ path: out + '/ui-tafel-merk.png' });
  assert.deepEqual(ta.fehler, []); await ta.page.close();
});
// Paket 5c: Drei Stufen, Boxen als Folie und als Kasten am Auftrag, leere Folie, Bild mit Hochladen und Vollbild
teile.push(async () => {
  const { page, fehler } = await seite(store, 'folien5c', 'editor', '2026-12-10');
  await page.setViewportSize({ width: 1280, height: 3600 }); await page.waitForTimeout(100);
  const neu = async (typ) => { await page.click('#ed-p1-fo-plus'); await page.click('#ed-p1-fo-neu-' + typ); await page.waitForTimeout(200); };
  await neu('stufen');
  await page.fill('#ed-p1-fo-f1-k0-text', 'Nenne zwei Sinne.'); await page.fill('#ed-p1-fo-f1-k2-punkte', 'erstens\nzweitens'); await page.waitForTimeout(250);
  assert.deepEqual(await page.$$eval('#ed-karten .ed-folie .tf-stufe-kopf b', (l) => l.map((x) => x.textContent)), ['Basis', 'Standard', 'Experte']);
  assert.match(await page.textContent('#ed-karten .ed-folie .tf-stufen'), /Nenne zwei Sinne\..*erstens.*zweitens/s);
  await neu('box');
  await page.selectOption('#ed-p1-fo-f2-b0-art', 'hilfe'); await page.fill('#ed-p1-fo-f2-b0-text', 'Schau auf S. 14.'); await page.waitForTimeout(150);
  await page.click('#ed-p1-fo-f2-bplus'); await page.waitForTimeout(200);
  await page.selectOption('#ed-p1-fo-f2-b1-art', 'experte'); await page.fill('#ed-p1-fo-f2-b1-text', 'Vergleiche mit Kant.'); await page.waitForTimeout(250);
  assert.deepEqual(await page.$$eval('#ed-karten .ed-folie .tf-kasten', (l) => l.map((x) => x.dataset.art)), ['hilfe', 'experte']);
  assert.match(await page.textContent('#ed-karten .ed-folie .tf-boxen'), /Hilfe.*Schau auf S\. 14\..*Experte.*Vergleiche mit Kant\./s);
  assert.equal(await page.getAttribute('#ed-karten .ed-folie .tf-kasten[data-art="hilfe"] rect', 'stroke-dasharray'), '7 6');
  await page.click('#ed-p1-fo-f2-b0-weg'); await page.waitForTimeout(200);
  assert.deepEqual(await page.$$eval('#ed-karten .ed-folie .tf-kasten', (l) => l.map((x) => x.dataset.art)), ['experte']);
  await neu('leer');
  assert.equal(await page.locator('#ed-karten .ed-folie .tf-art-leer').count(), 1);
  await neu('bild');
  assert.match(await page.textContent('#ed-karten .ed-folie .tf'), /Noch kein Bild/);
  // Seit dem Bildwerkzeug öffnen PNG, JPEG und WebP erst den Dialog "Bild anpassen". Quelle: 40 x 20 Pixel.
  const png = Buffer.from(await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 40; c.height = 20; c.getContext('2d').fillRect(0, 0, 40, 20); return c.toDataURL('image/png').split(',')[1]; }), 'base64');
  await page.setInputFiles('#ed-p1-fo-f4-datei', { name: 'baum.png', mimeType: 'image/png', buffer: png }); await page.waitForSelector('dialog.bw[open]');
  await page.click('#bw-ok'); await page.waitForTimeout(200);
  assert.match(await page.textContent('#bw-status'), /geht in dieser Ansicht nicht/, 'ohne assets ein Hinweis');
  await page.click('#bw-abbr'); await page.waitForTimeout(150);
  assert.equal(await page.locator('dialog.bw').count(), 0);
  await page.evaluate(() => { window.__hoch = []; window.__assets = { upload: async (f) => { const b = await createImageBitmap(f); window.__hoch.push([f.name, f.type, b.width, b.height]); return { id: 'asset_t1', url: '', sizeBytes: f.size, contentType: f.type }; } }; });
  // Unverändert: die Originaldatei geht hoch
  await page.setInputFiles('#ed-p1-fo-f4-datei', { name: 'baum2.png', mimeType: 'image/png', buffer: png }); await page.waitForSelector('dialog.bw[open]');
  await page.screenshot({ path: out + '/bild-anpassen.png' });
  await page.click('#bw-ok'); await page.waitForTimeout(400);
  assert.deepEqual(await page.evaluate(() => window.__hoch), [['baum2.png', 'image/png', 40, 20]]);
  assert.equal(await page.locator('dialog.bw').count(), 0, 'nach dem Hochladen zu');
  // Gedreht: hochkant
  await page.setInputFiles('#ed-p1-fo-f4-datei', { name: 'baum2.png', mimeType: 'image/png', buffer: png }); await page.waitForSelector('dialog.bw[open]');
  await page.click('#bw-rechts'); await page.click('#bw-ok'); await page.waitForFunction(() => window.__hoch.length === 2); await page.waitForTimeout(500);
  assert.deepEqual((await page.evaluate(() => window.__hoch)).at(-1).slice(2), [20, 40]);
  assert.equal(await page.getAttribute('#ed-karten .ed-folie .tf-bildflaeche img', 'src'), '/_blob/asset_t1');
  assert.equal(await page.getAttribute('#ed-karten .ed-folie .tf-bildflaeche img', 'alt'), 'baum2');
  await page.check('#ed-p1-fo-f4-voll'); await page.waitForTimeout(250);
  assert.equal(await page.locator('#ed-karten .ed-folie .tf.tf-vollbild img').count(), 1);
  assert.equal(await page.locator('#ed-karten .ed-folie .tf.tf-vollbild .tf-fuss').count(), 0, 'Vollbild ohne Fußzeile');
  // Kasten an einem Auftrag
  await page.selectOption('#ed-p1-a1-kart', 'hilfe'); await page.waitForTimeout(200);
  await page.fill('#ed-p1-a1-ktext', 'Lies zuerst den Titel.'); await page.waitForTimeout(250);
  assert.match(await page.textContent('#ed-karten .ed-folie .tf-kaesten'), /Hilfe · zu 1\..*Lies zuerst den Titel\./s);
  assert.equal(await page.locator('#ed-karten .ed-folie .tf-mitkasten .tf-aufgaben').count(), 1);
  await page.screenshot({ path: out + '/ui-folie-kasten.png' });
  await page.click('#ed-speichern'); await page.waitForTimeout(300);
  await page.click('#ed-vw-s01-p1-korr'); await page.click('#ed-var-ok'); await page.waitForTimeout(300);
  const st = (await page.evaluate(() => window.__writes)).filter(([p]) => p === 'faecher/test/reihen/r1/stunden/s01').pop()[1];
  const p1 = st.phasen[0];
  assert.deepEqual(p1.folien.map((f) => f.typ), ['aufgaben', 'stufen', 'box', 'leer', 'bild']);
  assert.deepEqual(p1.folien[1].inhalt.karten, [{ text: 'Nenne zwei Sinne.' }, { text: '' }, { text: '', punkte: ['erstens', 'zweitens'] }]);
  assert.deepEqual(p1.folien[2].inhalt.boxen, [{ art: 'experte', text: 'Vergleiche mit Kant.' }]);
  assert.deepEqual(p1.folien[4].inhalt, { assetId: 'asset_t1', alt: 'baum2', vollbild: true });
  assert.deepEqual(p1.auftraege[0].kasten, { art: 'hilfe', text: 'Lies zuerst den Titel.' });
  assert.deepEqual(fehler.filter((x) => !/_blob|ERR_FILE_NOT_FOUND|Failed to load resource/.test(x)), []); await page.close();
});
// Paket 28: Auf der Folie schreiben, von selbst speichern, Rückgängig nach dem Speichern, Rückfrage nur bei schon gelaufenen Phasen
teile.push(async () => {
  const S1 = 'faecher/test/reihen/r1/stunden/s01';
  const { page, fehler } = await seite(store, 'folie-schreiben', 'editor', '2026-12-10', 1280, true);
  const w = async (re) => (await page.evaluate(() => window.__writes)).filter(([p]) => re.test(p));
  assert.equal(await page.locator('li.ed-phase').count(), 1, 'eine Phase offen');
  await page.click('#ed-fol-p2'); await page.waitForTimeout(150);
  await page.click('#ed-t-a-a2-text'); await page.keyboard.press('Control+End'); await page.keyboard.type(' plus');
  await page.waitForTimeout(1700);
  assert.equal(await page.evaluate(() => document.activeElement.id), 'ed-t-a-a2-text', 'der Cursor bleibt beim Speichern stehen');
  assert.equal((await w(/stunden\/s01$/)).at(-1)[1].phasen[1].auftraege[0].text, 'Auftrag 2 plus');
  assert.equal(await page.locator('#ed-varwahl').count(), 0, 'Phase lief noch nicht: keine Rückfrage');
  await page.keyboard.type(' mehr'); await page.waitForTimeout(1700);
  assert.equal((await w(/stunden\/s01$/)).at(-1)[1].phasen[1].auftraege[0].text, 'Auftrag 2 plus mehr');
  assert.equal((await w(/s01\/fassungen\//)).length, 1, 'eine Sicherung je Schreibzeit, nicht je Speichern');
  // Enter legt einen Auftrag dahinter an, Löschen im leeren nimmt ihn wieder weg
  const vorher = await page.locator('.ed-folie .tf-aufgaben > li').count();
  await page.keyboard.press('Enter'); await page.waitForTimeout(250);
  assert.equal(await page.locator('.ed-folie .tf-aufgaben > li').count(), vorher + 1);
  await page.waitForTimeout(1500); assert.match(await page.textContent('#ed-zustand'), /Noch nicht gespeichert: .*Text fehlt/, 'leerer Auftrag wird benannt');
  await page.keyboard.press('Backspace'); await page.waitForTimeout(250);
  assert.equal(await page.locator('.ed-folie .tf-aufgaben > li').count(), vorher);
  await page.keyboard.press('Enter'); await page.waitForTimeout(200); await page.keyboard.type('<b>Neu</b>'); await page.waitForTimeout(1700);
  assert.equal((await w(/stunden\/s01$/)).at(-1)[1].phasen[1].auftraege[1].text, '<b>Neu</b>', 'Text bleibt Text');
  // Ziel im Kopf, Unterpunkt über den Knopf
  await page.click('#ed-t-s-tagesziel'); await page.keyboard.press('Control+End'); await page.keyboard.type('!'); await page.waitForTimeout(1700);
  assert.match((await w(/stunden\/s01$/)).at(-1)[1].tagesziel, /!$/);
  await page.click('#ed-p2-a2-upneu'); await page.waitForTimeout(250); await page.keyboard.type('erstens'); await page.keyboard.press('Enter'); await page.keyboard.type('zweitens');
  await page.waitForTimeout(1700);
  assert.deepEqual((await w(/stunden\/s01$/)).at(-1)[1].phasen[1].auftraege[0].unterpunkte, ['erstens', 'zweitens']);
  // Feste Folie: Mindmap und Exit Ticket mit Vorgabe
  await page.click('#ed-p2-fo-plus'); await page.click('#ed-p2-fo-neu-mindmap'); await page.waitForTimeout(250);
  await page.click('#ed-t-f-mitte'); await page.keyboard.type('Ich'); await page.click('#ed-t-f-aeste-0-text'); await page.keyboard.type('Familie'); await page.waitForTimeout(100);
  await page.evaluate(() => document.activeElement.blur()); await page.waitForTimeout(400);
  await page.click('#ed-t-f-aeste-1-text'); await page.keyboard.type('Schule');
  await page.waitForTimeout(100); await page.evaluate(() => document.activeElement.blur());
  await page.click('#ed-p2-fo-plus'); await page.click('#ed-p2-fo-neu-exit'); await page.waitForTimeout(250);
  await page.click('#ed-t-f-zeilen-2-text'); await page.keyboard.press('Control+End'); await page.keyboard.type(' heute'); await page.waitForTimeout(1700);
  const fo = (await w(/stunden\/s01$/)).at(-1)[1].phasen[1].folien;
  assert.deepEqual(fo.find((f) => f.typ === 'mindmap').inhalt, { mitte: 'Ich', aeste: [{ text: 'Familie' }, { text: 'Schule' }], verteilung: 'inhalt' });
  const ex = fo.find((f) => f.typ === 'exit').inhalt.zeilen; assert.equal(ex.length, 3); assert.match(ex[2].text, / heute$/); assert.equal(ex[0].zahl, 3);
  // Rückgängig bis zum Anfang, auch über das Speichern hinweg
  await page.evaluate(() => document.activeElement.blur()); await page.waitForTimeout(300);
  for (let i = 0; i < 40 && !(await page.isDisabled('#ed-zurueck')); i++) { await page.click('#ed-zurueck'); await page.waitForTimeout(50); }
  await page.waitForTimeout(1700);
  const ende = (await w(/stunden\/s01$/)).at(-1)[1];
  assert.deepEqual(ende.phasen[1].auftraege.map((a) => a.text), ['Auftrag 2', 'Auftrag 3']); assert.equal(ende.tagesziel, store[S1].tagesziel);
  // Verlassen speichert sofort
  await page.fill('#ed-p2-a2-ehk', 'kurz'); await page.evaluate(() => { location.hash = 'heute'; }); await page.waitForTimeout(400);
  assert.equal((await w(/stunden\/s01$/)).at(-1)[1].phasen[1].auftraege[0].erwartungshorizontKurz, 'kurz');
  assert.deepEqual(fehler, []); await page.close();
  // Lief die Phase schon, fragt die App einmal. "Neue Variante" legt beide Fassungen ab.
  const g = await seite({ ...store, 'faecher/test/laeufe/l1/stunden/2026-12-01': { schemaVersion: 2, datum: '2026-12-01', stundeId: 's01' } }, 'folie-variante', 'editor', '2026-12-10', 1280, true);
  const gw = async (re) => (await g.page.evaluate(() => window.__writes)).filter(([p]) => re.test(p));
  await g.page.click('#ed-fol-p2'); await g.page.waitForTimeout(150);
  await g.page.fill('#ed-p2-a2-ehk', 'neu'); await g.page.evaluate(() => document.activeElement.blur()); await g.page.waitForTimeout(1700);
  assert.match(await g.page.textContent('#ed-varwahl'), /schon so unterrichtet/); assert.equal((await gw(/./)).length, 0);
  await g.page.click('#ed-vw-neu'); await g.page.waitForTimeout(500);
  assert.equal((await gw(/varianten\/p2-v2$/)).length, 1); assert.equal((await gw(/stunden\/s01$/)).at(-1)[1].phasen[1].variante, 'v2');
  await g.page.fill('#ed-p2-a2-ehk', 'neuer'); await g.page.evaluate(() => document.activeElement.blur()); await g.page.waitForTimeout(1700);
  assert.equal(await g.page.locator('#ed-varwahl').count(), 0, 'kein zweites Mal'); assert.equal((await gw(/varianten\/p2-v3$/)).length, 0);
  assert.equal((await gw(/varianten\/p2-v2$/)).at(-1)[1].phase.auftraege[0].erwartungshorizontKurz, 'neuer');
  assert.deepEqual(g.fehler, []); await g.page.close();
  // Planen öffnet die Stunde, die dran ist. Start zurücknehmen löscht den Eintrag wieder.
  const p = await seite(store, 'dran', 'planen', '2026-12-10', 1280, true);
  await p.page.click('#kat-test-r1'); await p.page.waitForTimeout(300);
  assert.match(await p.page.textContent('.ed-blaettern'), /Stunde 2 von 4 · ist dran/);
  await p.page.click('#ed-unterrichten'); await p.page.waitForTimeout(400);
  assert.ok(await p.page.isVisible('#un-weiter')); assert.equal(await p.page.locator('#un-los').count(), 0);
  await p.page.click('#un-wechsel > summary'); await p.page.evaluate(() => window.dispatchEvent(new HashChangeEvent('hashchange'))); assert.ok(await p.page.isVisible('#un-start-weg'), 'die Klappe bleibt beim Neuzeichnen offen'); await p.page.click('#un-start-weg'); await p.page.waitForTimeout(400);
  const log = async () => (await p.page.evaluate(() => window.__writes)).filter(([x]) => /laeufe\/l1\/stunden\/2026-12-10$/.test(x));
  assert.deepEqual(await log(), [], 'Paket 36: nach einem kurzen Blick gibt es nichts zu löschen');
  await p.page.evaluate(() => { location.hash = 'unterricht'; }); await p.page.click('#un-start-test-g1'); await p.page.click('#un-weiter'); await p.page.waitForFunction(() => window.__writes.some(([x, v]) => /laeufe\/l1\/stunden\/2026-12-10$/.test(x) && v));
  if (!await p.page.isVisible('#un-start-weg')) await p.page.click('#un-wechsel > summary'); await p.page.click('#un-start-weg'); await p.page.waitForFunction(() => { const l = window.__writes.filter(([x]) => /laeufe\/l1\/stunden\/2026-12-10$/.test(x)); return l.at(-1)[1] === null; });
  assert.deepEqual(p.fehler, []); await p.page.close();
});
// Folien: Symbol, Nummer und erste Textzeile auf einer Höhe, ohne Loch dazwischen, mehrere Symbole stehen untereinander
for (const [name, symbole] of [['eins', [['edit'], ['search']]], ['mehrere', [['edit', 'search'], ['menu_book']]]]) teile.push(async () => {
  const st = JSON.parse(JSON.stringify(store)), ph = st['faecher/test/reihen/r1/stunden/s01'].phasen[1];
  ph.auftraege.forEach((a, i) => { a.symbole = symbole[i % 2]; a.unterpunkte = ['erstens', 'zweitens']; a.unterpunkteStil = 'punkt'; });
  const { page, fehler } = await seite(st, 'symbole-' + name, 'editor', '2026-12-10', 1280, true);
  await page.click('#ed-fol-p2'); await page.waitForTimeout(200);
  const m = await page.evaluate(() => { const tf = document.querySelector('.ed-folie .tf'), w = tf.getBoundingClientRect().width / 100;
    return [...tf.querySelectorAll('.tf-aufgaben > li')].map((li) => { const s = [...li.querySelectorAll('.tf-syms svg')].map((x) => x.getBoundingClientRect()), n = li.querySelector('.tf-nr').getBoundingClientRect(), sp = li.querySelector('.tf-txt > span').getClientRects()[0];
      const y = (r) => (r.top + r.bottom) / 2 / w; return { n: s.length, unter: s.every((r, i) => !i || (r.top >= s[i - 1].bottom && Math.abs(r.left - s[0].left) < 1)),  luecke: (n.left - s.at(-1).right) / w, text: (sp.left - n.right) / w, nr: n.left / w, dy: [y(n) - y(s[0]), y(sp) - y(s[0])] }; }); });
  assert.ok(m.length >= 2);
  assert.deepEqual(m.slice(0, 2).map((x) => x.n), symbole.map((x) => x.length));
  for (const x of m) { assert.ok(x.unter, 'Symbole untereinander'); x.dy.forEach((d) => assert.ok(Math.abs(d) < 0.25, name + ': mittig, Abweichung ' + d)); assert.ok(Math.abs(x.nr - m[0].nr) < 0.05, 'Nummern untereinander'); assert.ok(x.text < 1.6, 'Text nah an der Nummer, ist ' + x.text); }
  assert.ok(m[0].luecke < 1.3, name + ': keine Lücke, ist ' + m[0].luecke);
  await page.locator('.ed-folie').first().screenshot({ path: out + '/symbole-' + name + '.png' });
  assert.deepEqual(fehler, []); await page.close();
});
// iPad: Die Tastatur verdeckt die untere Hälfte, das Feld rückt ins obere Drittel (Leonart, 26.12.2026)
teile.push(async () => {
  const d = JSON.parse(JSON.stringify(store)); d['faecher/test/reihen/r1'].stunden = [];
  for (const k of Object.keys(d)) if (k.startsWith('faecher/test/reihen/r1/stunden/')) delete d[k];
  const { page, fehler } = await seite(d, 'tastatur', 'editor', '2026-12-10', 1180, true, 820, true);
  const lage = (id) => page.evaluate((x) => { const r = document.getElementById(x).getBoundingClientRect(); return { top: r.top, bottom: r.bottom, h: innerHeight }; }, id);
  assert.ok(await page.locator('#ed-neu-text').count(), 'leere Reihe zeigt "Titel der Stunde"');
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.tap('#ed-neu-min'); await page.waitForTimeout(600);
  let l = await lage('ed-neu-min');
  assert.ok(l.top >= 0 && l.bottom <= l.h * 0.5, 'Minuten über der Tastatur, ist ' + JSON.stringify(l));
  await page.tap('#ed-neu-text'); await page.waitForTimeout(600);
  l = await lage('ed-neu-text');
  assert.ok(l.top >= 0 && l.bottom <= l.h * 0.5, 'Titel über der Tastatur, ist ' + JSON.stringify(l));
  await page.screenshot({ path: out + '/tastatur-ipad.png' });
  await page.locator('#ed-neu-text').blur(); await page.waitForTimeout(600);
  assert.equal(await page.evaluate(() => document.body.classList.contains('tastatur')), false, 'Platz unten wieder weg');
  assert.deepEqual(fehler, []); await page.close();
  // Paket 35: "+ Stunde" in der linken Liste, Hochformat. Mit tastaturHilfe lag das Feld bei 70 % der Höhe.
  const p = await seite(JSON.parse(JSON.stringify(store)), 'tastatur-liste', 'editor', '2026-12-10', 820, true, 1180, true);
  await p.page.tap('#ed-stunde-neu'); await p.page.waitForTimeout(900);
  const f = await p.page.evaluate(() => ({ id: document.activeElement.id, unten: document.activeElement.getBoundingClientRect().bottom / innerHeight }));
  assert.equal(f.id, 'ed-neu-text'); assert.ok(f.unten < .45, '"+ Stunde": Feld über der Tastatur, Unterkante bei ' + f.unten.toFixed(2));
  assert.deepEqual(p.fehler, []); await p.page.close();
});
// Kommentar 30.12.2026: Eigenschaften je Folie, rechts bleibt bei einer neuen Folie nichts von der Aufgabenfolie stehen
teile.push(async () => {
  const S1 = 'faecher/test/reihen/r1/stunden/s01';
  const { page, fehler } = await seite(JSON.parse(JSON.stringify(store)), 'eigen', 'editor', '2026-12-10', 1280, true);
  const inhalt = () => page.evaluate((p) => window.__writes.filter(([x]) => x === p).at(-1)[1].phasen[1].folien.at(-1).inhalt, S1);
  await page.click('#ed-fol-p2'); await page.waitForTimeout(150);
  const felder = () => page.locator('.ed-buehne-rechts .ed-auftrag').count();
  assert.ok(await page.locator('#ed-p2-a2-ehk').count(), 'vorher stehen die Aufträge rechts');
  await page.click('#ed-p2-fo-plus'); await page.click('#ed-p2-fo-neu-tabelle'); await page.waitForTimeout(300);
  assert.equal(await felder(), 0, 'neue Folie: kein Auftrag an der Seite');
  assert.equal(await page.locator('#ed-p2-plus').count(), 0);
  assert.equal(await page.textContent('#ed-p2-eig-spalten'), '2');
  await page.click('#ed-p2-eig-spalten-dazu'); await page.click('#ed-p2-eig-zeilen-dazu'); await page.waitForTimeout(1700);
  assert.equal(await page.locator('.ed-folie .tf-tab th').count(), 3); assert.equal(await page.locator('.ed-folie .tf-tab tbody tr').count(), 3);
  assert.deepEqual((await inhalt()).zeilen, Array(3).fill(['', '', '']));
  await page.click('#ed-p2-eig-spalten-weg'); await page.click('#ed-p2-eig-spalten-weg'); await page.waitForTimeout(200);
  assert.ok(await page.isDisabled('#ed-p2-eig-spalten-weg'), 'eine Spalte bleibt');
  await page.screenshot({ path: out + '/eigen-tabelle.png' });
  await page.click('#ed-p2-fo-plus'); await page.click('#ed-p2-fo-neu-merk'); await page.waitForTimeout(300);
  const breite = () => page.evaluate(() => { const f = document.querySelector('.ed-folie .tf').getBoundingClientRect().width; return document.querySelector('.ed-folie .tf-merk').getBoundingClientRect().width / f; });
  const mittel = await breite();
  await page.click('#ed-p2-eig-g-gross'); await page.waitForTimeout(200); const gross = await breite();
  await page.click('#ed-p2-eig-g-klein'); await page.waitForTimeout(1700); const klein = await breite();
  assert.ok(klein < mittel && mittel < gross, 'Merkkasten: ' + [klein, mittel, gross].join(' < '));
  assert.equal((await inhalt()).groesse, 'klein');
  await page.screenshot({ path: out + '/eigen-merk.png' });
  await page.click('#ed-p2-eig-g-mittel'); await page.waitForTimeout(1700);
  assert.equal('groesse' in (await inhalt()), false);
  // Zurück zu den Aufträgen
  await page.click('#ed-p2-zu-auf'); await page.waitForTimeout(200);
  assert.ok(await page.locator('#ed-p2-a2-ehk').count()); assert.equal(await page.locator('#ed-p2-eig').count(), 0);
  assert.deepEqual(fehler, []); await page.close();
});
// 30.12.2026: Bild, Merkkasten, Tabelle und Kasten direkt auf der Folie anfassen
teile.push(async () => {
  const S1 = 'faecher/test/reihen/r1/stunden/s01', d = JSON.parse(JSON.stringify(store));
  d[S1].phasen[1].auftraege[0].kasten = { art: 'hilfe', text: 'Tipp am Auftrag' };
  d[S1].phasen[1].folien = [
    { id: 'aufgaben', typ: 'aufgaben' },
    { id: 'f1', typ: 'bild', inhalt: { assetId: 'quer', alt: 'Testbild' } },
    { id: 'f2', typ: 'merk', inhalt: { text: 'Merksatz zum Anfassen', punkte: ['eins'] } },
    { id: 'f3', typ: 'tabelle', inhalt: { kopf: ['A', 'B'], zeilen: [['1', '2']] } },
    { id: 'f4', typ: 'box', inhalt: { boxen: [{ art: 'info', text: '' }, { art: 'hilfe', text: 'Schau auf S. 14.' }] } },
  ];
  const { page, fehler } = await seite(d, 'anfassen', '', '2026-12-10', 1280, true);
  // Über http, damit /_blob/ ein echtes Bild liefert: 400 x 200, linke Hälfte rot, rechte blau
  const bild = Buffer.from(await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 400; c.height = 200; const g = c.getContext('2d'); g.fillStyle = '#c00'; g.fillRect(0, 0, 200, 200); g.fillStyle = '#00c'; g.fillRect(200, 0, 200, 200); return c.toDataURL('image/png').split(',')[1]; }), 'base64');
  const app = readFileSync(new URL('../dist/index.html', import.meta.url));
  await page.route('http://app.test/**', (r) => r.fulfill(r.request().url().includes('/_blob/') ? { contentType: 'image/png', body: bild } : { contentType: 'text/html', body: app }));
  await page.goto('http://app.test/index.html#editor'); await page.waitForTimeout(700);
  await page.click('#ed-s-s01'); await page.click('#ed-fol-p2'); await page.waitForTimeout(150);
  const inhalt = (n) => page.evaluate(([p, k]) => window.__writes.filter(([x]) => x === p).at(-1)[1].phasen[1].folien[k].inhalt, [S1, n]);
  const gespeichert = () => page.waitForTimeout(1700);
  const rect = (sel) => page.locator(sel).first().boundingBox();
  const mitte = async (sel) => { const r = await rect(sel); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const ziehe = async ([x, y], dx, dy) => { await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx / 2, y + dy / 2); await page.mouse.move(x + dx, y + dy); await page.mouse.up(); await page.waitForTimeout(250); };
  const waehle = async (fid) => { await page.click('#ed-folf-' + fid); await page.waitForTimeout(250); };

  // Bild: anklicken, ziehen, an der Ecke vergrößern
  await waehle('f1');
  const bildSel = '#ed-karten .ed-folie [data-el="bild"] img';
  // Ein großes Querformat bleibt in seiner Fläche (vorher lief es unten aus der Folie)
  const gross = Buffer.from(await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 1200; c.height = 800; c.getContext('2d').fillRect(0, 0, 1200, 800); return c.toDataURL('image/png').split(',')[1]; }), 'base64');
  await page.route('http://app.test/_blob/gross', (r) => r.fulfill({ contentType: 'image/png', body: gross }));
  await page.evaluate((s) => { document.querySelector(s).src = '/_blob/gross'; }, bildSel);
  await page.waitForFunction((s) => document.querySelector(s).naturalWidth === 1200, bildSel);
  assert.ok((await rect(bildSel)).height <= (await rect('#ed-karten .ed-folie [data-el="bild"]')).height + 1, 'großes Bild passt in die Fläche');
  await page.evaluate((s) => { document.querySelector(s).src = '/_blob/quer'; }, bildSel);
  await page.waitForFunction((s) => document.querySelector(s).naturalWidth === 400, bildSel);
  assert.equal(await page.locator('.eg-rahmen').count(), 0, 'ohne Klick kein Rahmen');
  const vorher = await rect(bildSel);
  await ziehe(await mitte(bildSel), 60, 30);
  const nachher = await rect(bildSel);
  assert.ok(Math.abs(nachher.x - vorher.x - 60) < 3 && Math.abs(nachher.y - vorher.y - 30) < 3, 'Bild folgt dem Zeiger: ' + [nachher.x - vorher.x, nachher.y - vorher.y]);
  assert.equal(await page.locator('.eg-rahmen').count(), 1);
  const eck = await mitte('.eg-rahmen .eg-so'), m = await mitte(bildSel);
  await ziehe(eck, (eck[0] - m[0]) * -0.4, (eck[1] - m[1]) * -0.4);
  await gespeichert();
  let i = await inhalt(1);
  assert.ok(Math.abs(i.lage.s - 0.6) < 0.05 && i.lage.x > 0 && i.lage.y > 0, 'Lage ' + JSON.stringify(i.lage));
  const rahmenR = await rect('.eg-rahmen'), bildR = await rect(bildSel);
  assert.ok(Math.abs(rahmenR.x - bildR.x) < 3 && Math.abs(rahmenR.width - bildR.width) < 5, 'Rahmen sitzt auf dem Bild');
  await page.screenshot({ path: out + '/anfassen-bild.png' });
  // Zuschneiden: rechten Rand zur Mitte ziehen, dann ist nur noch Rot zu sehen
  await page.click('#eg-schnitt'); await page.waitForTimeout(300);
  const fen = await rect('.eg-fenster');
  await ziehe(await mitte('.eg-fenster .eg-o'), -fen.width / 2, 0);
  await page.screenshot({ path: out + '/anfassen-schneiden.png' });
  await page.click('#eg-schnitt'); await gespeichert();
  i = await inhalt(1);
  assert.ok(Math.abs(i.zuschnitt.r - 0.5) < 0.02 && i.zuschnitt.l === 0 && i.seite === 2, 'Zuschnitt ' + JSON.stringify(i));
  const sicht = await rect('#ed-karten .ed-folie .tf-bild');
  assert.ok(Math.abs(sicht.width / sicht.height - 1) < 0.05, 'übrig ist ein Quadrat: ' + sicht.width / sicht.height);
  // Drehen, spiegeln, Helligkeit
  await page.click('#eg-rechts'); await gespeichert();
  i = await inhalt(1);
  assert.equal(i.dreh, 1); assert.ok(Math.abs(i.zuschnitt.b - 0.5) < 0.02, 'rechts wird unten');
  await page.fill('#eg-hell', '20'); await gespeichert();
  assert.equal((await inhalt(1)).hell, 20);
  assert.match(await page.getAttribute(bildSel, 'style'), /brightness\(1\.2\)/);
  await page.screenshot({ path: out + '/anfassen-gedreht.png' });
  // An der Tafel (groß) gilt dasselbe
  await page.click('#ed-gross'); await page.waitForTimeout(300);
  assert.match(await page.getAttribute('.tf-voll [data-el="bild"]', 'style'), /translate:.*cqw.*scale: ?0\./);
  assert.equal(await page.locator('.tf-voll .tf-bild img').count(), 1);
  assert.equal(await page.locator('.tf-voll .eg-rahmen').count(), 0, 'kein Rahmen an der Tafel');
  await page.keyboard.press('Escape'); await page.waitForTimeout(200);
  await page.click('#eg-zurueck'); await gespeichert();
  assert.deepEqual(Object.keys(await inhalt(1)).sort(), ['alt', 'assetId'], 'Zurücksetzen räumt alles weg');

  // Merkkasten: Klick wählt aus und lässt den Text schreiben, der Griff verschiebt
  await waehle('f2');
  await page.click('#ed-karten .ed-folie [data-f="f.text"]'); await page.keyboard.press('End'); await page.keyboard.type('!'); await page.waitForTimeout(200);
  assert.match(await page.textContent('#ed-karten .ed-folie [data-f="f.text"]'), /Anfassen!/);
  const merk = '#ed-karten .ed-folie [data-el="merk"]', m0 = await rect(merk);
  await ziehe(await mitte('.eg-griff'), -80, 40);
  const m1 = await rect(merk);
  assert.ok(Math.abs(m1.x - m0.x + 80) < 3, 'Merkkasten verschoben: ' + (m1.x - m0.x));
  const e2 = await mitte('.eg-rahmen .eg-ne'), mm = await mitte(merk);
  await ziehe(e2, (e2[0] - mm[0]) * 0.3, (e2[1] - mm[1]) * 0.3);
  await gespeichert();
  i = await inhalt(2);
  assert.ok(i.lage.x < 0 && Math.abs(i.lage.s - 1.3) < 0.06, 'Merkkasten ' + JSON.stringify(i.lage));
  assert.equal(i.text, 'Merksatz zum Anfassen!');
  await page.screenshot({ path: out + '/anfassen-merk.png' });
  // Tastatur: Pfeile und Minus
  await page.locator('.eg-rahmen').focus(); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(250); await page.keyboard.press('-'); await gespeichert();
  const j = await inhalt(2);
  assert.equal(j.lage.x, Math.round((i.lage.x + 1) * 10) / 10); assert.equal(j.lage.s, Math.round((i.lage.s - 0.05) * 100) / 100);

  // Tabelle
  await waehle('f3');
  await page.click('#ed-karten .ed-folie [data-el="tabelle"] td'); await page.waitForTimeout(150);
  await page.click('#eg-kleiner'); await gespeichert();
  assert.equal((await inhalt(3)).lage.s, 0.9);
  // Kasten: der zweite in den Daten ist der erste auf der Folie
  await waehle('f4');
  await page.click('#ed-karten .ed-folie .tf-kasten'); await page.waitForTimeout(150);
  await ziehe(await mitte('.eg-griff'), 50, 0); await gespeichert();
  i = await inhalt(4);
  assert.ok(!i.boxen[0].lage && i.boxen[1].lage.x > 0, 'Lage am richtigen Kasten: ' + JSON.stringify(i.boxen));
  // Kasten an einem Auftrag, rechts auf der Aufgabenfolie
  await waehle('aufgaben');
  await page.click('#ed-karten .ed-folie .tf-kaesten .tf-kasten'); await page.waitForTimeout(150);
  await ziehe(await mitte('.eg-griff'), -40, 20); await gespeichert();
  const ak = await page.evaluate((p) => window.__writes.filter(([x]) => x === p).at(-1)[1].phasen[1].auftraege[0].kasten, S1);
  assert.ok(ak.lage.x < 0 && ak.lage.y > 0 && ak.text === 'Tipp am Auftrag', JSON.stringify(ak));
  // Finger: die erste Berührung wählt nur aus, verschoben wird erst danach
  await waehle('f1');
  const b0 = await rect(bildSel);
  await page.evaluate(() => { const i = document.querySelector('#ed-karten .ed-folie [data-el="bild"] img'), r = i.getBoundingClientRect(), o = { bubbles: true, pointerType: 'touch', pointerId: 7, clientX: r.x + 20, clientY: r.y + 20 };
    i.dispatchEvent(new PointerEvent('pointerdown', o)); window.dispatchEvent(new PointerEvent('pointermove', { ...o, clientX: o.clientX + 60 })); window.dispatchEvent(new PointerEvent('pointerup', o)); });
  await page.waitForTimeout(250);
  assert.equal((await rect(bildSel)).x, b0.x, 'erster Wisch verschiebt nicht'); assert.equal(await page.locator('.eg-rahmen').count(), 1);
  // Klick auf freie Fläche hebt die Auswahl auf
  const f = await rect('#ed-karten .ed-folie .tf');
  await page.mouse.click(f.x + f.width - 20, f.y + 40); await page.waitForTimeout(150);
  assert.equal(await page.locator('.eg-rahmen').count(), 0); assert.ok(await page.isHidden('#eg-leiste'));
  assert.deepEqual(fehler, []); await page.close();
});
// Paket 45: Aufgabenliste, Exit Ticket und Mindmap auf der Folie anfassen
teile.push(async () => {
  const S1 = 'faecher/test/reihen/r1/stunden/s01', d = JSON.parse(JSON.stringify(store));
  d[S1].phasen[1].folien = [{ id: 'aufgaben', typ: 'aufgaben' }, { id: 'f1', typ: 'exit', inhalt: { zeilen: [{ zahl: 3, text: 'Dinge gelernt' }, { zahl: 1, text: 'Frage offen' }] } },
    { id: 'f2', typ: 'mindmap', inhalt: { mitte: 'Ich', aeste: [{ text: 'Familie' }, { text: ' ' }, { text: 'Schule', punkte: ['Freunde', 'Lehrkräfte'] }, { text: 'Verein' }, { text: 'Netz' }] } }];
  const { page, fehler } = await seite(d, 'p45', 'editor', '2026-12-10', 1280, true); await page.click('#ed-fol-p2'); await page.waitForTimeout(150);
  const phase = () => page.evaluate((p) => window.__writes.filter(([x]) => x === p).at(-1)[1].phasen[1], S1), gespeichert = () => page.waitForTimeout(1700), rect = (sel) => page.locator(sel).first().boundingBox();
  const mitte = async (sel) => { const r = await rect(sel); return [r.x + r.width / 2, r.y + r.height / 2]; }, F = '#ed-karten .ed-folie ';
  const ziehe = async ([x, y], dx, dy) => { await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + dx / 2, y + dy / 2); await page.mouse.move(x + dx, y + dy); await page.mouse.up(); await page.waitForTimeout(250); };
  const waehle = async (fid) => { await page.click('#ed-folf-' + fid); await page.waitForTimeout(250); };
  // Aufgabenliste: Ein Klick in den Text schreibt, ein Klick auf die Nummer wählt die Liste
  await waehle('aufgaben'); const L = F + '.tf-aufgaben', groesse = () => page.evaluate((s) => parseFloat(getComputedStyle(document.querySelector(s + ' .tf-txt')).fontSize) * document.querySelector(s).getBoundingClientRect().width / document.querySelector(s).offsetWidth, L);
  await page.click(L + ' [data-f$=".text"]'); await page.waitForTimeout(150); assert.equal(await page.locator('.eg-rahmen').count(), 0, 'Schreiben zeigt keinen Rahmen');
  // Der Rahmen bleibt auch stehen, wenn die Folie nach dem Verlassen des Textfelds neu gezeichnet wird (WebKit auf GitHub, 31.12.2026)
  await page.evaluate(() => { window.__ohne = 0; const alt = document.querySelector('#ed-karten .ed-folie'); let an = false; const f = () => { const r = document.querySelector('.eg-rahmen'); if (r) an = true; else if (an) window.__ohne += 1; window.__neuGezeichnet = document.querySelector('#ed-karten .ed-folie') !== alt; window.__bild = requestAnimationFrame(f); }; f(); });
  await page.click(L + ' .tf-nr'); await page.waitForFunction(() => window.__neuGezeichnet); await page.waitForTimeout(100); assert.equal(await page.evaluate(() => { cancelAnimationFrame(window.__bild); return window.__ohne; }), 0, 'Rahmen flackert nicht'); assert.equal(await page.locator('.eg-rahmen').count(), 1); assert.match(await page.textContent('#eg-leiste'), /Aufgabenliste/);
  const g0 = await groesse(), l0 = await rect(L); await page.click('#eg-groesser'); await page.waitForTimeout(250); await page.click('#eg-groesser'); await gespeichert();
  assert.deepEqual((await phase()).aufgabenLage, { x: 0, y: 0, s: 1.2 }); assert.ok(Math.abs(await groesse() / g0 - 1.2) < 0.03, 'Schrift wächst'); let l1 = await rect(L); assert.ok(Math.abs(l1.x - l0.x) < 2 && Math.abs(l1.width - l0.width) < 3, 'links und rechts bleibt die Kante');
  await ziehe(await mitte('.eg-griff'), 80, 30); await gespeichert(); l1 = await rect(L); assert.ok(Math.abs(l1.x - l0.x - 80) < 3 && Math.abs(l1.y - l0.y - 30) < 3, 'Liste verschoben'); assert.ok(l1.x + l1.width <= l0.x + l0.width + 3, 'der Text bleibt auf der Folie');
  await page.screenshot({ path: out + '/p45-aufgaben.png' }); assert.ok((await phase()).folien.some((x) => x.id === 'aufgaben' && !x.inhalt));
  // Exit Ticket
  await waehle('f1'); const e0 = await rect(F + '.tf-exit'); await page.click(F + '.tf-exit-zahl'); await page.waitForTimeout(150); await page.click('#eg-kleiner'); await page.waitForTimeout(200); await ziehe(await mitte('.eg-griff'), 60, 0); await gespeichert();
  const el = (await phase()).folien[1].inhalt.lage; assert.equal(el.s, 0.9); assert.ok(el.x > 3); const e1 = await rect(F + '.tf-exit'); assert.ok(Math.abs(e1.x - e0.x - 60) < 3 && e1.x + e1.width <= e0.x + e0.width + 3);
  // Alte Mindmap ohne neue Angaben: feste Plätze wie immer. Der Editor zeigt dazu einen leeren Ast, das kleine Bild nicht.
  await waehle('f2'); const klein = '#ed-folf-f2 .tf-mm-ast';
  assert.deepEqual(await page.locator(klein).evaluateAll((l) => l.map((n) => [n.style.left, n.style.top, n.style.transform, n.style.width])), [['74.75%', '23.13%', '', ''], ['74.75%', '76.87%', '', ''], ['25.25%', '76.87%', '', ''], ['25.25%', '23.13%', '', '']], 'alte Mindmap steht wie vorher');
  // Ast ziehen: der zweite auf der Folie ist der dritte in den Daten. Die Linie geht mit.
  await page.click(F + '[data-el="ast-1"]'); await page.waitForTimeout(150); assert.match(await page.textContent('#eg-leiste'), /Ast/); const a0 = await mitte(F + '[data-el="ast-1"]'); await ziehe(await mitte('.eg-griff'), -60, -25);
  const a1 = await mitte(F + '[data-el="ast-1"]'); assert.ok(Math.abs(a1[0] - a0[0] + 60) < 3 && Math.abs(a1[1] - a0[1] + 25) < 3, 'Ast folgt dem Zeiger'); await gespeichert(); let mi = (await phase()).folien[2].inhalt; assert.ok(mi.aeste[2].platz && !mi.aeste[0].platz && !mi.aeste[1].platz, JSON.stringify(mi.aeste)); assert.equal('verteilung' in mi, false);
  const linie = await page.locator(F + '.tf-mm line').nth(1).evaluate((n) => [Number(n.getAttribute('x2')), Number(n.getAttribute('y2'))]); assert.deepEqual(linie, [mi.aeste[2].platz.x, mi.aeste[2].platz.y]);
  // Der Griff der Mitte verdeckt keinen anderen Text, auch nicht den leeren Ast darüber
  await page.click(F + '[data-el="mitte"]'); await page.waitForTimeout(150);
  assert.deepEqual(await page.evaluate((q) => { const g = document.querySelector('.eg-griff').getBoundingClientRect(); return [...document.querySelectorAll(q + '[data-f]')].filter((n) => !n.closest('[data-el="mitte"]')).filter((n) => { const r = n.getBoundingClientRect(); return Math.min(g.right, r.right) > Math.max(g.left, r.left) && Math.min(g.bottom, r.bottom) > Math.max(g.top, r.top); }).map((n) => n.dataset.f); }, F), [], 'Griff verdeckt keinen Text');
  await page.click('#eg-groesser'); await gespeichert(); assert.deepEqual((await phase()).folien[2].inhalt.platz, { x: 50, y: 50, s: 1.1 });
  // Nach Inhalt verteilen: nichts überlappt, der hingezogene Ast bleibt
  await page.click('#ed-p2-eig-verteilen'); await page.waitForTimeout(300); await page.screenshot({ path: out + '/p45-mindmap.png' });
  const ueberlappt = (s) => page.evaluate((q) => { const k = [...document.querySelectorAll(q + '.tf-mm-mitte,' + q + '.tf-mm-ast')].map((n) => n.getBoundingClientRect()); return k.some((a, i) => k.slice(i + 1).some((b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1)); }, s);
  // Im kleinen Folienbild bricht kein Wort um: gleiche Form wie auf der großen Folie
  const form = (s) => page.locator(s).evaluateAll((l) => Object.fromEntries(l.filter((n) => n.innerText.trim()).map((n) => { const r = n.getBoundingClientRect(); return [n.innerText.split('\n')[0].trim(), r.height / r.width]; })));
  // Auch mit breiterer Schrift bleibt jedes Wort ganz (auf GitHub ist sie breiter als hier)
  assert.deepEqual(await page.evaluate((q) => { const l = document.querySelectorAll(q); l.forEach((n) => { n.style.letterSpacing = '.06em'; }); const kaputt = [...l].flatMap((n) => [...n.querySelectorAll('b, li')]).filter((n) => { const r = document.createRange(); r.selectNodeContents(n); return new Set([...r.getClientRects()].map((x) => Math.round(x.top * 2))).size > 1; }).map((n) => n.textContent); l.forEach((n) => { n.style.letterSpacing = ''; }); return kaputt; }, klein), [], 'Wörter im kleinen Bild');
  const fg = await form(F + '.tf-mm-ast'), fk = await form(klein); assert.equal(Object.keys(fk).length, 4); for (const w of Object.keys(fk)) assert.ok(Math.abs(fk[w] / fg[w] - 1) < 0.2, w + ' im kleinen Bild: ' + fk[w] + ' statt ' + fg[w]);
  assert.equal(await ueberlappt(F), false, 'nichts überlappt'); await gespeichert(); mi = (await phase()).folien[2].inhalt; assert.equal(mi.verteilung, 'inhalt'); const p2 = await page.locator(F + '[data-el="ast-1"]').evaluate((n) => [parseFloat(n.style.left), parseFloat(n.style.top)]); assert.deepEqual(p2, [mi.aeste[2].platz.x, mi.aeste[2].platz.y]);
  // Neue Äste über das Textfeld: die Plätze bleiben am Text hängen
  await page.evaluate(() => { for (let x = document.getElementById('ed-p2-fo-f2-aeste'); x; x = x.parentElement) if (x.tagName === 'DETAILS') x.open = true; }); await page.waitForTimeout(150); const feldA = page.locator('#ed-p2-fo-f2-aeste'); const tx = await feldA.inputValue(); await feldA.fill('Arbeit\n' + tx); await gespeichert(); mi = (await phase()).folien[2].inhalt; assert.ok(mi.aeste.find((a) => a.text === 'Schule').platz); assert.ok(!mi.aeste.find((a) => a.text === 'Arbeit').platz);
  // Neu laden aus dem Gespeicherten: Editor und Tafel zeigen dasselbe
  const stand = await page.evaluate((p) => window.__writes.filter(([x]) => x === p).at(-1)[1], S1), q = await seite({ ...d, [S1]: stand }, 'p45-neu', 'editor', '2026-12-10', 1280, true); await q.page.click('#ed-fol-p2'); await q.page.waitForTimeout(200);
  const lies = (pg, s) => pg.locator(s).evaluateAll((l) => l.map((n) => n.getAttribute('style')));
  for (const [fid, s] of [['aufgaben', '.tf-aufgaben'], ['f1', '.tf-exit'], ['f2', '.tf-mm-ast[data-el], .tf-mm-mitte']]) { await waehle(fid); await q.page.click('#ed-folf-' + fid); await q.page.waitForTimeout(250); const a = await lies(page, s.split(', ').map((x) => F + x).join(', ')); assert.ok(a.length && a.every(Boolean)); assert.deepEqual(await lies(q.page, s.split(', ').map((x) => F + x).join(', ')), a, fid + ' nach dem Neuladen');
    await q.page.click('#ed-gross'); await q.page.waitForTimeout(250); assert.deepEqual(await lies(q.page, s.split(', ').map((x) => '.tf-voll ' + x).join(', ')), a, fid + ' an der Tafel'); assert.equal(await q.page.locator('.tf-voll .eg-rahmen').count(), 0); if (fid === 'f2') await q.page.screenshot({ path: out + '/p45-tafel.png' }); await q.page.keyboard.press('Escape'); await q.page.waitForTimeout(150); }
  assert.deepEqual(q.fehler, []); await q.page.close();
  // Zurücksetzen räumt auf
  await waehle('f2'); await page.click(F + '[data-el="mitte"]'); await page.click('#eg-zurueck'); await gespeichert(); assert.equal('platz' in (await phase()).folien[2].inhalt, false);
  await waehle('aufgaben'); await page.click(L + ' .tf-nr'); await page.click('#eg-zurueck'); await gespeichert(); assert.equal('aufgabenLage' in await phase(), false);
  // Eine neue Mindmap verteilt von selbst
  await page.click('#ed-p2-fo-plus'); await page.click('#ed-p2-fo-neu-mindmap'); await page.waitForTimeout(300); assert.equal(await page.isChecked('#ed-p2-eig-verteilen'), true);
  assert.deepEqual(fehler, []); await page.close();
});
// Paket 29: Stunden anlegen, kopieren, archivieren an der Fixture (mehrere Unterthemen)
teile.push(async () => {
  const { page, fehler } = await seite(JSON.parse(JSON.stringify(store)), 'p29', 'editor', '2026-12-10', 1280, true);
  const st = (p) => page.evaluate((x) => window.__store ? window.__store[x] : window.__writes.filter(([q]) => q === x).at(-1)?.[1], p), R = 'faecher/test/reihen/r1';
  const alt = fx.reihe.stunden, ut2 = fx.stunden.s01.unterthemaId;
  await page.click('#ed-stunde-neu'); await page.waitForTimeout(100);
  assert.equal(await page.inputValue('#ed-neu-ut'), ut2, 'Vorschlag: Unterthema der offenen Stunde');
  assert.equal(await page.inputValue('#ed-neu-min'), '80');
  await page.fill('#ed-neu-text', 'Neue Stunde'); await page.fill('#ed-neu-min', '45'); await page.keyboard.press('Enter'); await page.waitForTimeout(500);
  const r = await st(R), neu = r.stunden.find((x) => !alt.includes(x));
  const letzte = alt.filter((x) => fx.stunden[x].unterthemaId === ut2).at(-1);
  assert.equal(r.stunden.indexOf(neu), alt.indexOf(letzte) + 1, 'am Ende des Unterthemas'); assert.match(r.aenderungen.at(-1).text, /angelegt/);
  assert.equal((await st(R + '/stunden/' + neu)).phasen.reduce((a, p) => a + p.minuten, 0), 45);
  // Rückgängig darf die neue Stunde nicht aus der Reihe nehmen
  assert.ok(await page.isDisabled('#ed-zurueck'));
  // Kopie in derselben Reihe steht direkt dahinter
  await page.click('#ed-s-s01'); await page.click('#ed-stunde-mehr > summary'); await page.click('#ed-stunde-kopieren'); await page.waitForTimeout(500);
  const r2 = await st(R); assert.equal(r2.stunden.length, r.stunden.length + 1);
  const kid = r2.stunden[r2.stunden.indexOf('s01') + 1]; assert.ok(!r.stunden.includes(kid)); assert.match((await st(R + '/stunden/' + kid)).titel, /Kopie/);
  // Archiv und zurück über den Hinweis; der Lauf steht auf s02
  await page.click('#ed-s-s02'); await page.waitForTimeout(100); if (!await page.isVisible('#ed-stunde-archiv')) await page.click('#ed-stunde-mehr > summary');
  await page.click('#ed-stunde-archiv'); await page.waitForTimeout(500);
  const l1 = await st('faecher/test/laeufe/l1'), r3 = await st(R);
  assert.ok(!r3.stunden.includes('s02')); assert.ok(r3.stunden.includes(l1.position.stundeId), 'Position zeigt auf eine Stunde der Reihe');
  await page.click('#ed-nachricht-zurueck'); await page.waitForTimeout(500);
  assert.deepEqual((await st(R)).stunden, r2.stunden); assert.equal((await st('faecher/test/laeufe/l1')).position.stundeId, 's02');
  assert.deepEqual(fehler, []); await page.close();
  // Von Hand speichern: mit offenen Änderungen wird nicht umgebaut
  const h = await seite(JSON.parse(JSON.stringify(store)), 'p29-hand', 'editor', '2026-12-10');
  await h.page.fill('#ed-tagesziel', 'offen'); await h.page.click('#ed-stunde-archiv'); await h.page.waitForTimeout(200);
  assert.match(await h.page.textContent('#ed-nachricht'), /zuerst speichern/); assert.equal((await h.page.evaluate(() => window.__writes)).length, 0);
  assert.deepEqual(h.fehler, []); await h.page.close();
});
// Paket 19: Stunde aus einem fertigen Verlauf, Bausteine einsetzen, eigenen anlegen, ersetzen, weglegen, Herkunft, Sicherung
teile.push(async () => {
  const R = 'faecher/test/reihen/r1', { page, fehler } = await seite(JSON.parse(JSON.stringify(store)), 'p19', 'editor', '2026-12-10', 1280, true);
  const st = (p) => page.evaluate((x) => window.__writes.filter(([q]) => q === x).at(-1)?.[1], p), warte = (n = 1700) => page.waitForTimeout(n);
  await page.click('#ed-stunde-neu'); await page.fill('#ed-neu-text', 'Aus dem Verlauf'); await page.fill('#ed-neu-min', '45');
  assert.equal(await page.locator('#ed-neu-verlauf-mehr').count(), 0, 'ohne Wahl keine Vorschau');
  await page.selectOption('#ed-neu-verlauf', 'text'); assert.match(await page.textContent('#ed-neu-verlauf-info'), /Entwurf/);
  await page.click('#ed-neu-verlauf-mehr > summary'); await page.fill('#ed-neu-min', '80');
  assert.match(await page.textContent('#ed-neu-verlauf-info'), /Lesen, 20 min/, 'die Vorschau rechnet mit'); assert.equal(await page.evaluate(() => document.activeElement.id), 'ed-neu-min');
  await page.screenshot({ path: out + '/p19-anlegen.png' });
  await page.click('#ed-neu-ok'); await warte(600);
  const neu = (await st(R)).stunden.find((x) => !fx.reihe.stunden.includes(x)), pfad = R + '/stunden/' + neu;
  let s = await st(pfad); assert.deepEqual(s.phasen.map((p) => p.minuten), [10, 20, 15, 15, 15, 5]); assert.match(s.phasen[0].auftraege[0].text, /Überschrift/);
  // Anpassen und speichern
  const pid = s.phasen[0].id; await page.fill('#ed-' + pid + '-min', '5'); await page.click('#ed-folf-aufgaben'); await page.click('.ed-folie [data-f$=".text"]'); await page.keyboard.press('Control+A'); await page.keyboard.type('Mein Auftrag'); await warte();
  s = await st(pfad); assert.equal(s.phasen[0].minuten, 5); assert.equal(s.phasen[0].auftraege[0].text, 'Mein Auftrag');
  // Denselben Baustein in zwei Stunden
  const einsetzen = async (sid) => { await page.click('#ed-s-' + sid); await page.click('#ed-phase-neu'); await page.click('#ed-phase-baustein'); await page.waitForTimeout(100); };
  await einsetzen('s01'); await page.screenshot({ path: out + '/p19-bausteine.png' });
  await page.click('#ed-bs-sprachhilfe-sehen'); await page.waitForTimeout(200); assert.match(await page.textContent('.tf-voll'), /Das will ich tun/); await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  await page.click('#ed-bs-tps'); await warte(); await einsetzen('s02'); await page.click('#ed-bs-tps'); await warte();
  const s2 = await st(R + '/stunden/s02'); assert.deepEqual(s2.phasen.at(-1).auftraege.map((a) => a.sozialform), ['Einzelarbeit', 'Partnerarbeit', 'Plenum']);
  await page.click('#ed-s-s01'); const p1 = (await st(R + '/stunden/s01')).phasen.at(-1).id; await page.click('#ed-fol-' + p1); await page.click('.ed-folie [data-f$=".text"]'); await page.keyboard.press('Control+A'); await page.keyboard.type('Nur hier anders'); await warte();
  assert.equal((await st(R + '/stunden/s01')).phasen.at(-1).auftraege[0].text, 'Nur hier anders'); assert.deepEqual(await st(R + '/stunden/s02'), s2, 'die andere Stunde bleibt');
  // Einsetzen in eine vorhandene Phase: Exit Ticket ans Ende von p2
  await page.click('#ed-fol-p2'); await page.click('#ed-p2-mehr > summary'); await page.click('#ed-p2-baustein'); await page.waitForTimeout(100); await page.click('#ed-p2-bs-exit'); await warte();
  assert.deepEqual((await st(R + '/stunden/s01')).phasen[1].folien.map((f) => f.typ), ['aufgaben', 'exit']);
  // Eigener Baustein aus der Phase, dann geändert ersetzen: die alte Fassung bleibt, die Stunde mit der ersten Kopie auch
  await page.click('#ed-p2-bssichern'); await page.waitForSelector('#baustein-dialog[open]'); await page.fill('#bs-name', ''); await page.click('#baustein-dialog-ok'); assert.match(await page.textContent('#baustein-dialog-meld'), /Namen/);
  await page.fill('#bs-name', 'Arbeit mit Exit'); await page.screenshot({ path: out + '/p19-sichern.png' }); await page.click('#baustein-dialog-ok'); await warte(400);
  const B = 'bausteine/arbeit-mit-exit', b1 = await st(B); assert.equal(b1.phase.de.auftraege.length, 2); assert.equal('variante' in b1.phase.de, false);
  await einsetzen('s03'); await page.click('#ed-bs-arbeit-mit-exit'); await warte(); const s3 = await st(R + '/stunden/s03'); assert.equal(s3.phasen.at(-1).titel, 'Arbeit');
  await page.click('#ed-s-s01'); await page.click('#ed-fol-p2'); if (!await page.isVisible('#ed-p2-titel')) await page.click('#ed-p2-mehr > summary');
  await page.fill('#ed-p2-titel', 'Anders'); await warte(); await page.click('#ed-p2-bssichern'); await page.selectOption('#bs-ziel', 'arbeit-mit-exit'); await page.click('#baustein-dialog-ok'); await warte(400);
  assert.equal((await st(B)).phase.de.titel, 'Anders'); assert.deepEqual(await st(R + '/stunden/s03'), s3, 'eingesetzte Kopie bleibt');
  assert.equal(await page.evaluate(() => window.__writes.filter(([p]) => p.startsWith('bausteine/arbeit-mit-exit/fassungen/')).at(-1)[1].dokument.phase.de.titel), 'Arbeit');
  // Umbenennen, weglegen, zurückholen
  await einsetzen('s04'); await page.click('#ed-bs-arbeit-mit-exit-aendern'); await page.fill('#bsa-name', 'Umbenannt'); await page.click('#baustein-aendern-ok'); await warte(400); assert.match(await page.textContent('#ed-bs-block'), /Umbenannt/);
  await page.click('#ed-bs-arbeit-mit-exit-aendern'); await page.click('#bsa-weg'); await page.click('#bsa-weg'); await warte(400); await page.click('#ed-bs-merk-aendern'); await warte(400);
  assert.equal(await page.locator('#ed-bs-merk').count(), 0); assert.deepEqual(await st('bausteine/merk'), { schemaVersion: 2, archiviert: true });
  await page.click('.ed-bs-weg > summary'); await page.click('#ed-bs-merk-her'); await warte(400); assert.equal(await page.locator('#ed-bs-merk').count(), 1); assert.equal((await st(B)).archiviert, true);
  // Herkunft an einer geholten Phase, mit dem heutigen Titel der Stunde
  await page.click('#ed-phase-holen'); await page.waitForTimeout(100); await page.click('#ed-ph-s02-p1'); await warte();
  const g = (await st(R + '/stunden/s04')).phasen.at(-1); assert.deepEqual([g.herkunft.stundeId, g.herkunft.reiheId, g.herkunft.stunde], ['s02', 'r1', 'Stunde 2']);
  if (!await page.isVisible('#ed-' + g.id + '-herkunft')) await page.click('#ed-' + g.id + '-mehr > summary'); assert.equal(await page.textContent('#ed-' + g.id + '-herkunft'), 'Geholt aus der Stunde "Stunde 2".');
  await page.locator('#ed-' + g.id + '-herkunft').scrollIntoViewIfNeeded(); await page.screenshot({ path: out + '/p19-herkunft.png' });
  // Stunde ohne Phasen: Verlauf nachträglich
  await page.click('#ed-stunden-neu'); await page.fill('#ed-neu-text', 'Rahmen'); await page.click('#ed-neu-ok'); await warte(600);
  await page.selectOption('#ed-grund-verlauf', 'gruppenpuzzle'); await page.click('#ed-grund'); await warte(); const rid = (await st(R)).stunden.find((x) => !fx.reihe.stunden.includes(x) && x !== neu);
  assert.equal((await st(R + '/stunden/' + rid)).phasen[1].titel, 'Expertengruppen');
  // Sichern enthält die Bibliothek, Einlesen in eine leere App bringt sie zurück
  const sicher = async (x) => { await x.evaluate(() => { location.hash = 'sichern'; }); await x.waitForTimeout(300); };
  await sicher(page); await page.click('#si-los'); await page.waitForSelector('#si-speichern:enabled'); await page.click('#si-speichern'); const datei = await page.evaluate(() => window.__dateien.at(-1));
  assert.ok(JSON.parse(datei.data).dokumente[B]); assert.deepEqual(fehler, []); await page.close();
  const leer = await seite({}, 'p19-leer', 'sichern', '2026-12-10', 1280, true); await leer.page.setInputFiles('#si-datei', { name: 's.json', mimeType: 'application/json', buffer: Buffer.from(datei.data) }); await leer.page.waitForSelector('#si-neu'); await leer.page.click('#si-neu'); await leer.page.waitForFunction(() => /eingelesen\.$/.test(document.getElementById('si-meld').textContent));
  const da = await leer.page.evaluate(() => window.__writes.map(([p]) => p)); assert.ok(da.includes(B) && da.includes('bausteine/merk') && da.some((p) => p.startsWith(B + '/fassungen/'))); assert.deepEqual(leer.fehler, []); await leer.page.close();
  // Handybreite: nichts läuft seitlich über
  const h = await seite(JSON.parse(JSON.stringify(store)), 'p19-handy', 'heute', '2026-12-10', 390, true); await h.page.evaluate(() => { location.hash = 'editor'; }); await h.page.waitForTimeout(400); await h.page.click('#ed-phase-neu'); await h.page.click('#ed-phase-baustein'); await h.page.waitForTimeout(150);
  assert.ok(await h.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await h.page.screenshot({ path: out + '/p19-handy.png', fullPage: true }); assert.deepEqual(h.fehler, []); await h.page.close();
});
// Paket 44: Blatt für Fehlende aus einer gehaltenen Stunde, mit dem Auftrag und der Hausaufgabe von diesem Tag
teile.push(async () => {
  const d = JSON.parse(JSON.stringify(store)), S1 = 'faecher/test/reihen/r1/stunden/s01';
  d[S1].notizPrivat = 'GEHEIM'; d[S1].phasen[0].gedanken = 'GEHEIM'; d[S1].phasen[0].material = ['Buch S. 14'];
  d['faecher/test/laeufe/l1/stunden/2026-12-09'] = { schemaVersion: 2, datum: '2026-12-09', stundeId: 's01', abgeschlossen: true, nachbereitet: true, notiz: 'GEHEIM', auftraege: {}, abweichungen: [{ ziel: { typ: 'auftrag', id: 'a1' }, neu: 'Heute anders' }], hausaufgabe: { text: 'Seite 15 lesen', bis: '2026-12-16' }, merkzettel: { text: 'GEHEIM' } };
  const { page, fehler } = await seite(d, 'p44', 'heute', '2026-12-10', 1280, true);
  assert.ok(await page.isHidden('#std-test-g1-2026-12-09'), 'der Rückblick ist zu'); await page.click('#mehr-test-g1 > summary');
  await page.click('#std-test-g1-2026-12-09'); await page.click('#sd-pdf'); await page.waitForSelector('#pdf-dialog[open]');
  assert.ok(await page.isVisible('#pdf-eh')); assert.ok(await page.isHidden('#pdf-schueler'));
  await page.selectOption('#pdf-fuer', 'schueler'); assert.ok(await page.isHidden('#pdf-eh')); assert.ok(await page.isVisible('#pdf-schueler')); assert.match(await page.textContent('#pdf-info'), /1 Seite A4/);
  await page.screenshot({ path: out + '/p44-dialog.png' }); await page.click('#pdf-dialog-ok'); await page.waitForTimeout(300);
  const f = await page.evaluate(() => { const x = window.__dateien.at(-1); return { name: x.filename, text: Array.from(x.data, (c) => String.fromCharCode(c)).join('') }; });
  assert.equal(f.name, '2026-12-09 Nacharbeiten Stunde 1.pdf'); writeFileSync(out + '/p44-blatt.pdf', Buffer.from(f.text, 'latin1'));
  assert.ok(!/GEHEIM|EH 1|Erwartung/.test(f.text)); for (const x of ['Heute anders', 'Auftrag 2', 'Buch S. 14', 'Seite 15 lesen', 'bis 16.12.2026']) assert.ok(f.text.includes(x), x);
  assert.deepEqual(fehler, []); await page.close();
});
// Paket 42: Suche in Logbuch und Archiv
teile.push(async () => {
  const d = JSON.parse(JSON.stringify(store)), R = 'faecher/test/reihen/r1';
  d[R + '/stunden/s77'] = { schemaVersion: 2, titel: 'Weggelegt', unterthemaId: 'u1', tagesziel: 'Papaya', minuten: 45, phasen: [] }; d[R].stundenArchiv = [{ id: 's77', nach: 's01', archiviert: '2026-12-01' }];
  // Donnerstag vor Monaten, aus einem abgeschlossenen Lauf: Der Tag steht nicht mehr im Stundenplan.
  d['faecher/test/laeufe/alt'] = { schemaVersion: 2, lerngruppeId: 'g1', reiheId: 'r1', status: 'abgeschlossen', start: '2026-08-20', position: { stundeId: 's01' } };
  d['faecher/test/laeufe/alt/stunden/2026-08-27'] = { schemaVersion: 2, datum: '2026-08-27', stundeId: 's02', notiz: 'Quitte war zu schwer', merkzettel: { text: 'Rhabarber' } };
  d['faecher/test/laeufe/alt/stunden/2026-08-28'] = { schemaVersion: 2, datum: '2026-08-28', stundeId: 's77', notiz: 'Walnuss' };
  for (const breite of [1280, 390]) {
    const { page, fehler } = await seite(d, 'p42', 'heute', '2026-12-10', breite);
    const suche = async (w) => { await page.click('#such-knopf'); await page.fill('#su-feld', w); await page.waitForSelector('.su-z'); assert.equal(await page.locator('.su-z').count(), 1, w); };
    await suche('quitte'); assert.match(await page.textContent('.su-z'), /Notiz · 27\.08\.2026/); await page.screenshot({ path: out + '/p42-suche-' + breite + '.png' });
    await page.click('.su-z'); await page.waitForSelector('#stunden-dialog[open]');
    assert.match(await page.textContent('#stunden-dialog .sd-kopf'), /Do 27\.08\.2026/); assert.equal(await page.inputValue('#lb-notiz'), 'Quitte war zu schwer'); assert.equal(await page.inputValue('#lb-wahl'), 's02');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'lb-notiz'); await page.click('#sd-zu');
    await suche('rhabarber'); await page.click('.su-z'); await page.waitForSelector('#stunden-dialog[open]'); assert.equal(await page.evaluate(() => document.activeElement.value), 'Rhabarber'); await page.click('#sd-zu');
    await suche('walnuss'); await page.click('.su-z'); await page.waitForSelector('#stunden-dialog[open]'); assert.match(await page.textContent('#sd-titel'), /Weggelegt/); await page.click('#sd-zu');
    await suche('papaya'); assert.match(await page.textContent('.su-z'), /Nicht in der Reihe/); await page.click('.su-z'); await page.waitForSelector('#ed-starchiv-s77');
    assert.ok(await page.isVisible('#ed-starchiv-s77')); assert.equal(await page.evaluate(() => document.activeElement.id), 'ed-starchiv-s77'); await page.screenshot({ path: out + '/p42-archiv-' + breite + '.png' });
    assert.deepEqual(fehler, []); await page.close();
  }
  // Im Tafelfenster gibt es keine Suche, weder über den Knopf noch über Strg+K
  const t = await seite(d, 'p42t', 'tafel', '2026-12-10', 1280); assert.ok(await t.page.isHidden('#such-knopf'));
  await t.page.keyboard.press('Control+k'); await t.page.evaluate(() => document.getElementById('such-knopf').click()); await t.page.waitForTimeout(150); assert.equal(await t.page.locator('#such-dialog').count(), 0); await t.page.close();
});
// Paket 46: weniger auf einmal, so wie Leonart die App sieht (nichts vorab aufgeklappt)
teile.push(async () => {
  const d = JSON.parse(JSON.stringify(store));
  d['faecher/test/lerngruppen/a0'] = { schemaVersion: 2, name: 'Freitagsgruppe', jahrgang: 9, schuljahr: '2026-27', wochenraster: [{ wochentag: 'Fr', stunde: 1, minuten: 80 }] };
  d['faecher/test/laeufe/l0'] = { ...d['faecher/test/laeufe/l1'], lerngruppeId: 'a0' };
  for (const breite of [1280, 390]) {
    const { page, fehler } = await seite(d, 'p46', 'heute', '2026-12-10', breite, true), warte = () => page.waitForTimeout(150);
    // Heute: offen steht die nächste Stunde, der Rest ist einen Klick weg und bleibt nach dem Neuzeichnen offen
    assert.ok(await page.isVisible('#std-test-g1-2026-12-10')); assert.ok(await page.isVisible('#unt-test-g1')); assert.ok(await page.isHidden('#termine-test-g1'));
    await page.click('#mehr-test-g1 > summary'); await warte(); assert.ok(await page.isVisible('#termine-test-g1')); assert.ok(await page.isHidden('#termine-test-a0'), 'nur diese Karte');
    await page.click('#dash-tag'); await warte(); await page.click('#dash-karten'); await warte(); assert.ok(await page.isVisible('#termine-test-g1'), 'bleibt offen');
    // Wegweiser: jeder Link führt in eine Ansicht, die es gibt
    await page.click('#nav-mehr > summary'); await page.click('.mehr-liste a[href="#hilfe"]'); await page.waitForSelector('.hilfe');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await page.screenshot({ path: out + '/p46-hilfe-' + breite + '.png', fullPage: true });
    const ziele = await page.$$eval('.hilfe li a', (l) => l.map((x) => x.getAttribute('href'))); assert.ok(ziele.length >= 10);
    for (const z of new Set(ziele)) { await page.evaluate(() => { location.hash = 'hilfe'; }); await page.waitForSelector('.hilfe'); await page.locator('.hilfe a[href="' + z + '"]').first().click(); await warte(); assert.equal(await page.evaluate(() => location.hash), z); assert.equal(await page.locator('.hilfe').count(), 0, z); assert.ok((await page.textContent('#main')).length > 40, z); }
    await page.evaluate(() => { location.hash = 'hilfe'; }); await page.waitForSelector('.hilfe'); await page.click('.hilfe button'); await page.waitForSelector('#such-dialog[open]'); await page.click('#su-zu');
    // Unterrichten: wer heute dran ist, steht vorn
    await page.evaluate(() => { location.hash = 'unterricht'; }); await warte();
    assert.match(await page.locator('.un-gruppe').first().textContent(), /Testgruppe.*Heute/); assert.doesNotMatch(await page.locator('.un-gruppe').nth(1).textContent(), /Heute/);
    // Klassen: Ändern ist zugeklappt
    await page.evaluate(() => { location.hash = 'klassen'; }); await warte(); assert.ok(await page.isHidden('#kl-aendern-test-g1')); await page.click('#kl-mehr-test-g1 > summary'); await page.click('#kl-aendern-test-g1'); await page.waitForSelector('#gruppe-dialog[open]');
    assert.deepEqual(fehler, []); await page.close();
  }
  // Hausaufgabe an die Tafel ohne Text: Die App sagt, was fehlt
  const { page: u, fehler: f2 } = await seite(d, 'p46u', 'unterricht', '2026-12-10', 1280, true); await u.click('#un-start-test-g1'); await u.waitForTimeout(300);
  await u.click('#un-ha-tafel'); assert.match(await u.textContent('#status'), /Schreib zuerst die Hausaufgabe/); assert.deepEqual(f2, []); await u.close();
});
// Paket 35: Alle Dialoge öffnen, die die anderen Teile auslassen. Die Prüfung selbst steckt in dialogWache.
teile.push(async () => {
  const d = JSON.parse(JSON.stringify(store));
  d['kalender/2026-27'] = { schemaVersion: 2, schuljahr: '2026-27', ereignisse: [
    { uid: 'f1', von: '2026-12-23', bis: '2027-01-02', titel: 'Weihnachtsferien', art: 'ferien' },
    { uid: 't1', von: '2026-12-14', bis: '2026-12-14', titel: 'Testtag', art: 'verkuerzt', minuten: 40 }] };
  const { page, fehler } = await seite(d, 'dialoge', 'heute', '2026-12-10');
  const gehe = async (hash) => { await page.evaluate((h) => { location.hash = h; }, hash); await page.waitForTimeout(300); };
  const auf = async (knopf, dialog) => { await page.click(knopf); await page.waitForSelector(dialog + '[open]'); };
  const zu = () => page.evaluate(() => document.querySelectorAll('dialog').forEach((x) => { x.close(); x.remove(); }));
  await auf('#such-knopf', '#such-dialog'); await zu();
  await auf('#termine-test-g1', '#termine-dialog'); await auf('#tl-neu', '#termin-dialog');
  // Der Dialogname kommt von der Überschrift, das Feld behält seine eigene Kennung.
  const name = () => page.evaluate(() => document.getElementById(document.getElementById('termin-dialog').getAttribute('aria-labelledby')).textContent);
  assert.equal(await name(), 'Neuer Termin'); assert.equal(await page.locator('input#td-titel').count(), 1); await zu();
  await auf('#termine-test-g1', '#termine-dialog'); await auf('#tl-k1', '#termin-dialog');
  assert.equal(await name(), 'Termin bearbeiten'); assert.equal(await page.inputValue('input#td-titel'), 'Klausur 2'); await zu();
  await gehe('editor'); await auf('#ed-pdf', '#pdf-dialog'); await zu();
  await gehe('klassen'); await auf('#kl-neu', '#gruppe-dialog'); await zu();
  await auf('#kl-plan-test-g1', '#plan-dialog'); await zu();
  await gehe('kalender'); await auf('#ke-neu', '#eigen-dialog'); await zu();
  await auf('.kal-bald button:has-text("Testtag")', '#kalnotiz-dialog'); await zu();
  await auf('[id^="kv-zeit-"]', '#zeitraum-dialog'); await zu();
  await auf('button.kv-tag >> nth=0', '#tag-dialog'); await zu();
  await page.selectOption('#jahrwahl', '2027-28'); await auf('#kf-neu', '#ferien-dialog'); await zu();
  assert.deepEqual(fehler, []); await page.close();
});
// Paket 43: Karten, Woche und Tag auf Heute, mit der erfundenen Schule. Mo nur in der A-Woche, Di nie Unterricht, Fr 18.12. fällt aus.
teile.push(async () => {
  const { page, fehler } = await seite(schule(), 'heute-ansichten', 'heute', '2026-12-14');
  const warte = () => page.waitForTimeout(200), klick = async (s) => { await page.click(s); await warte(); };
  const kopf = () => page.textContent('.d-kopf h2'), unter = () => page.textContent('.d-kopf .klein');
  const spalten = () => page.locator('.wr > li').evaluateAll((l) => l.map((x) => x.textContent.replace(/\u00ad/g, '')));
  // Start: die Karten, und nur eine Auswahl auf der Seite
  assert.deepEqual(await page.locator('.d-steuer .seg button').allTextContents(), ['Karten', 'Woche', 'Tag']); assert.equal(await page.locator('.d-kopf .seg').count(), 1);
  assert.equal(await page.getAttribute('#dash-karten', 'aria-pressed'), 'true'); assert.equal(await page.locator('.sp').count(), 3);
  assert.match(await unter(), /A-Woche/);
  // Woche: A-Woche mit Montag, Dienstag frei, Termin am Mittwoch, Ausfall am Freitag
  await klick('#dash-woche');
  assert.equal(await page.locator('.sp').count(), 0); assert.match(await kopf(), /Woche vom 14\. Dezember/); assert.match(await unter(), /A-Woche/);
  let sp = await spalten(); assert.equal(sp.length, 5);
  assert.match(sp[0], /Mo 14\.12\. · heute.*Englisch LK 11.*3\.\/4\. Stunde.*Socratic Seminar: preparation/);
  assert.match(sp[1], /Di 15\.12\.Kein Unterricht/); assert.match(sp[2], /Socratic Seminar \(graded contribution\)Englisch LK 11/);
  assert.match(sp[3], /Socratic Seminar/, 'Termin über zwei Tage steht an beiden'); assert.ok(sp[3].lastIndexOf('Englisch LK 11') < sp[3].indexOf('Religion Klasse 7'), 'Donnerstag nach Stunden geordnet');
  assert.match(sp[4], /pädagogischer Tag.*Entfällt: Religion GK 11/); assert.equal(await page.locator('.wr > li:nth-child(5) .std').count(), 0);
  await page.screenshot({ path: out + '/ui-heute-woche.png', fullPage: true });
  await klick('#std-englisch-lk11-2026-27-2026-12-14'); assert.match(await page.textContent('#stunden-dialog'), /Socratic Seminar: preparation/); await klick('#sd-zu');
  await klick('[id^="wr-t-englisch-"] >> nth=0'); assert.ok(await page.isVisible('#termin-dialog')); await page.evaluate(() => document.querySelectorAll('dialog').forEach((x) => { x.close(); x.remove(); }));
  // B-Woche davor: am Montag kein Englisch
  await klick('#dash-zurueck'); assert.match(await kopf(), /Woche vom 7\. Dezember/); assert.match(await unter(), /B-Woche/);
  sp = await spalten(); assert.match(sp[0], /Mo 07\.12\.Kein Unterricht/); assert.match(sp[2], /Englisch LK 11/); assert.match(sp[4], /Religion GK 11/);
  await klick('#dash-heute'); assert.match(await kopf(), /14\. Dezember/); assert.equal(await page.locator('#dash-heute').count(), 0);
  // Tag: heute groß, dann der Rest der Woche
  await klick('#dash-tag'); assert.match(await kopf(), /Montag, 14\. Dezember/); assert.match(await unter(), /A-Woche · heute/);
  assert.deepEqual(await page.locator('.tg-std h3').allTextContents(), ['Englisch LK 11']); assert.ok(await page.isVisible('#unt-englisch-lk11-2026-27'));
  assert.match(await page.textContent('.tg'), /You can write open questions/); assert.equal(await page.locator('.tg-liste li').count(), 3);
  await page.screenshot({ path: out + '/ui-heute-tag.png', fullPage: true });
  // Dienstag ohne Unterricht, dann ein Klick zum nächsten Unterrichtstag
  await klick('#dash-vor'); assert.match(await kopf(), /Dienstag, 15\. Dezember/); assert.match(await page.textContent('.tg'), /An diesem Tag hast du keinen Unterricht/);
  await klick('#dash-naechster'); assert.match(await kopf(), /Mittwoch, 16\. Dezember/); assert.equal(await page.locator('#unt-englisch-lk11-2026-27').count(), 0, 'Unterrichten nur am Tag selbst');
  // Freitag fällt aus, mit Grund
  await klick('#dash-vor'); assert.deepEqual(await page.locator('.tg-std h3').allTextContents(), ['Englisch LK 11', 'Religion Klasse 7']);
  await klick('#dash-vor'); assert.match(await page.textContent('.tg'), /pädagogischer Tag.*Entfällt: Religion GK 11.*keinen Unterricht/);
  // Nach dem Neuladen steht die zuletzt offene Ansicht da
  await page.reload(); await page.waitForTimeout(600); assert.equal(await page.getAttribute('#dash-tag', 'aria-pressed'), 'true'); assert.match(await kopf(), /Montag, 14\. Dezember/);
  await klick('#dash-karten'); await page.reload(); await page.waitForTimeout(600); assert.equal(await page.locator('.sp').count(), 3);
  assert.equal(await page.evaluate(() => window.__writes.length), 0, 'die Wahl der Ansicht schreibt nichts in die Datenbank');
  assert.deepEqual(fehler, []); await page.close();
  // Karten an einem Tag ohne Unterricht und mit Ausfall: nichts leuchtet, der Ausfalltag wird übersprungen
  const di = await seite(schule(), 'heute-dienstag', 'heute', '2026-12-15');
  assert.equal(await di.page.locator('.sp.jetzt').count(), 0); assert.doesNotMatch(await di.page.textContent('.d-spalten'), /18\.12\./);
  await di.page.click('#dash-tag'); await di.page.waitForTimeout(200);
  assert.match(await di.page.textContent('.d-kopf h2'), /Mittwoch, 16\. Dezember/, 'heute frei: der nächste Unterrichtstag'); assert.match(await di.page.textContent('.d-kopf .klein'), /nächster Unterrichtstag, morgen/);
  await di.page.click('#dash-zurueck'); await di.page.waitForTimeout(200); assert.match(await di.page.textContent('.d-kopf h2'), /Dienstag, 15\. Dezember/, 'zurück zum freien Tag geht');
  await di.page.click('#dash-woche'); await di.page.waitForTimeout(200); assert.match(await di.page.textContent('.wr .heute'), /Di 15\.12\. · heuteKein Unterricht/);
  assert.deepEqual(di.fehler, []); await di.page.close();
  // Handy: kein seitliches Schieben in allen drei Ansichten
  const h = await seite(schule(), 'heute-handy', 'heute', '2026-12-14', 390);
  for (const m of ['karten', 'woche', 'tag']) { await h.page.click('#dash-' + m); await h.page.waitForTimeout(200); assert.equal(await h.page.evaluate(() => document.documentElement.scrollWidth), 390, m); }
  assert.deepEqual(h.fehler, []); await h.page.close();
});
// Paket 38: Sicherung mit Bildern, hin und zurück in eine leere App, mehr als 1000 Dokumente, Hinweis, frühere Fassungen
teile.push(async () => {
  const app = readFileSync(new URL('../dist/index.html', import.meta.url)), S1 = 'faecher/test/reihen/r1/stunden/s01', warteMeld = (p, r) => p.waitForFunction((x) => new RegExp(x).test(document.getElementById('si-meld').textContent), r);
  // Eine App mit eigener Bildablage: ablage = Map(Kennung -> { typ, body }). o.fetchZu: Bilder lassen sich nur anzeigen, nicht als Datei lesen. o.voll: Hochladen scheitert ab dem n-ten Bild.
  const appSeite = async (daten, name, hash, ablage, o = {}) => {
    const { page, fehler } = await seite(daten, name, hash, o.tag || '2026-12-10', o.breite || 1280, true); let nr = 0;
    await page.route('http://app.test/**', (r) => {
      const u = new URL(r.request().url()), id = u.pathname.split('/_blob/')[1]; if (!id) return r.fulfill({ contentType: 'text/html', body: app });
      if (o.fetchZu && r.request().resourceType() === 'fetch') return r.abort();
      const b = ablage.get(id); return b ? r.fulfill({ contentType: b.typ, body: b.body }) : r.fulfill({ status: 404, body: '' });
    });
    await page.exposeFunction('__ablegen', (typ, b64) => { nr += 1; if (o.voll && nr >= o.voll) return null; const id = name + '-neu' + nr; ablage.set(id, { typ, body: Buffer.from(b64, 'base64') }); return id; });
    await page.exposeFunction('__liste', () => [...ablage].map(([id, b]) => ({ id, url: '/_blob/' + id, contentType: b.typ, sizeBytes: b.body.length, createdAt: '' })));
    if (!o.ohneAssets) await page.addInitScript(() => { window.__assets = {
      upload: async (blob, opt) => { const b64 = await new Promise((ja) => { const r = new FileReader(); r.onload = () => ja(String(r.result).split(',')[1]); r.readAsDataURL(blob); }); const id = await window.__ablegen((opt && opt.type) || blob.type, b64); if (!id) throw { code: 'quota_or_state' }; return { id, url: '/_blob/' + id, sizeBytes: blob.size, contentType: blob.type }; },
      list: async () => ({ assets: await window.__liste(), usage: {} }) }; });
    await page.goto('http://app.test/index.html#' + hash); await page.waitForTimeout(700);
    return { page, fehler: () => fehler.filter((x) => !/_blob|Failed to load resource|ERR_FAILED|NetworkError|access control/.test(x)), stand: () => page.evaluate(() => { const l = {}; window.__writes.forEach(([p, v]) => { l[p] = v; }); return l; }) };
  };
  const lies = async (x, text) => { assert.ok(await x.page.locator('#si-datei').isEnabled()); await x.page.setInputFiles('#si-datei', { name: 'sicherung.json', mimeType: 'application/json', buffer: Buffer.from(text) }); await x.page.waitForSelector('#si-vergleich'); };
  const daten = JSON.parse(JSON.stringify(store)), bildFolie = (id, a) => ({ id, typ: 'bild', titel: 'Bild', inhalt: { assetId: a, alt: 'Farben' } });
  daten[S1].phasen[0].folien = (daten[S1].phasen[0].folien || []).concat(bildFolie('f91', 'rot'), bildFolie('f92', 'blau'), bildFolie('f93', 'verloren'));
  daten[S1 + '/fassungen/a'] = { schemaVersion: 2, gesichert: '2026-01-01T00:00:00.000Z', grund: 'x', dokument: JSON.parse(JSON.stringify(daten[S1])) };
  // 2300 Fassungen, je drei mit demselben Zeitpunkt, die Kennungen laufen gegen die Zeit
  for (let i = 0; i < 2300; i += 1) daten['faecher/test/reihen/r1/fassungen/z' + String(9999 - i)] = { schemaVersion: 2, gesichert: new Date(Date.UTC(2026, 0, 1, 0, Math.floor(i / 3))).toISOString(), grund: 'Test', dokument: { nr: i } };
  const leerSeite = await seite({}, 'p38-bilder', 'heute'), male = async (f) => Buffer.from(await leerSeite.page.evaluate((c) => { const k = document.createElement('canvas'); k.width = 40; k.height = 30; const g = k.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, 40, 30); return k.toDataURL('image/png').split(',')[1]; }, f), 'base64');
  const rot = await male('#c00'), blau = await male('#00c'); await leerSeite.page.close();
  const ablage = new Map([['rot', { typ: 'image/png', body: rot }], ['blau', { typ: 'image/png', body: blau }]]);
  const a = await appSeite(JSON.parse(JSON.stringify(daten)), 'p38', 'heute', ablage);
  assert.match(await a.page.textContent('#si-hinweis'), /noch keine Sicherung mit Bildern/); await a.page.click('#si-hinweis a'); await a.page.waitForTimeout(300);
  await a.page.click('#si-los'); await a.page.waitForSelector('#si-speichern:enabled'); assert.match(await a.page.textContent('#si-meld'), /und 2 Bilder gelesen\. Die Datei ist bereit\. 1 Bild ließ sich nicht lesen und fehlt darin/);
  await a.page.screenshot({ path: out + '/p38-sichern.png' }); await a.page.click('#si-speichern'); await a.page.waitForTimeout(200);
  const text = (await a.page.evaluate(() => window.__dateien.at(-1))).data, roh = JSON.parse(text);
  assert.deepEqual(roh.dokumente, daten, 'jedes Dokument, auch über 1000 in einer Sammlung');
  assert.deepEqual(Object.keys(roh.bilder).sort(), ['blau', 'rot']); assert.equal(roh.bilder.rot.weg, 'direkt'); assert.ok(Buffer.from(roh.bilder.rot.daten, 'base64').equals(rot));
  assert.equal((await a.stand())['live/sicherung'].tag, '2026-12-10'); assert.match(await a.page.textContent('main'), /Zuletzt gesichert am 10\.12\.2026/);
  await a.page.evaluate(() => { location.hash = 'heute'; }); await a.page.waitForTimeout(300); assert.equal(await a.page.locator('#si-hinweis').count(), 0, 'nach dem Sichern ist der Hinweis weg');
  // Dieselbe App: nichts zu tun, nichts hochzuladen
  await a.page.evaluate(() => { location.hash = 'sichern'; }); await a.page.waitForTimeout(200); await lies(a, text);
  assert.match(await a.page.textContent('#si-vergleich'), /^.*0 Dokumente fehlen[\s\S]*0 sehen hier anders[\s\S]*2 sind schon hier, 1 fehlt auch in der Datei/); assert.equal(await a.page.locator('#si-neu, #si-alles').count(), 0);
  assert.deepEqual(a.fehler(), []); await a.page.close();
  // Leere App mit eigener Ablage: neue Kennungen in Folie und Fassung, dasselbe Bild dahinter
  const neu = new Map(), b = await appSeite({}, 'p38-leer', 'sichern', neu); await lies(b, text);
  assert.match(await b.page.textContent('#si-bilder'), /2 fehlen hier und werden mit hochgeladen, 1 fehlt auch in der Datei/); await b.page.screenshot({ path: out + '/p38-einlesen.png' });
  await b.page.click('#si-neu'); await warteMeld(b.page, 'und 2 Bilder eingelesen\\.$'); const st = await b.stand(), fol = (d) => d.phasen[0].folien.slice(-3).map((f) => f.inhalt.assetId);
  assert.equal(neu.size, 2); const [r1, b1, v1] = fol(st[S1]); assert.ok(neu.get(r1).body.equals(rot) && neu.get(b1).body.equals(blau) && v1 === 'verloren'); assert.deepEqual(fol(st[S1 + '/fassungen/a'].dokument), [r1, b1, v1]);
  assert.equal(Object.keys(st).length, Object.keys(daten).length); assert.ok((await b.page.evaluate(() => window.__writes)).every(([, v]) => v !== null), 'gelöscht wird nichts');
  // Noch einmal dieselbe Datei: Die Bilder werden am Inhalt erkannt, es entsteht nichts doppelt
  await lies(b, text); assert.match(await b.page.textContent('#si-vergleich'), /0 Dokumente fehlen[\s\S]*0 sehen hier anders[\s\S]*2 sind schon hier/); assert.equal(await b.page.locator('#si-neu, #si-alles').count(), 0);
  // Ein Bild ist aus der Ablage verschwunden: Die Stunde ist gleich, bekommt aber ihr Bild zurück
  neu.delete(r1); const datei2 = JSON.stringify({ ...roh, dokumente: { [S1]: st[S1] }, bilder: { [r1]: roh.bilder.rot } }); await lies(b, datei2); assert.match(await b.page.textContent('#si-vergleich'), /1 sind gleich, aber ihr Bild fehlt hier/);
  await b.page.click('#si-neu'); await warteMeld(b.page, 'und 1 Bild eingelesen\\.$'); assert.ok(neu.get(fol((await b.stand())[S1])[0]).body.equals(rot)); assert.deepEqual(b.fehler(), []); await b.page.close();
  // Hochladen scheitert beim zweiten Bild: kein Dokument geändert, zweiter Anlauf macht weiter
  const voll = new Map(), c = await appSeite({}, 'p38-voll', 'sichern', voll, { voll: 2 }); await lies(c, text); await c.page.click('#si-neu'); await warteMeld(c.page, 'An deinen Stunden ist noch nichts geändert');
  assert.deepEqual(await c.stand(), {}); assert.equal(voll.size, 1); await lies(c, text); assert.match(await c.page.textContent('#si-bilder'), /1 ist schon hier, 1 fehlt hier und wird mit hochgeladen/); await c.page.close();
  // Bilder nur anzeigbar: Umweg über die Zeichenfläche. Ohne Upload-Recht sagt der Vergleich es vorher.
  const d = await appSeite(JSON.parse(JSON.stringify(store0(daten))), 'p38-umweg', 'sichern', ablage, { fetchZu: true, ohneAssets: true }); await d.page.click('#si-los'); await d.page.waitForSelector('#si-speichern:enabled'); await d.page.click('#si-speichern'); await d.page.waitForTimeout(200);
  const um = JSON.parse((await d.page.evaluate(() => window.__dateien.at(-1))).data).bilder; assert.equal(um.rot.weg, 'kopie'); assert.ok(um.rot.daten.length > 50);
  await d.page.close(); const e = await appSeite({}, 'p38-ohne', 'sichern', new Map(), { ohneAssets: true, breite: 390 }); await lies(e, text); assert.match(await e.page.textContent('#si-bilder'), /nicht hochgeladen, weil diese Ansicht das nicht darf/); assert.equal(await e.page.evaluate(() => document.documentElement.scrollWidth), 390); await e.page.close();
  function store0(x) { return Object.fromEntries(Object.entries(x).filter(([p]) => !p.includes('/fassungen/'))); }
});
// Paket 38: der Hinweis nach vier Wochen und die früheren Fassungen von Klasse und Fach
teile.push(async () => {
  for (const [tag, da] of [['2026-11-12', false], ['2026-11-11', true]]) { const x = await seite({ ...JSON.parse(JSON.stringify(store)), 'live/sicherung': { tag } }, 'p38-hinweis', 'heute', '2026-12-10', 1280, true); assert.equal(await x.page.locator('#si-hinweis').count(), da ? 1 : 0, tag); if (da) assert.match(await x.page.textContent('#si-hinweis'), /vom 11\.11\.2026/); await x.page.close(); }
  const l = await seite({}, 'p38-hinweis-leer', 'heute', '2026-12-10'); assert.equal(await l.page.locator('#si-hinweis').count(), 0, 'leere App: kein Hinweis'); await l.page.close();
  const d = JSON.parse(JSON.stringify(store)), { page, fehler } = await seite(d, 'p38-fassungen', 'klassen', '2026-12-10', 1280, true), G = 'faecher/test/lerngruppen/g1', letzt = (p) => page.evaluate((x) => (window.__writes.filter(([y]) => y === x).at(-1) || [])[1], p);
  const auf = async () => { if (!await page.locator('#kl-fassungen-test-g1').isVisible()) await page.click('#kl-mehr-test-g1 > summary'); };
  await auf(); await page.click('#kl-fassungen-test-g1'); await page.waitForSelector('#fassungen-dialog[open]'); assert.match(await page.textContent('#fassungen-dialog'), /noch keine frühere Fassung/); assert.equal(await page.locator('#fassungen-dialog-ok').isVisible(), false); await page.click('#fassungen-dialog-zu');
  const vorher = store[G].name; await auf(); await page.click('#kl-aendern-test-g1'); await page.locator('#gruppe-dialog input[type=text]').first().fill('Neuer Name'); await page.click('#gruppe-dialog-ok'); await page.waitForTimeout(400); assert.equal((await letzt(G)).name, 'Neuer Name');
  await auf(); await page.click('#kl-fassungen-test-g1'); await page.waitForSelector('#fa-0'); assert.ok((await page.textContent('.fa-liste')).includes(vorher)); await page.click('#fassungen-dialog-ok'); assert.match(await page.textContent('#fassungen-dialog-meld'), /erst eine Fassung/);
  await page.check('#fa-0'); await page.screenshot({ path: out + '/p38-fassungen.png' }); await page.click('#fassungen-dialog-ok'); await page.waitForTimeout(400); assert.deepEqual(await letzt(G), store[G], 'die Klasse ist wieder wie vorher');
  await auf(); await page.click('#kl-fassungen-test-g1'); await page.waitForSelector('#fa-0'); assert.match(await page.textContent('.fa-liste'), /Neuer Name/, 'auch der abgelöste Stand bleibt'); await page.click('#fassungen-dialog-zu');
  await page.click('#kl-fach-test'); await page.fill('#kfa-name', 'Anderes Fach'); await page.click('#fach-dialog-ok'); await page.waitForTimeout(400); await page.click('#kl-fach-test'); await page.click('#kfa-fassungen'); await page.waitForSelector('#fa-0'); await page.check('#fa-0'); await page.click('#fassungen-dialog-ok'); await page.waitForTimeout(400);
  assert.equal((await letzt('faecher/test')).name, store['faecher/test'].name); assert.deepEqual(fehler, []); await page.close();
});
// Paket 26 E: Zufallsgruppen aus den Tafel-Werkzeugen
teile.push(async () => {
  const { page, fehler } = await seite(JSON.parse(JSON.stringify(store)), 'gruppen', 'unterricht', '2026-12-10', 1280, true), tafel = () => page.evaluate(() => window.__writes.filter((x) => x[0] === 'live/tafel').at(-1)[1]);
  await page.click('#un-start-test-g1'); await page.waitForTimeout(400); await page.click('#un-werkzeuge > summary'); await page.waitForTimeout(100);
  await page.click('#un-gr-2'); assert.match(await page.textContent('#un-gr-meld'), /Zahl von 2 bis 35/); await page.fill('#un-gr-zahl', '36'); await page.click('#un-gr-3'); assert.match(await page.textContent('#un-gr-meld'), /2 bis 35/); await page.evaluate(() => window.dispatchEvent(new HashChangeEvent('hashchange'))); assert.match(await page.textContent('#un-gr-meld'), /2 bis 35/, 'bleibt beim Neuzeichnen');
  await page.fill('#un-gr-zahl', '15'); await page.click('#un-gr-2'); await page.waitForTimeout(300);
  const L = await tafel(); assert.equal(L.ansicht, 'gruppen'); assert.equal(L.gruppen.liste.length, 7); assert.equal(await page.locator('.un-links .tf-gr li').count(), 7); await page.screenshot({ path: out + '/p26e-gruppen.png' });
  await page.click('#un-gr-3'); await page.waitForTimeout(300); assert.equal((await tafel()).gruppen.liste.length, 5); const wurf = (await tafel()).gruppen;
  await page.click('#un-gr-zeigen'); await page.waitForTimeout(300); assert.equal((await tafel()).ansicht, 'aufgaben'); assert.equal(await page.locator('.un-links .tf-gr').count(), 0); assert.match(await page.textContent('#un-gr-zeigen'), /Wieder zeigen/);
  await page.click('#un-gr-zeigen'); await page.waitForTimeout(300); assert.deepEqual((await tafel()).gruppen, wurf, 'dieselben Gruppen noch einmal');
  // Jede Anzahl passt auf die Folie, auch mit Timer daneben
  await page.click('#un-uhrknopf'); await page.click('#un-timer-5'); for (const n of [2, 8, 19, 24, 30, 35]) for (const g of [2, 3]) { await page.fill('#un-gr-zahl', String(n)); await page.click('#un-gr-' + g); await page.waitForTimeout(150);
    const zu = await page.evaluate(() => { const tf = document.querySelector('.un-links .tf').getBoundingClientRect(), fuss = document.querySelector('.un-links .tf .tf-fuss').getBoundingClientRect(), t = document.querySelector('.un-links .tf .timer').getBoundingClientRect(); return [...document.querySelectorAll('.tf-gr li')].filter((li) => { const b = li.getBoundingClientRect(), s = li.querySelector('span'), r = document.createRange(); r.selectNodeContents(s); const w = r.getBoundingClientRect(); return b.bottom > fuss.top + 1 || b.right > tf.right || w.right > b.right || (w.right > t.left && w.left < t.right && w.bottom > t.top && w.top < t.bottom); }).length; });
    assert.equal(zu, 0, n + ' zu ' + g + ' passt'); if (n === 35 && g === 2) await page.screenshot({ path: out + '/p26e-35.png' }); }
  // Weiter führt zurück zur Folie, nichts davon steht im Logbuch
  await page.click('#un-weiter'); await page.waitForTimeout(900); assert.equal((await tafel()).ansicht, 'aufgaben'); assert.ok(!(await page.evaluate(() => JSON.stringify(window.__writes.filter((x) => x[0].includes('/laeufe/'))))).includes('gruppen'));
  assert.deepEqual(fehler, []); await page.close();
});
// Paket 47: eine eigene Einheit von null bis zur Tafel, ohne Fachprojekt
teile.push(async () => {
  const d = JSON.parse(JSON.stringify(store)), LF = 'faecher/test/laeufe/', NEU = 'faecher/test/reihen/islam-kennenlernen';
  d['faecher/test/lerngruppen/g7'] = { ...fx.lerngruppe, name: 'Klasse 7', jahrgang: 7, wochenraster: [{ wochentag: 'Di', stunde: 3, minuten: 45 }] };
  d['faecher/test/reihen/leer'] = { schemaVersion: 2, titel: 'Nur eine Idee', jahrgang: 7, ziele: [], unterthemen: [], stunden: [], reife: 'skizze' };
  d[LF + 'g7-leer'] = { schemaVersion: 2, lerngruppeId: 'g7', reiheId: 'leer', schuljahr: '2026-27', status: 'geplant', start: '2026-12-01' };
  const { page, fehler } = await seite(d, 'einheit', 'planen', '2026-12-10', 1280, true); page.setDefaultTimeout(5000);
  const st = (q, p) => q.evaluate((x) => window.__uoStore(x), p), wart = (q, fn, a) => q.waitForFunction(fn, a);
  await page.click('#kat-neu'); await page.selectOption('#neu-fach', 'test'); await page.fill('#neu-titel', 'Islam kennenlernen'); await page.fill('#neu-jg', '7'); await page.click('#neu-ok');
  await page.waitForSelector('#ed-neu-modus'); assert.match(await page.textContent('.ed-kopf h2'), /Islam kennenlernen/, 'die neue Reihe ist gleich offen');
  // Unterthemen, Stunden und Verlauf in einem Feld
  await page.click('#ed-neu-modus'); assert.equal(await page.inputValue('#ed-neu-verlauf'), 'ohne'); await page.click('#ed-neu-ok'); assert.match(await page.textContent('#ed-neu-meld'), /mindestens eine Zeile/);
  await page.fill('#ed-neu-text', '# Was glauben Muslime?\nMohammed\nDer Koran\nLeben heute:\nDie Moschee'); assert.equal(await page.textContent('#ed-neu-zahl'), 'Das werden 2 Unterthemen und 3 Stunden.');
  await page.fill('#ed-neu-min', '45'); await page.selectOption('#ed-neu-verlauf', ''); await page.click('#ed-neu-ok'); await page.waitForSelector('#ed-s-s03');
  let r = await st(page, NEU); assert.deepEqual(r.unterthemen.map((u) => [u.leitfrage || u.titel, u.kurzname]), [['Was glauben Muslime?', 'Was glauben Muslime'], ['Leben heute', 'Leben heute']]); assert.equal(r.reife, 'rahmen');
  const s1 = await st(page, NEU + '/stunden/s01'); assert.equal(s1.phasen.reduce((n, p) => n + p.minuten, 0), 45); assert.equal((await st(page, NEU + '/stunden/s03')).unterthemaId, r.unterthemen[1].id);
  assert.equal(await page.locator('.ed-termin').count(), 0);
  // Unterthema umbenennen und dazunehmen, direkt in der Liste
  await page.click('#ed-utn-' + r.unterthemen[1].id); await page.fill('#ut-name', ''); await page.click('#ut-dialog-ok'); assert.match(await page.textContent('#ut-dialog-meld'), /Namen/);
  await page.fill('#ut-name', 'was GLAUBEN muslime?'); await page.click('#ut-dialog-ok'); assert.match(await page.textContent('#ut-dialog-meld'), /schon/);
  await page.fill('#ut-name', 'Muslime in Deutschland'); await page.fill('#ut-kurz', ''); await page.click('#ut-dialog-ok'); await page.click('#ed-ut-neu'); await page.fill('#ut-name', 'Und wir?'); await page.click('#ut-dialog-ok');
  await wart(page, (p) => (window.__uoStore(p).unterthemen || []).length === 3, NEU); r = await st(page, NEU); assert.deepEqual(r.unterthemen.map((u) => u.titel || u.leitfrage).slice(1), ['Muslime in Deutschland', 'Und wir?']); assert.equal(r.unterthemen[1].kurzname, 'Muslime in Deutschland');
  // Einplanen: Klasse im Jahrgang vorn, Vorschlag ist der erste freie Termin
  await page.click('#ed-zuweisen'); assert.deepEqual(await page.$$eval('#zw-gruppe option', (l) => l.map((x) => x.value)), ['g7', 'g1']); assert.equal(await page.inputValue('#zw-start'), '2026-12-15'); assert.match(await page.textContent('#zw-lage'), /Erste Stunde am Di 15\.12\.2026\. Letzte Stunde am Di/);
  await page.fill('#zw-start', ''); await page.click('#zuweisen-dialog-ok'); assert.match(await page.textContent('#zuweisen-dialog-meld'), /Datum/); await page.fill('#zw-start', '2026-12-20'); await page.locator('#zw-start').blur(); assert.match(await page.textContent('#zw-lage'), /Erste Stunde am Di 22\.12\.2026/);
  await page.click('#zuweisen-dialog-ok'); await page.waitForSelector('.ed-termin'); const lid = LF + 'g7-islam-kennenlernen'; assert.deepEqual(await st(page, lid), { schemaVersion: 2, lerngruppeId: 'g7', reiheId: 'islam-kennenlernen', schuljahr: '2026-27', status: 'geplant', start: '2026-12-20', unsicher: [] });
  assert.equal(await page.locator('.ed-termin').count(), 3); assert.equal(await page.textContent('#ed-s-s01 .ed-termin'), 'Di 22.12.'); await page.screenshot({ path: out + '/p47-termine.png', fullPage: true });
  // Datum ändern, warnen, zurücknehmen und wieder einplanen
  await page.click('#ed-termin-aendern'); await page.fill('#kz-start', '2026-12-14'); await page.fill('#kz-ende', '2026-12-16'); await page.locator('#kz-ende').blur(); assert.match(await page.textContent('#kz-lage.warn'), /2 Stunden liegen nach dem geplanten Ende/);
  await page.fill('#kz-ende', ''); await page.click('#zeitraum-dialog-ok'); await wart(page, () => /15\.12/.test((document.querySelector('#ed-s-s01 .ed-termin') || {}).textContent)); assert.equal((await st(page, lid)).start, '2026-12-14');
  await page.click('#ed-reihe-mehr > summary'); await page.click('#ed-reihe-weg'); assert.match(await page.textContent('#ed-nachricht'), /noch in Klasse 7 eingeplant/); assert.equal((await st(page, NEU)).archiviert, undefined);
  await page.click('#ed-termin-aendern'); await page.click('#kz-weg'); assert.equal((await st(page, lid)).status, 'geplant', 'erst der zweite Klick zählt'); await page.click('#kz-weg'); await page.waitForSelector('#ed-zuweisen'); assert.equal((await st(page, lid)).status, 'abgebrochen');
  await page.click('#ed-zuweisen'); await page.fill('#zw-start', '2026-12-15'); await page.click('#zuweisen-dialog-ok'); await page.waitForSelector('.ed-termin'); assert.deepEqual([(await st(page, lid)).status, (await st(page, lid)).zurueckgenommen], ['geplant', undefined]);
  // Umbenennen, kopieren, weglegen, zurückholen
  const mehr = async () => { if (!await page.isVisible('#ed-reihe-aendern')) await page.click('#ed-reihe-mehr > summary'); };
  await mehr(); await page.click('#ed-reihe-aendern'); await page.fill('#ra-titel', 'nur eine idee'); await page.click('#reihe-aendern-dialog-ok'); assert.match(await page.textContent('#reihe-aendern-dialog-meld'), /schon eine Reihe/); await page.fill('#ra-titel', 'Islam'); await page.fill('#ra-lf', 'Was ist Islam?'); await page.click('#reihe-aendern-dialog-ok');
  await wart(page, (p) => window.__uoStore(p).titel === 'Islam', NEU); assert.equal((await st(page, NEU)).leitfrage, 'Was ist Islam?'); const original = await page.evaluate((p) => JSON.stringify(Object.entries(window.__uoStore()).filter(([k]) => k.startsWith(p))), NEU);
  await mehr(); await page.click('#ed-reihe-kopieren'); assert.equal(await page.inputValue('#rk-titel'), 'Islam (Kopie)'); await page.fill('#rk-jg', '8'); await page.click('#reihe-kopieren-dialog-ok'); await wart(page, () => /Islam \(Kopie\)/.test(document.querySelector('.ed-kopf small').textContent));
  const kop = await st(page, 'faecher/test/reihen/islam-kopie'); assert.equal(kop.jahrgang, 8); assert.deepEqual(kop.stunden, ['s01', 's02', 's03']); assert.deepEqual(await st(page, 'faecher/test/reihen/islam-kopie/stunden/s01'), await st(page, NEU + '/stunden/s01'));
  assert.equal(await page.evaluate((p) => JSON.stringify(Object.entries(window.__uoStore()).filter(([k]) => k.startsWith(p))), NEU), original, 'das Original bleibt'); assert.equal(await page.locator('#ed-zuweisen').count(), 1, 'die Kopie ist in keiner Klasse');
  await mehr(); await page.click('#ed-reihe-weg'); await page.click('#reihe-weg-dialog-ok'); await page.waitForSelector('#k-weg'); assert.equal(await page.locator('#kat-test-islam-kopie').count(), 0); assert.match(await page.textContent('#kat-test-islam-kennenlernen'), /0 von 3 Stunden ausgearbeitet/);
  await page.click('#k-weg > summary'); await page.click('#k-weg-test-islam-kopie'); await page.waitForSelector('#kat-test-islam-kopie'); assert.equal((await st(page, 'faecher/test/reihen/islam-kopie')).archiviert, undefined); assert.equal(await page.locator('#k-weg').count(), 0);
  // Erster Termin: Die leere Reihe davor hält nichts auf, Heute und Unterrichten kennen die neue Reihe
  const danach = await page.evaluate(() => window.__uoStore()); assert.deepEqual(fehler, []); await page.close();
  const { page: q, fehler: f2 } = await seite(danach, 'einheit2', 'heute', '2026-12-15', 1280, true); q.setDefaultTimeout(5000);
  const karte = q.locator('article.sp', { hasText: 'Klasse 7' }); assert.match(await karte.innerText(), /Mohammed/); assert.match(await karte.innerText(), /Geplant: Islam/); await q.click('#unt-test-g7'); await q.waitForSelector('.un-kopf');
  assert.equal((await st(q, lid)).status, 'geplant', 'ein kurzer Blick startet die Reihe nicht'); await q.click('#un-weiter'); await wart(q, (p) => window.__uoStore(p).status === 'laufend', lid); assert.equal((await st(q, lid)).start, '2026-12-15'); assert.equal((await st(q, lid)).position.stundeId, 's01'); assert.equal((await st(q, LF + 'g7-leer')).status, 'geplant', 'die andere Reihe bleibt, wie sie war');
  assert.deepEqual(f2, []); await q.close();
  // Läuft noch eine andere Reihe, fragt die App, statt sie still zu beenden
  danach[LF + 'g7-leer'].status = 'laufend'; const { page: w, fehler: f3 } = await seite(danach, 'einheit3', 'unterricht', '2026-12-15', 390, true); w.setDefaultTimeout(5000);
  await w.click('#un-start-test-g7'); assert.equal(await w.inputValue('#ud-gruppe'), 'g7'); assert.match(await w.textContent('#ud-andere'), /Gerade läuft in der Gruppe noch: Nur eine Idee/); assert.ok(await w.isVisible('#ud-beenden')); assert.equal((await w.evaluate(() => window.__writes)).filter((x) => x[0].includes('/laeufe/')).length, 0);
  assert.ok(await w.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); assert.deepEqual(f3, []); await w.close();
});
// Paket 48: Die Uhr steht auf jeder Folie an derselben Stelle, nichts liegt darunter, rückwärts und als Stoppuhr
teile.push(async () => {
  const d = JSON.parse(JSON.stringify(store)), lang = 'Ein ziemlich langer Titel, der über die ganze Breite der Folie reicht und noch ein Stück weiter geht';
  const p1 = d['faecher/test/reihen/r1/stunden/s01'].phasen[0]; p1.titel = lang; p1.schrittweise = 'alles'; p1.auftraege = Array.from({ length: 4 }, (_, i) => ({ id: 'u' + i, text: 'Lies den Abschnitt ' + (i + 1) + ' und markiere alles, was mit der Frage der Stunde zu tun hat. Notiere drei Stichworte dazu.', ebene: 1, symbole: [], unterpunkte: [], stil: 'abc' }));
  p1.folien = [{ id: 'aufgaben', typ: 'aufgaben' }, { id: 'f1', typ: 'tabelle', inhalt: { titel: 'T', spalten: ['A', 'B'], zeilen: [['1', '2'], ['3', '4']], lage: { x: 0, y: -9, s: 1 } } }, { id: 'f2', typ: 'mindmap', inhalt: { titel: 'M', mitte: 'Mitte', verteilung: 'inhalt', aeste: [{ text: 'Oben rechts', punkte: ['eins', 'zwei'], platz: { x: 90, y: 3, s: 1.6 } }, { text: 'B', punkte: [] }] } },
    { id: 'f3', typ: 'merk', inhalt: { titel: lang, text: 'Kurz.', punkte: [] } }, { id: 'f4', typ: 'bild', inhalt: { titel: '', assetId: 'asset_1', vollbild: true } }, { id: 'f5', typ: 'exit', inhalt: { titel: lang, punkte: [{ anzahl: 1, text: 'Frage' }] } }];
  Object.keys(d).filter((k) => k.startsWith('faecher/test/laeufe/') && k.includes('/stunden/')).forEach((k) => delete d[k]); Object.keys(d).filter((k) => /^faecher\/test\/laeufe\/[^/]+$/.test(k) && d[k].reiheId === 'r1').forEach((k) => { d[k].position = { stundeId: 's01', phaseId: 'p1' }; });
  const orte = new Set(), fehlt = [];
  for (const breite of [1280, 390]) {
    const { page, fehler } = await seite(d, 'uhr', 'unterricht', '2026-12-10', breite, true); page.setDefaultTimeout(5000); await page.click('#un-start-test-g1'); await page.click('#un-ph-p1');
    const uhr = () => page.evaluate(() => window.__writes.filter((x) => x[0] === 'live/timer').at(-1)[1]), sicht = (q) => page.locator(q).isVisible();
    await page.click('#un-fo-aufgaben'); assert.ok(await page.evaluate(() => { const a = document.querySelector('.un-links .tf-aufgaben'); return a.scrollHeight - a.clientHeight < 4; }), 'ohne Uhr passt alles');
    assert.equal(await sicht('#un-timer-5'), false, 'zu, bis man die Uhr braucht'); await page.click('#un-uhrknopf'); assert.equal(await page.locator('#un-timer-pause').count(), 0); await page.click('#un-timer-5'); assert.equal(await sicht('#un-timer-5'), false, 'nach dem Start wieder zu'); assert.match(await page.textContent('#un-uhrknopf'), /[45]:\d\d/); assert.match(await page.evaluate(() => { window.dispatchEvent(new HashChangeEvent('hashchange')); return document.getElementById('un-uhrknopf').textContent; }), /[45]:\d\d/, 'die Zeit steht nach dem Neuzeichnen sofort da');
    for (const f of ['aufgaben', 'f1', 'f2', 'f3', 'f4', 'f5']) { await page.click('#un-fo-' + f); await page.waitForTimeout(100);
      // Gemessen wird, was auf dem Schirm steht: Die Folie bekommt ihre Klasse vor jedem Bildaufbau, nach dem Neuzeichnen fehlt sie kurz.
      const m = await page.waitForFunction(() => { const tf = document.querySelector('.un-links .tf'); if (!tf || !/tf-uhr|tf-platz/.test(tf.className)) return null; const b = tf.getBoundingClientRect(), a = tf.querySelector('.timer').getBoundingClientRect(), trifft = (r) => r.width && r.height && r.right > a.left + .5 && r.left < a.right - .5 && r.bottom > a.top + .5 && r.top < a.bottom - .5;
        const texte = []; const w = document.createTreeWalker(tf, NodeFilter.SHOW_TEXT); while (w.nextNode()) { const n = w.currentNode; if (!n.data.trim() || n.parentElement.closest('.timer')) continue; const r = document.createRange(); r.selectNodeContents(n); if ([...r.getClientRects()].some(trifft)) texte.push(n.data); }
        const auf = tf.querySelector('.tf-aufgaben'); return { ort: [a.left - b.left, a.top - b.top, a.width, a.height].map((x) => Math.round(x / b.width * 200) / 2).join(' '), texte, bild: [...tf.querySelectorAll('img, .tf-bildflaeche, .tf-tab, .tf-mm-ast')].some((n) => trifft(n.getBoundingClientRect())), voll: auf ? auf.scrollHeight - auf.clientHeight : 0 }; }).then((x) => x.jsonValue());
      orte.add(m.ort); if (m.texte.length || m.bild || m.voll > 3) fehlt.push([breite, f, m]); if (breite === 1280) await page.screenshot({ path: out + '/p48-' + f + '.png' }); }
    // Stoppuhr: vorwärts, anhalten, weiter, groß, beenden
    await page.click('#un-uhrknopf'); await page.click('#un-timer-plus'); assert.ok((await uhr()).ende > Date.now() + 300000); await page.click('#un-stoppuhr'); let T = await uhr(); assert.ok(T.seit > 0 && !T.ende && !T.dauer); await page.waitForFunction(() => document.querySelector('.un-links .tf [data-timer]').textContent === '0:01');
    await page.click('#un-uhrknopf'); assert.equal(await page.locator('#un-timer-plus').count(), 0, 'eine Minute mehr gibt es nur rückwärts'); await page.click('#un-timer-pause'); T = await uhr(); assert.ok(T.lief >= 1000 && !T.seit); const steht = await page.textContent('.un-links .tf [data-timer]'); await page.waitForTimeout(1200); assert.equal(await page.textContent('.un-links .tf [data-timer]'), steht);
    await page.click('#un-timer-gross'); T = await uhr(); assert.ok(T.gross && T.lief >= 1000); await page.click('#un-timer-gross'); await page.click('#un-timer-pause'); assert.ok((await uhr()).seit <= Date.now() - 1000);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); const danach = await page.evaluate(() => window.__uoStore());
    await page.click('#un-timer-stopp'); await page.waitForTimeout(100); assert.equal(await page.locator('.un-links .tf .timer').count(), 0); assert.equal(await page.locator('.un-links .tf-uhr, .un-links .tf-platz').count(), 0, 'ohne Uhr wie vorher'); assert.deepEqual(fehler.filter((x) => !/_blob|Failed to load resource/.test(x)), []); await page.close();
    // Zweites Fenster nach dem Neuladen: läuft weiter, Tipp auf die Uhr öffnet die Knöpfe
    if (breite === 1280) { danach['live/tafel'].t = Date.now(); const { page: t, fehler: f2 } = await seite(danach, 'uhr-tafel', 'tafel', '2026-12-10', 1280, true); t.setDefaultTimeout(5000); await t.waitForFunction(() => /^0:0[1-9]|^0:[1-9]/.test((document.querySelector('#tafel [data-timer]') || {}).textContent));
      const tim = () => t.evaluate(() => window.__writes.filter((x) => x[0] === 'live/timer').at(-1)[1]); await t.click('#tf-timer-auf'); assert.equal(await t.locator('#tf-timer-plus').count(), 0); assert.ok((await t.locator('#tf-timer-pause').boundingBox()).height >= 44); await t.click('#tf-timer-pause'); assert.ok((await tim()).lief > 0);
      await t.click('#tf-timer-gross'); await t.click('#tf-timer-neu'); T = await tim(); assert.ok(T.gross && T.seit > Date.now() - 3000); await t.click('#tf-timer-weg'); await t.waitForFunction(() => !document.querySelector('#tafel .timer')); await t.click('.tf-menue > summary'); await t.click('#tf-stoppuhr'); assert.ok((await tim()).seit); assert.deepEqual(f2.filter((x) => !/_blob|Failed to load resource/.test(x)), []); await t.close(); }
  }
  assert.deepEqual(fehlt, [], 'etwas liegt unter der Uhr oder fehlt'); assert.equal(orte.size, 1, [...orte].join(' | '));
});
// Paket 36: Öffnen schreibt nichts, "Stunde schließen" fragt, Zurück und Weiter an der Tafel, Hinweis ohne Exit Ticket
teile.push(async () => {
  const LAUF = 'faecher/test/laeufe/l1', LOG = LAUF + '/stunden/2026-12-10', d0 = JSON.parse(JSON.stringify(store));
  Object.keys(d0).filter((k) => k.startsWith(LAUF + '/stunden/')).forEach((k) => delete d0[k]); d0[LAUF].position = { stundeId: 's01', phaseId: 'p1' };
  const neu = async (d, hash, breite = 1280) => { const x = await seite(JSON.parse(JSON.stringify(d)), 'p36', hash, '2026-12-10', breite, true, hash === 'tafel' ? 720 : 900); x.page.setDefaultTimeout(5000); x.n = 0; return x; };
  const w = (x) => x.page.evaluate(() => window.__writes), plan = async (x) => (await w(x)).filter((y) => y[0].includes('/laeufe/')), st = (x, p) => x.page.evaluate((q) => window.__uoStore(q), p);
  // Was ein Fenster schreibt, kommt beim anderen an, wie über die Datenbank
  const hin = async (a, b) => { const l = await w(a), dazu = l.slice(a.n); a.n = l.length; await b.page.evaluate((y) => y.forEach(([p, v]) => window.__fremd(p, v)), dazu); };
  const bis = (x, fn, a) => x.page.waitForFunction(fn, a), tafelText = (x) => x.page.textContent(x.tafel ? '#tafel .tf' : '.un-links .tf');
  // Kurzer Blick: Tafel zeigt die Stunde, im Logbuch steht nichts, der Lauf bleibt
  const a = await neu(d0, 'unterricht'); await a.page.click('#un-start-test-g1'); await bis(a, () => window.__writes.some((y) => y[0] === 'live/tafel')); await a.page.click('#un-uhrknopf'); await a.page.click('#un-timer-1'); await a.page.waitForTimeout(1100);
  assert.deepEqual(await plan(a), [], 'Öffnen schreibt nichts'); await a.page.click('#un-wechsel > summary'); assert.match(await a.page.textContent('#un-nurblick'), /noch nichts/); assert.match(await a.page.textContent('#un-start-weg'), /Doch nicht unterrichten/);
  await a.page.click('#un-start-weg'); await bis(a, () => location.hash === '#heute'); await a.page.waitForTimeout(300); assert.deepEqual(await plan(a), []); assert.equal((await st(a, 'live/tafel')).aktiv, false);
  // Haken, Notiz und Weiter legen den Eintrag an, jeweils für sich
  for (const tun of [(p) => p.locator('.un-rechts button', { hasText: 'erledigt' }).first().click(), (p) => p.fill('#un-notiz', 'Kurz'), (p) => p.click('#un-weiter')]) {
    const x = await neu(d0, 'unterricht'); await x.page.click('#un-start-test-g1'); await x.page.waitForSelector('#un-weiter'); await tun(x.page); await bis(x, (p) => !!window.__uoStore(p), LOG); assert.equal((await st(x, LOG)).stundeId, 's01'); await bis(x, () => !document.getElementById('un-nurblick')); assert.deepEqual(x.fehler, []); await x.page.close(); }
  // "Für heute ändern" gleich nach dem Öffnen: Der Text bleibt beim Neuzeichnen und kommt ins Logbuch
  { const x = await neu(d0, 'unterricht'); await x.page.click('#un-start-test-g1'); const auf = x.page.locator('[id^="un-abw-"][id$="-start"]').first(); await auf.click(); assert.deepEqual(await plan(x), []); await x.page.fill('textarea[id^="un-abw-"]', 'Heute nur zu zweit'); await x.page.click('#un-uhrknopf'); await x.page.waitForTimeout(150);
    assert.equal(await x.page.inputValue('textarea[id^="un-abw-"]'), 'Heute nur zu zweit'); assert.deepEqual(await plan(x), []); await x.page.locator('.un-rechts button', { hasText: 'Für heute übernehmen' }).click(); await bis(x, (p) => !!window.__uoStore(p), LOG); assert.equal((await st(x, LOG)).abweichungen[0].neu, 'Heute nur zu zweit'); assert.deepEqual(x.fehler, []); await x.page.close(); }
  // Zurück und Weiter an der Tafel
  await a.page.goto('about:blank'); await a.page.close(); const l = await neu(d0, 'unterricht'); await l.page.click('#un-start-test-g1'); await bis(l, () => !!window.__uoStore('live/tafel'));
  const T = await neu(await l.page.evaluate(() => window.__uoStore()), 'tafel'); T.tafel = true; l.n = (await w(l)).length; await T.page.waitForSelector('#tf-weiter'); await T.page.screenshot({ path: out + '/p36-tafel.png' });
  const kn = await T.page.locator('#tf-weiter').boundingBox(); assert.ok(kn.width >= 44 && kn.height >= 44, 'groß genug für den Finger'); assert.equal(await T.page.locator('#tf-zurueck').count(), 0, 'am Anfang gibt es kein Zurück');
  const stelle = (x) => x.page.evaluate(() => { const L = window.__uoStore('live/tafel'); return JSON.stringify(L.punkt); }), vorher = await stelle(l), ziel = await l.page.evaluate(() => document.querySelector('#un-weiter small').textContent);
  await T.page.click('#tf-weiter'); await bis(T, (v) => JSON.stringify(window.__uoStore('live/tafel').punkt) !== v, vorher); await hin(T, l); const eins = await stelle(T); await bis(l, (v) => { const n = document.querySelector('#un-zurueckphase'); return n && !n.disabled && JSON.stringify(window.__uoStore('live/tafel').punkt) === v; }, eins);
  await bis(l, (p) => !!window.__uoStore(p), LOG); assert.ok(ziel); assert.equal(await tafelText(l), await tafelText(T)); await T.page.waitForSelector('#tf-zurueck'); assert.equal((await plan(l)).filter((y) => y[0] === LOG).length, 1, 'der Eintrag entsteht einmal');
  // Fast gleichzeitig: Beide tippen von derselben Folie aus auf Weiter, es ist ein Schritt
  await hin(l, T); await T.page.waitForTimeout(200); await l.page.click('#un-weiter'); await T.page.click('#tf-weiter'); await l.page.waitForTimeout(300); const nurEins = await stelle(l); assert.equal(await stelle(T), nurEins); await hin(T, l); await hin(l, T); await l.page.waitForTimeout(500); await hin(l, T); await T.page.waitForTimeout(300);
  assert.equal(await stelle(l), nurEins); assert.equal(await stelle(T), nurEins); assert.equal(await tafelText(l), await tafelText(T));
  // War der Laptop schon weiter, gilt der Laptop. Eingefroren gibt es an der Tafel keine Knöpfe
  await l.page.click('#un-zurueckphase'); await l.page.waitForTimeout(250); const laptop = await stelle(l); l.n = (await w(l)).length; await T.page.keyboard.press('ArrowLeft'); await T.page.waitForTimeout(250); await T.page.keyboard.press('PageUp'); await T.page.waitForTimeout(250); await hin(T, l); await l.page.waitForTimeout(400); assert.equal(await stelle(l), laptop); await hin(l, T); await T.page.waitForTimeout(300); assert.equal(await stelle(T), laptop);
  await l.page.click('#un-eis'); await l.page.waitForTimeout(250); await hin(l, T); await bis(T, () => !document.querySelector('.tf-blaettern')); await l.page.click('#un-eis'); await l.page.waitForTimeout(250); await hin(l, T); await T.page.waitForSelector('.tf-blaettern');
  // Bis zum Ende: kein Weiter mehr, am Laptop der Hinweis auf das fehlende Exit Ticket
  for (let i = 0; i < 12 && await T.page.locator('#tf-weiter').count(); i++) { const v = await stelle(T); await T.page.click('#tf-weiter'); await bis(T, (x) => JSON.stringify(window.__uoStore('live/tafel').punkt) !== x, v); await T.page.waitForTimeout(150); } assert.equal(await T.page.locator('#tf-weiter').count(), 0);
  await hin(T, l); await l.page.waitForSelector('#un-exit-fehlt'); assert.ok(await l.page.isDisabled('#un-weiter')); await l.page.screenshot({ path: out + '/p36-exit.png' }); await l.page.click('#un-exit-weg'); assert.equal(await l.page.locator('#un-exit-fehlt').count(), 0);
  // Ohne Laptop hält die Tafel die Stelle fest und legt den Eintrag an
  const nurT = await neu({ ...await T.page.evaluate(() => window.__uoStore()), [LOG]: undefined, 'live/tafel': { ...await st(T, 'live/tafel'), t: Date.now() } }, 'tafel').catch((e) => { throw e; }); await nurT.page.evaluate((p) => window.__fremd(p, null), LOG); await nurT.page.click('#tf-zurueck'); await bis(nurT, (p) => !!window.__uoStore(p), LOG); assert.deepEqual((await st(nurT, LOG)).auftraege, {}); assert.deepEqual(nurT.fehler, []); await nurT.page.close();
  // Schließen im zweiten Fenster: erst nur die Tafel, dann mit Abschluss. Danach am Laptop weiterführen
  await l.page.locator('.un-rechts button', { hasText: 'erledigt' }).first().click(); await l.page.waitForTimeout(1000); const voll = await l.page.evaluate(() => window.__uoStore()); assert.equal(Object.keys(voll[LOG].auftraege).length, 1); l.n = (await w(l)).length;
  const z = await neu({ ...voll, 'live/tafel': { ...voll['live/tafel'], t: Date.now() } }, 'planen', 390); await z.page.click('#stunde-schliessen'); assert.match(await z.page.textContent('#ab-frage'), /zu Ende/); await z.page.waitForFunction(() => { const r = document.getElementById('ab-ok').getBoundingClientRect(); return r.top > 0 && r.bottom <= innerHeight; }); await z.page.screenshot({ path: out + '/p36-schliessen.png' }); await z.page.click('#ab-abbrechen'); assert.deepEqual(await w(z), []);
  await z.page.click('#stunde-schliessen'); await z.page.click('#ab-nur-tafel'); await bis(z, () => window.__uoStore('live/tafel').aktiv === false); assert.deepEqual(await plan(z), [], 'nur die Tafel ist aus'); assert.equal(await z.page.evaluate(() => location.hash), '#planen');
  await hin(z, l); await l.page.waitForSelector('#un-los'); await l.page.click('#un-los'); await l.page.waitForTimeout(400); assert.deepEqual((await st(l, LOG)).auftraege, voll[LOG].auftraege); assert.equal((await st(l, LOG)).abgeschlossen, undefined); await hin(l, z); await z.page.waitForSelector('#stunde-schliessen');
  await z.page.click('#stunde-schliessen'); await z.page.fill('#ab-notiz', 'Am Handy beendet'); await z.page.click('#ab-ok'); await bis(z, () => window.__uoStore('live/tafel').aktiv === false); const zu = await st(z, LOG); assert.equal(zu.abgeschlossen, true); assert.equal(zu.notiz, 'Am Handy beendet'); assert.ok(Object.values(zu.auftraege).includes('offen')); assert.equal((await st(z, LAUF)).position.stundeId === 's01' && !(await st(z, LAUF)).position.phaseId, false);
  if (await z.page.locator('dialog[open]').count()) await z.page.keyboard.press('Escape'); await hin(z, l); await l.page.waitForSelector('#un-los'); await l.page.click('#un-los'); await l.page.waitForTimeout(400); const wieder = await st(l, LOG); assert.deepEqual([wieder.auftraege, wieder.notiz], [zu.auftraege, 'Am Handy beendet'], 'Weiterführen behält, was drüben eingetragen wurde');
  for (const x of [l, T, z]) { assert.deepEqual(x.fehler, []); await x.page.close(); }
  // Steht noch nichts im Logbuch, schließt der Knopf ohne Frage
  const leer = await neu({ ...d0, 'live/tafel': { ...voll['live/tafel'], t: Date.now() } }, 'planen'); await leer.page.click('#stunde-schliessen'); await bis(leer, () => window.__uoStore('live/tafel').aktiv === false); assert.equal(await leer.page.locator('dialog').count(), 0); assert.deepEqual(leer.fehler, []); await leer.page.close();
});
// Paket 14: Material mit Titel, Lizenz, Dateiname und Bild. Alte Textzeilen bleiben, bis man sie umwandelt
teile.push(async () => {
  const S1 = 'faecher/test/reihen/r1/stunden/s01', d = JSON.parse(JSON.stringify(store)); d[S1].phasen[0].material = ['Arbeitsblatt 2', 'Text S. 14 (CC BY 4.0, Muster)']; Object.keys(d).filter((k) => k.startsWith('faecher/test/laeufe/l1/stunden/')).forEach((k) => delete d[k]); d['faecher/test/laeufe/l1'].position = { stundeId: 's01', phaseId: 'p1' };
  const bild = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><rect width="160" height="90" fill="#357"/></svg>';
  for (const breite of [1280, 390]) {
    const { page, fehler } = await seite(d, 'material', 'heute', '2026-12-10', breite, true); page.setDefaultTimeout(5000); await page.evaluate(() => { location.hash = 'editor'; }); await page.waitForSelector('.ed-kopf-text h2'); await page.click('#ed-fol-p1').catch(() => {}); if (!await page.isVisible('#ed-p1-mat')) await page.click('#ed-p1-mehr > summary');
    const mat = () => page.evaluate((p) => window.__uoStore(p).phasen[0].material, S1), wart = (fn, a) => page.waitForFunction(fn, a);
    assert.deepEqual(await page.$$eval('.ed-mat-kopf > input', (l) => l.map((x) => x.value)), d[S1].phasen[0].material); assert.equal(await page.locator('.ed-mat-felder').count(), 0);
    // Enter legt die nächste Zeile an, mehrere eingefügte Zeilen werden mehrere Materialien, Text bleibt Text
    await page.click('#ed-p1-mat-1'); await page.keyboard.press('Enter'); await wart(() => (document.activeElement || {}).id === 'ed-p1-mat-2'); await page.keyboard.type('Schere'); await page.click('#ed-p1-mat-neu'); await wart(() => (document.activeElement || {}).id === 'ed-p1-mat-3');
    await page.evaluate(() => { const n = document.getElementById('ed-p1-mat-3'), e = new Event('paste', { bubbles: true, cancelable: true }); e.clipboardData = { getData: () => 'Kleber\n\nPapier A3\n' }; n.dispatchEvent(e); });
    await wart((p) => (window.__uoStore(p).phasen[0].material || []).length === 5, S1); assert.deepEqual(await mat(), ['Arbeitsblatt 2', 'Text S. 14 (CC BY 4.0, Muster)', 'Schere', 'Kleber', 'Papier A3']);
    await page.click('#ed-p1-mat-3-weg'); await page.click('#ed-p1-mat-2-weg'); await page.click('#ed-p1-mat-1-mehr'); assert.deepEqual([await page.inputValue('#ed-p1-mat-1'), await page.inputValue('#ed-p1-mat-1-lizenz')], ['Text S. 14', 'CC BY 4.0, Muster']);
    await page.fill('#ed-p1-mat-1-datei', 'text-14.pdf'); await wart((p) => (window.__uoStore(p).phasen[0].material[1] || {}).datei === 'text-14.pdf', S1); assert.deepEqual(await mat(), ['Arbeitsblatt 2', { titel: 'Text S. 14', lizenz: 'CC BY 4.0, Muster', datei: 'text-14.pdf' }, 'Papier A3']);
    // Bild: ohne Recht ein Hinweis, sonst hängt es am Material
    await page.setInputFiles('#ed-p1-mat-1-bild', { name: 'tuer.svg', mimeType: 'image/svg+xml', buffer: Buffer.from(bild) }); await wart(() => /geht in dieser Ansicht nicht/.test(document.getElementById('ed-p1-mat-1-status').textContent));
    await page.evaluate(() => { window.__assets = { upload: async () => ({ id: 'asset_m1' }) }; }); await page.setInputFiles('#ed-p1-mat-1-bild', { name: 'tuer.svg', mimeType: 'image/svg+xml', buffer: Buffer.from(bild) }); await wart((p) => (window.__uoStore(p).phasen[0].material[1] || {}).assetId === 'asset_m1', S1); assert.equal((await mat())[1].datei, 'text-14.pdf', 'der eingetragene Name bleibt');
    // Langsames Hochladen: Zeile davor gelöscht, das Bild kommt trotzdem an sein Material. Andere Stunde offen: es kommt nirgends hin.
    await page.evaluate(() => { window.__assets = { upload: () => new Promise((r) => { window.__fertig = (id) => r({ id }); }) }; }); const lade = async () => { await page.evaluate(() => { window.__fertig = null; }); await page.setInputFiles('#ed-p1-mat-1-bild', { name: 'neu.svg', mimeType: 'image/svg+xml', buffer: Buffer.from(bild) }); await wart(() => !!window.__fertig); };
    await lade(); await page.click('#ed-p1-mat-0-weg'); await page.evaluate(() => window.__fertig('asset_m2')); await wart((p) => (window.__uoStore(p).phasen[0].material[0] || {}).assetId === 'asset_m2', S1); assert.equal((await mat())[1], 'Papier A3');
    await page.click('#ed-zurueck'); await page.click('#ed-zurueck'); await wart((p) => (window.__uoStore(p).phasen[0].material[1] || {}).assetId === 'asset_m1', S1); if (!await page.isVisible('#ed-p1-mat-1-bild')) await page.click('#ed-p1-mat-1-mehr');
    await lade(); await page.click('#ed-naechste'); await page.evaluate(() => window.__fertig('asset_m3')); await page.waitForFunction(() => /nicht eingesetzt/.test(document.body.textContent)); assert.ok(!JSON.stringify(await page.evaluate(() => window.__uoStore())).includes('asset_m3')); await page.click('#ed-vorige'); await page.waitForSelector('#ed-p1-mat', { state: 'attached' });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); if (!await page.isVisible('#ed-p1-mat')) await page.click('#ed-p1-mehr > summary'); await page.evaluate(() => document.getElementById('ed-p1-mat').scrollIntoView()); await page.screenshot({ path: out + '/p14-editor-' + breite + '.png' });
    const danach = await page.evaluate(() => window.__uoStore()); assert.deepEqual(fehler.filter((x) => !/_blob|Failed to load resource/.test(x)), []); await page.close();
    // Stunde auf Heute, Lehreransicht: Zeile, Bild und "Mitbringen", an der Tafel nichts davon
    const { page: q, fehler: f2 } = await seite(danach, 'material2', 'unterricht', '2026-12-10', breite, true); q.setDefaultTimeout(5000); await q.click('#un-start-test-g1'); await q.waitForSelector('.un-rechts .mat'); assert.match(await q.textContent('.un-rechts .mat'), /^Material: Arbeitsblatt 2 · Text S\. 14 \(text-14\.pdf, CC BY 4\.0, Muster\) · Papier A3$/);
    await q.click('.un-rechts .mat-bild'); assert.equal(await q.getAttribute('dialog.tf-voll img', 'src'), '/_blob/asset_m1'); await q.click('#tf-zu'); await q.click('#un-vorab > summary'); assert.match(await q.textContent('#pl-material'), /Mitbringen.*Arbeitsblatt 2/s); assert.doesNotMatch(await q.textContent('.un-links .tf'), /Arbeitsblatt|text-14/);
    assert.ok(await q.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await q.screenshot({ path: out + '/p14-unterricht-' + breite + '.png', fullPage: true }); assert.deepEqual(f2.filter((x) => !/_blob|Failed to load resource/.test(x)), []); await q.close();
  }
});
// Ein Fehler hält die übrigen Teile nicht auf. Am Ende stehen alle da, und der Lauf scheitert.
const fehlschlaege = [];
await Promise.all([1, 2, 3, 4].map(async () => {
  const b = browserName === 'firefox' ? await typ.launch() : browser;
  await eigener.run(b, async () => { while (teile.length) { try { await teile.shift()(); } catch (e) { fehlschlaege.push(e); console.error('\nFEHLER in ' + browserName + ': ' + (e.stack || e)); } } });
  if (b !== browser) await b.close();
}));
await browser.close();
assert.equal(fehlschlaege.length, 0, fehlschlaege.length + ' Teile gescheitert');
console.log('Dialoge offen gewesen: ' + [...dialoge].sort().join(', '));
assert.deepEqual([...doppelt].sort(), [], 'doppelte Kennungen in Dialogen');
const quelle = readFileSync(new URL('../src/app.html', import.meta.url), 'utf8');
const alleDialoge = [...quelle.matchAll(/(?:el\('dialog', |klDialog\()\{ (?:id: |class: )'([\w-]+)/g)].map((m) => m[1]);
assert.ok(alleDialoge.length >= 19, 'Dialoge in src/app.html gefunden: ' + alleDialoge.length);
assert.deepEqual(alleDialoge.filter((n) => !dialoge.has(n)), [], 'Dialoge, die kein Test öffnet');
console.log('UI-Test bestanden in ' + browserName);
