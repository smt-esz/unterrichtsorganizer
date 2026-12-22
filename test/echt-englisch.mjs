// Sichtprüfung mit echten Daten (Paket 13): Englisch LK, Reihe Individual and Society, s08 und s07.
// Aufruf nach node tools/build.mjs: node test/echt-englisch.mjs .daten/store.json [ausgabeordner]
// Schreibt nichts in die echte Datenbank (Attrappe im Browser). Prüft Sprache, Startfolie, Fußzeile, Erwartungshorizont.
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const store = JSON.parse(readFileSync(process.argv[2]));
const out = process.argv[3] || '/tmp/echt';
mkdirSync(out, { recursive: true });
// Alte Laufzeitstände weglassen, sonst erscheint der Hinweis "Eine Stunde läuft".
for (const k of Object.keys(store)) if (k.startsWith('live/')) delete store[k];
// Logbuch ab dem Prüftag weglassen (seit dem 13.12.2026 stehen echte Einträge für den 13. und 14.12. darin), sonst gilt die Stunde als gestartet.
for (const k of Object.keys(store)) if (/\/laeufe\/[^/]+\/stunden\/(\d{4}-\d{2}-\d{2})$/.test(k) && k.slice(-10) >= '2026-12-13') delete store[k];
const browser = await chromium.launch();
async function seite(hash, heute) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 1 });
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  await page.addInitScript(([d, h]) => {
    window.__UO_HEUTE = h; window.__UO_ALLE_AUF = true; const store = d; window.__writes = []; const hoerer = {};
    const kinder = (col) => Object.keys(store).filter((p) => p.startsWith(col + '/') && !p.slice(col.length + 1).includes('/'));
    const snap = (p) => ({ id: p.split('/').pop(), exists: true, data: () => store[p] });
    const melde = (col) => (hoerer[col] || []).forEach((cb) => cb({ docs: kinder(col).map(snap) }));
    window.claude = { use: async (n) => n !== 'db' ? null : {
      collection: (col) => ({ onSnapshot: (cb) => { (hoerer[col] = hoerer[col] || []).push(cb); setTimeout(() => melde(col), 5); return () => {}; } }),
      doc: (p) => ({ get: async () => ({ exists: p in store, data: () => store[p] }), set: async (v) => { window.__writes.push([p, v]); store[p] = v; melde(p.split('/').slice(0, -1).join('/')); }, delete: async () => { delete store[p]; } }),
    } };
  }, [store, heute]);
  await page.goto('file://' + process.cwd() + '/dist/index.html#' + hash); await page.waitForTimeout(700);
  return { page, fehler };
}
const R = 'individual-and-society';
// 1) Lehreransicht s08 am Montag, 14.12.2026
{
  const { page, fehler } = await seite('unterricht', '2026-12-14');
  await page.click('#un-start-englisch-lk11-2026-27'); await page.waitForTimeout(400);
  const un = await page.textContent('.un');
  assert.match(un, /Finish lesson/); assert.match(un, /Lesson 6 of 7/); assert.doesNotMatch(un, /Stunde starten|Tagesziel|Erwartungshorizont/);
  await page.selectOption('#un-stunde', 's08'); await page.waitForTimeout(200);
  await page.waitForTimeout(1800);
  // Startfolie
  const tf = page.locator('.un-links .tf').first();
  assert.equal(await page.locator('.un-links .tf-start').count(), 1);
  const start = await tf.textContent();
  assert.match(start, /Individual and Society/); assert.match(start, /Socratic Seminar: preparation/);
  assert.match(start, /How do we prepare for a good conversation about a text\?/); assert.match(start, /Today's goal/);
  assert.match(start, /Lesson 6 of 7/);
  assert.match(await page.textContent('.tf-st-weg [aria-current="step"]'), /Normalcy and identity/);
  await page.click('#un-fo-start'); await page.waitForTimeout(200);
  await tf.screenshot({ path: out + '/s08-start.png' });
  // Phase 1: Think-Pair-Share, Fußzeile
  await page.click('#un-weiter'); await page.waitForTimeout(400);
  const f1 = page.locator('.un-links .tf').first();
  const fuss = await f1.locator('.tf-fuss').textContent();
  assert.match(fuss, /Individual and Society/); assert.match(fuss, /Normalcy and identity/); assert.match(fuss, /How do we prepare/);
  assert.doesNotMatch(fuss, /We are asking/); assert.equal(await f1.locator('.tf-pillen').count(), 0);
  assert.equal(await f1.locator('.tf-ziel, .tf-frage').count(), 0, 'Inhaltsfolie ohne Ziel und Frage');
  assert.equal((await f1.locator('.tf-meta').textContent()).trim(), 'Pair work', 'Paket 14: keine Minuten auf der Folie');
  await f1.screenshot({ path: out + '/s08-p1-frage.png' });
  await page.click('#un-fuss-thema'); await page.waitForTimeout(300);
  assert.match(await page.locator('.un-links .tf-fuss').first().textContent(), /Socratic Seminar: preparation/);
  const live = (await page.evaluate(() => window.__writes)).filter((x) => x[0] === 'live/tafel').pop()[1];
  assert.equal(live.fuss, 'thema');
  await page.waitForTimeout(1500); await page.locator('.un-links .tf').first().screenshot({ path: out + '/s08-p1-thema.png' });
  // Ring nach Stunden: s08 ist die 6. von 7 Stunden in reihe.stunden, Ring 5/7
  assert.match(await page.locator('.un-links svg.rs').first().getAttribute('aria-label'), /Progress in the unit 71 %/);
  // Erwartungshorizont in einer Zeile
  const eh = page.locator('.un-rechts .eh1').first();
  const box = await eh.boundingBox();
  assert.ok(box.height < 40, 'Erwartungshorizont einzeilig, Höhe ' + box.height);
  assert.match(await page.textContent('.un-rechts'), /Expected/); assert.match(await page.textContent('.un-rechts'), /✓ done/);
  assert.match(await page.textContent('.un-rechts'), /Lead-in/);
  await page.screenshot({ path: out + '/s08-lehreransicht.png', fullPage: true });
  // Tafel im zweiten Fenster folgt (über die Attrappe nicht geteilt, deshalb nur Lehreransicht)
  assert.deepEqual(fehler, []);
  await page.close();
}
// 2) Stundendialog und Phasenkarten s07 (Mittwoch, 16.12.2026)
{
  const { page, fehler } = await seite('reihen', '2026-12-16');
  await page.goto(page.url().split('#')[0] + '#heute'); await page.waitForTimeout(500);
  const knopf = page.locator('button.std').filter({ hasText: /Socratic|Seminar/ }).first();
  if (await knopf.count()) {
    await knopf.click(); await page.waitForTimeout(300);
    const dlg = await page.textContent('#stunden-dialog');
    assert.match(dlg, /Today's goal|Expected/); assert.doesNotMatch(dlg, /Tagesziel|Erwartungshorizont/);
    await page.locator('#stunden-dialog').screenshot({ path: out + '/s07-dialog.png' });
  } else console.log('Hinweis: Im Dashboard am 16.12. keine Stunde mit "Seminar" gefunden, Dialog nicht geprüft.');
  assert.deepEqual(fehler, []); await page.close();
}
// 3) Hinweis "Eine Stunde läuft" lässt sich oben schließen (Wunsch von Leonart, 13.12.2026)
{
  store['live/tafel'] = { schemaVersion: 2, aktiv: true, fach: 'englisch', laufId: 'lk11-2026-27-' + R, reiheId: R, datum: '2026-12-14', sid: 's08', phaseId: 'p1', folieId: null, ansicht: 'aufgaben', status: {}, nachgeholt: {}, abweichungen: [], offen: [], t: Date.now(), nr: 1, von: 'anderes-fenster' };
  const { page, fehler } = await seite('heute', '2026-12-14');
  assert.ok(await page.isVisible('.un-banner'));
  assert.match(await page.textContent('.un-banner'), /A lesson is running/);
  await page.click('#stunde-schliessen'); await page.waitForTimeout(400);
  const w = (await page.evaluate(() => window.__writes)).filter((x) => x[0] === 'live/tafel').pop();
  assert.equal(w[1].aktiv, false);
  assert.equal(await page.locator('.un-banner').count(), 0, 'Hinweis ist weg');
  assert.deepEqual(fehler, []); await page.close();
}
await browser.close();
console.log('echt-englisch: alles bestanden, Bilder in ' + out);
