# Plan

Diese Datei ist die einzige Stelle, an der steht, was als Nächstes dran ist. Gepflegt wird sie nach dem Protokoll in `CLAUDE.md`. Das Artifact "Unterrichtsorganizer Pakete" wird aus ihr gebaut (`node tools/build-arbeitsstand.mjs`) und nie von Hand geändert.

## Stand

Stand: 11.12.2026.

Neu: Ansicht Katalog (Karteikarten in Fachfarbe, Filter Fach und Jahrgang, Reife sichtbar, "Neue Reihe" legt eine Skizze an) und ein Logbuch je Lauf und Tag. "Zuletzt" im Dashboard zeigt, was laut Logbuch gelaufen ist, sonst den Plan mit dem Hinweis "laut Plan". Das Dashboard läuft mit echten Daten: eine Spalte je Lerngruppe, Woche und Tag, Fristen wie in Entwurf A, alle Texte mindestens 7:1 Kontrast. Die Wochenraster aller drei Lerngruppen sind eingetragen. Ab jetzt gilt das Arbeitsprotokoll aus `CLAUDE.md`.

## Als Nächstes

Hinweis: Paket 4 wurde auf Leonarts Wunsch vorgezogen und ist erledigt. Paket 3 steht unverändert an.

Paket: 3
Titel: Termine und Fristen erweitern
Modell: Sonnet 5.5
Phase: vor der 1.0
Umfang: klein
Ziel: Die Fristenliste im Dashboard füllt sich. Klausuren, Korrekturen und Noteneintrag stehen mit Restzeit da.
Punkte:
- Termintypen ergänzen: Korrektur zurück, Noten eintragen (bisher klausur, abgabe, rueckgabe, sonstiges)
- Korrekturfrist aus dem Klausurtermin ableiten, wenn das Projekt keine nennt. Die Regel (wie viele Tage) vorher mit Leonart klären, nicht raten.
- Klausurtermine Englisch aus dem Projekt eintragen lassen (Nachtrag 2 liegt in prompts/)
- Das Dashboard zeigt die Fristen schon an, sobald Termine in der Datenbank stehen. Prüfen, ob die neuen Typen dort richtig benannt werden.
Abnahme:
- Mit mindestens einer Klausur in der Datenbank zeigt die Fristenliste Klausur, Korrektur zurück und Noten eintragen mit Resttagen
- Tests, Oberflächentest und Kontrastprüfung laufen ohne Fehler
- Leonart hat die Fristenliste in der echten App angesehen

## Paketliste

| Nr | Titel | Inhalt | Modell | Phase | Umfang |
| --- | --- | --- | --- | --- | --- |
| 5 | Tafelfolien-Renderer | Layout zwischen Entwurf A und B. Folientypen aus der Vorlage (Titel, Wo sind wir, Aufgaben mit Tagesziel, Drei Stufen, Merkkasten, Mindmap, Tabelle, Advance Organizer, Boxen, Exit Ticket), Roter Faden aus den Daten. | Opus 5.5 | vor der 1.0 | groß |
| 6 | Editor mit Drag and Drop | Phasen, Aufträge, Stunden umordnen, Eingabefelder mit Live-Folie daneben, Speichern in die Datenbank. | Opus 5.5 | vor der 1.0 | groß |
| 7 | Diese Einheit unterrichten | Lauf starten, Position, Tafelfenster mit Sync, Abhaken, Abweichungen. | Opus 5.5 | vor der 1.0 | groß |
| 8 | Advance Organizer bearbeiten | Stationen, Leitfrage, Ziele, Kompetenzen im Editor; erscheint als Folie. | Sonnet 5.5 | vor der 1.0 | mittel |
| 9 | Stundenfüller | Hangman, Wordle, Zufallsgruppen, Gruppenpuzzle als kleine Werkzeuge. | Sonnet 5.5 | nach der 1.0 | mittel |
| 10 | Stoffverteilungsplan als PDF | Wochenzeilen berechnen, Export im Layout der Schulvorlage. | Opus 5.5 | nach der 1.0 | mittel |
| 11 | Prüfung auf echtem Gerät | Tafel-Laptop, zwei Fenster, Touch, Vollbild, echte Datenbank. | Sonnet 5.5 | vor der 1.0 | klein |

## Offene Fragen an Leonart

- [ ] Katalog: Reicht "ausgearbeitet" als "Stunde hat mindestens eine Phase", oder soll es strenger sein (zum Beispiel Erwartungshorizont je Auftrag)? Die Reife (Skizze, Rahmen, Ausgearbeitet) kommt aus dem Reihendokument, ohne Eintrag wird sie aus den Unterthemen abgeleitet
- [ ] Logbuch: Soll der Lauf seine Position nach einem Eintrag selbst weiterschieben? Bisher liest nur "Zuletzt" das Logbuch, `position` im Lauf schreibt weiter nur das Projekt (kommt mit "Diese Einheit unterrichten")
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
Immer sichtbar: Standort in der Einheit, Tagesziel(e), Roter Faden. Layout zwischen Entwurf A und B, wird noch ausgearbeitet.

### Exit-Ticket
Fester Bestandteil am Ende jeder Stunde. Die App erinnert, wenn es fehlt.

### Stundenfüller
Hangman, Wordle, Zufallsgruppen, Gruppenpuzzle und Ähnliches, schnell aus der Stunde heraus startbar.

### Schuljahr und Kalender
Ferien, freie Tage, Feiertage, Fragen zu offenen Tagen. Läuft bereits in einer ersten Fassung.

### Stoffverteilungsplan
Berechnete Wochenzeilen, PDF im Layout der Schulvorlage.
