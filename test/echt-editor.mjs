// Abnahme Paket 24 (Teil 2) mit echten Daten: Menü, Planen öffnet den Editor, Phasen zugeklappt,
// Plus-Leiste, Think-Pair-Share als Aufgabentyp, Hinweise der Prüfung.
// Aufruf nach node tools/build.mjs: node test/echt-editor.mjs .daten/store.json [ausgabeordner]
// Schreibt nichts in die echte Datenbank (Attrappe im Browser).
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const store = JSON.parse(readFileSync(process.argv[2]));
const out = process.argv[3] || '/tmp/echt-editor';
mkdirSync(out, { recursive: true });
for (const k of Object.keys(store)) if (k.startsWith('live/')) delete store[k];
const R = 'individual-and-society', SP = 'faecher/englisch/reihen/' + R + '/stunden/s08';
const browser = await chromium.launch();
async function seite(hash) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 1 });
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  await page.addInitScript(([d]) => {
    window.__UO_HEUTE = '2026-12-14'; window.__UO_OHNE_AUTO = true; const store = d; window.__writes = []; const hoerer = {};
    const kinder = (col) => Object.keys(store).filter((p) => p.startsWith(col + '/') && !p.slice(col.length + 1).includes('/'));
    const snap = (p) => ({ id: p.split('/').pop(), exists: true, data: () => store[p] });
    const melde = (col) => (hoerer[col] || []).forEach((cb) => cb({ docs: kinder(col).map(snap) }));
    window.claude = { use: async (n) => n !== 'db' ? null : {
      collection: (col) => ({ onSnapshot: (cb) => { (hoerer[col] = hoerer[col] || []).push(cb); setTimeout(() => melde(col), 5); return () => {}; } }),
      doc: (p) => ({ get: async () => ({ exists: p in store, data: () => store[p] }), set: async (v) => { window.__writes.push([p, v]); store[p] = v; melde(p.split('/').slice(0, -1).join('/')); }, delete: async () => { delete store[p]; } }),
    } };
  }, [store]);
  await page.goto('file://' + process.cwd() + '/dist/index.html#' + hash); await page.waitForTimeout(700);
  return { page, fehler };
}
// 1) Menü: vier Bereiche, Mehr mit Prüfung und Prompts
{
  const { page, fehler } = await seite('heute');
  const haupt = await page.locator('#hauptnav > a').allTextContents();
  assert.deepEqual(haupt.map((t) => t.trim()), ['Heute', 'Planen', 'Unterrichten', 'Kalender']);
  await page.click('#nav-mehr > summary');
  for (const h of ['#pruefung', '#prompts']) assert.equal(await page.locator('#nav-mehr a[href="' + h + '"]').count(), 1, h + ' unter Mehr');
  await page.click('#hauptnav > a[href="#planen"]'); await page.waitForTimeout(300);
  assert.match(await page.textContent('main h2'), /Planen/);
  await page.click('#kat-englisch-' + R); await page.waitForTimeout(400);
  assert.equal(await page.evaluate(() => location.hash), '#editor', 'Karte öffnet den Editor');
  assert.match(await page.textContent('main .ed-kopf'), /Individual and Society/); assert.match(await page.textContent('.ed-blaettern'), /ist dran|von 7/);
  assert.equal(await page.locator('#hauptnav > a[aria-current="page"]').textContent(), 'Planen');
  await page.click('#ed-alle-reihen'); await page.waitForTimeout(300);
  assert.match(await page.textContent('main h2'), /Planen/);
  assert.deepEqual(fehler, []); await page.close();
}
// 2) Editor: s08 zugeklappt, kurz genug, auf und zu
{
  const { page, fehler } = await seite('editor');
  await page.evaluate(() => { const d = document.getElementById('ed-reihe-mehr'); if (d) d.open = true; }); await page.selectOption('#ed-reihe', 'englisch|' + R); await page.waitForTimeout(300);
  await page.click('#ed-s-s08'); await page.waitForTimeout(300);
  // Paket 28: immer genau eine Phase offen, die Leiste zeigt alle, ein Klick wechselt
  const phasen = store[SP].phasen;
  assert.equal(await page.locator('li.ed-phase').count(), 1, 'eine Phase offen');
  for (const p of phasen) {
    await page.click('#ed-fol-' + p.id); await page.waitForTimeout(150);
    assert.deepEqual(await page.locator('li.ed-phase').evaluateAll((l) => l.map((x) => x.dataset.phaseId)), [p.id]);
    assert.ok(await page.isVisible('.ed-folie .tf'), 'Folie der Phase sichtbar');
  }
  await page.click('#ed-fol-p1'); await page.waitForTimeout(200);
  const hoehe = await page.evaluate(() => document.documentElement.scrollHeight);
  assert.ok(hoehe < 2300, 's08 mit offener Phase unter 2300 px, ist ' + hoehe);
  const a = phasen[0].auftraege[0].id;
  assert.equal(await page.locator('#ed-p1-' + a + '-mehr').evaluate((d) => d.open), false, 'Feinheiten zu');
  await page.click('#ed-p1-' + a + '-mehr > summary'); await page.waitForTimeout(100);
  assert.equal(await page.locator('#ed-p1-' + a + '-min').isVisible(), true);
  await page.screenshot({ path: out + '/p1-offen.png', fullPage: true });
  assert.equal(await page.evaluate(() => window.__writes.length), 0, 'Blättern schreibt nichts');
  assert.deepEqual(fehler, []); await page.close();
}
// 3) Neue Stunde mit der Plus-Leiste und Think-Pair-Share
{
  const { page, fehler } = await seite('editor');
  await page.evaluate(() => { const d = document.getElementById('ed-reihe-mehr'); if (d) d.open = true; }); await page.selectOption('#ed-reihe', 'englisch|' + R); await page.waitForTimeout(300);
  await page.click('#ed-s-s08'); await page.waitForTimeout(300);
  const vorher = await page.locator('button[id^="ed-fol-"]').count();
  await page.click('#ed-phase-neu'); await page.waitForTimeout(150); await page.click('#ed-phase-plus-diskussion'); await page.waitForTimeout(300);
  assert.equal(await page.locator('button[id^="ed-fol-"]').count(), vorher + 1);
  const neu = page.locator('li.ed-phase').last();
  assert.equal(await neu.evaluate((li) => li.classList.contains('zu')), false, 'neue Phase ist offen');
  const pid = await neu.getAttribute('data-phase-id');
  assert.equal(await page.inputValue('#ed-' + pid + '-typ'), 'diskussion');
  await page.click('#ed-' + pid + '-mehr > summary'); await page.waitForTimeout(100); await page.click('#ed-' + pid + '-tps'); await page.waitForTimeout(300);
  const texte = await page.locator('.ed-folie [data-f^="a."][data-f$=".text"]').allTextContents();   // Paket 28: die Texte stehen auf der Folie
  assert.equal(texte.length, 3, 'drei Aufträge');
  assert.match(texte[0], /^THINK: /); assert.match(texte[1], /^PAIR: /); assert.match(texte[2], /^SHARE: /);
  assert.equal(await page.inputValue('#ed-' + pid + '-fo-schritte'), 'aufdecken');
  await neu.screenshot({ path: out + '/neue-phase.png' });
  assert.equal(await page.inputValue('#ed-' + pid + '-titel'), 'Discussion', 'Titel aus der Phasenart, Sprache des Fachs');
  await page.click('#ed-speichern'); await page.waitForTimeout(400);
  const w = (await page.evaluate(() => window.__writes)).filter((x) => x[0] === SP).pop();
  assert.ok(w, 's08 gespeichert');
  const ph = w[1].phasen.find((p) => p.id === pid);
  assert.equal(ph.phasentyp, 'diskussion'); assert.equal(ph.titel, 'Discussion'); assert.equal(ph.schrittweise, 'aufdecken');
  assert.deepEqual(ph.auftraege.map((x) => x.sozialform), ['Einzelarbeit', 'Partnerarbeit', 'Plenum']);
  assert.deepEqual(fehler, []); await page.close();
}
await browser.close();
console.log('echt-editor: alles bestanden, Bilder in ' + out);
