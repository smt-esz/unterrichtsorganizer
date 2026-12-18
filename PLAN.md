# Plan

Diese Datei ist die einzige Stelle, an der steht, was als Nächstes dran ist. Gepflegt wird sie nach dem Protokoll in `CLAUDE.md`. Das Artifact "Unterrichtsorganizer Pakete" wird aus ihr gebaut (`node tools/build-arbeitsstand.mjs`) und nie von Hand geändert.

## Stand

Stand: 18.12.2026, nach Paket 15 (Planung: Termine, Fristen, große und kleine Noten, Aufgaben vor der Stunde, Abhängigkeiten, Historie).

Das Dashboard zeigt jetzt alle Fristen rund um Leistungen: Korrektur zurück (zwei Wochen, Ferien zählen nicht, oder eigenes "Rückgabe bis"), Noten eintragen (eine Woche nach der Rückgabe) und den Notenschluss je Lerngruppe, auch überfällig, mit Knopf "Erledigt". Jede Karte zeigt "Große Noten 1 von 2 · Kleine Noten 1 von 3 im 1. Halbjahr" und wie viele Noten bis zum Notenschluss noch fehlen. Stunden tragen Aufgaben vor der Stunde, Aufbau als Skizze und Abhängigkeiten, der Stundendialog zeigt die Änderungshistorie. Einen Bewertungsbogen gibt es auf deinen Wunsch nicht in der App. Geprüft in Chromium mit den echten Daten gegen eine Attrappe, nicht in der echten App.

Davor (Paket 13, 5c, 5b, 7, 4b, 5, 4a, 6): Unterricht auf einen Blick, Folientypen, Unterrichten mit Tafel, Baukasten, Tafelfolie, Leitfragen, Editor. Leonart hat das alles noch nicht in der echten App benutzt. Leitfragen für Englisch, Kurznamen und die Datenbefunde in den Fachprojekten kommen mit Paket 12.

## Als Nächstes

Paket: 14
Titel: Folien und Aufträge (Think-Pair-Share, Zeit und Sozialform je Auftrag, Material strukturiert)
Modell: Opus 5.5
Phase: vor der 1.0
Umfang: mittel
Ziel: Punkte 5 bis 7 aus Leonarts Auftrag vom 13.12.2026. Think-Pair-Share als Folientyp, Minuten und Sozialform je Auftrag, Material mit Bild, Lizenz und Dateiname statt Freitext.
Punkte:
- Vor dem Bau Leonart die Folgen fürs Datenformat nennen (wie unten), dann bauen. Alles optional, schemaVersion bleibt 2, keine Migration.
- Folientyp `tps { titel?, schritte:[ { name, text, minuten?, sozialform? } ], sprachhilfen:[] }`, Vorgabe Think (allein), Pair (einigen auf Top 2 oder 3, begründen, Kompromiss), Share (Plenum). Dieselbe Folie für "Agree on your top 2 questions" (Text je Schritt änderbar). Kasten Sprachhilfen rechts. Folgen: nur neue Folien, vorhandene Stunden und Varianten unverändert. Echte Vorlage: Englisch s08, Phase p1 (heute drei Aufträge THINK, PAIR, SHARE) und p4.
- Auftrag bekommt `minuten?` und `sozialform?`. Phase behält ihre Werte, die Summe der Auftragsminuten darf sie nicht übersteigen (Warnung). Tafel zeigt je Auftrag Minuten und Sozialform, wenn gesetzt. Folgen: alte Aufträge ohne die Felder zeigen weiter die Werte der Phase.
- Material: Einträge dürfen Text (wie bisher) oder Objekt `{ titel, bild?, lizenz?, datei? }` sein. Folgen: vorhandene Texte bleiben gültig. Achtung: `handoff.md` beschreibt `material` als `{ materialId, seite?, folieId? }`, die echten Daten haben Texte. Vor dem Bau mit Leonart klären, welche Form gilt.
- Editor: Felder für alle drei, Prüfung und Bereinigung in `core.js`, `prompts/00` ergänzen.
Abnahme:
- Englisch s08 lässt sich mit einer TPS-Folie statt drei Aufträgen zeigen, Minuten je Schritt an der Tafel
- Alte Stunden zeigen dasselbe wie vorher (Test mit echten Daten)
- Tests in `test/core.test.mjs`, Oberflächentest, `node test/echt-englisch.mjs .daten/store.json`, Kontrast 7:1

## Paket 15: Planung rund um die Stunde

Stand: gebaut und veröffentlicht, Abnahme durch Leonart offen. Auf Leonarts Wunsch vor Paket 14 gezogen.

- Deine Entscheidungen vom 18.12.2026: Korrektur zurück zwei Wochen nach der Leistung, Ferientage zählen nicht. Noten eintragen eine Woche nach der Rückgabe. Notenschluss zwei Wochen vor Halbjahres- und Schuljahresende. Soll je Halbjahr: LK 2 Klausuren und 3 kleine Noten, GK 1 Klausur und 2 kleine Noten, Religion Klasse 5 bis 10 mindestens 2 kleine Noten. Aufbau aus Vorlagen. Kein Bewertungsbogen in der App, die bleiben in den Projekten.
- Leistungsarten: Klausur oder Klassenarbeit, andere große Note (komplexe Leistung, Hausarbeit, Projekt), kleine Note (Test, Abfrage, Präsentation, Vortrag, Plakat, Projekt, Stundenleistung). Ein Projekt ist groß oder klein, je nachdem, was du angibst. Sobald ein Termin eine Leistungsart hat, entstehen die Fristen von selbst.
- Schon eingetragen (18.12.2026): Exam 1 als Klausur, zurückgegeben am 02.12.; Socratic Seminar und Utopia Project als kleine Noten; Soll für Englisch LK 11 (2 und 3), Religion GK 11 (1 und 2), Religion 7 (2 kleine).
- Termine: im Dashboard an jeder Karte "Termine und Leistungen". Dort Soll, Stand je Halbjahr, alle Termine mit ihren Fristen, "Neuer Termin" und "Bearbeiten" mit Bis, Leistungsart, Halbjahr, "Rückgabe bis" (leer: zwei Wochen automatisch), "Zurückgegeben am" und "Noten eingetragen".
- Fristen im Dashboard: Klick öffnet den Termin, "Erledigt" setzt die Rückgabe auf heute (oder auf die Frist, wenn die früher liegt) beziehungsweise "Noten eingetragen". Liegt eine Frist nach dem Notenschluss, warnt der Termin.
- Vor der Stunde: im Editor unter "Planung" eine Zeile je Aufgabe. Haken im Stundendialog und vor dem Start in der Unterrichtsansicht, die Karte zeigt "Vor der Stunde: 1 von 2 erledigt".
- Aufbau: Reihen, U-Form, Gruppentische 4er und 6er, Stuhlkreis, Innen- und Außenkreis, Stationen, dazu ein Hinweis. Als Skizze ohne Namen.
- Abhängigkeiten: "Braucht etwas aus einer anderen Stunde", beide Stunden zeigen den Hinweis, mit Warnung, wenn die Quelle nicht davor liegt.
- Historie: "Änderungen an dieser Stunde" im Stundendialog, aus den gesicherten Fassungen des Editors, in Worten.
- Stelle im Lauf: im Stundendialog und vor dem Start in der Unterrichtsansicht Stunde und Phase wählen, "Stelle speichern".

## Paket 13: Unterricht auf einen Blick

Stand: gebaut und veröffentlicht, Abnahme durch Leonart offen.

- Sprache: Unterrichtsansicht, Stundendialog, Phasenkarten, Logbuch im Dialog, Tafel, Tafelmenü, Hinweis "Eine Stunde läuft" folgen `faecher/<id>.sprache`. Phasenarten, Sozialformen und Folienarten haben englische Namen (Lead-in, Work phase, Pair work ...). Englisch bleiben nicht: Navigation oben, Dashboard, Katalog, Kalender und Editor, weil sie beide Fächer zeigen oder Arbeitswerkzeug sind. Frage dazu unten.
- Lehrerfelder auf Englisch: Die Daten der Englisch-Reihe sind laut `aenderungen` schon übersetzt. In `prompts/00` steht jetzt die Regel für die Fachprojekte.
- Erwartungshorizont: eine Zeile auf der Phasenkarte und in der Unterrichtsansicht, Pfeil zum Ausklappen. Neues optionales Feld `erwartungshorizontKurz`, im Editor neben dem Langtext.
- Startfolie: vor der ersten Folie jeder Stunde, automatisch, nicht gespeichert. Einheit, Stundenthema, Frage der Stunde, Tagesziel, Unterthemen der Reihe mit dem aktuellen, Ring und "Lesson 6 of 7".
- Fußzeile: links Einheit klein, darunter Unterthema (Leitfrage, wenn eingetragen). Rechts Frage der Stunde oder Thema, Knöpfe "Question" und "Topic" in der Unterrichtsansicht, die Tafel folgt sofort. Ohne Frage steht das Thema. Pillen und "We are asking" sind weg.
- Ring: Stunden vor der aktuellen durch Länge von `reihe.stunden` (s08 in Individual and Society: 5 von 7). Da `stunden[]` dort unvollständig ist, steht der Ring zu weit vorn, wie angekündigt.
- Dein Wunsch aus dem Chat: Der Hinweis "Eine Stunde läuft" hat einen Knopf "Stunde schließen". Er beendet die Stunde an der Tafel und in allen Fenstern. Haken, Notiz und Logbuch bleiben, abgeschlossen (mit Position für nächstes Mal) wird die Stunde dabei nicht.

## Paket 5c: Drei Stufen, Boxen, leere Folie, Bild

Stand: gebaut und veröffentlicht, Abnahme durch Leonart offen. Bild hochladen in der echten Seite ungeprüft.

- Deine Entscheidungen vom 13.12.2026: Drei Stufen mit eigenem Text je Karte. Boxen auf beide Arten, als eigene Folie und als Kasten an einem Auftrag. Leere Folie und Bildfolie, das Bild lädst du im Editor hoch, je Folie wählbar als Vollbild.
- Drei Stufen: drei Karten Basis, Standard, Experte (Englisch Basic, Standard, Expert), Namen änderbar, je Karte Auftrag und Unterpunkte. Die Namen auf Deutsch habe ich gewählt, sag Bescheid, wenn du andere willst.
- Boxen: bis zu drei Kästen je Folie, Art Beispiel, Hilfe, Referenz, Info oder Experte, mit Rand nach dem Form-Glossar (durchgezogen, gestrichelt, lang gestrichelt, dünn, strichpunktiert). Wellige Ränder gibt es nicht.
- Kasten am Auftrag: im Editor unter jedem Auftrag "Kasten" wählen und Text eintragen. Auf der Aufgabenfolie stehen die Kästen rechts, mit "zu 2." usw.
- Bild: "Bild hochladen" in der Folie, Bildbeschreibung, Haken "Vollbild". Die Seite hat dafür die Fähigkeit zum Hochladen bekommen.

## Paket 5b: Weitere Folientypen

Stand: gebaut und veröffentlicht, Abnahme durch Leonart offen.

- Deine Wahl vom 13.12.2026: Abschluss (Exit Ticket, Merkkasten), Struktur (Tabelle, Mindmap), Einstieg (Titel, Advance Organizer). Drei Stufen und Boxen kamen mit Paket 5c.
- Editor: in jeder Phase ein Block "Folien" mit allen Folien in der Reihenfolge an der Tafel. "Neue Folie" plus Art wählen, Felder je Art, Pfeile nach vorn und hinten (auch für die Aufgabenfolie), "Vorschau", "Entfernen". Rechts über der Folie Knöpfe je Folie der Phase.
- Eingabe: Tabelle mit `|` zwischen den Zellen, eine Zeile je Tabellenzeile. Mindmap: eine Zeile je Ast, Stichpunkte darunter mit "- ". Exit Ticket: Zahl vorn ("3 Dinge, die ich heute gelernt habe"), leer bleibt 3-2-1.
- Exit Ticket fehlt: Hinweis unter den Phasen mit dem Knopf "Exit Ticket in die letzte Phase".
- Lehreransicht: "Weiter", Pfeiltasten und Fernbedienung gehen durch die Folien der Phase, dann in die nächste Phase. Unter den Phasen die Folien als Knöpfe. "Danach" zeigt die nächste Folie, "Frühere Folie" bietet die einzelnen Folien an. Rechts bleiben die Aufträge der Phase.
- Advance Organizer zeigt, was in der Reihe steht (Leitfrage, Stationen, Ziele). Einblenden per Klick fehlt noch, bearbeiten kommt mit Paket 8.

## Paket 7: Diese Einheit unterrichten

Stand: gebaut und veröffentlicht, Abnahme durch Leonart offen, Tafeltest offen (Paket 11).

- Einstieg: Knopf "Unterrichten" auf der Dashboard-Karte, wenn heute Unterricht ist; Menüpunkt "Unterricht" mit allen Lerngruppen; "Jetzt unterrichten" im Stundendialog; "Diese Einheit unterrichten" in der Reihenansicht (legt bei Bedarf einen Lauf an, eine andere laufende Reihe der Gruppe wird auf Wunsch abgeschlossen).
- Lehreransicht: Folie wie auf der Tafel, nächste Folie, Phasenleiste (auch Pfeiltasten und Bild auf/ab einer Präsentationsfernbedienung), Aufträge mit Erwartungshorizont und drei Knöpfen, "Für heute ändern" (Abweichung, der Plan bleibt), Notiz zur Stunde.
- Tafel: "Tafel öffnen" versucht ein neues Fenster. Sonst die App ein zweites Mal öffnen (Tab, Fenster oder anderes Gerät), dort "Als Tafel zeigen". Menü auf der Tafel: Vollbild, Timer, Tafel beenden. Die Lehreransicht zeigt, ob die Tafel antwortet und mit welcher Verzögerung.
- Timer von beiden Seiten, auf der Folie in der ersten freien Ecke. "Wo sind wir?", frühere Folien und "Noch offen" lassen sich auf die Tafel schicken.
- Abschluss: unmarkierte Aufträge erreichter Phasen werden offen. Gibt es noch unerreichte Phasen, geht es nächstes Mal in derselben Stunde dort weiter, sonst in der nächsten. Wahl im Dialog.

## Paket 4b: Baukasten, Varianten je Phase

Stand: gebaut und veröffentlicht, Abnahme durch Leonart offen.

- Editor: je Phase Kennung der aktiven Variante (v1, v2 ...) und ein Block "Varianten" mit Ansehen, Aktiv setzen, Archivieren, Zurückholen und der Zeile "Lief mit: Grundkurs 11 am 20.11.2026".
- Speichern: Rückfrage je geänderter Phase, "Als neue Variante" (mit optionalem Namen) oder "Diese Variante korrigieren". Ein reiner Wechsel auf eine vorhandene Variante fragt nicht.
- "Auftrag holen" je Phase: aus anderen Varianten desselben Platzes oder aus anderen Stunden der Reihe, am Ende oder anstelle eines Auftrags.
- "Ins Archiv" statt "Phase entfernen" für gespeicherte Phasen, "Archivierte Phasen" mit Zurückholen.
- Logbuch schreibt `varianten`, Stundendialog zeigt Variante und frühere Nutzung.
- Projektanweisung `prompts/00` hat den Abschnitt BAUKASTEN. Die Fachprojekte bekommen ihn mit Paket 12, bis dahin überschreiben sie Phasen noch nach alter Regel. Die App erkennt das und sichert den fremden Stand beim nächsten Speichern als eigene Variante.

## Paket 5: Tafelfolien-Renderer

Stand: gebaut und veröffentlicht, Abnahme durch Leonart offen.

- Aufgabenfolie und "Wo sind wir?" im Stil von Muster A. Oben klein das Tagesthema (Titel der Stunde), darunter "Unsere Frage heute" mit der Frage der Stunde. Fehlt die Frage, steht dort der Titel.
- Editor: Felder "Frage der Stunde", je Auftrag "Unterpunkte" (eine Zeile je Punkt) und "Zählung" (a) b) c), 1. 2. 3., Bullet Points). Rechts die Live-Folie, Phase wählbar oder per Tippen in der Phase. "Groß zeigen" öffnet die Folie bildschirmbreit. Umschalter zurück auf die Stundenkarten. Warnung, wenn die Aufgaben nicht auf die Folie passen.
- Reihenansicht: "Wo sind wir?" und die Aufgabenfolie der gewählten Stunde nebeneinander.
- Die übrigen Folientypen kamen mit Paket 5b und 5c, Tafelfenster und Fortschritt aus dem Lauf mit Paket 7.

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
| 8 | Advance Organizer bearbeiten | Stationen, Leitfrage, Ziele, Kompetenzen im Editor; erscheint als Folie. | Sonnet 5.5 | vor der 1.0 | mittel |
| 9 | Stundenfüller | Hangman, Wordle, Zufallsgruppen, Gruppenpuzzle als kleine Werkzeuge. | Sonnet 5.5 | nach der 1.0 | mittel |
| 10 | Stoffverteilungsplan als PDF | Wochenzeilen berechnen, Export im Layout der Schulvorlage. | Opus 5.5 | nach der 1.0 | mittel |
| 11 | Prüfung auf echtem Gerät | Tafel-Laptop, zwei Fenster, Touch, Vollbild, echte Datenbank. | Sonnet 5.5 | vor der 1.0 | klein |
| 16 | Kalender für die Verlaufsplanung | Nur die Termine, die den Unterricht betreffen: Ferien, Feiertage, Unterrichtsausfall mit Hinweis, pädagogische Tage mit Erinnerung (kein Unterricht, Aufgaben bereitstellen, etwas beachten). Kalenderansicht, in der man sieht, wann eine Einheit läuft und wo sie unterbrochen wird, dazu die nächsten Termine im Überblick. Ausdrücklich kein Schulkalender mit allen Schulterminen (Leonart, 18.12.2026). | Opus 5.5 | vor der 1.0 | mittel |
| 12 | Fachprojekte auf die Struktur umstellen | Erst am Ende, wenn die Struktur in der App klar ist (Entscheidung Leonart, 12.12.2026). Projektanweisung `prompts/00` endgültig fassen, beide Projekte neu einrichten (Prompt-Seite, "Projekt einrichten") und anweisen, die Struktur zu übernehmen und weiterzugeben. Dabei nachziehen: Regel 2 und Abschnitt BAUKASTEN (Varianten statt Überschreiben, Paket 4b); Englisch "Individual and Society" Leitfragen; Religion "Wirklichkeit und Wahrheit" Leitfragen aus dem Entwurf prüfen und Kurznamen anpassen (zum Beispiel "Wirklichkeit" unter "Wie nehmen wir wahr?"); Reli schreibt in `unsicher[]` `feld` statt `text`; Reli s01 bis s03 Auftrags-IDs nur je Phase eindeutig; `phasentyp` in allen Stunden. Abnahme: Prüfansicht zeigt für beide Fächer keine Fehler. | Sonnet 5.5 | vor der 1.0 | mittel |

## Offene Fragen an Leonart

- [ ] Paket 15 in der echten App ansehen: Karte Englisch LK 11, "Termine und Leistungen", Fristen im Dashboard, im Editor bei einer Stunde "Planung" ausfüllen. Was fehlt?
- [ ] Überfällig stehen: "Korrektur zurück" und "Noten eintragen" für das Utopia Project, "Noten eintragen" für Exam 1. Wenn das erledigt ist, bitte in der App auf "Erledigt" klicken. Ich habe es nicht auf Verdacht gesetzt.
- [ ] Religion GK 11: Die Klausur vom 04.12. steht nicht als Termin in der Datenbank, deshalb zeigt die Karte "0 von 1" große Noten. Bitte als Termin anlegen (in der App oder über das Religion-Projekt).
- [ ] Exam 2: Die Frist "Noten eintragen" fällt nach dem Notenschluss (22.01.2027). Termin vorziehen oder "Rückgabe bis" früher setzen?
- [ ] Englisch Klasse 5 bis 10: Du schriebst "ich glaube" 3 Klassenarbeiten im Schuljahr und 3 kleine Noten je Halbjahr. Stimmt das? Dann trage ich es ein, sobald es eine solche Lerngruppe in der App gibt.
- [ ] Halbjahr: Grenze ist der Notenschluss des Jahrgangs (Klasse 11: 22.01.2027). Leistungen zwischen Notenschluss und Halbjahresende zählen fürs 2. Halbjahr. Passt das?
- [ ] Paket 16 (Kalender): Welche Termine gibt es außer Ferien, Feiertagen und pädagogischen Tagen, bei denen Unterricht ausfällt (Prüfungen, Projekttage, Exkursionen)? Und woher kommen sie: Schulkalender in der Datenbank wie bisher oder Eintrag von dir in der App?
- [ ] Paket 13 in der echten App ansehen (Englisch, Unterricht, Stunde s08): Startfolie, Fußzeile mit "Question" und "Topic", Erwartungshorizont in einer Zeile. Was soll anders?
- [ ] Sprache: Englisch sind jetzt Unterrichtsansicht, Stundendialog und Tafel. Sollen auch Editor und Reihenansicht im Fach Englisch englisch sein? Navigation, Dashboard und Kalender zeigen beide Fächer und bleiben deutsch.
- [ ] Startfolie: ohne Fußzeile gebaut, weil sie dasselbe schon groß zeigt. Passt das? Und soll man sie für einzelne Stunden ausschalten können?
- [ ] Fußzeile: Steht "Verortung in der Reihe" für Einheit und Unterthema links plus Ring, oder willst du zusätzlich "Lesson 6 of 7" unten sehen? Gebaut ist es nur auf der Startfolie.
- [ ] Fußzeile rechts: Standard ist die Frage der Stunde, wenn es eine gibt, sonst das Thema. Andersherum lieber?
- [ ] "Stunde schließen" im Hinweis: Reicht das Beenden an der Tafel, oder soll der Knopf die Stunde richtig abschließen (offene Aufträge, Position für nächstes Mal)?
- [ ] Die Lückenliste `claude/organizer-luecken.md` liegt nicht im Repo. Für Paket 14 bitte ins Repo legen oder hier in den Chat kopieren.
- [ ] Material: In den echten Daten ist `material` eine Liste von Texten, `handoff.md` beschreibt Objekte mit `materialId`. Welche Form soll gelten (Paket 14)?

- [ ] Bild hochladen in der echten App ausprobieren (Editor, Folie "Bild"): Klappt das Hochladen, erscheint das Bild an der Tafel, auch auf dem zweiten Gerät?
- [ ] Drei Stufen: Passen die Namen Basis, Standard, Experte auf Deutsch?
- [ ] Boxen: Reichen die Ränder als Unterscheidung, oder brauchst du zusätzlich Symbole je Art?
- [ ] Folien aus Paket 5b in der echten App ansehen (Editor, "Groß zeigen", Lehreransicht): Merkkasten, Tabelle, Mindmap, Exit Ticket, Titel, Advance Organizer. Was soll anders aussehen?
- [ ] Exit Ticket: Reicht der Hinweis im Editor als Erinnerung, oder soll auch die Lehreransicht erinnern, wenn die Stunde ohne Exit Ticket endet?
- [ ] Advance Organizer: Soll die aktuelle Station hervorgehoben werden? Dafür bräuchte jede Station eine Zuordnung zu den Unterthemen (Paket 8). Und Einblenden Station für Station per Klick?
- [ ] Paket 7 an der Tafel ausprobieren: Öffnet "Tafel öffnen" ein Fenster, oder brauchst du den Weg über das zweite Fenster und "Als Tafel zeigen"? Welche Verzögerung zeigt die Lehreransicht? Geht Vollbild im claude.ai-Rahmen?
- [ ] Abschluss: Unmarkierte Aufträge erreichter Phasen werden "offen". Phasen, die du gar nicht erreicht hast, halten die Stunde (nächstes Mal geht es dort weiter). Passt diese Regel?
- [ ] Abweichungen gibt es bisher nur für Auftragstexte. Brauchst du auch Tagesziel, neue Aufträge oder Folientexte für heute? Und die Nachbereitung in der App ("in den Plan übernehmen" oder "verwerfen")?
- [ ] Phasenwechsel von der Tafel aus per Touch fehlt noch (nur Timer und Menü). Brauchst du ihn?
- [ ] Tafelfolie in der echten App ansehen (Editor, "Groß zeigen", und Reihenansicht): Tagesziel mit Farbstreifen, Tagesthema klein über der Frage, Pillen und Ring. Was soll anders?
- [ ] Unterpunkte: Auf die Frage nach dem Standard-Stil hast du "Alle drei" geantwortet. Gebaut ist: alle drei sind je Auftrag wählbar, ohne Wahl gilt a) b) c). Passt das, oder soll ein anderer Stil der Standard sein?
- [ ] Symbol der Sozialform neben dem Folientitel: Plenum = Austausch, Einzelarbeit = Schreiben, Partner- und Gruppenarbeit = Gruppe. Von mir gewählt. Passt das?
- [ ] Leitfragen ansehen: Dashboard, Stundendialog, Katalog, Reihe, Editor. Wo brauchst du sie, wo stören sie?
- [ ] Editor in der echten App ausprobieren: eine Stunde ändern, umordnen, speichern, frühere Fassung zurückholen. Passt die Aufteilung (Liste, Felder, Vorschau)?
- [ ] Editor, nächste Schritte: Soll er auch neue Stunden anlegen und Stunden aus der Reihe nehmen (archivieren)? Unterthemen kann er seit Paket 4a.
- [ ] Auftragsebene (`ebene` 1 Pflicht, 2 Vertiefung laut Projektanweisung): behalten oder streichen?
- [ ] Baukasten in der echten App ausprobieren: eine Phase ändern und als neue Variante speichern, zurückwechseln, Auftrag holen, Phase ins Archiv. Passt die Rückfrage beim Speichern, oder nervt sie bei jeder Änderung?
- [ ] Baukasten: Sollen ganze Phasen auch über Stunden hinweg einsetzbar sein (Phase aus s02 in s05)? Bisher nur einzelne Aufträge.
- [ ] Baukasten: Varianten wählt man bisher nur im Editor. Soll das auch im Stundendialog gehen, kurz vor der Stunde?
- [ ] Katalog: Reicht "ausgearbeitet" als "Stunde hat mindestens eine Phase", oder soll es strenger sein (zum Beispiel Erwartungshorizont je Auftrag)? Die Reife (Skizze, Rahmen, Ausgearbeitet) kommt aus dem Reihendokument, ohne Eintrag wird sie aus den Unterthemen abgeleitet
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
- [ ] Jahresplan: Gilt die Schulvorlage, Leonarts eigener Plan, oder sollen beide erzeugt werden?
- [ ] Gesetzliche Feiertage Sachsen 2026/27 gegen eine offizielle Quelle prüfen (berechnet, ungeprüft)
- [ ] Dürfen Texte aus Lehrwerken als Kopien hochgeladen werden?
- [ ] Kann die App den Schulkalender selbst abrufen, oder schreibt immer ein Claude-Chat den Stand in die Datenbank?
- [ ] Wie sehen die bestehenden Pläne in den Fachprojekten aus (Tabellen, Word, Markdown), und wie viele sind es?
- [ ] Soll die alte Prüfansicht als internes Werkzeug in der App bleiben?

## Erledigt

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
