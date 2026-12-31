// Abnahme Paket 27, Teil B mit echten Daten: Rundgang durch alle Ansichten bei 1280 und 390 px.
// Misst seitlichen Überlauf und Zielgrößen unter 24 px, macht Bildschirmfotos für den Vorher-nachher-Vergleich.
// Aufruf nach node tools/build.mjs: node test/echt-p27.mjs .daten/store.json [ausgabeordner] [--nur-messen]
// Mit --nur-messen bricht der Lauf bei Befunden nicht ab, er schreibt sie nur auf.
// Schreibt nichts in die echte Datenbank (Attrappe im Browser).
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { typ } = createRequire(import.meta.url)('./browser.cjs');
const roh = readFileSync(process.argv[2], 'utf8');
const out = process.argv[3] || '/tmp/echt-p27';
const nurMessen = process.argv.includes('--nur-messen');
mkdirSync(out, { recursive: true });
const frisch = () => { const s = JSON.parse(roh); for (const k of Object.keys(s)) if (k.startsWith('live/')) delete s[k];
  for (const k of Object.keys(s)) if (/\/laeufe\/[^/]+\/stunden\/(\d{4}-\d{2}-\d{2})$/.test(k) && k.slice(-10) >= '2026-12-13') delete s[k]; return s; };
const R = 'individual-and-society';
const browser = await typ.launch();
async function seite(hash, breite) {
  const page = await browser.newPage({ viewport: { width: breite, height: breite < 600 ? 844 : 900 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  await page.addInitScript(([d]) => {
    window.__UO_HEUTE = '2026-12-14'; const store = d; window.__writes = []; const hoerer = {};
    const kinder = (col) => Object.keys(store).filter((p) => p.startsWith(col + '/') && !p.slice(col.length + 1).includes('/'));
    const snap = (p) => ({ id: p.split('/').pop(), exists: true, data: () => store[p] });
    const melde = (col) => (hoerer[col] || []).forEach((cb) => cb({ docs: kinder(col).map(snap) }));
    window.claude = { use: async (n) => n !== 'db' ? null : {
      collection: (col) => ({ onSnapshot: (cb) => { (hoerer[col] = hoerer[col] || []).push(cb); setTimeout(() => melde(col), 5); return () => {}; } }),
      doc: (p) => ({ get: async () => ({ exists: p in store, data: () => store[p] }), set: async (v) => { window.__writes.push([p, v]); store[p] = v; melde(p.split('/').slice(0, -1).join('/')); }, delete: async () => { delete store[p]; } }),
    } };
  }, [frisch()]);
  await page.goto('file://' + process.cwd() + '/dist/index.html#' + hash); await page.waitForTimeout(700);
  return { page, fehler };
}
// Wege zu den Ansichten. Jede Funktion bekommt die geladene Seite und stellt die Ansicht her.
const ANSICHTEN = [
  ['heute', 'heute', null],
  ['dialog', 'heute', async (p) => { await p.locator('button.std').first().click(); await p.waitForTimeout(400); }],
  ['planen', 'planen', null],
  ['editor', 'planen', async (p) => { await p.click('#kat-englisch-' + R); await p.waitForTimeout(500); if (await p.locator('#ed-liste-klapp').count()) await p.evaluate(() => { document.getElementById('ed-liste-klapp').open = true; }); await p.click('#ed-s-s08'); await p.waitForTimeout(500); }],
  ['editor-phase', 'planen', async (p) => { await p.click('#kat-englisch-' + R); await p.waitForTimeout(500); if (await p.locator('#ed-liste-klapp').count()) await p.evaluate(() => { document.getElementById('ed-liste-klapp').open = true; }); await p.click('#ed-s-s08'); await p.waitForTimeout(500);
    await p.click('#ed-fol-p1'); await p.waitForTimeout(500); }],
  ['unterricht-wahl', 'unterricht', null],
  ['lehrer', 'unterricht', async (p) => { await p.click('#un-start-englisch-lk11-2026-27'); await p.waitForTimeout(400);
    await p.waitForTimeout(600); }],
  ['lehrer-phase', 'unterricht', async (p) => { await p.click('#un-start-englisch-lk11-2026-27'); await p.waitForTimeout(400); await p.click('#un-ph-p3'); await p.waitForTimeout(400); }],
  ['editor-mehr', 'planen', async (p) => { await p.click('#kat-englisch-' + R); await p.waitForTimeout(500); await p.evaluate(() => document.querySelectorAll('.ed details').forEach((d) => { d.open = true; })); await p.waitForTimeout(500); }],
  ['kalender', 'kalender', null],
  ['pruefung', 'pruefung', null],
  ['prompts', 'prompts', null],
  ['reihen', 'reihen', null],
];
const befunde = [];
const messung = {};
for (const breite of [1280, 390]) {
  for (const [name, hash, weg] of ANSICHTEN) {
    const { page, fehler } = await seite(hash, breite);
    try { if (weg) await weg(page); } catch (e) { befunde.push(`${name} ${breite}: Weg fehlgeschlagen (${e.message.split('\n')[0]})`); }
    const m = await page.evaluate(() => {
      const sw = document.documentElement.scrollWidth, cw = document.documentElement.clientWidth;
      const breiter = [];
      if (sw > cw) document.querySelectorAll('body *').forEach((n) => { const r = n.getBoundingClientRect(); if (r.right > cw + 1 && r.width > 0 && getComputedStyle(n).position !== 'fixed') {
        let p = n.parentElement, inScroll = false; while (p) { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden') { inScroll = true; break; } p = p.parentElement; }
        if (!inScroll) breiter.push((n.id ? '#' + n.id : n.tagName.toLowerCase() + (n.className && typeof n.className === 'string' ? '.' + n.className.split(' ')[0] : '')) + ' ' + Math.round(r.right)); } });
      // Zielgrößen: sichtbare Knöpfe, Links, Schalter unter 24 px (ohne Text-Links im Fließtext, ohne Folien-Vorschauen)
      const klein = [];
      document.querySelectorAll('button, input[type=checkbox], input[type=radio], select, summary, a[href]').forEach((n) => {
        const r = n.getBoundingClientRect(); if (!r.width || !r.height) return;
        if (n.closest('.tf, .tf-mini, .fb-mini, [inert]')) return;
        if (n.tagName === 'A' && getComputedStyle(n).display === 'inline') return;
        if (r.width < 24 || r.height < 24) klein.push((n.id ? '#' + n.id : n.tagName.toLowerCase() + '.' + (n.className || '')) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
      });
      return { sw, cw, breiter: breiter.slice(0, 8), klein: klein.slice(0, 12), nKlein: klein.length, hoehe: document.documentElement.scrollHeight };
    });
    messung[name + '-' + breite] = m;
    if (m.sw > m.cw) befunde.push(`${name} ${breite}: Seite ${m.sw} px breit bei ${m.cw} (${m.breiter.join(', ')})`);
    if (m.nKlein) befunde.push(`${name} ${breite}: ${m.nKlein} Ziele unter 24 px (${m.klein.join(', ')})`);
    if (fehler.length) befunde.push(`${name} ${breite}: Fehler ${fehler.join(' | ')}`);
    await page.screenshot({ path: `${out}/${name}-${breite}.png`, fullPage: true });
    await page.close();
  }
}
writeFileSync(out + '/messung.json', JSON.stringify(messung, null, 1));

// Einzelne Abnahmepunkte
if (!nurMessen) {
  // F2: Lehreransicht s08, unter der Folie nur Zurück, Weiter und Folienknöpfe, das Fach öffnet die Werkzeuge
  {
    const { page, fehler } = await seite('unterricht', 1280);
    await ANSICHTEN.find((a) => a[0] === 'lehrer')[2](page);
    await page.click('#un-ph-p1'); await page.waitForTimeout(1500);
    const sichtbar = async (sel) => page.locator(sel).first().isVisible();
    for (const id of ['#un-zurueckphase', '#un-weiter', '#un-fo-start']) assert.ok(await sichtbar(id), id + ' sichtbar');
    for (const id of ['#un-start-folie', '#un-dunkel', '#un-wo', '#un-suchen', '#un-fuss-frage', '#un-timer-3', '#un-stoppuhr']) assert.equal(await sichtbar(id), false, id + ' eingeklappt');
    assert.equal(await page.locator('#un-danach .un-naechste').isVisible(), false, 'Vorschau eingeklappt');
    await page.click('#un-werkzeuge > summary'); await page.waitForTimeout(200);
    for (const id of ['#un-start-folie', '#un-dunkel', '#un-wo', '#un-suchen']) assert.ok(await sichtbar(id), id + ' nach dem Öffnen sichtbar');
    // Seit Paket 48 hat die Uhr einen eigenen Knopf neben Weiter
    await page.click('#un-uhrknopf'); for (const id of ['#un-timer-3', '#un-stoppuhr']) assert.ok(await sichtbar(id), id + ' nach dem Öffnen sichtbar'); await page.click('#un-uhrknopf');
    // Das Fach bleibt nach einem Klick offen (die Ansicht wird dabei neu gebaut)
    await page.click('#un-dunkel'); await page.waitForTimeout(300);
    assert.ok(await page.locator('#un-werkzeuge').evaluate((n) => n.open), 'Fach bleibt offen');
    assert.equal(await page.getAttribute('#un-dunkel', 'aria-pressed'), 'true');
    // Pfeiltaste geht weiter wie bisher
    await page.click('#un-dunkel'); await page.waitForTimeout(200);
    const vorher = await page.textContent('.un-links > h3');
    await page.locator('body').press('ArrowRight'); await page.waitForTimeout(300);
    assert.notEqual(await page.textContent('.un-links > h3'), vorher, 'Pfeil rechts geht weiter');
    assert.deepEqual(fehler, []);
    await page.close();
  }
  // F4: Karten auf Unterrichten mit Kopf in Fachfarbe, F5: Seitentitel
  {
    const { page } = await seite('unterricht', 1280);
    assert.equal(await page.textContent('.un-wahl > h2'), 'Unterrichten');
    const bg = await page.locator('.un-gruppe > header').first().evaluate((n) => getComputedStyle(n).backgroundColor);
    assert.notEqual(bg, 'rgb(255, 255, 255)', 'Kopf in Fachfarbe');
    assert.doesNotMatch(await page.textContent('.un-wahl'), /Ansicht Reihen/);
    await page.close();
  }
  // F12: Prüfung zeigt erst nur Probleme, "Alle" zeigt alle
  {
    const { page } = await seite('pruefung', 1280);
    const nur = await page.locator('.dok').count(), ok = await page.locator('.dok.ok').count();
    assert.equal(ok, 0, 'keine Zeile "in Ordnung" im Filter');
    await page.click('#pr-alle'); await page.waitForTimeout(200);
    assert.ok(await page.locator('.dok').count() > nur, 'Alle zeigt mehr');
    assert.ok(await page.locator('.dok').first().evaluate((n) => n.classList.contains('f') || n.classList.contains('w')), 'Probleme zuerst');
    await page.close();
  }
  // F3: Speichern-Gruppe rechts vom Titel, Wege beim Titel
  {
    const { page } = await seite('planen', 1280);
    await ANSICHTEN.find((a) => a[0] === 'editor')[2](page);
    const t = await page.locator('.ed-kopf h2').boundingBox(), sp = await page.locator('#ed-unterrichten').boundingBox();
    assert.ok(sp.x > t.x + 400, 'Hauptknopf rechts'); assert.ok(sp.y < 400, 'ohne Scrollen sichtbar');
    assert.equal(await page.isVisible('#ed-speichern'), false, 'Paket 28: speichert von selbst');
    await page.close();
  }
}
await browser.close();
if (befunde.length) console.log(befunde.join('\n'));
if (!nurMessen) assert.equal(befunde.length, 0, 'Befunde im Rundgang');
console.log('echt-p27: Rundgang ' + (befunde.length ? 'mit ' + befunde.length + ' Befunden' : 'ohne Befunde') + ', Bilder in ' + out);
