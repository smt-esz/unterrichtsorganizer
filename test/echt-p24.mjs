// Abnahme Paket 24 (Teil 1) mit echten Daten: Englisch s08 mit Aufträgen zum Aufdecken, ausgeblendeten Folien,
// einer Phase ohne Folie, Tafel dunkel, Startfolie, andere Folie zeigen, Editor-Schalter.
// Aufruf nach node tools/build.mjs: node test/echt-p24.mjs .daten/store.json [ausgabeordner]
// Schreibt nichts in die echte Datenbank (Attrappe im Browser). Ändert s08 nur in der Kopie.
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const store = JSON.parse(readFileSync(process.argv[2]));
const out = process.argv[3] || '/tmp/echt-p24';
mkdirSync(out, { recursive: true });
for (const k of Object.keys(store)) if (k.startsWith('live/')) delete store[k];
for (const k of Object.keys(store)) if (/\/laeufe\/[^/]+\/stunden\/(\d{4}-\d{2}-\d{2})$/.test(k) && k.slice(-10) >= '2026-12-13') delete store[k];
const R = 'individual-and-society', SP = 'faecher/englisch/reihen/' + R + '/stunden/s08';
const s08 = store[SP];
const ph = (id) => s08.phasen.find((p) => p.id === id);
ph('p1').schrittweise = 'aufdecken';
ph('p1').folien.find((f) => f.id === 'f11').aus = true; ph('p1').folien.find((f) => f.id === 'f12').aus = true;
ph('p6').folien.find((f) => f.id === 'f4').aus = true;
ph('p2').ohneFolie = true;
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
let liveSchritt = null;
const L = async (page) => (await page.evaluate(() => window.__writes)).filter((x) => x[0] === 'live/tafel').pop()[1];
// 1) Lehreransicht
{
  const { page, fehler } = await seite('unterricht', '2026-12-14');
  await page.click('#un-start-englisch-lk11-2026-27'); await page.waitForTimeout(400);
  await page.selectOption('#un-stunde', 's08'); await page.waitForTimeout(200);
  assert.equal(await page.locator('#un-los').count(), 0, 'Paket 28: startet direkt'); await page.waitForTimeout(500);
  await page.click('#un-ph-p1'); await page.waitForTimeout(400);
  let l = await L(page);
  assert.deepEqual([l.phaseId, l.folieId], ['p1', 'start'], 'Phase 1 beginnt mit der Startfolie');
  await page.click('#un-weiter'); await page.waitForTimeout(400);
  l = await L(page);
  assert.deepEqual([l.phaseId, l.folieId, l.schritt], ['p1', 'aufgaben', 0], 'Phase beginnt mit Schritt 1');
  const tf = () => page.locator('.un-links .tf').first();
  assert.equal(await tf().locator('.tf-aufgaben > li.tf-zu').count(), 2, 'zwei Aufträge noch verdeckt');
  assert.equal(await tf().locator('.tf-aufgaben > li.tf-akt').count(), 1);
  assert.equal(await tf().locator('.tf-aufgaben > li.tf-zu').first().evaluate((n) => getComputedStyle(n).visibility), 'hidden');
  await tf().screenshot({ path: out + '/p1-schritt1.png' });
  await page.screenshot({ path: out + '/lehrer-p1.png', fullPage: true });
  assert.match(await page.textContent('#un-weiter'), /Step 2/);
  await page.click('#un-weiter'); await page.waitForTimeout(400);
  l = await L(page); assert.equal(l.schritt, 1);
  liveSchritt = l;
  assert.equal(await tf().locator('.tf-aufgaben > li.tf-zu').count(), 1);
  await page.click('#un-alles'); await page.waitForTimeout(400);
  l = await L(page); assert.equal(l.schritt, 2);
  assert.equal(await tf().locator('.tf-aufgaben > li.tf-zu').count(), 0);
  await tf().screenshot({ path: out + '/p1-alle.png' });
  // ausgeblendete Bilder f11, f12 kommen nicht vor
  assert.equal(await page.locator('#un-fo-f11, #un-fo-f12').count(), 0);
  await page.click('#un-weiter'); await page.waitForTimeout(300);
  l = await L(page); assert.deepEqual([l.phaseId, l.folieId], ['p1', 'f10']);
  await page.click('#un-weiter'); await page.waitForTimeout(300);
  l = await L(page); assert.deepEqual([l.phaseId, l.folieId], ['p6', 'f1'], 'nach dem Bild direkt Phase 2 (f11, f12 ausgeblendet)');
  assert.equal(await page.locator('#un-fo-f4').count(), 0, 'leere Folie in p6 ausgeblendet');
  // Phase ohne Folie: Tafel zeigt weiter die letzte Folie
  await page.click('#un-ph-p2'); await page.waitForTimeout(400);
  l = await L(page); assert.deepEqual([l.phaseId, l.folieId], ['p6', 'f1'], 'Tafel bleibt auf der letzten Folie');
  assert.equal(await page.locator('#un-ohne-folie').count(), 1);
  assert.match(await page.textContent('#un-ph-p2'), /ohne Folie|no slide/);
  await page.screenshot({ path: out + '/lehrer-p2-ohne.png', fullPage: true });
  await page.click('#un-dunkel'); await page.waitForTimeout(300);
  l = await L(page); assert.equal(l.ansicht, 'dunkel');
  assert.equal(await page.locator('.un-links .tf-dunkel').count(), 1);
  await page.click('#un-start-folie'); await page.waitForTimeout(300);
  l = await L(page); assert.equal(l.ansicht, 'start');
  assert.match(await tf().textContent(), /Socratic Seminar: preparation/);
  await page.click('#un-start-folie'); await page.waitForTimeout(300);
  l = await L(page); assert.equal(l.ansicht, 'aufgaben', 'zweiter Klick: zurück zur Phase');
  await page.click('#un-weiter'); await page.waitForTimeout(300);
  l = await L(page); assert.deepEqual([l.phaseId, l.folieId], ['p3', 'aufgaben']);
  await page.click('#un-zurueckphase'); await page.waitForTimeout(300);
  assert.equal(await page.getAttribute('#un-ph-p2', 'aria-current'), 'step', 'Zurück landet auf der Phase ohne Folie');
  // Andere Folie zeigen: s07 aus derselben Reihe
  await page.click('#un-suchen'); await page.waitForTimeout(300);
  await page.selectOption('#su-stunde', 's07'); await page.waitForTimeout(300);
  const n = await page.locator('#su-raster .su-folie').count();
  assert.ok(n > 3, 'Folien von s07: ' + n);
  await page.screenshot({ path: out + '/suchen.png' });
  const erste = page.locator('#su-raster .su-folie').nth(1);
  await erste.click(); await page.waitForTimeout(400);
  l = await L(page);
  assert.equal(l.ansicht, 'frueher'); assert.equal(l.frueher.sid, 's07'); assert.equal(l.frueher.reiheId, R);
  await page.click('#un-tafel-zurueck'); await page.waitForTimeout(300);
  assert.deepEqual(fehler, []); await page.close();
}
// 2) Tafel im zweiten Fenster: zeigt den Schritt aus live/tafel (Datenbankweg)
{
  store['live/tafel'] = Object.assign({}, liveSchritt, { t: Date.now(), von: 'anderes' });
  const { page, fehler } = await seite('tafel', '2026-12-14');
  await page.setViewportSize({ width: 1600, height: 900 }); await page.waitForTimeout(300);
  const t = page.locator('.tafel .tf').first();
  assert.equal(await t.locator('.tf-aufgaben > li.tf-zu').count(), 1, 'Tafel: dritter Auftrag noch verdeckt');
  assert.equal(await t.locator('.tf-aufgaben > li.tf-akt').count(), 1);
  await page.screenshot({ path: out + '/tafel-schritt2.png' });
  delete store['live/tafel'];
  assert.deepEqual(fehler, []); await page.close();
}
// 3) Editor: Schalter
{
  const { page, fehler } = await seite('editor', '2026-12-14');
  await page.setViewportSize({ width: 1280, height: 3600 });
  await page.selectOption('#ed-reihe', 'englisch|' + R); await page.waitForTimeout(300);
  await page.click('#ed-s-s08'); await page.waitForTimeout(300);
  assert.equal(await page.isChecked('#ed-p2-fo-an'), false);
  await page.locator('.ed-phase').nth(0).screenshot({ path: out + '/editor-p1.png' });
  await page.locator('.ed-phase').nth(3).screenshot({ path: out + '/editor-p2-ohne.png' });
  assert.equal(await page.inputValue('#ed-p1-fo-schritte'), 'aufdecken');
  assert.match(await page.textContent('.ed-fol-item[data-folie-id="f4"]'), /ausgeblendet/);
  await page.click('#ed-p6-fo-f4-aus'); await page.waitForTimeout(300);
  await page.click('#ed-p1-fo-f11-aus'); await page.waitForTimeout(300);
  await page.selectOption('#ed-p7-fo-schritte', 'hervorheben'); await page.waitForTimeout(200);
  await page.uncheck('#ed-p5-fo-an'); await page.waitForTimeout(300);
  await page.check('#ed-p2-fo-an'); await page.waitForTimeout(300);
  await page.click('#ed-speichern'); await page.waitForTimeout(300);
  if (await page.locator('#ed-var-ok').count()) { await page.click('#ed-var-ok'); await page.waitForTimeout(400); }
  const w = (await page.evaluate(() => window.__writes)).filter((x) => x[0] === SP).pop();
  assert.ok(w, 'Stunde wurde geschrieben');
  const g = w[1], gp = (id) => g.phasen.find((p) => p.id === id);
  assert.equal('aus' in gp('p6').folien.find((f) => f.id === 'f4'), false, 'f4 wieder eingeblendet');
  assert.equal('aus' in gp('p1').folien.find((f) => f.id === 'f11'), false);
  assert.equal(gp('p1').folien.find((f) => f.id === 'f12').aus, true, 'f12 bleibt ausgeblendet');
  assert.equal(gp('p7').schrittweise, 'hervorheben');
  assert.equal(gp('p5').ohneFolie, true); assert.equal('ohneFolie' in gp('p2'), false);
  assert.equal(gp('p5').folien.length, 1, 'Exit Ticket bleibt gespeichert');
  assert.deepEqual(fehler, []); await page.close();
}
await browser.close();
console.log('echt-p24: alles bestanden, Bilder in ' + out);
