// Abnahme Paket 14 mit echten Daten: Englisch s08 mit Think-Pair-Share-Folie statt drei Aufträgen,
// Minuten und Sozialform je Auftrag, Editorfelder.
// Aufruf nach node tools/build.mjs: node test/echt-tps.mjs .daten/store.json [ausgabeordner]
// Schreibt nichts in die echte Datenbank (Attrappe im Browser). Ändert s08 nur in der Kopie.
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const store = JSON.parse(readFileSync(process.argv[2]));
const out = process.argv[3] || '/tmp/echt-tps';
mkdirSync(out, { recursive: true });
for (const k of Object.keys(store)) if (k.startsWith('live/')) delete store[k];
for (const k of Object.keys(store)) if (/\/laeufe\/[^/]+\/stunden\/(\d{4}-\d{2}-\d{2})$/.test(k) && k.slice(-10) >= '2026-12-13') delete store[k];
const R = 'individual-and-society', SP = 'faecher/englisch/reihen/' + R + '/stunden/s08';
const s08 = store[SP];
// Phase p1: THINK, PAIR, SHARE als eine TPS-Folie, die drei Aufträge fallen weg. Das Bild bleibt vorn.
const p1 = s08.phasen.find((p) => p.id === 'p1');
const [think, pair, share] = ['a22', 'a23', 'a24'].map((id) => p1.auftraege.find((a) => a.id === id).text.replace(/^(THINK|PAIR|SHARE):\s*/, ''));
p1.auftraege = [];
p1.folien = [p1.folien[0], { id: 'f20', typ: 'tps', inhalt: { titel: 'Open questions about a picture', schritte: [
  { text: think, minuten: 3, sozialform: 'Einzelarbeit' }, { text: pair, minuten: 7, sozialform: 'Partnerarbeit' }, { text: share, minuten: 5, sozialform: 'Plenum' }],
  sprachhilfen: ['I wonder why ...', 'What would happen if ...?', 'We chose this question because ...'] } }];
// Phase p7: Minuten und Sozialform je Auftrag (Aufgabenfolie dort ist f15)
const p7 = s08.phasen.find((p) => p.id === 'p7');
Object.assign(p7.auftraege[0], { minuten: 4, sozialform: 'Einzelarbeit' });
Object.assign(p7.auftraege[1], { minuten: 3, sozialform: 'Partnerarbeit' });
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
// 1) Lehreransicht s08: TPS-Folie mit Minuten je Schritt, Sprachhilfen rechts
{
  const { page, fehler } = await seite('unterricht', '2026-12-14');
  await page.click('#un-start-englisch-lk11-2026-27'); await page.waitForTimeout(400);
  await page.selectOption('#un-stunde', 's08'); await page.waitForTimeout(200);
  assert.equal(await page.locator('#un-los').count(), 0, 'Paket 28: startet direkt'); await page.waitForTimeout(1800);
  await page.click('#un-fo-f20'); await page.waitForTimeout(300);
  const tf = page.locator('.un-links .tf').first();
  assert.equal(await tf.locator('.tf-tps > li').count(), 3);
  const t = await tf.textContent();
  assert.match(t, /Open questions about a picture/);
  assert.match(t, /Think.*Individual work.*Look at the picture/s);
  assert.match(t, /Pair.*Pair work/s);
  assert.match(t, /Share.*Whole class/s);
  assert.doesNotMatch(t, /\bmin\b/, 'keine Minuten auf der Schülerfolie (Leonart, 18.12.2026)');
  // Minuten nur als Timer in der Lehreransicht
  assert.match(await page.textContent('#un-timer-s1'), /Pair · 7 min/);
  await page.click('#un-timer-s1'); await page.waitForTimeout(200);
  const lt = (await page.evaluate(() => window.__writes)).filter((x) => x[0] === 'live/timer').pop()[1];
  assert.equal(lt.dauer, 7 * 60000, 'Timer mit 7 Minuten');
  await page.click('#un-timer-stopp'); await page.waitForTimeout(150);
  assert.match(await tf.locator('.tf-kasten').textContent(), /Language help.*I wonder why/s);
  await page.waitForTimeout(1500);
  assert.doesNotMatch(await page.textContent('.un-rechts'), /THINK:/, 'Aufträge sind weg');
  await tf.screenshot({ path: out + '/s08-p1-tps.png' });
  // Tafel im Großformat prüfen: nichts läuft über
  const ueber = await tf.evaluate((n) => [...n.querySelectorAll('.tf-tps > li, .tf-kasten')].filter((x) => x.scrollHeight > x.clientHeight + 2 || x.getBoundingClientRect().bottom > n.getBoundingClientRect().bottom).length);
  assert.equal(ueber, 0, 'TPS-Folie läuft nicht über');
  // Phase p7: Minuten und Sozialform je Auftrag auf der Aufgabenfolie und rechts
  await page.click('#un-ph-p7'); await page.waitForTimeout(300);
  await page.click('#un-fo-f15'); await page.waitForTimeout(300);
  const a = page.locator('.un-links .tf').first();
  const meta = await a.locator('.tf-a-meta').allTextContents();
  assert.deepEqual(meta, ['Individual work', 'Pair work']);
  assert.equal((await a.locator('.tf-meta').textContent()).trim(), 'Individual work', 'Phase behält ihre Sozialform');
  assert.match(await page.textContent('.un-rechts'), /Individual work · 4 min/, 'Lehreransicht zeigt die Minuten');
  assert.match(await page.textContent('#un-timer-a-a25'), /Task 1 · 4 min/);
  await a.screenshot({ path: out + '/s08-p7-auftraege.png' });
  assert.deepEqual(fehler, []); await page.close();
}
// 2) Editor: Felder der TPS-Folie und der Aufträge, Speichern schreibt bereinigt
{
  const { page, fehler } = await seite('editor', '2026-12-14');
  await page.setViewportSize({ width: 1280, height: 3600 });
  await page.selectOption('#ed-reihe', 'englisch|' + R); await page.waitForTimeout(300);
  await page.click('#ed-s-s08'); await page.waitForTimeout(300);
  assert.equal(await page.inputValue('#ed-p1-fo-f20-s1-min'), '7');
  assert.equal(await page.inputValue('#ed-p1-fo-f20-s1-soz'), 'Partnerarbeit');
  assert.match(await page.textContent('#ed-p1-fo-f20-summe'), /Schritte ergeben 15 min, die Phase hat 15 min/);
  await page.fill('#ed-p1-fo-f20-s1-text', 'Agree on your top 2 questions. Give reasons.'); await page.fill('#ed-p1-fo-f20-s1-min', '8'); await page.waitForTimeout(300);
  await page.click('#ed-folf-f20'); await page.waitForTimeout(300);
  assert.match(await page.textContent('#ed-karten'), /Pair work.*Agree on your top 2 questions/s);
  assert.equal(await page.inputValue('#ed-p7-a25-min'), '4');
  await page.fill('#ed-p7-a26-min', ''); await page.selectOption('#ed-p7-a26-soz', ''); await page.waitForTimeout(200);
  await page.click('#ed-speichern'); await page.waitForTimeout(300);
  if (await page.locator('#ed-var-ok').count()) { await page.click('#ed-var-ok'); await page.waitForTimeout(400); }
  const w = (await page.evaluate(() => window.__writes)).filter((x) => x[0] === SP).pop();
  assert.ok(w, 'Stunde wurde geschrieben');
  const g = w[1], gp1 = g.phasen.find((p) => p.id === 'p1'), gp7 = g.phasen.find((p) => p.id === 'p7');
  const schritt = gp1.folien.find((f) => f.id === 'f20').inhalt.schritte[1];
  assert.deepEqual([schritt.text, schritt.minuten, schritt.sozialform], ['Agree on your top 2 questions. Give reasons.', 8, 'Partnerarbeit']);
  assert.equal(gp7.auftraege[0].minuten, 4);
  assert.equal('minuten' in gp7.auftraege[1], false); assert.equal('sozialform' in gp7.auftraege[1], false);
  assert.deepEqual(fehler, []); await page.close();
}
await browser.close();
console.log('echt-tps: alles bestanden, Bilder in ' + out);
