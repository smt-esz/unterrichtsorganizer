# Test 1 bis 3: Schreiben, Schuljahresplan, Aktualisieren (pro Projekt ein neuer Chat)

Die Kopfzeilen anpassen. Englisch:

```
FACH-ID: englisch
LERNGRUPPE-ID: lk11-2026-27     LERNGRUPPE: Leistungskurs Klasse 11, Schuljahr 2026-27
REIHE-ID: individual-and-society     REIHE: Individual and Society
```

Religion (Grundkurs):

```
FACH-ID: religion
LERNGRUPPE-ID: gk11-2026-27     LERNGRUPPE: Grundkurs Klasse 11, Schuljahr 2026-27
REIHE-ID: wirklichkeit-und-wahrheit     REIHE: Wirklichkeit und Wahrheit
```

Prompt (unter die Kopfzeilen setzen):

```
Test für den Unterrichtsorganizer. Halte dich an die Projektanweisung. Sag mir zuerst in zwei Sätzen, was du schreiben wirst, und leg dann los.

TEST 1: Fach, Lerngruppe, Reihe
a) Schreibe faecher/<FACH-ID> (Fachdokument).
b) Schreibe faecher/<FACH-ID>/lerngruppen/<LERNGRUPPE-ID> mit schuljahr 2026-27 und dem Wochenraster, so wie es in diesem Projekt steht. Weißt du es nicht, lass wochenraster weg und schreib den Grund in unsicher[].
c) Schreibe die Reihe <REIHE-ID> mit reife "rahmen": Titel, Jahrgang, Leitfrage, Ziele, Unterthemen, Advance Organizer, geplanteStunden, quelle, stand und die geordnete Stundenliste.
   Zur Gliederung: Nimm die Zahl der Unterthemen, nach der du die Stunden tatsächlich planst. Gibt es in diesem Projekt eine zweite, gröbere oder feinere Gliederung, trag sie in unsicher[] ein und sag mir im Bericht, wie viele es jeweils sind und welche du gewählt hast. Ich weiß es selbst gerade nicht.
d) Lege für JEDE Stunde der Reihe ein Stundendokument an (Titel, unterthemaId, tagesziel, minuten, phasen). Die ersten drei Stunden schreibst du vollständig mit Phasen, Aufträgen, Symbolen und Erwartungshorizonten. Bei allen anderen reichen die Rahmendaten, phasen darf dort eine leere Liste sein.
e) Lies alles zurück und gib mir eine Tabelle: Pfad, Version, Zeichenzahl.
f) Sag mir, was du nicht wusstest oder nur geschätzt hast.

TEST 2: Schuljahresplan 2026-27 mit Läufen
a) Schreibe für diese Lerngruppe einen Lauf je Reihe, die sie im Schuljahr 2026-27 hat, in der Reihenfolge des Schuljahres. Status: abgeschlossen, laufend (genau einer) oder geplant. start und ende: bei abgeschlossenen die tatsächlichen, bei der laufenden das voraussichtliche Ende, bei geplanten der geplante Zeitraum. Weißt du ein Datum nicht, lass es weg und schreib den Grund in unsicher[].
b) Reihen, die zum Schuljahr gehören, aber noch nicht ausgearbeitet sind, legst du als Skizze an: reife "skizze", Titel, Jahrgang, ziele, quelle. Unterthemen und Stunden dürfen fehlen.
c) Beim laufenden Lauf setzt du position auf die Stunde, bei der die Gruppe nach deinem Wissen steht. Weißt du es nicht, lass position weg.
d) Gib mir eine Tabelle für das Schuljahr: Reihe, Status, start, ende.

TEST 3: Aktualisieren statt duplizieren
a) Lies die zweite Stunde der Reihe aus Test 1. Ändere ein Wort im Titel und füge in einer Phase einen neuen Auftrag mit neuer ID hinzu. Alle vorhandenen IDs bleiben.
b) Schreibe die Stunde mit ifVersion zurück.
c) Liste danach alle Stunden unter der Reihe auf. Die Anzahl muss gleich geblieben sein, und es darf nur ein Dokument mit dem Titel der Reihe geben. Nenne mir Version vorher und nachher.
d) Schreibe die Reihe ein zweites Mal komplett (set, gleiche IDs, ein Ziel leicht umformuliert, stand und aenderungen aktualisiert) und prüfe wieder, dass nichts doppelt ist.

ABNAHME (mache ich in der App, Ansichten Prüfung und Reihen)
Keine Fehler, Warnungen nur, wo du sie begründet hast. Der Lernweg zeigt alle Unterthemen mit ihren Stunden, die Reihe zeigt ihre Läufe.
```
