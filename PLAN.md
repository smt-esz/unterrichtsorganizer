# Plan

Diese Datei ist die einzige Stelle, an der steht, was als Nächstes dran ist. Gepflegt wird sie nach dem Protokoll in `CLAUDE.md`. Das Artifact "Unterrichtsorganizer Pakete" wird aus ihr gebaut (`node tools/build-arbeitsstand.mjs`) und nie von Hand geändert.

## Stand

Stand: 12.12.2026.

Neu: Leitfragen je Unterthema. Die Leitfrage ist der Name des Unterthemas und steht in Reihenansicht, Folie "Wo sind wir?", Dashboard-Karte, Stundendialog, Katalog und Editor, ohne Leitfrage springt der Titel ein. Im Editor gibt es den Bereich "Unterthemen und Leitfragen" (bearbeiten, anlegen, umordnen, ins Archiv legen, zurückholen). Religion "Wirklichkeit und Wahrheit" ist in der echten Datenbank unter vier Leitfragen umgegliedert, die alte Fassung ist gesichert.

Weiter gilt: Editor für Stunden (Paket 6), Stundenkarten, Katalog, Logbuch und Dashboard laufen mit echten Daten, alle Texte mindestens 7:1 Kontrast. Leonart hat Editor und Leitfragen noch nicht in der echten App benutzt. Leitfragen für Englisch, Kurznamen und die Datenbefunde in den Fachprojekten kommen erst am Ende mit Paket 12 (Fachprojekte auf die Struktur umstellen).

## Als Nächstes

Hinweis: Paket 4a (Leitfragen) ist auf Leonarts Wunsch vorgezogen und gebaut. Damit ist wieder Paket 5a dran. Paket 5 (Renderer) hat jetzt die Leitfragen, die es für die Fußzeile braucht.

Paket: 5a
Titel: Tafelfolie, Muster zur Auswahl
Modell: Sonnet 5.5
Phase: vor der 1.0
Umfang: klein
Ziel: Leonart wählt anhand von Bildern, wie die Tafelfolie aussieht, bevor der Renderer (Paket 5) gebaut wird.
Punkte:
- Erledigt: drei Richtungen (A Leise, B Karten, C Spalte) je in Religion und Englisch als Screenshots, dazu Reihensymbole (Ring, Weg, Pflanze), Unterpunkt-Stile, Schriftvergleich. Quelle `entwuerfe/tafel-vorlage.html`, Bau `node tools/build-tafelmuster.mjs`.
- Entschieden (11.12.2026, vorläufig, "erstmal festhalten"): Richtung A Leise, Reihensymbol Ring. Damit gehören Serif-Titel, a) b) c) und Fußzeile mit Leitfrage zu A; ob Leonart das so übernimmt, ist nicht ausdrücklich bestätigt.
- Stand 12.12.2026: Sitzung ohne Änderung am Muster. Die Religion-Leitfrage im Muster ("Wie nehmen wir wahr?") stimmt schon mit der echten überein. Das Paket wartet auf Leonarts Antwort.
- Offen: Schrift, Unterpunkt-Stil und Fußzeile bestätigen, Feinheiten an A. Die Muster zeigen noch Beispiel-Leitfragen, für Religion gibt es jetzt echte (Wie nehmen wir wahr? und so weiter). Danach nachbessern und als Artifact veröffentlichen, falls er die Muster am Bildschirm sehen will.
- Danach die Entscheidung in `handoff.md` festhalten und Paket 5 darauf aufbauen. Paket 5 ersetzt dann auch die Vorschau im Editor durch die Live-Folie.
Abnahme:
- Leonart hat Richtung, Schrift und Reihensymbol gewählt oder Änderungen benannt
- Kontrast der gewählten Richtung mit `test/kontrast.cjs` geprüft (7:1, Fachfarbe als Schrift nur dunkel)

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
| 5 | Tafelfolien-Renderer | Layout zwischen Entwurf A und B, Gestaltungsregeln von Leonart (handoff.md, Abschnitt "Tafelfolie: Gestaltungsregeln"): Kopf mit Tagesthema, Folientitel, Aufgaben (Symbol, Nummer, Aufgabe), Tagesziel sichtbar, Fußzeile mit Leitfrage als Roter Faden, Fachfarbe, freundliche Schrift, Reihensymbol das über die Stunden wächst. Zuerst zwei bis drei Muster zur Auswahl, dann der Renderer. Folientypen aus der Vorlage (Titel, Wo sind wir, Aufgaben mit Tagesziel, Drei Stufen, Merkkasten, Mindmap, Tabelle, Advance Organizer, Boxen, Exit Ticket). Setzt Paket 4a (Leitfragen) voraus. | Opus 5.5 | vor der 1.0 | groß |
| 7 | Diese Einheit unterrichten | Lauf starten, Position, Tafelfenster mit Sync, Abhaken, Abweichungen. | Opus 5.5 | vor der 1.0 | groß |
| 8 | Advance Organizer bearbeiten | Stationen, Leitfrage, Ziele, Kompetenzen im Editor; erscheint als Folie. | Sonnet 5.5 | vor der 1.0 | mittel |
| 9 | Stundenfüller | Hangman, Wordle, Zufallsgruppen, Gruppenpuzzle als kleine Werkzeuge. | Sonnet 5.5 | nach der 1.0 | mittel |
| 10 | Stoffverteilungsplan als PDF | Wochenzeilen berechnen, Export im Layout der Schulvorlage. | Opus 5.5 | nach der 1.0 | mittel |
| 11 | Prüfung auf echtem Gerät | Tafel-Laptop, zwei Fenster, Touch, Vollbild, echte Datenbank. | Sonnet 5.5 | vor der 1.0 | klein |
| 12 | Fachprojekte auf die Struktur umstellen | Erst am Ende, wenn die Struktur in der App klar ist (Entscheidung Leonart, 12.12.2026). Projektanweisung `prompts/00` endgültig fassen, beide Projekte neu einrichten (Prompt-Seite, "Projekt einrichten") und anweisen, die Struktur zu übernehmen und weiterzugeben. Dabei nachziehen: Englisch "Individual and Society" Leitfragen; Religion "Wirklichkeit und Wahrheit" Leitfragen aus dem Entwurf prüfen und Kurznamen anpassen (zum Beispiel "Wirklichkeit" unter "Wie nehmen wir wahr?"); Reli schreibt in `unsicher[]` `feld` statt `text`; Reli s01 bis s03 Auftrags-IDs nur je Phase eindeutig; `phasentyp` in allen Stunden. Abnahme: Prüfansicht zeigt für beide Fächer keine Fehler. | Sonnet 5.5 | vor der 1.0 | mittel |

## Offene Fragen an Leonart

- [ ] Leitfragen ansehen: Dashboard, Stundendialog, Katalog, Reihe, Editor. Wo brauchst du sie, wo stören sie?
- [ ] Editor in der echten App ausprobieren: eine Stunde ändern, umordnen, speichern, frühere Fassung zurückholen. Passt die Aufteilung (Liste, Felder, Vorschau)?
- [ ] Editor, nächste Schritte: Soll er auch neue Stunden anlegen und Stunden aus der Reihe nehmen (archivieren)? Unterthemen kann er seit Paket 4a.
- [ ] Tafelfolie, Fußzeile: nur die Leitfrage des aktuellen Unterthemas, oder zusätzlich die Kapselreihe der Unterthemen aus der bisherigen Entscheidung?
- [ ] Tafelfolie, Schrift: Die bisherige Festlegung (Georgia fett, Kapitälchen) wirkt auf Leonart zu schwer. Muster mit leichterem Titel zur Auswahl in Paket 5, einverstanden?
- [ ] Reihensymbol: ein einfaches Linienbild in Fachfarbe, das in Etappen entsteht, oder eine eigene Idee je Reihe? Wo sitzt es (Fußzeile, Kopf)? Wer liefert es, und woran bemisst sich der Fortschritt (erledigte Aufträge der Reihe)?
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
