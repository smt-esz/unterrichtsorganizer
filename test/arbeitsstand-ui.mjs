// Prüft die gebaute Übersichtsseite in Chromium: node test/arbeitsstand-ui.mjs [Ordner für Bilder]
// Die Datenbank ist eine Attrappe, die sich mehrere "Geräte" teilen. Alle Einträge sind erfunden.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import http from 'node:http';
import assert from 'node:assert/strict';
import { bauen, lesen } from '../tools/build-arbeitsstand.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const lies = (n) => readFileSync(new URL('../' + n, import.meta.url), 'utf8');
const alt = JSON.parse(lies('arbeitsstand/alte-texte.json')).zuordnung;
const bilder = process.argv[2];
// Zwei Seiten: die echte aus PLAN.md und ein festes Muster. Was an einzelnen Fragen und Paketen hängt, prüft das Muster, sonst bricht der Test mit jedem fertigen Paket.
const echt = { pfad: 'echt', D: lesen(lies('PLAN.md')), html: lies('arbeitsstand/index.html') };
const muster = { pfad: '', D: lesen(lies('fixtures/uebersicht-muster.md')), html: bauen(lies('fixtures/uebersicht-muster.md'), {}, alt, lies('arbeitsstand/vorlage.html'), '2026-12-31').html };

const server = http.createServer((q, r) => { r.setHeader('content-type', 'text/html; charset=utf-8'); r.end(q.url.startsWith('/echt') ? echt.html : muster.html); });
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch();
const fehler = [];

function speicher() { return { docs: {}, seiten: new Set(), kaputt: false }; }
// Ein Gerät: eigener Browserspeicher, gemeinsame Datenbank.
async function geraet(db, opt = {}) {
  const k = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...opt.ctx });
  await k.route(/^https:\/\//, (r) => r.abort());
  if (opt.vorher) await k.addInitScript(opt.vorher);
  if (opt.kopie !== false) await k.addInitScript(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__kopie = t; } }, configurable: true }); });
  else await k.addInitScript(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async () => { throw new Error('gesperrt'); } }, configurable: true }); });
  if (db) {
    await k.exposeBinding('__set', async ({ page }, id, e) => {
      if (db.kaputt) return false;
      db.docs[id] = e;
      for (const s of db.seiten) if (!s.isClosed()) s.evaluate((d) => window.__neu?.(d), db.docs).catch(() => {});
      return true;
    });
    await k.exposeBinding('__alle', () => db.docs);
    await k.addInitScript(() => {
      const snap = (d, fromCache) => ({ docs: Object.entries(d).map(([id, v]) => ({ id, data: () => v })), metadata: { fromCache } });
      const sammlung = { doc: (id) => ({ set: async (e) => { if (!await window.__set(id, e)) throw Object.assign(new Error('x'), { code: 'permission_denied' }); } }),
        onSnapshot: (f) => { f(snap({}, true)); window.__neu = (d) => f(snap(d, false)); setTimeout(async () => window.__neu(await window.__alle()), 150); return () => {}; } };
      window.claude = { use: async (n) => (n === 'db' ? { collection: (p) => { window.__pfad = p; return sammlung; } } : { id: async () => 'nutzer1' }) };
    });
  }
  const page = await k.newPage();
  page.on('pageerror', (e) => fehler.push(String(e)));
  if (db) db.seiten.add(page);
  await page.goto(url + (opt.seite || muster).pfad + (opt.hash || ''));
  await page.waitForFunction((g) => document.querySelector('#sync').textContent.startsWith(g), db ? 'Gespeichert' : 'Kein');
  return { k, page };
}
// Bis zu 20 Sekunden: Daneben entstehen ganzseitige Bilder, dabei stehen die anderen Seiten mehrere Sekunden still (gemessen 5,3 s). Kommt etwas nie an, scheitert der Test weiter.
const wartetAuf = async (f, was) => { const ende = Date.now() + 20000; do { if (await f()) return; await new Promise((r) => setTimeout(r, 50)); } while (Date.now() < ende); assert.fail('Kommt nicht an: ' + was); };
const st = (p, id) => p.locator(`[data-test="${id}"][aria-pressed="true"]`).getAttribute('data-s', { timeout: 1000 }).catch(() => null);
const jetzt = muster.D.tests.filter((t) => !t.ab);

async function speichern() {
  const db = speicher(), a = await geraet(db, { hash: '#test-stunde-aendern' }), b = await geraet(db, { hash: '#pruefen', ctx: { viewport: { width: 390, height: 844 } } });
  await a.page.click('[data-test="stunde-aendern"][data-s="ok"]');
  await a.page.click('[data-test="kalender"][data-s="nein"]');
  await a.page.click('[data-test="fristen"][data-s="pause"]');
  await a.page.fill('[data-key="n-kalender"]', 'Dienstag fehlt\nzweite Zeile');
  await a.page.fill('[data-key="g-schreibtisch"]', 'Testlaptop');
  await wartetAuf(() => db.docs['n-kalender']?.v.includes('zweite') && db.docs['g-schreibtisch'], 'Datenbank');
  assert.equal(await a.page.evaluate(() => window.__pfad), 'data/users/nutzer1');
  await wartetAuf(async () => await st(b.page, 'kalender') === 'nein' && await b.page.inputValue('[data-key="n-kalender"]') === 'Dienstag fehlt\nzweite Zeile', 'zweites Gerät');
  assert.equal(await b.page.textContent('#zahl'), `2 von ${jetzt.length} erledigt`);
  assert.match(await b.page.textContent('#kaputt'), /Stundenplan und Einheiten/);
  await a.page.reload();
  await wartetAuf(async () => await st(a.page, 'stunde-aendern') === 'ok' && await st(a.page, 'fristen') === 'pause', 'nach dem Neuladen');
  assert.equal(await a.page.inputValue('[data-key="g-schreibtisch"]'), 'Testlaptop');
  // Neues Gerät ohne eigenen Speicher
  const c = await geraet(db, { hash: '#pruefen' });
  await wartetAuf(async () => await st(c.page, 'kalender') === 'nein', 'drittes Gerät');
  // Auswahl zurücknehmen, auf dem anderen Gerät
  await b.page.click('[data-test="stunde-aendern"][data-s="ok"]');
  await wartetAuf(async () => await st(a.page, 'stunde-aendern') === null, 'Zurücknehmen');
  // Speicher fällt aus: Meldung, Eintrag bleibt auf dem Gerät und geht nach dem Neuladen hoch
  db.kaputt = true;
  await a.page.click('[data-test="bild-hochladen"][data-s="ok"]');
  await a.page.waitForFunction(() => document.querySelector('#sync').dataset.art === 'aus');
  db.kaputt = false;
  await a.page.reload();
  await wartetAuf(() => db.docs['s-bild-hochladen']?.v === 'ok', 'Nachreichen');

  // Kopierknöpfe im Bereich Prüfen
  await a.page.click('#ergebnis');
  let t = await a.page.evaluate(() => window.__kopie);
  for (const w of ['Testlaptop', 'Dienstag fehlt', 'klappt nicht, ', '(kalender)', 'Kopiert am ', 'Noch offen']) assert.ok(t.includes(w), 'Ergebnis: ' + w);
  await a.page.click('#reparatur');
  t = await a.page.evaluate(() => window.__kopie);
  for (const w of ['Repository: smt-esz/unterrichtsorganizer', '(kalender)', 'Testlaptop', 'Dienstag fehlt', 'Erwartet:', 'eigenen Branch']) assert.ok(t.includes(w), 'Reparatur: ' + w);
  assert.ok(!t.includes('(bild-hochladen)') && !t.includes('(fristen)'), 'Reparatur nennt nur, was nicht klappt');
  for (const g of [a, b, c]) await g.k.close();
}

async function pakete(seite) {
  const { D } = seite, db = speicher(), { k, page } = await geraet(db, { hash: '#pakete', seite });
  const nummern = await page.$$eval('#b-pakete .oben .nr', (l) => l.map((x) => x.textContent));
  assert.deepEqual([...nummern].sort(), D.pakete.map((p) => p.nr).sort());
  const knopf = (nr) => page.click(`[data-kopie="${nr}"]`).then(() => page.waitForFunction((n) => window.__kopie?.includes(`Paket ${n}: `), nr)).then(() => page.evaluate(() => window.__kopie));
  for (const p of D.pakete) {
    const t = await knopf(p.nr);
    for (const x of [p.ziel, ...p.aufgaben, ...p.lesen, ...p.grenzen, ...p.tests, `Claude ${p.modell}, Anstrengung ${p.anstrengung}`]) assert.ok(t.includes(x), `Auftrag ${p.nr}: ${x}`);
    await page.evaluate(() => { window.__kopie = null; });
  }
  // Jeder Sprung führt zu etwas
  const tot = await page.$$eval('a[href^="#"]', (l) => l.map((a) => a.getAttribute('href').slice(1)).filter((h) => !['pakete', 'pruefen'].includes(h) && !document.getElementById(h)));
  assert.deepEqual(tot, []);
  const doppelt = await page.$$eval('[id]', (l) => l.map((x) => x.id).filter((x, i, a) => a.indexOf(x) !== i));
  assert.deepEqual(doppelt, []);
  if (seite === echt) { await k.close(); return; }
  // Antworten: Vorschlag mit einem Tipp, eigener Text, beides landet im Auftrag
  assert.match(await knopf('14'), /noch nicht beantwortet/);
  await page.click('[data-ja="material"]');
  await page.fill('[data-key="t-woerter"]', 'Lieber "Bereit"');
  await page.fill('[data-key="idee"]', 'Erfundene Idee');
  assert.match(await knopf('14'), /Meine Antworten[\s\S]*Vorschlag angenommen: Direkt an der Phase/);
  assert.doesNotMatch(await page.evaluate(() => window.__kopie), /noch nicht beantwortet/);
  assert.match(await knopf('37'), /Lieber "Bereit"/);
  await wartetAuf(async () => (await page.getAttribute('[data-warte="14"]', 'class')).includes('da'), 'Paket 14 ist frei');
  await page.click('#antworten');
  await page.waitForFunction(() => window.__kopie.includes('Erfundene Idee') && window.__kopie.includes('(material, Paket 14)'));
  // Der aufgeklappte Text ist der kopierte
  await page.click('details[data-auftrag="14"] summary');
  await wartetAuf(async () => (await page.textContent('details[data-auftrag="14"] pre')).includes('Meine Antworten'), 'Vorschau');
  await page.click('.faden a[href="#test-tafeltest"]');
  await page.waitForFunction(() => document.querySelector('#test-tafeltest details').open && !document.querySelector('#b-pruefen').hidden);
  await k.close();

  // Browser verbietet das Kopieren: Der Text ist markiert und lesbar
  const s = await geraet(speicher(), { kopie: false, hash: '#pakete' });
  await s.page.evaluate(() => { document.execCommand = () => false; });
  await s.page.click('[data-kopie="39"]');
  await s.page.waitForFunction(() => getSelection().toString().includes('Paket 39') && document.querySelector('#paket-39 .meld').textContent.includes('markiert'));
  await s.page.goto(url + '#pruefen'); await s.page.evaluate(() => { document.execCommand = () => false; });
  await s.page.click('#ergebnis');
  await s.page.waitForFunction(() => !document.querySelector('#ersatz').hidden && document.querySelector('#ersatz').value.includes('Prüfliste'));
  await s.k.close();
}

async function altbestand() {
  const f = alt.find(([k]) => k.startsWith('f:Material')), p = alt.find(([k]) => k.startsWith('p:iPad, Editor'));
  const vorher = `if (!localStorage.getItem('uo-arbeitsstand')) localStorage.setItem('uo-arbeitsstand', ${JSON.stringify(JSON.stringify({ [f[0] + ' Rest des alten Textes']: 'Variante 1', [p[0] + ' ...']: 'Feld war verdeckt', [p[0] + ' ...:ok']: true, 'f:Ganz unbekannte Frage': 'Antwort X', idee: 'Alte Idee', 'p:Leer': '' }))});`;
  const db = speicher();
  db.docs['n-ipad-tastatur'] = { v: 'Neuere Notiz', t: Date.now() - 1000, d: '2026-12-30' };
  const { k, page } = await geraet(db, { vorher, hash: '#pruefen' });
  await wartetAuf(() => db.docs['t-material'] && db.docs.idee && db.docs['n-ipad-tastatur'].v.includes('verdeckt'), 'alte Einträge');
  assert.match(db.docs['t-material'].v, /Variante 1/);
  assert.ok(db.docs['n-ipad-tastatur'].v.startsWith('Neuere Notiz\n'), 'Vorhandenes bleibt stehen');
  assert.match(db.docs.idee.v, /Antwort X[\s\S]*Alte Idee|Alte Idee[\s\S]*Antwort X/);
  assert.equal(db.docs['s-ipad-tastatur'], undefined, 'alte Häkchen zählen nicht als geprüft');
  assert.match(await page.textContent('#alt-meld'), /5 Einträge/);
  const eins = JSON.stringify(db.docs);
  await page.reload(); await page.waitForFunction(() => document.querySelector('#sync').dataset.art === 'gut'); await page.waitForTimeout(900);
  assert.equal(JSON.stringify(db.docs), eins, 'beim zweiten Öffnen kommt nichts doppelt');
  assert.ok(await page.evaluate(() => localStorage.getItem('uo-arbeitsstand')), 'alter Speicher bleibt');
  await k.close();
  // Ohne gemeinsamen Speicher
  const o = await geraet(null, { hash: '#pruefen' });
  await o.page.click('[data-test="handy-heute"][data-s="ok"]');
  await o.page.reload(); await wartetAuf(async () => await st(o.page, 'handy-heute') === 'ok', 'nur dieses Gerät');
  await o.k.close();
}

// Kontrast jedes sichtbaren Textes gegen den nächsten deckenden Hintergrund
const messen = () => {
  const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgb = (f) => { c.clearRect(0, 0, 1, 1); c.fillStyle = f; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data]; };
  const hell = ([r, g, b]) => { const f = (x) => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  const l = [], klein = [], schmal = [];
  for (const e of document.querySelectorAll('body *')) {
    if (!e.checkVisibility()) continue;
    const s = getComputedStyle(e);
    if (e.matches('button, .knopf, summary, .wahl a, .faden a, .orte a, input, textarea') && e.getBoundingClientRect().height < 43.5) klein.push(e.outerHTML.slice(0, 80));
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
    if (parseFloat(s.fontSize) < 13) schmal.push(e.outerHTML.slice(0, 80));
    let h = e, bg; do { bg = rgb(getComputedStyle(h).backgroundColor); h = h.parentElement; } while (bg[3] < 255 && h);
    const a = hell(rgb(s.color)), b = hell(bg), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    if (k < 7) l.push(k.toFixed(2) + ' ' + e.outerHTML.slice(0, 90));
  }
  return { l, klein, schmal, breit: Math.max(0, document.documentElement.scrollWidth - innerWidth) };
};
async function aussehen(name, width, height, farbe) {
  const db = speicher();
  db.docs['s-kalender'] = { v: 'nein', t: 1, d: '2026-12-30' }; db.docs['s-ipad-finger'] = { v: 'pause', t: 1, d: '2026-12-30' };
  db.docs['s-stunde-aendern'] = { v: 'ok', t: 1, d: '2026-12-30' }; db.docs['a-material'] = { v: 'ja', t: 1, d: '2026-12-30' };
  const { k, page } = await geraet(db, { seite: echt, ctx: { viewport: { width, height }, colorScheme: farbe, hasTouch: width < 1200 } });
  for (const h of ['pakete', 'pruefen']) {
    await page.evaluate((x) => { location.hash = x; }, h);
    await page.waitForFunction((x) => !document.querySelector('#b-' + x).hidden, h);
    if (bilder) await page.screenshot({ path: `${bilder}/${name}-${farbe}-${h}.png` });
    await page.evaluate(() => document.querySelectorAll('details').forEach((d) => { d.open = true; }));
    await page.waitForTimeout(80);
    const m = await page.evaluate(messen);
    assert.deepEqual(m, { l: [], klein: [], schmal: [], breit: 0 }, `${name} ${farbe} ${h}`);
    if (bilder) await page.screenshot({ path: `${bilder}/${name}-${farbe}-${h}-offen.png`, fullPage: true });
  }
  await k.close();
}

const groessen = [['handy', 390, 844], ['schmal', 360, 740], ['ipad-hoch', 820, 1180], ['ipad-quer', 1180, 820], ['laptop', 1366, 768]];
const erg = await Promise.allSettled([speichern(), pakete(muster), pakete(echt), altbestand(), ...groessen.flatMap(([n, b, h]) => ['light', 'dark'].map((f) => aussehen(n, b, h, f)))]);
await browser.close(); server.close();
const schlecht = erg.filter((e) => e.status === 'rejected');
for (const e of schlecht) console.error(e.reason?.stack || e.reason);
if (fehler.length) console.error('Fehler in der Seite:', fehler);
if (schlecht.length || fehler.length) process.exit(1);
console.log('Übersichtsseite bestanden: Speichern, zweites Gerät, alle Kopierknöpfe, alte Einträge, fünf Größen, hell und dunkel');
