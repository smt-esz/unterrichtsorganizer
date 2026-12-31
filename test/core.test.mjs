import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const UO = createRequire(import.meta.url)('../src/core.js');
const fx = JSON.parse(readFileSync(new URL('../fixtures/test-reihe.json', import.meta.url)));
const klon = (o) => JSON.parse(JSON.stringify(o));
const fehler = (l) => l.filter((x) => x.level === 'fehler');

test('Fixture ist gültig', () => {
  assert.deepEqual(UO.pruefeFach(fx.fach, {}), []);
  assert.deepEqual(UO.pruefeLerngruppe(fx.lerngruppe, {}), []);
  const ctx = { fach: 'test', stundenIds: new Set(Object.keys(fx.stunden)) };
  assert.deepEqual(UO.pruefeReihe(fx.reihe, ctx), []);
  for (const [id, s] of Object.entries(fx.stunden)) assert.deepEqual(UO.pruefeStunde(s, { reihe: fx.reihe }), [], id);
});

test('Lerngruppe braucht ein Schuljahr', () => {
  const g = klon(fx.lerngruppe); delete g.schuljahr;
  assert.ok(fehler(UO.pruefeLerngruppe(g, {})).some((x) => x.pfad === 'schuljahr'));
});

test('Schuljahr aus Datum, Wechsel am 1. August', () => {
  assert.equal(UO.schuljahrVon('2026-12-11'), '2026-27');
  assert.equal(UO.schuljahrVon('2027-07-31'), '2026-27');
  assert.equal(UO.schuljahrVon('2027-08-01'), '2027-28');
  assert.equal(UO.schuljahrVon('2099-09-01'), '2099-00');
});

test('Reihe als Skizze darf ohne Unterthemen bleiben, sonst Fehler', () => {
  const r = klon(fx.reihe); r.unterthemen = []; r.stunden = [];
  assert.ok(fehler(UO.pruefeReihe(r, {})).some((x) => x.pfad === 'unterthemen'));
  r.reife = 'skizze';
  assert.equal(fehler(UO.pruefeReihe(r, {})).length, 0);
});

test('Lauf: gültig, unbekannte Verweise, falscher Status, Zeitraum', () => {
  const ctx = { lerngruppen: new Set(['g1']), reihen: new Set(['r1']) };
  assert.deepEqual(UO.pruefeLauf(fx.lauf, ctx), []);
  const l = klon(fx.lauf); l.reiheId = 'x'; l.status = 'fertig'; l.ende = '2026-01-01';
  const f = fehler(UO.pruefeLauf(l, ctx));
  assert.ok(f.some((x) => x.pfad === 'reiheId'));
  assert.ok(f.some((x) => x.pfad === 'status'));
  assert.ok(f.some((x) => x.pfad === 'ende'));
});

test('unsicher darf Text oder Objekt mit text sein', () => {
  const r = klon(fx.reihe); r.unsicher = ['a', { text: 'b', grund: 'c', stand: '2026-12-11' }];
  assert.equal(fehler(UO.pruefeReihe(r, {})).length, 0);
  r.unsicher.push({ grund: 'ohne text' });
  assert.ok(fehler(UO.pruefeReihe(r, {})).some((x) => x.pfad === 'unsicher[2]'));
  assert.equal(UO.unsicherText({ text: 'T', grund: 'G', stand: 'S' }), 'T: G (Stand S)');
  assert.equal(UO.unsicherText('nur Text'), 'nur Text');
});

test('Skizze darf die Stundenliste weglassen, volle Reihe nicht', () => {
  const r = klon(fx.reihe); delete r.stunden; r.unterthemen = []; r.reife = 'skizze';
  assert.equal(fehler(UO.pruefeReihe(r, {})).length, 0);
  r.reife = 'rahmen'; assert.ok(fehler(UO.pruefeReihe(r, {})).some((x) => x.pfad === 'stunden'));
});

test('Wochenraster: Doppelstunde ohne Stundennummer, Turnus braucht Anker', () => {
  const g = klon(fx.lerngruppe);
  g.wochenraster = [{ wochentag: 'Mi', minuten: 80 }, { wochentag: 'Do', minuten: 80 }, { wochentag: 'Mo', minuten: 80, turnus: 'A' }];
  const l = UO.pruefeLerngruppe(g, {});
  assert.ok(l.some((x) => x.level === 'fehler' && x.pfad === 'turnusAnker'));
  assert.equal(l.filter((x) => x.level === 'warnung').length, 3);
  g.turnusAnker = '2026-08-17';
  assert.equal(fehler(UO.pruefeLerngruppe(g, {})).length, 0);
  g.wochenraster[0].turnus = 'C';
  assert.ok(fehler(UO.pruefeLerngruppe(g, {})).some((x) => x.pfad.endsWith('.turnus')));
});

test('Termin: Klausur mit Dauer ist gültig, ohne Dauer Warnung, falscher Typ Fehler', () => {
  const ctx = { lerngruppen: new Set(['g1']) };
  const k = { schemaVersion: 2, lerngruppeId: 'g1', typ: 'klausur', datum: '2027-01-11', titel: 'Klausur 2', dauerMinuten: 135 };
  assert.deepEqual(UO.pruefeTermin(k, ctx), []);
  const o = klon(k); delete o.dauerMinuten;
  assert.ok(UO.pruefeTermin(o, ctx).some((x) => x.level === 'warnung' && x.pfad === 'dauerMinuten'));
  const f = klon(k); f.typ = 'pruefung'; f.lerngruppeId = 'x'; f.datum = '11.01.2027';
  assert.equal(fehler(UO.pruefeTermin(f, ctx)).length, 3);
});

const lgRaster = () => ({ schemaVersion: 2, name: 'x', jahrgang: 11, schuljahr: '2026-27', turnusAnker: '2026-11-02',
  wochenraster: [{ wochentag: 'Mi', minuten: 80 }, { wochentag: 'Do', minuten: 80 }, { wochentag: 'Mo', minuten: 80, turnus: 'A' }] });

test('Blöcke: Mittwoch, Donnerstag jede Woche, Montag nur in A-Wochen (kalendergenau)', () => {
  const b = UO.bloecke(lgRaster(), '2026-12-14', '2026-12-31').map((x) => x.datum);
  assert.deepEqual(b, ['2026-12-14', '2026-12-16', '2026-12-17', '2026-12-23', '2026-12-24', '2026-12-28', '2026-12-30', '2026-12-31']);
  // B-Woche hat keinen Montag
  assert.ok(!b.includes('2026-12-21'));
  const k = UO.bloecke(lgRaster(), '2027-01-11', '2027-01-11'); assert.equal(k.length, 1);       // Klausurmontag liegt in einer A-Woche
  assert.equal(UO.bloecke(lgRaster(), '2026-11-02', '2026-11-02').length, 1);
  assert.equal(UO.bloecke(lgRaster(), '2026-11-09', '2026-11-09').length, 0);                    // B-Woche
});

test('Blöcke: Turnus ohne Anker liefert keine Montage, ohne Raster nichts', () => {
  const g = lgRaster(); delete g.turnusAnker;
  assert.ok(!UO.bloecke(g, '2026-12-14', '2026-12-14').length);
  assert.deepEqual(UO.bloecke({}, '2026-12-14', '2026-12-18'), []);
});

test('Bewerten: Ferien und Feiertag fallen aus, Fragen bleiben offen, Entscheidung wirkt', () => {
  const ereignisse = [
    { uid: 'f', von: '2026-12-23', bis: '2027-01-03', titel: 'Weihnachtsferien', art: 'ferien' },
    { uid: 'o', von: '2026-12-16', bis: '2026-12-16', titel: 'Friedenslicht', art: 'sonstiges' },
    { uid: 'j', von: '2026-12-17', bis: '2026-12-17', titel: 'Klasse 8 Fahrt', art: 'sonstiges', jahrgaenge: [8] },
  ];
  const feiertage = new Map([['2026-12-14', 'Testfeiertag']]);
  const bl = UO.bloecke(lgRaster(), '2026-12-14', '2026-12-24');
  const tage = UO.bewerte(bl, { ereignisse, feiertage, jahrgang: 11, entscheidungen: {} });
  const st = Object.fromEntries(tage.map((t) => [t.datum, t.status]));
  assert.deepEqual(st, { '2026-12-14': 'ausfall', '2026-12-16': 'offen', '2026-12-17': 'normal', '2026-12-23': 'ausfall', '2026-12-24': 'ausfall' });
  assert.deepEqual(UO.zaehle(tage), { nominal: 5, ausfall: 3, verkuerzt: 0, offen: 1, normal: 1 });
  const be = UO.betroffeneEreignisse(tage, {});
  assert.deepEqual(be.map((x) => x.e.uid), ['o']);                                               // Ferien und fremder Jahrgang tauchen nicht auf
  const t2 = UO.bewerte(bl, { ereignisse, feiertage, jahrgang: 11, entscheidungen: { o: { wirkung: 'verkuerzt', minuten: 45 } } });
  assert.equal(t2.find((t) => t.datum === '2026-12-16').status, 'verkuerzt');
  assert.equal(t2.find((t) => t.datum === '2026-12-16').minuten, 45);
  const t3 = UO.bewerte(bl, { ereignisse, feiertage, jahrgang: 11, entscheidungen: { o: { wirkung: 'keine' } } });
  assert.equal(t3.find((t) => t.datum === '2026-12-16').status, 'normal');
  const t4 = UO.bewerte(bl, { ereignisse, feiertage, jahrgang: 11, entscheidungen: { o: { wirkung: 'ausfall' } } });
  assert.equal(t4.find((t) => t.datum === '2026-12-16').status, 'ausfall');
});

test('Entscheidungen: Prüfung', () => {
  const d = { schemaVersion: 2, schuljahr: '2026-27', entscheidungen: { a: { wirkung: 'ausfall' }, b: { wirkung: 'verkuerzt' }, c: { wirkung: 'x' } } };
  const f = fehler(UO.pruefeEntscheidungen(d, { uids: new Set(['a', 'b', 'c']) }));
  assert.ok(f.some((x) => x.pfad === 'entscheidungen.b.minuten'));
  assert.ok(f.some((x) => x.pfad === 'entscheidungen.c.wirkung'));
  assert.ok(UO.pruefeEntscheidungen({ ...d, entscheidungen: { z: { wirkung: 'keine' } } }, { uids: new Set(['a']) }).some((x) => x.level === 'warnung'));
});

// Nur mit lokalen Echtdaten (Ordner .daten, nicht im Repo): Zahlen des Fachprojekts nachrechnen.
import { existsSync } from 'node:fs';
const echt = new URL('../.daten/kalender-2026-27.json', import.meta.url);
test('Echtdaten 2026-27: 75 Blöcke, 15 Ausfall, 60 verbleibend, 22 offene Tage', { skip: !existsSync(echt) }, () => {
  const kal = JSON.parse(readFileSync(echt));
  const feiertage = new Map();
  for (const j of [2026, 2027]) JSON.parse(readFileSync(new URL('../.daten/feiertage-' + j + '.json', import.meta.url))).tage.forEach((t) => feiertage.set(t.datum, t.name));
  const tage = UO.bewerte(UO.bloecke(lgRaster(), '2026-12-14', '2027-07-09'), { ereignisse: kal.ereignisse, feiertage, jahrgang: 11, entscheidungen: {} });
  const z = UO.zaehle(tage);
  assert.equal(z.nominal, 75); assert.equal(z.ausfall, 15); assert.equal(z.offen, 22); assert.equal(z.normal, 38);
});

test('Reihe: doppelte Unterthema-ID, fehlende Pflichtfelder', () => {
  const r = klon(fx.reihe); r.unterthemen[1].id = 'u1'; delete r.ziele;
  const f = fehler(UO.pruefeReihe(r, {}));
  assert.ok(f.some((x) => x.text.includes('doppelt')));
  assert.ok(f.some((x) => x.pfad === 'ziele'));
});

test('Reihe: gelistete Stunde ohne Dokument ist Warnung, Dokument ohne Listeneintrag auch', () => {
  const l = UO.pruefeReihe(fx.reihe, { stundenIds: new Set(['s01', 's02', 's03', 'sXX']) });
  assert.equal(fehler(l).length, 0);
  assert.ok(l.some((x) => x.level === 'warnung' && x.text.includes('"s04"')));
  assert.ok(l.some((x) => x.level === 'warnung' && x.text.includes('"sXX"')));
});

test('Stunde: unbekannte unterthemaId ist Fehler', () => {
  const s = klon(fx.stunden.s01); s.unterthemaId = 'u9';
  assert.ok(fehler(UO.pruefeStunde(s, { reihe: fx.reihe })).some((x) => x.pfad === 'unterthemaId'));
});

test('Stunde: doppelte Auftrags-ID über Phasen hinweg ist Fehler', () => {
  const s = klon(fx.stunden.s01); s.phasen[1].auftraege[0].id = 'a1';
  assert.ok(fehler(UO.pruefeStunde(s, { reihe: fx.reihe })).some((x) => x.text.includes('"a1"')));
});

test('Stunde: Minutensumme weicht ab ist Warnung', () => {
  const s = klon(fx.stunden.s01); s.phasen[0].minuten = 10;
  const l = UO.pruefeStunde(s, { reihe: fx.reihe });
  assert.equal(fehler(l).length, 0);
  assert.ok(l.some((x) => x.pfad === 'minuten'));
});

test('Stunde ohne Phasen ist nur Warnung (Rahmen)', () => {
  const s = klon(fx.stunden.s01); s.phasen = [];
  assert.equal(fehler(UO.pruefeStunde(s, { reihe: fx.reihe })).length, 0);
});

test('Fach im Dokument weicht vom Pfad ab: Warnung', () => {
  const r = klon(fx.reihe); r.fach = 'englisch';
  assert.ok(UO.pruefeReihe(r, { fach: 'religion' }).some((x) => x.pfad === 'fach' && x.level === 'warnung'));
});

test('Falsche schemaVersion', () => {
  const r = klon(fx.reihe); r.schemaVersion = 1;
  assert.ok(fehler(UO.pruefeReihe(r, {})).some((x) => x.pfad === 'schemaVersion'));
});

test('Lernweg ordnet Stunden zu, Unterthema ohne Stunde bleibt leer', () => {
  const w = UO.lernweg(fx.reihe, fx.stunden);
  assert.deepEqual(w.unterthemen.map((u) => u.stunden.length), [2, 1, 0, 1]);
  assert.deepEqual(w.unterthemen.map((u) => u.auftraege), [5, 1, 0, 2]);
  assert.equal(w.lose.length, 0);
});

test('Lernweg meldet fehlende und unzuordenbare Stunden als lose', () => {
  const st = klon(fx.stunden); delete st.s02; st.s03.unterthemaId = 'u9';
  const w = UO.lernweg(fx.reihe, st);
  assert.deepEqual(w.lose.map((x) => x.id), ['s02', 's03']);
});

test('Roter Faden: Füllstand und Zustände', () => {
  const w = UO.lernweg(fx.reihe, fx.stunden);
  const a = UO.faden(w, 0);
  assert.equal(a.aktuell, 0); assert.equal(a.fuellstand, 0);
  const b = UO.faden(w, 1); // s02 steht an, s01 (3 von 5 Aufträgen) ist erledigt
  assert.equal(b.aktuell, 0); assert.equal(b.fuellstand, 3 / 5);
  const c = UO.faden(w, 2); // s03 in u2
  assert.equal(c.aktuell, 1); assert.equal(c.fuellstand, 0);
  assert.deepEqual(c.punkte.map((p) => p.zustand), ['erledigt', 'aktuell', 'kommend', 'kommend']);
  const d = UO.faden(w, 3); // u3 hat keine Stunde, s04 liegt in u4
  assert.equal(d.aktuell, 3);
  assert.deepEqual(d.punkte.map((p) => p.zustand), ['erledigt', 'erledigt', 'erledigt', 'aktuell']);
});

test('Roter Faden: Position außerhalb wird begrenzt, leere Reihe gibt null', () => {
  const w = UO.lernweg(fx.reihe, fx.stunden);
  assert.equal(UO.faden(w, 99).position, 3);
  assert.equal(UO.faden(UO.lernweg(fx.reihe, {}), 0), null);
});

test('Kalender: gültig und Fehlerfälle', () => {
  const k = { schemaVersion: 2, schuljahr: '2026-27', quelle: 'x', abgerufen: '2026-12-11', ereignisse: [
    { uid: 'a', von: '2026-10-12', bis: '2026-10-25', titel: 'Oktoberferien', art: 'ferien' }] };
  assert.deepEqual(UO.pruefeKalender(k, {}), []);
  const k2 = klon(k); k2.ereignisse.push({ uid: 'a', von: '2026-10-30', bis: '2026-10-01', titel: 'x', art: 'unbekannt' });
  const f = fehler(UO.pruefeKalender(k2, {}));
  assert.ok(f.some((x) => x.text.includes('doppelt')));
  assert.ok(f.some((x) => x.text.includes('liegt vor')));
  assert.ok(f.some((x) => x.pfad.endsWith('.art')));
});

test('Datumsformate laut Handoff', () => {
  assert.equal(UO.datumDe('2026-12-11'), '11.12.2026');
  assert.equal(UO.datumEn('2026-12-11'), 'December 11th, 2026');
  assert.equal(UO.datumEn('2026-12-01'), 'December 1st, 2026');
  assert.equal(UO.datumEn('2026-12-02'), 'December 2nd, 2026');
  assert.equal(UO.datumEn('2026-12-03'), 'December 3rd, 2026');
  assert.equal(UO.datumEn('2026-12-12'), 'December 12th, 2026');
  assert.equal(UO.datumEn('2026-12-22'), 'December 22nd, 2026');
});

// ---- Dashboard ----
test('Dashboard: Woche, Kalenderwoche, Ortsdatum', () => {
  assert.deepEqual(UO.wocheVon('2026-12-11'), ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11']);
  assert.deepEqual(UO.wocheVon('2026-12-12')[0], '2026-12-14', 'Samstag zeigt die nächste Woche');
  assert.deepEqual(UO.wocheVon('2026-12-13')[0], '2026-12-14', 'Sonntag zeigt die nächste Woche');
  assert.equal(UO.kw('2026-12-11'), 50);
  assert.equal(UO.kw('2027-01-01'), 53);
  assert.equal(UO.kw('2027-01-04'), 1);
  assert.equal(UO.heuteIso(new Date(2026, 11, 11, 23, 59)), '2026-12-11');
  assert.equal(UO.plusTage('2026-12-31', 1), '2027-01-01');
});

test('Dashboard: Blöcke je Tag zusammenfassen, nächster Unterrichtstag überspringt Ausfall', () => {
  const lg = { jahrgang: 11, wochenraster: [{ wochentag: 'Fr', stunde: 1 }, { wochentag: 'Fr', stunde: 2 }] };
  const ev = [{ uid: 'f', art: 'ferien', von: '2026-12-23', bis: '2027-01-03', titel: 'Weihnachtsferien' },
    { uid: 'm', art: 'sonstiges', von: '2026-12-18', bis: '2026-12-18', titel: 'Schulweihnachtsmarkt' }];
  const g = UO.tagGruppen(UO.bewerte(UO.bloecke(lg, '2026-12-11', '2027-01-08'), { ereignisse: ev, jahrgang: 11 }));
  assert.deepEqual(g.map((x) => x.datum), ['2026-12-11', '2026-12-18', '2026-12-25', '2027-01-01', '2027-01-08']);
  assert.deepEqual(g[0].stunden, [1, 2]);
  assert.equal(g[0].status, 'normal');
  assert.equal(g[1].status, 'offen'); assert.equal(g[1].offen.length, 1, 'Ereignis nur einmal, obwohl zwei Blöcke');
  assert.equal(g[2].status, 'ausfall');
  assert.equal(UO.naechsterTag(g, '2026-12-11').datum, '2026-12-11', 'heute zählt');
  assert.equal(UO.naechsterTag(g, '2026-12-19').datum, '2027-01-08', 'Ferien übersprungen');
  assert.equal(UO.stundenText([1, 2]), '1./2. Stunde');
  assert.equal(UO.stundenText([3]), '3. Stunde');
  assert.equal(UO.stundenText([1, 4]), '1., 4. Stunde');
});

test('Dashboard: Stand im Lauf mit Rotem Faden', () => {
  const st = UO.standImLauf(fx.lauf, fx.reihe, fx.stunden);
  assert.equal(st.nr, 2); assert.equal(st.gesamt, 4); assert.equal(st.stunde.id, 's02');
  assert.equal(st.faden.aktuell, 0);
  assert.equal(st.faden.fuellstand, 3 / 5);
  const ohne = UO.standImLauf({ ...fx.lauf, position: undefined }, fx.reihe, fx.stunden);
  assert.equal(ohne.nr, null); assert.equal(ohne.gesamt, 4);
  assert.equal(UO.standImLauf(null, fx.reihe, fx.stunden), null);
});

test('Dashboard: Fristen ab heute, nächster Ferienbeginn, Resttage', () => {
  const t = [{ fach: 'en', id: 'k2', d: { typ: 'klausur', titel: 'Klausur 2', datum: '2027-01-11', lerngruppeId: 'g1' } },
    { fach: 'en', id: 'k1', d: { typ: 'klausur', titel: 'Klausur 1', datum: '2026-11-02', lerngruppeId: 'g1' } }];
  const ev = [{ art: 'ferien', von: '2026-10-12', bis: '2026-10-24', titel: 'Herbstferien' },
    { art: 'ferien', von: '2027-02-08', bis: '2027-02-19', titel: 'Winterferien' },
    { art: 'ferien', von: '2026-12-23', bis: '2027-01-03', titel: 'Weihnachtsferien' }];
  const f = UO.fristen(t, ev, '2026-12-11');
  assert.deepEqual(f.map((x) => [x.titel, x.tage]), [['Weihnachtsferien', 12], ['Klausur 2', 31]]);
  assert.equal(f[1].fach, 'en');
});

test('Dashboard: Stunden laut Plan auf Unterrichtstage verteilen', () => {
  const st = UO.standImLauf(fx.lauf, fx.reihe, fx.stunden); // Position s02 (Index 1)
  const tage = ['2026-12-03', '2026-12-09', '2026-12-10', '2026-12-16', '2026-12-17'].map((datum) => ({ datum }));
  const z = UO.zuordnen(tage, '2026-12-10', st);
  assert.deepEqual(z.map((t) => t.stunde && t.stunde.id), [null, 's01', 's02', 's03', 's04']);
  assert.deepEqual(z.map((t) => t.nr), [null, 1, 2, 3, 4]);
  const spaeter = UO.zuordnen(tage, '2026-12-11', st);
  assert.equal(spaeter[3].stunde.id, 's02', 'erster Tag ab heute bekommt die Position');
  assert.ok(UO.zuordnen(tage, '2026-12-10', { pos: -1, liste: [] }).every((t) => t.stunde === null));
});

test('Dashboard: Kursname in der Oberstufe ohne Fach und Klasse', () => {
  assert.equal(UO.kursName({ name: 'Leistungskurs Englisch 11', jahrgang: 11 }), 'Leistungskurs 11');
  assert.equal(UO.kursName({ name: 'Grundkurs Klasse 11', jahrgang: 11 }), 'Grundkurs 11');
  assert.equal(UO.kursName({ name: 'GK Reli', jahrgang: 12 }), 'Grundkurs 12');
  assert.equal(UO.kursName({ name: 'Klasse 7', jahrgang: 7 }), 'Klasse 7');
  assert.equal(UO.kursName({ name: 'Profil 11', jahrgang: 11 }), 'Profil 11');
});

test('Logbuch: gültige Einträge, Fehler bei fehlender Stunde und falschem Datum', () => {
  const ok = { schemaVersion: 2, datum: '2026-12-10', stundeId: 's02' };
  assert.deepEqual(UO.pruefeLogbuch(ok, { datum: '2026-12-10', stundenIds: new Set(['s01', 's02']) }), []);
  assert.deepEqual(UO.pruefeLogbuch({ schemaVersion: 2, datum: '2026-12-10', ausgefallen: true, notiz: 'Klausur' }, { datum: '2026-12-10' }), []);
  assert.ok(fehler(UO.pruefeLogbuch({ schemaVersion: 2, datum: '2026-12-10' }, {})).some((x) => x.pfad === 'stundeId'));
  assert.ok(fehler(UO.pruefeLogbuch({ schemaVersion: 2, datum: '2026-12-11', stundeId: 's01' }, { datum: '2026-12-10' })).some((x) => x.pfad === 'datum'));
  assert.ok(fehler(UO.pruefeLogbuch({ schemaVersion: 2, datum: '2026-12-10', ausgefallen: true, stundeId: 's01' }, {})).some((x) => x.pfad === 'stundeId'));
  assert.ok(UO.pruefeLogbuch(ok, { stundenIds: new Set(['s01']) }).some((x) => x.level === 'warnung' && x.pfad === 'stundeId'));
});

test('Logbuch hat Vorrang vor dem Plan, auch ohne Plan-Position', () => {
  const st = UO.standImLauf(fx.lauf, fx.reihe, fx.stunden);
  const tage = ['2026-12-03', '2026-12-09', '2026-12-10', '2026-12-16'].map((datum) => ({ datum }));
  const lb = { '2026-12-09': { ausgefallen: true }, '2026-12-03': { stundeId: 's04', notiz: 'vorgezogen' } };
  const z = UO.zuordnen(tage, '2026-12-10', st, lb);
  assert.deepEqual(z.map((t) => t.stunde && t.stunde.id), ['s04', null, 's02', 's03'], 'Plan für die übrigen Tage bleibt');
  assert.deepEqual(z.map((t) => t.log), ['gelaufen', 'ausgefallen', null, null]);
  assert.equal(z[0].nr, 4); assert.equal(z[0].notiz, 'vorgezogen');
  const ohne = UO.zuordnen(tage, '2026-12-10', null, lb, st.liste);
  assert.deepEqual(ohne.map((t) => t.stunde && t.stunde.id), ['s04', null, null, null]);
  const fremd = UO.zuordnen([{ datum: '2026-12-03' }], '2026-12-10', st, { '2026-12-03': { stundeId: 'gibts-nicht' } });
  assert.equal(fremd[0].log, 'unbekannt'); assert.equal(fremd[0].stunde, null); assert.equal(fremd[0].logStundeId, 'gibts-nicht');
});

test('Katalog: Reife aus dem Dokument oder abgeleitet, Ausarbeitung gezählt', () => {
  assert.equal(UO.reifeVon({ reife: 'voll' }), 'voll');
  assert.equal(UO.reifeVon({ unterthemen: [{ id: 'u1' }] }), 'rahmen');
  assert.equal(UO.reifeVon({ unterthemen: [] }), 'skizze');
  assert.equal(UO.reifeVon({ reife: 'komisch', unterthemen: [] }), 'skizze');
  const a = UO.ausgearbeitet({ stunden: ['s01', 's02', 's03'] }, { s01: { phasen: [{}] }, s02: { phasen: [] } });
  assert.deepEqual(a, { gelistet: 3, fertig: 1 });
});

test('Katalog: Filter nach Fach und Jahrgang, Jahrgangsliste sortiert', () => {
  const l = [{ fach: 'en', jahrgang: 11 }, { fach: 're', jahrgang: 7 }, { fach: 're', jahrgang: '11' }, { fach: 're', jahrgang: 10 }];
  assert.equal(UO.katalogFilter(l, {}).length, 4);
  assert.equal(UO.katalogFilter(l, { fach: 're' }).length, 3);
  assert.equal(UO.katalogFilter(l, { jahrgang: '11' }).length, 2, 'Zahl und Text gelten gleich');
  assert.equal(UO.katalogFilter(l, { fach: 'en', jahrgang: '7' }).length, 0);
  assert.deepEqual(UO.jahrgaenge(l), ['7', '10', '11']);
});

test('Katalog: neue Reihe bekommt gültige ID und besteht die Prüfung', () => {
  assert.equal(UO.reiheId('Wirklichkeit und Wahrheit', new Set()), 'wirklichkeit-und-wahrheit');
  assert.equal(UO.reiheId('Größe & Maß: Übung!', new Set()), 'groesse-mass-uebung');
  assert.equal(UO.reiheId('Islam', new Set(['islam', 'islam-2'])), 'islam-3');
  assert.equal(UO.reiheId('???', new Set()), 'reihe');
  const r = UO.neueReihe('  The Kite Runner ', '11', '2026-12-11');
  assert.equal(r.titel, 'The Kite Runner'); assert.equal(r.jahrgang, 11); assert.equal(r.reife, 'skizze');
  assert.deepEqual(fehler(UO.pruefeReihe(r, { fach: 'en' })), []);
  assert.equal(UO.neueReihe('X', 'Q1', '2026-12-11').jahrgang, 'Q1');
});

test('Logbuch: ein ausgefallener Tag verbraucht keine Plan-Stunde', () => {
  const stand = { pos: 2, liste: [{ id: 's01' }, { id: 's02' }, { id: 's03' }, { id: 's04' }] };
  const tage = ['2026-12-04', '2026-12-11', '2026-12-18', '2026-12-25'].map((datum) => ({ datum }));
  const lb = { '2026-12-04': { ausgefallen: true }, '2026-12-11': { ausgefallen: true } };
  const z = UO.zuordnen(tage, '2026-12-11', stand, lb);
  assert.deepEqual(z.map((t) => t.stunde && t.stunde.id), [null, null, 's03', 's04'], 'nächster freier Tag bekommt die Position');
  // frühere freie Tage zählen rückwärts ab dem Anker, geloggte Tage dazwischen werden übersprungen
  const t2 = ['2026-12-02', '2026-12-04', '2026-12-09', '2026-12-11'].map((datum) => ({ datum }));
  const z2 = UO.zuordnen(t2, '2026-12-11', stand, { '2026-12-04': { ausgefallen: true } });
  assert.deepEqual(z2.map((t) => t.stunde && t.stunde.id), ['s01', null, 's02', 's03']);
});

test('Phasenart, Sozialformen und Material für die Stundenkarten', () => {
  const ph = [
    { id: 'p1', titel: 'Warm-up', phasentyp: 'einstieg', sozialform: 'Plenum', minuten: 10, material: ['Bild'] },
    { id: 'p2', titel: 'Work', phasentyp: 'erarbeitung', sozialform: 'Partnerarbeit', minuten: 25, material: ['Bild', 'Text S. 14'] },
    { id: 'p3', titel: 'Wrap-up', sozialform: 'Plenum', minuten: 10 },
  ];
  assert.equal(UO.phasenTyp(ph[0]), 'Einstieg');
  assert.equal(UO.phasenTyp(ph[2]), '', 'ohne phasentyp rät die App nicht');
  assert.deepEqual(UO.sozialSumme(ph), [{ sozialform: 'Plenum', minuten: 20 }, { sozialform: 'Partnerarbeit', minuten: 25 }]);
  assert.deepEqual(UO.materialListe(ph), ['Bild', 'Text S. 14']);
});

test('Stunde: unbekannter phasentyp ist eine Warnung, kein Fehler', () => {
  const s = klon(Object.values(fx.stunden)[0]);
  s.phasen[0].phasentyp = 'einstieg';
  assert.deepEqual(UO.pruefeStunde(s, { reihe: fx.reihe }), []);
  s.phasen[0].phasentyp = 'blabla';
  const m = UO.pruefeStunde(s, { reihe: fx.reihe });
  assert.ok(m.some((x) => x.level === 'warnung' && /phasentyp/.test(x.pfad)));
  assert.deepEqual(fehler(m), []);
});

// ---- Editor (Paket 6) ----
test('verschiebe: nach vorn, nach hinten, Grenzen', () => {
  assert.deepEqual(UO.verschiebe(['a', 'b', 'c', 'd'], 3, 0), ['d', 'a', 'b', 'c']);
  assert.deepEqual(UO.verschiebe(['a', 'b', 'c', 'd'], 0, 2), ['b', 'c', 'a', 'd']);
  assert.deepEqual(UO.verschiebe(['a', 'b'], 0, 99), ['b', 'a']);
  assert.deepEqual(UO.verschiebe(['a', 'b'], 5, 0), ['a', 'b']);
});
test('neueId: nimmt die nächste freie Nummer nach der größten', () => {
  assert.equal(UO.neueId('p', new Set(['p1', 'p3', 'x9'])), 'p4');
  assert.equal(UO.neueId('a', new Set()), 'a1');
  const s = { phasen: [{ id: 'p1', auftraege: [{ id: 'a1' }] }, { id: 'p2', auftraege: [{ id: 'a1' }, { id: 'a2' }] }] };
  assert.equal(UO.neuePhase(s).id, 'p3'); assert.equal(UO.neuerAuftrag(s).id, 'a3');
});
test('verschiebeAuftrag: zwischen Phasen, ohne die Vorlage zu ändern', () => {
  const s = { phasen: [{ id: 'p1', auftraege: [{ id: 'a1' }] }, { id: 'p2', auftraege: [{ id: 'a2' }, { id: 'a3' }] }] };
  const n = UO.verschiebeAuftrag(s, 'p2', 1, 'p1', 0);
  assert.deepEqual(n.phasen.map((p) => p.auftraege.map((a) => a.id)), [['a3', 'a1'], ['a2']]);
  assert.deepEqual(s.phasen[1].auftraege.length, 2, 'Vorlage unverändert');
  const m = UO.verschiebeAuftrag(s, 'p2', 0, 'p2', 1);
  assert.deepEqual(m.phasen[1].auftraege.map((a) => a.id), ['a3', 'a2']);
});
test('ordneStunden: Listen je Unterthema, nicht zuordenbare bleiben hinten', () => {
  const r = { stunden: ['s1', 's2', 'x', 's3'] };
  assert.deepEqual(UO.ordneStunden(r, [{ ids: ['s2', 's1'] }, { ids: ['s3'] }]), ['s2', 's1', 's3', 'x']);
});
test('fassung und fassungsId', () => {
  const d = new Date('2026-12-12T10:15:30.123Z');
  assert.equal(UO.fassungsId(d), '2026-12-12T10-15-30-123Z');
  const alt = { titel: 'A' }; const f = UO.fassung(alt, 'Editor der App', d);
  assert.deepEqual(f, { schemaVersion: 2, gesichert: '2026-12-12T10:15:30.123Z', grund: 'Editor der App', dokument: { titel: 'A' } });
  alt.titel = 'B'; assert.equal(f.dokument.titel, 'A', 'Kopie, kein Verweis');
});
test('bereinigeStunde: Zahlen, Leerzeichen, leere Felder, unbekannte Felder bleiben', () => {
  const s = { titel: ' T ', minuten: '45', x: 1, phasen: [{ id: 'p1', titel: 'E', minuten: '10', phasentyp: '', sozialform: '', gedanken: '  ', material: ['a', ' ', ' b '], auftraege: [{ id: 'a1', text: ' t ', ebene: '2', symbole: ['edit'] }] }] };
  const b = UO.bereinigeStunde(s);
  assert.equal(b.titel, 'T'); assert.equal(b.minuten, 45); assert.equal(b.x, 1);
  const p = b.phasen[0];
  assert.equal(p.minuten, 10); assert.ok(!('phasentyp' in p)); assert.ok(!('sozialform' in p)); assert.ok(!('gedanken' in p));
  assert.deepEqual(p.material, ['a', 'b']); assert.equal(p.auftraege[0].text, 't'); assert.equal(p.auftraege[0].ebene, 2); assert.deepEqual(p.auftraege[0].symbole, ['edit']);
});
test('gleich: Reihenfolge der Schlüssel egal, Listen nicht', () => {
  assert.ok(UO.gleich({ a: 1, b: { c: [1, 2] } }, { b: { c: [1, 2] }, a: 1 }));
  assert.ok(!UO.gleich([1, 2], [2, 1]));
});
test('pfadText macht Meldungspfade lesbar', () => {
  assert.equal(UO.pfadText('phasen[1].auftraege[0].text'), 'Phase 2, Auftrag 1, Text');
  assert.equal(UO.pfadText('tagesziel'), 'Tagesziel');
});
test('neueFehler: vorhandene Fehler sperren nicht, neue schon', () => {
  const reihe = { unterthemen: [{ id: 'u1' }] };
  const alt = { schemaVersion: 2, titel: 'S', unterthemaId: 'u1', tagesziel: 'Z', minuten: 20, phasen: [
    { id: 'p1', titel: 'A', sozialform: 'Plenum', minuten: 10, auftraege: [{ id: 'a1', text: 'x', ebene: 1, erwartungshorizont: 'e' }] },
    { id: 'p2', titel: 'B', sozialform: 'Plenum', minuten: 10, auftraege: [{ id: 'a1', text: 'y', ebene: 1, erwartungshorizont: 'e' }] }] };
  const ctx = { fach: 'religion', reihe };
  assert.equal(UO.pruefeStunde(alt, ctx).filter((m) => m.level === 'fehler').length, 1, 'doppelte ID wie in den echten Religionsstunden');
  const neu = JSON.parse(JSON.stringify(alt)); neu.phasen[0].titel = 'Neu';
  assert.deepEqual(UO.neueFehler(alt, neu, ctx), []);
  neu.phasen[1].auftraege.push({ id: 'a2', text: '', ebene: 1 });
  assert.deepEqual(UO.neueFehler(alt, neu, ctx).map((m) => m.pfad + ' ' + m.text), ['phasen[1].auftraege[1].text fehlt']);
});

// ---- Leitfragen (Paket 4a) ----
test('utName: Leitfrage vor Titel vor ID', () => {
  assert.equal(UO.utName({ id: 'u1', titel: 'T', leitfrage: 'Wie?' }), 'Wie?');
  assert.equal(UO.utName({ id: 'u1', titel: 'T', leitfrage: '  ' }), 'T');
  assert.equal(UO.utName({ id: 'u1' }), 'u1');
});
test('neuesUnterthema: freie ID im Format der Reihe, Archiv zählt mit', () => {
  const r = { unterthemen: [{ id: 'u01' }, { id: 'u03' }], unterthemenArchiv: [{ id: 'u07' }] };
  assert.equal(UO.neuesUnterthema(r).id, 'u08');
  assert.equal(UO.neuesUnterthema({ unterthemen: [{ id: 'u1' }] }).id, 'u2');
});
test('bereinigeUnterthemen: leere Leitfrage und Titel fallen weg, Kurzname bleibt', () => {
  assert.deepEqual(UO.bereinigeUnterthemen([{ id: 'u1', leitfrage: ' Wie? ', titel: '', kurzname: ' K ', x: 1 }]), [{ id: 'u1', leitfrage: 'Wie?', kurzname: 'K', x: 1 }]);
});
test('pruefeReihe: Leitfrage fehlt ist Warnung, Leitfrage ohne Titel reicht, Archiv', () => {
  const r = klon(fx.reihe);
  assert.deepEqual(UO.pruefeReihe(r, {}), []);
  delete r.unterthemen[0].leitfrage;
  assert.deepEqual(UO.pruefeReihe(r, {}).map((m) => m.level + ' ' + m.pfad), ['warnung unterthemen[0].leitfrage']);
  const r2 = klon(fx.reihe); delete r2.unterthemen[1].titel;
  assert.deepEqual(fehler(UO.pruefeReihe(r2, {})), []);
  delete r2.unterthemen[1].leitfrage;
  assert.deepEqual(fehler(UO.pruefeReihe(r2, {})).map((m) => m.pfad), ['unterthemen[1]']);
  const r3 = klon(fx.reihe); r3.unterthemenArchiv = [{ id: 'u9', titel: 'alt' }, { id: 'u1' }, 'x'];
  assert.deepEqual(fehler(UO.pruefeReihe(r3, {})).map((m) => m.pfad), ['unterthemenArchiv[1]', 'unterthemenArchiv[2]']);
});
test('neueFehler mit pruefeReihe: nur neue Fehler zählen', () => {
  const alt = klon(fx.reihe); const neu = klon(alt);
  neu.unterthemen.push(UO.neuesUnterthema(neu)); neu.unterthemen = UO.bereinigeUnterthemen(neu.unterthemen);
  assert.deepEqual(UO.neueFehler(alt, neu, {}, UO.pruefeReihe).map((m) => UO.pfadText(m.pfad) + ' ' + m.text),
    ['Unterthema 5 braucht eine Leitfrage oder einen Titel', 'Unterthema 5, Kurzname fehlt (steht im Roten Faden)']);
});
test('faden trägt die Leitfrage mit', () => {
  const weg = UO.lernweg(fx.reihe, fx.stunden);
  assert.equal(UO.faden(weg, 0).punkte[0].leitfrage, 'Frage eins?');
});

// ---- Paket 5: Tafelfolie ----
test('pruefeStunde: frage, unterpunkte und stil', () => {
  const s = klon(fx.stunden.s01);
  s.frage = 'Was prüfen wir?'; s.phasen[1].auftraege[0].unterpunkte = ['a', 'b']; s.phasen[1].auftraege[0].stil = 'num';
  assert.deepEqual(UO.pruefeStunde(s, { reihe: fx.reihe }), []);
  s.phasen[1].auftraege[0].stil = 'rom';
  const w = UO.pruefeStunde(s, { reihe: fx.reihe });
  assert.ok(w.some((m) => m.level === 'warnung' && /stil$/.test(m.pfad)));
  s.phasen[1].auftraege[0].unterpunkte = 'a, b'; s.frage = 3;
  const f = fehler(UO.pruefeStunde(s, { reihe: fx.reihe })).map((m) => m.pfad);
  assert.ok(f.includes('frage')); assert.ok(f.some((p) => /unterpunkte$/.test(p)));
});
test('bereinigeStunde: leere Frage und leere Unterpunkte fallen weg', () => {
  const s = klon(fx.stunden.s01);
  s.frage = '  '; s.phasen[0].auftraege[0].unterpunkte = ['', ' x ', '']; s.phasen[0].auftraege[0].stil = '';
  s.phasen[1].auftraege[0].unterpunkte = ['', '  '];
  const n = UO.bereinigeStunde(s);
  assert.equal(n.frage, undefined);
  assert.deepEqual(n.phasen[0].auftraege[0].unterpunkte, ['x']); assert.equal(n.phasen[0].auftraege[0].stil, undefined);
  assert.equal(n.phasen[1].auftraege[0].unterpunkte, undefined);
});
test('tafelDaten: Aufgabenfolie nur mit Schülerdaten, Phase wählbar, Rückfall auf erste Phase mit Aufträgen', () => {
  const s = klon(fx.stunden.s01); s.frage = 'Frage heute?';
  s.phasen[1].auftraege[0].unterpunkte = ['eins', 'zwei']; s.phasen[1].auftraege[0].stil = 'punkt';
  const d = UO.tafelDaten({ stunde: s, sid: 's01', phaseId: 'p2', reihe: fx.reihe, stunden: fx.stunden, sprache: 'de', heute: '2026-12-14' });
  assert.equal(d.frage, 'Frage heute?'); assert.equal(d.thema, s.titel); assert.equal(d.titel, 'Arbeit');
  assert.equal(d.datum, '14.12.2026'); assert.equal(d.sozialform, 'Partnerarbeit'); assert.equal(d.sozialSymbol, 'groups'); assert.equal(d.minuten, 30);
  assert.deepEqual(d.aufgaben.map((a) => a.nr), [1, 2]);
  assert.deepEqual(d.aufgaben[0].unterpunkte, ['eins', 'zwei']); assert.equal(d.aufgaben[0].stil, 'punkt'); assert.equal(d.aufgaben[1].stil, 'abc');
  assert.doesNotMatch(JSON.stringify(d), /EH \d|erwartungshorizont|notizPrivat/);
  assert.equal(d.leitfrage, 'Frage eins?'); assert.equal(d.pillen[0].zustand, 'hier'); assert.equal(d.fortschritt, 0);
  const x = UO.tafelDaten({ stunde: s, sid: 's01', phaseId: 'gibtsnicht', reihe: fx.reihe, stunden: fx.stunden, sprache: 'de' });
  assert.equal(x.phaseId, 'p1');
});
test('tafelDaten: Englisch, Fortschritt der Reihe aus früheren Stunden', () => {
  const ids = fx.reihe.stunden, sid = ids[ids.length - 1];
  const d = UO.tafelDaten({ stunde: fx.stunden[sid], sid, reihe: fx.reihe, stunden: fx.stunden, sprache: 'en', heute: '2026-12-14' });
  assert.equal(d.texte.frage, 'Our question today'); assert.equal(d.datum, 'December 14th, 2026');
  // Ring nach Stunden (Paket 13): Stunden vor der aktuellen / Länge von reihe.stunden.
  assert.equal(d.fortschritt, (ids.length - 1) / ids.length); assert.equal(d.stundeNr, ids.length); assert.equal(d.stundenGesamt, ids.length);
  assert.ok(d.pillen.some((p) => p.zustand === 'vor'));
});

// ---- Baukasten (Paket 4b) ----
const Z = new Date('2026-12-12T10:00:00Z');
test('Varianten: unveränderte Stunde schreibt nichts, geänderte Phase fragt nach', () => {
  const b = klon(fx.stunden.s01), n = klon(b);
  let r = UO.variantenSchritte({ basis: b, neu: n, docs: [], zeit: Z });
  assert.deepEqual(r.schreiben, []); assert.deepEqual(r.fragen, []);
  n.phasen[1].auftraege[0].text = 'Neu';
  n.phasen.reverse();                                                   // Umordnen allein ist keine Änderung
  r = UO.variantenSchritte({ basis: b, neu: n, docs: [], zeit: Z });
  assert.deepEqual(r.fragen, ['p2']); assert.deepEqual(r.schreiben, []);
});
test('Varianten: neue Variante sichert die bisherige als v1 und legt v2 an', () => {
  const b = klon(fx.stunden.s01), n = klon(b);
  n.phasen[1].auftraege[0].text = 'Neu';
  const r = UO.variantenSchritte({ basis: b, neu: n, docs: [], wahl: { p2: 'neu' }, zeit: Z });
  assert.deepEqual(r.schreiben.map((x) => x.id), ['p2-v1', 'p2-v2']);
  assert.equal(r.schreiben[0].doc.phase.auftraege[0].text, 'Auftrag 2');
  assert.equal(r.schreiben[1].doc.phase.auftraege[0].text, 'Neu');
  assert.equal(r.schreiben[1].doc.erstellt, Z.toISOString());
  assert.equal(r.stunde.phasen[1].variante, 'v2'); assert.equal(r.stunde.phasen[0].variante, undefined);
  r.schreiben.forEach((x) => assert.deepEqual(fehler(UO.pruefeVariante(x.doc, { id: x.id })), []));
  assert.deepEqual(fehler(UO.pruefeStunde(r.stunde, { reihe: fx.reihe })), []);
  // Nächste Änderung: v2 hat ein Dokument, es entsteht nur v3
  const n2 = klon(r.stunde); n2.phasen[1].minuten = 25;
  const r2 = UO.variantenSchritte({ basis: r.stunde, neu: n2, docs: r.schreiben.map((x) => x.doc), wahl: { p2: 'neu' }, zeit: Z });
  assert.deepEqual(r2.schreiben.map((x) => x.id), ['p2-v3']);
});
test('Varianten: korrigieren überschreibt nur ein vorhandenes Variantendokument', () => {
  const b = klon(fx.stunden.s01), n = klon(b);
  n.phasen[0].titel = 'Einstieg korrigiert';
  let r = UO.variantenSchritte({ basis: b, neu: n, docs: [], wahl: { p1: 'korrigieren' }, zeit: Z });
  assert.deepEqual(r.schreiben, []); assert.equal(r.stunde.phasen[0].variante, undefined);
  const v1 = UO.variantenDoc(b.phasen[0], 'v1', { zeit: new Date('2026-12-01T00:00:00Z') });
  r = UO.variantenSchritte({ basis: b, neu: n, docs: [v1], wahl: { p1: 'korrigieren' }, zeit: Z });
  assert.deepEqual(r.schreiben.map((x) => x.id), ['p1-v1']);
  assert.equal(r.schreiben[0].doc.phase.titel, 'Einstieg korrigiert'); assert.equal(r.schreiben[0].doc.erstellt, '2026-12-01T00:00:00.000Z');
});
test('Varianten: Wechsel auf vorhandene Variante ohne Rückfrage, bisherige bleibt erhalten', () => {
  const b = klon(fx.stunden.s01);
  const v2 = UO.variantenDoc(Object.assign(klon(b.phasen[1]), { titel: 'Andere Arbeit' }), 'v2', { zeit: Z, name: 'mit Rollenkarten' });
  const n = UO.setzeVariante(b, v2);
  assert.equal(n.phasen[1].titel, 'Andere Arbeit'); assert.equal(n.phasen[1].variante, 'v2'); assert.equal(n.phasen[1].id, 'p2');
  const r = UO.variantenSchritte({ basis: b, neu: n, docs: [v2], zeit: Z });
  assert.deepEqual(r.fragen, []); assert.deepEqual(r.schreiben.map((x) => x.id), ['p2-v1']);
  assert.equal(r.schreiben[0].doc.phase.titel, 'Arbeit');
});
test('Varianten: von außen geänderte Phase wird als eigene Variante gesichert', () => {
  const b = klon(fx.stunden.s01);
  const v1 = UO.variantenDoc(b.phasen[1], 'v1', { zeit: Z });
  b.phasen[1].titel = 'Vom Projekt geändert';
  const liste = UO.variantenListe(b.phasen[1], [v1]);
  assert.equal(liste[0].abweichend, true);
  const n = klon(b); n.phasen[1].minuten = 20;
  const r = UO.variantenSchritte({ basis: b, neu: n, docs: [v1], wahl: { p2: 'neu' }, zeit: Z });
  assert.deepEqual(r.schreiben.map((x) => [x.id, x.doc.quelle]), [['p2-v2', 'von außen geändert'], ['p2-v3', 'Editor der App']]);
});
test('Variantenliste: neueste zuerst, aktive ohne Dokument dabei', () => {
  const p = klon(fx.stunden.s01.phasen[0]);
  assert.deepEqual(UO.variantenListe(p, []).map((x) => [x.variante, x.aktiv, !!x.doc]), [['v1', true, false]]);
  const d = [UO.variantenDoc(p, 'v1', { zeit: Z }), UO.variantenDoc(p, 'v10', { zeit: Z }), UO.variantenDoc(p, 'v2', { zeit: Z })];
  assert.deepEqual(UO.variantenListe(Object.assign(p, { variante: 'v2' }), d).map((x) => x.variante + (x.aktiv ? '*' : '')), ['v10', 'v2*', 'v1']);
});
test('Phasen archivieren: ID bleibt vergeben, Prüfung kennt das Archiv', () => {
  const s = UO.phaseArchivieren(klon(fx.stunden.s01), 'p2');
  assert.deepEqual(s.phasen.map((p) => p.id), ['p1']); assert.deepEqual(s.phasenArchiv.map((p) => p.id), ['p2']);
  assert.equal(UO.neuePhase(s).id, 'p3'); assert.equal(UO.neuerAuftrag(s).id, 'a4');
  assert.equal(UO.neuerAuftrag(s, ['a9']).id, 'a10');
  const k = klon(s); k.phasenArchiv.push(klon(k.phasen[0]));
  assert.ok(fehler(UO.pruefeStunde(k, {})).some((m) => /zugleich aktiv/.test(m.text)));
  const z = UO.phaseZurueck(s, 'p2');
  assert.deepEqual(z.phasen.map((p) => p.id), ['p1', 'p2']); assert.equal(z.phasenArchiv, undefined);
});
test('Logbuch: varianten je Phase, Nutzung mit Vermutung für alte Einträge', () => {
  const s = klon(fx.stunden.s01); s.phasen[1].variante = 'v2';
  assert.deepEqual(UO.variantenDerStunde(s), { p1: 'v1', p2: 'v2' });
  const log = { schemaVersion: 2, datum: '2026-12-10', stundeId: 's01', varianten: { p1: 'v1', p2: 'x' } };
  assert.ok(fehler(UO.pruefeLogbuch(log, {})).some((m) => m.pfad === 'varianten.p2'));
  const docs = [UO.variantenDoc(s.phasen[1], 'v2', { zeit: new Date('2026-12-01T00:00:00Z') })];
  const e = [
    { gruppe: 'GK 11', datum: '2026-11-20', stundeId: 's01' },
    { gruppe: 'GK 11', datum: '2026-12-05', stundeId: 's01' },              // nach v2, ohne Angabe: unbekannt
    { gruppe: 'LK 11', datum: '2026-12-10', stundeId: 's01', varianten: { p1: 'v1', p2: 'v2' } },
    { gruppe: 'LK 11', datum: '2026-12-11', stundeId: 's02', varianten: { p2: 'v2' } },
    { gruppe: 'LK 11', datum: '2026-12-12', ausgefallen: true },
  ];
  const n2 = UO.variantenNutzung(e, 's01', 'p2', docs);
  assert.deepEqual(Object.keys(n2).sort(), ['v1', 'v2']);
  assert.deepEqual(n2.v1, [{ gruppe: 'GK 11', datum: '2026-11-20', vermutlich: true }]);
  assert.equal(UO.nutzungText(n2.v2), 'LK 11 am 10.12.2026');
  assert.equal(UO.nutzungText(n2.v1), 'GK 11 am 20.11.2026 (vermutlich)');
  assert.deepEqual(UO.variantenNutzung(e, 's01', 'p1', docs).v1.map((x) => x.datum), ['2026-12-10', '2026-12-05', '2026-11-20']);
});
test('Auftrag holen: Kopie mit freier ID, einfügen oder ersetzen, Quellen der Reihe', () => {
  const s = klon(fx.stunden.s01), fremd = { id: 'a1', text: 'Fremd', ebene: 1, erwartungshorizont: 'EH' };
  let n = UO.auftragHolen(s, 'p1', fremd, -1);
  assert.deepEqual(n.phasen[0].auftraege.map((a) => a.id + ':' + a.text), ['a1:Auftrag 1', 'a4:Fremd']);
  n = UO.auftragHolen(s, 'p2', fremd, 0, ['a7']);
  assert.deepEqual(n.phasen[1].auftraege.map((a) => a.id + ':' + a.text), ['a8:Fremd', 'a3:Auftrag 3']);
  const v2 = UO.variantenDoc(Object.assign(klon(s.phasen[1]), { auftraege: [{ id: 'a9', text: 'Aus v2', ebene: 1 }] }), 'v2', { zeit: Z });
  const q = UO.auftragQuellen({ sid: 's01', phaseId: 'p2', stunde: s, docs: [v2], reihenfolge: fx.reihe.stunden, stunden: fx.stunden });
  assert.equal(q[0].titel, 'Variante v2'); assert.equal(q[0].auftraege[0].text, 'Aus v2');
  assert.ok(q.slice(1).every((g) => /^Stunde [2-9]/.test(g.titel)));
});

// ---- Paket 7: Unterrichten -----------------------------------------------------
test('Offene Aufträge: aus früheren Tagen, nachgeholt schließt, spätere Tage zählen nicht', () => {
  const e = [
    { datum: '2026-12-02', stundeId: 's01', auftraege: { a1: 'erledigt', a2: 'offen', a3: 'offen' } },
    { datum: '2026-12-09', stundeId: 's02', auftraege: { a1: 'offen' }, nachgeholt: { s01: { a2: 'erledigt', a3: 'offen' } } },
    { datum: '2026-12-10', ausgefallen: true },
    { datum: '2026-12-16', stundeId: 's03', nachgeholt: { s02: { a1: 'ausgelassen' } } },
  ];
  assert.deepEqual(UO.offeneAuftraege(e, '2026-12-10').map((x) => x.stundeId + '/' + x.auftragId + '@' + x.seit), ['s01/a3@2026-12-02', 's02/a1@2026-12-09']);
  assert.deepEqual(UO.offeneAuftraege(e, '2026-12-20').map((x) => x.stundeId + '/' + x.auftragId), ['s01/a3']);
  assert.deepEqual(UO.offeneAuftraege(e, '2026-12-02'), []);
  assert.deepEqual(UO.offeneAuftraege([], '2026-12-02'), []);
});
test('Abschluss: unerreichte Phase hält die Stunde, sonst nächste Stunde, unmarkierte werden offen', () => {
  const st = fx.stunden;
  let v = UO.abschlussVorschlag({ stunde: st.s01, sid: 's01', phaseId: 'p1', status: { a1: 'erledigt' }, liste: fx.reihe.stunden, stunden: st });
  assert.equal(v.weiter, 'gleich'); assert.deepEqual(v.position, { stundeId: 's01', phaseId: 'p2' }); assert.deepEqual(v.offen, []);
  assert.deepEqual(v.naechste, { stundeId: 's02', phaseId: 'p1' });
  v = UO.abschlussVorschlag({ stunde: st.s01, sid: 's01', phaseId: 'p2', status: { a1: 'erledigt', a2: 'erledigt' }, liste: fx.reihe.stunden, stunden: st });
  assert.equal(v.weiter, 'naechste'); assert.deepEqual(v.position, { stundeId: 's02', phaseId: 'p1' });
  assert.deepEqual(v.offenNeu, ['a3']); assert.equal(v.status.a3, 'offen');
  // Auftrag einer späteren Phase markiert: Phase gilt als erreicht
  v = UO.abschlussVorschlag({ stunde: st.s01, sid: 's01', phaseId: 'p1', status: { a3: 'ausgelassen' }, liste: fx.reihe.stunden, stunden: st });
  assert.equal(v.weiter, 'naechste'); assert.deepEqual(v.offenNeu.sort(), ['a1', 'a2']);
  v = UO.abschlussVorschlag({ stunde: st.s04, sid: 's04', phaseId: 'p1', status: {}, liste: fx.reihe.stunden, stunden: st });
  assert.equal(v.weiter, 'ende'); assert.equal(v.position, null);
});
test('Fortschritt im Lauf: Logbuch vor Position, Stunden ohne Angabe nach Position', () => {
  const st = fx.stunden;
  const e = [{ datum: '2026-12-02', stundeId: 's01', auftraege: { a1: 'erledigt', a2: 'ausgelassen', a3: 'offen' } }];
  const f = UO.fertigImLauf({ reihe: fx.reihe, stunden: st, sid: 's02', eintraege: e });
  assert.equal(f('s01', 'a1'), true); assert.equal(f('s01', 'a2'), true); assert.equal(f('s01', 'a3'), false);
  assert.equal(f('s02', 'a1'), false);
  const f2 = UO.fertigImLauf({ reihe: fx.reihe, stunden: st, sid: 's03', eintraege: [] });
  assert.equal(f2('s01', 'a3'), true, 'ohne Logbuch: frühere Stunden gelten als erledigt'); assert.equal(f2('s03', 'a1'), false);
  const lf = UO.fortschrittImLauf(fx.reihe, st, 's02', f);
  assert.equal(lf.fortschritt, 2 / 8); assert.equal(lf.fuell, 2 / 5); assert.equal(lf.aktuell, 0);
  const d = UO.tafelDaten({ stunde: st.s02, sid: 's02', reihe: fx.reihe, stunden: st, sprache: 'de', fertig: f });
  assert.equal(d.fortschritt, fx.reihe.stunden.indexOf('s02') / fx.reihe.stunden.length); assert.equal(d.pillen[0].fuell, 2 / 5);
});
test('Abweichungen gelten nur in der Kopie, eine je Ziel', () => {
  let l = UO.setzeAbweichung([], { typ: 'auftrag', id: 'a2' }, 'Neu');
  l = UO.setzeAbweichung(l, { typ: 'auftrag', id: 'a2' }, 'Neuer');
  l = UO.setzeAbweichung(l, { typ: 'tagesziel', id: 's01' }, 'Anders');
  assert.equal(l.length, 2);
  const s = UO.mitAbweichungen(fx.stunden.s01, l);
  assert.equal(s.phasen[1].auftraege[0].text, 'Neuer'); assert.equal(s.tagesziel, 'Anders');
  assert.notEqual(fx.stunden.s01.phasen[1].auftraege[0].text, 'Neuer');
  assert.equal(UO.setzeAbweichung(l, { typ: 'auftrag', id: 'a2' }, null).length, 1);
});
test('Logbuch mit Abhaken wird geprüft, Lauf-ID, Timer', () => {
  const ok = { schemaVersion: 2, datum: '2026-12-10', stundeId: 's01', auftraege: { a1: 'erledigt' }, nachgeholt: { s00: { a2: 'offen' } }, abweichungen: [{ ziel: { typ: 'auftrag', id: 'a1' }, neu: 'x' }] };
  assert.deepEqual(fehler(UO.pruefeLogbuch(ok, {})), []);
  const schlecht = Object.assign(klon(ok), { auftraege: { a1: 'fertig' }, nachgeholt: { s00: 'x' }, abweichungen: [{ neu: 1 }] });
  assert.deepEqual(fehler(UO.pruefeLogbuch(schlecht, {})).map((m) => m.pfad).sort(), ['abweichungen[0]', 'auftraege.a1', 'nachgeholt.s00']);
  assert.equal(UO.laufId('gk11-2026-27', 'wirklichkeit und wahrheit', []), 'gk11-2026-27-wirklichkeit-und-wahrheit');
  assert.equal(UO.laufId('g1', 'r1', ['g1-r1']), 'g1-r1-2');
  assert.ok(UO.laufId('g'.repeat(40), 'r'.repeat(40), []).length <= 60);
  assert.equal(UO.timerRest({ ende: 10500 }, 1000), 10); assert.equal(UO.timerRest({ rest: 61000 }, 0), 61);
  assert.equal(UO.timerRest({ ende: 0 }, 5000), 0); assert.equal(UO.timerRest(null, 0), null);
  // Paket 48: Stoppuhr vorwärts, laufend und angehalten
  assert.deepEqual(UO.uhrStand({ seit: 1000 }, 62500), { sek: 61, hoch: true, halt: false }); assert.deepEqual(UO.uhrStand({ lief: 0 }, 9e9), { sek: 0, hoch: true, halt: true }); assert.equal(UO.uhrStand({ seit: 5000 }, 0).sek, 0, 'nie unter null');
  assert.deepEqual(UO.uhrStand({ ende: 10500, seit: null, lief: null }, 1000), { sek: 10, hoch: false, halt: false }); assert.deepEqual(UO.uhrStand({ rest: 61000 }, 0), { sek: 61, hoch: false, halt: true });
  for (const x of [null, {}, { ende: null, rest: null, seit: null, lief: null }]) assert.equal(UO.uhrStand(x, 0), null);
  assert.equal(UO.timerText(61), '1:01'); assert.equal(UO.timerText(null), '');
});
test('Auftrags-IDs nur je Phase eindeutig: Schlüssel mit Phase, Abschluss und Abweichung treffen nur den einen', () => {
  const s = { titel: 'x', phasen: [{ id: 'p1', auftraege: [{ id: 'a1', text: 'eins' }] }, { id: 'p2', auftraege: [{ id: 'a1', text: 'zwei' }, { id: 'a2', text: 'drei' }] }] };
  assert.equal(UO.auftragKey(s, 'p2', 'a1'), 'p2:a1'); assert.equal(UO.auftragKey(s, 'p2', 'a2'), 'a2');
  assert.equal(UO.auftragZuKey(s, 'p2:a1').a.text, 'zwei'); assert.equal(UO.auftragZuKey(s, 'a2').p.id, 'p2');
  const m = UO.mitAbweichungen(s, [{ ziel: { typ: 'auftrag', id: 'p2:a1' }, neu: 'neu' }]);
  assert.deepEqual(m.phasen.flatMap((p) => p.auftraege.map((a) => a.text)), ['eins', 'neu', 'drei']);
  const v = UO.abschlussVorschlag({ stunde: s, sid: 's', phaseId: 'p1', status: { 'p1:a1': 'erledigt' }, liste: ['s'], stunden: { s } });
  assert.equal(v.weiter, 'gleich'); assert.deepEqual(v.position, { stundeId: 's', phaseId: 'p2' });
});

// ---- Paket 5b: feste Folien je Phase ----
test('Folienfolge: ohne folien vorn die Aufgabenfolie, sonst Reihenfolge der Liste', () => {
  const p = { id: 'p1', auftraege: [{ id: 'a1', text: 'Lies.' }] };
  assert.deepEqual(UO.folienFolge(p).map((f) => f.typ), ['aufgaben']);
  p.folien = [{ id: 'f1', typ: 'merk', inhalt: { text: 'M' } }];
  assert.deepEqual(UO.folienFolge(p).map((f) => f.id), ['aufgaben', 'f1']);
  p.folien.unshift({ id: 'f2', typ: 'aufgaben' }); p.folien.reverse();
  assert.deepEqual(UO.folienFolge(p).map((f) => f.id), ['f1', 'f2'], 'gespeicherte Aufgabenfolie steht, wo sie steht');
  assert.deepEqual(UO.folienFolge({ id: 'p', auftraege: [], folien: [{ id: 'f1', typ: 'exit' }] }).map((f) => f.typ), ['exit'], 'ohne Aufträge keine Aufgabenfolie');
  assert.deepEqual(UO.folienFolge({ id: 'p', auftraege: [] }).map((f) => f.typ), ['aufgaben'], 'leere Phase zeigt die leere Aufgabenfolie');
  assert.deepEqual(UO.folienFolge({ id: 'p', folien: [{ id: 'x', typ: 'quatsch' }, { id: 'f9', typ: 'titel' }] }).map((f) => f.id), ['f9'], 'unbekannte Typen fallen weg');
});
test('Folien werden geprüft', () => {
  const s = klon(fx.stunden.s01);
  s.phasen[0].folien = [
    { id: 'f1', typ: 'merk', inhalt: { text: 'Merksatz', punkte: ['a'] } },
    { id: 'f2', typ: 'tabelle', inhalt: { kopf: ['A', 'B'], zeilen: [['1', ''], ['', '']] } },
    { id: 'f3', typ: 'mindmap', inhalt: { mitte: 'Ich', aeste: [{ text: 'Familie', punkte: ['Eltern'] }] } },
    { id: 'f4', typ: 'exit' }, { id: 'f5', typ: 'ao' }, { id: 'f6', typ: 'titel' }, { id: 'f7', typ: 'aufgaben' },
  ];
  assert.deepEqual(UO.pruefeStunde(s, { reihe: fx.reihe }), []);
  const b = klon(s);
  b.phasen[0].folien.push({ id: 'f1', typ: 'aufgaben' });
  b.phasen[0].folien[1].inhalt.zeilen = ['x'];
  b.phasen[0].folien[2].inhalt.aeste = [{ text: 1 }];
  b.phasen[0].folien[3].inhalt = 'x';
  const f = fehler(UO.pruefeStunde(b, { reihe: fx.reihe })).map((m) => m.pfad + ' ' + m.text);
  assert.ok(f.some((x) => x.includes('mehr als eine Aufgabenfolie')));
  assert.ok(f.some((x) => x.includes('Folien-ID "f1"')));
  assert.ok(f.some((x) => x.startsWith('phasen[0].folien[1].inhalt.zeilen')));
  assert.ok(f.some((x) => x.startsWith('phasen[0].folien[2].inhalt.aeste')));
  assert.ok(f.some((x) => x.startsWith('phasen[0].folien[3].inhalt')));
  assert.equal(UO.pfadText('phasen[0].folien[1].inhalt.zeilen'), 'Phase 1, Folie 2, Inhalt, Zeilen');
  const w = UO.pruefeStunde(Object.assign(klon(fx.stunden.s01), { phasen: [Object.assign(klon(fx.stunden.s01.phasen[0]), { folien: [{ id: 'f1', typ: 'dia' }] })] }), {});
  assert.ok(w.some((m) => m.level === 'warnung' && m.pfad.endsWith('.typ')));
});
test('Tafeldaten je Folie: Vorgaben, Sprache, nur gewählte Folie', () => {
  const st = klon(fx.stunden);
  const p = st.s01.phasen[0];
  p.folien = [{ id: 'aufgaben', typ: 'aufgaben' }, { id: 'f1', typ: 'exit' }, { id: 'f2', typ: 'tabelle', inhalt: { kopf: ['A', 'B', 'C'], zeilen: [['1'], []] } },
    { id: 'f3', typ: 'titel' }, { id: 'f4', typ: 'ao' }, { id: 'f5', typ: 'mindmap', inhalt: { mitte: 'M', aeste: Array.from({ length: 10 }, (_, i) => ({ text: 'A' + i })) } }];
  const o = { stunde: st.s01, sid: 's01', phaseId: p.id, reihe: fx.reihe, stunden: st, sprache: 'en' };
  const d0 = UO.tafelDaten(o);
  assert.equal(d0.folie.typ, 'start'); assert.equal(d0.folien.length, 7); assert.equal(d0.folieNr, 1, 'erste Phase: Startfolie vorn');
  assert.equal(UO.tafelDaten(Object.assign({}, o, { folieId: 'aufgaben' })).folieNr, 2);
  const ex = UO.tafelDaten(Object.assign({}, o, { folieId: 'f1' }));
  assert.equal(ex.folie.typ, 'exit'); assert.equal(ex.folie.zeilen.length, 3); assert.equal(ex.folie.zeilen[0].text, 'things I learned today'); assert.equal(ex.folieNr, 3);
  const de = UO.tafelDaten(Object.assign({}, o, { folieId: 'f1', sprache: 'de' }));
  assert.equal(de.folie.zeilen[2].text, 'Frage, die ich noch habe'); assert.equal(de.folie.titel, 'Exit Ticket');
  const tb = UO.tafelDaten(Object.assign({}, o, { folieId: 'f2' })).folie;
  assert.deepEqual(tb.zeilen, [['1', '', ''], ['', '', '']]); assert.equal(tb.spalten, 3);
  const ti = UO.tafelDaten(Object.assign({}, o, { folieId: 'f3' })).folie;
  assert.equal(ti.titel, st.s01.titel); assert.equal(ti.untertitel, fx.reihe.titel);
  const ao = UO.tafelDaten(Object.assign({}, o, { folieId: 'f4' })).folie;
  assert.ok(Array.isArray(ao.stationen) && Array.isArray(ao.ziele));
  assert.equal(UO.tafelDaten(Object.assign({}, o, { folieId: 'f5' })).folie.aeste.length, UO.MINDMAP_MAX);
  assert.equal(UO.tafelDaten(Object.assign({}, o, { folieId: 'gibtsnicht' })).folie.typ, 'start');
  // Nur Schülerdaten: Erwartungshorizont taucht nirgends auf.
  for (const id of ['start', 'aufgaben', 'f1', 'f2', 'f3', 'f4', 'f5']) {
    const j = JSON.stringify(UO.tafelDaten(Object.assign({}, o, { folieId: id })));
    for (const ph of st.s01.phasen) for (const a of ph.auftraege || []) if (a.erwartungshorizont) assert.ok(!j.includes(a.erwartungshorizont), id);
  }
});
test('Folienschritt über Phasengrenzen, neue Folie, Folge zurückschreiben, Exit-Erinnerung', () => {
  const s = klon(fx.stunden.s01);
  const [p1, p2] = s.phasen;
  p1.folien = [{ id: 'f1', typ: 'merk', inhalt: { text: 'x' } }];
  assert.deepEqual(UO.folienSchritt(s, p1.id, 'aufgaben', 1), { phaseId: p1.id, folieId: 'f1' });
  assert.deepEqual(UO.folienSchritt(s, p1.id, 'f1', 1), { phaseId: p2.id, folieId: 'aufgaben' });
  assert.deepEqual(UO.folienSchritt(s, p2.id, 'aufgaben', -1), { phaseId: p1.id, folieId: 'f1' });
  assert.deepEqual(UO.folienSchritt(s, p1.id, 'aufgaben', -1), { phaseId: p1.id, folieId: 'start' });
  assert.equal(UO.folienSchritt(s, p1.id, 'start', -1), null);
  assert.deepEqual(UO.folienSchritt(s, p1.id, null, 1), { phaseId: p1.id, folieId: 'aufgaben' }, 'ohne Folie: ab der ersten Folie der Phase (Startfolie)');
  assert.equal(UO.hatExitTicket(s), false);
  const n = UO.neueFolie(s, 'exit', 'de');
  assert.equal(n.id, 'f2'); assert.equal(n.inhalt.zeilen.length, 3);
  assert.equal(UO.neueFolie(s, 'aufgaben').inhalt, undefined);
  UO.setzeFolienFolge(p2, UO.folienFolge(p2).concat([n]));
  assert.deepEqual(p2.folien.map((f) => f.typ), ['aufgaben', 'exit']);
  assert.equal('inhalt' in p2.folien[0], false);
  assert.equal(UO.hatExitTicket(s), true);
  assert.deepEqual(UO.pruefeStunde(s, { reihe: fx.reihe }).filter((m) => m.level === 'fehler'), []);
  const b = UO.bereinigeStunde({ phasen: [{ folien: [{ id: 'f1', typ: 'merk', inhalt: { titel: ' ', text: ' T ', punkte: ['', ' a '] } }] }] });
  assert.deepEqual(b.phasen[0].folien[0].inhalt, { text: 'T', punkte: ['a'] });
});

// ---- Paket 5c: Drei Stufen, Boxen, Kasten am Auftrag, leere Folie, Bild ----
test('Paket 5c: neue Arten werden geprüft und aufbereitet', () => {
  const st = klon(fx.stunden);
  const p = st.s01.phasen[0];
  p.folien = [{ id: 'f1', typ: 'stufen', inhalt: { karten: [{ text: 'leicht' }, { name: 'Mittel', text: 'mittel', punkte: ['x'] }] } },
    { id: 'f2', typ: 'box', inhalt: { boxen: [{ art: 'hilfe', text: 'Tipp' }, { art: 'quatsch', text: 'Q' }, { art: 'info', text: '' }, { art: 'experte', text: 'E' }, { art: 'beispiel', text: 'B' }] } },
    { id: 'f3', typ: 'leer' }, { id: 'f4', typ: 'bild', inhalt: { assetId: 'abc_123', alt: 'Ein Baum', vollbild: true } }];
  p.auftraege[0].kasten = { art: 'hilfe', text: 'Lies zuerst den Titel.' };
  const m = UO.pruefeStunde(st.s01, { reihe: fx.reihe });
  assert.deepEqual(fehler(m), []);
  assert.ok(m.some((x) => x.pfad.endsWith('boxen[1].art')), 'unbekannte Box-Art warnt');
  assert.ok(m.some((x) => x.pfad.endsWith('.boxen') && x.level === 'warnung'), 'mehr als drei Kästen warnt');
  const o = { stunde: st.s01, sid: 's01', phaseId: 'p1', reihe: fx.reihe, stunden: st, sprache: 'de' };
  const s = UO.tafelDaten(Object.assign({}, o, { folieId: 'f1' })).folie;
  assert.deepEqual(s.karten.map((k) => k.name), ['Basis', 'Mittel', 'Experte']); assert.deepEqual(s.karten[1].punkte, ['x']);
  assert.deepEqual(UO.tafelDaten(Object.assign({}, o, { folieId: 'f1', sprache: 'en' })).folie.karten.map((k) => k.name), ['Basic', 'Mittel', 'Expert']);
  const b = UO.tafelDaten(Object.assign({}, o, { folieId: 'f2' })).folie;
  assert.deepEqual(b.boxen.map((x) => x.art), ['hilfe', 'info', 'experte'], 'leere fallen weg, unbekannte Art gilt als info, höchstens drei');
  assert.equal(b.boxen[0].name, 'Hilfe');
  assert.equal(UO.tafelDaten(Object.assign({}, o, { folieId: 'f3' })).folie.titel, 'Einstieg');
  assert.deepEqual(UO.tafelDaten(Object.assign({}, o, { folieId: 'f4' })).folie, Object.assign(UO.tafelDaten(Object.assign({}, o, { folieId: 'f4' })).folie, { assetId: 'abc_123', alt: 'Ein Baum', vollbild: true }));
  const a = UO.tafelDaten(o).aufgaben[0];
  assert.equal(a.kasten.art, 'hilfe'); assert.equal(a.kasten.text, 'Lies zuerst den Titel.');
  const kaputt = klon(st.s01);
  kaputt.phasen[0].folien[3].inhalt.assetId = '../x'; kaputt.phasen[0].folien[3].inhalt.vollbild = 'ja';
  kaputt.phasen[0].folien[0].inhalt.karten = 'x';
  kaputt.phasen[0].auftraege[0].kasten = { art: 'hilfe', text: 3 };
  const f = fehler(UO.pruefeStunde(kaputt, { reihe: fx.reihe })).map((x) => x.pfad);
  for (const e of ['phasen[0].folien[3].inhalt.assetId', 'phasen[0].folien[3].inhalt.vollbild', 'phasen[0].folien[0].inhalt.karten', 'phasen[0].auftraege[0].kasten.text']) assert.ok(f.includes(e), e);
  assert.equal(UO.tafelDaten(Object.assign({}, o, { stunde: kaputt, folieId: 'f4' })).folie.assetId, '', 'ungültige Asset-ID wird nicht benutzt');
  const r = UO.bereinigeStunde({ phasen: [{ auftraege: [{ text: 'x', kasten: { art: 'hilfe', text: ' ' } }], folien: [{ id: 'f1', typ: 'box', inhalt: { boxen: [{ art: 'info', titel: ' ', text: ' T ' }] } }] }] });
  assert.equal(r.phasen[0].auftraege[0].kasten, undefined, 'leerer Kasten fällt weg');
  assert.deepEqual(r.phasen[0].folien[0].inhalt.boxen[0], { art: 'info', text: 'T' });
  assert.equal(UO.neueFolie(st.s01, 'stufen').inhalt.karten.length, 3);
});

// ---- Paket 13: Unterricht auf einen Blick ----
test('Startfolie: nur in der ersten Phase, nie gespeichert, Inhalt und Verortung', () => {
  const s = klon(fx.stunden.s02); s.frage = 'Warum?';
  const [p1, p2] = s.phasen;
  assert.equal(UO.folienDerPhase(s, p1.id)[0].typ, 'start');
  assert.ok(!UO.folienDerPhase(s, p2.id).some((f) => f.typ === 'start'));
  assert.ok(!UO.folienFolge(p1).some((f) => f.typ === 'start'), 'folienFolge bleibt ohne Startfolie');
  UO.setzeFolienFolge(p1, UO.folienDerPhase(s, p1.id));
  assert.ok(!p1.folien.some((f) => f.id === 'start'), 'Startfolie wird nicht gespeichert');
  p1.folien.push({ id: 'start', typ: 'merk', inhalt: { text: 'x' } });
  assert.equal(UO.folienDerPhase(s, p1.id).filter((f) => f.id === 'start').length, 1, 'gespeicherte ID start wird ignoriert');
  const d = UO.tafelDaten({ stunde: s, sid: 's02', phaseId: p1.id, folieId: 'start', reihe: fx.reihe, stunden: fx.stunden, sprache: 'en' });
  assert.equal(d.folie.typ, 'start'); assert.equal(d.folie.einheit, fx.reihe.titel); assert.equal(d.folie.thema, s.titel);
  assert.equal(d.folie.frage, 'Warum?'); assert.equal(d.folie.tagesziel, s.tagesziel);
  assert.equal(d.folie.stunde, 'Lesson ' + (fx.reihe.stunden.indexOf('s02') + 1) + ' of ' + fx.reihe.stunden.length);
  assert.ok(d.folie.unterthemen.length > 0 && d.folie.aktuell >= 0);
  assert.equal(UO.folieName({ typ: 'start' }, 'en'), 'Start slide'); assert.equal(UO.folieName({ typ: 'start' }, 'de'), 'Startfolie');
});
test('Fußzeile: Einheit und Unterthema links, Thema oder Frage rechts umschaltbar', () => {
  const s = klon(fx.stunden.s01);
  const o = { stunde: s, sid: 's01', reihe: fx.reihe, stunden: fx.stunden, sprache: 'de' };
  let d = UO.tafelDaten(o);
  assert.equal(d.einheit, fx.reihe.titel); assert.equal(d.unterthema, 'Frage eins?');
  assert.equal(d.fuss, 'thema', 'ohne Frage: Thema'); assert.equal(d.fussText, s.titel);
  s.frage = 'Was nun?';
  d = UO.tafelDaten(o); assert.equal(d.fuss, 'frage'); assert.equal(d.fussText, 'Was nun?');
  d = UO.tafelDaten(Object.assign({}, o, { fuss: 'thema' })); assert.equal(d.fuss, 'thema'); assert.equal(d.fussText, s.titel);
});
test('Ring nach Stunden: Stelle in reihe.stunden, nicht nach Aufträgen', () => {
  const r = klon(fx.reihe); r.stunden = r.stunden.concat(['fehlt1', 'fehlt2']);
  const sid = r.stunden[1];
  const d = UO.tafelDaten({ stunde: fx.stunden[sid], sid, reihe: r, stunden: fx.stunden, sprache: 'de' });
  assert.equal(d.fortschritt, 1 / r.stunden.length); assert.equal(d.stundeNr, 2);
});
test('Erwartungshorizont in einer Zeile: kurz vor lang, Prüfung und Bereinigung', () => {
  assert.deepEqual(UO.erwartung({ erwartungshorizont: 'Langer Text' }), { zeile: 'Langer Text', lang: '', gekuerzt: true });
  assert.deepEqual(UO.erwartung({ erwartungshorizont: 'Langer Text', erwartungshorizontKurz: 'Kurz' }), { zeile: 'Kurz', lang: 'Langer Text', gekuerzt: false });
  assert.deepEqual(UO.erwartung({}), { zeile: '', lang: '', gekuerzt: false });
  const s = klon(fx.stunden.s01); s.phasen[0].auftraege[0].erwartungshorizontKurz = 3;
  assert.ok(UO.pruefeStunde(s, { reihe: fx.reihe }).some((m) => m.level === 'fehler' && /erwartungshorizontKurz/.test(m.pfad)));
  s.phasen[0].auftraege[0].erwartungshorizontKurz = '  ';
  assert.equal('erwartungshorizontKurz' in UO.bereinigeStunde(s).phasen[0].auftraege[0], false);
});
test('Phasenarten und Folientypen auf Englisch', () => {
  assert.equal(UO.phasenTyp({ phasentyp: 'einstieg' }, 'en'), 'Lead-in'); assert.equal(UO.phasenTyp({ phasentyp: 'einstieg' }), 'Einstieg');
  assert.equal(UO.folienTypText('exit', 'en'), 'Exit ticket'); assert.equal(UO.folienTypText('merk'), 'Merkkasten');
});

// ---- Paket 15 -------------------------------------------------------------------------
const KAL = [
  { uid: 'w', von: '2026-12-23', bis: '2027-01-03', titel: 'Weihnachtsferien', art: 'ferien', ganztaegig: true },
  { uid: 'n12', von: '2026-12-11', bis: '2026-12-11', titel: 'Notenschluss Klasse 12/I', art: 'klausur', ganztaegig: true, jahrgaenge: [12] },
  { uid: 'n11', von: '2027-01-22', bis: '2027-01-22', titel: 'Notenschluss 5-11', art: 'klausur', ganztaegig: true, jahrgaenge: [5, 6, 7, 8, 9, 10, 11] },
];
test('Paket 15: Halbjahr aus dem Notenschluss des Jahrgangs, sonst 31. Januar', () => {
  assert.equal(UO.halbjahrGrenze('2026-27', KAL, 11), '2027-01-22');
  assert.equal(UO.halbjahrGrenze('2026-27', KAL, 12), '2026-12-11');
  assert.equal(UO.halbjahrGrenze('2026-27', [], 11), '2027-01-31');
  assert.equal(UO.halbjahrVon({ datum: '2027-01-22' }, KAL, 11), 1);
  assert.equal(UO.halbjahrVon({ datum: '2027-01-25' }, KAL, 11), 2);
  assert.equal(UO.halbjahrVon({ datum: '2026-12-16' }, KAL, 12), 2);
  assert.equal(UO.halbjahrVon({ datum: '2027-03-01', halbjahr: 1 }, KAL, 11), 1, 'gespeichertes Halbjahr gewinnt');
});
test('Paket 15: Korrekturfrist zwei Wochen ohne Ferientage, Noten eine Woche nach Rückgabe', () => {
  assert.equal(UO.plusSchultage('2026-12-16', 14, KAL), '2027-01-11');
  const t = { typ: 'sonstiges', leistungsart: 'kleineNote', datum: '2026-12-16', lerngruppeId: 'g', titel: 'Seminar' };
  assert.deepEqual(UO.leistungsFristen(t, KAL), { basis: '2026-12-16', korrektur: '2027-01-11', zurueck: null, noten: '2027-01-18', notenErledigt: false });
  assert.equal(UO.leistungsFristen({ ...t, zurueckgegeben: '2027-01-07' }, KAL).noten, '2027-01-14');
  assert.equal(UO.leistungsFristen({ ...t, bis: '2026-12-18' }, KAL).korrektur, '2027-01-13', 'Zeitraum: ab dem letzten Tag');
  assert.equal(UO.leistungsFristen({ typ: 'sonstiges', datum: '2026-12-16' }, KAL), null, 'ohne Leistungsart keine Frist');
  assert.equal(UO.leistungsart({ typ: 'klausur' }), 'klausur', 'alte Klausuren zählen als Leistung');
});
test('Paket 15: Fristenliste zeigt Überfälliges und verschwindet mit den Haken', () => {
  const T = [{ fach: 'e', id: 'k1', d: { typ: 'klausur', datum: '2026-11-02', lerngruppeId: 'g', titel: 'Exam 1' } }];
  const l = UO.leistungsFristListe(T, KAL, '2026-12-18');
  assert.deepEqual(l.map((x) => [x.art, x.datum, x.tage]), [['korrektur', '2026-11-16', -32], ['noten', '2026-11-23', -25]]);
  T[0].d.zurueckgegeben = '2026-12-02';
  assert.deepEqual(UO.leistungsFristListe(T, KAL, '2026-12-18').map((x) => [x.art, x.datum]), [['noten', '2026-12-09']]);
  T[0].d.notenEingetragen = true;
  assert.equal(UO.leistungsFristListe(T, KAL, '2026-12-18').length, 0);
  assert.equal(UO.leistungsFristListe(T, KAL, '2026-11-01').length, 0, 'vor der Leistung keine Frist');
});
test('Paket 15: große und kleine Noten je Halbjahr mit Soll aus der Lerngruppe', () => {
  const T = [
    { d: { lerngruppeId: 'g', typ: 'sonstiges', leistungsart: 'kleineNote', datum: '2026-12-16' } },
    { d: { lerngruppeId: 'g', typ: 'sonstiges', leistungsart: 'kleineNote', datum: '2027-03-01' } },
    { d: { lerngruppeId: 'x', typ: 'sonstiges', leistungsart: 'kleineNote', datum: '2026-12-16' } },
    { d: { lerngruppeId: 'g', typ: 'klausur', datum: '2026-11-02' } },
    { d: { lerngruppeId: 'g', typ: 'sonstiges', leistungsart: 'grosseNote', datum: '2026-10-01' } },
    { d: { lerngruppeId: 'g', typ: 'sonstiges', datum: '2026-10-02' } },
  ];
  const st = UO.notenStand(T, 'g', { jahrgang: 11, kleineNotenSoll: 3, grosseNotenSoll: 2 }, 1, KAL, '2026-27');
  assert.equal(st.klein.ist, 1); assert.equal(st.klein.soll, 3); assert.equal(st.gross.ist, 2); assert.equal(st.gross.soll, 2);
  assert.equal(UO.notenStandText(st), 'Große Noten 2 von 2 · Kleine Noten 1 von 3');
  assert.equal(UO.notenFehlen(st), 2);
  const ohne = UO.notenStand(T, 'g', { jahrgang: 11 }, 2, KAL, '2026-27');
  assert.equal(ohne.klein.soll, null); assert.equal(UO.notenStandText(ohne), 'Kleine Noten 1'); assert.equal(UO.notenFehlen(ohne), 0);
});
test('Paket 15: nächster Notenschluss je Jahrgang als Frist', () => {
  const g = [{ fach: 'e', id: 'lk', jahrgang: 11 }, { fach: 'r', id: 'k7', jahrgang: 7 }, { fach: 'x', id: 'k12', jahrgang: 12 }];
  const l = UO.notenschlussFristen(KAL, g, '2026-12-01');
  assert.deepEqual(l.map((x) => [x.datum, x.gruppen.map((y) => y.id)]), [['2026-12-11', ['k12']], ['2027-01-22', ['lk', 'k7']]]);
  assert.equal(UO.notenschlussFristen(KAL, g, '2026-12-12').length, 1);
});
test('Paket 15: Prüfung der neuen Termin-, Lerngruppen-, Lauf- und Stundenfelder', () => {
  const t = { schemaVersion: 2, lerngruppeId: 'g', typ: 'sonstiges', datum: '2026-12-16', titel: 'S' };
  assert.deepEqual(UO.pruefeTermin(t).filter((m) => m.level === 'fehler'), []);
  const f = (d) => UO.pruefeTermin({ ...t, ...d }).filter((m) => m.level === 'fehler').map((m) => m.pfad);
  assert.deepEqual(f({ bis: '2026-12-01' }), ['bis']); assert.deepEqual(f({ leistungsart: 'test' }), ['leistungsart']); assert.deepEqual(f({ leistungsart: 'grosseNote' }), []);
  assert.deepEqual(f({ halbjahr: 3 }), ['halbjahr']); assert.deepEqual(f({ zurueckgegeben: 'gestern' }), ['zurueckgegeben']);
  assert.deepEqual(f({ notenEingetragen: 'ja' }), ['notenEingetragen']);
  const lg = { schemaVersion: 2, name: 'G', jahrgang: 11, schuljahr: '2026-27', wochenraster: [] };
  assert.ok(UO.pruefeLerngruppe({ ...lg, kleineNotenSoll: 2.5 }).some((m) => m.pfad === 'kleineNotenSoll'));
  assert.ok(!UO.pruefeLerngruppe({ ...lg, kleineNotenSoll: 3, grosseNotenSoll: 2 }).some((m) => /NotenSoll/.test(m.pfad)));
  assert.ok(UO.pruefeLerngruppe({ ...lg, grosseNotenSoll: -1 }).some((m) => m.pfad === 'grosseNotenSoll'));
  const lauf = { schemaVersion: 2, lerngruppeId: 'g', reiheId: 'r', schuljahr: '2026-27', status: 'laufend', start: '2026-09-01' };
  assert.ok(!UO.pruefeLauf({ ...lauf, vorbereitet: { s1: ['v1'] } }).some((m) => m.pfad === 'vorbereitet'));
  assert.ok(UO.pruefeLauf({ ...lauf, vorbereitet: { s1: 'v1' } }).some((m) => m.pfad === 'vorbereitet'));
  const st = { schemaVersion: 2, titel: 'T', unterthemaId: 'u1', tagesziel: 'Z', minuten: 45, phasen: [] };
  const fe = (d, ctx) => UO.pruefeStunde({ ...st, ...d }, ctx).filter((m) => m.level === 'fehler').map((m) => m.pfad);
  assert.deepEqual(fe({ vorbereitung: [{ id: 'v1', text: 'Kopieren' }], aufbau: { vorlage: 'kreis' }, braucht: [{ stundeId: 's1', text: 'Bogen' }] }), []);
  assert.deepEqual(fe({ vorbereitung: [{ id: 'v1' }] }), ['vorbereitung[0]']);
  assert.deepEqual(fe({ braucht: [{ stundeId: 's2' }] }, { id: 's2' }), ['braucht[0]']);
  assert.ok(UO.pruefeStunde({ ...st, aufbau: { vorlage: 'zelt' } }).some((m) => m.pfad === 'aufbau.vorlage' && m.level === 'warnung'));
});
test('Paket 15: Bereinigung entfernt leere Planungsfelder', () => {
  const st = { titel: 'T', phasen: [], vorbereitung: [], aufbau: { vorlage: '', text: ' ' }, braucht: [{ stundeId: 's1', text: '' }] };
  const n = UO.bereinigeStunde(st);
  assert.equal(n.vorbereitung, undefined); assert.equal(n.aufbau, undefined);
  assert.deepEqual(n.braucht, [{ stundeId: 's1' }]);
});
test('Paket 15: Zeilen behalten ihre IDs beim Tippen und Umstellen', () => {
  const a = UO.zeilenZuEintraegen('Kopieren\nDrucken', [], 'v');
  assert.deepEqual(a, [{ id: 'v1', text: 'Kopieren' }, { id: 'v2', text: 'Drucken' }]);
  assert.deepEqual(UO.zeilenZuEintraegen('Kopieren\nDrucke', a, 'v').map((x) => x.id), ['v1', 'v2'], 'Tippen behält die ID');
  assert.deepEqual(UO.zeilenZuEintraegen('Drucken\nKopieren', a, 'v').map((x) => x.id), ['v2', 'v1'], 'Umstellen behält die ID');
  assert.deepEqual(UO.zeilenZuEintraegen('Kopieren\nDrucken\nBeamer', a, 'v').map((x) => x.id), ['v1', 'v2', 'v3']);
});
test('Paket 15: Vorbereitung im Lauf abhaken', () => {
  const s = { vorbereitung: [{ id: 'v1', text: 'A' }, { id: 'v2', text: 'B' }] };
  let l = { status: 'laufend' };
  l = UO.setzeVorbereitet(l, 's8', 'v2', true);
  assert.deepEqual(l.vorbereitet, { s8: ['v2'] });
  const st = UO.vorbereitungStand(s, l, 's8');
  assert.equal(st.fertig, 1); assert.equal(st.gesamt, 2); assert.equal(st.liste[1].erledigt, true);
  l = UO.setzeVorbereitet(l, 's8', 'v2', false);
  assert.equal(l.vorbereitet, undefined);
});
test('Paket 15: Abhängigkeiten in beide Richtungen mit Warnung bei falscher Reihenfolge', () => {
  const reihe = { stunden: ['s1', 's2', 's3'] };
  const st = { s1: { titel: 'Eins' }, s2: { titel: 'Zwei', braucht: [{ stundeId: 's1', text: 'Bogen' }] }, s3: { titel: 'Drei', braucht: [{ stundeId: 's3x' }] } };
  const a = UO.abhaengigkeiten(reihe, st, 's2');
  assert.deepEqual(a.braucht, [{ stundeId: 's1', text: 'Bogen', titel: 'Eins', problem: null }]);
  assert.deepEqual(UO.abhaengigkeiten(reihe, st, 's1').fuer, [{ stundeId: 's2', text: 'Bogen', titel: 'Zwei' }]);
  assert.equal(UO.abhaengigkeiten(reihe, st, 's3').braucht[0].problem, 'fehlt');
  st.s1.braucht = [{ stundeId: 's2' }];
  assert.equal(UO.abhaengigkeiten(reihe, st, 's1').braucht[0].problem, 'liegt nicht davor');
});
test('Paket 15: Historie beschreibt die Änderungen zwischen den Fassungen', () => {
  const v1 = { titel: 'A', phasen: [{ id: 'p1', titel: 'E', minuten: 10, auftraege: [{ id: 'a1', text: 'x' }] }] };
  const v2 = { titel: 'B', phasen: [{ id: 'p1', titel: 'E', minuten: 15, auftraege: [{ id: 'a1', text: 'y' }, { id: 'a2', text: 'z' }] }, { id: 'p2', titel: 'S', minuten: 5, auftraege: [] }] };
  const v3 = { ...v2, vorbereitung: [{ id: 'v1', text: 'K' }] };
  assert.deepEqual(UO.stundenUnterschied(v1, v2), ['Titel geändert', 'Phase "E": Minuten 10 → 15, 1 Auftrag neu, 1 Auftrag geändert', 'Phase "S" neu']);
  const h = UO.stundenHistorie([{ id: 'f2', gesichert: '2026-12-02T10:00:00Z', grund: 'Editor der App', dokument: v2 }, { id: 'f1', gesichert: '2026-12-01T10:00:00Z', dokument: v1 }], v3);
  assert.deepEqual(h.map((x) => x.aenderungen), [['Vorbereitung neu'], ['Titel geändert', 'Phase "E": Minuten 10 → 15, 1 Auftrag neu, 1 Auftrag geändert', 'Phase "S" neu']]);
  assert.deepEqual(UO.stundenUnterschied(v2, { ...v2, phasen: [v2.phasen[1], v2.phasen[0]] }), ['Phasen umgestellt']);
});
test('Paket 14: Think-Pair-Share mit Vorgaben, Minuten und Sprachhilfen', () => {
  const st = klon(fx.stunden); const s = Object.values(st)[0]; const p = s.phasen[0];
  const neu = UO.neueFolie(s, 'tps', 'en');
  assert.deepEqual(neu.inhalt.schritte.map((x) => [x.name, x.sozialform]), [['Think', 'Einzelarbeit'], ['Pair', 'Partnerarbeit'], ['Share', 'Plenum']]);
  p.folien = [{ id: 'f1', typ: 'tps', inhalt: { titel: 'Questions', schritte: [{ name: '', text: '', minuten: 3, sozialform: 'Einzelarbeit' }, { text: 'Agree on your top 2 questions.', minuten: 5, sozialform: 'Partnerarbeit' }, { text: 'Share.', sozialform: 'Plenum' }], sprachhilfen: ['I think ...', 'Let us agree on ...'] } }];
  const d = UO.tafelDaten({ stunde: s, sid: 'x', phaseId: p.id, folieId: 'f1', reihe: fx.reihe, sprache: 'en' });
  assert.equal(d.folie.typ, 'tps');
  assert.deepEqual(d.folie.schritte.map((x) => [x.name, x.minuten, x.sozialform]), [['Think', 3, 'Individual work'], ['Pair', 5, 'Pair work'], ['Share', null, 'Whole class']]);
  assert.equal(d.folie.schritte[0].text, UO.TPS_STANDARD.en[0].text);
  assert.equal(d.folie.schritte[1].text, 'Agree on your top 2 questions.');
  assert.deepEqual(d.folie.sprachhilfen, ['I think ...', 'Let us agree on ...']);
  // ohne schritte: Vorgabe auf Deutsch
  p.folien = [{ id: 'f2', typ: 'tps' }];
  assert.equal(UO.tafelDaten({ stunde: s, sid: 'x', phaseId: p.id, folieId: 'f2', reihe: fx.reihe, sprache: 'de' }).folie.schritte[2].sozialform, 'Plenum');
  assert.deepEqual(fehler(UO.pruefeStunde(s, { reihe: fx.reihe })), []);
});
test('Paket 14: Prüfung und Bereinigung der TPS-Folie', () => {
  const s = klon(Object.values(fx.stunden)[0]); const p = s.phasen[0]; p.minuten = 10;
  p.folien = [{ id: 'f1', typ: 'tps', inhalt: { schritte: [{ text: 'a', minuten: 6 }, { text: 'b', minuten: 6, sozialform: 'Tanz' }, 'x'] } }];
  const m = UO.pruefeStunde(s, { reihe: fx.reihe });
  assert.ok(fehler(m).some((x) => x.pfad.endsWith('schritte[2]')));
  assert.ok(m.some((x) => x.level !== 'fehler' && /Think-Pair-Share ergibt 12 min, die Phase hat 10 min/.test(x.text)));
  assert.ok(m.some((x) => x.pfad.endsWith('schritte[1].sozialform')));
  p.folien = [{ id: 'f1', typ: 'tps', inhalt: { schritte: [{ name: ' ', text: ' a ', minuten: '4', sozialform: '' }, { name: 'Pair', text: 'b', minuten: '' }], sprachhilfen: [' x ', ''] } }];
  const b = UO.bereinigeStunde(s).phasen[0].folien[0].inhalt;
  assert.deepEqual(b, { schritte: [{ text: 'a', minuten: 4 }, { name: 'Pair', text: 'b' }], sprachhilfen: ['x'] });
});
test('Paket 14: Minuten und Sozialform je Auftrag', () => {
  const s = klon(Object.values(fx.stunden)[0]); const p = s.phasen[0]; p.minuten = 10;
  const a = p.auftraege[0];
  // ohne die Felder: Tafel wie vorher
  const vorher = UO.tafelDaten({ stunde: s, sid: 'x', phaseId: p.id, reihe: fx.reihe, sprache: 'de' }).aufgaben[0];
  assert.equal(vorher.minuten, null); assert.equal(vorher.sozialform, '');
  a.minuten = 4; a.sozialform = 'Partnerarbeit';
  const en = UO.tafelDaten({ stunde: s, sid: 'x', phaseId: p.id, reihe: fx.reihe, sprache: 'en' }).aufgaben[0];
  assert.deepEqual([en.minuten, en.sozialform, en.sozialSymbol], [4, 'Pair work', 'groups']);
  assert.deepEqual(fehler(UO.pruefeStunde(s, { reihe: fx.reihe })), []);
  a.minuten = 12;
  assert.ok(UO.pruefeStunde(s, { reihe: fx.reihe }).some((x) => /Aufträge ergeben 12 min, die Phase hat 10 min/.test(x.text)));
  a.minuten = -1;
  assert.ok(fehler(UO.pruefeStunde(s, { reihe: fx.reihe })).some((x) => x.pfad.endsWith('.minuten')));
  a.minuten = '5'; a.sozialform = ' ';
  const b = UO.bereinigeStunde(s).phasen[0].auftraege[0];
  assert.equal(b.minuten, 5); assert.equal('sozialform' in b, false);
  a.minuten = '';
  assert.equal('minuten' in UO.bereinigeStunde(s).phasen[0].auftraege[0], false);
});
test('Paket 24: Folie ausblenden, Phase ohne Folie, Schritte aufdecken', () => {
  const s = klon(fx.stunden.s01);
  const [p1, p2] = s.phasen;
  p1.folien = [{ id: 'f1', typ: 'merk', inhalt: { text: 'x' } }, { id: 'f2', typ: 'exit', aus: true }];
  assert.deepEqual(UO.folienFolge(p1).map((f) => f.id), ['aufgaben', 'f1'], 'ausgeblendete Folie fehlt an der Tafel');
  assert.deepEqual(UO.folienFolge(p1, { alle: true }).map((f) => [f.id, !!f.aus]), [['aufgaben', false], ['f1', false], ['f2', true]], 'Editor sieht sie');
  UO.setzeFolienFolge(p1, UO.folienFolge(p1, { alle: true }));
  assert.equal(p1.folien.find((f) => f.id === 'f2').aus, true, 'aus bleibt beim Zurückschreiben');
  // Alle Folien ausgeblendet, keine Aufträge: keine Ersatzfolie
  assert.deepEqual(UO.folienFolge({ id: 'p', folien: [{ id: 'f1', typ: 'merk', aus: true }] }), []);
  p2.ohneFolie = true;
  assert.deepEqual(UO.folienFolge(p2), []);
  assert.ok(UO.folienFolge(p2, { alle: true }).length > 0);
  assert.deepEqual(UO.folienSchritt(s, p1.id, 'f1', 1), { phaseId: p2.id, folieId: null }, 'Phase ohne Folie ist ein eigener Halt');
  assert.deepEqual(UO.folienSchritt(s, p2.id, null, -1), { phaseId: p1.id, folieId: 'f1' });
  // Schritte
  delete p2.ohneFolie;
  const n = p2.auftraege.filter((a) => a && a.text).length;
  assert.ok(n >= 2, 'Fixture braucht zwei Aufträge in Phase 2');
  p2.schrittweise = 'aufdecken';
  const h = UO.halte(s, 'de').filter((x) => x.phaseId === p2.id && x.folieId === 'aufgaben');
  assert.deepEqual(h.map((x) => x.schritt), Array.from({ length: n }, (_, i) => i));
  assert.deepEqual(UO.folienSchritt(s, p1.id, 'f1', 1), { phaseId: p2.id, folieId: 'aufgaben', schritt: 0 });
  assert.deepEqual(UO.folienSchritt(s, p2.id, 'aufgaben', 1, 0), { phaseId: p2.id, folieId: 'aufgaben', schritt: 1 });
  const d = UO.tafelDaten({ stunde: s, sid: 's01', phaseId: p2.id, folieId: 'aufgaben', schritt: 1, reihe: fx.reihe, sprache: 'de' });
  assert.deepEqual(d.schritt, { modus: 'aufdecken', nr: 1, von: n });
  assert.equal(UO.tafelDaten({ stunde: s, sid: 's01', phaseId: p2.id, folieId: 'aufgaben', reihe: fx.reihe, sprache: 'de' }).schritt, null, 'ohne Schritt alles zeigen');
  // Think-Pair-Share zählt seine Schritte
  p2.folien = [{ id: 'f9', typ: 'tps' }]; p2.schrittweise = 'hervorheben';
  assert.equal(UO.schrittZahl(p2, p2.folien[0], 'en'), 3);
  // Prüfen und Bereinigen
  p2.schrittweise = 'quatsch'; p2.ohneFolie = false; p2.folien[0].aus = false;
  assert.ok(UO.pruefeStunde(s, { reihe: fx.reihe }).some((x) => x.pfad.endsWith('.schrittweise')));
  const b = UO.bereinigeStunde(s).phasen[1];
  assert.equal('schrittweise' in b, false); assert.equal('ohneFolie' in b, false); assert.equal('aus' in b.folien[0], false);
});

// ---- Paket 26, Teil A: Prüfung beim Speichern (nur Warnungen) ----
test('Prüfung: Phasenminuten außerhalb der 5er-Schritte warnen', () => {
  const s = klon(fx.stunden[Object.keys(fx.stunden)[0]]);
  s.phasen[0].minuten = 12;
  const m = UO.pruefeStunde(s, { reihe: fx.reihe });
  assert.ok(m.some((x) => x.level === 'warnung' && x.pfad === 'phasen[0].minuten' && /5er/.test(x.text)));
  assert.equal(fehler(m).length, 0);
});

test('Prüfung: mehrzeiliger Erwartungshorizont warnt nur in Englisch', () => {
  const s = klon(fx.stunden[Object.keys(fx.stunden)[0]]);
  s.phasen[0].auftraege[0].erwartungshorizont = 'Zeile eins\nZeile zwei';
  const en = UO.pruefeStunde(s, { reihe: fx.reihe, sprache: 'en' });
  assert.ok(en.some((x) => x.level === 'warnung' && /erwartungshorizont$/.test(x.pfad)));
  assert.ok(!UO.pruefeStunde(s, { reihe: fx.reihe, sprache: 'de' }).some((x) => /erwartungshorizont$/.test(x.pfad)));
  s.phasen[0].auftraege[0].erwartungshorizont = 'Eine Zeile\n';
  assert.ok(!UO.pruefeStunde(s, { reihe: fx.reihe, sprache: 'en' }).some((x) => /erwartungshorizont$/.test(x.pfad)));
});

test('Prüfung: Auftrags-ID doppelt über Archiv und Varianten, gleiche Platz-Varianten sind erlaubt', () => {
  const s = klon(fx.stunden[Object.keys(fx.stunden)[0]]);
  const p0 = s.phasen[0], a0 = p0.auftraege[0];
  const ph = (id, aid) => ({ id, titel: 'x', minuten: 5, auftraege: [{ id: aid, text: 't', ebene: 1, erwartungshorizont: 'e' }] });
  // Variante derselben Phase mit gleicher Auftrags-ID: in Ordnung
  let m = UO.pruefeStunde(s, { reihe: fx.reihe, varianten: [{ phaseId: p0.id, variante: 'v1', phase: klon(p0) }] });
  assert.ok(!m.some((x) => x.pfad === 'varianten'));
  // Archiv nutzt die Auftrags-ID einer aktiven Phase
  s.phasenArchiv = [ph('pa', a0.id)];
  m = UO.pruefeStunde(s, { reihe: fx.reihe });
  assert.ok(m.some((x) => x.level === 'warnung' && x.pfad === 'varianten' && x.text.includes('"' + a0.id + '"')));
  // Variante einer anderen Phase nutzt sie ebenfalls, zwei Archivphasen mit gleicher ID, zwei Dokumente derselben Variante
  delete s.phasenArchiv;
  const andere = s.phasen[1];
  m = UO.pruefeStunde(s, { reihe: fx.reihe, varianten: [{ phaseId: andere.id, variante: 'v2', phase: ph(andere.id, a0.id) }] });
  assert.ok(m.some((x) => x.pfad === 'varianten' && x.level === 'warnung'));
  s.phasenArchiv = [ph('pz', 'q1'), ph('pz', 'q2')];
  assert.ok(UO.pruefeStunde(s, { reihe: fx.reihe }).some((x) => x.pfad === 'phasenArchiv'));
  delete s.phasenArchiv;
  m = UO.pruefeStunde(s, { reihe: fx.reihe, varianten: [{ phaseId: p0.id, variante: 'v1', phase: klon(p0) }, { phaseId: p0.id, variante: 'v1', phase: klon(p0) }] });
  assert.ok(m.some((x) => x.pfad === 'varianten' && /Variante/.test(x.text)));
});

test('Paket 26, Teil C: Advance Organizer, Stationen den Unterthemen zuordnen', () => {
  const r = klon(fx.reihe);
  // Text: Zuordnung über Kurzname (auch Titel und Leitfrage, Groß- und Kleinschreibung egal)
  r.advanceOrganizer.stationen = ['eins', 'Zweites Unterthema', { text: 'Dritte', unterthemaId: 'u3' }, { text: 'Ohne', unterthemaId: '' }, 'Nichts', { text: 'Weg', unterthemaId: 'u9' }];
  const st = UO.aoStationen(r);
  assert.deepEqual(st.map((x) => [x.text, x.unterthemaId, x.automatisch]), [['eins', 'u1', true], ['Zweites Unterthema', 'u2', true], ['Dritte', 'u3', false], ['Ohne', '', false], ['Nichts', '', true], ['Weg', '', false]]);
  // Prüfung: Objekte erlaubt, unbekanntes Unterthema ist eine Warnung, falsche Form ein Fehler
  let m = UO.pruefeReihe(r);
  assert.deepEqual(fehler(m), []);
  assert.ok(m.some((x) => x.level === 'warnung' && x.pfad === 'advanceOrganizer.stationen[5].unterthemaId'));
  r.advanceOrganizer.stationen.push({ unterthemaId: 'u1' }, 3);
  r.advanceOrganizer.kompetenzen = ['ok', 4];
  m = fehler(UO.pruefeReihe(r));
  assert.deepEqual(m.map((x) => x.pfad), ['advanceOrganizer.stationen[6]', 'advanceOrganizer.stationen[7]', 'advanceOrganizer.kompetenzen[1]']);
  // Alte Form bleibt gültig
  assert.deepEqual(fehler(UO.pruefeReihe(fx.reihe)), []);
});

test('Paket 26, Teil C: Bereinigen behält Text, wo keine Zuordnung gesetzt ist', () => {
  const ao = { leitfrage: '  ', stationen: [' Eins ', '', { text: ' Zwei ' }, { text: 'Drei ', unterthemaId: ' u3 ' }, { text: '  ', unterthemaId: 'u4' }], ziele: ['a', ' ', ''], kompetenzen: ['', ' '] };
  assert.deepEqual(UO.bereinigeAo(ao), { stationen: ['Eins', 'Zwei', { text: 'Drei', unterthemaId: 'u3' }], ziele: ['a'] });
  // Reihe ohne Organizer bekommt keinen
  const r = klon(fx.reihe); delete r.advanceOrganizer;
  assert.ok(!('advanceOrganizer' in UO.bereinigeReihe(r)));
  // Aus Unterthemen: je Unterthema eine Station mit Zuordnung
  const n = UO.aoAusUnterthemen(fx.reihe);
  assert.deepEqual(n.stationen, [{ text: 'Eins', unterthemaId: 'u1' }, { text: 'Zwei', unterthemaId: 'u2' }, { text: 'Drei', unterthemaId: 'u3' }, { text: 'Vier', unterthemaId: 'u4' }]);
  assert.equal(n.leitfrage, 'Testfrage?');
});

test('Paket 26, Teil C: Folie markiert die Station der Stunde, schrittweise Station für Station', () => {
  const r = klon(fx.reihe); r.advanceOrganizer.kompetenzen = ['K1'];
  const s = klon(fx.stunden.s03); // Unterthema der Stunde
  const ut = s.unterthemaId, idx = ['u1', 'u2', 'u3', 'u4'].indexOf(ut);
  s.phasen[0].folien = [{ id: 'f1', typ: 'ao', inhalt: {} }];
  const d = UO.tafelDaten({ stunde: s, sid: 's03', phaseId: s.phasen[0].id, folieId: 'f1', reihe: r, stunden: fx.stunden, sprache: 'de' });
  assert.equal(d.folie.hier, idx);
  assert.deepEqual(d.folie.stationen.map((x) => x.hier), [0, 1, 2, 3].map((k) => k === idx));
  assert.deepEqual(d.folie.stationen.map((x) => x.vor), [0, 1, 2, 3].map((k) => k < idx));
  assert.deepEqual(d.folie.kompetenzen, ['K1']);
  assert.equal(d.schritt, null, 'ohne schrittweise keine Schritte');
  // schrittweise: vier Halte für die vier Stationen, ohne Reihe keine (alte Aufrufe)
  s.phasen[0].schrittweise = 'aufdecken';
  const f = { id: 'f1', typ: 'ao', inhalt: {} };
  assert.equal(UO.schrittZahl(s.phasen[0], f, 'de', r), 4);
  assert.equal(UO.schrittZahl(s.phasen[0], f, 'de'), 0);
  const h = UO.halte(s, 'de', r).filter((x) => x.folieId === 'f1');
  assert.deepEqual(h.map((x) => x.schritt), [0, 1, 2, 3]);
  const d2 = UO.tafelDaten({ stunde: s, sid: 's03', phaseId: s.phasen[0].id, folieId: 'f1', schritt: 1, reihe: r, stunden: fx.stunden, sprache: 'de' });
  assert.deepEqual(d2.schritt, { modus: 'aufdecken', nr: 1, von: 4 });
  assert.deepEqual(UO.folienSchritt(s, s.phasen[0].id, 'f1', 1, 1, 'de', r), { phaseId: s.phasen[0].id, folieId: 'f1', schritt: 2 });
  // Stunde ohne passende Station: nichts markiert
  s.unterthemaId = 'u9';
  assert.equal(UO.tafelDaten({ stunde: s, sid: 's03', phaseId: s.phasen[0].id, folieId: 'f1', reihe: r, stunden: fx.stunden, sprache: 'de' }).folie.hier, -1);
});

test('Paket 26, Teil B: Phase aus einer anderen Stunde holen', () => {
  const ziel = klon(fx.stunden.s01), quelle = klon(fx.stunden.s02);
  const ph = Object.assign(klon(quelle.phasen[0]), { variante: 'v3', unterthemaId: 'u2',
    folien: [{ id: 'aufgaben', typ: 'aufgaben' }, { id: 'f1', typ: 'merk', inhalt: { text: 'M' } }] });
  ziel.phasen[0].folien = [{ id: 'f1', typ: 'titel', inhalt: {} }];
  ziel.phasenArchiv = [{ id: 'p9', titel: 'alt', auftraege: [{ id: 'a50', text: 'x' }] }];
  const vorher = JSON.stringify(ph);
  const { stunde, phaseId } = UO.phaseHolen(ziel, ph, { extraPhasenIds: ['p10'], extraAuftragIds: ['a51'], utIds: ['u1'] });
  assert.equal(JSON.stringify(ph), vorher, 'Quelle unverändert');
  const neu = stunde.phasen.at(-1);
  assert.equal(neu.id, phaseId);
  assert.ok(![...ziel.phasen.map((p) => p.id), 'p9', 'p10'].includes(phaseId), 'freie Phasen-ID');
  const alleA = [...ziel.phasen, ...ziel.phasenArchiv].flatMap((p) => (p.auftraege || []).map((a) => a.id)).concat(['a51']);
  neu.auftraege.forEach((a) => assert.ok(!alleA.includes(a.id), 'freie Auftrags-ID ' + a.id));
  assert.equal(new Set(neu.auftraege.map((a) => a.id)).size, neu.auftraege.length);
  assert.deepEqual(neu.folien.map((f) => f.id), ['aufgaben', 'f2'], 'Folien-ID frei in der Stunde, Aufgabenfolie bleibt');
  assert.ok(!('variante' in neu) && !('unterthemaId' in neu));
  assert.equal(neu.auftraege[0].text, quelle.phasen[0].auftraege[0].text);
  assert.deepEqual(fehler(UO.pruefeStunde(UO.bereinigeStunde(stunde), { reihe: fx.reihe })), []);
  assert.equal(ziel.phasen.length + 1, stunde.phasen.length, 'Ziel als Kopie, Original unverändert');
  // Quellen: andere Stunden der Reihe, ohne die Stunde selbst
  const q = UO.phasenQuellen({ reihen: { r: fx.reihe }, stunden: { r: fx.stunden }, reiheId: 'r', sid: 's01', sprache: 'de' });
  assert.equal(q.length, 1);
  assert.ok(!q[0].stunden.some((x) => x.sid === 's01'));
  assert.ok(q[0].stunden.every((x) => x.phasen.length && x.phasen.every((p) => p.phase && p.name)));
});

// ---- Paket 29: Stunden anlegen, kopieren, archivieren ----
const R29 = () => ({ schemaVersion: 2, titel: 'R', reife: 'skizze', unterthemen: [{ id: 'u1', kurzname: 'A' }, { id: 'u2', kurzname: 'B' }], stunden: ['s01', 's02', 's03'] });
const S29 = () => ({ s01: { titel: 'eins', unterthemaId: 'u1', phasen: [{ id: 'p1' }] }, s02: { titel: 'zwei', unterthemaId: 'u1', phasen: [] }, s03: { titel: 'drei', unterthemaId: 'u2', phasen: [{ id: 'p4' }] } });
test('Paket 29: Stunden-IDs werden nie neu vergeben', () => {
  assert.equal(UO.neueStundenId({}, []), 's01');
  assert.equal(UO.neueStundenId({ stunden: ['s01'], stundenArchiv: [{ id: 's07' }] }, ['s03']), 's08');
  assert.equal(UO.neueStundenId({ stunden: [] }, ['s09']), 's10');
});
test('Paket 29: Minuten aus dem Stundenplan', () => {
  const lk = { wochenraster: [{ wochentag: 'Mo', turnus: 'A', stunde: 3, minuten: 40 }, { wochentag: 'Mo', turnus: 'A', stunde: 4, minuten: 40 }, { wochentag: 'Mi', stunde: 3, minuten: 40 }, { wochentag: 'Mi', stunde: 4, minuten: 40 }, { wochentag: 'Do', stunde: 3, minuten: 40 }] };
  assert.equal(UO.standardMinuten({ gruppe: lk }), 80, 'Mi 80 und Mo (halb) 80 schlagen Do 40');
  const gk = { wochenraster: [{ wochentag: 'Fr', stunde: 1 }, { wochentag: 'Fr', stunde: 2 }] };
  assert.equal(UO.standardMinuten({ gruppe: gk, gruppen: [gk, lk] }), 90, 'erster Block des Tages, auch ohne Minuten im Plan (Leonart, 22.12.2026)');
  assert.equal(UO.standardMinuten({ gruppe: { wochenraster: [{ wochentag: 'Do', stunde: 7 }, { wochentag: 'Do', stunde: 8 }] } }), 80, 'spätere Blöcke 80');
  assert.equal(UO.standardMinuten({ gruppe: gk, gruppen: [gk, lk], stunden: [{ minuten: 80 }] }), 90, 'der Plan geht vor');
  assert.equal(UO.standardMinuten({ gruppe: { wochenraster: [{ wochentag: 'Fr' }] }, stunden: [{ minuten: 90 }, { minuten: 90 }, { minuten: 55 }] }), 90, 'ohne Stundennummer zählt die Reihe');
  assert.equal(UO.standardMinuten({}), 45);
});
test('Paket 29: Grundphasen ergeben genau die Minuten der Stunde und sind gültig', () => {
  for (const m of [5, 40, 45, 55, 80, 90]) assert.equal(UO.phasenMinuten({ phasen: UO.grundPhasen(m) }), m);
  assert.deepEqual(UO.grundPhasen(80, 'en').map((p) => [p.titel, p.minuten]), [['Lead-in', 10], ['Work phase', 60], ['Closing', 10]]);
  const s = UO.neueStunde(' Neu ', 'u1', 80, UO.grundPhasen(80));
  assert.equal(s.titel, 'Neu'); assert.deepEqual(UO.pruefeStunde(s, { reihe: R29() }).filter((m) => m.level === 'fehler'), []);
  assert.deepEqual(UO.stundenTitel('- eins\n\n 1. Weltkrieg \n* zwei'), ['eins', '1. Weltkrieg', 'zwei']);
});
test('Paket 29: Einfügen ans Ende des Unterthemas oder hinter eine Stunde', () => {
  const r = UO.stundenEinfuegen(R29(), S29(), ['s04'], { unterthemaId: 'u1' });
  assert.deepEqual(r.stunden, ['s01', 's02', 's04', 's03']); assert.equal(r.reife, 'rahmen');
  assert.deepEqual(UO.stundenEinfuegen(R29(), S29(), ['s04', 's05'], { unterthemaId: 'u2' }).stunden, ['s01', 's02', 's03', 's04', 's05']);
  assert.deepEqual(UO.stundenEinfuegen(R29(), S29(), ['s04'], { unterthemaId: 'u1', nach: 's01' }).stunden, ['s01', 's04', 's02', 's03']);
  const leer = UO.mitUnterthema({ titel: 'Kite', reife: 'skizze' });
  assert.equal(leer.unterthemen[0].kurzname, 'Kite');
  assert.deepEqual(UO.stundenEinfuegen(leer, {}, ['s01'], { unterthemaId: leer.unterthemen[0].id }).stunden, ['s01']);
  assert.equal(UO.mitUnterthema(R29()).unterthemen.length, 2);
});
test('Paket 29: Die Kopie ist unabhängig', () => {
  const o = { titel: 'x', unterthemaId: 'u1', phasenArchiv: [{ id: 'p9' }], braucht: [{ stundeId: 's01' }], phasen: [{ id: 'p1', variante: 'v3', unterthemaId: 'u1', auftraege: [{ id: 'a1', text: 't' }] }] };
  const k = UO.stundeKopieren(o, { unterthemaId: 'z1', utIds: ['z1'] });
  assert.equal(k.unterthemaId, 'z1'); assert.equal(k.braucht, undefined); assert.equal(k.phasenArchiv, undefined);
  assert.equal(k.phasen[0].variante, undefined); assert.equal(k.phasen[0].unterthemaId, undefined);
  k.phasen[0].auftraege[0].text = 'neu'; assert.equal(o.phasen[0].auftraege[0].text, 't'); assert.equal(o.phasen[0].variante, 'v3');
  assert.equal(UO.stundeKopieren(o, { unterthemaId: 'u1', utIds: ['u1'], gleicheReihe: true }).braucht.length, 1);
});
test('Paket 29: Archivieren und an dieselbe Stelle zurückholen', () => {
  for (const sid of ['s01', 's02', 's03']) {
    const a = UO.stundeArchivieren(R29(), sid, '2026-12-22');
    assert.ok(!a.stunden.includes(sid)); assert.equal(a.stundenArchiv[0].id, sid);
    assert.deepEqual(UO.pruefeReihe(a, { stundenIds: new Set(['s01', 's02', 's03']) }).filter((m) => /stunden/.test(m.pfad)), []);
    const z = UO.stundeZurueck(a, S29(), sid);
    assert.deepEqual(z.reihe.stunden, ['s01', 's02', 's03']); assert.equal(z.reihe.stundenArchiv, undefined);
  }
  const a = UO.stundeArchivieren(R29(), 's03', 'd'); a.unterthemenArchiv = [a.unterthemen.pop()];
  const z = UO.stundeZurueck(a, S29(), 's03');
  assert.equal(z.unterthemaId, 'u2'); assert.equal(z.reihe.unterthemen.length, 2, 'das Unterthema kommt mit zurück'); assert.equal(z.reihe.unterthemenArchiv, undefined);
});
test('Paket 29: Positionen rücken weiter, Prüfung meldet eine Position im Archiv', () => {
  assert.deepEqual(UO.ersatzPosition(R29(), S29(), 's01'), { stundeId: 's02' });
  assert.deepEqual(UO.ersatzPosition(R29(), S29(), 's02'), { stundeId: 's03', phaseId: 'p4' });
  assert.deepEqual(UO.ersatzPosition(R29(), S29(), 's03'), { stundeId: 's02' });
  assert.equal(UO.ersatzPosition({ stunden: ['s01'] }, S29(), 's01'), null);
  const l = { schemaVersion: 2, lerngruppeId: 'g', reiheId: 'r', schuljahr: '2026-27', status: 'laufend', start: '2026-08-10', position: { stundeId: 's02' } };
  assert.equal(UO.pruefeLauf(l, { archiv: () => ['s02'] }).filter((m) => m.level === 'fehler').length, 1);
  assert.equal(UO.pruefeLauf(l, { archiv: () => [] }).filter((m) => m.level === 'fehler').length, 0);
});
test('Paket 29: Eine gelaufene, archivierte Stunde bleibt im Logbuch lesbar', () => {
  const [t] = UO.zuordnen([{ datum: '2026-12-01' }], '2026-12-10', null, { '2026-12-01': { stundeId: 's02' } }, [{ id: 's01' }], [{ id: 's02', titel: 'zwei' }]);
  assert.equal(t.log, 'gelaufen'); assert.equal(t.archiviert, true); assert.equal(t.stunde.titel, 'zwei');
});

// Paket 30: Klassen und Stundenplan
const LG30 = () => ({ schemaVersion: 2, name: 'Leistungskurs Englisch 11', jahrgang: 11, schuljahr: '2026-27', grosseNotenSoll: 2, turnusAnker: '2026-11-02', unsicher: [],
  wochenraster: [{ wochentag: 'Mo', stunde: 3, minuten: 40, turnus: 'A' }, { wochentag: 'Mi', stunde: 3, minuten: 40 }, { wochentag: 'Mi', stunde: 4, minuten: 40 }] });
test('Paket 30: ein neuer Plan ab Datum lässt die Tage davor unverändert', () => {
  const alt = LG30(), neu = UO.planSetzen(alt, '2027-02-01', [{ wochentag: 'Fr', stunde: 1 }, { wochentag: 'Di', stunde: 5, turnus: 'B' }], '2027-02-01');
  assert.deepEqual(alt, LG30(), 'das Original bleibt');
  assert.deepEqual(UO.pruefeLerngruppe(neu, {}), []);
  assert.deepEqual(UO.bloecke(neu, '2026-08-01', '2027-01-31'), UO.bloecke(alt, '2026-08-01', '2027-01-31'));
  assert.deepEqual(UO.bloecke(neu, '2027-02-01', '2027-02-14').map((b) => [b.datum, b.minuten]), [['2027-02-05', 45], ['2027-02-09', 40], ['2027-02-12', 45]]);
  assert.deepEqual(UO.planListe(neu).map((x) => [x.ab, x.bis]), [[null, '2027-01-31'], ['2027-02-01', null]]);
  assert.deepEqual(UO.planSetzen(neu, '2027-02-01', null), alt, 'Plan wieder herausgenommen');
  const dritter = UO.planSetzen(neu, '2027-01-04', [{ wochentag: 'Mo', stunde: 1 }]);
  assert.deepEqual(dritter.stundenplaene.map((x) => x.ab), ['2027-01-04', '2027-02-01']);
  assert.equal(UO.planListe(UO.planSetzen({ schuljahr: '2026-27' }, '2027-02-01', [{ wochentag: 'Mo', stunde: 1 }])).length, 1);
  const alterAnker = UO.planSetzen(alt, null, [{ wochentag: 'Mi', stunde: 3 }]);
  assert.equal(alterAnker.turnusAnker, '2026-11-02', 'spätere Pläne könnten am Anker hängen');
});
test('Paket 30: Prüfung der Stundenpläne', () => {
  const f = (d) => UO.pruefeLerngruppe(d, {}).filter((m) => m.level === 'fehler').map((m) => m.pfad);
  assert.deepEqual(f(Object.assign(LG30(), { stundenplaene: [{ ab: '2027-02-01', wochenraster: [] }, { ab: '2027-02-01', wochenraster: [{ wochentag: 'Sa' }] }, { wochenraster: [] }] })),
    ['stundenplaene[1].ab', 'stundenplaene[1].wochenraster[0].wochentag', 'stundenplaene[2].ab']);
  const ohne = LG30(); delete ohne.turnusAnker; assert.deepEqual(f(ohne), ['turnusAnker']); assert.ok(UO.ankerFehlt(ohne)); assert.ok(!UO.ankerFehlt(LG30()));
  assert.ok(UO.pruefeLerngruppe(Object.assign(LG30(), { stundenplaene: [{ ab: '2027-09-01', wochenraster: [] }] }), {}).some((m) => m.level === 'warnung' && /Schuljahr/.test(m.text)));
});
test('Paket 30: A- und B-Woche, Anker und Kurztext', () => {
  assert.equal(UO.wochenTyp('2026-12-16', '2026-11-02'), 'A'); assert.equal(UO.wochenTyp('2026-12-21', '2026-11-02'), 'B'); assert.equal(UO.wochenTyp('2026-10-26', '2026-11-02'), 'B');
  ['A', 'B'].forEach((x) => assert.equal(UO.wochenTyp('2026-12-23', UO.ankerAus('2026-12-23', x)), x));
  assert.deepEqual(UO.rasterText(LG30().wochenraster), ['Mo (A-Woche) 3. Stunde', 'Mi 3./4. Stunde']);
  assert.deepEqual(UO.rasterText([{ wochentag: 'Do' }]), ['Do']);
});
test('Paket 30: Gruppe ins nächste Schuljahr', () => {
  const g = UO.planSetzen(LG30(), '2027-02-01', [{ wochentag: 'Fr', stunde: 1 }]);
  const n = UO.gruppeWeiter(g, 'lk11', false);
  assert.deepEqual([n.name, n.jahrgang, n.schuljahr, n.vorgaenger, n.grosseNotenSoll, n.wochenraster], ['Leistungskurs Englisch 12', 12, '2027-28', 'lk11', 2, undefined]);
  assert.deepEqual(UO.gruppeWeiter(g, 'lk11', true).wochenraster, [{ wochentag: 'Fr', stunde: 1 }], 'der zuletzt gültige Plan');
  assert.equal(UO.gruppeWeiter({ name: 'Klasse 7a', jahrgang: 7, schuljahr: '2099-00' }, 'x').name, 'Klasse 8a');
  assert.equal(UO.gruppeWeiter({ name: 'AG 5/6', jahrgang: '5/6', schuljahr: '2026-27' }, 'x').name, 'AG 5/6');
});

// ---- Paket 31: Hausaufgabe und Merkzettel ----
const T31 = (...d) => d.map((x) => ({ datum: x, status: 'normal' }));
const HA31 = (x) => Object.assign({ laufId: 'l1', datum: '2026-12-16', stundeId: 's07', hausaufgabe: { text: 'Read p. 3' }, merkzettel: { text: 'Kopien mitbringen' } }, x);
test('Paket 31: ohne Datum gilt der nächste Unterrichtstag, Ausfall schiebt weiter', () => {
  const u = (tage, logs) => UO.unterrichtstage(tage, logs);
  const tage = T31('2026-12-16', '2026-12-17', '2027-01-06', '2027-01-07');
  assert.equal(UO.faelligAm('2026-12-16', null, u(tage, [])), '2026-12-17');
  assert.equal(UO.faelligAm('2026-12-16', null, u(tage, [{ datum: '2026-12-17', ausgefallen: true }])), '2027-01-06', 'Ausfall im Logbuch');
  tage[1].status = 'ausfall'; assert.equal(UO.faelligAm('2026-12-16', null, u(tage, [])), '2027-01-06', 'Ausfall im Kalender');
  assert.equal(UO.faelligAm('2026-12-16', '2027-01-07', u(tage, [])), '2027-01-07', 'eigene Fälligkeit');
  assert.equal(UO.faelligAm('2026-12-16', '2027-01-04', u(tage, [])), '2027-01-06', 'neuer Stundenplan: der nächste Unterrichtstag zählt');
  assert.equal(UO.faelligAm('2026-12-16', null, u(tage, [{ datum: '2026-12-18', stundeId: 's08' }])), '2026-12-18', 'Vertretungsstunde außer der Reihe');
  assert.equal(UO.faelligAm('2027-01-07', null, u(tage, [])), null);
});
test('Paket 31: mitgebracht, abgehakt und liegen geblieben', () => {
  const utage = ['2026-12-16', '2026-12-17', '2027-01-06', '2027-01-07'], m = (e, stichtag, o) => UO.mitgebracht(Object.assign({ eintraege: [e], utage, stichtag }, o)).map((x) => x.art);
  assert.deepEqual(m(HA31(), '2026-12-17'), ['hausaufgabe', 'merkzettel']);
  assert.deepEqual(m(HA31(), '2026-12-16'), [], 'nicht am selben Tag');
  assert.deepEqual(m(HA31(), '2027-01-06'), ['hausaufgabe', 'merkzettel'], 'offen bleibt stehen');
  const e = HA31({ hausaufgabe: { text: 'x', besprochen: '2026-12-17' } });
  assert.deepEqual(m(e, '2026-12-17'), ['hausaufgabe', 'merkzettel'], 'heute abgehakt bleibt heute sichtbar');
  assert.deepEqual(m(e, '2027-01-06'), ['merkzettel']);
  assert.deepEqual(m(e, '2026-12-17', { heute: '2027-01-06', genau: true }), ['hausaufgabe', 'merkzettel']);
  assert.deepEqual(m(HA31({ hausaufgabe: { text: 'x', bis: '2027-01-07' } }), '2026-12-17'), ['merkzettel']);
  assert.deepEqual(m(HA31({ stundeId: undefined, ausgefallen: true }), '2026-12-17'), ['hausaufgabe', 'merkzettel'], 'Hausaufgabe trotz Ausfall');
});
test('Paket 31: Texte setzen, Haken und fremde Felder bleiben', () => {
  const d = { notiz: 'n', hausaufgabe: { text: 'a', bis: '2027-01-07', besprochen: '2027-01-07' }, merkzettel: { text: 'm' } };
  assert.deepEqual(UO.setzeMitnahme(d, { hausaufgabe: { text: ' b ', bis: null }, merkzettel: ' ' }), { notiz: 'n', hausaufgabe: { text: 'b', besprochen: '2027-01-07' } });
  assert.deepEqual(UO.setzeMitnahme(d, {}), d);
  assert.deepEqual(UO.setzeMitnahme(null, { hausaufgabe: { text: '' }, merkzettel: 'x' }), { merkzettel: { text: 'x' } });
});
test('Paket 31: Prüfung von Logbuch und Stunde', () => {
  const f = (d) => UO.pruefeLogbuch(Object.assign({ schemaVersion: 2, datum: '2026-12-16', stundeId: 's07' }, d), {}).map((m) => m.level + ' ' + m.pfad);
  assert.deepEqual(f({ hausaufgabe: { text: 'x', bis: '2026-12-17', besprochen: '2026-12-17' }, merkzettel: { text: 'y' } }), []);
  assert.deepEqual(f({ hausaufgabe: 'x', merkzettel: { text: '' } }), ['fehler hausaufgabe', 'fehler merkzettel']);
  assert.deepEqual(f({ hausaufgabe: { text: 'x', bis: '2026-12-16' } }), ['warnung hausaufgabe.bis']);
  const s = { schemaVersion: 2, titel: 'T', unterthemaId: 'u', tagesziel: 'z', minuten: 80, phasen: [] };
  assert.deepEqual(UO.pruefeStunde(Object.assign({ hausaufgabe: { text: 'x' } }, s), {}).filter((m) => m.level === 'fehler'), []);
  assert.ok(UO.pruefeStunde(Object.assign({ hausaufgabe: 'x' }, s), {}).some((m) => m.pfad === 'hausaufgabe'));
  assert.deepEqual(UO.bereinigeStunde(Object.assign({ hausaufgabe: { text: '  x ' } }, s)).hausaufgabe, { text: 'x' });
  assert.equal(UO.bereinigeStunde(Object.assign({ hausaufgabe: { text: ' ' } }, s)).hausaufgabe, undefined);
});

// ---- Paket 16: Kalender und Verlaufsplan ----
const TAG16 = (datum, status) => ({ datum, wochentag: '', stunden: [], bloecke: [], minuten: 80, status: status || 'normal' });
test('Paket 16: eigene Termine gelten nur für ihre Gruppen und fragen nicht nach', () => {
  const lg = { wochenraster: [{ wochentag: 'Do', stunde: 1 }] }, bl = () => UO.bloecke(lg, '2026-12-14', '2026-12-31');
  const e = (x) => Object.assign({ uid: 'e1', von: '2026-12-17', bis: '2026-12-17', titel: 'Exkursion', art: 'frei', eigen: true }, x);
  const st = (ev, gruppe) => UO.tagGruppen(UO.bewerte(bl(), { ereignisse: [ev], feiertage: new Map(), jahrgang: 11, gruppe, entscheidungen: {} })).map((t) => t.status);
  assert.equal(st(e({ gruppen: ['englisch/a'] }), 'englisch/a')[0], 'ausfall');
  assert.equal(st(e({ gruppen: ['englisch/a'] }), 'englisch/b')[0], 'normal');
  assert.equal(st(e(), 'englisch/b')[0], 'ausfall');
  assert.equal(st(e({ art: 'verkuerzt', minuten: 30 }), 'x')[0], 'verkuerzt');
  assert.equal(st(e({ art: 'sonstiges' }), 'x')[0], 'normal');
  assert.equal(UO.betroffeneEreignisse(UO.bewerte(bl(), { ereignisse: [e({ art: 'sonstiges' })], feiertage: new Map(), jahrgang: 11, entscheidungen: {} }), {}).length, 0);
});
test('Paket 16: Verlaufsplan füllt laufende, dann geplante Reihen und schiebt bei Ausfall', () => {
  const d = ['2026-12-10', '2026-12-16', '2026-12-17', '2027-01-06', '2027-01-07', '2027-01-13'], heute = '2026-12-16';
  const laeufe = [{ id: 'b', status: 'geplant', start: '2027-01-07', titel: 'B', geplant: 1 }, { id: 'a', status: 'laufend', ende: '2026-12-17', titel: 'A', liste: [{ id: 's1' }, { id: 's2' }, { id: 's3' }], pos: 1, logs: { '2026-12-10': { stundeId: 's1' } } }];
  const kurz = (r) => r.tage.map((t) => (t.laufId || '-') + (t.stunde ? ':' + t.stunde.id : ''));
  const v = UO.verlaufsplan({ tage: d.map((x) => TAG16(x)), heute, laeufe });
  assert.deepEqual(kurz(v), ['a:s1', 'a:s2', 'a:s3', '-', 'b', '-']); assert.equal(v.laeufe.a.fertig, '2026-12-17'); assert.equal(v.laeufe.a.zuSpaet, 0);
  const w = UO.verlaufsplan({ tage: d.map((x) => TAG16(x, x === '2026-12-17' ? 'ausfall' : null)), heute, laeufe });
  assert.deepEqual(kurz(w), ['a:s1', 'a:s2', '-', 'a:s3', 'b', '-']); assert.equal(w.laeufe.a.fertig, '2027-01-06'); assert.equal(w.laeufe.a.zuSpaet, 1);
  const k = UO.verlaufsplan({ tage: [TAG16('2026-12-16')], heute, laeufe }); assert.equal(k.laeufe.a.ohneTag, 1);
});
test('Paket 16: Prüfung eigener Termine', () => {
  const f = (e, x) => UO.pruefeEigenKalender(Object.assign({ schemaVersion: 2, schuljahr: '2026-27', ereignisse: [Object.assign({ uid: 'a', von: '2026-12-17', bis: '2026-12-17', titel: 'T', art: 'frei' }, e)] }, x), {}).filter((m) => m.level === 'fehler').map((m) => m.pfad);
  assert.deepEqual(f({}), []); assert.deepEqual(f({ bis: '2026-12-01' }), ['ereignisse[0].bis']); assert.deepEqual(f({ art: 'klausur', titel: '' }), ['ereignisse[0].titel', 'ereignisse[0].art']); assert.deepEqual(f({}, { schuljahr: 'x' }), ['schuljahr']);
});
// ---- Paket 32: PDF und Sicherung ----
const lat = (u) => Buffer.from(u).toString('latin1');
test('Paket 32: PDF ist gültig aufgebaut, Umlaute und Klammern stimmen, Notizen nur auf Wunsch', () => {
  const s = { titel: 'Öffnen (mit \\ und „Zitat“) 🙂', tagesziel: 'Größe → Maß', minuten: 45, notizPrivat: 'GEHEIM', phasen: [{ id: 'p1', titel: 'Einstieg', minuten: 10, gedanken: 'GEDANKE', auftraege: [{ id: 'a1', ebene: 1, text: 'Lies.', erwartungshorizont: 'ERWARTET' }] }] };
  const p = (o) => lat(UO.stundenPdf(Object.assign({ stunde: s, sprache: 'de', datum: '2026-12-16' }, o)).daten), a = p({}), n = p({ notizen: true, erwartung: false });
  assert.ok(a.startsWith('%PDF-1.4') && a.endsWith('%%EOF\n')); assert.ok(/^[\x00-\x7f]*$/.test(a), 'nur ASCII');
  const xref = Number(a.match(/startxref\n(\d+)/)[1]); assert.ok(a.slice(xref).startsWith('xref'));
  [...a.slice(xref).matchAll(/^(\d{10}) 00000 n /gm)].forEach((m, i) => assert.ok(a.slice(Number(m[1])).startsWith((i + 1) + ' 0 obj')));
  [...a.matchAll(/\/Length (\d+) >>\nstream\n/g)].forEach((m) => assert.equal(a.slice(m.index + m[0].length + Number(m[1])).slice(0, 10), '\nendstream'));
  assert.ok(a.includes('(\\326ffnen \\(mit \\\\ und \\204Zitat\\223\\))')); assert.ok(a.includes('(Gr\\366\\337e -> Ma\\337)'));
  assert.ok(a.includes('ERWARTET') && !a.includes('GEHEIM') && !a.includes('GEDANKE')); assert.ok(!n.includes('ERWARTET') && n.includes('GEHEIM') && n.includes('GEDANKE'));
});
test('Paket 32: lange Stunden laufen weiter, nichts geht verloren', () => {
  const s = { titel: 'Lang', phasen: Array.from({ length: 30 }, (_, i) => ({ id: 'p' + i, titel: 'Phase' + i + 'X', minuten: 5, auftraege: Array.from({ length: 4 }, (_, j) => ({ id: 'a' + j, text: 'Auftrag'.repeat(30) + ' ENDE' + i + 'x' + j + 'Y', erwartungshorizont: 'viel Text '.repeat(20) })) })) };
  const r = UO.stundenPdf({ stunde: s, sprache: 'de' }), t = lat(r.daten); assert.ok(r.seiten > 2); assert.equal((t.match(/\/Type \/Page /g) || []).length, r.seiten);
  for (let i = 0; i < 30; i += 1) { assert.ok(t.includes('Phase' + i + 'X')); for (let j = 0; j < 4; j += 1) assert.ok(t.includes('ENDE' + i + 'x' + j + 'Y')); }
  assert.ok(UO.stundenPdf({ stunde: {}, sprache: 'en' }).seiten === 1); assert.equal(UO.dateiName('a/b: "c"?'), 'a b c');
});
test('Paket 32: Sicherung liest nur bekannte Pfade und vergleicht', () => {
  const dok = { 'faecher/e': { a: 1 }, 'faecher/e/reihen/r/stunden/s1/varianten/p1-v1': { b: 1 }, 'kalendereigen/2026-27': { c: 1 } };
  const s = UO.leseSicherung(JSON.stringify(UO.baueSicherung(Object.assign({ 'live/tafel': {}, 'faecher/../x': {}, 'faecher/constructor/toString/x': {} }, dok))));
  assert.deepEqual(s.dokumente, dok); assert.equal(s.unbekannt.length, 3);
  assert.deepEqual(UO.vergleicheSicherung({ 'faecher/e': { a: 1 }, 'kalendereigen/2026-27': { c: 2 }, 'faecher/x': {} }, s.dokumente), { neu: ['faecher/e/reihen/r/stunden/s1/varianten/p1-v1'], anders: ['kalendereigen/2026-27'], gleich: 1, nurHier: 1 });
  ['x', '{}', JSON.stringify({ art: 'unterrichtsorganizer-sicherung', version: 2, dokumente: dok })].forEach((t) => assert.ok(UO.leseSicherung(t).fehler));
});
test('Paket 38: Bilder in der Sicherung, Kennungen sammeln und tauschen', () => {
  const s1 = { phasen: [{ folien: [{ inhalt: { assetId: 'a1' } }, { inhalt: { assetId: 'b_2-x' } }, { inhalt: { assetId: '../weg' } }, { inhalt: { assetId: '' } }] }], assetId: 5 };
  assert.deepEqual(UO.bildIds({ x: s1, y: { dokument: s1 } }), ['a1', 'b_2-x']);
  const n = UO.bildIdsTauschen(s1, { a1: 'neu' }); assert.equal(n.phasen[0].folien[0].inhalt.assetId, 'neu'); assert.equal(n.phasen[0].folien[1].inhalt.assetId, 'b_2-x'); assert.equal(s1.phasen[0].folien[0].inhalt.assetId, 'a1', 'das Original bleibt');
  assert.equal(UO.bildIdsTauschen({ assetId: 'constructor' }, {}).assetId, 'constructor');
  const dok = { 'faecher/e': { a: 1 } }, bilder = { a1: { typ: 'image/png', daten: 'AAAA', weg: 'direkt' }, 'x/y': { typ: 'image/png', daten: 'AAAA' }, html: { typ: 'text/html', daten: 'AAAA' }, krumm: { typ: 'image/png', daten: 'A!' } };
  assert.deepEqual(UO.leseSicherung(JSON.stringify(UO.baueSicherung(dok, null, bilder))).bilder, { a1: { typ: 'image/png', daten: 'AAAA' } });
  assert.equal('bilder' in UO.baueSicherung(dok, null, {}), false); assert.deepEqual(UO.leseSicherung(JSON.stringify(UO.baueSicherung(dok))).bilder, {}, 'alte Dateien ohne Bilder gehen weiter');
  const p = 'faecher/e/reihen/r/stunden/s1'; assert.deepEqual(UO.vergleicheSicherung({ [p]: s1, 'faecher/e': { a: 1 } }, { [p]: s1, 'faecher/e': { a: 1 } }, ['a1']), { neu: [], anders: [], nurBild: [p], gleich: 1, nurHier: 0 });
});
test('Paket 26 E: Zufallsgruppen gehen bei 2 bis 35 auf, jede Nummer genau einmal', () => {
  for (let n = 2; n <= 35; n += 1) for (const g of [2, 3]) {
    const l = UO.zufallsgruppen(n, g), alle = l.flat(); assert.deepEqual(alle.slice().sort((a, b) => a - b), Array.from({ length: n }, (_, i) => i + 1), n + ' zu ' + g);
    const andere = l.filter((x) => x.length !== g); assert.ok(andere.length <= 1, n + ' zu ' + g + ': höchstens eine angepasste Gruppe'); assert.ok(l.every((x) => x.length >= 2), 'niemand ist allein');
    if (g === 2) assert.equal(andere.length, n % 2 ? 1 : 0);
  }
  assert.deepEqual(UO.zufallsgruppen(15, 2).map((x) => x.length).sort(), [2, 2, 2, 2, 2, 2, 3]); assert.deepEqual(UO.zufallsgruppen(15, 3).map((x) => x.length), [3, 3, 3, 3, 3]);
  [1, 36, 0, -3, 2.5, NaN, 'x', null, undefined].forEach((x) => assert.equal(UO.zufallsgruppen(x, 2), null)); assert.equal(UO.zufallsgruppen('15', 2).length, 7, 'Text aus dem Feld');
  // Gleichmäßig gemischt: über viele Würfe trifft jede Nummer jede andere
  const paare = new Set(); for (let i = 0; i < 400; i += 1) UO.zufallsgruppen(6, 2).forEach((x) => paare.add(x.join('-'))); assert.equal(paare.size, 15);
});
// ---- Paket 44: Blatt für Fehlende ----
test('Paket 44: auf dem Blatt für Fehlende steht kein Lehrerfeld, auch kein unbekanntes', () => {
  // Jedes Feld für Leonart trägt GEHEIM, jedes für die Klasse SICHTBAR.
  const s = { titel: 'SICHTBAR1', frage: 'SICHTBAR2', tagesziel: 'GEHEIM', minuten: 45, notizPrivat: 'GEHEIM', unsicher: ['GEHEIM'], quelle: 'GEHEIM', neuesFeld: 'GEHEIM', merkzettel: { text: 'GEHEIM' }, vorbereitung: [{ id: 'v1', text: 'GEHEIM' }], aufbau: { vorlage: 'reihen', text: 'GEHEIM' }, braucht: [{ stundeId: 's1', text: 'GEHEIM' }],
    hausaufgabe: { text: 'SICHTBAR3', notiz: 'GEHEIM' }, phasenArchiv: [{ id: 'p9', titel: 'GEHEIM', auftraege: [{ id: 'a9', text: 'GEHEIM' }] }],
    phasen: [{ id: 'p1', titel: 'SICHTBAR4', sozialform: 'GEHEIM', minuten: 10, material: ['SICHTBAR5'], differenzierung: 'GEHEIM', vertiefung: 'GEHEIM', gedanken: 'GEHEIM', notizPrivat: 'GEHEIM', diskussionsfragen: ['GEHEIM'], herkunft: { reiheId: 'r', stundeId: 's', phaseId: 'p', stunde: 'GEHEIM' }, neuesFeld: 'GEHEIM',
      auftraege: [{ id: 'a1', ebene: 1, text: 'SICHTBAR6', unterpunkte: ['SICHTBAR7'], erwartungshorizont: 'GEHEIM', erwartungshorizontKurz: 'GEHEIM', hilfe: 'GEHEIM', experte: 'GEHEIM', neuesFeld: 'GEHEIM', kasten: { art: 'hilfe', titel: 'SICHTBAR8', text: 'SICHTBAR9', notiz: 'GEHEIM' } }],
      folien: [{ id: 'f1', typ: 'tps', inhalt: { schritte: [{ name: 'Think', text: 'SICHTBAR10' }], sprachhilfen: ['SICHTBAR11'], notiz: 'GEHEIM' } }, { id: 'f2', typ: 'tps', aus: true, inhalt: { schritte: [{ name: 'Think', text: 'GEHEIM' }] } }] },
      { id: 'p2', titel: 'GEHEIM ohne Auftrag', minuten: 5, auftraege: [], gedanken: 'GEHEIM' }] };
  for (const sprache of ['de', 'en']) {
    const t = lat(UO.stundenPdf({ stunde: s, reihe: { titel: 'Reihe', leitfrage: 'GEHEIM', ziele: ['GEHEIM'] }, fach: 'Fach', kurs: 'GEHEIM Kurs', sprache, datum: '2026-12-16', schueler: true, erwartung: true, notizen: true }).daten);
    assert.ok(!t.includes('GEHEIM'), sprache); for (let i = 1; i <= 11; i += 1) assert.match(t, new RegExp('SICHTBAR' + i + '\\b'), sprache + ' ' + i);
    assert.ok(t.includes(sprache === 'en' ? 'Homework:' : 'Hausaufgabe:')); assert.ok(!/Name|_{4}/.test(t), 'kein Feld für einen Namen');
  }
  // Gegenprobe: Dieselbe Stunde für Leonart enthält die Felder, der Test sucht also an der richtigen Stelle
  assert.ok(lat(UO.stundenPdf({ stunde: s, sprache: 'de', notizen: true }).daten).includes('GEHEIM'));
});
test('Paket 44: Hausaufgabe aus dem Logbuch geht vor, leere Stunde bricht nicht', () => {
  const s = { titel: 'T', hausaufgabe: { text: 'geplant' }, phasen: [] };
  assert.deepEqual([UO.schuelerBlatt(s, {}).hausaufgabe, UO.schuelerBlatt(s, { hausaufgabe: { text: 'wirklich', bis: '2026-12-18' } }).hausaufgabe, UO.schuelerBlatt(s, { hausaufgabe: { text: ' ' } }).hausaufgabe], ['geplant', 'wirklich', 'geplant']);
  assert.ok(lat(UO.stundenPdf({ stunde: s, sprache: 'de', schueler: true, hausaufgabe: { text: 'wirklich', bis: '2026-12-18' } }).daten).includes('bis 18.12.2026'));
  assert.equal(UO.stundenPdf({ stunde: {}, sprache: 'en', schueler: true }).seiten, 1); assert.equal(UO.stundenPdf({ stunde: null, sprache: 'de', schueler: true }).seiten, 1);
  const lang = { titel: 'L', phasen: Array.from({ length: 25 }, (_, i) => ({ id: 'p' + i, titel: 'P' + i + 'X', auftraege: Array.from({ length: 3 }, (_, j) => ({ id: 'a' + j, text: 'Auftrag '.repeat(20) + 'E' + i + 'x' + j + 'Y' })) })) }, t = lat(UO.stundenPdf({ stunde: lang, sprache: 'de', schueler: true }).daten);
  for (let i = 0; i < 25; i += 1) for (let j = 0; j < 3; j += 1) assert.ok(t.includes('E' + i + 'x' + j + 'Y'));
});
// ---- Paket 33: Suche ----
test('Paket 33: Suche über alle Arten, Umlaute egal, Titel zuerst', () => {
  const st = (t, x) => Object.assign({ titel: t, phasen: [] }, x);
  const i = UO.suchIndex({ faecher: { e: { name: 'Englisch' } }, reihen: { e: { r: { titel: 'Reihe', stunden: ['s1', 's2'] } } }, stunden: { 'e/r': { s1: st('Anderes', { tagesziel: 'Größe verstehen' }), s2: st('Große Frage', { phasen: [{ id: 'p', material: ['Foto der Größe'], auftraege: [{ id: 'a', text: 'Nenne die Grösse' }], folien: [{ id: 'f', typ: 'bild', inhalt: { titel: 'Bild', assetId: 'grossasset' } }] }] }) } }, termine: { e: { t: { titel: 'Test Größe', datum: '2026-12-17', typ: 'klausur' } } }, eigen: {} });
  const g = UO.suche(i, 'gross'); assert.deepEqual(g.map((x) => x.art), ['stunde', 'auftrag', 'material', 'termin'], 'die Folie zählt nicht, nur weil ihre Stunde so heißt'); assert.equal(UO.suche(i, 'bild grosse')[0].art, 'folie');
  assert.deepEqual(g[0].treffer.map((x) => x.titel), ['Große Frage', 'Anderes']); assert.deepEqual(UO.suche(i, 'grossasset'), []); assert.deepEqual(UO.suche(i, 'g'), []); assert.equal(UO.suche(i, 'foto grösse')[0].art, 'material');
});
test('Paket 42: Suche findet Logbuch und Stunden, die nicht in der Reihe stehen', () => {
  const st = (t, x) => Object.assign({ titel: t, phasen: [] }, x);
  const o = { faecher: { e: { name: 'Englisch' } }, lerngruppen: { e: { g: { name: 'Gruppe', jahrgang: 9 } } }, laeufe: { e: { l: { lerngruppeId: 'g', reiheId: 'r' }, alt: { lerngruppeId: 'weg', reiheId: 'weg' } } },
    reihen: { e: { r: { titel: 'Reihe', stunden: ['s1'], stundenArchiv: [{ id: 's2', nach: 's1' }] } } },
    stunden: { 'e/r': { s1: st('Eins', { tagesziel: 'Kiwi' }), s2: st('Zwei', { tagesziel: 'Papaya', phasen: [{ id: 'p', material: ['Mango'], auftraege: [{ id: 'a', text: 'Kiwi schälen' }] }] }) } },
    logbuch: { e: { l: { '2026-12-02': { stundeId: 's1', notiz: 'Quitte war zu schwer', hausaufgabe: { text: 'Kiwi malen' }, merkzettel: { text: 'Quitte mitbringen' } }, '2026-12-09': { ausgefallen: true, notiz: 'Quitte krank' }, kaputt: { notiz: 'Quitte' } }, alt: { '2025-10-01': { stundeId: 'x', notiz: 'Quitte alt' }, '2025-10-02': null } } } };
  const i = UO.suchIndex(o), q = UO.suche(i, 'quitte');
  assert.deepEqual(q.map((x) => [x.art, x.treffer.length]), [['logbuch', 4]], 'das Wort steht nur im Logbuch');
  assert.deepEqual(q[0].treffer.map((x) => [x.ziel.datum, x.ziel.lauf, x.ziel.feld]), [['2026-12-09', 'l', 'notiz'], ['2026-12-02', 'l', 'notiz'], ['2026-12-02', 'l', 'merk'], ['2025-10-01', 'alt', 'notiz']], 'das Neueste zuerst, auch ohne Lerngruppe');
  assert.match(q[0].treffer[2].ort, /^Merkzettel · 02\.12\.2026 · Englisch · .*Eins$/); assert.match(q[0].treffer[0].ort, /ausgefallen/);
  assert.equal(UO.suche(i, 'hausaufgabe kiwi')[0].treffer[0].ziel.feld, 'ha');
  const p = UO.suche(i, 'papaya'); assert.deepEqual(p[0].treffer[0].ziel, { f: 'e', r: 'r', s: 's2', archiv: true }, 'das Wort steht nur im Archiv'); assert.match(p[0].treffer[0].ort, /Nicht in der Reihe$/);
  assert.match(UO.suche(i, 'mango')[0].treffer[0].ort, /Zwei · Nicht in der Reihe$/); assert.equal(UO.suche(i, 'eins')[0].treffer[0].ziel.archiv, undefined);
  assert.ok(UO.suchIndex({}).length === 0 && UO.suchIndex({ reihen: { e: { r: {} } }, logbuch: { e: { l: null } } }).length === 1);
});
// ---- Paket 23: Nachbereitung ----
test('Paket 23: Abweichung wird neue Variante, die alte bleibt', () => {
  const s = { schemaVersion: 2, titel: 'T', tagesziel: 'z', unterthemaId: 'u', minuten: 10, phasen: [{ id: 'p1', titel: 'P', minuten: 5, sozialform: 'Plenum', auftraege: [{ id: 'a1', ebene: 1, text: 'alt' }] }, { id: 'p2', titel: 'Q', minuten: 5, sozialform: 'Plenum', auftraege: [{ id: 'a2', ebene: 1, text: 'bleibt' }] }] };
  const log = { abgeschlossen: true, nachbereitet: false, abweichungen: [{ ziel: { typ: 'auftrag', id: 'a1' }, neu: 'neu' }, { ziel: { typ: 'auftrag', id: 'weg' }, neu: 'x' }], auftraege: { a2: 'offen', a1: 'erledigt' }, notiz: ' n ' };
  const n = UO.nachbereitung(log, s); assert.deepEqual(n.abweichungen.map((x) => [x.alt, x.neu]), [['alt', 'neu']]); assert.deepEqual(n.offen, [{ key: 'a2', text: 'bleibt' }]); assert.ok(n.etwas && n.dringend);
  assert.equal(UO.nachbereitung(Object.assign({}, log, { nachbereitet: true }), s).etwas, false); assert.equal(UO.nachbereitung({ stundeId: 's' }, s).etwas, false);
  const v = UO.uebernehme({ stunde: s, abweichungen: n.abweichungen, notiz: 'n', datum: '2026-12-16', docs: [], zeit: new Date() });
  assert.equal(v.stunde.phasen[0].variante, 'v2'); assert.equal(v.stunde.phasen[0].auftraege[0].text, 'neu'); assert.equal(v.stunde.phasen[1].variante, undefined); assert.equal(v.stunde.notizPrivat, '16.12.2026: n');
  assert.deepEqual(v.schreiben.map((x) => [x.doc.phaseId, x.doc.variante, x.doc.phase.auftraege[0].text]), [['p1', 'v1', 'alt'], ['p1', 'v2', 'neu']]); assert.equal(s.phasen[0].auftraege[0].text, 'alt');
});
test('Tabelle: Spalten und Zeilen dazu und weg, Größe des Merkkastens (Kommentar 30.12.2026)', () => {
  const i = { kopf: ['A', 'B'], zeilen: [['1', '2'], ['3']] };
  UO.tabelleGroesse(i, 1, 0);
  assert.deepEqual(i, { kopf: ['A', 'B', ''], zeilen: [['1', '2', ''], ['3', '', '']] });
  UO.tabelleGroesse(i, -1, 1);
  assert.deepEqual(i, { kopf: ['A', 'B'], zeilen: [['1', '2'], ['3', ''], ['', '']] });
  UO.tabelleGroesse(i, 0, -1); UO.tabelleGroesse(i, 0, -1); UO.tabelleGroesse(i, 0, -1);
  assert.equal(i.zeilen.length, 1, 'eine Zeile bleibt');
  UO.tabelleGroesse(i, -1, 0); UO.tabelleGroesse(i, -1, 0);
  assert.deepEqual(i, { kopf: ['A'], zeilen: [['1']] }, 'eine Spalte bleibt');
  for (let k = 0; k < 20; k++) UO.tabelleGroesse(i, 1, 1);
  assert.equal(UO.tabelleSpalten(i), UO.TABELLE_MAX.spalten); assert.equal(i.zeilen.length, UO.TABELLE_MAX.zeilen);
  const ohneKopf = UO.tabelleGroesse({ zeilen: [['x']] }, 1, 0);
  assert.deepEqual(ohneKopf, { zeilen: [['x', '']] }, 'keine Kopfzeile dazuerfunden');
  const gross = { kopf: Array(8).fill('k'), zeilen: [Array(8).fill('')] };
  UO.tabelleGroesse(gross, 1, 0); assert.equal(gross.kopf.length, 8, 'größer als die Grenze bleibt, wird aber nicht gekürzt');
  assert.equal(UO.folieInhalt({ typ: 'merk', inhalt: { text: 't', groesse: 'gross' } }, {}).groesse, 'gross');
  assert.equal('groesse' in UO.folieInhalt({ typ: 'merk', inhalt: { text: 't', groesse: 'riesig' } }, {}), false);
});
test('Jede neue Folie lässt sich sofort speichern, auch leer', () => {
  for (const t of UO.FOLIENTYPEN.filter((x) => x.id !== 'aufgaben')) {   // eine zweite bietet die App nicht an
    const s = klon(fx.stunden.s01);
    const n = UO.neueFolie(s, t.id, 'de');
    UO.setzeFolienFolge(s.phasen[0], UO.folienFolge(s.phasen[0]).concat([Object.assign({ inhalt: {} }, n)]));
    assert.deepEqual(UO.pruefeStunde(UO.bereinigeStunde(s), { reihe: fx.reihe }).filter((m) => m.level === 'fehler'), [], t.id);
  }
});
test('Anfassen auf der Folie: Lage, Zuschnitt, Drehen und Spiegeln (30.12.2026)', () => {
  assert.equal(UO.lageDaten({ x: 0, y: 0, s: 1 }), null, 'am alten Platz wird nichts gespeichert');
  assert.equal(UO.lageDaten('quatsch'), null);
  assert.deepEqual(UO.lageDaten({ x: 12.345, y: -500, s: 9 }), { x: 12.3, y: -100, s: 3 });
  assert.deepEqual(UO.zuschnittDaten({ l: 0.9, r: 0.9 }), { l: 0.9, t: 0, r: 0.05, b: 0 }, 'ein Zwanzigstel bleibt');
  const i = { zuschnitt: { l: 0.1, t: 0.2, r: 0.3, b: 0.4 } };
  UO.bildDrehen(i, 1);
  assert.deepEqual(i, { dreh: 1, zuschnitt: { l: 0.4, t: 0.1, r: 0.2, b: 0.3 } }, 'links wird oben');
  UO.bildDrehen(i, -1);
  assert.deepEqual(i, { zuschnitt: { l: 0.1, t: 0.2, r: 0.3, b: 0.4 } });
  UO.bildSpiegeln(i); UO.bildDrehen(i, 1);
  assert.equal(i.dreh, 3, 'gespiegelt dreht die Zahl andersherum, das Bild im Uhrzeigersinn');
  UO.bildSpiegeln(i); assert.equal('spiegel' in i, false);
  const bild = UO.folieInhalt({ typ: 'bild', inhalt: { assetId: 'a1', dreh: 7, hell: 80, seite: -1, lage: { s: 2 } } }, {});
  assert.deepEqual([bild.dreh, bild.hell, bild.seite, bild.lage], [undefined, 50, undefined, { x: 0, y: 0, s: 2 }]);
  const tab = UO.folieInhalt({ typ: 'tabelle', inhalt: { zeilen: [['a']], lage: { x: 3 } } }, {});
  assert.deepEqual(tab.lage, { x: 3, y: 0, s: 1 });
  const box = UO.folieInhalt({ typ: 'box', inhalt: { boxen: [{ art: 'info', text: '' }, { art: 'hilfe', text: 'T', lage: { y: 4 } }] } }, {});
  assert.deepEqual([box.boxen[0].nr, box.boxen[0].lage], [1, { x: 0, y: 4, s: 1 }], 'leere Kästen zählen bei der Nummer mit');
});
// ---- Paket 19: Bausteine und fertige Verläufe ----
test('Paket 19: jeder Verlauf ergibt in jeder Länge und Sprache eine gültige Stunde mit Exit Ticket', () => {
  for (const v of UO.VERLAEUFE) for (const sp of ['de', 'en']) {
    assert.equal(v.entwurf, true, 'noch nicht von Leonart geprüft'); assert.equal(v.phasen.de.length, v.phasen.en.length);
    assert.equal(v.phasen[sp].reduce((a, p) => a + p.minuten, 0), 80, v.id + ' ist für 80 Minuten gerechnet');
    assert.deepEqual(v.phasen.de.map((p) => [p.minuten, p.sozialform, p.phasentyp, p.auftraege.length]), v.phasen.en.map((p) => [p.minuten, p.sozialform, p.phasentyp, p.auftraege.length]), v.id + ': beide Sprachen gleich gebaut');
    for (const m of [90, 80, 45, 40, 43, 30, 12]) {
      const s = UO.neueStunde('T', 'u1', m, UO.verlaufPhasen(v.id, m, sp)); s.tagesziel = 'Z';
      const l = UO.pruefeStunde(s, { sprache: sp });
      assert.deepEqual(l.filter((x) => m % 5 || m < 30 ? x.level === 'fehler' : true), [], v.id + ' ' + sp + ' ' + m); assert.equal(UO.phasenMinuten(s), m); assert.ok(UO.hatExitTicket(s));
      if (m === 80) assert.deepEqual(s.phasen.map((p) => p.minuten), v.phasen[sp].map((p) => p.minuten), 'bei 80 Minuten wie entworfen');
    }
  }
  assert.equal(UO.verlaufPhasen('gibtsnicht', 45, 'de'), null);
  // Die Vorlage bleibt, wie sie ist
  const a = UO.verlaufPhasen('text', 80, 'de'); a[0].auftraege[0].text = 'anders'; assert.notEqual(UO.verlaufPhasen('text', 80, 'de')[0].auftraege[0].text, 'anders');
  assert.deepEqual(UO.verteileMinuten([10, 20, 15, 15, 15, 5], 45), [5, 10, 10, 10, 5, 5]); assert.deepEqual(UO.verteileMinuten([1, 1], 1), [1, 1]);
});
test('Paket 19: derselbe Baustein in zwei Stunden, eine Änderung lässt die andere und den Baustein unberührt', () => {
  const b = UO.bausteinListe({}).find((x) => x.id === 'tps'), q = UO.bausteinPhase(b, 'de').phase;
  const s1 = UO.phaseHolen(klon(fx.stunden.s01), q, {}), s2 = UO.phaseHolen(klon(fx.stunden.s02), q, {}), vor = klon(s2.stunde), bVor = klon(UO.BAUSTEINE);
  const p1 = s1.stunde.phasen.find((p) => p.id === s1.phaseId);
  assert.deepEqual(p1.auftraege.map((a) => a.text.split(':')[0]), ['THINK', 'PAIR', 'SHARE']); assert.equal(p1.schrittweise, 'aufdecken'); assert.deepEqual(fehler(UO.pruefeStunde(s1.stunde, {})), []);
  p1.auftraege[0].text = 'Geändert'; p1.titel = 'Neu';
  assert.deepEqual(s2.stunde, vor); assert.deepEqual(UO.BAUSTEINE, bVor);
  // Dasselbe mit einem eigenen Baustein, der danach ersetzt wird
  const doc = UO.bausteinAusPhase(fx.stunden.s01.phasen[1], { name: 'Meiner', sprache: 'de' }), l = UO.bausteinListe({ meiner: doc }), e = l.find((x) => x.id === 'meiner');
  const s3 = UO.phaseHolen(klon(fx.stunden.s02), UO.bausteinPhase(e, 'de').phase, {}).stunde, s3Vor = klon(s3);
  doc.phase.de.auftraege[0].text = 'Baustein geändert'; assert.deepEqual(s3, s3Vor);
});
test('Paket 19: Baustein aus einer Phase, zweite Sprache, weggelegt, freie Kennung', () => {
  const p = Object.assign(klon(fx.stunden.s01.phasen[1]), { variante: 'v3', unterthemaId: 'u1', notizPrivat: 'nur für mich', gedanken: 'bleibt', herkunft: { reiheId: 'r1', stundeId: 's09', phaseId: 'p1', stunde: 'X' } });
  const d = UO.bausteinAusPhase(p, { name: ' Lesen zu zweit ', sprache: 'de', zeit: new Date('2026-12-31T00:00:00Z') });
  assert.equal(d.name, 'Lesen zu zweit'); assert.deepEqual(['variante', 'unterthemaId', 'notizPrivat', 'herkunft'].filter((k) => k in d.phase.de), []); assert.equal(d.phase.de.gedanken, 'bleibt'); assert.equal(p.variante, 'v3');
  const e = UO.bausteinAusPhase(Object.assign(klon(p), { titel: 'Reading' }), { name: 'Lesen zu zweit', sprache: 'en', alt: d }); assert.equal(e.phase.de.titel, 'Arbeit'); assert.equal(e.phase.en.titel, 'Reading'); assert.equal(e.erstellt, d.erstellt);
  const l = UO.bausteinListe({ x: d, exit: { archiviert: true }, kaputt: { name: 'ohne Phase' } });
  assert.deepEqual(l.map((b) => b.id), ['tps', 'sprachhilfe', 'exit', 'merk', 'x']); assert.equal(l.find((b) => b.id === 'exit').archiviert, true);
  assert.deepEqual([UO.bausteinPhase(l[4], 'en').fremd, UO.bausteinPhase(l[4], 'de').fremd, UO.bausteinPhase({ phase: {} }, 'de')], [true, false, null]);
  assert.equal(UO.bausteinId('Exit', []), 'exit-2'); assert.equal(UO.bausteinId('Lesen zu zweit', ['lesen-zu-zweit']), 'lesen-zu-zweit-2');
});
test('Paket 19: Baustein in eine vorhandene Phase einsetzen', () => {
  const s = klon(fx.stunden.s01), b = (id) => UO.bausteinPhase(UO.bausteinListe({}).find((x) => x.id === id), 'en').phase;
  const e = UO.phaseErgaenzen(s, 'p2', b('exit'), {}), p = e.stunde.phasen[1];
  assert.equal(e.stunde.phasen.length, 2); assert.equal(p.titel, 'Arbeit'); assert.equal(p.minuten, 30); assert.equal(p.auftraege.length, 2); assert.deepEqual(p.folien.map((f) => f.typ), ['aufgaben', 'exit']); assert.equal(p.folien[1].id, e.folieId);
  const t = UO.phaseErgaenzen(e.stunde, 'p2', b('tps'), { extraAuftragIds: ['a4'] }).stunde.phasen[1]; assert.deepEqual(t.auftraege.map((a) => a.id), ['a2', 'a3', 'a5', 'a6', 'a7']); assert.equal(t.folien.length, 2);
  const leer = UO.phaseErgaenzen({ phasen: [{ id: 'p1', titel: 'X', minuten: 5, auftraege: [], folien: [] }] }, 'p1', b('merk'), {}).stunde.phasen[0]; assert.deepEqual(leer.folien.map((f) => f.typ), ['merk']);
  assert.deepEqual(s, fx.stunden.s01); assert.equal(UO.phaseErgaenzen(s, 'weg', b('tps'), {}).stunde, s);
});
test('Paket 19: geholte Phase kennt ihre Herkunft, die Sicherung kennt die Bibliothek', () => {
  const q = fx.stunden.s02.phasen[0], h = UO.phaseHolen(klon(fx.stunden.s01), q, { herkunft: UO.herkunftVon('r1', 's02', fx.stunden.s02, q) }), p = h.stunde.phasen.find((x) => x.id === h.phaseId);
  assert.deepEqual(p.herkunft, { reiheId: 'r1', stundeId: 's02', phaseId: q.id, stunde: 'Stunde 2' }); assert.deepEqual(fehler(UO.pruefeStunde(h.stunde, {})), []);
  assert.equal(UO.phaseHolen(klon(fx.stunden.s03), p, {}).stunde.phasen.at(-1).herkunft, undefined);
  assert.ok(!JSON.stringify(UO.tafelDaten({ stunde: h.stunde, sid: 's01', phaseId: p.id, reihe: fx.reihe, stunden: {}, sprache: 'de' })).includes('herkunft'), 'nichts davon an die Tafel');
  const dok = { 'bausteine/lesen': { schemaVersion: 2, name: 'Lesen', phase: { de: q } }, 'bausteine/lesen/fassungen/x': { grund: 'x' } };
  const s = UO.leseSicherung(JSON.stringify(UO.baueSicherung(dok))); assert.deepEqual(s.dokumente, dok); assert.deepEqual(s.unbekannt, []);
});
test('Paket 37: Kein altes Wort in der Anzeige (Läufe, Skizze, Rahmen, Verbunden)', () => {
  // Alle Texte in Anführungszeichen aus der App, ohne Kommentare und ohne die Prompts an die Fachprojekte (dort sind es Feldnamen).
  const texte = (datei) => readFileSync(new URL('../src/' + datei, import.meta.url), 'utf8').split('\n').filter((z) => !/^\s*\/\//.test(z) && !/^\s*(bau: \(c\) =>|\+ ')/.test(z))
    .flatMap((z) => (z.replace(/\s\/\/ .*$/, '').match(/'(?:[^'\\]|\\.)*'/g) || []));
  const alt = /Läufe|Skizze|\bRahmen\b|Verbunden|\bLauf(?![a-zäöü])|\bLaufs\b/;
  const funde = texte('app.html').concat(texte('core.js')).filter((t) => alt.test(t));
  assert.deepEqual(funde, []);
  assert.ok(alt.test("'Läufe: '") && alt.test("'Stelle im Lauf'") && !alt.test("'Verlauf'") && !alt.test("'laufend'"), 'das Muster selbst greift');
  assert.deepEqual(UO.REIFE_TEXT, { skizze: 'Idee', rahmen: 'Gegliedert', voll: 'Ausgearbeitet' });
  assert.deepEqual(UO.REIFEN, ['skizze', 'rahmen', 'voll'], 'die Felder in der Datenbank heißen weiter so');
});

test('Paket 26 D: Vergleich zweier Varianten, Wort für Wort', () => {
  const w = UO.wortVergleich('Write two open questions.', 'Write three open questions.');
  assert.deepEqual(w.a, [['Write ', false], ['two', true], [' open questions.', false]]); assert.deepEqual(w.b, [['Write ', false], ['three', true], [' open questions.', false]]);
  assert.deepEqual(UO.wortVergleich('gleich', 'gleich').a, [['gleich', false]]); assert.deepEqual(UO.wortVergleich('', 'neu'), { a: [], b: [['neu', true]] });
  const a = { id: 'p1', variante: 'v3', titel: 'Start', minuten: 10, auftraege: [{ id: 'a1', text: 'Lies den Text.' }, { id: 'a2', text: 'Schreib eine Frage.', erwartungshorizontKurz: 'offene Frage' }], folien: [{ id: 'f1', typ: 'merk', inhalt: { text: 'Merksatz' } }, { id: 'f2', typ: 'tabelle', inhalt: { titel: 'T', zeilen: [['eins', 'zwei']] } }] };
  const kopie = JSON.parse(JSON.stringify(a)); kopie.variante = 'v4';
  const anders = (x, y) => UO.phasenVergleich(x, y).filter((z) => z.anders);
  assert.deepEqual(anders(a, kopie), [], 'die Nummer der Variante ist kein Unterschied');
  const b = JSON.parse(JSON.stringify(kopie)); b.minuten = 15; b.auftraege[0].text = 'Lies den Text leise.'; b.auftraege.splice(1, 1); b.folien[1].inhalt.zeilen[0][1] = 'drei';
  assert.deepEqual(anders(a, b).map((z) => [z.name, z.a, z.b]), [['Minuten', '10', '15'], ['Auftrag 1', 'Lies den Text.', 'Lies den Text leise.'], ['Auftrag 2', 'Schreib eine Frage.\nErwartung: offene Frage', ''], ['Folie 2, Tabelle', 'T\neins\nzwei', 'T\neins\ndrei']]);
  // Nichts bleibt unbemerkt: jedes Feld, das sich unterscheidet, ergibt mindestens eine Zeile.
  const felder = [(p) => { p.schrittweise = 'aufdecken'; }, (p) => { p.auftraege[0].symbole = ['forum']; }, (p) => { p.auftraege[0].stil = '123'; }, (p) => { p.auftraege[0].ebene = 2; }, (p) => { p.folien[0].aus = true; }, (p) => { p.folien[0].lage = { titel: [1, 2] }; }, (p) => { p.folien[1].typ = 'merk'; },
    (p) => { p.auftraege.reverse(); }, (p) => { p.folien.reverse(); }, (p) => { p.folien.pop(); }, (p) => { p.titel = ''; }, (p) => { p.irgendwas = { neu: 1 }; }, (p) => { p.material = ['Schere']; }];
  felder.forEach((f, i) => { const x = JSON.parse(JSON.stringify(kopie)); f(x); assert.ok(anders(a, x).length >= 1, 'Änderung ' + i + ' ist zu sehen'); assert.ok(anders(x, a).length >= 1, 'Änderung ' + i + ' andersherum'); });
  assert.ok(UO.pruefeVariante({ schemaVersion: 2, phaseId: 'p1', variante: 'v2', erstellt: 'x', phase: { id: 'p1' }, warum: 5 }, {}).some((m) => m.pfad === 'warum' || /warum/.test(JSON.stringify(m))));
  assert.equal(UO.phasenName({ id: 'p7' }, 2), 'Phase 3', 'nie die Kennung'); assert.equal(UO.phasenName({ id: 'p7', titel: 'Lesen' }, 2), 'Lesen');
});

test('Paket 45: Mindmap verteilt sich nach Zahl und Inhalt, ohne Überlappung', () => {
  const B = UO.MINDMAP_FLAECHE.b, H = UO.MINDMAP_FLAECHE.h, W = 'Freiheit Verantwortung Rolle Familie Norm Regel die das und in Gemeinschaft Zugehörigkeit identity rules'.split(' ');
  let z = 11; const zu = (n) => { z = (z * 16807) % 2147483647; return z % n; }, satz = (n) => Array.from({ length: n }, () => W[zu(W.length)]).join(' ');
  for (let n = 1; n <= UO.MINDMAP_MAX; n += 1) for (let v = 0; v < 12; v += 1) {
    const f = { mitte: satz(1 + zu(3)), aeste: Array.from({ length: n }, () => ({ text: satz(1 + zu(3)), punkte: Array.from({ length: zu(4) }, () => satz(1 + zu(3))) })) };
    const p = UO.mindmapPlaetze(f), k = [Object.assign({ m: UO.mindmapMass(f.mitte, [], true) }, p.mitte)].concat(p.aeste.map((x, i) => Object.assign({ m: UO.mindmapMass(f.aeste[i].text, f.aeste[i].punkte) }, x)));
    assert.equal(p.passt, true, n + ' Äste, Fall ' + v); assert.deepEqual(UO.mindmapPlaetze(f), p, 'gleicher Inhalt, gleiches Bild');
    k.forEach((a, i) => { const x = a.x * B / 100, y = a.y * H / 100, w = a.m.w * a.s / 2, h = a.m.h * a.s / 2; assert.ok(x - w > -0.1 && x + w < B + 0.1 && y - h > -0.1 && y + h < H + 0.1, 'bleibt auf der Folie');
      k.slice(i + 1).forEach((b) => assert.ok(Math.abs(a.x - b.x) * B / 100 > (a.m.w * a.s + b.m.w * b.s) / 2 || Math.abs(a.y - b.y) * H / 100 > (a.m.h * a.s + b.m.h * b.s) / 2, n + ' Äste, Fall ' + v + ': nichts überlappt')); });
  }
  // Wer mehr Text hat, bekommt mehr Fläche. Wenig Text wird größer gezeigt als viel.
  const kurz = { text: 'Norm', punkte: [] }, lang = { text: 'Verantwortung', punkte: ['für sich selbst und andere', 'in der Familie', 'in der Schule'] };
  const m = UO.mindmapPlaetze({ mitte: 'Ich', aeste: [kurz, lang, kurz] }); assert.ok(m.aeste[1].b > m.aeste[0].b);
  assert.ok(UO.mindmapPlaetze({ mitte: 'Ich', aeste: [kurz, kurz] }).aeste[0].s > UO.mindmapPlaetze({ mitte: 'Ich', aeste: Array(8).fill(lang) }).aeste[0].s);
  // Von Hand hingezogen bleibt stehen, die anderen weichen aus.
  const hand = UO.mindmapPlaetze({ mitte: 'Ich', aeste: [Object.assign({ platz: { x: 80, y: 50, s: 1.2 } }, kurz), lang, kurz] }); assert.deepEqual([hand.aeste[0].x, hand.aeste[0].y, hand.aeste[0].s], [80, 50, 1.2]); assert.equal(hand.passt, true);
  assert.deepEqual(UO.platzDaten({ x: 140, y: -3, s: 9 }), { x: 100, y: 0, s: 3 }); assert.equal(UO.platzDaten({ x: 1 }), null);
});

test('Paket 45: neue Angaben an Folien, alte Folien bleiben gleich', () => {
  const st = (fo, mehr) => ({ phasen: [Object.assign({ id: 'p1', titel: 'T', auftraege: [{ id: 'a1', text: 'Lies.' }], folien: [fo] }, mehr)] });
  const inhalt = (s, id) => UO.tafelDaten({ stunde: s, sid: 's01', phaseId: 'p1', folieId: id, reihe: {}, stunden: {} });
  const alt = inhalt(st({ id: 'f1', typ: 'mindmap', inhalt: { mitte: 'M', aeste: [{ text: 'A' }] } }), 'f1').folie;
  assert.deepEqual(['verteilung', 'platz'].filter((k) => k in alt), []); assert.deepEqual(alt.aeste, [{ text: 'A', punkte: [] }]);
  assert.ok(!('lage' in inhalt(st({ id: 'f1', typ: 'exit', inhalt: {} }), 'f1').folie)); assert.equal(inhalt(st({ id: 'aufgaben', typ: 'aufgaben' }), 'aufgaben').aufgabenLage, null);
  const neu = UO.neueFolie(st({ id: 'f1', typ: 'leer' }), 'mindmap', 'de'); assert.equal(neu.inhalt.verteilung, 'inhalt');
  assert.deepEqual(inhalt(st({ id: 'aufgaben', typ: 'aufgaben' }, { aufgabenLage: { x: 2, y: 0, s: 1.2 } }), 'aufgaben').aufgabenLage, { x: 2, y: 0, s: 1.2 });
  assert.deepEqual(inhalt(st({ id: 'f1', typ: 'exit', inhalt: { lage: { x: 0, y: 3, s: 0.8 } } }), 'f1').folie.lage, { x: 0, y: 3, s: 0.8 });
});

test('Paket 47: Gliederung lesen, einordnen und Unterthemen benennen', () => {
  const g = UO.gliederung('Einstieg ins Thema\n\nWas glauben Muslime?:\n- Mohammed\n* Die fünf Säulen\n# Leben heute\nRamadan: Fasten\n- Fragen an den Imam:\n#\n');
  assert.deepEqual(g, { unterthemen: 2, stunden: 5, gruppen: [{ name: null, titel: ['Einstieg ins Thema'] }, { name: 'Was glauben Muslime?', titel: ['Mohammed', 'Die fünf Säulen'] }, { name: 'Leben heute', titel: ['Ramadan: Fasten', 'Fragen an den Imam:'] }] });
  assert.deepEqual(UO.gliederung('Amir and Hassan\n\n- The kite tournament').gruppen, [{ name: null, titel: ['Amir and Hassan', 'The kite tournament'] }], 'reine Titel wie bisher');
  assert.deepEqual(UO.gliederung(' \n'), { gruppen: [], unterthemen: 0, stunden: 0 });
  assert.equal(UO.kurzAus('Was glauben Muslime?'), 'Was glauben Muslime'); assert.equal(UO.kurzAus('Wie leben Muslime in Deutschland, und was heißt das?'), 'Wie leben Muslime in');
  assert.equal(UO.kurzAus('Donaudampfschifffahrtsgesellschaft'), 'Donaudampfschifffahrtsgesellschaft');
  const leer = UO.neueReihe('Islam', '7', '2026-12-31'), e = UO.gruppenEinordnen(leer, g.gruppen, null);
  assert.deepEqual(e.reihe.unterthemen.map(UO.utName), ['Islam', 'Was glauben Muslime?', 'Leben heute']); assert.equal(new Set(e.ziele).size, 3); assert.deepEqual(leer.unterthemen, []);
  assert.equal(e.reihe.unterthemen[1].leitfrage, 'Was glauben Muslime?'); assert.equal(e.reihe.unterthemen[2].titel, 'Leben heute');
  assert.deepEqual(fehler(UO.pruefeReihe(Object.assign(e.reihe, { reife: 'rahmen' }), {})), [], 'alle Pflichtfelder da');
  const nochmal = UO.gruppenEinordnen(e.reihe, [{ name: 'leben HEUTE', titel: ['x'] }, { name: null, titel: ['y'] }], e.ziele[1]);
  assert.equal(nochmal.reihe.unterthemen.length, 3); assert.deepEqual(nochmal.ziele, [e.ziele[2], e.ziele[1]]);
  assert.equal(UO.gruppenEinordnen(leer, [{ name: 'Nur eins', titel: [] }]).reihe.unterthemen.length, 1, 'kein Unterthema mit dem Titel der Reihe, wenn es keiner braucht');
  const u = { id: 'u1', leitfrage: 'Alt?', titel: 'Hintergrund', kurzname: 'Alt', ziele: ['z'] };
  assert.deepEqual(UO.unterthemaBenennen(u, 'Neu', 'N'), { id: 'u1', leitfrage: 'Neu', titel: 'Hintergrund', kurzname: 'N', ziele: ['z'] });
});

test('Paket 47: Reihe kopieren, das Original bleibt', () => {
  const r = klon(fx.reihe), st = klon(fx.stunden); r.aenderungen = [{ datum: '2026-01-01', text: 'x' }]; r.archiviert = '2026-12-01'; const sid = r.stunden[0]; st[sid].phasen[0].variante = 'v1'; st[sid].phasenArchiv = [{ id: 'weg' }];
  const vor = klon([r, st]), k = UO.reiheKopieren(r, st, { titel: ' Kopie ', jahrgang: '8', heute: '2026-12-31' });
  assert.deepEqual([r, st], vor); assert.equal(k.reihe.titel, 'Kopie'); assert.equal(k.reihe.jahrgang, 8); assert.deepEqual(k.reihe.stunden, r.stunden); assert.deepEqual(k.reihe.unterthemen, r.unterthemen);
  for (const x of ['aenderungen', 'archiviert', 'stundenArchiv', 'unterthemenArchiv']) assert.equal(k.reihe[x], undefined);
  assert.equal(k.stunden[sid].phasen[0].variante, undefined); assert.equal(k.stunden[sid].phasenArchiv, undefined); assert.equal(k.stunden[sid].phasen[0].id, st[sid].phasen[0].id);
  assert.deepEqual(fehler(UO.pruefeReihe(k.reihe, { stundenIds: new Set(Object.keys(k.stunden)) })), []);
  for (const [id, s] of Object.entries(k.stunden)) assert.deepEqual(fehler(UO.pruefeStunde(s, { reihe: k.reihe })), [], id);
  assert.ok(fehler(UO.pruefeReihe({ ...fx.reihe, archiviert: 'gestern' }, {})).some((x) => x.pfad === 'archiviert'));
});

test('Paket 47: Termine einer Reihe und der nächste freie Tag', () => {
  const tag = (datum, status = 'normal') => ({ datum, status }), S = (...i) => i.map((id) => ({ id }));
  const tage = ['2027-01-07', '2027-01-14', '2027-01-21', '2027-01-28', '2027-02-04', '2027-02-11'].map((d) => tag(d, d === '2027-01-21' ? 'ausfall' : 'normal'));
  const alt = { id: 'a', status: 'laufend', start: '2027-01-01', liste: S('a1', 'a2'), pos: 1, logs: { '2027-01-07': { stundeId: 'a1' } } };
  const v0 = UO.verlaufsplan({ tage, heute: '2027-01-08', laeufe: [alt] });
  assert.equal(UO.naechsterFreierTag(v0, '2027-01-08'), '2027-01-28', 'Ausfall übersprungen');
  assert.deepEqual(UO.terminLage(v0, 'a', '2027-01-08'), { tage: { a1: { datum: '2027-01-07', gelaufen: true }, a2: { datum: '2027-01-14', gelaufen: false } }, erster: '2027-01-07', letzter: '2027-01-14', ohneTag: 0, zuSpaet: 0, frei: 3 });
  const v1 = UO.verlaufsplan({ tage, heute: '2027-01-08', laeufe: [alt, { id: 'n', status: 'geplant', start: '2027-02-01', liste: S('n1', 'n2', 'n3'), pos: 0 }] }), l = UO.terminLage(v1, 'n', '2027-01-08');
  assert.deepEqual([l.erster, l.letzter, l.ohneTag, l.frei], ['2027-02-04', '2027-02-11', 1, 0]); assert.equal(UO.naechsterFreierTag(v1, '2027-01-08'), null);
  assert.deepEqual(UO.terminLage(v1, 'gibtsnicht', '2027-01-08'), { tage: {}, erster: null, letzter: null, ohneTag: 0, zuSpaet: 0, frei: 0 });
});

test('Paket 47: Stunden mit leeren Phasen gelten nicht als ausgearbeitet', () => {
  const r = { stunden: ['a', 'b', 'c', 'd', 'e'] };
  const st = { a: { phasen: [{ id: 'p1', auftraege: [], folien: [] }, { id: 'p2' }] }, b: { phasen: [{ id: 'p1', auftraege: [{ id: 'a1', text: 'Lies.' }] }] }, c: { phasen: [{ id: 'p1', folien: [{ id: 'f1', typ: 'bild' }] }] }, d: { phasen: [] }, x: { phasen: [{ id: 'p1' }] } };
  assert.equal(UO.nurPhasen(r, st), 1); assert.equal(UO.nurPhasen({}, st), 0); assert.equal(UO.nurPhasen(r, null), 0);
});

test('Paket 14: Material als Text oder mit Titel, Lizenz, Datei und Bild', () => {
  const alt = ['Arbeitsblatt 2', 'Text S. 14 (CC BY 4.0, Muster)'], neu = { titel: 'Bild Tür', lizenz: 'CC BY 4.0', datei: 'tuer.jpg', assetId: 'asset_1' }, ph = [{ id: 'p1', material: alt }, { id: 'p2', material: [neu, 'Arbeitsblatt 2', { titel: 'Nur Titel' }, { lizenz: 'ohne Titel' }] }];
  assert.deepEqual(UO.materialListe([ph[0]]), alt, 'alte Zeilen Wort für Wort'); assert.deepEqual(UO.materialListe(ph), [...alt, 'Bild Tür (tuer.jpg, CC BY 4.0)', 'Nur Titel']); assert.deepEqual(UO.materialListe([ph[1]], true).slice(0, 1), ['Bild Tür (CC BY 4.0)']);
  assert.deepEqual(UO.materialAusText(alt[1]), { titel: 'Text S. 14', lizenz: 'CC BY 4.0, Muster' }); assert.deepEqual(UO.materialAusText('Text (Seite 14 bis 16)'), { titel: 'Text (Seite 14 bis 16)' }); assert.deepEqual(UO.materialAusText('Soccer (accident)'), { titel: 'Soccer (accident)' });
  const st = (material) => { const s = klon(Object.values(fx.stunden)[0]); s.phasen[0].material = material; return s; }, f = (m) => fehler(UO.pruefeStunde(st(m), {})).map((x) => x.pfad).filter((x) => x.includes('material'));
  assert.deepEqual(f(alt), []); assert.deepEqual(f([neu]), []); assert.equal(f([{ lizenz: 'x' }]).length, 1); assert.equal(f([{ titel: 'x', assetId: 'a/b' }]).length, 1); assert.equal(f([3]).length, 1); assert.equal(f('Text').length, 1);
  assert.ok(UO.bildIds(st([neu])).includes('asset_1'), 'die Sicherung nimmt das Bild mit'); assert.equal(UO.bildIdsTauschen(st([neu]), { asset_1: 'neu_1' }).phasen[0].material[0].assetId, 'neu_1');
  const blatt = UO.schuelerBlatt({ titel: 'S', phasen: [{ id: 'p1', material: [{ ...neu, datei: 'geheim.docx' }], auftraege: [{ id: 'a', text: 'x' }] }] }, {}); assert.deepEqual(blatt.material, ['Bild Tür (CC BY 4.0)']);
  const v = UO.phasenVergleich({ id: 'p', material: ['A'] }, { id: 'p', material: [{ titel: 'A', assetId: 'b' }] }).find((x) => x.name === 'Material'); assert.deepEqual([v.a, v.b, v.anders], ['A', 'A [Bild]', true]);
  const i = UO.suchIndex({ faecher: { e: { name: 'E' } }, reihen: { e: { r: { titel: 'R', stunden: ['s1'] } } }, stunden: { 'e/r': { s1: { titel: 'S', phasen: [{ id: 'p', material: [neu] }] } } } }); for (const w of ['Tür', 'tuer.jpg', 'cc by']) assert.ok(UO.suche(i, w).some((g) => g.art === 'material'), w); assert.deepEqual(UO.suche(i, 'asset_1'), []);
});
