// Oberflächentest mit Attrappe der Datenbank (kein echter Datenzugriff). Aufruf: node test/ui.mjs [ausgabeordner]
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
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

const browser = await chromium.launch();
async function seite(daten, name, hash = 'reihen', heute = null, breite = 1280) {
  const page = await browser.newPage({ viewport: { width: breite, height: 900 } });
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('fonts.g')) fehler.push(m.text()); });
  if (heute) await page.addInitScript((h) => { window.__UO_HEUTE = h; }, heute);
  await page.addInitScript((d) => {
    const store = d; window.__writes = []; const hoerer = {};
    const kinder = (col) => Object.keys(store).filter((p) => p.startsWith(col + '/') && !p.slice(col.length + 1).includes('/'));
    const snapDoc = (p) => ({ id: p.split('/').pop(), exists: true, data: () => store[p], metadata: {} });
    const melde = (col) => (hoerer[col] || []).forEach((cb) => cb({ docs: kinder(col).map(snapDoc), size: 0, empty: false, metadata: { fromCache: false } }));
    window.claude = { use: async (n) => n !== 'db' ? null : {
      collection: (col) => ({ onSnapshot: (cb) => { (hoerer[col] = hoerer[col] || []).push(cb); setTimeout(() => melde(col), 5); return () => {}; } }),
      doc: (p) => ({
        get: async () => ({ exists: p in store, data: () => store[p], id: p.split('/').pop() }),
        set: async (v) => { window.__writes.push([p, JSON.parse(JSON.stringify(v))]); store[p] = v; melde(p.split('/').slice(0, -1).join('/')); },
      }),
    } };
  }, daten);
  await page.goto(new URL('../dist/index.html', import.meta.url).href + '#' + hash);
  await page.waitForTimeout(600);
  return { page, fehler };
}

// 1) Leere Datenbank
{
  const { page, fehler } = await seite({}, 'leer');
  assert.match(await page.textContent('main'), /Noch keine Reihe/);
  await page.screenshot({ path: out + '/ui-leer.png' });
  assert.deepEqual(fehler, []); await page.close();
}
// 2) Fixture
{
  const { page, fehler } = await seite(store, 'voll');
  const text = await page.textContent('main');
  assert.match(text, /TESTREIHE/); assert.match(text, /Lernweg \(4 Unterthemen\)/);
  assert.match(text, /Noch keine Stunde zugeordnet/);
  assert.match(text, /Testgruppe 2026-27 \(laufend, 24\.08\.2026 bis 18\.12\.2026\)/);                       // u3 hat keine Stunde
  const kapsel = await page.textContent('.faden .kapsel');
  assert.match(kapsel, /Eins/);
  await page.fill('#pos', '2'); await page.dispatchEvent('#pos', 'input');
  assert.match(await page.textContent('.faden .kapsel'), /Zwei/);
  assert.match(await page.textContent('.faden .nachbar.davor'), /Eins/);
  await page.screenshot({ path: out + '/ui-reihe.png' });
  await page.goto(page.url().split('#')[0] + '#pruefung'); await page.waitForTimeout(300);
  assert.match(await page.textContent('main'), /Dokumente geprüft/);
  await page.screenshot({ path: out + '/ui-pruefung.png', fullPage: true });
  if (kal) { await page.goto(page.url().split('#')[0] + '#kalender'); await page.waitForTimeout(400);
    // Antippansicht: Zahlen wie im Projekt (ab 14.12. nur sinnvoll im Ganzjahres-Modus; hier ganzes Schuljahr wählen)
    await page.selectOption('#zeitwahl', 'jahr'); await page.waitForTimeout(300);
    const kopf = await page.textContent('.lg');
    assert.match(kopf, /Testgruppe/); assert.match(kopf, /brauchen deine Antwort/);
    const n0 = (await page.textContent('.lg h4:not(.frage h4)')).match(/(\d+) Termine/);
    assert.ok(n0 && Number(n0[1]) > 5, 'offene Fragen erwartet');
    await page.locator('.frage').first().locator('button').first().click(); await page.waitForTimeout(400);
    const w = await page.evaluate(() => window.__writes);
    assert.equal(w.length, 1); assert.equal(w[0][0], 'faecher/test/kalenderentscheidungen/g1');
    assert.equal(w[0][1].schuljahr, '2026-27'); assert.equal(Object.values(w[0][1].entscheidungen)[0].wirkung, 'ausfall');
    const n1 = (await page.textContent('.lg h4:not(.frage h4)')).match(/(\d+) Termine/);
    assert.equal(Number(n1[1]), Number(n0[1]) - 1, 'beantworteter Termin wandert nach unten');
    await page.screenshot({ path: out + '/ui-kalender-lg.png', fullPage: true });
    assert.match(await page.textContent('main'), /Oktoberferien/);
    assert.match(await page.textContent('main'), /Klausur 2.*135 min/);
    await page.selectOption('#artwahl', 'unterrichtsfrei'); await page.waitForTimeout(300);
    await page.screenshot({ path: out + '/ui-kalender.png', fullPage: true }); }
  assert.deepEqual(fehler, []); await page.close();
}
// 3) Dashboard mit festem Datum: Donnerstag 10.12.2026, die Testgruppe hat Unterricht
const store2 = { ...store, 'faecher/test/lerngruppen/g0': { schemaVersion: 2, name: 'Grundkurs Test 11', jahrgang: 11, schuljahr: '2026-27', wochenraster: [{ wochentag: 'Fr', stunde: 1 }, { wochentag: 'Fr', stunde: 2 }] } };
{
  const { page, fehler } = await seite(store2, 'dash', 'heute', '2026-12-10');
  assert.equal(await page.locator('.sp.jetzt').count(), 1, 'Spalte leuchtet');
  const namen = await page.locator('.sp h3').allTextContents();
  assert.deepEqual(namen, ['Testgruppe', 'Grundkurs 11'], 'heute dran zuerst, Oberstufe ohne Fach');
  const sp = await page.textContent('.sp.jetzt');
  assert.match(sp, /Stunde 2/); assert.match(sp, /Zuletzt \(laut Plan\).*Mi 09\.12\..*Stunde 1/);
  assert.doesNotMatch(sp, /Danach diese Woche/, 'kein Wochenblock, wenn heute Unterricht ist');
  assert.match(sp, /2\/4/); assert.match(sp, /Klausur 2 in 32 Tagen/);
  assert.match(await page.textContent('.fr'), /32\s*Tage\s*Klausur 2/);
  await page.screenshot({ path: out + '/ui-dashboard-woche.png', fullPage: true });
  await page.click('#std-test-g1-2026-12-10'); await page.waitForTimeout(200);
  const dlg = await page.textContent('#stunden-dialog');
  assert.match(dlg, /Tagesziel/); assert.match(dlg, /EH:/); assert.match(dlg, /Stunde 2 von 4/);
  await page.screenshot({ path: out + '/ui-stunde.png' });
  await page.click('#sd-zu'); await page.waitForTimeout(100);
  assert.equal(await page.locator('#stunden-dialog').count(), 0);
  await page.click('#dash-tag'); await page.waitForTimeout(200);
  await page.click('#dash-vor'); await page.waitForTimeout(200);
  assert.match(await page.textContent('.d-kopf h2'), /Freitag, 11\. Dezember/);
  assert.deepEqual(await page.locator('.sp h3').allTextContents(), ['Grundkurs 11', 'Testgruppe'], 'freitags ist der Grundkurs vorne');
  assert.equal(await page.locator('.sp.still').count(), 1);
  await page.click('#dash-vor'); await page.waitForTimeout(200);
  assert.match(await page.textContent('.d-kopf h2'), /Montag, 14\. Dezember/, 'Wochenende übersprungen');
  await page.screenshot({ path: out + '/ui-dashboard-tag.png', fullPage: true });
  await page.click('#oeffne-test-g1'); await page.waitForTimeout(300);
  assert.match(await page.textContent('main'), /TESTREIHE/);
  assert.equal(await page.inputValue('#pos'), '1', 'Vorschau steht auf Stunde 2');
  assert.deepEqual(fehler, []); await page.close();
}
// 4) Dashboard schmal und leer
{
  const { page, fehler } = await seite(store, 'dash-schmal', 'heute', '2026-12-10', 400);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 400, 'kein seitliches Scrollen');
  await page.screenshot({ path: out + '/ui-dashboard-schmal.png', fullPage: true });
  assert.deepEqual(fehler, []); await page.close();
  const leer = await seite({}, 'dash-leer', 'heute', '2026-12-10');
  assert.match(await leer.page.textContent('main'), /noch keine Lerngruppe/);
  assert.match(await leer.page.textContent('main'), /Keine Fristen/);
  assert.deepEqual(leer.fehler, []); await leer.page.close();
}
await browser.close();
console.log('UI-Test bestanden');
