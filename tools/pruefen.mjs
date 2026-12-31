// Alle Prüfungen in einem Befehl, hier wie bei GitHub: node tools/pruefen.mjs
//   --browser=firefox|webkit   nur die Oberfläche in diesem Browser (Vorgabe: alles, in Chromium)
//   --nur=muster               nur die Prüfungen, deren Name passt, zum Beispiel --nur=kontrast
//   --gegenprobe               baut in eine Kopie Fehler ein und verlangt, dass die Prüfungen scheitern
// Braucht keine echten Daten: Der Bestand kommt aus fixtures/schule.mjs und ist erfunden. Endet mit Code 1, wenn etwas scheitert.
import { spawn } from 'node:child_process';
import { cpSync, existsSync, symlinkSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = fileURLToPath(new URL('..', import.meta.url));
const wert = (n) => (process.argv.find((a) => a.startsWith('--' + n + '=')) || '').split('=').slice(1).join('=');
const browser = wert('browser') || 'chromium', nur = wert('nur') && new RegExp(wert('nur'));
const tmp = mkdtempSync(join(tmpdir(), 'uo-pruefen-')), bilder = process.env.BILDER || join(tmp, 'bilder');
mkdirSync(bilder, { recursive: true });

function lauf(name, args, env, ordner = REPO) {
  return new Promise((fertig) => {
    const start = Date.now(); let text = '';
    const p = spawn(process.execPath, args, { cwd: ordner, env: { ...process.env, ...env } });
    p.stdout.on('data', (d) => { text += d; }); p.stderr.on('data', (d) => { text += d; });
    p.on('close', (code) => fertig({ name, code, text, dauer: Math.round((Date.now() - start) / 1000) }));
  });
}
const drucke = (r) => {
  console.log((r.code ? 'FEHLER  ' : 'ok      ') + r.name + ' (' + r.dauer + ' s)');
  if (r.code) {
    console.log(r.text.split('\n').slice(-80).map((z) => '    ' + z.slice(0, 600)).join('\n'));
    // GitHub zeigt solche Zeilen direkt an der Änderung
    if (process.env.GITHUB_ACTIONS) console.log('::error title=' + r.name + '::' + r.text.trim().slice(-3000).replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A'));
  }
};

// Klickziele der erfundenen Schule für test/kontrast.cjs. Fehlt eines, meldet das Skript "NICHT GEPRÜFT" und scheitert.
const KONTRAST = {
  KFACH: 'englisch', KUNT: '#un-start-englisch-lk11-2026-27|?#un-los|#un-ph-p1', KOFFEN: '#un-a-a22-offen', KKLASSE: 'englisch-lk11-2026-27',
  KLEER: 'englisch-the-kite-runner', KTERMINE: 'englisch-lk11-2026-27', KTERMIN: 'lk11-2026-27-klausur-1', KNEU: '1', KVAR: 'p1', KTPS: '#un-ph-p1;#un-ph-p7',
};
// Zweiter Bestand: jede Folienart, offene Hausaufgabe und Merkzettel
const KONTRAST_FOLIEN = { ...KONTRAST, KNEU: '', KFOLIEN: '1', KMIT: 'religion-gk11-2026-27' };

async function gegenprobe() {
  // Je Fehler: Datei, alter Text, neuer Text, welche Prüfung ihn finden muss und was in ihrer Meldung steht. Sonst zählte auch ein Absturz aus anderem Grund.
  const FEHLER = [
    ['core', 'src/core.js', "return ((w % 2) + 2) % 2 === 0 ? 'A' : 'B';", "return ((w % 2) + 2) % 2 === 0 ? 'B' : 'A';", ['--test', 'test/core.test.mjs'], /not ok .*(A-|B-|Turnus|turnus)/i],
    ['oberfläche', 'src/app.html', "'An diesem Tag hast du keinen Unterricht.'", "'Heute ist frei.'", ['test/ui.mjs'], /An diesem Tag hast du keinen Unterricht/],
  ];
  let schlecht = 0;
  for (const [name, datei, alt, neu, args, meldung] of FEHLER) {
    const ziel = join(tmp, 'kopie-' + FEHLER.findIndex((x) => x[0] === name));
    for (const d of ['src', 'test', 'tools', 'fixtures', 'prompts', 'icons']) cpSync(join(REPO, d), join(ziel, d), { recursive: true });
    // Auf GitHub liegt Playwright im Repo-Ordner, die Kopie braucht einen Verweis darauf.
    if (existsSync(join(REPO, 'node_modules'))) symlinkSync(join(REPO, 'node_modules'), join(ziel, 'node_modules'), 'dir');
    const t = readFileSync(join(ziel, datei), 'utf8');
    if (t.split(alt).length !== 2) throw new Error('Gegenprobe ' + name + ': Stelle nicht genau einmal in ' + datei + ' gefunden, bitte in tools/pruefen.mjs anpassen');
    writeFileSync(join(ziel, datei), t.replace(alt, neu));
    const bau = await lauf('bau der Kopie', ['tools/build.mjs'], {}, ziel); if (bau.code) { drucke(bau); return 1; }
    const r = await lauf(name, args, {}, ziel);
    const gefunden = r.code && meldung.test(r.text);
    console.log((gefunden ? 'ok      Fehler gefunden: ' : r.code ? 'FEHLER  gescheitert, aber woanders: ' : 'FEHLER  nicht bemerkt: ') + name + ' (' + r.dauer + ' s)');
    if (!gefunden) { schlecht += 1; console.log(r.text.split('\n').slice(-40).join('\n').slice(0, 4000)); }
  }
  return schlecht;
}

let schlecht = 0;
if (process.argv.includes('--gegenprobe')) schlecht = await gegenprobe();
else {
  const bau = await lauf('bau', ['tools/build.mjs']); drucke(bau); if (bau.code) process.exit(1);
  const store = join(tmp, 'schule.json');
  const fx = await lauf('erfundene Schule', ['fixtures/schule.mjs', store]); drucke(fx); if (fx.code) process.exit(1);
  const folien = join(tmp, 'folien.json');
  const fx2 = await lauf('erfundene Schule mit Folien', ['fixtures/schule.mjs', folien, '--folien']); drucke(fx2); if (fx2.code) process.exit(1);
  let liste = [['oberfläche', ['test/ui.mjs', join(bilder, 'ui')]]];
  if (browser === 'chromium') {
    liste = [
      ['rechnen', ['--test', 'test/core.test.mjs']],
      ['übersichtsseite', ['--test', 'test/arbeitsstand.test.mjs']],
      ['übersichtsseite im browser', ['test/arbeitsstand-ui.mjs', join(bilder, 'arbeitsstand')]],
      ...liste,
      ['kontrast editor', ['test/kontrast.cjs', store], { ...KONTRAST, NUR: '^editor' }],
      ['kontrast übrige', ['test/kontrast.cjs', store], { ...KONTRAST, NUR: '^(?!editor)' }],
      ['kontrast folien', ['test/kontrast.cjs', folien], { ...KONTRAST_FOLIEN, NUR: 'folie|^mit' }],
      ['tafeltest', ['test/tafeltest.mjs', join(bilder, 'tafeltest')]],
      ...readdirSync(join(REPO, 'test')).filter((f) => /^echt-.*\.mjs$/.test(f)).sort().map((f) => [f.slice(0, -4), ['test/' + f, store, join(bilder, f.slice(0, -4))]]),
    ];
  }
  if (nur) liste = liste.filter(([n]) => nur.test(n));
  if (!liste.length) { console.log('Keine Prüfung passt zu --nur'); process.exit(1); }
  const alle = liste.length, ergebnis = [];
  await Promise.all([1, 2, 3].map(async () => { while (liste.length) { const [n, a, e] = liste.shift(); const r = await lauf(n, a, { ...e, BROWSER: browser }); drucke(r); ergebnis.push(r); } }));
  schlecht = ergebnis.filter((r) => r.code).length;
  console.log(schlecht ? '\n' + schlecht + ' von ' + alle + ' Prüfungen gescheitert (' + browser + ')' : '\nAlle ' + alle + ' Prüfungen bestanden (' + browser + ')');
}
rmSync(tmp, { recursive: true, force: true });
process.exit(schlecht ? 1 : 0);
