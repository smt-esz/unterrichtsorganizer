// Prüft tafeltest/tafeltest.html als lokale Datei in Chromium ohne sichtbares Fenster (mit Fenster wartet der Browser auf die Erlaubnisfrage). Aufruf: node test/tafeltest.mjs [ausgabeordner]
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch({ args: ['--screen-info={0,0 1366x768}{1366,0 1920x1080}'] });
const c = await b.newContext({ viewport: null }), p = await c.newPage(), fehler = [], netz = [];
p.setDefaultTimeout(5000);
c.on('request', (r) => { if (!r.url().startsWith('file:')) netz.push(r.url()); });
p.on('pageerror', (e) => fehler.push(e.message)); c.on('page', (q) => q.on('pageerror', (e) => fehler.push('Tafel: ' + e.message)));
await p.goto(new URL('../tafeltest/tafeltest.html', import.meta.url).href);
const [t] = await Promise.all([c.waitForEvent('page'), p.click('#auf')]); t.setDefaultTimeout(5000);
await t.waitForFunction(() => document.getElementById('folie').textContent === 'Startfolie');
await p.click('#weiter'); await t.waitForFunction(() => document.getElementById('folie').textContent === 'Aufgabe 1');
await p.keyboard.press('ArrowRight'); await t.waitForFunction(() => document.getElementById('folie').textContent === 'Aufgabe 2');
await p.click('#zurueck'); await t.waitForFunction(() => document.getElementById('folie').textContent === 'Aufgabe 1');
assert.ok(!(await t.locator('.tafel').textContent()).includes('Nur für dich'));
await t.click('#touch'); await p.waitForFunction(() => /Antippen an der Tafel gemeldet: ja/.test(document.getElementById('aus').value));
await p.bringToFront(); await p.click('#voll'); await p.waitForTimeout(900);
console.log('Vollbild vom Laptop aus:', await t.evaluate(() => !!document.fullscreenElement));
if (!await t.evaluate(() => !!document.fullscreenElement)) { await t.bringToFront(); await t.click('#voll'); await t.waitForTimeout(600); console.log('Vollbild per Knopf an der Tafel:', await t.evaluate(() => !!document.fullscreenElement)); }
if (process.argv[2]) { await p.screenshot({ path: process.argv[2] + '/tt-lehrer.png', fullPage: true }); await t.screenshot({ path: process.argv[2] + '/tt-tafel.png' }); }
console.log(await p.inputValue('#aus'));
await t.close(); await p.waitForFunction(() => /ist zu/.test(document.getElementById('meld').textContent));
assert.equal(await p.locator('#weiter').isDisabled(), true);
assert.deepEqual(fehler, []); assert.deepEqual(netz, []);
await b.close(); console.log('Tafeltest bestanden');
