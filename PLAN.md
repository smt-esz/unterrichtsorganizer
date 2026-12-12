# Plan

Diese Datei ist die einzige Stelle, an der steht, was als Nächstes dran ist. Gepflegt wird sie nach dem Protokoll in `CLAUDE.md`. Das Artifact "Unterrichtsorganizer Pakete" wird aus ihr gebaut (`node tools/build-arbeitsstand.mjs`) und nie von Hand geändert.

## Stand

Stand: 12.12.2026.

Die Gestaltung der Tafelfolie ist entschieden (Paket 5a): Richtung A Leise mit Reihensymbol Ring, Source Serif 4 im Titel. Oben steht die Frage der Stunde, in der Fußzeile die Leitfrage des Unterthemas und daneben die Unterthemen als Pillen, die laufende mit Fortschrittsbalken (kein "Stunde x von y"). Die Fachfarbe ist kräftiger (Randstreifen, Unterstrich, Fußzeile). Unterpunkte gibt es als a) b) c), 1. 2. 3. oder Bullets, je Aufgabe wählbar. Muster stehen in `entwuerfe/tafel.html`.

Weiter gilt: Leitfragen je Unterthema (Paket 4a), Editor für Stunden (Paket 6), Stundenkarten, Katalog, Logbuch und Dashboard laufen mit echten Daten, alle Texte mindestens 7:1 Kontrast. Leonart hat Editor und Leitfragen noch nicht in der echten App benutzt. Leitfragen für Englisch, Kurznamen und die Datenbefunde in den Fachprojekten kommen erst am Ende mit Paket 12.

## Als Nächstes

Paket: 5
Titel: Tafelfolien-Renderer
Modell: Opus 5.5
Phase: vor der 1.0
Umfang: groß
Ziel: Die Tafelfolie wird aus den Stundendaten gerendert, im Stil von Muster A (`entwuerfe/tafel-vorlage.html`, Funktion `muster`), und ersetzt die Vorschau im Editor.
Punkte:
- Entschieden von Leonart (12.12.2026): Richtung A, Ring, Source Serif 4 im Titel, Source Sans 3 im Text.
- Kopf: die Frage der Stunde ganz oben ("Unsere Frage heute"), darunter Folientitel und Sozialform mit Minuten, dann die Aufgaben (Symbol, Nummer, Aufgabe), dann das Tagesziel.
- Unterpunkte je Aufgabe mit Stil `abc`, `num` oder `punkt`. Alle drei müssen im Datenmodell und im Editor wählbar sein.
- Fußzeile: links die Leitfrage des Unterthemas, daneben die Einordnung in der Reihe (Reihenname und Pillen der Unterthemen, die laufende mit Fortschrittsbalken), rechts der Ring. Fortschritt des Rings: erledigte Aufträge der Reihe.
- Neue Felder, vor dem Bau klären: `frage` je Stunde (Frage der Stunde), `stil` und `unterpunkte[]` je Auftrag. Fehlt `frage`, springt der Titel ein.
- Folientypen aus der Vorlage (Titel, Wo sind wir, Aufgaben mit Tagesziel, Drei Stufen, Merkkasten, Mindmap, Tabelle, Advance Organizer, Boxen, Exit Ticket): zuerst Aufgabenfolie und "Wo sind wir", die anderen danach.
Abnahme:
- Aufgabenfolie einer echten Stunde in Religion und Englisch sieht aus wie Muster A
- Kontrast mit `test/kontrast.cjs` geprüft (7:1, Fachfarbe als Schrift nur dunkel)
- Editor zeigt die Live-Folie statt der Stundenkarten

## Paket 4a (vorgezogen): Leitfragen je Unterthema

Stand: gebaut, veröffentlicht, Reli-Reihe umgegliedert. Abnahme durch Leonart offen.

- Anzeige überall, wie gewünscht ("mach mal alle"). Leonart entscheidet nach dem Ansehen, wo es nötig ist.
- Editor: Knopf "Unterthemen und Leitfragen bearbeiten" oben in der Stundenliste. Rechts die Folie "Wo sind wir?" mit dem Entwurf.
- Religion "Wirklichkeit und Wahrheit": Wie nehmen wir wahr? (s01, s02), Was weiß die Naturwissenschaft? (s03), Glaube oder Wissen? (s04, s05), Woher kommt die Welt? (s06, s07). u02, u05, u07 liegen im Archiv der Reihe. Kurznamen und Titel unverändert.
- Englisch "Individual and Society" hat noch keine Leitfragen, dort steht weiter der Titel.

## Paket 6 (vorgezogen): Editor mit Drag and Drop

Stand: gebaut und veröffentlicht, Abnahme durch Leonart offen.

- Ansicht "Editor": Reihe wählen, Stunde links anklicken, Felder in der Mitte (Titel, Tagesziel, Minuten, Unterthema, je Phase Phasenart, Titel, Sozialform, Minuten, Aufträge mit Erwartungshorizont und Ebene, Material, Differenzierung, Vertiefung, Gedanken, private Notiz). Rechts die Stundenkarten.
- Ziehen am Griff (sechs Punkte) mit Maus oder Finger, oder Griff anwählen und Pfeiltasten. "Rückgängig" nimmt Schritte zurück, "Verwerfen" alles Ungespeicherte.
- Speichern prüft Pflichtfelder (zum Beispiel Auftrag ohne Text), sichert die alte Fassung und schreibt dann. Hat das Fachprojekt das Dokument inzwischen geändert, fragt der Editor nach.
- Nicht enthalten: neue Stunden anlegen oder Stunden aus der Reihe nehmen, Folien. Unterthemen kann der Editor seit Paket 4a. Live-Folie kommt mit Paket 5.

## Paket 3a (vorgezogen): Stundenkarten, Farben, Prompt-Seite

Stand: gebaut, Abnahme durch Leonart offen.

- Klick auf die heutige Stunde öffnet Phasenkarten: Phasenart (Einstieg, Erarbeitung, Sicherung ...), Zeit, Sozialform, Aufträge links, Erwartungshorizont rechts, Material. Oben eine Zeitleiste und die Summe je Sozialform.
- Knöpfe und Verlaufsskizze in der Fachfarbe (dunkle Variante), Sozialformen mit eigener Markierung, Text weiter mindestens 7:1.
- Versteckte Seite `#prompts` (kein Menüpunkt): Lerngruppe wählen, Aufgabe wählen, kopieren. Der Prompt ist fertig ausgefüllt.
- Neues optionales Feld `phasentyp` je Phase. Das Fachprojekt setzt es.
- Offen: Verlauf der laufenden Reihen mit Leonart rekonstruieren (Prompt "Verlauf abgleichen" liegt in der Prompt-Seite). Erster Versuch: Englisch LK, eine Einheit.

## Paketliste

| Nr | Titel | Inhalt | Modell | Phase | Umfang |
| --- | --- | --- | --- | --- | --- |
| 3 | Termine und Fristen erweitern | Termintypen Korrektur zurück und Noten eintragen ergänzen, Korrekturfrist aus dem Klausurtermin ableiten (Regel vorher mit Leonart klären), Klausurtermine Englisch aus dem Projekt (Nachtrag 2 in prompts/), Fristenliste auf die neuen Typen prüfen. Abnahme: Klausur, Korrektur zurück und Noten eintragen erscheinen mit Resttagen. | Sonnet 5.5 | vor der 1.0 | klein |
| 4b | Baukasten: Varianten je Phase | Die Phase ist der Baustein. Eine Stunde hat Plätze, an jedem Platz liegen Varianten, eine ist aktiv. Neue Fassung statt Überschreiben, Löschen nur als Archivieren, Varianten als eigene Dokumente. Das Logbuch merkt die genutzte Variante, die App zeigt Wiederholung ("mit dem LK am 20.11. genutzt"). Erst Konzept in handoff.md von Leonart abnehmen lassen, dann bauen. Betrifft die Projektanweisung (Regel 2, bisher Überschreiben). | Opus 5.5 | vor der 1.0 | groß |
| 7 | Diese Einheit unterrichten | Lauf starten, Position, Tafelfenster mit Sync, Abhaken, Abweichungen. | Opus 5.5 | vor der 1.0 | groß |
| 8 | Advance Organizer bearbeiten | Stationen, Leitfrage, Ziele, Kompetenzen im Editor; erscheint als Folie. | Sonnet 5.5 | vor der 1.0 | mittel |
| 9 | Stundenfüller | Hangman, Wordle, Zufallsgruppen, Gruppenpuzzle als kleine Werkzeuge. | Sonnet 5.5 | nach der 1.0 | mittel |
| 10 | Stoffverteilungsplan als PDF | Wochenzeilen berechnen, Export im Layout der Schulvorlage. | Opus 5.5 | nach der 1.0 | mittel |
| 11 | Prüfung auf echtem Gerät | Tafel-Laptop, zwei Fenster, Touch, Vollbild, echte Datenbank. | Sonnet 5.5 | vor der 1.0 | klein |
| 12 | Fachprojekte auf die Struktur umstellen | Erst am Ende, wenn die Struktur in der App klar ist (Entscheidung Leonart, 12.12.2026). Projektanweisung `prompts/00` endgültig fassen, beide Projekte neu einrichten (Prompt-Seite, "Projekt einrichten") und anweisen, die Struktur zu übernehmen und weiterzugeben. Dabei nachziehen: Englisch "Individual and Society" Leitfragen; Religion "Wirklichkeit und Wahrheit" Leitfragen aus dem Entwurf prüfen und Kurznamen anpassen (zum Beispiel "Wirklichkeit" unter "Wie nehmen wir wahr?"); Reli schreibt in `unsicher[]` `feld` statt `text`; Reli s01 bis s03 Auftrags-IDs nur je Phase eindeutig; `phasentyp` in allen Stunden. Abnahme: Prüfansicht zeigt für beide Fächer keine Fehler. | Sonnet 5.5 | vor der 1.0 | mittel |

## Offene Fragen an Leonart

- [ ] Tafelfolie: Soll das Tagesthema (bisher klein oben) ganz entfallen, weil jetzt die Frage der Stunde oben steht? Muster A zeigt es nicht mehr. Und wer formuliert die Frage der Stunde, das Fachprojekt?
- [ ] Tafelfolie, Muster A in `entwuerfe/tafel.html` ansehen: Tagesziel hat jetzt einen Farbstreifen statt der getönten Box. Passt das, oder soll es anders aussehen (zum Beispiel eigener Platz, größer, mit Symbol)?
- [ ] Leitfragen ansehen: Dashboard, Stundendialog, Katalog, Reihe, Editor. Wo brauchst du sie, wo stören sie?
- [ ] Editor in der echten App ausprobieren: eine Stunde ändern, umordnen, speichern, frühere Fassung zurückholen. Passt die Aufteilung (Liste, Felder, Vorschau)?
- [ ] Editor, nächste Schritte: Soll er auch neue Stunden anlegen und Stunden aus der Reihe nehmen (archivieren)? Unterthemen kann er seit Paket 4a.
- [ ] Tagesziel: auf jeder Folie sichtbar oder nur auf der Zielfolie und der Aufgabenfolie?
- [ ] Auftragsebene (`ebene` 1 Pflicht, 2 Vertiefung laut Projektanweisung): behalten oder streichen?
- [ ] Baukasten: Wie sollen Aufträge innerhalb einer Phase tauschbar sein (einzeln wählbar oder nur ganze Phasenvarianten)? Bisher entschieden: Baustein ist die Phase
- [ ] Katalog: Reicht "ausgearbeitet" als "Stunde hat mindestens eine Phase", oder soll es strenger sein (zum Beispiel Erwartungshorizont je Auftrag)? Die Reife (Skizze, Rahmen, Ausgearbeitet) kommt aus dem Reihendokument, ohne Eintrag wird sie aus den Unterthemen abgeleitet
- [ ] Logbuch: Soll der Lauf seine Position nach einem Eintrag selbst weiterschieben? Bisher liest nur "Zuletzt" das Logbuch, `position` im Lauf schreibt weiter nur das Projekt (kommt mit "Diese Einheit unterrichten")
- [ ] Stundenkarten und Prompt-Seite in der echten App ansehen. Welche Farben der Knöpfe und der Verlaufsskizze meintest du genau, wenn etwas noch nicht stimmt?
- [ ] Verlauf abgleichen: Englisch LK, eine Einheit als erster Versuch (Prompt "Verlauf abgleichen" und "Phasen ergänzen" in der Prompt-Seite)
- [ ] Religion 7: Gibt es mehrere 7. Klassen (7a, 7b)? Und wann kommt die Reihe Islam aus dem Projekt?
- [ ] Klausurtermine Englisch ins Projekt-Chat geben lassen (Nachtrag 2), dann erscheinen sie als Fristen
- [ ] Klausurformat und Dauer K2 bis K4 in Englisch
- [ ] Ist die Sommernachtstraum-Aufführung (20./25.03.2027) Teil deines LK?
- [ ] Syllabus, Verlaufstabelle und Folien ins Englisch-Projekt hochladen
- [ ] Religion: Ergebnis der Tests zurückmelden
- [ ] Soll es zusätzlich einen PPTX-Export geben, oder zeigst du nur im Artifact?
- [ ] Tafeltest: zwei Fenster, Kanal und Verzögerung, Touch, Vollbild, Browser am Tafel-Laptop
- [ ] "Individual and Society": 6 oder 14 Unterthemen als Lernweg? Aktuell 4 aus den Chats
- [ ] Differenzierung als Hilfe- oder Experten-Kasten auch auf der Tafel, oder nur in der Lehreransicht?
- [ ] Jahresplan: Gilt die Schulvorlage, Leonarts eigener Plan, oder sollen beide erzeugt werden?
- [ ] Gesetzliche Feiertage Sachsen 2026/27 gegen eine offizielle Quelle prüfen (berechnet, ungeprüft)
- [ ] Dürfen Texte aus Lehrwerken als Kopien hochgeladen werden?
- [ ] Kann die App den Schulkalender selbst abrufen, oder schreibt immer ein Claude-Chat den Stand in die Datenbank?
- [ ] Wie sehen die bestehenden Pläne in den Fachprojekten aus (Tabellen, Word, Markdown), und wie viele sind es?
- [ ] Soll die alte Prüfansicht als internes Werkzeug in der App bleiben?

## Erledigt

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
