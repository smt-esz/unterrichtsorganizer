// Baut arbeitsstand/index.html aus PLAN.md und arbeitsstand/vorlage.html.
// PLAN.md ist die einzige Quelle. Das Artifact "Unterrichtsorganizer Pakete" wird nie von Hand geändert.
// Bricht mit einer Meldung ab, wenn im Plan etwas fehlt, doppelt ist oder ins Leere zeigt.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const root = new URL('../', import.meta.url);
const REPO = 'smt-esz/unterrichtsorganizer';

const ARTEN = { Plan: 'steht im Plan', 'Lücke': 'schließt eine Lücke', 'Neue Idee': 'neue Idee' };
const PHASEN = ['vor 1.0', 'nach 1.0'];
const WARTEN = ['Paket', 'Entscheidung', 'Datei', 'Tafel'];
export const ORTE = {
  schreibtisch: ['Schreibtisch am Laptop', 'zum Beispiel Laptop mit Firefox'],
  ipad: ['iPad', 'zum Beispiel iPad mit Safari oder Claude-App'],
  handy: ['Handy', 'zum Beispiel Handymodell und Browser'],
  tafel: ['Klassenraum mit Laptop und Tafel', 'zum Beispiel Laptop mit Firefox, ViewSonic per vCast'],
};

function fehler(text) { throw new Error('PLAN.md: ' + text); }

// ---- Lesen -------------------------------------------------------------------------------
function abschnitteVon(plan) {
  const a = {};
  let akt = null;
  for (const zeile of plan.replace(/\r/g, '').split('\n')) {
    const m = zeile.match(/^## (.+)$/);
    if (m) {
      akt = m[1].trim();
      if (a[akt]) fehler(`Abschnitt "## ${akt}" gibt es doppelt`);
      a[akt] = [];
    } else if (akt) a[akt].push(zeile);
  }
  return a;
}

// "### kennung · Titel", darunter "- Feld: Wert" und eingerückte Listen.
function eintraege(zeilen, wo) {
  const l = [];
  let e = null, feld = null;
  for (const z of zeilen) {
    let m = z.match(/^### (.+?) · (.+)$/);
    if (m) {
      e = { id: m[1].trim(), titel: m[2].trim(), feld: {} };
      if (l.some((x) => x.id === e.id)) fehler(`${wo}: Kennung "${e.id}" gibt es doppelt`);
      l.push(e); feld = null; continue;
    }
    if (/^###/.test(z)) fehler(`${wo}: Überschrift ohne "Kennung · Titel": ${z}`);
    if (!z.trim()) continue;
    if (!e) continue; // Einleitungstext vor dem ersten Eintrag
    m = z.match(/^- ([^:]+):\s*(.*)$/);
    if (m) {
      feld = m[1].trim();
      if (feld in e.feld) fehler(`${wo} ${e.id}: Feld "${feld}" gibt es doppelt`);
      e.feld[feld] = m[2].trim() ? m[2].trim() : [];
      continue;
    }
    m = z.match(/^ {2}- (.+)$/);
    if (m && feld && Array.isArray(e.feld[feld])) { e.feld[feld].push(m[1].trim()); continue; }
    fehler(`${wo} ${e.id}: Zeile nicht verstanden: ${z}`);
  }
  return l;
}
function felder(e, wo, pflicht, listen, moeglich = []) {
  for (const k of pflicht) if (typeof e.feld[k] !== 'string') fehler(`${wo} ${e.id}: Feld "${k}" fehlt`);
  for (const k of listen) if (!Array.isArray(e.feld[k]) || !e.feld[k].length) fehler(`${wo} ${e.id}: Liste "${k}" fehlt`);
  for (const k of Object.keys(e.feld)) if (![...pflicht, ...listen, ...moeglich].includes(k)) fehler(`${wo} ${e.id}: unbekanntes Feld "${k}"`);
}
const kommaliste = (t) => (!t || t === 'keine' ? [] : t.split(',').map((x) => x.trim()).filter(Boolean));
const punkte = (zeilen) => zeilen.filter((z) => /^- /.test(z)).map((z) => z.slice(2).trim());
const NR = /\b\d+(?:[a-z]\b| [A-E]\b|\b)/g;

export function lesen(planText) {
  const a = abschnitteVon(planText);
  for (const n of ['Stand', 'Reihenfolge', 'Pakete', 'Fragen', 'Prüfschritte', 'Automatisch geprüft', 'Kommentare aus den Artifacts', 'Abgelegte Kennungen', 'Erledigt', 'Funktionskatalog']) if (!a[n]) fehler(`Abschnitt "## ${n}" fehlt`);

  const stand = a.Stand.map((z) => z.trim()).filter(Boolean).join(' ');
  if (!stand) fehler('"Stand" ist leer');

  const pakete = eintraege(a.Pakete, 'Paket').map((e) => {
    felder(e, 'Paket', ['Art', 'Phase', 'Größe', 'Modell', 'Anstrengung', 'Wartet auf', 'Kurz', 'Ziel', 'Danach prüfen'], ['Lesen', 'Aufgaben', 'Tests'], ['Grenzen', 'Braucht Prüfschritt']);
    const f = e.feld;
    if (!ARTEN[f.Art]) fehler(`Paket ${e.id}: Art "${f.Art}" gibt es nicht, möglich sind ${Object.keys(ARTEN).join(', ')}`);
    if (!PHASEN.includes(f.Phase)) fehler(`Paket ${e.id}: Phase muss "vor 1.0" oder "nach 1.0" sein`);
    if (!['klein', 'mittel', 'groß'].includes(f['Größe'])) fehler(`Paket ${e.id}: Größe muss klein, mittel oder groß sein`);
    let warten = null;
    if (f['Wartet auf'] !== 'nichts') {
      const m = f['Wartet auf'].match(/^([^:]+): (.+)$/);
      if (!m || !WARTEN.includes(m[1])) fehler(`Paket ${e.id}: "Wartet auf" ist "nichts" oder beginnt mit ${WARTEN.join(', ')} und Doppelpunkt`);
      warten = { art: m[1], text: m[2] };
    }
    return {
      nr: e.id, titel: e.titel, art: f.Art, artText: ARTEN[f.Art], phase: f.Phase, groesse: f['Größe'], modell: f.Modell, anstrengung: f.Anstrengung, warten,
      kurz: f.Kurz, lesen: f.Lesen, ziel: f.Ziel, aufgaben: f.Aufgaben, grenzen: f.Grenzen || [], tests: f.Tests,
      pruefen: kommaliste(f['Danach prüfen']), braucht: kommaliste(f['Braucht Prüfschritt']),
    };
  });
  const paket = Object.fromEntries(pakete.map((p) => [p.nr, p]));

  const fragen = eintraege(a.Fragen, 'Frage').map((e) => {
    felder(e, 'Frage', ['Paket', 'Hält auf', 'Vorschlag'], [], ['Dazu']);
    if (!['ja', 'nein'].includes(e.feld['Hält auf'])) fehler(`Frage ${e.id}: "Hält auf" muss ja oder nein sein`);
    const nrn = kommaliste(e.feld.Paket);
    if (!nrn.length) fehler(`Frage ${e.id}: gehört zu keinem Paket`);
    for (const n of nrn) if (!paket[n]) fehler(`Frage ${e.id}: Paket ${n} gibt es unter "Pakete" nicht`);
    return { id: e.id, text: e.titel, pakete: nrn, haelt: e.feld['Hält auf'] === 'ja', vorschlag: e.feld.Vorschlag, dazu: e.feld.Dazu || '' };
  });

  const tests = eintraege(a['Prüfschritte'], 'Prüfschritt').map((e) => {
    felder(e, 'Prüfschritt', ['Ort', 'Dauer', 'Nächste Stunde', 'Geht', 'Gebaut in', 'Öffnen', 'Sonst'], ['Brauche', 'Tun', 'Sehen'], ['Neu prüfen seit']);
    const f = e.feld;
    if (!ORTE[f.Ort]) fehler(`Prüfschritt ${e.id}: Ort "${f.Ort}" gibt es nicht`);
    if (!/^\d+$/.test(f.Dauer)) fehler(`Prüfschritt ${e.id}: Dauer ist eine Zahl in Minuten`);
    if (!['ja', 'nein'].includes(f['Nächste Stunde'])) fehler(`Prüfschritt ${e.id}: "Nächste Stunde" muss ja oder nein sein`);
    let ab = null;
    if (f.Geht !== 'jetzt') {
      const m = f.Geht.match(/^ab Paket (.+)$/);
      if (!m) fehler(`Prüfschritt ${e.id}: "Geht" ist "jetzt" oder "ab Paket <Nr>"`);
      ab = m[1].trim();
      if (!paket[ab]) fehler(`Prüfschritt ${e.id}: wartet auf Paket ${ab}, das nicht mehr offen ist. Ist es fertig, "Geht: jetzt" eintragen`);
      if (!paket[ab].pruefen.includes(e.id)) fehler(`Prüfschritt ${e.id}: fehlt bei Paket ${ab} unter "Danach prüfen"`);
    }
    if (f['Neu prüfen seit'] && !/^\d{4}-\d\d-\d\d$/.test(f['Neu prüfen seit'])) fehler(`Prüfschritt ${e.id}: "Neu prüfen seit" braucht ein Datum JJJJ-MM-TT`);
    return { id: e.id, titel: e.titel, ort: f.Ort, dauer: +f.Dauer, bald: f['Nächste Stunde'] === 'ja', ab, gebaut: f['Gebaut in'], brauche: f.Brauche, oeffnen: f['Öffnen'], tun: f.Tun, sehen: f.Sehen, sonst: f.Sonst, seit: f['Neu prüfen seit'] || '' };
  });
  const test = Object.fromEntries(tests.map((t) => [t.id, t]));
  for (const e of [...fragen, ...tests]) if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id)) fehler(`Kennung "${e.id}": nur kleine Buchstaben, Ziffern und Bindestrich`);

  for (const p of pakete) {
    for (const t of [...p.pruefen, ...p.braucht]) if (!test[t]) fehler(`Paket ${p.nr}: Prüfschritt "${t}" gibt es nicht`);
    if (p.warten?.art === 'Paket' && !(p.warten.text.match(NR) || []).some((n) => paket[n])) fehler(`Paket ${p.nr}: wartet auf ein Paket, das nicht mehr offen ist`);
    if (p.warten?.art === 'Entscheidung' && !fragen.some((f) => f.haelt && f.pakete.includes(p.nr))) fehler(`Paket ${p.nr}: wartet auf eine Entscheidung, aber keine Frage hält es auf`);
    if (!p.warten && fragen.some((f) => f.haelt && f.pakete.includes(p.nr))) fehler(`Paket ${p.nr}: eine Frage hält es auf, "Wartet auf" steht aber auf "nichts"`);
  }

  const reihe = a.Reihenfolge.filter((z) => /^\d+\. /.test(z)).map((z) => {
    const m = z.match(/^\d+\. (Paket|Prüfen) (.+?) · (.+)$/);
    if (!m) fehler(`Reihenfolge: Zeile nicht verstanden: ${z}`);
    if (!(m[1] === 'Paket' ? paket : test)[m[2]]) fehler(`Reihenfolge: ${m[1]} "${m[2]}" gibt es nicht oder nicht mehr`);
    return { art: m[1] === 'Paket' ? 'paket' : 'test', id: m[2], warum: m[3] };
  });
  if (!reihe.length) fehler('"Reihenfolge" ist leer');
  for (const p of pakete) if (p.phase === 'vor 1.0' && !reihe.some((r) => r.art === 'paket' && r.id === p.nr)) fehler(`Paket ${p.nr} gehört vor die 1.0, fehlt aber in der Reihenfolge`);

  const auto = { text: a['Automatisch geprüft'].filter((z) => z.trim() && !/^- /.test(z)).join(' ').trim(), punkte: punkte(a['Automatisch geprüft']) };
  const erledigt = punkte(a.Erledigt).map((z) => {
    const m = z.match(/^(\S+) · (.+)$/);
    return m ? { datum: m[1], text: m[2] } : { datum: '', text: z };
  });
  const katalog = [];
  for (const z of a.Funktionskatalog) {
    const m = z.match(/^### (.+)$/);
    if (m) katalog.push({ titel: m[1].trim(), punkte: [] });
    else if (z.trim() && katalog.length) katalog[katalog.length - 1].punkte.push(z.replace(/^- /, '').trim());
  }
  const abgelegt = punkte(a['Abgelegte Kennungen']).map((z) => z.split(' · ')[0].replace(/`/g, '').trim());
  for (const k of abgelegt) if (paket[k] || test[k] || fragen.some((f) => f.id === k)) fehler(`Kennung "${k}" steht unter "Abgelegte Kennungen" und ist trotzdem in Gebrauch`);
  return { stand, reihe, pakete, fragen, tests, auto, erledigt, katalog, abgelegt };
}

// ---- Kennungen: Was einmal vergeben war, darf nicht still verschwinden --------------------
export function kennungenPruefen(d, bisher) {
  const jetzt = { pakete: d.pakete.map((p) => p.nr), fragen: d.fragen.map((f) => f.id), pruefschritte: d.tests.map((t) => t.id) };
  const neu = {};
  for (const k of Object.keys(jetzt)) {
    for (const id of bisher[k] || []) {
      if (jetzt[k].includes(id) || d.abgelegt.includes(id)) continue;
      if (k === 'pakete' && d.erledigt.some((e) => e.text.startsWith(`Paket ${id} ·`) || e.text.startsWith(`Paket ${id}:`))) continue;
      fehler(`${k}: "${id}" ist verschwunden. ` + (k === 'pakete' ? `Fertig? Dann unter "Erledigt" als "- <Datum> · Paket ${id}: ..." eintragen. Sonst` : 'Beantwortet oder überholt? Dann') + ' unter "Abgelegte Kennungen" eintragen');
    }
    neu[k] = [...new Set([...(bisher[k] || []), ...jetzt[k]])].sort();
  }
  return neu;
}

// ---- Auftrag zum Kopieren -----------------------------------------------------------------
const strich = (l) => l.map((x) => '- ' + x).join('\n');
export function auftrag(p, d) {
  const t = [`Unterrichtsorganizer, Paket ${p.nr}: ${p.titel}`, '',
    `Repository: ${REPO}`, `Empfehlung: Claude ${p.modell}, Anstrengung ${p.anstrengung}`, '',
    'Worum es geht', p.kurz, ''];
  if (p.warten) t.push('Vorher muss klar sein', `${p.warten.art}: ${p.warten.text}`, 'Prüf das zuerst. Fehlt es noch, sag mir das, bevor du baust.', '');
  t.push('Zuerst lesen', strich(['`CLAUDE.md` ganz und arbeite danach', `\`PLAN.md\`: Stand, Paket ${p.nr} und die Fragen dazu`, ...p.lesen]), '',
    'Vorab prüfen', strich(['Arbeite auf dem neuesten Stand von `main`.', 'Bau die App und vergleich sie mit der veröffentlichten. Passen beide nicht zusammen, melde das zuerst und veröffentliche nichts.', 'Weicht der Code von diesem Auftrag ab, frag mich, bevor du baust.']), '',
    'Ziel', p.ziel, '', 'Aufgaben', strich(p.aufgaben), '',
    'Grenzen', strich([...p.grenzen, 'Nur dieses Paket. Was dir sonst auffällt, kommt als Vorschlag in `PLAN.md`.', 'Keine Namen, Noten oder andere Daten von Schülern. Das Repo ist öffentlich.', 'Meine Notizen und Antworten kommen nicht wörtlich ins Repo. Zeig mir vorher, was du daraus eintragen willst.', 'Echte Daten der App änderst du nur nach meinem Ja und nach einer Sicherung.']), '',
    'Tests', strich([...p.tests, 'Dazu alle Prüfungen aus `CLAUDE.md`, Abschnitt "Ende einer Sitzung".', 'Schreib nur als geprüft auf, was wirklich gelaufen ist, und worauf.']), '',
    'Übergabe', strich(['Arbeite auf einem eigenen Branch und zeig mir das Ergebnis, bei Änderungen an der Oberfläche mit Bildern.', 'Nach `main` führst du erst zusammen, wenn ich Ja sage. App, Übersichtsseite und `main` bringst du dann in einem Zug auf denselben Stand.', '`PLAN.md` und `handoff.md` pflegst du nach `CLAUDE.md`, die Übersichtsseite wird daraus neu gebaut.',
      p.pruefen.length ? 'Sag mir am Ende, was ich selbst prüfen muss: ' + p.pruefen.map((id) => `${d.tests.find((x) => x.id === id).titel} (${id})`).join(', ') + '.' : 'Sag mir am Ende in drei Sätzen, was neu ist und was du nicht prüfen konntest.']));
  return t.join('\n');
}

export function bauen(planText, bisher, alt, vorlage, gebaut) {
  const d = lesen(planText);
  const kennungen = kennungenPruefen(d, bisher);
  const ziele = new Set(['idee', ...d.fragen.map((f) => 't-' + f.id), ...d.tests.map((t) => 'n-' + t.id)]);
  // Fällt eine Kennung weg, landet der alte Eintrag im Ideenfeld statt im Nichts.
  const ALT = alt.map(([k, z]) => [k, ziele.has(z) ? z : 'idee']);
  const daten = { ...d, pakete: d.pakete.map((p) => ({ ...p, auftrag: auftrag(p, d) })), orte: Object.entries(ORTE).map(([id, [titel, bsp]]) => ({ id, titel, bsp })), alt: ALT, repo: REPO, gebaut };
  delete daten.abgelegt;
  if (vorlage.split('/*DATEN*/').length !== 2) throw new Error('arbeitsstand/vorlage.html: Platzhalter /*DATEN*/ muss genau einmal vorkommen');
  const js = 'const DATEN = ' + JSON.stringify(daten).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029') + ';';
  return { html: vorlage.replace('/*DATEN*/', () => js), kennungen, daten };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const lies = (n) => readFileSync(new URL(n, root), 'utf8');
  const kPfad = new URL('arbeitsstand/kennungen.json', root);
  const heute = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Berlin' }).format(new Date());
  const { html, kennungen, daten } = bauen(lies('PLAN.md'), existsSync(kPfad) ? JSON.parse(readFileSync(kPfad, 'utf8')) : {}, JSON.parse(lies('arbeitsstand/alte-texte.json')).zuordnung, lies('arbeitsstand/vorlage.html'), heute);
  writeFileSync(new URL('arbeitsstand/index.html', root), html);
  writeFileSync(kPfad, JSON.stringify(kennungen, null, 1) + '\n');
  console.log(`arbeitsstand/index.html geschrieben: ${daten.pakete.length} offene Pakete, ${daten.fragen.length} Fragen, ${daten.tests.length} Prüfschritte`);
}
