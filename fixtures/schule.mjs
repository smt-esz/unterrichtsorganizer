// Erfundene Schule für die Tests test/echt-*.mjs, test/kontrast.cjs und für Bilder. Keine echten Texte, Termine, Namen oder Noten.
// Kennungen, Titel und Reihenfolge entsprechen dem, was die Tests ansprechen. Alles andere ist ausgedacht.
// Datei schreiben: node fixtures/schule.mjs <ziel.json>
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const V = { schemaVersion: 2 };
const auftrag = (id, text, eh, mehr) => ({ id, text, ebene: 1, symbole: ['edit'], erwartungshorizont: eh, ...mehr });
const phase = (id, titel, phasentyp, sozialform, minuten, auftraege, folien, mehr) => ({ id, titel, phasentyp, sozialform, minuten, auftraege, folien: folien || [], ...mehr });
const raster = (tag, stunden, mehr) => stunden.map((stunde) => ({ wochentag: tag, stunde, ...mehr }));

export function schule() {
  const d = {};
  // ---- Englisch: Leistungskurs 11 --------------------------------------------------
  const E = 'faecher/englisch', IS = E + '/reihen/individual-and-society', LK = 'lk11-2026-27', IAS = E + '/laeufe/' + LK + '-individual-and-society';
  d[E] = { ...V, name: 'Englisch', sprache: 'en', farbe: '#F2C230' };
  d[E + '/lerngruppen/' + LK] = { ...V, name: 'Leistungskurs Englisch 11', jahrgang: 11, schuljahr: '2026-27', turnusAnker: '2026-11-02', grosseNotenSoll: 2, kleineNotenSoll: 3,
    wochenraster: [...raster('Mo', [3, 4], { minuten: 40, turnus: 'A' }), ...raster('Mi', [3, 4], { minuten: 40 }), ...raster('Do', [3, 4], { minuten: 40 })] };
  d[IS] = { ...V, titel: 'Individual and Society', jahrgang: 11, leitfrage: 'How much of me is my own choice?', reife: 'voll',
    ziele: ['Discuss a question in a group', 'Write a short comment'],
    // Ohne Leitfragen, damit die Titel der Unterthemen auf der Folie stehen (so auch der Bestand in Englisch).
    unterthemen: [
      { id: 'u01', titel: 'Identity', kurzname: 'Identity', ziele: ['Describe identity'] },
      { id: 'u02', titel: 'Utopia', kurzname: 'Utopia', ziele: ['Invent a society'] },
      { id: 'u03', titel: 'Dictated identity', kurzname: 'Dictated identity', ziele: ['Compare two texts'] },
      { id: 'u04', titel: 'Normalcy and identity', kurzname: 'Normalcy', ziele: ['Take part in a seminar'] }],
    stunden: ['s01', 's02', 's03', 's04', 's05', 's08', 's07'], geplanteStunden: 7,
    advanceOrganizer: { leitfrage: 'How much of me is my own choice?', stationen: ['Identity', 'Utopia', 'Dictated identity', 'Normalcy'], ziele: ['I can discuss a question.'], kompetenzen: ['Speaking'] },
    quelle: 'Erfunden für die Tests', unsicher: [] };
  const kurzeStunde = (titel, unterthemaId, frage, tagesziel, n) => ({ ...V, titel, unterthemaId, frage, tagesziel, minuten: 80, phasen: [
    phase('p1', 'Lead-in', 'einstieg', 'Plenum', 10, [auftrag('a' + n + '1', 'Say one sentence about the word on the board.', 'Any sentence that fits the word.')]),
    phase('p2', 'Reading', 'erarbeitung', 'Partnerarbeit', 45, [auftrag('a' + n + '2', 'Read the short text. Underline three key words.', 'Three key words with a reason.'), auftrag('a' + n + '3', 'Compare your key words with your partner.', 'Partners agree on two words.')]),
    phase('p3', 'Discussion', 'diskussion', 'Plenum', 25, [auftrag('a' + n + '4', 'Share your result with the class.', 'Two or three clear results.')])] });
  const s = (id, x) => { d[IS + '/stunden/' + id] = x; };
  s('s01', kurzeStunde('Three words for me', 'u01', 'Which three words describe me?', 'You can describe yourself in three words.', 1));
  s('s02', kurzeStunde('A mask for every day', 'u01', 'When do we wear a mask?', 'You can explain why people change their behaviour.', 2));
  s('s03', kurzeStunde('Names and labels', 'u03', 'What does a label do to a person?', 'You can explain the effect of a label.', 3));
  s('s04', kurzeStunde('An island of our own', 'u02', 'Which rules does an island need?', 'You can write five rules for an island.', 4));
  s('s05', kurzeStunde('The perfect town', 'u02', 'Is a perfect town possible?', 'You can judge an invented town.', 5));
  // s08 steht vor s07. Reihenfolge der Phasen mit Absicht nicht nach der Kennung.
  const p1 = (think, variante) => phase('p1', 'Open questions', 'einstieg', 'Partnerarbeit', 15, [
    auftrag('a22', 'THINK: ' + think, 'Questions that start with why or how.', { symbole: ['lightbulb'] }),
    auftrag('a23', 'PAIR: Compare your questions and choose the best two.', 'Two open questions per pair.', { symbole: ['forum'] }),
    auftrag('a24', 'SHARE: Read out one question.', 'Five to eight questions on the board.', { symbole: ['groups'] })],
    [{ id: 'f10', typ: 'bild', inhalt: { titel: 'A door in the wall', alt: 'Eine Tür in einer Mauer', assetId: 'bild-tuer' } },
      { id: 'f11', typ: 'bild', inhalt: { titel: 'A second door', alt: 'Eine zweite Tür', assetId: 'bild-tuer2' }, aus: true },
      { id: 'f12', typ: 'bild', inhalt: { titel: 'A window', alt: 'Ein Fenster', assetId: 'bild-fenster' }, aus: true }], { variante });
  const aktiv = p1('Look at the picture and write down two open questions.', 'v4'), frueher = p1('Look at the picture. What do you see? Make a list.', 'v3');
  frueher.minuten = 10; frueher.sozialform = 'Einzelarbeit'; frueher.auftraege.pop();
  const ganzAlt = p1('Write down one question.', 'v1');
  s('s08', { ...V, titel: 'Socratic Seminar: preparation', unterthemaId: 'u04', frage: 'How do we prepare for a good conversation about a text?', tagesziel: 'You can write open questions for a conversation.', minuten: 80,
    notizPrivat: 'Red thread: from the picture to the questions of the seminar.',
    phasen: [
      aktiv,
      phase('p6', 'What makes a question open?', 'input', 'Plenum', 10, [], [{ id: 'f1', typ: 'merk', inhalt: { titel: 'Open question', text: 'An open question has more than one good answer.', punkte: ['It starts with why or how.', 'You need the text to answer it.'] } }, { id: 'f4', typ: 'leer', inhalt: { titel: 'Your questions' }, aus: true }]),
      phase('p7', 'Reading', 'erarbeitung', 'Einzelarbeit', 20, [auftrag('a25', 'Read the text and mark two places you do not understand.', 'Two marked places.'), auftrag('a26', 'Explain one place to your partner.', 'A short explanation in own words.')], [{ id: 'f15', typ: 'aufgaben' }, { id: 'f16', typ: 'merk', inhalt: { titel: 'How to mark', text: 'One line for important, two lines for unclear.' } }],
        { material: ['Text "The perfect town", eine Seite (erfunden)'] }),
      phase('p2', 'Rules', 'input', 'Plenum', 5, [auftrag('a27', 'Read the rules of the seminar.', 'All rules are clear.')]),
      phase('p3', 'Prepare the seminar', 'erarbeitung', 'Gruppenarbeit', 25, [auftrag('a28', 'Write three open questions about the text.', 'Three open questions with a line number.'), auftrag('a29', 'Socratic seminar: decide who speaks first.', 'Each group names a starter question.')]),
      phase('p5', 'Exit ticket', 'abschluss', 'Einzelarbeit', 5, [], [{ id: 'f2', typ: 'exit', inhalt: { zeilen: [{ zahl: 1, text: 'question I want to ask' }] } }])] });
  const variante = (v, ph, mehr) => { d[IS + '/stunden/s08/varianten/p1-' + v] = { ...V, phaseId: 'p1', variante: v, phase: ph, erstellt: '2026-12-0' + v.slice(1), ...mehr }; };
  variante('v1', ganzAlt, { archiviert: true }); variante('v3', frueher); variante('v4', aktiv);
  s('s07', { ...V, titel: 'Socratic Seminar', unterthemaId: 'u04', frage: 'What does a good conversation about a text sound like?', tagesziel: 'You can lead a conversation about a text.', minuten: 80, phasen: [
    phase('p1', 'Warm-up', 'einstieg', 'Plenum', 5, [auftrag('a30', 'Read your question from last time.', 'One question each.')]),
    phase('p2', 'Seminar rules', 'input', 'Plenum', 10, [auftrag('a31', 'Choose one rule and explain it.', 'Rules in own words.')], [{ id: 'f1', typ: 'tabelle', inhalt: { titel: 'Useful phrases', kopf: ['Agree', 'Disagree'], zeilen: [['I agree because ...', 'I see it differently because ...'], ['That is a good point.', 'Where is that in the text?']] } }]),
    phase('p3', 'Seminar', 'diskussion', 'Gruppenarbeit', 45, [auftrag('a32', 'Inner circle: discuss the questions.', 'Everybody speaks twice.'), auftrag('a33', 'Outer circle: note two strong ideas.', 'Two ideas with a reason.')], [{ id: 'f2', typ: 'mindmap', inhalt: { titel: 'What makes a good talk?', mitte: 'Good talk', aeste: [{ text: 'Listen', punkte: ['eye contact', 'no phones'] }, { text: 'Ask' }, { text: 'Use the text', punkte: ['line numbers'] }] } }]),
    phase('p4', 'Feedback', 'abschluss', 'Plenum', 20, [auftrag('a34', 'Say what went well and what to change.', 'One point each.')], [{ id: 'f3', typ: 'exit', inhalt: {} }])] });
  const leereReihe = (titel, jahrgang) => ({ ...V, titel, jahrgang, ziele: [], unterthemen: [], stunden: [], reife: 'skizze', quelle: 'Erfunden für die Tests' });
  d[E + '/reihen/the-kite-runner'] = leereReihe('The Kite Runner', 11);
  d[E + '/reihen/media-and-me'] = leereReihe('Media and me', 11);
  d[IAS] = { ...V, lerngruppeId: LK, reiheId: 'individual-and-society', schuljahr: '2026-27', status: 'laufend', start: '2026-10-26', ende: '2026-12-15', position: { stundeId: 's08', phaseId: 'p5' } };
  d[E + '/laeufe/' + LK + '-the-kite-runner'] = { ...V, lerngruppeId: LK, reiheId: 'the-kite-runner', schuljahr: '2026-27', status: 'geplant' };
  const log = (datum, stundeId, mehr) => { d[IAS + '/stunden/' + datum] = { ...V, datum, stundeId, abgeschlossen: true, nachbereitet: true, ...mehr }; };
  const lief = { p1: 'v4', p6: 'v1', p7: 'v1', p2: 'v1', p3: 'v1', p5: 'v1' };
  log('2026-11-26', 's01', { auftraege: { a11: 'erledigt', a12: 'erledigt', a13: 'erledigt', a14: 'erledigt' } });
  log('2026-12-02', 's02'); log('2026-12-03', 's03', { notiz: 'Zeit reichte gut.' }); log('2026-12-09', 's04'); log('2026-12-10', 's05');
  log('2026-12-13', 's08', { abgeschlossen: false, auftraege: { a22: 'erledigt', a23: 'erledigt', a24: 'erledigt', a25: 'erledigt', a26: 'erledigt', a27: 'erledigt', a28: 'erledigt' }, varianten: lief });
  log('2026-12-14', 's08', { abgeschlossen: false, auftraege: { a29: 'offen' }, varianten: lief });
  const t = (id, x) => { d[E + '/termine/' + LK + '-' + id] = { ...V, lerngruppeId: LK, ...x }; };
  t('klausur-1', { typ: 'klausur', datum: '2026-11-09', titel: 'Exam 1 (11/I)', dauerMinuten: 135, leistungsart: 'grosseNote', zurueckgegeben: '2026-11-25' });
  t('klausur-2', { typ: 'klausur', datum: '2027-01-11', titel: 'Exam 2 (11/I)', dauerMinuten: 135 });
  t('utopia-projekt', { typ: 'abgabe', datum: '2026-09-24', titel: 'Build Your Own Utopia', leistungsart: 'kleineNote', zurueckgegeben: '2026-10-08' });
  t('socratic-seminar', { typ: 'sonstiges', datum: '2026-12-16', bis: '2026-12-17', titel: 'Socratic Seminar (graded contribution)', leistungsart: 'kleineNote', unsicher: [] });

  // ---- Religion: Grundkurs 11 und Klasse 7 ----------------------------------------------
  const RE = 'faecher/religion', GK = 'gk11-2026-27', WW = RE + '/reihen/wirklichkeit-und-wahrheit';
  d[RE] = { ...V, name: 'Evangelische Religion', sprache: 'de', farbe: '#5E3144' };
  d[RE + '/lerngruppen/' + GK] = { ...V, name: 'Grundkurs Religion 11', jahrgang: 11, schuljahr: '2026-27', grosseNotenSoll: 1, kleineNotenSoll: 2, wochenraster: raster('Fr', [1, 2]) };
  d[RE + '/lerngruppen/kl7-2026-27'] = { ...V, name: 'Klasse 7', jahrgang: 7, schuljahr: '2026-27', wochenraster: raster('Do', [7, 8]) };
  d[WW] = { ...V, titel: 'Wirklichkeit und Wahrheit', jahrgang: 11, leitfrage: 'Was ist wirklich?', reife: 'voll', ziele: ['Zwei Sichtweisen vergleichen'],
    unterthemen: [{ id: 'u1', titel: 'Wahrnehmung', kurzname: 'Wahrnehmung', leitfrage: 'Wie nehmen wir wahr?', ziele: [] }, { id: 'u2', titel: 'Wahrheit', kurzname: 'Wahrheit', leitfrage: 'Gibt es eine Wahrheit für alle?', ziele: [] }],
    stunden: ['s01', 's02', 's03', 's04'], advanceOrganizer: { leitfrage: 'Was ist wirklich?', stationen: ['Wahrnehmung', 'Wahrheit'], ziele: ['Ich kann zwei Sichtweisen vergleichen.'] }, quelle: 'Erfunden für die Tests' };
  const reli = (titel, unterthemaId, frage, n) => ({ ...V, titel, unterthemaId, frage, tagesziel: 'Du kannst deine Meinung zu dieser Frage begründen.', minuten: 90, phasen: [
    phase('p1', 'Einstieg', 'einstieg', 'Plenum', 15, [auftrag('b' + n + '1', 'Schau dir das Bild an und sag, was dir zuerst auffällt.', 'Verschiedene Beobachtungen.')]),
    phase('p2', 'Erarbeitung', 'erarbeitung', 'Gruppenarbeit', 55, [auftrag('b' + n + '2', 'Lest den kurzen Text und schreibt zwei Aussagen heraus.', 'Zwei Aussagen je Gruppe.'), auftrag('b' + n + '3', 'Entscheidet, welcher Aussage ihr zustimmt.', 'Entscheidung mit Begründung.')]),
    phase('p3', 'Abschluss', 'abschluss', 'Plenum', 20, [auftrag('b' + n + '4', 'Stellt eure Entscheidung vor.', 'Kurze Vorstellung.')])] });
  d[WW + '/stunden/s01'] = reli('Was sehe ich eigentlich?', 'u1', 'Sehen alle dasselbe?', 1); d[WW + '/stunden/s02'] = reli('Bilder im Kopf', 'u1', 'Woher kommen meine Bilder?', 2);
  d[WW + '/stunden/s03'] = reli('Wahr oder richtig?', 'u2', 'Was unterscheidet wahr und richtig?', 3); d[WW + '/stunden/s04'] = reli('Eine Wahrheit für alle?', 'u2', 'Kann es eine Wahrheit für alle geben?', 4);
  d[RE + '/laeufe/' + GK + '-wirklichkeit-und-wahrheit'] = { ...V, lerngruppeId: GK, reiheId: 'wirklichkeit-und-wahrheit', schuljahr: '2026-27', status: 'laufend', start: '2026-11-13', ende: '2027-01-22', position: { stundeId: 's03' } };
  d[RE + '/laeufe/' + GK + '-wirklichkeit-und-wahrheit/stunden/2026-12-11'] = { ...V, datum: '2026-12-11', stundeId: 's02', abgeschlossen: true, nachbereitet: true };
  d[RE + '/reihen/regeln-und-freiheit'] = { ...leereReihe('Regeln und Freiheit', 7), leitfrage: 'Wozu gibt es Regeln?' };
  d[RE + '/laeufe/kl7-2026-27-regeln-und-freiheit'] = { ...V, lerngruppeId: 'kl7-2026-27', reiheId: 'regeln-und-freiheit', schuljahr: '2026-27', status: 'geplant', start: '2027-01-07', ende: '2027-02-04' };

  // ---- Kalender: erfundener Schulkalender mit dem Tippfehler der echten Quelle, den die Tests ansprechen --------
  const e = (uid, von, bis, titel, art) => ({ uid, von, bis, titel, art });
  d['kalender/2026-27'] = { ...V, schuljahr: '2026-27', quelle: 'Erfunden für die Tests', abgerufen: '2026-12-01', ereignisse: [
    e('k1', '2026-10-12', '2026-10-24', 'Herbstferien', 'ferien'), e('k2', '2026-12-23', '2027-01-02', 'Weihnachferien', 'ferien'), e('k3', '2027-02-08', '2027-02-19', 'Winterferien', 'ferien'),
    e('k4', '2027-03-26', '2027-04-02', 'Osterferien', 'ferien'), e('k5', '2027-07-10', '2027-08-20', 'Sommerferien', 'ferien'), e('k6', '2027-05-07', '2027-05-07', 'Pfingstferien', 'ferien'),
    e('k7', '2026-12-18', '2026-12-18', 'pädagogischer Tag', 'frei'), e('k8', '2027-01-22', '2027-01-22', 'Notenschluss 5-11', 'sonstiges')] };
  d['feiertage/2026'] = { ...V, jahr: 2026, tage: [{ datum: '2026-11-18', name: 'Buß- und Bettag' }, { datum: '2026-12-25', name: '1. Weihnachtstag' }, { datum: '2026-12-26', name: '2. Weihnachtstag' }] };
  d['feiertage/2027'] = { ...V, jahr: 2027, tage: [{ datum: '2027-01-01', name: 'Neujahr' }, { datum: '2027-03-26', name: 'Karfreitag' }, { datum: '2027-03-29', name: 'Ostermontag' }] };
  return JSON.parse(JSON.stringify(d));   // jede Stelle ein eigenes Objekt
}
// Dieselbe Schule, in der die nächste Englischstunde in Phase p1 jede Folienart einmal hat (f1 bis f9). Für test/kontrast.cjs mit KFOLIEN=1.
export function schuleMitFolien() {
  const d = schule(), st = d['faecher/englisch/reihen/individual-and-society/stunden/s08'], ph = st.phasen[0];
  ph.auftraege[0].boxen = [{ art: 'hilfe', text: 'Start with why or how.' }];
  ph.folien = [
    { id: 'f1', typ: 'merk', inhalt: { titel: 'Remember', text: 'An open question has more than one good answer.', punkte: ['Why?', 'How?'] } },
    { id: 'f2', typ: 'tabelle', inhalt: { titel: 'Two kinds of questions', kopf: ['Open', 'Closed'], zeilen: [['Why does she leave?', 'Does she leave?'], ['How do you know?', 'Is it true?']] } },
    { id: 'f3', typ: 'mindmap', inhalt: { titel: 'Ideas', mitte: 'Questions', aeste: [{ text: 'Why', punkte: ['reason', 'cause'] }, { text: 'How' }, { text: 'What if' }] } },
    { id: 'f4', typ: 'bild', inhalt: { titel: 'A door in the wall', alt: 'Eine Tür in einer Mauer', assetId: 'bild-tuer' } },
    { id: 'f5', typ: 'exit', inhalt: { zeilen: [{ zahl: 2, text: 'things I learned' }, { zahl: 1, text: 'question I still have' }] } },
    { id: 'f6', typ: 'leer', inhalt: { titel: 'Your ideas', text: 'We collect them here.' } },
    { id: 'f7', typ: 'stufen', inhalt: { titel: 'Choose your task', karten: [{ text: 'Find one open question.', punkte: ['Use the text.'] }, { text: 'Find two open questions.' }, { text: 'Find two and rank them.' }] } },
    { id: 'f8', typ: 'box', inhalt: { titel: 'Help', boxen: [{ art: 'hilfe', text: 'Look at line 14.' }, { art: 'experte', text: 'Compare with the first text.' }] } },
    { id: 'f9', typ: 'tps', inhalt: { schritte: [{ name: 'Think', text: 'Look at the picture.', minuten: 3, sozialform: 'Einzelarbeit' }, { name: 'Pair', text: 'Compare.', minuten: 5, sozialform: 'Partnerarbeit' }] } }];
  // Geplante Hausaufgabe in Religion, damit der Vorschlag "Übernehmen" beim Unterrichten dasteht
  ['s02', 's03', 's04'].forEach((x) => { d['faecher/religion/reihen/wirklichkeit-und-wahrheit/stunden/' + x].hausaufgabe = { text: 'Schreib deine Meinung in drei Sätzen auf.' }; });
  d['faecher/religion/laeufe/gk11-2026-27-wirklichkeit-und-wahrheit/stunden/2026-12-04'] = { ...V, datum: '2026-12-04', stundeId: 's01', abgeschlossen: true, nachbereitet: true, hausaufgabe: { text: 'Lies den kurzen Text noch einmal.' }, merkzettel: { text: 'Karten mitbringen' } };
  return d;
}
if (process.argv[2] && import.meta.url === pathToFileURL(process.argv[1]).href) { writeFileSync(process.argv[2], JSON.stringify(process.argv.includes('--folien') ? schuleMitFolien() : schule())); console.log(process.argv[2] + ' geschrieben'); }
