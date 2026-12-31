// Prüft den Bau der Übersichtsseite aus PLAN.md: node --test test/arbeitsstand.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bauen, lesen, kennungenPruefen } from '../tools/build-arbeitsstand.mjs';

const lies = (n) => readFileSync(new URL('../' + n, import.meta.url), 'utf8');
const plan = lies('PLAN.md'), vorlage = lies('arbeitsstand/vorlage.html');
const bisher = JSON.parse(lies('arbeitsstand/kennungen.json')), alt = JSON.parse(lies('arbeitsstand/alte-texte.json')).zuordnung;

test('jedes offene Paket aus PLAN.md steht mit Auftrag auf der Seite', () => {
  const abschnitt = plan.split('\n## Pakete\n')[1].split('\n## ')[0];
  const nummern = [...abschnitt.matchAll(/^### (.+?) · /gm)].map((m) => m[1]);
  const { daten } = bauen(plan, bisher, alt, vorlage, '2026-12-30');
  assert.ok(nummern.length > 0);
  assert.deepEqual(daten.pakete.map((p) => p.nr), nummern);
  for (const p of daten.pakete) for (const w of ['Repository: smt-esz/unterrichtsorganizer', 'Empfehlung: Claude ', 'Zuerst lesen', 'Ziel', 'Aufgaben', 'Grenzen', 'Tests', 'Übergabe']) assert.ok(p.auftrag.includes(w), `${p.nr}: ${w} fehlt`);
});

test('die Dateien und Prüfschritte in den Aufträgen gibt es', async () => {
  const { existsSync } = await import('node:fs');
  const d = lesen(plan);
  for (const p of d.pakete) for (const z of p.lesen) for (const [, pfad] of z.matchAll(/`([\w./-]+\.(?:md|mjs|cjs|js|html|py))`/g)) {
    if (pfad.startsWith('claude/')) continue; // liegt im Projekt Leistungskurs Englisch, nicht im Repo
    assert.ok(existsSync(new URL('../' + pfad, import.meta.url)), `Paket ${p.nr}: ${pfad} gibt es nicht`);
  }
});

test('Abschnitte aus handoff.md, auf die ein Auftrag verweist, gibt es', () => {
  const titel = lies('handoff.md').split('\n').filter((z) => /^#{2,4} /.test(z)).map((z) => z.replace(/^#+ /, ''));
  for (const p of lesen(plan).pakete) for (const z of p.lesen.filter((x) => x.startsWith('`handoff.md`'))) for (const [, t] of z.matchAll(/"([^"]+)"/g)) {
    assert.ok(titel.some((x) => x.toLowerCase().includes(t.toLowerCase())), `Paket ${p.nr}: Abschnitt "${t}" steht nicht in handoff.md`);
  }
});

// Zwei Beispielpakete, auf die nichts verweist (Reihenfolge, Frage, Prüfschritt), als Kopie des ersten echten Pakets unter "Pakete".
// Echte Pakete taugen dafür nicht: Der Test brach jedes Mal, wenn eines fertig war oder in die Reihenfolge kam.
const OFFEN = ['B1', 'B2'];
const muster = /^### .+? · [\s\S]*?(?=^### |^## )/m.exec(plan.split('\n## Pakete\n')[1])[0].replace('- Phase: vor 1.0', '- Phase: nach 1.0');
const planB = plan.replace('\n## Fragen\n', () => '\n' + OFFEN.map((n) => muster.replace(/^### .+? · /, `### ${n} · `)).join('') + '## Fragen\n');
const bisherB = { ...bisher, pakete: bisher.pakete.concat(OFFEN) };

test('der Bau bricht ab, statt etwas zu verlieren', () => {
  const kaputt = (von, nach, meldung) => { assert.ok(planB.includes(von), von); assert.throws(() => bauen(planB.replace(von, nach), bisherB, alt, vorlage, ''), meldung); };
  assert.doesNotThrow(() => bauen(planB, bisherB, alt, vorlage, ''), 'unverändert läuft der Bau durch');
  kaputt(`### ${OFFEN[0]} · `, '### 999 · ', new RegExp(`"${OFFEN[0]}" ist verschwunden`));
  kaputt('### sozialform · ', '### sozialform-neu · ', /"sozialform" ist verschwunden/);
  kaputt(`### ${OFFEN[0]} · `, `### ${OFFEN[1]} · `, /doppelt/);
  kaputt('- Danach prüfen: varianten-vergleich\n\n### 21', '- Danach prüfen: gibt-es-nicht\n\n### 21', /gibt es nicht/);
  kaputt('- Größe: klein\n', '', /"Größe" fehlt/);
  kaputt('. Paket 34 · ', '. Paket 999 · ', /gibt es nicht/);
  kaputt('- Geht: ab Paket 34', '- Geht: ab Paket 7', /nicht mehr offen/);
});

test('ein fertiges Paket darf aus der Liste, wenn es unter Erledigt steht', () => {
  const d = lesen(planB);
  d.pakete = d.pakete.filter((p) => p.nr !== OFFEN[0]);
  assert.throws(() => kennungenPruefen(d, bisherB), new RegExp(`"${OFFEN[0]}" ist verschwunden`));
  d.erledigt.unshift({ datum: '02.01.2027', text: `Paket ${OFFEN[0]}: fertig` });
  assert.ok(kennungenPruefen(d, bisherB).pakete.includes(OFFEN[0]));
});

test('alte Einträge haben ein Ziel, das es gibt', () => {
  const d = lesen(plan), ziele = new Set(['idee', ...d.fragen.map((f) => 't-' + f.id), ...d.tests.map((t) => 'n-' + t.id)]);
  // Fällt eine Frage später weg, leitet der Bau auf "idee" um. Hier zählt nur, dass nichts vertippt ist.
  for (const [k, z] of alt) assert.ok(ziele.has(z) || d.abgelegt.includes(z.slice(2)), `${k} zeigt auf ${z}`);
  const anfaenge = alt.map(([k]) => k);
  for (const k of anfaenge) assert.equal(anfaenge.filter((x) => k.startsWith(x)).length, 1, `${k} ist nicht eindeutig`);
});

test('Schreibregeln: keine Gedankenstriche und keine Ausrufezeichen auf der Seite', () => {
  const { daten } = bauen(plan, bisher, alt, vorlage, '');
  const texte = JSON.stringify({ ...daten, alt: 0 });
  assert.doesNotMatch(texte, /[–—!]/);
  assert.doesNotMatch(vorlage.replace(/<style>[\s\S]*<\/style>|<script>[\s\S]*<\/script>|<!DOCTYPE html>/g, ''), /[–—!]/);
});
