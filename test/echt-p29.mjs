// Paket 29: Stunden in der App anlegen, kopieren, archivieren. Kopie der echten Daten, automatisches Speichern.
// Aufruf nach node tools/build.mjs: node test/echt-p29.mjs .daten/store.json [Bilderordner]
// Schreibt nur in den Speicher der Testseite. Der 14.12.2026 ist ein Tag, an dem der LK Englisch hat.
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const [, , datei, out] = process.argv;
if (!datei) { console.log('Aufruf: node test/echt-p29.mjs <store.json> [Bilderordner]'); process.exit(2); }
if (out) mkdirSync(out, { recursive: true });
const store = JSON.parse(readFileSync(datei));
const tag = process.env.TAG || '2026-12-14';
Object.keys(store).filter((p) => p.endsWith('/' + tag)).forEach((p) => delete store[p]);   // so, als stünde die Stunde noch bevor
store['faecher/englisch/laeufe/lk11-2026-27-individual-and-society/stunden/2026-12-10'] = { schemaVersion: 2, datum: '2026-12-10', stundeId: 's08' };   // ein Unterrichtstag, an dem s08 lief
const b = await chromium.launch();
async function seite(breite, hoehe) {
  const page = await b.newPage({ viewport: { width: breite, height: hoehe }, deviceScaleFactor: 2, hasTouch: breite < 700 });
  const fehler = []; page.on('pageerror', (e) => fehler.push(e.message));
  await page.addInitScript(([d, h]) => {
    window.__UO_HEUTE = h; window.__writes = []; const store = d, hoerer = {};
    const kinder = (c) => Object.keys(store).filter((p) => p.startsWith(c + '/') && !p.slice(c.length + 1).includes('/'));
    const snap = (p) => ({ id: p.split('/').pop(), exists: p in store, data: () => store[p], metadata: {} });
    const melde = (c) => (hoerer[c] || []).forEach((cb) => cb({ docs: kinder(c).map(snap), metadata: {} }));
    window.__store = store;
    window.claude = { use: async (n) => n !== 'db' ? null : {
      collection: (c) => ({ onSnapshot: (cb) => { (hoerer[c] = hoerer[c] || []).push(cb); setTimeout(() => melde(c), 5); return () => {}; } }),
      doc: (p) => ({ get: async () => snap(p),
        set: async (v) => { window.__writes.push([p, JSON.parse(JSON.stringify(v))]); store[p] = JSON.parse(JSON.stringify(v)); melde(p.split('/').slice(0, -1).join('/')); },
        delete: async () => { window.__writes.push([p, null]); delete store[p]; melde(p.split('/').slice(0, -1).join('/')); } }) } };
  }, [store, tag]);
  await page.goto('file://' + process.cwd() + '/dist/index.html#heute'); await page.waitForTimeout(700);
  return { page, fehler };
}
const pruefeBreite = async (page, was) => { const x = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth); assert.ok(x <= 1, was + ': ' + x + ' px zu breit'); };
const FE = 'faecher/englisch', KR = FE + '/reihen/the-kite-runner', IS = FE + '/reihen/individual-and-society', LI = FE + '/laeufe/lk11-2026-27-individual-and-society';
async function rundgang(name, breite, hoehe) {
  const { page, fehler } = await seite(breite, hoehe), eng = breite < 700;
  const bild = async (n, voll) => { await pruefeBreite(page, name + ' ' + n); if (out) await page.screenshot({ path: out + '/' + n + '-' + name + '.png', fullPage: !!voll }); };
  const st = (p) => page.evaluate((x) => window.__store[x], p), warte = (ms) => page.waitForTimeout(ms || 400);
  const listeAuf = async () => { if (eng && !await page.locator('#ed-liste-klapp').evaluate((x) => x.open)) await page.click('#ed-liste-klapp > summary'); };
  const mehrAuf = async () => { if (!await page.locator('#ed-stunde-mehr').evaluate((x) => x.open)) await page.click('#ed-stunde-mehr > summary'); await warte(150); };
  // 1) Leere Reihe: kein Unterrichten, dafür die erste Stunde
  await page.click('#hauptnav a[href="#planen"]'); await warte();
  await page.click('#kat-englisch-the-kite-runner'); await warte();
  assert.equal(await page.locator('#ed-unterrichten').count(), 0, 'ohne Stunde kein Unterrichten');
  assert.equal(await page.inputValue('#ed-neu-min'), '80', 'Minuten aus dem Stundenplan');
  await bild('1-leer', true);
  await page.click('#ed-neu-ok'); assert.match(await page.textContent('#ed-neu-meld'), /Titel/);
  await page.fill('#ed-neu-text', 'Afghanistan before the war'); await page.keyboard.press('Enter'); await warte(600);
  const r1 = await st(KR), s1 = await st(KR + '/stunden/s01');
  assert.deepEqual(r1.stunden, ['s01']); assert.equal(r1.unterthemen[0].titel, 'The Kite Runner'); assert.equal(r1.reife, 'rahmen');
  assert.deepEqual(s1.phasen.map((p) => [p.phasentyp, p.minuten]), [['einstieg', 10], ['erarbeitung', 60], ['abschluss', 10]]);
  assert.match(await page.textContent('.ed-kopf-text h2'), /Afghanistan before the war/); assert.equal(await page.locator('.leiste .un-ph').count(), 3);
  await bild('2-erste-stunde', true);
  // 2) Mehrere als Rahmen
  await listeAuf(); await page.click('#ed-stunden-neu'); await page.fill('#ed-neu-text', 'Amir and Hassan\n\n- The kite tournament'); await bild('3-mehrere', true);
  await page.click('#ed-neu-ok'); await warte(600);
  assert.deepEqual((await st(KR)).stunden, ['s01', 's02', 's03']); assert.deepEqual((await st(KR + '/stunden/s03')).phasen, []); assert.equal((await st(KR + '/stunden/s03')).titel, 'The kite tournament');
  await bild('4-rahmen', true);
  await page.click('#ed-grund'); await warte(1700);
  assert.equal((await st(KR + '/stunden/s02')).phasen.length, 3, 'Phasen von selbst gespeichert');
  // 3) Eine Stunde mit Folie, dann unterrichten
  await listeAuf(); await page.click('#ed-s-s01'); await warte(200);
  await page.locator('.leiste .un-ph').nth(1).click(); await warte(200);
  await page.locator('.ed-phase.akt button', { hasText: '+ Auftrag' }).click(); await warte(200);
  if (eng) { await page.locator('.tf-aufgaben .ed-t').first().click(); await page.locator('#ed-blatt-text').fill('Read chapter 1.'); await page.click('#ed-blatt-fertig'); } else await page.keyboard.type('Read chapter 1.');
  await page.evaluate(() => document.activeElement.blur()); await warte(1800);
  assert.equal((await st(KR + '/stunden/s01')).phasen[1].auftraege[0].text, 'Read chapter 1.');
  await page.click('#ed-unterrichten'); await warte();
  assert.match(await page.textContent('#unterrichten-dialog'), /läuft in der Gruppe noch: Individual and Society/); await bild('5-dialog');
  await page.uncheck('#ud-beenden'); await page.click('#ud-ok'); await warte(600);
  assert.match(await page.textContent('.un-kopf h2'), /Afghanistan before the war/); assert.ok(await page.isVisible('#un-weiter'), 'läuft');
  for (let i = 0; i < 3; i++) if (await page.locator('#un-weiter').isEnabled()) { await page.click('#un-weiter'); await warte(150); }
  await warte(1200); await bild('6-unterrichten', true);
  const lk = await st(FE + '/laeufe/lk11-2026-27-the-kite-runner'); assert.equal(lk.status, 'laufend'); assert.equal(lk.position.stundeId, 's01');
  assert.equal((await st(LI)).status, 'laufend', 'nicht beendet, weil der Haken weg war');
  // läuft noch: nicht archivierbar
  await page.evaluate(() => { location.hash = 'planen'; }); await warte(); await page.click('#kat-englisch-the-kite-runner'); await warte(); await listeAuf(); await page.click('#ed-s-s01'); await warte(200);
  await mehrAuf(); await page.click('#ed-stunde-archiv'); await warte(); assert.match(await page.textContent('#ed-nachricht'), /läuft gerade/); assert.equal((await st(KR)).stunden.length, 3);
  // 4) Kopieren in eine andere Reihe, unabhängig
  await page.evaluate(() => { location.hash = 'planen'; }); await warte(); await page.click('#kat-englisch-individual-and-society'); await warte();
  const orig = JSON.stringify(await st(IS + '/stunden/s08'));
  await mehrAuf(); await bild('7-mehr', true);
  await page.selectOption('#ed-kopie-ziel', 'the-kite-runner'); await page.click('#ed-stunde-kopieren'); await warte(700);
  const k = await st(KR + '/stunden/s04'); assert.deepEqual((await st(KR)).stunden, ['s01', 's02', 's03', 's04']);
  assert.equal(k.phasen.length, JSON.parse(orig).phasen.length); assert.ok(k.phasen.every((p) => p.variante === undefined)); assert.equal(k.unterthemaId, 'u1');
  assert.match(await page.textContent('#ed-nachricht'), /Kopie/); await bild('8-kopie');
  await mehrAuf(); await page.fill('#ed-tagesziel', 'Nur in der Kopie'); await page.evaluate(() => document.activeElement.blur()); await warte(1800);
  assert.equal((await st(KR + '/stunden/s04')).tagesziel, 'Nur in der Kopie'); assert.equal(JSON.stringify(await st(IS + '/stunden/s08')), orig, 'Original unverändert');
  // 5) Archivieren: s08 ist dran und schon gelaufen
  await page.evaluate(() => { location.hash = 'planen'; }); await warte(); await page.click('#kat-englisch-individual-and-society'); await warte();
  const vorher = await st(IS), posVorher = (await st(LI)).position; assert.equal(posVorher.stundeId, 's08');
  await mehrAuf(); await page.click('#ed-stunde-archiv'); await warte(700);
  assert.ok(!(await st(IS)).stunden.includes('s08')); assert.equal((await st(LI)).position.stundeId, 's07'); assert.equal(JSON.stringify(await st(IS + '/stunden/s08')), orig, 'Dokument bleibt');
  assert.match(await page.textContent('#ed-nachricht'), /Archiv.*weiter geht es jetzt mit/); await listeAuf(); await page.click('#ed-starchiv > summary'); await bild('9-archiv', true);
  await page.evaluate(() => { location.hash = 'heute'; }); await warte();
  const text = await page.textContent('main'); assert.doesNotMatch(text, /gehört nicht zur Reihe/); assert.match(text, /gelaufen, im Archiv/); await bild('10-heute', true);
  await page.locator('.std', { hasText: 'gelaufen, im Archiv' }).first().evaluate((x) => { const d = x.closest('details'); if (d) d.open = true; x.click(); }); await warte();
  assert.match(await page.textContent('#stunden-dialog'), /Stunde liegt im Archiv|lesson is archived/); assert.equal(await page.locator('#sd-bearbeiten').count(), 0); await bild('11-logbuch'); await page.click('#sd-zu');
  await page.evaluate(() => { location.hash = 'pruefung'; }); await warte(); assert.doesNotMatch(await page.textContent('main'), /archivierte Stunde/);
  await page.evaluate(() => { location.hash = 'planen'; }); await warte(); await page.click('#kat-englisch-individual-and-society'); await warte(); await listeAuf();
  if (!await page.locator('#ed-starchiv').evaluate((x) => x.open)) await page.click('#ed-starchiv > summary');
  await page.click('#ed-starchiv-s08'); await warte(700);
  assert.deepEqual((await st(IS)).stunden, vorher.stunden, 'wieder an derselben Stelle'); assert.deepEqual((await st(LI)).position, posVorher); assert.equal((await st(IS)).stundenArchiv, undefined);
  assert.deepEqual(fehler, []); await page.close(); console.log(name + ' in Ordnung');
}
await rundgang('1280', 1280, 900);
await rundgang('390', 390, 844);
await b.close();
console.log('Paket 29 bestanden');
