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
