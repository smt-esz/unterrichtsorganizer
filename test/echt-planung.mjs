// Paket 15 mit echten Englischdaten: Termine und Leistungen, Fristen, Notenschluss, Vorbereitung, Aufbau,
// Abhängigkeiten, Historie, Stelle im Lauf. Aufruf nach node tools/build.mjs: node test/echt-planung.mjs .daten/store.json [ausgabeordner]
// Schreibt nichts in die echte Datenbank (Attrappe im Browser).
import { readFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { chromium } = createRequire(import.meta.url)('playwright');
const store = JSON.parse(readFileSync(process.argv[2]));
const out = process.argv[3] || '/tmp/echt-planung';
mkdirSync(out, { recursive: true });
for (const k of Object.keys(store)) if (k.startsWith('live/')) delete store[k];
const F = 'faecher/englisch', R = 'individual-and-society', LG = 'lk11-2026-27', LAUF = LG + '-' + R;
const ST = (sid) => F + '/reihen/' + R + '/stunden/' + sid;
// Stand der echten Datenbank seit 18.12.2026 merken, für Schritt 1 die Angaben von Leonart zurücknehmen (Ablauf in der App nachspielen).
const echt = JSON.parse(JSON.stringify(store));
// Seit dem 18.12.2026 abends steht beim Utopia Project "zurückgegeben am 08.10." in der Datenbank. Der Teil 5 prüft den Knopf "Erledigt" am Stand davor.
delete echt[F + '/termine/' + LG + '-utopia-projekt'].zurueckgegeben;
for (const k of ['klausur-1', 'socratic-seminar', 'utopia-projekt']) { const t = store[F + '/termine/' + LG + '-' + k]; delete t.zurueckgegeben; delete t.notenEingetragen; if (t.typ !== 'klausur') delete t.leistungsart; else delete t.leistungsart; }
delete store[F + '/lerngruppen/' + LG].kleineNotenSoll; delete store[F + '/lerngruppen/' + LG].grosseNotenSoll;
const browser = await chromium.launch();
async function seite(hash, heute, daten) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 1000 }, deviceScaleFactor: 1 });
  const fehler = [];
  page.on('pageerror', (e) => fehler.push(e.message));
  await page.addInitScript(([d, h]) => {
    window.__UO_HEUTE = h; window.__UO_ALLE_AUF = true; const store = d; window.__writes = []; const hoerer = {};
    const kinder = (col) => Object.keys(store).filter((p) => p.startsWith(col + '/') && !p.slice(col.length + 1).includes('/'));
    const snap = (p) => ({ id: p.split('/').pop(), exists: true, data: () => store[p] });
    const melde = (col) => (hoerer[col] || []).forEach((cb) => cb({ docs: kinder(col).map(snap) }));
    window.__store = store;
    window.claude = { use: async (n) => n !== 'db' ? null : {
      collection: (col) => ({ onSnapshot: (cb) => { (hoerer[col] = hoerer[col] || []).push(cb); setTimeout(() => melde(col), 5); return () => {}; } }),
      doc: (p) => ({ get: async () => ({ exists: p in store, data: () => store[p] }), set: async (v) => { window.__writes.push([p, JSON.parse(JSON.stringify(v))]); store[p] = v; melde(p.split('/').slice(0, -1).join('/')); }, delete: async () => { delete store[p]; } }),
    } };
  }, [daten || store, heute]);
  await page.goto('file://' + process.cwd() + '/dist/index.html#' + hash); await page.waitForTimeout(700);
  return { page, fehler };
}
const schreibe = async (page, pfad) => (await page.evaluate(() => window.__writes)).filter((x) => x[0] === pfad).pop();

// 1) Dashboard am 18.12.2026: Korrekturfrist Exam 1 überfällig, Termine-Dialog, Rückgabe eintragen, kleine Noten
{
  const daten = JSON.parse(JSON.stringify(store));
  const { page, fehler } = await seite('heute', '2026-12-18', daten);
  assert.match(await page.textContent('#kn-englisch-' + LG), /^Große Noten 2 im 1\. Halbjahr$/, 'ohne Soll nur die Zahl');
  await page.click('#termine-englisch-' + LG); await page.waitForTimeout(200);
  await page.fill('#tl-grosseNotenSoll', '2'); await page.fill('#tl-kleineNotenSoll', '3'); await page.click('#tl-soll-speichern'); await page.waitForTimeout(400);
  const ws = await schreibe(page, F + '/lerngruppen/' + LG);
  assert.equal(ws[1].kleineNotenSoll, 3); assert.equal(ws[1].grosseNotenSoll, 2); assert.equal(ws[1].wochenraster.length, 6, 'Lerngruppe sonst unverändert');
  await page.click('#tl-zu'); await page.waitForTimeout(300);
  const fr = await page.textContent('.fr');
  assert.match(fr, /Korrektur zurück: Exam 1 \(11\/I\)/); assert.match(fr, /überfällig/);
  assert.match(fr, /Noten eintragen: Exam 1/);
  assert.match(fr, /Notenschluss 5-11/);
  assert.match(await page.textContent('#kn-englisch-' + LG), /Große Noten 2 von 2 · Kleine Noten 0 von 3 im 1\. Halbjahr/);
  assert.match(await page.textContent('#ns-englisch-' + LG), /Bis Notenschluss 22\.01\.: noch 3 Noten offen, \d+ Unterrichtstage/);
  await page.screenshot({ path: out + '/dashboard-fristen.png' });
  // Socratic Seminar als kleine Note markieren
  await page.click('#termine-englisch-' + LG); await page.waitForTimeout(200);
  assert.match(await page.textContent('#termine-dialog'), /Exam 2 \(11\/I\)/);
  await page.locator('#termine-dialog').screenshot({ path: out + '/termine-dialog.png' });
  await page.click('#tl-' + LG + '-socratic-seminar'); await page.waitForTimeout(200);
  await page.selectOption('#td-leistungsart', 'kleineNote'); await page.waitForTimeout(100);
  assert.match(await page.textContent('#td-info'), /1\. Halbjahr\. Korrektur zurück bis 11\.01\.2027/);
  await page.locator('#termin-dialog').screenshot({ path: out + '/termin-dialog.png' });
  await page.click('#td-speichern'); await page.waitForTimeout(500);
  let w = await schreibe(page, F + '/termine/' + LG + '-socratic-seminar');
  assert.equal(w[1].leistungsart, 'kleineNote'); assert.equal(w[1].titel, 'Socratic Seminar (graded contribution)'); assert.ok(Array.isArray(w[1].unsicher), 'fremde Felder bleiben');
  assert.match(await page.textContent('#kn-englisch-' + LG), /Kleine Noten 1 von 3/);
  assert.match(await page.textContent('#ns-englisch-' + LG), /noch 2 Noten offen/);
  // Exam 1 zurückgegeben am 02.12.
  await page.locator('.fr button.fr-knopf').filter({ hasText: 'Korrektur zurück: Exam 1' }).click(); await page.waitForTimeout(200);
  await page.fill('#td-zurueckgegeben', '2026-12-02');
  await page.click('#td-speichern'); await page.waitForTimeout(500);
  w = await schreibe(page, F + '/termine/' + LG + '-klausur-1');
  assert.equal(w[1].zurueckgegeben, '2026-12-02'); assert.equal(w[1].dauerMinuten, 135);
  const fr2 = await page.textContent('.fr');
  assert.doesNotMatch(fr2, /Korrektur zurück: Exam 1/); assert.match(fr2, /Noten eintragen: Exam 1/);
  await page.screenshot({ path: out + '/dashboard-nach-rueckgabe.png' });
  assert.deepEqual(fehler, []); await page.close();
}

// 2) Editor: s08 bekommt Vorbereitung und Aufbau; s07 braucht etwas aus s08
{
  const { page, fehler } = await seite('editor', '2026-12-13');
  await page.selectOption('#ed-reihe', 'englisch|' + R); await page.waitForTimeout(300);
  await page.click('#ed-s-s08'); await page.waitForTimeout(300);
  await page.click('#ed-planung > summary'); await page.waitForTimeout(100);
  await page.fill('#ed-vorbereitung', 'Copy The Giving Tree (24x)\nPrint the Classroom Contract');
  await page.selectOption('#ed-aufbau', 'gruppen4'); await page.waitForTimeout(300);
  await page.fill('#ed-aufbau-text', 'Tables for pair work, contract on the wall');
  await page.locator('#ed-planung').screenshot({ path: out + '/editor-planung.png' });
  await page.click('#ed-speichern'); await page.waitForTimeout(400);
  if (await page.locator('#ed-varfragen, .ed-varfrage').count()) console.log('Hinweis: Variantenfrage erschienen');
  let w = await schreibe(page, ST('s08'));
  assert.ok(w, 's08 gespeichert');
  assert.deepEqual(w[1].vorbereitung, [{ id: 'v1', text: 'Copy The Giving Tree (24x)' }, { id: 'v2', text: 'Print the Classroom Contract' }]);
  assert.deepEqual(w[1].aufbau, { vorlage: 'gruppen4', text: 'Tables for pair work, contract on the wall' });
  assert.equal(w[1].phasen.length, store[ST('s08')].phasen.length, 'Phasen unverändert');
  assert.ok((await page.evaluate(() => window.__writes)).some((x) => x[0].startsWith(ST('s08') + '/fassungen/')), 'alte Fassung gesichert');
  // s07: Abhängigkeit
  await page.click('#ed-s-s07'); await page.waitForTimeout(300);
  await page.click('#ed-planung > summary'); await page.waitForTimeout(100);
  await page.click('#ed-braucht-plus'); await page.waitForTimeout(300);
  assert.equal(await page.inputValue('#ed-braucht-st-0'), 's08');
  await page.fill('#ed-braucht-text-0', 'Open questions written on Monday');
  await page.selectOption('#ed-aufbau', 'fishbowl'); await page.waitForTimeout(300);
  await page.click('#ed-speichern'); await page.waitForTimeout(400);
  w = await schreibe(page, ST('s07'));
  assert.deepEqual(w[1].braucht, [{ stundeId: 's08', text: 'Open questions written on Monday' }]);
  assert.equal(w[1].bewertung, undefined); assert.equal(await page.locator('#ed-bewertung').count(), 0, 'kein Bewertungsbogen (Leonart, 18.12.2026)');
  assert.deepEqual(fehler, []);
  // Stand für die nächsten Schritte übernehmen
  const neu = await page.evaluate(() => window.__store);
  Object.assign(store, neu);
  await page.close();
}

// 3) Stundendialog s08 am 14.12.: Vorbereitung abhaken, Aufbau, Abhängigkeit, Historie; Stelle im Lauf
{
  const daten = JSON.parse(JSON.stringify(store));
  for (const k of Object.keys(daten)) if (k.includes('/laeufe/' + LAUF + '/stunden/2026-12-1')) delete daten[k];
  const { page, fehler } = await seite('heute', '2026-12-14', daten);
  assert.match(await page.textContent('.sp'), /Vor der Stunde: 0 von 2 erledigt/);
  await page.locator('button.std.haupt').first().click(); await page.waitForTimeout(400);
  const dlg = await page.textContent('#stunden-dialog');
  assert.match(dlg, /Before the lesson/); assert.match(dlg, /Copy The Giving Tree/); assert.match(dlg, /Room set-up/); assert.match(dlg, /Group tables \(4\)/);
  assert.match(dlg, /Needed in 7\. Socratic Seminar: Open questions written on Monday/);
  await page.check('#pl-vb-v1'); await page.waitForTimeout(400);
  const w = await schreibe(page, F + '/laeufe/' + LAUF);
  assert.deepEqual(w[1].vorbereitet, { s08: ['v1'] }); assert.equal(w[1].status, 'laufend'); assert.deepEqual(w[1].position, { phaseId: 'p5', stundeId: 's08' });
  await page.click('#pl-historie > summary'); await page.waitForTimeout(200);
  assert.match(await page.textContent('#pl-historie'), /Vorbereitung neu/); assert.match(await page.textContent('#pl-historie'), /Aufbau neu/);
  await page.locator('#stunden-dialog').screenshot({ path: out + '/dialog-s08.png' });
  // Stelle im Lauf auf s07, Anfang
  await page.click('#pl-position > summary');
  await page.selectOption('#pos-stunde', 's07'); await page.click('#pos-speichern'); await page.waitForTimeout(400);
  const p = await schreibe(page, F + '/laeufe/' + LAUF);
  assert.deepEqual(p[1].position, { stundeId: 's07' }); assert.deepEqual(p[1].vorbereitet, { s08: ['v1'] });
  assert.deepEqual(fehler, []); await page.close();
}

// 4) s07: "braucht" im Dialog, Unterrichtsansicht vor dem Start
{
  const daten = JSON.parse(JSON.stringify(store));
  daten[F + '/termine/' + LG + '-socratic-seminar'].leistungsart = 'kleineNote';
  daten[F + '/laeufe/' + LAUF].position = { stundeId: 's07' };
  for (const k of Object.keys(daten)) if (k.includes('/laeufe/' + LAUF + '/stunden/2026-12-1')) delete daten[k];
  const { page, fehler } = await seite('unterricht', '2026-12-16', daten);
  await page.click('#un-start-englisch-' + LG); await page.waitForTimeout(400);
  assert.equal(await page.inputValue('#un-stunde'), 's07');
  const un = await page.textContent('.un');
  assert.match(un, /Needs from 6\. Socratic Seminar: preparation: Open questions written on Monday/);
  assert.match(un, /Inner and outer circle/);
  await page.screenshot({ path: out + '/unterricht-vor-start.png' });
  await page.goto(page.url().split('#')[0] + '#heute'); await page.waitForTimeout(500);
  await page.locator('button.std.haupt').first().click(); await page.waitForTimeout(400);
  const dlg = await page.textContent('#stunden-dialog');
  assert.match(dlg, /Needs from 6\. Socratic Seminar: preparation/); assert.match(dlg, /Inner and outer circle/); assert.doesNotMatch(dlg, /Assessment/);
  await page.locator('#stunden-dialog').screenshot({ path: out + '/dialog-s07.png' });
  assert.deepEqual(fehler, []); await page.close();
}
// 5) Echter Stand nach Leonarts Angaben vom 18.12.2026
{
  const { page, fehler } = await seite('heute', '2026-12-18', echt);
  assert.match(await page.textContent('#kn-englisch-' + LG), /Große Noten 2 von 2 · Kleine Noten 2 von 3 im 1\. Halbjahr/);
  assert.match(await page.textContent('#ns-englisch-' + LG), /noch 1 Note offen/);
  const fr = await page.textContent('.fr');
  assert.doesNotMatch(fr, /Korrektur zurück: Exam 1/); assert.match(fr, /Korrektur zurück: Socratic Seminar/);
  assert.match(await page.textContent('#kn-religion-gk11-2026-27'), /Große Noten 0 von 1 · Kleine Noten 0 von 2/);
  await page.click('#termine-englisch-' + LG); await page.waitForTimeout(200);
  assert.match(await page.textContent('#termine-dialog'), /Achtung: Noten erst nach dem Notenschluss 22\.01\.2027/, 'Exam 2: Noten am 01.02. zu spät');
  await page.locator('#termine-dialog').screenshot({ path: out + '/termine-echt.png' });
  await page.click('#tl-zu'); await page.waitForTimeout(200);
  await page.screenshot({ path: out + '/dashboard-echt.png' });
  // "Erledigt" direkt in der Fristenliste
  await page.locator('.fr li').filter({ hasText: 'Korrektur zurück: Build Your Own Utopia' }).locator('.fr-ok').click(); await page.waitForTimeout(500);
  let u = await schreibe(page, F + '/termine/' + LG + '-utopia-projekt');
  assert.equal(u[1].zurueckgegeben, '2026-10-08', 'alte Frist: Fristdatum'); assert.equal(u[1].leistungsart, 'kleineNote');
  await page.locator('.fr li').filter({ hasText: 'Noten eintragen: Exam 1' }).locator('.fr-ok').click(); await page.waitForTimeout(500);
  u = await schreibe(page, F + '/termine/' + LG + '-klausur-1');
  assert.equal(u[1].notenEingetragen, true);
  const fr3 = await page.textContent('.fr');
  assert.doesNotMatch(fr3, /Korrektur zurück: Build Your Own Utopia|Noten eintragen: Exam 1/); assert.match(fr3, /Noten eintragen: Build Your Own Utopia/);
  // Rückgabe im Nachhinein festlegen (Leonart, 18.12.2026)
  await page.locator('.fr li').filter({ hasText: 'Korrektur zurück: Socratic' }).locator('.fr-knopf').click(); await page.waitForTimeout(200);
  await page.fill('#td-rueckgabeBis', '2027-01-07'); await page.dispatchEvent('#td-rueckgabeBis', 'change'); await page.waitForTimeout(100);
  assert.match(await page.textContent('#td-info'), /Korrektur zurück bis 07\.01\.2027 \(von dir festgelegt\)\. Noten eintragen bis 14\.01\.2027/);
  await page.click('#td-speichern'); await page.waitForTimeout(500);
  u = await schreibe(page, F + '/termine/' + LG + '-socratic-seminar');
  assert.equal(u[1].rueckgabeBis, '2027-01-07');
  assert.match(await page.locator('.fr li').filter({ hasText: 'Korrektur zurück: Socratic' }).textContent(), /Do 07\.01\./);
  assert.deepEqual(fehler, []); await page.close();
}
await browser.close();
console.log('echt-planung: alles bestanden, Bilder in ' + out);
