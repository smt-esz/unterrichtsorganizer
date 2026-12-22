// Paket 28: Rundgang durch die neue Stundenansicht mit einer Kopie der echten Daten, mit automatischem Speichern.
// Aufruf nach node tools/build.mjs: node test/echt-p28.mjs .daten/store.json [Bilderordner]
// Schreibt nur in den Speicher der Testseite. Der 14.12.2026 ist ein Tag, an dem der LK Englisch hat.
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const [, , datei, out] = process.argv;
if (!datei) { console.log('Aufruf: node test/echt-p28.mjs <store.json> [Bilderordner]'); process.exit(2); }
if (out) mkdirSync(out, { recursive: true });
const store = JSON.parse(readFileSync(datei));
const tag = process.env.TAG || '2026-12-14';
Object.keys(store).filter((p) => p.endsWith('/' + tag)).forEach((p) => delete store[p]);   // so, als stünde die Stunde noch bevor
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
async function rundgang(name, breite, hoehe) {
  const { page, fehler } = await seite(breite, hoehe), eng = breite < 700;
  const bild = async (n, voll) => { await pruefeBreite(page, name + ' ' + n); if (out) await page.screenshot({ path: out + '/' + n + '-' + name + '.png', fullPage: !!voll }); };
  await bild('1-heute');
  await page.click('.sp button.std.heute'); await page.waitForTimeout(300);
  for (const id of ['#sd-unterrichten', '#sd-bearbeiten']) assert.ok((await page.locator(id).boundingBox()).y < hoehe, id + ' ist ohne Rollen sichtbar');
  await bild('2-ansehen');
  await page.click('#sd-zu');
  // Planen öffnet die Stunde, die dran ist
  await page.click('#hauptnav a[href="#planen"]'); await page.waitForTimeout(300);
  await page.click('#kat-englisch-individual-and-society'); await page.waitForTimeout(500);
  assert.match(await page.textContent('.ed-blaettern'), /ist dran/);
  assert.equal(await page.locator('li.ed-phase').count(), 1, 'nur eine Phase offen');
  await bild('3-planen', true);
  // Phase mit Aufträgen wählen und auf der Folie schreiben
  await page.locator('.leiste .un-ph').nth(4).click(); await page.waitForTimeout(300);
  const text = page.locator('.tf-aufgaben .ed-t').first();
  const vorher = await text.textContent();
  await text.click();
  if (eng) { await page.locator('#ed-blatt-text').pressSequentially(' Test'); } else { await page.keyboard.press('Control+End'); await page.keyboard.type(' Test'); }
  assert.match(await text.textContent(), / Test/);
  await bild('4-schreiben', true);
  if (eng) await page.click('#ed-blatt-fertig'); else await page.evaluate(() => document.activeElement.blur());
  await page.waitForTimeout(1800);
  // Diese Phase lief laut Logbuch schon: einmal nachfragen, danach nicht mehr
  assert.equal(await page.locator('#ed-vw-korr').count(), 1, 'Rückfrage, weil die Phase schon lief');
  assert.equal((await page.evaluate(() => window.__writes)).length, 0, 'vorher nichts geschrieben');
  await bild('4b-rueckfrage');
  await page.click('#ed-vw-korr'); await page.waitForTimeout(600);
  const w = (await page.evaluate(() => window.__writes)).filter(([p]) => /stunden\/s\d+$/.test(p));
  assert.ok(JSON.stringify(w.at(-1)[1]).includes(' Test'), 'gespeichert');
  assert.equal((await page.evaluate(() => window.__writes)).filter(([p]) => /fassungen/.test(p)).length, 1, 'vorige Fassung gesichert');
  if (!eng) { await text.click(); await page.keyboard.press('Control+End'); }
  if (!eng) { await page.keyboard.press('Enter'); await page.waitForTimeout(400); await page.keyboard.type('Neuer Auftrag'); await page.waitForTimeout(300); assert.match(await page.textContent('.tf-aufgaben'), /Neuer Auftrag/); await page.evaluate(() => document.activeElement.blur()); await page.waitForTimeout(1800); }
  for (let i = 0; i < 40 && !(await page.isDisabled('#ed-zurueck')); i++) { await page.click('#ed-zurueck'); await page.waitForTimeout(60); }
  await page.waitForTimeout(1800);
  assert.equal(await page.locator('.tf-aufgaben .ed-t').first().textContent(), vorher, 'Rückgängig auch nach dem Speichern');
  assert.match(await page.textContent('#ed-zustand'), /✓ Gespeichert/);
  await page.locator('.ed-phase-mehr > summary').click(); await page.waitForTimeout(300); await bild('5-mehr', true);
  // Unterrichten: ein Klick, dann läuft die Stunde
  await page.click('#hauptnav a[href="#heute"]'); await page.waitForTimeout(400);
  await page.click('.sp.jetzt [id^="unt-"]'); await page.waitForTimeout(500);
  assert.ok(await page.isVisible('#un-weiter')); assert.equal(await page.locator('#un-los').count(), 0);
  const y = await page.locator('#un-weiter').boundingBox(); assert.ok(y.y + y.height <= hoehe, 'Weiter ist im Bild: ' + JSON.stringify(y));
  await bild('6-unterrichten'); await page.locator('.leiste .un-ph').nth(4).click(); await page.waitForTimeout(300); await bild('7-unterrichten-phase');
  assert.deepEqual(fehler, []); await page.close();
}
const erg = await Promise.allSettled([rundgang('breit', 1280, 900), rundgang('handy', 390, 844)]);
await b.close();
erg.forEach((e) => { if (e.status === 'rejected') console.log(e.reason); });
if (erg.some((e) => e.status === 'rejected')) process.exit(1);
console.log('Paket 28: Rundgang ohne Befund');
