# Archiv: PLAN.md vor dem Umbau am 30.12.2026

Das hier ist der alte Plan, Wort für Wort. Er gilt nicht mehr. Was offen war, steht im neuen Aufbau in `PLAN.md`. Die Datei bleibt liegen, damit Bauberichte, alte Fragen und Prüfpunkte nachlesbar sind.

---

# Plan

Diese Datei ist die einzige Stelle, an der steht, was als Nächstes dran ist. Gepflegt wird sie nach dem Protokoll in `CLAUDE.md`. Das Artifact "Unterrichtsorganizer Pakete" wird aus ihr gebaut (`node tools/build-arbeitsstand.mjs`) und nie von Hand geändert.

## Stand

Stand: 26.12.2026. Neu entschieden: Unterrichtet wird mit einer lokalen Datei auf dem Windows-Laptop, ohne Internet und ohne zweites Gerät, geplant weiter im Artifact (Paket 34). Dafür liegt eine Testdatei bereit, sie läuft auch in Firefox, an der Tafel ist noch nichts geprüft. Neu in der Lehreransicht: Uhrzeit und "Tafel einfrieren". Seit dem 22.12. in der App, am echten Gerät ungeprüft: Kalender (16), PDF und Sicherung (32), Suche (33), Nachbereitung (23). Dein Stundenplan als Bild steht noch aus.

## Als Nächstes

Paket: 19
Titel: Presets: fertige Stundenverläufe und Bausteine
Modell: Opus 5.6
Phase: vor der 1.0
Umfang: mittel, eine bis zwei Sitzungen
Ziel: Eine neue Stunde beginnt mit einem fertigen Verlauf, und wiederkehrende Abläufe stehen mit einem Klick in der Stunde.
Punkte:
- Entschieden (Leonart, 26.12.2026): Bausteine und fertige Stundenverläufe gelten für Englisch und Religion gemeinsam, mit englischem oder deutschem Text je nach Fach. Die Bibliothek liegt deshalb nicht unter `faecher/<fach>/`. Die Fachprojekte schreiben nur dort, sie ändern die Bibliothek also nicht.
- Fertige Stundenverläufe als Leitfaden: beim Anlegen einer Stunde auswählen, dann Titel, Aufträge und Zeiten anpassen.
- Bausteine einmal festlegen und einfügen: Think-Pair-Share, Sprachhilfe-Tabelle, Exit Ticket 3-2-1, Merkkasten. Aus einer vorhandenen Phase einen Baustein machen.
- Einfügen kopiert in die Stunde. Spätere Änderungen am Baustein ändern vorhandene Stunden nicht.
- Vorhandenes weiterverwenden: "Phase holen" (Paket 26, Teil B), die Plus-Leiste und das Anlegen von Stunden aus Paket 29. Eine neue Sammlung in `UO.SAMMLUNGEN` eintragen, sonst fehlt sie in der Sicherung.
Abnahme:
- Eine neue Stunde aus einem Preset angelegt und gespeichert
- Derselbe Baustein in zwei Stunden, eine Änderung in der einen lässt die andere unberührt
- Alle Tests grün

## Paket 34: Unterrichten ohne Internet

Stand: wartet auf Leonarts Tafeltest, dann kommt es unter "Als Nächstes". Modell Opus 5.6, groß, zwei Sitzungen.

Ziel: Auf dem Windows-Laptop läuft die Lehreransicht, die ViewSonic-Tafel zeigt als erweiterter Bildschirm nur die SuS-Ansicht, ohne Internet und ohne zweites Gerät.
Punkte:
- Zuerst das Ergebnis des Tafeltests von Leonart (`tafeltest/tafeltest.html`, "Zum Ausprobieren", Gruppe "Paket 34"). Zeigt die Tafel trotz "Erweitern" dasselbe wie der Laptop oder ist die Verzögerung zu groß, erst mit Leonart klären, dann bauen.
- `tools/build.mjs` baut aus demselben `src/` zusätzlich eine Datei "Unterricht" für Firefox (Leonarts Browser), Edge und Chrome. Schriften liegen in der Datei, nichts lädt aus dem Internet. Kein eigenes Layout, damit beide Fassungen gleich aussehen.
- Lokaler Speicher anstelle der Datenbank, mit derselben Schnittstelle, die `src/app.html` heute nutzt (Probe in `handoff.md`, Paket 34). Ein Neuladen mitten in der Stunde verliert nichts.
- "Tafel öffnen" macht mit einem Klick das zweite Fenster auf, in Edge und Chrome wenn erlaubt gleich auf der Tafel. In Firefox zieht Leonart es einmal hinüber. Das Tafelfenster bekommt nur Schülerdaten, nicht den ganzen Bestand. Vollbild per Knopf an der Tafel oder F11.
- Im Artifact "Für den Unterricht mitnehmen": eine Datei mit allen Daten, aufbauend auf "Alles sichern", dazu die hochgeladenen Bilder. Vorher prüfen, ob die Seite ihre Bilder unter `/_blob/` selbst auslesen darf.
- Zurückspielen so kurz wie möglich, Leonart findet es sonst nervig (26.12.2026). Vorschlag: am Ende der Stunde "Ergebnis kopieren", im Artifact Strg + V, fertig. Nur Logbuch und Position, mit Vergleich vorher. Ist der Stand im Artifact neuer, fragt es. Mehrere Stunden gehen in einem Rutsch, dazu ein Hinweis, was noch nicht zurück ist. Eine Datei als Ausweg.
- Hauptsächlich zum Unterrichten, dazu kleine Änderungen ad hoc (Leonart, 26.12.2026). Die laufen als "Für heute ändern" über das Logbuch, die Nachbereitung im Artifact übernimmt sie auf Wunsch in den Plan. Größeres Planen ist in der lokalen Datei ausgeblendet. Klären, ob Auftragstexte reichen oder auch Tagesziel, neue Aufträge und Folientexte (Frage unter "Unterricht und Tafel").
- Spontan etwas zeigen: ein Bild per Strg + V oder Datei, ein Video als Datei. Erst nur in der Lehreransicht, mit einem Klick an die Tafel. Einfrieren gibt es schon. Internetvideos zeigt weiter der Browser, ob sie in der lokalen Datei laufen, ist ungeprüft.
- Sitzung 1: lokale Datei, Speicher, Tafelfenster, Einlesen. Sitzung 2: Bilder, Zurückspielen, Hinweis auf einen alten Export.
Abnahme:
- An der echten Tafel per vCast: Laptop zeigt die Lehreransicht, Tafel nur die Folie, eine ganze Stunde lang
- Dasselbe ohne Internet
- Hin und zurück: Haken und Position stehen danach im Artifact, die Planung ist unverändert
- Alle Tests grün, dazu ein neuer Test für die lokale Datei

## Paket 24, Teil 2: Planen und Menü

Stand: gebaut und veröffentlicht, Abnahme durch Leonart offen. Geprüft in Chromium mit echten Daten (Kopie, Englisch s08) bei 1280, 768 und 390 px Breite.

- Menü: Heute, Planen, Unterrichten, Kalender. Unter "Mehr" stehen Prüfung der Daten, Prompts für die Fachprojekte und die Reihen im Überblick. Planen ist die Kartenansicht der Reihen, ein Klick auf eine Karte öffnet die Reihe im Editor (vorher ging es zum Überblick). Alte Adressen (#katalog, #reihen, #editor) gehen weiter.
- Editor, Kopf: "‹ Alle Reihen" zurück zu Planen, der Titel der Reihe als Überschrift, "Reihe wechseln", dazu "Überblick" und "Unterrichten ...".
- Verlauf: Jede Phase ist erst zugeklappt. Im Kopf Nummer, Phasenart, Titel, Sozialform, Zeit von bis, darunter die Aufträge in je einer Zeile und die Folien als Liste. Ein Klick öffnet die Phase, "Alle aufklappen" öffnet alle. Englisch s08 zugeklappt: Verlauf 1.051 px statt 15.022 px aufgeklappt, die ganze Seite 2.174 px. Das Ziel von 2.000 px für die ganze Seite ist knapp verfehlt, weil Kopf der Stunde und die Kästen darunter dazukommen.
- Auftrag in der offenen Phase: nur Text und Erwartung in einer Zeile. Minuten, Sozialform, Ebene, Erwartung ausführlich, Unterpunkte und Kasten unter "Zeit, Sozialform, Unterpunkte, Kasten".
- Plus-Leiste unter dem Verlauf: "+ Phase" mit Einstieg, Erarbeitung, Diskussion (neu), Sicherung, Vertiefung, Transfer, Abschluss oder ohne Art. Die neue Phase ist offen und heißt wie ihre Art, in Englisch auf Englisch.
- In jeder Phase: "+ Aufgabe" und "+ Think-Pair-Share". Think-Pair-Share legt drei Aufträge an (THINK Einzelarbeit, PAIR Partnerarbeit, SHARE Plenum) und stellt die Tafel auf "nacheinander aufdecken". Die eigene Think-Pair-Share-Folie mit Sprachhilfen gibt es weiterhin.
- Hinweise der Prüfung stehen oben an der Stunde, aufklappbar.
- Nicht gebaut aus dem Plan: Vorschau neben der offenen Phase (sie steht weiter rechts), kleine Folienbilder in der zugeklappten Phase (dort stehen die Folien als Text), Folienarten als Kacheln bei "+ Folie". Steht jetzt in Paket 26, Teil B.
- Befund: Beim Tippen in einer Phase hat die Vorschau die Klassen der Phasen neu gesetzt und dabei alle zugeklappten Phasen geöffnet. Behoben, mit Test.

## Paket 24, Teil 1: Tafel und Unterrichten

Stand: gebaut und veröffentlicht, Abnahme durch Leonart offen. Geprüft in Chromium mit echten Daten (Kopie, Englisch s08), 1280 px, Tafel bei 1600 px.

- Deine Entscheidungen vom 18.12.2026: Schritte einer Phase nacheinander aufdecken oder alle zeigen und den aktuellen hervorheben, beides wählbar. Phase ohne Folie: die letzte Folie bleibt stehen, dazu jederzeit Startfolie oder Tafel dunkel. Zu einer anderen Folie springen, auch aus früheren Stunden und anderen Reihen.
- Editor, in jeder Phase oben: Haken "Folie an der Tafel" (aus: die Phase hat keine Folie, vorhandene Folien bleiben gespeichert) und "Aufträge an der Tafel": alle auf einmal, nacheinander aufdecken, alle zeigen und aktuellen hervorheben. Gilt für die Aufgabenfolie und die Think-Pair-Share-Folie.
- Editor, an jeder Folie: "Ausblenden" und "Einblenden". Eine ausgeblendete Folie bleibt gespeichert und klappt zusammen.
- Unterrichten: eine Leiste mit den Phasen, unter der Folie ein großer Knopf "Weiter", der sagt, was als Nächstes kommt (Schritt, Folie oder Phase). Pfeiltasten und Fernbedienung gehen denselben Weg. Beim Aufdecken zusätzlich "Alles aufdecken". Die Folien der Phase stehen als kleine Knöpfe darunter, Schritte als Zahlen.
- Unterrichten, Tafel: "Startfolie zeigen", "Tafel dunkel", "Wo sind wir?" und "Andere Folie zeigen ..." (Reihe und Stunde wählen, Folien als kleine Bilder, antippen). Zweiter Klick auf Startfolie oder Dunkel geht zurück zur Phase.
- Befund nebenbei: In s08, Phase 1, ragt der Hilfe-Kasten zu Aufgabe 2 unten in die Fußzeile, wenn beide Kästen zu sehen sind. Das war vorher schon so und gehört zum Folienmaster (Paket 18a).

## Paket 14, Teil 1: Think-Pair-Share, Zeit und Sozialform je Auftrag

Stand: gebaut und veröffentlicht, Abnahme durch Leonart offen.

- Deine Entscheidungen vom 18.12.2026: keine Minuten auf der Folie für die Schüler, Minuten nur als Timer. s08 in der echten Datenbank nicht umbauen, nur die Funktion. Lizenz beim Material als freies Textfeld (kommt mit dem Rest von Paket 14).
- Think-Pair-Share: im Editor "Neue Folie", Art "Think-Pair-Share". Vorgabe Think (Einzelarbeit), Pair (Partnerarbeit: auf Top 2 oder 3 einigen, begründen, Kompromiss), Share (Plenum). Name, Auftrag, Sozialform und Minuten je Schritt, bis zu vier Schritte, Sprachhilfen eine Zeile je Wendung. Leerer Name oder Auftrag zeigt die Vorgabe. Die Summe der Minuten wird mit der Phase verglichen.
- Auftrag: neben "Ebene" jetzt "Minuten" und "Sozialform" ("wie Phase" ist die Vorgabe). Unter den Aufträgen steht die Summe, mit Warnung, wenn sie die Phase übersteigt.
- Tafel: je Auftrag und je Schritt nur die Sozialform mit Symbol. Die Minuten der Phase stehen auch nicht mehr oben neben der Sozialform. Das gilt für alle Stunden.
- Lehreransicht: Minuten und Sozialform je Auftrag unter dem Text. Im Timer-Block zusätzlich Knöpfe je Schritt ("Think · 3 min") und je Auftrag mit Zeit ("Task 1 · 4 min").
- Phasenkarten im Stundendialog zeigen Sozialform und Minuten je Auftrag, wenn gesetzt.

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

Reihenfolge von oben nach unten. Paket 27 ist seit dem 20.12.2026 gebaut, die Pakete 28 bis 31 seit dem 22.12.2026. Reihenfolge nach der Durchsicht vom 22.12.2026: 16, dann 14 (Rest), 32, 33 und 23. Die Abnahme 11 kann jederzeit dazwischen. 14 (Rest) wartet auf die Materialfrage unter "Zuerst". Neu am 19.12.2026: Paket 26 fasst alles zusammen, was ohne fachlichen Input geht, und läuft neben 11 in eigenen Sitzungen. Darin aufgegangen sind 17, 8 und 24 (Rest), dazu Teile von 9, 19 und 20. 19 heißt seit dem 18.12.2026 Presets und steht vor der 1.0, 25 ist neu und wartet bis nach der 1.0. Zusammengelegt am 18.12.2026: 18 in 18a und 18b geteilt, 22 in 20 aufgegangen, 11 ist jetzt die Abnahme mit der Liste "Zum Ausprobieren", 23 ist neu (Vorschlag).

| Nr | Titel | Inhalt | Modell | Phase | Umfang |
| --- | --- | --- | --- | --- | --- |
| 14 (Rest) | Material strukturiert | Material mit Titel, Bild, Lizenz (freies Textfeld) und Dateiname statt nur Freitext. Entscheidung offen: Felder direkt an der Phase oder eigene Materialsammlung je Fach, alte Textzeilen bleiben gültig. Beispiel Englisch s08, Phase p7. Abnahme: alte Stunden zeigen dasselbe wie vorher. | Opus 5.5 | vor der 1.0 | klein |
| 11 | Abnahme am echten Gerät | Erst die Gruppen "Paket 28" und "Paket 27" unter "Zum Ausprobieren", am Tafel-Laptop zwei Fenster, Vollbild im claude.ai-Rahmen, Touch, Fernbedienung und Verzögerung, was dort nicht geht mit Gerät und Browser in `handoff.md`. Du gehst die Liste "Zum Ausprobieren" in der echten App durch, am Schreibtisch und am Tafel-Laptop (zwei Fenster, Touch, Vollbild, Verzögerung). Die Sitzung sammelt deine Rückmeldungen, repariert Kleines sofort und macht aus Größerem Pakete. Vorschlag: vor Paket 18a, damit der Folienmaster nicht auf ungeprüften Folien aufsetzt. | Sonnet 5.5 | vor der 1.0 | klein |
| 26 | Hintergrundpaket: Technik ohne fachlichen Input | Leonart, 19.12.2026: alles, was ohne seinen fachlichen Input gebaut werden kann, in einem Paket. Läuft neben der Abnahme (11) in eigenen Sitzungen, je Teil eine Sitzung, nie zwei Teile gleichzeitig (alle ändern src/app.html). Startsatz mit "Abweichend vom Plan: Paket 26, Teil A." usw. Teil A (gebaut am 19.12.2026), Prüfung beim Speichern (früher Paket 17): die App warnt im Editor und in der Prüfansicht bei Phasenminuten außerhalb der 5er-Schritte, Summe der Phasen ungleich Stundenminuten, doppelten Phasen- und Auftrags-IDs (auch über Varianten und Archiv) und mehrzeiligem Erwartungshorizont in Englisch. Nur Warnungen, kein Sperren, bis Leonart die Frage dazu beantwortet. "Lehrerfelder auf Englisch" bleibt weg, weil die App die Sprache nur raten kann. Abnahme: Englisch s07 und s08 ohne falsche Warnung, alte Stunden unverändert. Teil B (gebaut am 19.12.2026), Planen (früher 24 Rest): "+ Folie" mit den Folienarten als Kacheln, kleine Folienbilder in der zugeklappten Phase, ein Schalter für die Vorschau neben der offenen Phase oder rechts (Standard bleibt rechts), dazu "Phase holen" aus einer anderen Stunde des Fachs als Kopie. Abnahme: s08 zugeklappt nicht höher als jetzt (Seite 2.174 px bei 1280 px), eine Phase aus s07 in s08 geholt und gespeichert. Teil C (gebaut am 19.12.2026), Advance Organizer bearbeiten (früher Paket 8): Stationen, Leitfrage, Ziele und Kompetenzen im Editor, Stationen den Unterthemen zuordnen, aktuelle Station auf der Folie hervorheben und Station für Station einblenden. Abnahme: der Organizer von "Individual and Society" im Editor geändert und an der Tafel. Teil D, Varianten vergleichen (Teil von Paket 20): zwei Fassungen einer Phase nebeneinander mit Kurznotiz, warum gewechselt wurde, und eine angezeigte Positionsnummer der Phase unabhängig von der ID (s08 steht in der Reihenfolge p1, p6, p7, p2, p3, p5). Abnahme: s08, p1 v3 neben v4. Teil E, Werkzeuge im Unterricht (Teil von Paket 9): Zufallsgruppen aus einer Anzahl (ohne Namen der Schüler) und Timer-Werkzeuge an der Tafel. Abnahme: 15 Schüler in Paare und Dreiergruppen, es geht immer auf. Was jeder Teil baut, kommt unter "Zum Ausprobieren". | Sonnet 5.5 (Teil B und C: Opus 5.5) | vor der 1.0 (Teil D und E vorgezogen) | groß, fünf Sitzungen |
| 19 | Presets: fertige Stundenverläufe und Bausteine (unter "Als Nächstes") | Leonart, 18.12.2026: vorgefertigte Stundenverläufe als Leitfaden zum Auswählen, dann die Stunde danach planen. Dazu wiederkehrende Abläufe einmal definieren und in jede Stunde einfügen (Think-Pair-Share, Sprachhilfe-Tabelle, Exit Ticket 3-2-1, Merkkasten). Ganze Phasen aus anderen Stunden holen baut Paket 26, Teil B. Einfügen kopiert in die Stunde, spätere Änderungen am Preset ändern vorhandene Stunden nicht. Setzt auf dem Baukasten aus Paket 24, Teil 2 auf. Die Bibliothek gilt für beide Fächer gemeinsam (Leonart, 26.12.2026). Vorhandenes weiterverwenden: "Phase holen" (Paket 26, Teil B), die Plus-Leiste und das Anlegen von Stunden aus Paket 29. Eine neue Sammlung in `UO.SAMMLUNGEN` eintragen, sonst fehlt sie in der Sicherung. Abnahme: eine neue Stunde aus einem Preset angelegt und gespeichert, derselbe Baustein in zwei Stunden, eine Änderung in der einen lässt die andere unberührt, alle Tests grün. | Opus 5.6 | vor der 1.0 | mittel |
| 34 | Unterrichten ohne Internet: lokale Datei mit Tafelfenster (wartet auf den Tafeltest) | Leonart, 26.12.2026: ein Windows-Laptop, die ViewSonic-Tafel kabellos per vCast, kein zweites Gerät, kein Internet nötig. Geplant wird im Artifact, unterrichtet in einer lokalen Datei aus demselben Code, das Logbuch kommt danach zurück. Kernfunktion. | Opus 5.6 | vor der 1.0 | groß |
| 18a | Folienmaster: Feinschliff | Bestätigte Formatierung der Mittwochsfolien (15.12.2026) als feste Werte der App. Quelle: claude/organizer-folienmaster.md (Punkte 32 bis 37) und Lücken 25, 27 bis 31 in claude/organizer-luecken.md, beide im Claude-Projekt Leistungskurs Englisch, noch nicht im Repo. Inhalt: kurzer Abstand zwischen Aufzählungspunkt und Text sowie zwischen Symbol, Nummer und Text der Aufgabe (gebaut in Paket 28, mit den Punkten 32 bis 37 abgleichen); Merkkasten mit zentriertem Titel und Satz, Punkte linksbündig; ein Symbol je Aufgabe (Think Glühbirne, Pair Sprechblasen, Share Gruppe, psychology nicht mehr für Nachdenken); keine Zeile mit Sozialform und Minuten auf Folien, auch im Export (Minuten sind seit Paket 14 weg); Schalter Aufgabenfolie nicht zeigen; Exit Ticket 3-2-1 mit Flugzeug als Asset und drei Farben; gut lesbare Textfolie; Schullogo ESZ-Logo.png. Dazu die offenen Gestaltungsfragen (Startfolie, Fußzeile, Stufennamen, Boxen, Unterpunkte). Abnahme: s07 mit den Mittwochsfolien sieht in der App aus wie die bestätigte PowerPoint. | Opus 5.5 | vor der 1.0 | mittel |
| 18b | Folienmaster: neue Folientypen | Sitzordnung (ein Tisch, 15 Plätze, aufbauend auf der Aufbau-Skizze aus Paket 15), Text mit Aufgaben nebeneinander, Sprachhilfe als Tabelle (dieselben Wendungen wie die Sprachhilfen der Think-Pair-Share-Folie). Von 18a getrennt, damit jedes Paket in eine Sitzung passt. Abnahme: die drei Folien mit Daten aus s07 oder s08. | Opus 5.5 | vor der 1.0 | mittel |
| 12 | Fachprojekte auf die Struktur umstellen | Erst am Ende, wenn die Struktur in der App klar ist (Entscheidung Leonart, 12.12.2026). Projektanweisung `prompts/00` endgültig fassen, beide Projekte neu einrichten (Prompt-Seite, "Projekt einrichten") und anweisen, die Struktur zu übernehmen und weiterzugeben. Dabei nachziehen: Regel 2 und Abschnitt BAUKASTEN (Varianten statt Überschreiben, Paket 4b); Englisch "Individual and Society" Leitfragen; Religion "Wirklichkeit und Wahrheit" Leitfragen aus dem Entwurf prüfen und Kurznamen anpassen (zum Beispiel "Wirklichkeit" unter "Wie nehmen wir wahr?"); Reli schreibt in `unsicher[]` `feld` statt `text`; Reli s01 bis s03 Auftrags-IDs nur je Phase eindeutig; `phasentyp` in allen Stunden. Dazu die Fragen der Gruppe "Fachprojekte und Daten". Abnahme: Prüfansicht zeigt für beide Fächer keine Fehler. | Sonnet 5.5 | vor der 1.0 | mittel |
| 20 | Varianten freigeben | Rest nach Paket 26 (Teil D baut den Vergleich zweier Fassungen und die Positionsnummer): Entwurfsstatus aus dem früheren Paket 22. Das Fachprojekt schreibt neue Fassungen als Entwurf, du siehst sie im Vergleich und gibst frei oder verwirfst. Ergänzt die Regel, dass Schülertexte zuerst im Chat gezeigt werden. Offen: Verhältnis zu Regel 8 (Zurücklesen und Version melden). | Sonnet 5.5 | nach der 1.0 | klein |
| 21 | PPTX-Export der Folien | Folien einer Stunde als PowerPoint aus denselben Angaben wie die Tafel, mit dem Master aus Paket 18a, damit beide nicht auseinanderlaufen. Unsicher: ob die App eine Datei selbst in den Ordner auf Leonarts Rechner legen kann oder nur einen Download anbietet, vorher prüfen. Hängt an der Frage, ob ein PPTX-Export überhaupt gewünscht ist. Abnahme: PPTX von s07 gleicht der Tafel. | Opus 5.5 | nach der 1.0 | mittel |
| 10 | Stoffverteilungsplan als PDF | Wochenzeilen berechnen, Export im Layout der Schulvorlage. | Opus 5.5 | nach der 1.0 | mittel |
| 9 | Stundenfüller: Wortspiele | Rest nach Paket 26 (Teil E baut Zufallsgruppen und Timer): Hangman, Wordle und Gruppenpuzzle. Braucht Wortlisten und Inhalte aus dem Unterricht, offen woher. | Sonnet 5.5 | nach der 1.0 | klein |
| 25 | Paar-Challenge beim Pair | Idee von Leonart, 18.12.2026: In einer Think-Pair-Share-Phase beim Schritt Pair eine Zuordnungsaufgabe wählen ("Pair with someone who ..."), damit das Finden der Partner interessanter wird. Es muss immer für alle aufgehen. Leonart, 19.12.2026: im Hinterkopf behalten, nicht vor der 1.0. Offen, welche Art: Merkmale, die jeder hat und die sich ordnen lassen (Geburtsmonat, dann Nachbarn zusammen), oder Paarkarten aus dem Inhalt (Wort und Definition). Abnahme: s08, Phase 1, mit Challenge an der Tafel. | Sonnet 5.5 | nach der 1.0 | klein |

## Offene Fragen an Leonart

### Zuerst (hält ein Paket auf)
- [ ] Dein Stundenplan als Bild: Schick ihn, wenn es passt. Offen ist daran auch, ob Religion Klasse 7 eine oder mehrere Klassen sind.
- [ ] Material (Paket 14, Rest): Variante 1, Felder Titel, Lizenz, Datei, Bild direkt an der Phase (Kopie je Stunde). Variante 2, eine Materialsammlung je Fach, die Phase verweist darauf (Lizenz einmal ändern gilt überall, deutlich mehr Bau). Oder alles bleibt Text. Alte Textzeilen bleiben in beiden Varianten gültig.
- [ ] Folien ohne Zeitangabe: Die Minuten sind weg, auch oben auf der Aufgabenfolie ("Pair work" statt "Pair work · 15 min"). Der Folienmaster (Paket 18a) sagt außerdem "keine Zeile mit Sozialform". Soll die Sozialform auch weg, oben, an den Aufträgen und an den Think-Pair-Share-Schritten?
- [ ] Folienmaster und Lückenliste: Paket 18a, 18b und 21 brauchen claude/organizer-folienmaster.md und claude/organizer-luecken.md aus dem Projekt Leistungskurs Englisch. Bitte ins Repo legen oder in den Chat kopieren. Die ältere Planung dazu steht als claude/organizer-arbeitspaket-bausteine-folien.md im Projekt.

### Noten und Fristen
- [ ] Überfällig stehen: "Noten eintragen" für das Utopia Project und für Exam 1. Wenn das erledigt ist, bitte in der App auf "Erledigt" klicken. Die Rückgabe des Utopia Project (08.10.) steht seit dem 18.12. abends in der Datenbank.
- [ ] Religion GK 11: Die Klausur vom 04.12. steht nicht als Termin in der Datenbank, deshalb zeigt die Karte "0 von 1" große Noten. Bitte als Termin anlegen (in der App oder über das Religion-Projekt).
- [ ] Exam 2: Die Frist "Noten eintragen" fällt nach dem Notenschluss (22.01.2027). Termin vorziehen oder "Rückgabe bis" früher setzen?
- [ ] Halbjahr: Grenze ist der Notenschluss des Jahrgangs (Klasse 11: 22.01.2027). Leistungen zwischen Notenschluss und Halbjahresende zählen fürs 2. Halbjahr. Passt das?
- [ ] Englisch Klasse 5 bis 10: Du schriebst "ich glaube" 3 Klassenarbeiten im Schuljahr und 3 kleine Noten je Halbjahr. Stimmt das? Dann trage ich es ein, sobald es eine solche Lerngruppe in der App gibt.

### Unterricht und Tafel
- [ ] Abschluss: Unmarkierte Aufträge erreichter Phasen werden "offen". Phasen, die du gar nicht erreicht hast, halten die Stunde (nächstes Mal geht es dort weiter). Passt diese Regel?
- [ ] "Stunde schließen" im Hinweis: Reicht das Beenden an der Tafel, oder soll der Knopf die Stunde richtig abschließen (offene Aufträge, Position für nächstes Mal)?
- [ ] Abweichungen gibt es bisher nur für Auftragstexte. Brauchst du auch Tagesziel, neue Aufträge oder Folientexte für heute? Die Nachbereitung übernimmt Tagesziele schon, eingeben kann man sie beim Unterrichten noch nicht.
- [ ] Exit Ticket: Reicht der Hinweis im Editor als Erinnerung, oder soll auch die Lehreransicht erinnern, wenn die Stunde ohne Exit Ticket endet?
- [ ] Phasenwechsel von der Tafel aus per Touch fehlt noch (nur Timer und Menü). Brauchst du ihn?
- [ ] Sprache: Englisch sind jetzt Unterrichtsansicht, Stundendialog und Tafel. Sollen auch Editor und Reihenansicht im Fach Englisch englisch sein? Navigation, Dashboard und Kalender zeigen beide Fächer und bleiben deutsch.

### Folien gestalten (klärt sich zum Teil mit Paket 18a)
- [ ] Startfolie: ohne Fußzeile gebaut, weil sie dasselbe schon groß zeigt. Passt das? Und soll man sie für einzelne Stunden ausschalten können?
- [ ] Fußzeile: Reicht links Einheit und Unterthema plus Ring, oder willst du zusätzlich "Lesson 6 of 7" unten sehen? Gebaut ist es nur auf der Startfolie.
- [ ] Fußzeile rechts: Standard ist die Frage der Stunde, wenn es eine gibt, sonst das Thema. Andersherum lieber?
- [ ] Drei Stufen: Passen die Namen Basis, Standard, Experte auf Deutsch?
- [ ] Boxen: Reichen die Ränder als Unterscheidung, oder brauchst du zusätzlich Symbole je Art?
- [ ] Unterpunkte: Alle drei Stile sind je Auftrag wählbar, ohne Wahl gilt a) b) c). Passt das, oder soll ein anderer Stil der Standard sein?
- [ ] Symbol der Sozialform neben dem Folientitel: Plenum = Austausch, Einzelarbeit = Schreiben, Partner- und Gruppenarbeit = Gruppe. Von mir gewählt. Der Folienmaster will ein Symbol je Aufgabe. Passt das zusammen?

### Bedienung (Paket 28)
- [ ] Unterrichten startet am Unterrichtstag sofort und schreibt den Logbucheintrag. Vorschlag: erst beim ersten "Weiter" eintragen, damit ein kurzer Blick in die Ansicht nichts hinterlässt. Einverstanden?
- [ ] Englisch, Logbuch: Für "Socratic Seminar: preparation" stehen drei Einträge, am 13.12. (Sonntag), 14.12. und 18.12. (Freitag). Am Sonntag und Freitag hat der LK laut Stundenplan keinen Unterricht. Waren das Tests und sollen sie weg?

### Stunden anlegen (Paket 29)
- [ ] Neue Reihe starten, während in der Gruppe noch eine andere läuft: Der Haken "Bisherige Reihe dieser Gruppe als abgeschlossen markieren" ist schon gesetzt. Passt das, oder laufen bei dir auch zwei Reihen nebeneinander? Heute zeigt dann bisher nur eine davon.

### Editor und Baukasten
- [ ] Prüfung der Daten (unter "Mehr"): Sie zeigt jetzt erst nur Probleme, Fehler zuerst. Reicht das als Werkzeug für die Code-Sitzungen, oder soll sie für dich lesbar werden (Sätze statt Datenbankpfade)?
- [ ] Advance Organizer: Stationen hängen an Unterthemen. In Religion "Wirklichkeit und Wahrheit" gibt es 7 Stationen, aber nur 4 Unterthemen; Konstruktivismus, Mythos/Logos und Kreationismus haben kein eigenes Unterthema. Die Stunde zu Konstruktivismus markiert deshalb "Wirklichkeit". Reicht das, oder sollen Stationen auch einzelnen Stunden zugeordnet werden können?
- [ ] Advance Organizer: Ich habe Kompetenzen neben den Zielen auf die Folie gesetzt (Englisch "Skills"). Passt das Wort, und sollen sie immer mit auf die Folie?
- [ ] Phase holen: Die Kopie bekommt keinen Hinweis, woher sie stammt. Willst du an der Phase sehen, aus welcher Stunde sie kam?
- [ ] Paket 26, Teil A: Die Regel "mehrzeiliger Erwartungshorizont in Englisch" steht ohne Begründung im Plan. Gebaut ist: Warnung, wenn ein Erwartungshorizont im Fach mit Sprache en eine Zeilenschaltung enthält. Ist das gemeint, oder sollte die Regel etwas anderes prüfen?
- [ ] Auftragsebene (`ebene` 1 Pflicht, 2 Vertiefung laut Projektanweisung): behalten oder streichen?
- [ ] Baukasten: Varianten wählt man bisher nur im Editor. Soll das auch im Stundendialog gehen, kurz vor der Stunde?
- [ ] Think-Pair-Share gibt es jetzt zweimal: als drei Aufträge ("+ Think-Pair-Share" in der Phase, an der Tafel nacheinander aufgedeckt) und als eigene Folie mit Sprachhilfen. Soll die eigene Folie bleiben, oder reichen die drei Aufträge?
- [ ] Paket 26, Teil A (früher 17): Die Prüfung warnt zunächst nur. Soll sie das Speichern bei Fehlern später auch sperren?
- [ ] Katalog: Reicht "ausgearbeitet" als "Stunde hat mindestens eine Phase", oder soll es strenger sein (zum Beispiel Erwartungshorizont je Auftrag)?

### Oberfläche (Paket 27)
- [ ] Wörter (Befund F6), bitte je Zeile eine Wahl oder ein eigenes Wort. "Läufe:" in "Reihen im Überblick" (zum Beispiel "Läufe: Leistungskurs Englisch 11 2026-27 (abgeschlossen)"): a) "Unterrichtet mit:", b) "Gruppen mit dieser Reihe:", c) bleibt.
- [ ] Wörter (F6): Die Marken auf den Karten in Planen, "Skizze" (noch keine Unterthemen), "Rahmen" (Unterthemen stehen) und "Ausgearbeitet": a) "Idee", "Gegliedert", "Ausgearbeitet", b) "Nur Titel", "Unterthemen stehen", "Stunden fertig", c) bleibt.
- [ ] Wörter (F6): "Verbunden" oben rechts (die App ist mit der Datenbank verbunden, danach steht dort die letzte Meldung wie "Logbuch gespeichert"): a) "Datenbank verbunden", b) "Bereit", c) bleibt.
- [ ] Lehreransicht: Die Vorschau der nächsten Folie ("Danach", auf Englisch "Coming up") liegt jetzt auch eingeklappt unter der Folie, weil der Weiter-Knopf schon sagt, was kommt. Willst du sie lieber immer offen sehen?

### Kalender
- [ ] An deinen Unterrichtstagen liegen im Schulkalender noch Termine ohne klare Folge (Kalender, unten bei der Klasse, "Schultermine an deinen Unterrichtstagen"). Bis du dort "Ausfall" oder "Verkürzt" wählst, zählen sie als normaler Unterricht. Reicht das, oder willst du eine Regel (zum Beispiel "Wandertag immer Ausfall")?
- [ ] Kann die App den Schulkalender selbst abrufen, oder schreibt immer ein Claude-Chat den Stand in die Datenbank?
- [ ] Gesetzliche Feiertage Sachsen 2026/27 gegen eine offizielle Quelle prüfen (berechnet, ungeprüft)

### Fachprojekte und Daten (für Paket 12)
- [ ] Verlauf abgleichen: Englisch LK, eine Einheit als erster Versuch (Prompt "Verlauf abgleichen" und "Phasen ergänzen" in der Prompt-Seite)
- [ ] "Individual and Society": 6 oder 14 Unterthemen als Lernweg? Aktuell 4 aus den Chats
- [ ] Religion 7: Gibt es mehrere 7. Klassen (7a, 7b)? Und wann kommt die Reihe Islam aus dem Projekt?
- [ ] Religion: Ergebnis der Tests zurückmelden
- [ ] Klausurformat und Dauer K2 bis K4 in Englisch
- [ ] Ist die Sommernachtstraum-Aufführung (20./25.03.2027) Teil deines LK?
- [ ] Syllabus, Verlaufstabelle und Folien ins Englisch-Projekt hochladen
- [ ] Wie sehen die bestehenden Pläne in den Fachprojekten aus (Tabellen, Word, Markdown), und wie viele sind es?
- [ ] Dürfen Texte aus Lehrwerken als Kopien hochgeladen werden?
- [ ] Jahresplan: Gilt die Schulvorlage, dein eigener Plan, oder sollen beide erzeugt werden?
- [ ] PPTX-Export (Paket 21): Aus deinem Wunsch, Dateien in den Ordner zu legen, lese ich, dass er gewünscht ist. Sicher bin ich nicht. Willst du ihn, oder zeigst du nur im Artifact?
- [ ] Soll die alte Prüfansicht als internes Werkzeug in der App bleiben?

## Kommentare aus den Artifacts

Kommentare von Leonart in der App und den anderen Artifacts. Regel in CLAUDE.md (Start, Schritt 5, und Ende, Schritt 3). Eine Zeile bleibt, bis die Änderung auf main liegt und Leonart sie bestätigt hat.

- [ ] 26.12.2026 · App, Editor, Reihe ohne Stunden, Feld "Titel der Stunde" (`#ed-neu-text`) · "Tastaturfeld springt auf dem iPad also ist über den Text. Ich seh nicht was ich schreibe." · Stand: Laut Antwort einer anderen Sitzung im Kommentar (26.12., 23:43 UTC) ist ein Fix in der App eingebaut (Textfelder rücken beim Antippen nach oben), die App-Version ist seitdem neu. Auf main lag der Fix um 23:50 UTC noch nicht. Seit 27.12. liegt auf main ein eigener Fix aus Sitzung session_01Si3PjesumHxVySvUPcbCuR (`tastaturHilfe` in `src/app.html`, Test in `test/ui.mjs`, Bericht in `handoff.md`). Die App-Version mit dem anderen Fix ist nicht aus main gebaut: Wer als Nächstes veröffentlicht, nimmt nur einen der beiden Fixe. Am iPad nicht geprüft.

## Zum Ausprobieren

In der echten App, nicht in einer Vorschau. Abhaken, was passt, und zu allem anderen eine kurze Notiz. Daraus wird Paket 11.

### Kommentare aus den Artifacts
- [ ] iPad, Editor einer Reihe ohne Stunden: Siehst du beim Tippen in "Titel der Stunde" das Feld über der Tastatur? Gilt das auch für andere Felder?

### Lehreransicht: Uhrzeit und Einfrieren
- [ ] Unterricht, oben: Ist die Uhrzeit groß genug und an der richtigen Stelle?
- [ ] "Tafel einfrieren", weiterklicken, dann "Das hier an der Tafel zeigen": Bleibt das Tafelbild so lange stehen? Der Timer läuft an der Tafel weiter, passt das?
### Paket 34: Tafeltest
- [ ] `tafeltest.html` auf dem Laptop speichern, in Firefox öffnen, Tafel per vCast als erweiterten Bildschirm verbinden, die fünf Schritte durchgehen und das Ergebnis in den Chat kopieren. Bleibt die Lehreransicht nur auf dem Laptop?
- [ ] Dasselbe noch einmal ohne Internet: Hält vCast die Verbindung?
### Paket 16: Kalender
- [ ] Kalender, "Einheiten im Schuljahr": Siehst du auf einen Blick, wann welche Einheit läuft und wo Ferien dazwischenliegen?
- [ ] Kalender, "Noch ohne Zeitraum": Gib The Kite Runner, Gott und Jesus einen Beginn und ein Ende. Danach stehen sie auf der Zeitleiste.
- [ ] Kalender, Verlauf einer Klasse, einen Tag antippen, "Fällt aus": Stimmt die Vorschau, welche Stunden rücken? Löschen kannst du den Termin am selben Tag wieder.
- [ ] Kalender, 2027/28 wählen, "Ferien eintragen": Die Daten trägst du selbst ein, die App rät keine.

### Paket 32: PDF und Sicherung
- [ ] Planen, eine Stunde, "PDF": Reicht der Ausdruck für die Tasche und für eine Vertretung, oder fehlt etwas?
- [ ] Mehr, "Sichern und einlesen", "Sicherung zusammenstellen", "Datei speichern": Kommt die Datei auf deinem Rechner an?

### Paket 33: Suche
- [ ] Oben "Suchen" oder Strg+K: Findest du damit, was du suchst, und führt der Klick an die richtige Stelle?

### Paket 23: Nachbereitung
- [ ] Nach "Stunde abschließen" fragt die App kurz nach. Hilft das nach einer Stunde, oder ist es ein Fenster zu viel?

### Paket 31: Hausaufgaben und Merkzettel
- [ ] Unterrichten, rechts unten "Für das nächste Mal": Reicht der Platz dort, oder trägst du beides lieber nur beim Abschließen ein?
- [ ] Dort "Auf die Tafel": Ist die Hausaufgabe hinten im Raum gut lesbar?
- [ ] In der Stunde darauf, oben rechts und auf der Karte in Heute: Siehst du Hausaufgabe und Merkzettel rechtzeitig? Beides bleibt stehen, bis du es abhakst.
- [ ] Planen, eine Stunde, "Mehr zur Stunde", "Planung": Hausaufgabe eintragen. Beim Unterrichten steht sie als Vorschlag da, mit "Übernehmen".

### Paket 30: Klassen und Stundenplan
- [ ] Mehr, "Klassen und Stundenplan": Stimmt die Wochenübersicht mit deinem echten Stundenplan überein?
- [ ] Dort eine Klasse, "Neuer Stundenplan ab ...": Ist das Antippen (jede Woche, A, B, frei) ohne Erklärung klar? Mit "Abbrechen" ändert sich nichts.
- [ ] Dort am Handy: Triffst du die Felder im Stundenplan gut?
- [ ] Der Eintrag liegt unter "Mehr", weil das Menü oben bleiben sollte. Findest du ihn dort?

### Paket 29: Stunden in der App anlegen
- [ ] Planen, "The Kite Runner": Leg die erste Stunde an. Passen Einstieg, Erarbeitung und Abschluss mit den vorgeschlagenen Minuten als Anfang?
- [ ] Planen, Stundenliste, "Mehrere auf einmal": Tipp eine Zeile je Stunde. Reicht dir das für die Grobplanung?
- [ ] Planen, eine Stunde öffnen, "Mehr zur Stunde": Stunde in eine andere Reihe kopieren. Findest du die Kopie dort, wo du sie erwartest?
- [ ] Planen, "Mehr zur Stunde": Stunde aus der Reihe nehmen und unter "Nicht in der Reihe" zurückholen. Ist klar, dass nichts gelöscht wird?
- [ ] Planen, "Individual and Society", "Nicht in der Reihe": Dort steht "Cheever: The Fourth Alarm", die du am 13.12. gestrichen hast. Ist sie dort richtig aufgehoben, oder stört sie?

### Paket 28: App einfacher bedienen
- [ ] Planen, eine Reihe antippen: Bist du sofort in der richtigen Stunde?
- [ ] Planen, in die Folie tippen und schreiben: Steht der Text da, wo du ihn erwartest, und fühlt sich Enter für den nächsten Auftrag richtig an?
- [ ] Planen, etwas ändern und Rückgängig drücken: Verstehst du, was gespeichert ist?
- [ ] Planen, eine schon unterrichtete Phase ändern: Ist die Frage nach der alten Fassung verständlich?
- [ ] Unterrichten am Unterrichtstag: Passt es, dass die Stunde ohne Zwischenseite losgeht?
- [ ] Handy, Planen: Ist das Schreibfeld unter der Folie groß genug, wenn die Tastatur offen ist?

### Paket 27: Oberfläche überarbeitet
- [ ] Unterrichten, Englisch s08 starten: Unter der Folie stehen nur Zurück, Weiter und die Folienknöpfe. Findest du Startfolie, Tafel dunkel, Wo sind wir und Timer schnell genug im Fach "Tafel-Werkzeuge"? Das Fach bleibt offen, bis du es schließt oder die Seite neu lädst.
- [ ] Unterrichten, Auswahl der Lerngruppe: Die Karten haben jetzt einen Kopf in Fachfarbe wie auf Heute. Passt das?
- [ ] Editor: Oben links Titel, "Reihe wechseln", Überblick, Unterrichten, rechts Status und Rückgängig, Verwerfen, Speichern. Findest du Speichern sofort?
- [ ] Kalender am Handy: Die Tabellen sind jetzt Listen mit Beschriftung je Zeile. Lesbar?
- [ ] Mehr, Prüfung der Daten: erst "Nur Probleme", Fehler oben. Mit "Alle" kommt der Rest.
- [ ] Planen: Die Karten sind so hoch wie ihr Inhalt. Wirkt das Raster unruhig?
- [ ] Heute, eine Stunde öffnen: Das Kreuz zum Schließen sitzt oben rechts in normaler Größe.

### Paket 26, Teil B und C: Planen und Advance Organizer
- [ ] Editor, Englisch s08 zugeklappt: Helfen die kleinen Folienbilder rechts neben den Aufträgen, oder sind sie zu klein, um etwas zu erkennen?
- [ ] Editor, eine Phase öffnen, "+ Folie": Findest du die Folienart in den Kacheln schneller als vorher in der Liste?
- [ ] Editor, Vorschau oben auf "An der Phase": Ist die Folie neben der offenen Phase besser als rechts? Die Wahl merkt sich der Browser.
- [ ] Editor, unten "+ Phase", "aus anderer Stunde ...": Eine Phase aus s07 in s08 holen und speichern. Ist die Liste übersichtlich genug?
- [ ] Editor, links "Advance Organizer bearbeiten": Leitfrage, Stationen, Unterthema je Station, Ziele, Kompetenzen. Stimmt die Vorschau für verschiedene Stunden (Auswahl oben rechts)?
- [ ] Unterricht, eine Phase mit der Folie Advance Organizer und "nacheinander aufdecken": Kommt an der Tafel Station für Station, und ist "We are here" gut zu sehen?
### Paket 26, Teil A: Prüfung
- [ ] Editor, eine Phase auf 12 Minuten setzen: Erscheint oben an der Stunde der Hinweis zu den 5er-Schritten? Ist er hilfreich oder nervt er?
- [ ] Editor, Englisch: In einem Erwartungshorizont eine Zeilenschaltung einfügen. Kommt die Warnung, und ist die Regel so gemeint (siehe Frage unter "Editor und Baukasten")?
- [ ] Mehr, Prüfung der Daten: Stehen dort neue Warnungen zu echten Stunden, und sind sie berechtigt?
### Paket 24, Teil 2: Planen und Menü
- [ ] Menü oben: Findest du alles mit Heute, Planen, Unterrichten, Kalender und "Mehr"? Fehlt dir etwas in der Leiste?
- [ ] Planen, Karte "Individual and Society": Der Klick öffnet direkt den Editor. Brauchst du den Überblick der Reihe noch oft genug für einen eigenen Knopf?
- [ ] Editor, Englisch s08: Reichen dir die zugeklappten Phasen (Art, Titel, Aufträge, Folien), um die Stunde zu überblicken? Stört, dass lange Aufträge abgeschnitten sind?
- [ ] Editor, eine Phase öffnen: Sind Text und Erwartung genug, und findest du Minuten, Sozialform und Kasten unter "Zeit, Sozialform, Unterpunkte, Kasten"?
- [ ] Editor, unten "+ Phase": eine neue Stunde mit Einstieg, Erarbeitung mit "+ Think-Pair-Share" und Abschluss bauen. Wie lange hat es gedauert, und was hat gefehlt?
### Paket 24, Teil 1: Tafel und Unterrichten
- [ ] Editor, Englisch s08, Phase 1: "Aufträge an der Tafel" auf "nacheinander aufdecken", zwei der drei Bilder ausblenden, speichern. Dann Unterricht: Weiter deckt THINK, PAIR, SHARE nacheinander auf. Fühlt sich das Durchklicken jetzt stabil an?
- [ ] Editor, eine Phase ohne Folie (Haken "Folie an der Tafel" weg). Unterricht: bleibt die letzte Folie stehen, und sind "Startfolie zeigen" und "Tafel dunkel" da, wo du sie suchst?
- [ ] Unterricht, "Andere Folie zeigen ...": eine Folie aus einer früheren Stunde an die Tafel und zurück zur Phase. Reicht das, oder brauchst du eine Suche nach Text?
- [ ] Tafel-Laptop mit Fernbedienung: Pfeil rechts geht Schritt für Schritt weiter, auch über Phasen ohne Folie.
### Paket 14: Think-Pair-Share
- [ ] Editor, Englisch s08, Phase 1: "Neue Folie", Art Think-Pair-Share, Minuten je Schritt eintragen, "Groß zeigen". Passt die Folie?
- [ ] Unterricht, s08: Timer-Knöpfe "Think · 3 min" usw. Startet der Timer an der Tafel?
### Paket 15: Planung
- [ ] Dashboard, Karte Englisch LK 11: "Termine und Leistungen" und die Fristen. Was fehlt?
- [ ] Editor, eine Stunde: Block "Planung" ausfüllen (vor der Stunde, Aufbau, Abhängigkeit), danach Stundendialog mit Historie.
### Paket 13: Unterricht auf einen Blick
- [ ] Unterricht, Englisch s08: Startfolie, Fußzeile mit "Question" und "Topic", Erwartungshorizont in einer Zeile.
### Paket 5b und 5c: Folientypen
- [ ] Editor, "Groß zeigen" und Lehreransicht: Merkkasten, Tabelle, Mindmap, Exit Ticket, Titel, Advance Organizer, Drei Stufen, Boxen.
- [ ] Bildfolie: Hochladen im Editor. Erscheint das Bild an der Tafel, auch auf dem zweiten Gerät?
### Paket 7: Unterrichten mit Tafel
- [ ] "Tafel öffnen": Kommt ein Fenster, oder brauchst du den Weg über das zweite Fenster und "Als Tafel zeigen"? Welche Verzögerung zeigt die Lehreransicht?
- [ ] Am Tafel-Laptop: Browser, Vollbild im claude.ai-Rahmen, Touch.
### Paket 5: Tafelfolie
- [ ] Editor "Groß zeigen" und Reihenansicht: Tagesthema klein über der Frage, Ring unten rechts.
### Paket 4b: Baukasten
- [ ] Editor: Phase ändern, als neue Variante speichern, zurückwechseln, Auftrag holen, Phase ins Archiv. Nervt die Rückfrage beim Speichern?
### Paket 6 und 4a: Editor und Leitfragen
- [ ] Editor: Stunde ändern, umordnen, speichern, frühere Fassung zurückholen. Passt die Aufteilung in Liste, Felder, Vorschau?
- [ ] Leitfragen in Dashboard, Stundendialog, Katalog, Reihe, Editor: Wo brauchst du sie, wo stören sie?
### Paket 3a: Stundenkarten
- [ ] Stundenkarten und Prompt-Seite: Stimmen die Farben der Knöpfe und der Verlaufsskizze?

## Erledigt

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
