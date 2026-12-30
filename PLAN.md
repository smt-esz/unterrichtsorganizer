# Plan

Diese Datei ist die einzige Stelle, an der steht, was offen ist und was als Nächstes dran ist. Gepflegt wird sie nach dem Protokoll in `CLAUDE.md`. Die Seite "Unterrichtsorganizer Pakete" mit den Bereichen Pakete und Prüfen wird aus ihr gebaut (`node tools/build-arbeitsstand.mjs`) und nie von Hand geändert.

Aufbau, den das Bauskript erwartet:

- Jedes Paket, jede Frage und jeder Prüfschritt ist ein `###` mit fester Kennung vor dem `·`. Die Kennung bleibt, auch wenn sich der Wortlaut ändert. An ihr hängen Leonarts Häkchen, Notizen und Antworten. Fällt etwas weg, kommt die Kennung unter "Abgelegte Kennungen" und wird nie neu vergeben.
- Darunter stehen Felder als `- Name: Wert`, Listen eingerückt mit zwei Leerzeichen.
- Paketnummern bleiben. Die nächste freie Nummer ist 46.
- Der Plan bis zum 30.12.2026 mit allen Bauberichten liegt in `berichte/2026-12-30-plan-vor-dem-umbau.md`.

## Stand

Stand: 30.12.2026. Alles Wichtige für eine Stunde ist gebaut: planen, unterrichten mit Tafel, nachbereiten, Kalender, PDF und Sicherung. Die Reste vom Tastaturfehler sind weg, die alten Zweige auf GitHub auch. Bild, Merkkasten, Tabelle und Kästen kannst du auf der Folie anfassen, ziehen und verschieben. Auf echten Geräten ist davon fast nichts geprüft. Deshalb bringt dir der Bereich Prüfen gerade mehr als ein neues Paket.

## Reihenfolge

Von oben nach unten. Zeilen mit "Prüfen" sind Schritte für Leonart, die ein Paket öffnen.

1. Prüfen tafeltest · Fünf Minuten an der Tafel entscheiden, ob Paket 34 so gebaut werden kann.
2. Paket 34 · Kernfunktion laut deiner Entscheidung vom 26.12.2026: unterrichten auch ohne Internet.
3. Paket 36 · Kleine Haken beim Abschließen und an der Tafel, die im Alltag jede Stunde auffallen.
4. Paket 45 · Dein Kommentar vom 30.12.2026: Jede Folienart soll sich einstellen lassen. Erst deine Antwort, welche Einstellungen fehlen.
5. Paket 19 · Spart dir beim Planen am meisten Zeit. Steht der Tafeltest noch aus, nimm es vor 34.
6. Paket 14 · Danach haben die Stunden ihre endgültige Form für Material.
7. Paket 18a · Folien wie in deiner bestätigten PowerPoint. Braucht zwei Dateien von dir.
8. Paket 18b · Setzt auf 18a auf.
9. Paket 38 · Erst mit den Bildern ist die Sicherung vollständig.
10. Paket 39 · Prüft jede Änderung von selbst, auch in Safari und Firefox.
11. Paket 26 D · Hilft, sobald Phasen mehrere Fassungen haben.
12. Paket 26 E · Praktisch im Unterricht, hält aber nichts auf.
13. Paket 37 · Wörter und Kleinigkeiten in der Oberfläche.
14. Paket 11 · Sammelt deine Prüfliste ein und repariert, was nicht klappt.
15. Paket 12 · Zuletzt, damit die Fachprojekte nur einmal umlernen müssen.

## Pakete

### 34 · Unterrichten ohne Internet
- Art: Plan
- Phase: vor 1.0
- Größe: groß
- Modell: Opus 5.6
- Anstrengung: xhigh
- Wartet auf: Tafel: der Tafeltest auf deinem Laptop mit der ViewSonic-Tafel
- Braucht Prüfschritt: tafeltest
- Kurz: Eine Datei auf deinem Laptop zeigt dir die Lehreransicht und der Klasse nur die Folie. Du kannst unterrichten, auch wenn das WLAN streikt.
- Lesen:
  - `handoff.md`: "Paket 34: Unterrichten ohne Internet, Vorarbeit" samt Nachtrag, "Paket 7", "Paket 32"
  - `tafeltest/tafeltest.html` und `test/tafeltest.mjs`
- Ziel: Auf dem Windows-Laptop läuft die Lehreransicht, die Tafel zeigt als erweiterter Bildschirm nur die Folie, ohne Internet und ohne zweites Gerät.
- Aufgaben:
  - Zuerst das Ergebnis des Tafeltests lesen. Zeigt die Tafel dasselbe wie der Laptop oder ist die Verzögerung zu groß, erst mit Leonart klären, dann bauen.
  - `tools/build.mjs` baut aus demselben `src/` zusätzlich eine Datei "Unterricht" für Firefox (Leonarts Browser), Edge und Chrome. Schriften liegen in der Datei, nichts lädt aus dem Internet. Kein eigenes Layout.
  - Lokaler Speicher anstelle der Datenbank, mit derselben Schnittstelle, die `src/app.html` heute nutzt. Ein Neuladen mitten in der Stunde verliert nichts.
  - "Tafel öffnen" macht mit einem Klick das zweite Fenster auf. In Firefox zieht Leonart es einmal hinüber. Das Tafelfenster bekommt nur Schülerdaten, nicht den ganzen Bestand. Vollbild per Knopf an der Tafel oder F11.
  - Im Artifact "Für den Unterricht mitnehmen": eine Datei mit allen Daten, aufbauend auf "Alles sichern", dazu die hochgeladenen Bilder. Vorher prüfen, ob die Seite ihre Bilder unter `/_blob/` selbst auslesen darf (hat Paket 38 das schon geklärt, von dort übernehmen).
  - Zurückspielen so kurz wie möglich, Leonart findet es sonst nervig. Vorschlag: am Ende der Stunde "Ergebnis kopieren", im Artifact Strg + V, fertig. Nur Logbuch und Position, mit Vergleich vorher. Ist der Stand im Artifact neuer, fragt es. Mehrere Stunden gehen in einem Rutsch, dazu ein Hinweis, was noch nicht zurück ist. Eine Datei als Ausweg.
  - Kleine Änderungen in der Stunde laufen als "Für heute ändern" über das Logbuch, die Nachbereitung im Artifact übernimmt sie auf Wunsch in den Plan. Was genau änderbar ist, sagt die Frage `abweichungen`. Größeres Planen ist in der lokalen Datei ausgeblendet.
  - Spontan etwas zeigen: ein Bild per Strg + V oder Datei, ein Video als Datei. Erst nur in der Lehreransicht, mit einem Klick an die Tafel. Internetvideos zeigt weiter der Browser, ob sie in der lokalen Datei laufen, ist ungeprüft.
  - Aufteilen in zwei Sitzungen. Erste: lokale Datei, Speicher, Tafelfenster, Einlesen. Zweite: Bilder, Zurückspielen, Hinweis auf einen alten Export.
- Grenzen:
  - Der bisherige Weg über das Artifact und ein zweites Fenster bleibt.
  - Erwartungshorizonte, Notizen und Merkzettel gehen nie an das Tafelfenster.
- Tests:
  - Neuer Test für die lokale Datei: hin und zurück, Haken und Position stehen danach im Artifact, die Planung ist unverändert.
  - Abnahme an der echten Tafel per vCast eine ganze Stunde lang, einmal davon ohne Internet. Das macht Leonart.
- Danach prüfen: offline-stunde

### 36 · Unterrichten: Abschluss, Logbuch und Tasten an der Tafel
- Art: Plan
- Phase: vor 1.0
- Größe: mittel
- Modell: Opus 5.6
- Anstrengung: high
- Wartet auf: Entscheidung: deine Antwort zu den vier Regeln für den Unterricht
- Kurz: Ein kurzer Blick in die Stunde hinterlässt keinen Eintrag mehr, und "Stunde schließen" vergisst nichts. Weiterklicken geht dann auch an der Tafel.
- Lesen:
  - `handoff.md`: "Paket 7", "Paket 13", "Paket 24, Teil 1", "Paket 28", "Paket 23"
- Ziel: Beginn, Ende und Weiterklicken einer Stunde verhalten sich so, wie Leonart es entschieden hat.
- Aufgaben:
  - Logbucheintrag erst beim ersten "Weiter", bei einem Haken oder einer Notiz statt schon beim Öffnen.
  - "Stunde schließen" im Hinweis beendet heute nur die Anzeige (`tafelAus` in `src/app.html`). Künftig fragt der Knopf, ob die Stunde abgeschlossen werden soll, samt offenen Aufträgen und Position.
  - Zurück und Weiter an der Tafel per Touch, groß genug für den Finger und ohne Text zu verdecken. Heute gibt es dort nur Menü und Timer.
  - Endet eine Stunde ohne Exit Ticket, erinnert auch die Lehreransicht kurz daran. Bisher steht der Hinweis nur im Editor.
  - Regel beim Abschließen an die Antwort auf `abschlussregel` anpassen, falls sie abweicht.
- Grenzen:
  - Was heute schon im Logbuch steht, bleibt unverändert.
- Tests:
  - Öffnen und wieder verlassen schreibt nichts ins Logbuch.
  - Schließen im zweiten Fenster und danach weiterführen, einmal mit und einmal ohne Abschluss.
  - Weiter an der Tafel und fast gleichzeitig am Laptop: kein Schritt wird doppelt gezählt.
- Danach prüfen: tafel-tasten, tafel-stunde, stunde-ende

### 19 · Presets: fertige Stundenverläufe und Bausteine
- Art: Plan
- Phase: vor 1.0
- Größe: mittel
- Modell: Opus 5.6
- Anstrengung: high
- Wartet auf: nichts
- Kurz: Du beginnst eine neue Stunde mit einem fertigen Verlauf und passt nur noch Aufträge und Zeiten an. Abläufe wie Think-Pair-Share stehen mit einem Klick drin.
- Lesen:
  - `handoff.md`: "Paket 19: Entscheidung vor dem Bau", "Paket 26, Teil B und C", "Paket 29", "Paket 24, Teil 2"
- Ziel: Eine neue Stunde beginnt mit einem fertigen Verlauf, und wiederkehrende Abläufe stehen mit einem Klick in der Stunde.
- Aufgaben:
  - Entschieden (Leonart, 26.12.2026): Bausteine und fertige Verläufe gelten für Englisch und Religion gemeinsam, mit englischem oder deutschem Text je nach Fach. Die Bibliothek liegt deshalb nicht unter `faecher/<fach>/`. Die Fachprojekte ändern sie nicht.
  - Fertige Stundenverläufe beim Anlegen einer Stunde auswählen, dann Titel, Aufträge und Zeiten anpassen.
  - Bausteine einmal festlegen und einfügen: Think-Pair-Share, Sprachhilfe-Tabelle, Exit Ticket 3-2-1, Merkkasten. Aus einer vorhandenen Phase einen Baustein machen.
  - Einfügen kopiert in die Stunde. Spätere Änderungen am Baustein ändern vorhandene Stunden nicht.
  - Vorhandenes weiterverwenden: "Phase holen", die Plus-Leiste und das Anlegen von Stunden.
  - Die neue Sammlung in `UO.SAMMLUNGEN` eintragen, sonst fehlt sie in der Sicherung.
- Grenzen:
  - Vorhandene Stunden werden nicht umgebaut.
- Tests:
  - Eine neue Stunde aus einem Verlauf angelegt und gespeichert.
  - Derselbe Baustein in zwei Stunden, eine Änderung in der einen lässt die andere unberührt.
  - Sichern und Einlesen enthält die Bibliothek.
- Danach prüfen: preset-stunde, neue-stunde

### 14 · Material mit Titel, Lizenz und Bild (Rest)
- Art: Plan
- Phase: vor 1.0
- Größe: klein
- Modell: Opus 5.6
- Anstrengung: high
- Wartet auf: Entscheidung: wie Material gespeichert wird
- Kurz: Material ist bisher nur eine Textzeile. Danach hat es Titel, Lizenz, Dateiname und auf Wunsch ein Bild, und du siehst vor der Stunde, was du mitbringen musst.
- Lesen:
  - `handoff.md`: "Datenmodell v2", "Paket 14, Teil 1", "Paket 5c" (Bilder hochladen)
- Ziel: Material hat eigene Felder, ohne dass eine alte Stunde sich ändert.
- Aufgaben:
  - Felder Titel, Bild, Lizenz (freies Textfeld, Leonart 18.12.2026) und Dateiname. Aufbau nach der Antwort auf `material`.
  - Anzeige in der Stunde, in der Lehreransicht und im PDF.
  - Alte Textzeilen bleiben gültig und lassen sich mit einem Klick in Felder umwandeln.
  - Beispiel zum Ansehen: Englisch s08, Phase p7.
  - `prompts/00-projektanweisung.md` um das neue Format ergänzen.
- Grenzen:
  - Vorhandene Daten nicht von selbst umwandeln.
- Tests:
  - Stunden mit altem Material zeigen vorher und nachher dasselbe.
  - Suche und Sicherung kennen die neuen Felder.
- Danach prüfen: material-felder

### 18a · Folienmaster: Feinschliff an den Folien
- Art: Plan
- Phase: vor 1.0
- Größe: mittel
- Modell: Opus 5.6
- Anstrengung: high
- Wartet auf: Datei: deine beiden Dateien zum Folienmaster, dazu die Antwort zur Sozialform
- Kurz: Die Folien in der App sehen aus wie die PowerPoint vom 15.12., die du bestätigt hast. Du musst nichts mehr nebenher in PowerPoint nachbauen.
- Lesen:
  - `handoff.md`: "Gestaltung", "Paket 5b", "Paket 5c", "Paket 13", "Paket 24, Teil 1", "Paket 28" (Symbole)
  - `claude/organizer-folienmaster.md` (Punkte 32 bis 37) und `claude/organizer-luecken.md` (25, 27 bis 31) aus dem Projekt Leistungskurs Englisch. Beide liegen nicht im Repo, Leonart legt sie in den Chat.
- Ziel: Die Stunde s07 mit den Mittwochsfolien sieht in der App aus wie die bestätigte PowerPoint.
- Aufgaben:
  - Abstände zwischen Aufzählungspunkt und Text sowie zwischen Symbol, Nummer und Text mit den Punkten 32 bis 37 abgleichen. Gebaut ist das schon in Paket 28.
  - Merkkasten mit zentriertem Titel und Satz, Punkte linksbündig.
  - Ein Symbol je Aufgabe: Think Glühbirne, Pair Sprechblasen, Share Gruppe. `psychology` nicht mehr für Nachdenken.
  - Keine Minuten auf Folien (seit Paket 14 so). Bei der Sozialform gilt die Antwort auf `sozialform`, auch im Export.
  - Schalter "Aufgabenfolie nicht zeigen".
  - Exit Ticket 3-2-1 mit Flugzeug als Bild und drei Farben.
  - Gut lesbare Textfolie und das Schullogo (ESZ-Logo.png).
  - Bekannter Fehler: In Englisch s08, Phase 1, ragt der Hilfe-Kasten zu Aufgabe 2 in die Fußzeile, wenn beide Kästen sichtbar sind.
  - Die Fragen zur Gestaltung, die bei diesem Paket stehen, nach Leonarts Antworten umsetzen.
- Grenzen:
  - Nur Tafelfolien. Die Arbeitsoberfläche bleibt.
- Tests:
  - Vergleichsbilder von s07 neben der PowerPoint.
  - Keine Folie aus "Individual and Society" läuft über den Rand.
- Danach prüfen: folienmaster, tafel-lesbar

### 18b · Folienmaster: neue Folienarten
- Art: Plan
- Phase: vor 1.0
- Größe: mittel
- Modell: Opus 5.6
- Anstrengung: high
- Wartet auf: Paket: 18a, dazu dieselben beiden Dateien
- Kurz: Drei neue Folien: Sitzordnung, Text neben Aufgaben und Sprachhilfen als Tabelle. Damit zeigst du Dinge, für die du heute noch ausweichen musst.
- Lesen:
  - `handoff.md`: Bericht zu Paket 18a, "Paket 15" (Aufbau-Skizze), "Paket 14, Teil 1" (Sprachhilfen)
- Ziel: Die drei Folienarten sind im Editor wählbar und stehen sauber an der Tafel.
- Aufgaben:
  - Sitzordnung mit einem Tisch und 15 Plätzen, aufbauend auf der Aufbau-Skizze. Ohne Namen.
  - Text und Aufgaben nebeneinander.
  - Sprachhilfe als Tabelle, mit denselben Wendungen wie auf der Think-Pair-Share-Folie.
- Grenzen:
  - Keine Schülernamen auf der Sitzordnung, auch nicht als Möglichkeit zum Eintippen.
- Tests:
  - Die drei Folien mit Daten aus s07 oder s08, in der Vorschau und im Tafelfenster.
- Danach prüfen: folienmaster

### 38 · Sicherung vollständig machen
- Art: Lücke
- Phase: vor 1.0
- Größe: mittel
- Modell: Opus 5.6
- Anstrengung: high
- Wartet auf: nichts
- Kurz: "Alles sichern" nimmt auch deine hochgeladenen Bilder mit. Geht etwas schief, bekommst du die Folien vollständig zurück.
- Lesen:
  - `handoff.md`: "Paket 32", "Paket 30" (Fassungen von Klasse und Fach), "Paket 34: Unterrichten ohne Internet, Vorarbeit"
- Ziel: Aus einer Sicherung lässt sich alles wiederherstellen, auch in einer leeren App.
- Aufgaben:
  - Zuerst klären, ob die Seite ihre Bilder unter `/_blob/` selbst lesen darf. Das Ergebnis in `handoff.md` festhalten, Paket 34 braucht es auch.
  - Bilder mitsichern und beim Einlesen wieder anlegen, mit neuen Verweisen in den Folien.
  - Heute bricht die Sicherung ab 1.000 Dokumenten in einer Sammlung ab (`allesLesen` in `src/app.html`). Seitenweise lesen.
  - Frühere Fassungen von Klasse und Fach werden gespeichert, lassen sich aber nirgends zurückholen. Eine kleine Liste dafür bei "Klassen und Stundenplan".
  - Ein stiller Hinweis, wenn die letzte Sicherung länger als vier Wochen her ist. Das ist ein Vorschlag, vorher Leonart fragen.
- Grenzen:
  - Beim Einlesen wird weiter nie etwas gelöscht.
- Tests:
  - Hin und zurück mit einem Bild, in eine leere Datenbank.
  - Mehr als 1.000 Dokumente in einer Sammlung.
- Danach prüfen: sicherung-bilder

### 39 · Automatisch prüfen bei jeder Änderung
- Art: Lücke
- Phase: vor 1.0
- Größe: mittel
- Modell: Opus 5.6
- Anstrengung: high
- Wartet auf: nichts
- Kurz: Jede Änderung läuft von selbst durch alle Tests, auch in Firefox und Safari. Fehler fallen auf, bevor du sie im Unterricht merkst.
- Lesen:
  - `CLAUDE.md`, Abschnitt "Ende einer Sitzung"
  - `test/ui.mjs`, `test/kontrast.cjs`, alle `test/echt-*.mjs`
- Ziel: Die ganze Testreihe läuft ohne echte Daten und bei jedem Push.
- Aufgaben:
  - Die Tests `test/echt-*.mjs` brauchen heute eine Kopie der echten Datenbank, die nicht im Repo liegt. Einen erfundenen Datenbestand bauen, mit dem sie überall laufen. Keine echten Texte, keine Namen.
  - Prüflauf bei GitHub einrichten. Bisher gibt es dort keinen.
  - `test/ui.mjs` zusätzlich in Firefox und WebKit laufen lassen. Bisher lief es nur in Chromium. Leonart arbeitet mit Firefox.
  - `test/kontrast.cjs` bricht ab, wenn ein Klickziel fehlt, und prüft den Rest dann nicht. Es soll weitermachen und den Ausfall melden.
  - Nachsehen, ob der Kalender noch einen 16 px breiten Balken hat (gemeldet auf `claude/sleepy-franklin-nu7ysh`, Ziel sind 24 px).
- Grenzen:
  - Die echte Datenbank wird weder kopiert noch ins Repo gelegt.
- Tests:
  - Ein absichtlich eingebauter Fehler lässt den Prüflauf scheitern.
- Danach prüfen: keine

### 26 D · Zwei Fassungen einer Phase vergleichen
- Art: Plan
- Phase: vor 1.0
- Größe: mittel
- Modell: Sonnet 5.6
- Anstrengung: high
- Wartet auf: nichts
- Kurz: Du siehst zwei Fassungen einer Phase nebeneinander, dazu eine kurze Notiz, warum du gewechselt hast. So entscheidest du schneller, welche du nimmst.
- Lesen:
  - `handoff.md`: "Paket 4b", "Baukasten: Konzept zur Abnahme", "Paket 23", "Paket 28"
- Ziel: Varianten lassen sich vergleichen, ohne sie nacheinander aktiv zu setzen.
- Aufgaben:
  - Zwei Fassungen einer Phase nebeneinander, Unterschiede sichtbar, auf dem Handy untereinander.
  - Kurznotiz an der Variante, warum gewechselt wurde.
  - Angezeigte Positionsnummer der Phase unabhängig von der Kennung. Beispiel Englisch s08: Reihenfolge p1, p6, p7, p2, p3, p5.
- Grenzen:
  - Freigeben von Entwürfen gehört zu Paket 20.
- Tests:
  - s08, Phase p1, Variante 3 neben Variante 4.
- Danach prüfen: varianten-vergleich

### 26 E · Zufallsgruppen und Timer an der Tafel
- Art: Plan
- Phase: vor 1.0
- Größe: klein
- Modell: Sonnet 5.6
- Anstrengung: high
- Wartet auf: nichts
- Kurz: Du tippst eine Zahl ein und bekommst Paare oder Dreiergruppen, die immer aufgehen. Dazu ein Timer, den du an der Tafel groß bedienen kannst.
- Lesen:
  - `handoff.md`: "Paket 7" (Timer), "Paket 24, Teil 1", "Paket 27, Teil B" (Tafel-Werkzeuge)
- Ziel: Gruppen und Zeit lassen sich aus der laufenden Stunde heraus starten.
- Aufgaben:
  - Zufallsgruppen aus einer Anzahl, nur mit Nummern.
  - Paare oder Dreiergruppen, bei ungerader Zahl mit einer angepassten Gruppe.
  - Timer-Werkzeuge an der Tafel ergänzen. Vorhanden sind 1, 3, 5 und 10 Minuten, Pause und eine Minute mehr.
  - Zeigen und Ausblenden über die Tafel-Werkzeuge der Lehreransicht.
- Grenzen:
  - Keine Namen, auch nicht vorübergehend.
- Tests:
  - Alle Zahlen von 2 bis 35 gehen auf, 15 wird zu sieben Gruppen mit Paaren und zu fünf Dreiergruppen.
- Danach prüfen: zufallsgruppen

### 37 · Wörter und Kleinigkeiten in der Oberfläche
- Art: Plan
- Phase: vor 1.0
- Größe: klein
- Modell: Sonnet 5.6
- Anstrengung: medium
- Wartet auf: Entscheidung: welche Wörter dir lieber sind
- Kurz: "Läufe", "Rahmen" und "Verbunden" sagen dir wenig. Danach stehen dort Wörter, die du ohne Nachdenken verstehst.
- Lesen:
  - `berichte/2026-12-19-oberflaeche-impeccable.md`, Befund F6
  - `handoff.md`: "Paket 27, Teil B"
- Ziel: Die Wörter aus Befund F6 sind ersetzt, und die kleinen Fragen zur Oberfläche sind umgesetzt.
- Aufgaben:
  - Wörter nach der Antwort auf `woerter` tauschen, nur in der Anzeige. Die Felder in der Datenbank heißen weiter wie bisher.
  - Die Fragen, die bei diesem Paket stehen, nach Leonarts Antworten umsetzen.
- Grenzen:
  - Menü und Aufbau bleiben.
- Tests:
  - Suche über `src/app.html`, dass kein altes Wort in der Anzeige übrig ist.
- Danach prüfen: keine

### 11 · Abnahme am echten Gerät
- Art: Plan
- Phase: vor 1.0
- Größe: klein
- Modell: Opus 5.6
- Anstrengung: high
- Wartet auf: Tafel: deine Prüfliste, vor allem der Teil im Klassenraum
- Braucht Prüfschritt: tafel-fenster, tafel-stunde, stunde-ende
- Kurz: Du gehst die Liste unter "Prüfen" durch und kopierst das Ergebnis in den Chat. Der repariert Kleines sofort und macht aus Größerem ein neues Paket.
- Lesen:
  - Das kopierte Ergebnis der Prüfliste
  - `handoff.md`: die Abschnitte zu den Paketen, die bei den Prüfschritten stehen
- Ziel: Jeder Prüfschritt ist an einem echten Gerät gemacht, und was nicht klappte, ist behoben oder eingeplant.
- Aufgaben:
  - Ergebnis lesen und mit Leonart sortieren: Fehler, Wunsch oder Missverständnis.
  - Kleine Fehler nachstellen, beheben und je einen Test dazu schreiben.
  - Aus Größerem ein neues Paket in `PLAN.md` machen.
  - Was an der Tafel grundsätzlich nicht geht, mit Gerät und Browser in `handoff.md` festhalten.
- Grenzen:
  - Leonarts Notizen kommen nur nach einem Ja und in abgesprochener Form ins Repo.
- Tests:
  - Für jeden behobenen Fehler ein Test, der ohne die Korrektur scheitert.
- Danach prüfen: stunde-aendern, tafel-fenster, tafel-stunde, stunde-ende

### 12 · Fachprojekte auf die Struktur umstellen
- Art: Plan
- Phase: vor 1.0
- Größe: mittel
- Modell: Opus 5.6
- Anstrengung: high
- Wartet auf: Paket: 14, 18a, 18b, 19 und 34, damit die Struktur feststeht
- Kurz: Deine Projekte für Englisch und Religion schreiben danach so, wie die App es braucht. Du musst nichts mehr nachbessern, wenn ein Projekt eine Stunde liefert.
- Lesen:
  - `prompts/00-projektanweisung.md` ganz
  - `handoff.md`: "Reihenlogik und Baukasten", "Paket 4a" samt Nachtrag, "Paket 4b", "Paket 13", "Paket 28", "Paket 29"
- Ziel: Beide Fachprojekte kennen die endgültige Struktur, und die Prüfung der Daten zeigt für beide Fächer keinen Fehler.
- Aufgaben:
  - Projektanweisung endgültig fassen: Varianten statt Überschreiben, Sprache der Lehrerfelder, ein Symbol je Auftrag, archivierte Stunden nicht löschen, das neue Material.
  - Beide Projekte neu einrichten (Prompt-Seite, "Projekt einrichten"). Den Text setzt Leonart ein.
  - Englisch "Individual and Society": Leitfragen je Unterthema ergänzen.
  - Religion "Wirklichkeit und Wahrheit": Leitfragen prüfen, Kurznamen anpassen (zum Beispiel "Wirklichkeit" unter "Wie nehmen wir wahr?").
  - Religion schreibt in `unsicher[]` das Feld `feld` statt `text`. In s01 bis s03 sind Auftragskennungen nur je Phase eindeutig. Beides bereinigen.
  - `phasentyp` in allen Stunden setzen, Prompt "Phasen ergänzen".
  - Verlauf der laufenden Reihen mit dem Prompt "Verlauf abgleichen" nachtragen, zuerst eine Einheit in Englisch.
  - Nachfragen, ob aus den ersten Tests im Religion-Projekt noch etwas offen ist.
- Grenzen:
  - Vor jeder Änderung an echten Daten eine Sicherung und Leonarts Ja.
- Tests:
  - Prüfung der Daten zeigt für beide Fächer keine Fehler.
  - Eine Teststunde aus jedem Projekt kommt richtig in der App an.
- Danach prüfen: stunde-aendern

### 20 · Entwürfe aus den Fachprojekten freigeben
- Art: Plan
- Phase: nach 1.0
- Größe: klein
- Modell: Sonnet 5.6
- Anstrengung: high
- Wartet auf: Paket: 26 D
- Kurz: Neue Fassungen aus deinen Projekten kommen erst als Entwurf an. Du vergleichst sie mit deiner und nimmst sie an oder nicht.
- Lesen:
  - `handoff.md`: "Paket 4b", Bericht zu Paket 26 D
  - `prompts/00-projektanweisung.md`, Regeln 2 und 8
- Ziel: Kein Projekt ändert eine Stunde, ohne dass Leonart es gesehen hat.
- Aufgaben:
  - Das Fachprojekt schreibt neue Fassungen als Entwurf.
  - Leonart sieht sie im Vergleich und gibt frei oder verwirft.
  - Klären, wie das zu Regel 8 passt (Zurücklesen und Version melden) und zur Regel, dass Schülertexte zuerst im Chat gezeigt werden.
- Tests:
  - Ein Entwurf ändert weder Tafel noch Lehreransicht, solange er nicht freigegeben ist.
- Danach prüfen: varianten-vergleich

### 21 · Folien als PowerPoint
- Art: Plan
- Phase: nach 1.0
- Größe: mittel
- Modell: Opus 5.6
- Anstrengung: high
- Wartet auf: Paket: 18a, dazu deine Antwort, ob du den Export willst
- Kurz: Die Folien einer Stunde als PowerPoint-Datei. Damit hast du einen Ersatz, wenn an einem Tag gar nichts geht, und kannst Folien weitergeben.
- Lesen:
  - `handoff.md`: Bericht zu Paket 18a, "Paket 32"
- Ziel: Die PowerPoint von s07 gleicht der Tafel.
- Aufgaben:
  - Dieselben Angaben wie die Tafel verwenden, damit beide nicht auseinanderlaufen.
  - Vorher prüfen, ob die App eine Datei selbst in einen Ordner auf Leonarts Rechner legen kann oder nur einen Download anbietet.
- Grenzen:
  - Keine Erwartungshorizonte und keine Notizen in der Datei.
- Tests:
  - Jede Folienart einmal exportiert und als Bild mit der Tafel verglichen.
- Danach prüfen: keine

### 10 · Stoffverteilungsplan als PDF
- Art: Plan
- Phase: nach 1.0
- Größe: mittel
- Modell: Opus 5.6
- Anstrengung: high
- Wartet auf: Entscheidung: welche Vorlage gilt
- Kurz: Dein Jahresplan entsteht aus Kalender und Reihen als fertiges PDF. Du tippst ihn nicht mehr von Hand.
- Lesen:
  - `handoff.md`: "Exporte", "Schritte zum Stoffverteilungsplan", "Paket 16", "Paket 32" (PDF)
- Ziel: Ein PDF mit Wochenzeilen im Aufbau der gewählten Vorlage.
- Aufgaben:
  - Wochenzeilen berechnen: Kalenderwoche, Zeitraum, Wochenstunden, Lernbereich oder Thema, Bemerkung.
  - Lernbereichsnummer und Umfang je Reihe eintragbar machen.
  - `pdfZeilen` und `pdfDatei` aus Paket 32 weiterverwenden.
- Tests:
  - Ein ganzes Schuljahr mit Ferien, Projektwoche und A- und B-Wochen gegen eine von Hand gerechnete Tabelle.
- Danach prüfen: keine

### 9 · Wortspiele und Gruppenpuzzle
- Art: Plan
- Phase: nach 1.0
- Größe: klein
- Modell: Sonnet 5.6
- Anstrengung: medium
- Wartet auf: Entscheidung: woher die Wörter kommen
- Kurz: Hangman, Wordle und Gruppenpuzzle für die letzten fünf Minuten, mit Wörtern aus deiner Reihe.
- Lesen:
  - `handoff.md`: "Vision und neuer Paketplan", Bericht zu Paket 26 E
- Ziel: Ein Spiel startet aus der laufenden Stunde heraus.
- Aufgaben:
  - Wortliste je Reihe nach der Antwort auf `wortlisten`.
  - Hangman und Wordle an der Tafel, mit Finger bedienbar.
  - Gruppenpuzzle mit Stammgruppen und Expertengruppen, nur mit Nummern.
- Grenzen:
  - Keine Namen, kein Punktestand je Person.
- Tests:
  - Umlaute, Leerzeichen und Wörter unterschiedlicher Länge.
- Danach prüfen: keine

### 25 · Paar-Challenge beim Pair
- Art: Plan
- Phase: nach 1.0
- Größe: klein
- Modell: Sonnet 5.6
- Anstrengung: medium
- Wartet auf: Entscheidung: welche Art von Aufgabe
- Kurz: Beim Schritt Pair steht an der Tafel, wer sich mit wem zusammentut ("Pair with someone who ..."). Die Partnersuche wird lebendiger und geht für alle auf.
- Lesen:
  - `handoff.md`: "Paket 14, Teil 1", "Paket 24, Teil 1"
- Ziel: In einer Think-Pair-Share-Phase lässt sich eine Paaraufgabe wählen.
- Aufgaben:
  - Auswahl beim Schritt Pair, nach der Antwort auf `paarart`.
  - Bei ungerader Zahl geht es trotzdem auf.
- Tests:
  - Englisch s08, Phase 1, mit Aufgabe an der Tafel.
- Danach prüfen: keine

### 40 · Zwei Reihen gleichzeitig in einer Klasse
- Art: Lücke
- Phase: nach 1.0
- Größe: mittel
- Modell: Opus 5.6
- Anstrengung: high
- Wartet auf: Entscheidung: ob das bei dir überhaupt vorkommt
- Kurz: Laufen in einer Klasse zwei Reihen nebeneinander, zeigt Heute nur eine, und der Kalender legt sie hintereinander. Danach stimmt beides.
- Lesen:
  - `handoff.md`: "Paket 29" (Befunde), "Paket 16" (Grenze)
- Ziel: Beide Reihen sind auf Heute, beim Unterrichten und im Kalender richtig zu sehen.
- Aufgaben:
  - Je Unterrichtstag festlegen können, welche Reihe dran ist.
  - Heute und Unterrichten bieten beide an.
  - `UO.verlaufsplan` verteilt die Stunden nach dieser Zuordnung.
- Grenzen:
  - Klassen mit nur einer Reihe sehen keinen Unterschied.
- Tests:
  - Zwei laufende Reihen mit abwechselnden Tagen, dazu ein Ausfall.
- Danach prüfen: keine

### 41 · Kalender für das Schuljahr 2027/28
- Art: Lücke
- Phase: nach 1.0
- Größe: mittel
- Modell: Opus 5.6
- Anstrengung: high
- Wartet auf: Datei: der Schulkalender 2027/28, sobald die Schule ihn veröffentlicht hat
- Kurz: Ferien, Feiertage und Notenschluss für das nächste Schuljahr. Du startest im August mit richtigen Daten und ohne alte Fristen.
- Lesen:
  - `handoff.md`: "Schulkalender", "Schuljahre und Fortschreibung", "Paket 30", "Paket 16"
  - `tools/kalender_import.py`, `tools/feiertage_sachsen.py`
- Ziel: Der Wechsel ins Schuljahr 2027/28 klappt ohne Handarbeit in der Datenbank.
- Aufgaben:
  - Die berechneten Feiertage gegen eine amtliche Quelle für Sachsen prüfen. Das geht schon jetzt und betrifft auch das Frühjahr 2027.
  - Den Schulkalender für 2027/28 einlesen.
  - Klären, ob die App den Kalender selbst abrufen kann. Bisher schreibt ihn immer ein Chat in die Datenbank.
  - Unerledigte Fristen des alten Schuljahrs stehen im neuen Jahr weiter auf Heute. Sie sollen getrennt oder eingeklappt stehen.
  - Regeln für wiederkehrende Schultermine nach der Antwort auf `kalenderregel`.
- Grenzen:
  - Der Freigabelink des Schulkalenders kommt nicht ins Repo.
- Tests:
  - Ein Durchlauf vom alten ins neue Schuljahr mit erfundenen Daten.
- Danach prüfen: kalender

### 42 · Suche auch in Logbuch und Archiv
- Art: Lücke
- Phase: nach 1.0
- Größe: klein
- Modell: Sonnet 5.6
- Anstrengung: medium
- Wartet auf: nichts
- Kurz: Die Suche findet auch deine Notizen aus gehaltenen Stunden und Stunden, die du aus einer Reihe genommen hast.
- Lesen:
  - `handoff.md`: "Paket 33", "Paket 29" (Archiv)
- Ziel: Was einmal geschrieben wurde, ist über die Suche wiederzufinden.
- Aufgaben:
  - `UO.suchIndex` um Logbuch, Hausaufgaben und Merkzettel erweitern.
  - Archivierte Stunden mit dem Zusatz "Nicht in der Reihe" zeigen.
  - Treffer aus dem Logbuch öffnen den richtigen Tag.
- Grenzen:
  - Die Suche ist im Tafelfenster nicht erreichbar.
- Tests:
  - Ein Wort, das nur in einer Notiz steht, und eines, das nur im Archiv steht.
- Danach prüfen: keine

### 43 · Heute als Woche und als Tag
- Art: Plan
- Phase: nach 1.0
- Größe: mittel
- Modell: Opus 5.6
- Anstrengung: high
- Wartet auf: nichts
- Kurz: Neben den Karten je Klasse gibt es deinen Stundenplan als Wochenraster und den nächsten Tag groß in einer Spalte. So hattest du es am 11.12. entschieden.
- Lesen:
  - `handoff.md`: "Stand Paket 1 neu", "Entscheidung zu Paket 1", "Paket 27, Teil B"
  - `entwuerfe/index.html`, Richtungen A und B
- Ziel: Drei Ansichten auf Heute, die sich merken, welche zuletzt offen war.
- Aufgaben:
  - Wochenraster nach Entwurf A.
  - Tagesansicht nach Entwurf B.
  - Start bleibt die Kartenansicht.
- Grenzen:
  - Keine neuen Daten, nur andere Anordnung.
- Tests:
  - A- und B-Woche, Ausfall und ein Tag ohne Unterricht in allen drei Ansichten.
- Danach prüfen: keine

### 44 · Blatt für Fehlende
- Art: Neue Idee
- Phase: nach 1.0
- Größe: klein
- Modell: Sonnet 5.6
- Anstrengung: medium
- Wartet auf: nichts
- Kurz: Ein Klick macht aus einer Stunde ein Blatt mit Aufgaben, Material und Hausaufgabe, ohne deine Notizen. Wer krank war, kann nacharbeiten.
- Lesen:
  - `handoff.md`: "Paket 32", "Paket 31"
- Ziel: Ein PDF je Stunde, das man Schülern geben kann.
- Aufgaben:
  - `UO.stundenPdf` um eine Fassung für Schüler erweitern: Frage der Stunde, Aufträge, Material, Hausaufgabe.
  - Sprache folgt dem Fach.
- Grenzen:
  - Erwartungshorizont, Notizen, Gedanken und Merkzettel dürfen nie hineinkommen. Dafür ein eigener Test.
  - Kein Feld für einen Namen.
- Tests:
  - Eine Stunde mit allen Lehrerfeldern: Keines davon steht im PDF.
- Danach prüfen: keine

### 45 · Folien: Einstellungen für jede Folienart
- Art: Lücke
- Phase: vor 1.0
- Größe: mittel
- Modell: Sonnet 5.6
- Anstrengung: high
- Wartet auf: Entscheidung: welche Einstellungen je Folienart
- Kurz: Bild, Merkkasten, Tabelle und Kästen kannst du auf der Folie anfassen. Offen ist, was die übrigen Folienarten können sollen.
- Lesen:
  - `handoff.md`: "Folien einstellen: Tabelle, Merkkasten, leere Seitenspalte (30.12.2026)", "Anfassen auf der Folie (30.12.2026)"
- Ziel: Was man an einer Folie an Form ändern will, geht auf der Folie selbst oder rechts daneben.
- Aufgaben:
  - Die Antwort auf die Frage `folien-eigenschaften` umsetzen. Größe und Platz wie bei den anderen über `tfLage` und `edGreifbar` (`src/app.html`), eine Folienart nach der anderen.
  - Vorhandene Stunden ohne die neuen Angaben sehen aus wie vorher.
  - Neue Felder in `prompts/00-projektanweisung.md` nachtragen.
- Grenzen:
  - Nur Einstellungen, die Leonart genannt oder bestätigt hat.
- Tests:
  - Je neuer Einstellung: ändern, speichern, neu laden, Folie sieht entsprechend aus.
  - `test/kontrast.cjs`
- Danach prüfen: bild-hochladen

## Fragen

"Hält auf: ja" heißt: Das Paket kann ohne die Antwort nicht oder nur halb gebaut werden. Diese Fragen stehen auf der Seite oben. Die übrigen stehen eingeklappt beim Paket. Beantwortete Fragen fliegen hier raus, ihre Kennung kommt unter "Abgelegte Kennungen".

### folien-eigenschaften · Was willst du bei den übrigen Folienarten einstellen können?
- Paket: 45
- Hält auf: ja
- Vorschlag: Aufgabenliste, Mindmap und Exit Ticket auf dieselbe Art anfassbar machen. Bei Stufen und Exit Ticket die Zahl der Karten und Zeilen mit Plus und Minus.
- Dazu: Du hast am 30.12.2026 geschrieben, dass alle Folientypen anpassbare Eigenschaften brauchen. Bild, Merkkasten, Tabelle und Kästen lassen sich auf der Folie anfassen. Offen sind Aufgabenliste, Titel, Mindmap, Exit Ticket, Stufen, Advance Organizer und Think-Pair-Share.

### material · Wo sollen Titel, Lizenz und Datei zu einem Material stehen?
- Paket: 14
- Hält auf: ja
- Vorschlag: Direkt an der Phase. Das ist schnell gebaut und reicht für deinen Alltag.
- Dazu: Die andere Möglichkeit ist eine Materialsammlung je Fach, auf die jede Phase verweist. Dann gilt eine geänderte Lizenz überall, es ist aber deutlich mehr Arbeit. Alte Textzeilen bleiben in beiden Fällen gültig.

### sozialform · Soll die Sozialform ganz von den Folien verschwinden?
- Paket: 18a
- Hält auf: ja
- Vorschlag: Ja, ganz weg. Bei dir in der Lehreransicht bleibt sie stehen.
- Dazu: Die Minuten sind schon weg. "Pair work" steht noch oben, an den Aufträgen und an den Schritten von Think-Pair-Share. Dein Folienmaster sagt: keine Zeile mit Sozialform.

### folienmaster · Kannst du die beiden Dateien zum Folienmaster in den Chat legen?
- Paket: 18a, 18b, 21
- Hält auf: ja
- Vorschlag: Ja, ich lege sie in den Chat, wenn Paket 18a startet.
- Dazu: Gemeint sind claude/organizer-folienmaster.md und claude/organizer-luecken.md aus deinem Projekt Leistungskurs Englisch. Die ältere Planung heißt dort claude/organizer-arbeitspaket-bausteine-folien.md.

### abweichungen · Was willst du in der Stunde nur für heute ändern können?
- Paket: 34
- Hält auf: ja
- Vorschlag: Auftragstexte wie bisher, dazu das Tagesziel und einen neuen Auftrag. Folientexte nicht.
- Dazu: Heute gehen nur Auftragstexte. Der Tafeltest ist wichtiger, mit dem ersten Teil von Paket 34 kann es auch ohne diese Antwort losgehen.

### unterricht-regeln · Einverstanden mit diesen vier Regeln für den Unterricht?
- Paket: 36
- Hält auf: ja
- Vorschlag: Ja zu allen vier. Der Logbucheintrag entsteht erst beim ersten "Weiter". "Stunde schließen" fragt, ob die Stunde abgeschlossen werden soll. An der Tafel gibt es Zurück und Weiter zum Tippen. Endet eine Stunde ohne Exit Ticket, erinnert mich die Lehreransicht.
- Dazu: Bisher schreibt schon das Öffnen einen Eintrag. "Stunde schließen" beendet nur die Anzeige. Willst du eine Regel anders, schreib nur die eine auf.

### woerter · Welche Wörter sollen statt "Läufe", "Rahmen" und "Verbunden" dastehen?
- Paket: 37
- Hält auf: ja
- Vorschlag: "Läufe" wird "Unterrichtet mit". Skizze, Rahmen, Ausgearbeitet werden "Idee", "Gegliedert", "Ausgearbeitet". "Verbunden" wird "Bereit".
- Dazu: Andere Möglichkeiten: "Gruppen mit dieser Reihe", dann "Nur Titel", "Unterthemen stehen", "Stunden fertig", und "Datenbank verbunden". Oder es bleibt, wie es ist.

### parallel · Laufen in einer Klasse manchmal zwei Reihen nebeneinander?
- Paket: 40
- Hält auf: ja
- Vorschlag: Nein, immer eine nach der anderen. Dann entfällt Paket 40.
- Dazu: Startest du eine neue Reihe, ist der Haken "Bisherige Reihe als abgeschlossen markieren" schon gesetzt.

### pptx · Willst du deine Folien als PowerPoint-Datei bekommen?
- Paket: 21
- Hält auf: ja
- Vorschlag: Ja, aber erst nach der 1.0.
- Dazu: Du wolltest Dateien in einen Ordner legen lassen. Ob das den Export meinte, ist nicht sicher.

### jahresplan · Welche Vorlage gilt für den Jahresplan?
- Paket: 10
- Hält auf: ja
- Vorschlag: Die Vorlage der Schule.
- Dazu: Du hast zwei Beispiele geliefert, die Schulvorlage "Stoffverteilungsplan" und deinen eigenen Plan. Beide zu bauen kostet mehr Zeit.

### wortlisten · Woher kommen die Wörter für Hangman und Wordle?
- Paket: 9
- Hält auf: ja
- Vorschlag: Ich trage je Reihe selbst eine kurze Liste ein.

### paarart · Welche Art von Aufgabe soll die Paare zusammenbringen?
- Paket: 25
- Hält auf: ja
- Vorschlag: Etwas, das jeder hat und das sich ordnen lässt, zum Beispiel der Geburtsmonat. Dann gehen Nachbarn zusammen.
- Dazu: Die andere Möglichkeit sind Paarkarten aus dem Inhalt, etwa Wort und Definition. Die musst du vorbereiten.

### abschlussregel · Was passiert mit Aufträgen ohne Haken, wenn du abschließt?
- Paket: 36
- Hält auf: nein
- Vorschlag: So lassen. In erreichten Phasen werden sie "offen", und nicht erreichte Phasen kommen nächstes Mal dran.

### tps-folie · Soll es Think-Pair-Share weiter auf zwei Arten geben?
- Paket: 19
- Hält auf: nein
- Vorschlag: Ja. Als Baustein nehme ich die drei Aufträge, die eigene Folie bleibt für Stunden mit Sprachhilfen.

### phase-herkunft · Willst du an einer geholten Phase sehen, aus welcher Stunde sie stammt?
- Paket: 19
- Hält auf: nein
- Vorschlag: Ja, als kleine Zeile unter "Mehr zur Phase".

### lehrwerke · Willst du Seiten aus Lehrwerken hochladen?
- Paket: 14
- Hält auf: nein
- Vorschlag: Nein, nur Titel und Seitenzahl eintragen. Ob du Kopien hochladen darfst, klärst du mit Schule oder Verlag.
- Dazu: Ob das erlaubt ist, kann ein Chat nicht verbindlich sagen.

### startfolie · Passt die Startfolie ohne Fußzeile?
- Paket: 18a
- Hält auf: nein
- Vorschlag: Ja. Dazu ein Schalter, um sie für einzelne Stunden auszulassen.

### fusszeile · Was soll in der Fußzeile der Folien stehen?
- Paket: 18a
- Hält auf: nein
- Vorschlag: Wie jetzt. Links Einheit und Unterthema mit dem Ring, rechts die Frage der Stunde, ohne Frage das Thema.
- Dazu: "Lesson 6 of 7" steht bisher nur auf der Startfolie.

### stufennamen · Passen die Namen Basis, Standard und Experte?
- Paket: 18a
- Hält auf: nein
- Vorschlag: Ja.

### boxen · Reichen die Ränder, um die Kästen zu unterscheiden?
- Paket: 18a
- Hält auf: nein
- Vorschlag: Ja, ohne zusätzliche Symbole.

### unterpunkte · Welche Zählung gilt, wenn du nichts wählst?
- Paket: 18a
- Hält auf: nein
- Vorschlag: a) b) c), wie jetzt.

### kompetenzen · Sollen Kompetenzen immer auf dem Advance Organizer stehen?
- Paket: 18a
- Hält auf: nein
- Vorschlag: Nur wenn welche eingetragen sind. In Englisch heißt es "Skills".

### varianten-dialog · Willst du die Fassung einer Phase auch kurz vor der Stunde wechseln?
- Paket: 26 D
- Hält auf: nein
- Vorschlag: Ja, auch im Fenster der Stunde auf Heute.

### danach-vorschau · Willst du die nächste Folie immer offen sehen?
- Paket: 37
- Hält auf: nein
- Vorschlag: Nein, eingeklappt lassen. Der Weiter-Knopf sagt schon, was kommt.

### pruefung-lesbar · Brauchst du die Seite "Prüfung der Daten" selbst?
- Paket: 37
- Hält auf: nein
- Vorschlag: Nein. Sie bleibt als Werkzeug für die Chats.

### editor-sprache · Soll beim Planen in Englisch auch die Oberfläche englisch sein?
- Paket: 37
- Hält auf: nein
- Vorschlag: Nein. Nur Unterricht und Tafel sind englisch.

### ausgearbeitet · Ab wann gilt eine Stunde als ausgearbeitet?
- Paket: 37
- Hält auf: nein
- Vorschlag: Wie jetzt, sobald sie eine Phase hat.
- Dazu: Strenger wäre zum Beispiel ein Erwartungshorizont an jedem Auftrag.

### ao-stationen · Soll eine Station im Advance Organizer auch an einer einzelnen Stunde hängen können?
- Paket: 12
- Hält auf: nein
- Vorschlag: Nein, das Unterthema reicht.
- Dazu: In "Wirklichkeit und Wahrheit" gibt es 7 Stationen und 4 Unterthemen. Die Stunde zu Konstruktivismus markiert deshalb "Wirklichkeit".

### auftragsebene · Brauchst du die Unterscheidung Pflicht und Vertiefung je Auftrag?
- Paket: 12
- Hält auf: nein
- Vorschlag: Streichen. Die App wertet sie nicht aus.

### erwartung-mehrzeilig · Soll die App bei mehrzeiligen Erwartungen in Englisch warnen?
- Paket: 12
- Hält auf: nein
- Vorschlag: Nein, Warnung entfernen.
- Dazu: Die Regel stand ohne Begründung im alten Plan.

### sperren · Soll die Prüfung das Speichern sperren, wenn etwas nicht stimmt?
- Paket: 12
- Hält auf: nein
- Vorschlag: Nein, nur warnen.
- Dazu: Bei fehlenden Pflichtangaben hält das Speichern schon heute an.

### unterthemen-englisch · Wie viele Unterthemen soll "Individual and Society" haben?
- Paket: 12
- Hält auf: nein
- Vorschlag: Bei den 4 bleiben, die jetzt drinstehen.
- Dazu: Im Gespräch waren auch 6 oder 14.

### religion-7 · Unterrichtest du eine oder mehrere 7. Klassen, und wann startet dort Islam?
- Paket: 12
- Hält auf: nein
- Vorschlag: Eine Klasse. Meinen Stundenplan prüfe ich selbst in der App, ein Bild ist nicht nötig.

### klausuren-englisch · Wie lang sind Klausur 2 bis 4 in Englisch, und in welcher Form?
- Paket: 12
- Hält auf: nein
- Vorschlag: Ich trage es bei den Terminen in der App ein.

### sommernachtstraum · Gehört die Aufführung am 20. und 25.03.2027 zu deinem Leistungskurs?
- Paket: 12
- Hält auf: nein
- Vorschlag: Nein, sie bleibt aus dem Kursplan heraus.

### plaene · Welche fertigen Pläne liegen noch außerhalb der App?
- Paket: 12
- Hält auf: nein
- Vorschlag: Ich lade Syllabus, Verlaufstabelle und Folien ins Englisch-Projekt, sobald Paket 12 startet.
- Dazu: Wichtig ist auch, wie viele es sind und ob es Word, Excel oder Text ist.

### kalenderregel · Wie sollen Wandertag, Praktikum und Ähnliches zählen?
- Paket: 41
- Hält auf: nein
- Vorschlag: Einmal je Art entscheiden, danach gilt es für alle gleichen Termine.
- Dazu: Heute zählen sie als normaler Unterricht, bis du bei jedem Termin "Ausfall" oder "Verkürzt" wählst.

### halbjahr · Zählt eine Leistung nach dem Notenschluss schon zum 2. Halbjahr?
- Paket: 41
- Hält auf: nein
- Vorschlag: Ja, wie jetzt gebaut.

### noten-unterstufe · Wie viele Noten brauchst du in Englisch Klasse 5 bis 10?
- Paket: 41
- Hält auf: nein
- Vorschlag: 3 Klassenarbeiten im Schuljahr und 3 kleine Noten je Halbjahr.
- Dazu: Du warst dir nicht sicher. Eingetragen wird es erst, wenn es so eine Klasse in der App gibt.

## Prüfschritte

Was Leonart an echten Geräten ausprobiert. Je Ort etwa 15 Minuten. Was automatische Tests schon abdecken, steht hier nicht. "Nächste Stunde: ja" kommt am Ort zuerst. "Geht: ab Paket ..." steht auf der Seite eingeklappt und zählt noch nicht mit.

Orte: `schreibtisch` = Schreibtisch am Laptop, `ipad` = iPad, `handy` = Handy, `tafel` = Klassenraum mit Laptop und Tafel.

### stunde-aendern · Nächste Stunde ändern und wiederfinden
- Ort: schreibtisch
- Dauer: 4
- Nächste Stunde: ja
- Geht: jetzt
- Gebaut in: 6, 28, 4b, Änderung in der App vom 30.12.2026
- Neu prüfen seit: 2026-12-30
- Brauche:
  - Laptop mit Firefox, angemeldet bei Claude
- Öffnen: App, "Heute", deine nächste Stunde anklicken, dann "Bearbeiten"
- Tun:
  - Klick auf der Folie direkt in einen Auftrag und ändere ein Wort.
  - Drück Enter und schreib einen neuen Auftrag dazu.
  - Warte zwei Sekunden und schau, was der Kopf der Seite zum Speichern sagt.
  - Lade die Seite neu und öffne dieselbe Stunde wieder.
  - Lösch den neuen Auftrag und nimm mit "Rückgängig" den letzten Schritt zurück. Danach stell den Text so ein, wie du ihn haben willst.
- Sehen:
  - "Bearbeiten" öffnet die Folie, die du im Fenster davor gesehen hast.
  - Der Text steht genau dort, wo du geklickt hast.
  - Nach dem Neuladen ist deine Änderung noch da.
  - "Rückgängig" holt genau den letzten Schritt zurück.
- Sonst: Schreib auf, was oben zum Speichern stand. Lade nicht noch einmal neu, sondern kopiere deinen Text vorher heraus. Fragt die App nach der alten Fassung, lief die Phase schon einmal. Notier, ob du die Frage verstehst.

### stunde-pdf · Stunde als PDF und eine Sicherung mitnehmen
- Ort: schreibtisch
- Dauer: 3
- Nächste Stunde: ja
- Geht: jetzt
- Gebaut in: 32
- Brauche:
  - Laptop
  - einen Ordner für die Sicherung, am besten außerhalb von Claude
- Öffnen: App, "Heute", deine nächste Stunde anklicken, "Als PDF". Danach "Mehr", "Sichern und einlesen"
- Tun:
  - Speicher die Stunde mit Erwartungshorizont als PDF und öffne die Datei.
  - Geh zu "Sichern und einlesen" und drück "Sicherung zusammenstellen".
  - Drück "Datei speichern" und such die Datei auf deinem Laptop.
- Sehen:
  - Das PDF ist vollständig und so knapp, dass du damit unterrichten könntest.
  - Die Sicherung heißt "Unterrichtsorganizer Sicherung" mit dem heutigen Datum und ist nicht leer.
- Sonst: Kommt keine Datei an, schau in den Download-Ordner und in die Adresszeile, ob Firefox etwas blockiert. Notier die Meldung. Hochgeladene Bilder fehlen in der Sicherung noch, das ist bekannt (Paket 38).

### bild-hochladen · Folien dazunehmen: Tabelle, Merkkasten, eigenes Bild
- Ort: schreibtisch
- Dauer: 7
- Nächste Stunde: nein
- Geht: jetzt
- Gebaut in: 5c, 26, Kommentar vom 30.12.2026
- Neu prüfen seit: 2026-12-30
- Brauche:
  - ein Bild ohne Personen, zum Beispiel ein Foto von einem Buchcover
- Öffnen: App, "Planen", Reihe und Stunde wählen, in einer Phase "+ Folie"
- Tun:
  - Nimm "Tabelle" und stell rechts mit Plus und Minus drei Spalten und vier Zeilen ein.
  - Nimm "Merkkasten", schreib einen Satz hinein und tipp rechts auf "Groß" und "Klein".
  - Nimm "Bild" und lade das Bild hoch. Im Fenster "Bild anpassen" einmal drehen, ein Stück wegschneiden und "Übernehmen".
  - Tipp auf der Folie das Bild an. Zieh es an eine andere Stelle und an einer Ecke kleiner. Darunter "Zuschneiden", einen Rand hereinziehen, "Zuschneiden fertig".
  - Öffne "Mehr zur Folie", tipp auf "Bild anpassen" und brich wieder ab.
  - Schalte "Vollbild" ein und wieder aus.
  - Lade die Seite neu.
- Sehen:
  - Neben der neuen Folie steht kein Auftrag, nur die Einstellungen der Folie und ein Verweis zur Aufgabenfolie.
  - Bild, Tabelle und Merkkasten stehen an der Tafel so, wie du sie hingezogen hast ("Groß zeigen").
  - Die Tabelle hat drei Spalten und vier Zeilen, der Merkkasten ändert seine Größe.
  - Das Bild erscheint auf der Folie so, wie du es zugeschnitten hast, scharf und nicht zusätzlich beschnitten.
  - Beim zweiten "Bild anpassen" ist das hochgeladene Bild im Fenster zu sehen.
  - Nach dem Neuladen ist alles noch da.
- Sonst: Schreib auf, welche Folie es war und was oben zum Speichern stand. Beim Bild Dateityp und Größe. Mit "Ausblenden" bleibt eine Folie gespeichert, ohne an der Tafel zu erscheinen.

### fristen · Fristen und alte Einträge aufräumen
- Ort: schreibtisch
- Dauer: 3
- Nächste Stunde: nein
- Geht: jetzt
- Gebaut in: 15, 16
- Brauche:
  - deinen Kopf und deinen Kalender
- Öffnen: App, "Heute", die Liste der Fristen. Dann "Termine und Leistungen" auf der Karte einer Klasse
- Tun:
  - Klick "Erledigt" bei allem, was erledigt ist. Im Dezember standen "Noten eintragen" für Exam 1 und das Utopia Project noch offen.
  - Trag beim Grundkurs Religion die Klausur vom 04.12. als Termin nach. Sie fehlte im Dezember.
  - Schau bei Exam 2, ob die Frist nach dem Notenschluss am 22.01.2027 liegt. Wenn ja, setz "Rückgabe bis" früher.
  - Schau im Logbuch des Leistungskurses nach "Socratic Seminar: preparation" am 13.12. und 18.12. An beiden Tagen hattest du laut Stundenplan keinen Unterricht. Waren das Tests, lösch die Einträge.
- Sehen:
  - Auf Heute steht nur noch, was wirklich offen ist.
  - Die Zahl der Noten auf den Karten stimmt mit deiner eigenen Liste überein.
- Sonst: Schreib auf, welche Frist oder Zahl nicht stimmt. Bitte ohne Namen und ohne Noten einzelner Schüler.

### neue-stunde · Eine neue Stunde von Grund auf anlegen
- Ort: schreibtisch
- Dauer: 3
- Nächste Stunde: nein
- Geht: jetzt
- Gebaut in: 24, 29
- Brauche:
  - eine Stunde, die du ohnehin planen musst
- Öffnen: App, "Planen", zum Beispiel "The Kite Runner", dann "+ Stunde" oder das Feld "Titel der Stunde"
- Tun:
  - Leg die Stunde an und schau dir Einstieg, Erarbeitung und Abschluss an.
  - Füg in der Erarbeitung "+ Think-Pair-Share" ein.
  - Passe die Minuten an, bis die Summe zur Stunde passt.
- Sehen:
  - Die Stunde steht in der Liste links, und du kommst ohne Suchen weiter.
  - Du hast nach drei Minuten ein brauchbares Gerüst.
- Sonst: Notier, an welcher Stelle du gesucht hast. Willst du die Stunde nicht behalten: "Mehr zur Stunde", "Aus der Reihe nehmen". Gelöscht wird dabei nichts.

### kalender · Stundenplan und Einheiten im Schuljahr
- Ort: schreibtisch
- Dauer: 3
- Nächste Stunde: nein
- Geht: jetzt
- Gebaut in: 16, 30
- Brauche:
  - deinen gültigen Stundenplan
- Öffnen: App, "Mehr", "Klassen und Stundenplan". Danach "Kalender"
- Tun:
  - Vergleich die Wochenübersicht mit deinem echten Stundenplan, auch A- und B-Woche.
  - Such im Kalender "Einheiten im Schuljahr". Steht darunter "Noch ohne Zeitraum", gib der Einheit Beginn und Ende.
  - Tipp im Verlauf einer Klasse auf einen Tag, wähl "Fällt aus" und lies die Vorschau. Brich danach ab.
- Sehen:
  - Der Stundenplan stimmt.
  - Du erkennst auf einen Blick, welche Einheit wann läuft und wo Ferien liegen.
  - Die Vorschau sagt richtig, welche Stunden sich verschieben.
- Sonst: Schreib Tag, Stunde und Klasse auf, die nicht passen. Einen falschen Plan änderst du dort selbst mit "Korrigieren".

### ipad-tastatur · Beim Schreiben das Feld sehen
- Ort: ipad
- Dauer: 5
- Nächste Stunde: ja
- Geht: jetzt
- Gebaut in: Korrektur vom 27.12.2026
- Neu prüfen seit: 2026-12-30
- Brauche:
  - iPad ohne angeschlossene Tastatur
- Öffnen: App in Safari oder in der Claude-App, "Planen", eine Reihe ohne Stunden, Feld "Titel der Stunde"
- Tun:
  - Tipp in "Titel der Stunde" und schreib ein paar Wörter. Du musst die Stunde nicht anlegen.
  - Dreh das iPad ins Querformat und tipp noch einmal in das Feld.
  - Öffne eine Reihe mit Stunden, tipp links unter der Liste auf "+ Stunde" und schreib in "Titel der Stunde", hoch und quer. Dann "Abbrechen".
  - Öffne eine vorhandene Stunde und tipp auf der Folie und bei "Erwartung" in den Text.
  - Öffne auf Heute "Termine und Leistungen", "Neuer Termin", und tipp in das Titelfeld. Brich danach ab.
- Sehen:
  - Du siehst jedes Mal, was du schreibst, hoch und quer.
  - Beim Weitertippen springt nichts.
- Sonst: Notier, welches Feld verdeckt ist, ob hoch oder quer, und ob du in Safari oder in der Claude-App warst. Genau an dieser Stelle gab es den Fehler vom 26.12.

### ipad-finger · Mit dem Finger verschieben und lesen
- Ort: ipad
- Dauer: 5
- Nächste Stunde: nein
- Geht: jetzt
- Gebaut in: 6, 28, 16, Änderung in der App vom 30.12.2026
- Neu prüfen seit: 2026-12-30
- Brauche:
  - iPad
- Öffnen: App, "Planen", eine Reihe mit mehreren Stunden
- Tun:
  - Öffne eine Stunde mit Bild- oder Merkkasten-Folie. Roll mit dem Finger über die Folie, dann tipp das Element an und verschieb es.
  - Zieh einen Auftrag am Griff mit den sechs Punkten an eine andere Stelle.
  - Nimm es mit "Rückgängig" zurück.
  - Geh durch Heute, Unterrichten und Kalender, einmal hoch und einmal quer.
- Sehen:
  - Das erste Wischen rollt nur die Seite. Erst nach dem Antippen bewegt sich das Element mit dem Finger.
  - Ist ein Pop-up offen, scrollt die Seite dahinter nicht mit.
  - Der Auftrag landet dort, wo du ihn loslässt, und die Seite rollt dabei nicht weg.
  - Nichts ist abgeschnitten, und du triffst alle Knöpfe.
- Sonst: Schreib auf, welche Ansicht und welche Richtung. Ein Bildschirmfoto hilft, wenn keine Namen darauf sind.

### ipad-abgleich · Änderung kommt am Laptop an
- Ort: ipad
- Dauer: 2
- Nächste Stunde: nein
- Geht: jetzt
- Gebaut in: 7, 28
- Brauche:
  - iPad und Laptop, beide mit deinem Claude-Konto
- Öffnen: Auf beiden Geräten dieselbe Stunde unter "Planen"
- Tun:
  - Ändere am iPad ein Wort in einem Auftrag und warte fünf Sekunden.
  - Schau auf den Laptop, ohne neu zu laden.
  - Stell das Wort wieder zurück.
- Sehen:
  - Der Laptop zeigt das neue Wort von selbst.
- Sonst: Lade den Laptop neu. Ist das Wort dann da, notier "erst nach Neuladen". Fehlt es ganz, notier, was am iPad oben zum Speichern stand.

### handy-heute · Kurz vor der Stunde aufs Handy schauen
- Ort: handy
- Dauer: 3
- Nächste Stunde: ja
- Geht: jetzt
- Gebaut in: 2, 27, 31
- Brauche:
  - Handy, angemeldet bei Claude
- Öffnen: App, "Heute"
- Tun:
  - Such deine nächste Stunde und öffne sie.
  - Lies Tagesziel und ersten Auftrag und schließ das Fenster wieder.
  - Geh zu "Kalender" und schau dir die Tage einer Klasse an.
- Sehen:
  - Du weißt nach zehn Sekunden, was dran ist und was du mitbringen musst.
  - Der Kalender ist als Liste lesbar, ohne seitlich zu schieben.
- Sonst: Schreib auf, was du vermisst oder zu lange gesucht hast.

### handy-schreiben · Unterwegs etwas ändern
- Ort: handy
- Dauer: 4
- Nächste Stunde: nein
- Geht: jetzt
- Gebaut in: 28, 30
- Brauche:
  - Handy
- Öffnen: App, "Planen", eine Stunde
- Tun:
  - Tipp auf der Folie einen Auftrag an und ändere ihn im Feld darunter.
  - Geh zu "Mehr", "Klassen und Stundenplan", öffne eine Klasse, dann "Neuer Stundenplan ab". Tipp ein paar Felder an und drück "Abbrechen".
- Sehen:
  - Das Schreibfeld ist groß genug, auch mit offener Tastatur.
  - Du triffst die Felder im Stundenplan beim ersten Mal, und nach "Abbrechen" ist alles wie vorher.
- Sonst: Notier Handy und Browser und welches Feld zu klein oder verdeckt war.

### tafel-fenster · Folie auf die Tafel bringen
- Ort: tafel
- Dauer: 3
- Nächste Stunde: ja
- Geht: jetzt
- Gebaut in: 7
- Brauche:
  - Laptop mit Firefox, Tafel per vCast als erweiterter Bildschirm
  - Internet, denn das hier ist die App in Claude
- Öffnen: App, "Unterrichten", eine Klasse wählen, bei Bedarf "Stunde starten", dann "Tafel öffnen"
- Tun:
  - Kommt ein Fenster, zieh es auf die Tafel. Kommt keins, öffne die App in einem zweiten Fenster und drück dort "Als Tafel zeigen".
  - Öffne an der Tafel das Menü oben links und tipp auf "Vollbild". Geht das nicht, drück F11.
  - Klick am Laptop auf "Weiter".
- Sehen:
  - Die Tafel zeigt nur die Folie, der Laptop deine Ansicht mit den Erwartungen.
  - Die Tafel folgt ohne störende Pause. Die Verzögerung steht in deiner Ansicht.
- Sonst: Zeigen beide dasselbe, drück Windows + P und wähl "Erweitern". Notier, welcher Weg geklappt hat und welche Verzögerung dort stand.

### tafel-stunde · Fünf Minuten so tun, als wäre Unterricht
- Ort: tafel
- Dauer: 4
- Nächste Stunde: ja
- Geht: jetzt
- Gebaut in: 24, 14, 26, 27
- Brauche:
  - alles aus dem Schritt davor
  - deine Fernbedienung, falls du eine benutzt
- Öffnen: die laufende Stunde aus dem Schritt davor
- Tun:
  - Klick dich mit "Weiter", mit der Pfeiltaste und mit der Fernbedienung durch eine Phase.
  - Öffne "Tafel-Werkzeuge", starte einen Timer und halte ihn an der Tafel mit dem Finger an.
  - Drück "Tafel einfrieren", klick weiter und drück dann "Das hier an der Tafel zeigen".
  - Zeig die Startfolie und mach die Tafel dunkel.
  - Zum Schluss: Öffne "Andere Stunde oder Start zurücknehmen" und drück "Doch nicht unterrichtet, Eintrag löschen". Das geht nur, solange du nichts abgehakt oder eingetragen hast.
- Sehen:
  - Jeder Klick geht genau einen Schritt weiter.
  - Eingefroren bleibt das Bild stehen, der Timer läuft weiter.
  - Du findest alles, ohne zu suchen, und die Uhrzeit ist gut zu lesen.
- Sonst: Notier, bei welchem Knopf es hakte und ob Laptop, Finger oder Fernbedienung.

### stunde-ende · Stunde abschließen und nächstes Mal weitermachen
- Ort: tafel
- Dauer: 3
- Nächste Stunde: ja
- Geht: jetzt
- Gebaut in: 7, 23, 31
- Brauche:
  - eine echte Stunde, die gerade zu Ende geht
- Öffnen: "Unterrichten", deine laufende Stunde
- Tun:
  - Trag bei "Für das nächste Mal" Hausaufgabe und Merkzettel ein.
  - Drück bei der Hausaufgabe "Auf die Tafel".
  - Drück "Stunde abschließen" und beantworte die Fragen.
  - Schau nach der Stunde auf Heute und am nächsten Unterrichtstag noch einmal.
- Sehen:
  - Der Merkzettel ist an der Tafel nie zu sehen.
  - Nicht Geschafftes steht nächstes Mal vorn, Hausaufgabe und Merkzettel auch.
  - Die Fragen am Ende dauern höchstens eine Minute.
- Sonst: Schreib auf, was falsch weitergerückt ist. Die Stelle lässt sich im Fenster der Stunde mit "Stelle speichern" korrigieren.

### tafeltest · Tafeltest für den Unterricht ohne Internet
- Ort: tafel
- Dauer: 4
- Nächste Stunde: nein
- Geht: jetzt
- Gebaut in: Vorarbeit zu 34
- Brauche:
  - Laptop mit Firefox und die ViewSonic-Tafel
  - die Datei tafeltest.html, vorher am Schreibtisch gespeichert
- Öffnen: https://raw.githubusercontent.com/smt-esz/unterrichtsorganizer/main/tafeltest/tafeltest.html mit Strg + S als tafeltest.html speichern, dann die gespeicherte Datei mit Firefox öffnen
- Tun:
  - Verbinde die Tafel per vCast als erweiterten Bildschirm.
  - Geh die fünf Schritte auf der Seite durch.
  - Trenn danach das Internet, ohne das WLAN der Tafel zu verlieren, und klick noch einmal weiter.
  - Drück "Ergebnis kopieren" und füg den Text hier ins Notizfeld ein.
- Sehen:
  - Der Satz "Nur für dich" steht nur auf dem Laptop.
  - Weiterklicken kommt sofort an, das Antippen der Tafel auch.
  - Ohne Internet läuft es weiter.
- Sonst: Zeigt die Tafel dasselbe wie der Laptop, drück Windows + P und wähl "Erweitern". Bleibt es dabei, stell den Schritt auf "klappt nicht". Paket 34 braucht dann einen anderen Weg.

### tafel-lesbar · Von hinten lesbar
- Ort: tafel
- Dauer: 2
- Nächste Stunde: nein
- Geht: jetzt
- Gebaut in: 5, 5b, 5c, 13, 31
- Brauche:
  - die Tafel und einen Platz in der letzten Reihe
- Öffnen: Eine Folie mit drei Aufträgen, danach eine Tabelle oder Mindmap über "Andere Folie zeigen"
- Tun:
  - Stell dich hinten in den Raum.
  - Lies Aufträge, Kästen und die Fußzeile.
- Sehen:
  - Du kannst alles lesen, was die Klasse lesen soll.
  - Farben und Ränder sind auch bei Tageslicht zu unterscheiden.
- Sonst: Notier die Folie und was zu klein oder zu blass ist.

### offline-stunde · Eine Stunde ohne Internet halten
- Ort: tafel
- Dauer: 5
- Nächste Stunde: nein
- Geht: ab Paket 34
- Gebaut in: 34
- Brauche:
  - die neue lokale Datei auf dem Laptop, vorher mit den Daten der Stunde gefüllt
- Öffnen: die lokale Datei in Firefox
- Tun:
  - Trenn das Internet und starte die Stunde.
  - Hak zwei Aufträge ab und lade die Seite einmal neu.
  - Spiel das Ergebnis danach in die App in Claude zurück.
- Sehen:
  - Nach dem Neuladen geht es an derselben Stelle weiter.
  - Haken und Position stehen danach in der App, deine Planung ist unverändert.
- Sonst: Lösch die lokale Datei nicht. Notier, an welchem Schritt es hing.

### tafel-tasten · An der Tafel weiterklicken
- Ort: tafel
- Dauer: 2
- Nächste Stunde: nein
- Geht: ab Paket 36
- Gebaut in: 36
- Brauche:
  - eine laufende Stunde an der Tafel
- Öffnen: das Tafelfenster
- Tun:
  - Tipp an der Tafel auf Weiter und Zurück.
  - Tipp auf eine freie Stelle der Folie.
- Sehen:
  - Der Laptop geht mit, jeder Tipp zählt einmal.
  - Die Knöpfe verdecken keinen Text.
- Sonst: Notier, ob der Tipp doppelt zählt oder gar nicht ankommt.

### zufallsgruppen · Gruppen an der Tafel würfeln
- Ort: tafel
- Dauer: 2
- Nächste Stunde: nein
- Geht: ab Paket 26 E
- Gebaut in: 26 E
- Brauche:
  - die Zahl der Anwesenden
- Öffnen: laufende Stunde, "Tafel-Werkzeuge"
- Tun:
  - Lass Paare und danach Dreiergruppen bilden.
- Sehen:
  - Niemand bleibt übrig.
- Sonst: Notier Zahl und Gruppengröße.

### folienmaster · Folien neben der PowerPoint
- Ort: schreibtisch
- Dauer: 4
- Nächste Stunde: nein
- Geht: ab Paket 18a
- Gebaut in: 18a, 18b
- Brauche:
  - deine bestätigte PowerPoint vom 15.12.
- Öffnen: App, "Planen", Englisch s07, "Groß zeigen", daneben die PowerPoint
- Tun:
  - Vergleich jede Folie mit ihrem Gegenstück.
- Sehen:
  - Abstände, Symbole und Merkkasten stimmen überein.
- Sonst: Schreib die Nummer der Folie und den Unterschied auf.

### preset-stunde · Stunde aus einem fertigen Verlauf
- Ort: schreibtisch
- Dauer: 3
- Nächste Stunde: nein
- Geht: ab Paket 19
- Gebaut in: 19
- Brauche:
  - eine Stunde, die du planen musst
- Öffnen: App, "Planen", "+ Stunde", einen Verlauf wählen
- Tun:
  - Pass Titel, Aufträge und Zeiten an.
  - Füg einen Baustein ein und ändere ihn.
- Sehen:
  - Der Baustein in deiner anderen Stunde bleibt, wie er war.
- Sonst: Notier Verlauf oder Baustein und was sich falsch geändert hat.

### material-felder · Material eintragen und mitnehmen
- Ort: schreibtisch
- Dauer: 2
- Nächste Stunde: nein
- Geht: ab Paket 14
- Gebaut in: 14
- Brauche:
  - eine Stunde mit Arbeitsblatt oder Textauszug
- Öffnen: App, "Planen", die Phase mit dem Material
- Tun:
  - Trag Titel, Lizenz und Dateiname ein und speicher die Stunde als PDF.
- Sehen:
  - Material steht in der Stunde und im PDF, alte Einträge sind unverändert.
- Sonst: Notier die Stunde und was fehlt.

### varianten-vergleich · Zwei Fassungen nebeneinander
- Ort: schreibtisch
- Dauer: 2
- Nächste Stunde: nein
- Geht: ab Paket 26 D
- Gebaut in: 26 D, 20
- Brauche:
  - eine Phase mit mindestens zwei Fassungen, zum Beispiel Englisch s08, Phase 1
- Öffnen: App, "Planen", die Phase, dort die Varianten
- Tun:
  - Stell zwei Fassungen nebeneinander und such den Unterschied.
- Sehen:
  - Du erkennst in einer halben Minute, was anders ist und warum du gewechselt hast.
- Sonst: Notier, welche Änderung nicht zu sehen war.

### sicherung-bilder · Sicherung mit Bildern
- Ort: schreibtisch
- Dauer: 2
- Nächste Stunde: nein
- Geht: ab Paket 38
- Gebaut in: 38
- Brauche:
  - eine Stunde mit eigenem Bild
- Öffnen: App, "Mehr", "Sichern und einlesen"
- Tun:
  - Stell die Sicherung zusammen und speicher sie.
  - Wähl die Datei unter "Sicherung einlesen" und lies nur den Vergleich.
- Sehen:
  - Der Vergleich nennt auch deine Bilder.
- Sonst: Lies nichts ein. Notier, was fehlt.

## Automatisch geprüft

Zuletzt am 30.12.2026 auf einem Linux-Rechner in Chromium, mit erfundenen Daten: 134 Rechentests bestanden, einer übersprungen, dazu ein Durchlauf der Oberfläche und einer der Datei für den Tafeltest.

- Speichern, Neuladen, Rückgängig, frühere Fassungen und Varianten
- Alle 20 Dialoge öffnen, keiner vergibt eine Kennung doppelt
- Anfassen auf der Folie mit nachgestellter Maus: ziehen, an der Ecke skalieren, zuschneiden, drehen, Helligkeit, zurücksetzen, Kasten am Auftrag, großes Bild bleibt in der Folie
- "Bild anpassen": unverändert hochladen, gedreht hochladen, Hinweis ohne Upload-Recht. Zuschneiden und die Regler sind nicht automatisch geprüft
- "+ Stunde" im Editor: Das Feld steht oben, mit nachgestelltem Finger
- Folien: Spalten und Zeilen der Tabelle, Größe des Merkkastens, neben einer neuen Folie steht kein Auftrag, jede neue Folie lässt sich speichern
- Stunde starten, weiterklicken, abhaken, abschließen, nächste Stunde an der richtigen Stelle
- Zweites Fenster als Tafel, Einfrieren, Timer, dunkle Tafel
- Kalender, Ferien, A- und B-Woche, Ausfall, Notenschluss
- PDF, Sicherung hin und zurück, Suche
- Nicht gelaufen: die Tests mit einer Kopie der echten Daten, dazu Firefox, Safari und jedes echte Gerät

## Kommentare aus den Artifacts

Kommentare von Leonart in der App und den anderen Artifacts. Regel in `CLAUDE.md` (Start, Schritte 5 und 6, und "Die Übersichtsseite"). Eine Zeile bleibt, bis die Änderung auf main liegt und Leonart sie bestätigt hat.

- [ ] 26.12.2026 · App, Editor, Reihe ohne Stunden, Feld "Titel der Stunde" (`#ed-neu-text`) · "Tastaturfeld springt auf dem iPad also ist über den Text. Ich seh nicht was ich schreibe." · Stand: Die Korrektur ist in der App. Am 27.12. hast du sie laut Bericht als behoben gemeldet. Seit dem 30.12. liegt sie auch auf main. Ob sie auf dem iPad in jedem Feld hilft, klärt der Prüfschritt `ipad-tastatur`.
- [ ] 30.12.2026 · App, Editor, "+ Folie" und dann "Tabelle" · "Elemente wie tabelle oder allgemein alle folientypen brauchen anpassbare eigenschaften. bei einer tabelle will ich anzahl spalten und zeilen ändern können, merkkästen größer oder kleiner. auch bei einer neuen folie wird dann ein arbeitsauftrag von einer vorherigen folie gezeigt an der seite. es müsste doch aber alles leer sein" · Stand: Spalten und Zeilen, Größe des Merkkastens und die leere Seitenspalte sind seit dem 30.12. auf main und in der App. Du hast danach gesagt, dass du die Elemente auf der Folie selbst anfassen willst: Das ist für Bild, Merkkasten, Tabelle und Kästen gebaut und seit dem 30.12. auf main und in der App. Es fehlt deine Bestätigung, Prüfschritt `bild-hochladen`. Die Einstellungen für die übrigen Folienarten sind Paket 45, Frage `folien-eigenschaften`.

## Abgelegte Kennungen

Kennungen von Paketen, Fragen und Prüfschritten, die es nicht mehr gibt. Sie werden nie neu vergeben. Eine je Zeile: `- <kennung> · <Datum> · <Grund>`.

- zweige · 30.12.2026 · beantwortet, die alten Zweige auf GitHub sind gelöscht

## Erledigt

- 30.12.2026 · Anfassen auf der Folie (Ansage im Chat): Bild, Merkkasten, Tabelle und Kästen anklicken, an den Ecken größer oder kleiner ziehen, verschieben. Beim Bild dazu zuschneiden, drehen, spiegeln, Helligkeit und Kontrast, das Original bleibt erhalten. Große Querformate laufen nicht mehr unten aus der Folie.
- 30.12.2026 · Direkt in der App entstanden und ins Repo zurückgeholt: "Bild anpassen" (drehen, spiegeln, gerade rücken, zuschneiden, Helligkeit, Kontrast), hinter Pop-ups scrollt die Seite nicht mit, "Bearbeiten" öffnet die gerade gezeigte Folie.
- 30.12.2026 · Folien einstellen (Kommentar in der App): Tabellen bekommen Spalten und Zeilen mit Plus und Minus, der Merkkasten hat drei Größen. Neben einer neuen Folie steht kein Auftrag mehr. Eine neue Tabelle wird jetzt auch gespeichert, solange ihre Kopfzeile leer ist.
- 30.12.2026 · Paket 35: Aufgeräumt. Der Termin-Dialog vergibt keine Kennung mehr doppelt, ein Test wacht darüber, auf GitHub liegt nur noch main.
- 30.12.2026 · Projektübersicht umgebaut: Seite mit den Bereichen Pakete und Prüfen, fertige Aufträge zum Kopieren, Prüfliste mit Anleitungen und gemeinsamem Speicher. `PLAN.md` hat dafür einen neuen Aufbau. Im Repo liegt jetzt wieder derselbe Stand wie in der veröffentlichten App.
- 27.12.2026 · iPad: Textfelder rücken beim Tippen nach oben, damit die Tastatur sie nicht verdeckt (Kommentar in der App). Am iPad noch ungeprüft.
- 26.12.2026 · Lehreransicht: Uhrzeit oben und "Tafel einfrieren". Die Tafel behält ihr Bild, während du weiterklickst, ein Klick zeigt den neuen Stand. Bleibt auch nach einer Pause eingefroren.
- 22.12.2026 · Paket 23: Nachbereitung nach der Stunde. Nach "Stunde abschließen" zeigt die App geänderte Aufträge, die Notiz und nicht Geschafftes. Übernommenes wird eine neue Variante der Phase, die alte bleibt. Aufgeschobenes steht drei Wochen auf Heute.
- 22.12.2026 · Paket 33: Suche. Oben "Suchen" oder Strg+K, über Stunden, Aufträge, Folien, Material, Termine und Reihen beider Fächer. Ein Treffer öffnet die Stelle.
- 22.12.2026 · Paket 32: Mitnehmen und sichern. Stunde als PDF (s08 auf zwei Seiten), wahlweise mit Erwartungshorizont und Notizen. "Alles sichern" als eine Datei, Einlesen mit Vergleich vorher, gelöscht wird dabei nie. Hochgeladene Bilder sind nicht enthalten. Neuer Test `echt-p32` für 32, 33 und 23.
- 22.12.2026 · Paket 16: Kalender für die Verlaufsplanung. Zeitleiste aller Einheiten mit Ferien, Verlauf je Klasse mit Stunde und Ausfall, eigene Termine mit Vorschau, was dadurch rückt, Ferien für ein neues Schuljahr, Hinweise drei Wochen vorher auf Heute. Neuer Test `echt-p16`.
- 22.12.2026 · Paket 31: Hausaufgaben und Merkzettel. Eintragen beim Unterrichten, beim Abschließen oder nachträglich im Logbuch, Hausaufgabe schon an der Stunde planbar und auf Wunsch an der Tafel. In der Fälligkeitsstunde oben in der Lehreransicht und auf der Karte in Heute, zum Abhaken. Rückt bei Ausfall oder neuem Stundenplan auf den nächsten Unterrichtstag, auch über das Ende einer Reihe hinweg. Neuer Test `echt-p31`.
- 22.12.2026 · Paket 30: Klassen und Stundenplan. Fach, Klasse und Stundenplan in der App anlegen und ändern, Plan zum Antippen mit A- und B-Woche, neuer Plan ab einem Datum ohne Folgen für die Wochen davor, Klassen ins nächste Schuljahr übernehmen, alte Klassen mit Reihen und Logbuch lesbar, leere App führt in drei Schritten zur ersten Stunde. Blocklängen 90 und 80 Minuten als Vorgabe (Angabe von Leonart). Neuer Test `echt-p30`.
- 22.12.2026 · Paket 29: Stunden in der App anlegen. "+ Stunde" mit Einstieg, Erarbeitung und Abschluss und Minuten aus dem Stundenplan, mehrere Stunden auf einmal als Rahmen, Stunde kopieren (auch in eine andere Reihe des Fachs), aus der Reihe nehmen und zurückholen, leere Reihe ohne Sackgasse. "Unterrichten" erscheint erst, wenn es eine Stunde gibt. Nicht gebaut: Logbucheintrag erst beim ersten "Weiter", die Frage dazu ist offen. Neuer Test `echt-p29`.
- 22.12.2026 · Paket 28: App einfacher bedienen. Eine Stunde sieht in Dialog, Editor und Lehreransicht gleich aus, Schreiben direkt auf der Folie, eine Phase offen, Planen und Unterrichten kennen die aktuelle Stunde, ein Hauptknopf je Ansicht, Speichern von selbst mit Rückgängig. Symbole auf der Aufgabenfolie mittig und dicht an der Nummer, mehrere untereinander. Neuer Test `echt-p28`. Auftrag von Leonart im Chat (vor Paket 11 gezogen)
- 20.12.2026 · Paket 27, Teil B: Oberfläche nach dem Impeccable-Bericht überarbeitet. Kein seitlicher Überlauf mehr bei 390 px (Kalender als Liste, Prüfung und Reihenwahl begrenzt), Lehreransicht mit eingeklappten Tafel-Werkzeugen, Editor-Kopf geordnet, Karten auf Unterrichten mit Kopf in Fachfarbe, Hauptknöpfe in "Reihen im Überblick" in Fachfarbe, "Unterrichten" als Seitentitel, Schalter 24 px, Schließen-Knopf, Kartenhöhe, Prüfung mit Filter. Farbwerte in einem `:root`, doppelte Grundregeln zusammengeführt (bildgleich geprüft). Wortwahl F6 wartet auf Leonart. Gegenprüfung von Hand: 30 von 40 Punkten (vorher 26). Neuer Test `echt-p27`.
- 19.12.2026 · Paket 27, Teil A: Oberfläche mit Impeccable durchgesehen, nur Bericht (`berichte/2026-12-19-oberflaeche-impeccable.md`). 26 von 40 Punkten nach Nielsen, zwölf Befunde, zwei wichtige (Kalender auf dem Handy, Lehreransicht überladen). Gefunden: Der Look-Block hat die Fachfarbe auf den Karten von "Unterrichten" überschrieben. Auftrag von Leonart im Chat.
- 19.12.2026 · Paket 26, Teil B und C: Planen und Advance Organizer. Folienarten als Kacheln, kleine Folienbilder in zugeklappten Phasen (s08 zugeklappt 2.086 statt 2.174 px), Vorschau rechts oder an der Phase, Phase aus einer Stunde des Fachs holen. Advance Organizer im Editor (Leitfrage, Stationen mit Unterthema, Ziele, Kompetenzen), Station der Stunde auf der Folie markiert, Station für Station aufdecken. Neuer Test `echt-p26`. Auftrag von Leonart im Chat (abweichend vom Plan)
- 19.12.2026 · Paket 26, Teil A: Prüfung beim Speichern. Neue Warnungen (kein Sperren): Phasenminuten nicht in 5er-Schritten, doppelte Auftrags-IDs über aktive Phasen, Archiv und Varianten, doppelte Archiv-Phasen-IDs und Variantendokumente, mehrzeiliger Erwartungshorizont im Fach mit Sprache en. Sichtbar im Editor (Hinweise an der Stunde) und in der Prüfansicht. Englisch s07 und s08 samt 19 Varianten ohne Warnung. Drei neue Tests.
- 19.12.2026 · Paket 24, Teil 2: Planen und Menü. Vier Bereiche und "Mehr", Planen öffnet die Reihe im Editor, Phasen zugeklappt mit Kurzfassung, Aufträge kompakt, Plus-Leiste mit Phasenart (neu: Diskussion), "+ Think-Pair-Share" als drei Aufträge, Hinweise der Prüfung an der Stunde. Auftrag von Leonart im Chat
- 19.12.2026 · Look der App: Manrope statt Source Sans und Georgia, keine Kapitälchen, weniger Fett, feine Linien statt dicker Ränder, helle Kopfleiste, ruhigere Knöpfe. Tafelfolien unverändert. Auftrag von Leonart im Chat
- 18.12.2026 · Paket 24, Teil 1: Tafel und Unterrichten neu geordnet. Folien ausblenden, Phase ohne Folie, Aufträge nacheinander aufdecken oder hervorheben, ein Weiter-Knopf mit Vorschau auf den nächsten Halt, Startfolie und Tafel dunkel, andere Folie zeigen aus jeder Stunde des Fachs. Auftrag von Leonart im Chat (Redesign vor dem Feldtest)
- 18.12.2026 · Paket 14, Teil 1: Think-Pair-Share als Folientyp mit Sprachhilfen, Minuten und Sozialform je Auftrag, Timer-Knöpfe aus diesen Minuten, keine Minuten mehr auf der Schülerfolie (Leonart). Material vertagt.
- 18.12.2026 · Paket 15: Planung. Termine mit Zeitraum, Leistungsart (Klausur, große Note, kleine Note) und Halbjahr, Fristen Korrektur zurück (zwei Wochen oder "Rückgabe bis"), Noten eintragen und Notenschluss im Dashboard (auch überfällig, mit "Erledigt"), große und kleine Noten je Halbjahr mit Soll, Aufgaben vor der Stunde mit Haken im Lauf, Aufbau aus Vorlagen als Skizze, Abhängigkeiten zwischen Stunden, Änderungshistorie im Stundendialog, Stelle im Lauf korrigierbar. Kein Bewertungsbogen (Leonart). Auf Leonarts Wunsch vor Paket 14
- 13.12.2026 · Paket 13: Unterricht auf einen Blick. Sprache folgt dem Fach in Unterrichtsansicht, Dialog und Tafel, Erwartungshorizont einzeilig mit Kurzfassung, Startfolie je Stunde, Fußzeile neu (Einheit und Unterthema links, Thema oder Frage rechts umschaltbar, Ring nach Stunden, keine Pillen), "Stunde schließen" im Hinweis. Auftrag von Leonart im Chat, ersetzt Paket 3 als nächstes Paket
- 13.12.2026 · Korrektur: App immer hell. Bei dunklem Design des Geräts war der Stunden-Dialog schwarz, Schließen-Kreuz und einige Knöpfe unsichtbar. Gemeldet von Leonart mit Bildschirmfoto
- 13.12.2026 · Paket 5c: Drei Stufen, Boxen als Folie und als Kasten am Auftrag, leere Folie, Bildfolie mit Hochladen und Vollbild. Auf Leonarts Wunsch im selben Chat wie 5b
- 13.12.2026 · Paket 5b: Weitere Folientypen. Titel, Merkkasten, Tabelle, Mindmap, Exit Ticket, Advance Organizer aus `folien[]` der Phase, frei sortierbar mit der Aufgabenfolie, Editor mit Feldern je Art und Exit-Erinnerung, Lehreransicht und Tafel schalten Folie für Folie. Vorgezogen auf Leonarts Wunsch, Drei Stufen und Boxen nach 5c verschoben
- 13.12.2026 · Paket 7: Diese Einheit unterrichten. Lehreransicht mit Abhaken, Abweichungen, Timer, früheren Folien, Tafel im zweiten Fenster oder Gerät mit Abgleich über Datenbank und Browserkanal, Abschluss ins Logbuch, Position fortgeschrieben, offene Aufträge in der nächsten Stunde vorn. Vorgezogen auf Leonarts Wunsch
- 12.12.2026 · Paket 4b: Baukasten mit Varianten je Phase, Rückfrage beim Speichern (neue Variante oder korrigieren), Wechsel und Archiv, Auftrag holen, Phasenarchiv, Variante im Logbuch und Nutzung im Editor und Stundendialog. Konzept vorher von Leonart abgenommen. Vorgezogen auf Leonarts Wunsch
- 12.12.2026 · Paket 5: Tafelfolien-Renderer nach Muster A (Aufgabenfolie und "Wo sind wir?"), neue Felder `frage`, `unterpunkte`, `stil`, Live-Folie im Editor mit "Groß zeigen", Reihenansicht mit beiden Folien. Geprüft mit echten Stunden in Religion und Englisch
- 12.12.2026 · Paket 5a: Tafelfolie entschieden: Richtung A Leise, Ring, Source Serif 4, Unterpunkte a) / 1. / Bullets je Aufgabe, Frage der Stunde oben, Fußzeile mit Leitfrage und Einordnung in der Reihe. Muster A entsprechend überarbeitet
- 12.12.2026 · Paket 4a: Leitfragen je Unterthema in allen Ansichten, Unterthemen im Editor (Archiv statt Löschen), Reli-Reihe "Wirklichkeit und Wahrheit" unter vier Leitfragen umgegliedert. Vorgezogen auf Leonarts Wunsch. Dazu behoben: Klick direkt nach dem Tippen ging im Editor verloren
- 12.12.2026 · Paket 6: Editor mit Ziehen für Stunden, Phasen und Aufträge, Vorschau als Stundenkarten, Speichern mit Sicherung der alten Fassung und Konfliktprüfung. Vorgezogen auf Leonarts Wunsch
- 11.12.2026 · Paket 3a: Stundenkarten mit Phasenart, Zeit, Sozialform, Erwartungshorizont und Material, Fachfarbe auf Knöpfen, Prompt-Seite `#prompts` mit sechs Prompts je Lerngruppe, neues Feld `phasentyp`
- 11.12.2026 · Paket 4: Katalog mit Filter nach Entwurf C (Karteikarten, Fach und Jahrgang, Reife, Läufe sichtbar, Reihe als Skizze anlegen) und Logbuch je Lauf und Tag, "Zuletzt" im Dashboard folgt dem Logbuch. Vorgezogen auf Leonarts Wunsch
- 11.12.2026 · Arbeitsprotokoll für alle Chats: CLAUDE.md, PLAN.md als einzige Quelle, Arbeitsstand wird aus PLAN.md gebaut
- 11.12.2026 · Paket 2: Dashboard nach Richtung C mit echten Daten. Karten nach Reihenfolge, heutige Stunde mit Thema und Stundenübersicht, Zuletzt laut Plan, Fristen wie Entwurf A
- 11.12.2026 · Kontraste überarbeitet: alle Texte mindestens 7:1, Prüfskript test/kontrast.cjs
- 11.12.2026 · Wochenraster LK 11, GK 11 und Klasse 7 eingetragen, Turnusanker 02.11.2026
- 11.12.2026 · Paket 1: drei Layoutrichtungen entworfen, entschieden: Dashboard C, Katalog C, Tafelfolie zwischen A und B
- 11.12.2026 · Datenmodell v2 mit Schuljahren, Lerngruppen, Läufen, Terminen
- 11.12.2026 · Schulkalender 2026/27 importiert (90 Ereignisse), Feiertage berechnet, ungeprüft
- 11.12.2026 · Reihenansicht mit Lernweg und Roter-Faden-Vorschau, Kalenderansicht mit Fragekarten, Prüfansicht
- 11.12.2026 · Englisch-Reihe Individual and Society als Rahmen in der Datenbank

## Funktionskatalog

### Dashboard (Richtung C)
Spalte je Lerngruppe, Tag mit Unterricht leuchtet auf, Wechsel zwischen Wochen- und Tagesansicht. Stundenplan, kommende Einheiten, Fristen: Zeit bis zur nächsten Klausur, Korrektur muss in 2 Wochen zurück, Noten fehlen, Noten in die Software eintragen. Von dort direkt in die Verlaufsplanung. Später zusätzlich A als Wochenansicht und B als Tagesansicht.

### Katalog (Richtung C)
Karteikarten in Fachfarbe. Alle Reihen, Filter nach Fach und Jahrgang. Einheiten einfügen, terminieren, planen.

### Editor, WYSIWYG
Stunden bearbeiten und die Tafelfolie dabei genau so sehen, wie sie gezeigt wird. Eingabefelder für den Tafelscreen. Drag and Drop zum Verschieben und Umordnen.

### Diese Einheit unterrichten
Startet einen Lauf: Position merken, Tafelfenster öffnen, Abhaken, Abweichungen im Lauf festhalten.

### Aufbau einer Einheit
Zuerst Advance Organizer (Blumenstrauß: Lernweg, Themen, Kompetenzen, Ziele), dann Unterthemen, dann Stunden.

### Tafelbild
Immer sichtbar: Standort in der Einheit, Tagesziel(e), Roter Faden. Layout zwischen Entwurf A und B, wird noch ausgearbeitet. Gestaltungsregeln von Leonart vom 11.12.2026 stehen in `handoff.md`: Fußzeile mit der Leitfrage als Roter Faden, Fach nur über Farbe, freundliche Schrift, Aufgaben als Symbol, Nummer, Aufgabe, Reihensymbol das mit dem Fortschritt wächst.

### Exit-Ticket
Fester Bestandteil am Ende jeder Stunde. Die App erinnert, wenn es fehlt.

### Stundenfüller
Hangman, Wordle, Zufallsgruppen, Gruppenpuzzle und Ähnliches, schnell aus der Stunde heraus startbar.

### Schuljahr und Kalender
Ferien, freie Tage, Feiertage, Fragen zu offenen Tagen. Läuft bereits in einer ersten Fassung.

### Stoffverteilungsplan
Berechnete Wochenzeilen, PDF im Layout der Schulvorlage.

### Leitfragen und Unterthemen
Jedes Unterthema hat eine kurze Leitfrage, in allen Reihen. Mehrere Stunden hängen unter einem Unterthema. Der Rote Faden zeigt Unterthemen, die Folie "Wo sind wir" zeigt die Leitfragen.

### Baukasten
Idee von Leonart (11.12.2026): Bereits Geplantes wird nie gelöscht. Wer eine Stunde später nochmal hält, wählt aus Phasen-Varianten, auch aus solchen, die er schon genutzt hat. Die App zeigt, was mit welcher Gruppe schon lief. Konzept in `handoff.md`.
