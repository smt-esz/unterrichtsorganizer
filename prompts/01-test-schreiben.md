# Test 1 und 2: Schreiben und Aktualisieren (pro Projekt ein neuer Chat)

Die Zeilen oben anpassen. Englisch:

```
FACH-ID: englisch
LERNGRUPPE-ID: lk11     LERNGRUPPE: Leistungskurs Klasse 11
REIHE-ID: individual-and-society     REIHE: Individual and Society
```

Religion (Grundkurs):

```
FACH-ID: religion
LERNGRUPPE-ID: gk11     LERNGRUPPE: Grundkurs Klasse 11
REIHE-ID: wirklichkeit-und-wahrheit     REIHE: Wirklichkeit und Wahrheit
```

Prompt:

```
Test für den Unterrichtsorganizer, Paket 1. Halte dich an die Projektanweisung. Zeig mir zuerst in zwei Sätzen, was du schreiben wirst, und leg dann los.

TEST 1: Schreiben
a) Schreibe faecher/<FACH-ID> (Fachdokument).
b) Schreibe faecher/<FACH-ID>/lerngruppen/<LERNGRUPPE-ID> mit dem Wochenraster, so wie es in diesem Projekt steht. Weißt du es nicht, lass wochenraster weg und schreib den Grund in unsicher[].
c) Schreibe die Reihe <REIHE-ID> vollständig: Titel, Jahrgang, Leitfrage, Ziele, Unterthemen, Advance Organizer, geplanteStunden, quelle, geordnete Stundenliste.
   Zur Gliederung: Nimm die Zahl der Unterthemen, nach der du die Stunden tatsächlich planst. Gibt es in diesem Projekt eine zweite, gröbere oder feinere Gliederung, trag sie in unsicher[] ein und sag mir im Bericht, wie viele es jeweils sind und welche du gewählt hast. Ich weiß es selbst gerade nicht.
d) Lege für JEDE Stunde der Reihe ein Stundendokument an (Titel, unterthemaId, tagesziel, minuten, phasen). Die ersten drei Stunden schreibst du vollständig mit Phasen, Aufträgen, Symbolen und Erwartungshorizonten. Bei allen anderen reichen die Rahmendaten, phasen darf dort eine leere Liste sein.
e) Lies alles zurück und gib mir eine Tabelle: Pfad, Version, Zeichenzahl.
f) Sag mir, was du nicht wusstest oder nur geschätzt hast.

TEST 2: Aktualisieren statt duplizieren
a) Lies die zweite Stunde. Ändere ein Wort im Titel und füge in einer Phase einen neuen Auftrag mit neuer ID hinzu. Alle vorhandenen IDs bleiben.
b) Schreibe die Stunde mit ifVersion zurück.
c) Liste danach alle Stunden unter der Reihe auf. Die Anzahl muss gleich geblieben sein, und es darf nur ein Dokument mit dem Titel der Reihe geben. Nenne mir Version vorher und nachher.
d) Schreibe die Reihe ein zweites Mal komplett (set, gleiche IDs, ein Ziel leicht umformuliert) und prüfe wieder, dass nichts doppelt ist.

ABNAHME (mache ich in der App, Ansicht Prüfung und Reihen)
Keine Fehler, Warnungen nur, wo du sie begründet hast. Lernweg zeigt alle Unterthemen mit ihren Stunden.
```
