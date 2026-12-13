# Plan

Diese Datei ist die einzige Stelle, an der steht, was als Nächstes dran ist. Gepflegt wird sie nach dem Protokoll in `CLAUDE.md`. Das Artifact "Unterrichtsorganizer Pakete" wird aus ihr gebaut (`node tools/build-arbeitsstand.mjs`) und nie von Hand geändert.

## Stand

Stand: 13.12.2026, nach Paket 5b und 5c und einer Korrektur für dunkles Design.

Korrektur danach: Ist das Gerät auf dunkles Design gestellt, war der Stunden-Dialog in der echten App schwarz und Teile wie das Schließen-Kreuz unsichtbar. Die App ist jetzt immer hell. Nachgestellt und geprüft in Chromium mit erzwungenem Dunkelmodus, in der echten App auf Leonarts Gerät noch nicht.

Neben der Aufgabenfolie gibt es jetzt feste Folien je Phase: Titel, Merkkasten, Tabelle, Mindmap, Exit Ticket, Advance Organizer, Drei Stufen, Boxen, leere Folie und Bild (hochladen im Editor, je Folie wählbar als Vollbild). Boxen gibt es auch als Kasten an einem Auftrag, rechts neben den Aufgaben. Im Editor legst du die Folien unter "Folien" in jeder Phase an und sortierst sie mit den Pfeilen, auch die Aufgabenfolie. In der Lehreransicht geht "Weiter" erst durch die Folien der Phase, die Tafel zeigt die gewählte Folie. Geprüft mit Attrappe in Chromium, nicht an der Tafel, nicht mit echten Folien in der Datenbank, und das Hochladen eines Bildes ist in der echten Seite noch nicht ausprobiert.

Davor (Paket 7, 4b, 5, 4a, 6): Unterrichten mit Tafel, Baukasten mit Varianten je Phase, Tafelfolie nach Muster A, Leitfragen, Editor. Leonart hat das alles noch nicht in der echten App benutzt. Leitfragen für Englisch, Kurznamen und die Datenbefunde in den Fachprojekten kommen mit Paket 12.

## Als Nächstes

Paket: 3
Titel: Termine und Fristen erweitern
Modell: Sonnet 5.5
Phase: vor der 1.0
Umfang: klein
Ziel: Das Dashboard zeigt neben Klausuren auch "Korrektur zurück" und "Noten eintragen" als Fristen mit Resttagen.
Punkte:
- Vor dem Bau mit Leonart klären: Nach wie vielen Tagen muss eine Klausur zurück (bisher "in 2 Wochen" im Funktionskatalog, Schultage oder Kalendertage, Ferien mitgezählt?), und wann sind Noten fällig (fester Termin je Halbjahr oder je Klausur)?
- Termintypen in `core.js` (`TERMINTYPEN`) und `prompts/00-projektanweisung.md` ergänzen. Bisher: klausur, abgabe, rueckgabe, sonstiges. Prüfen, ob `rueckgabe` schon "Korrektur zurück" ist oder ein eigener Typ gebraucht wird.
- Korrekturfrist aus dem Klausurtermin ableiten (nach der Regel von Leonart), nicht als eigenes Dokument speichern, solange Leonart nichts anderes will.
- Klausurtermine Englisch: Nachtrag 2 (`prompts/04-nachtrag2-englisch.md`) liegt bereit. In der echten Datenbank gibt es am 13.12.2026 keine Termine.
- Fristenliste (`UO.fristen`, `fristenSpalte`) auf die neuen Typen prüfen, Kontrast prüfen.
Abnahme:
- Klausur, Korrektur zurück und Noten eintragen erscheinen im Dashboard mit Resttagen
- Tests in `test/core.test.mjs` für die abgeleitete Frist, Oberflächentest mit Attrappe
- Kontrast mit `test/kontrast.cjs` (7:1)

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
| 3 | Termine und Fristen erweitern | Termintypen Korrektur zurück und Noten eintragen ergänzen, Korrekturfrist aus dem Klausurtermin ableiten (Regel vorher mit Leonart klären), Klausurtermine Englisch aus dem Projekt (Nachtrag 2 in prompts/), Fristenliste auf die neuen Typen prüfen. Abnahme: Klausur, Korrektur zurück und Noten eintragen erscheinen mit Resttagen. | Sonnet 5.5 | vor der 1.0 | klein |
| 8 | Advance Organizer bearbeiten | Stationen, Leitfrage, Ziele, Kompetenzen im Editor; erscheint als Folie. | Sonnet 5.5 | vor der 1.0 | mittel |
| 9 | Stundenfüller | Hangman, Wordle, Zufallsgruppen, Gruppenpuzzle als kleine Werkzeuge. | Sonnet 5.5 | nach der 1.0 | mittel |
| 10 | Stoffverteilungsplan als PDF | Wochenzeilen berechnen, Export im Layout der Schulvorlage. | Opus 5.5 | nach der 1.0 | mittel |
| 11 | Prüfung auf echtem Gerät | Tafel-Laptop, zwei Fenster, Touch, Vollbild, echte Datenbank. | Sonnet 5.5 | vor der 1.0 | klein |
| 12 | Fachprojekte auf die Struktur umstellen | Erst am Ende, wenn die Struktur in der App klar ist (Entscheidung Leonart, 12.12.2026). Projektanweisung `prompts/00` endgültig fassen, beide Projekte neu einrichten (Prompt-Seite, "Projekt einrichten") und anweisen, die Struktur zu übernehmen und weiterzugeben. Dabei nachziehen: Regel 2 und Abschnitt BAUKASTEN (Varianten statt Überschreiben, Paket 4b); Englisch "Individual and Society" Leitfragen; Religion "Wirklichkeit und Wahrheit" Leitfragen aus dem Entwurf prüfen und Kurznamen anpassen (zum Beispiel "Wirklichkeit" unter "Wie nehmen wir wahr?"); Reli schreibt in `unsicher[]` `feld` statt `text`; Reli s01 bis s03 Auftrags-IDs nur je Phase eindeutig; `phasentyp` in allen Stunden. Abnahme: Prüfansicht zeigt für beide Fächer keine Fehler. | Sonnet 5.5 | vor der 1.0 | mittel |

## Offene Fragen an Leonart

- [ ] Bild hochladen in der echten App ausprobieren (Editor, Folie "Bild"): Klappt das Hochladen, erscheint das Bild an der Tafel, auch auf dem zweiten Gerät?
- [ ] Drei Stufen: Passen die Namen Basis, Standard, Experte auf Deutsch?
- [ ] Boxen: Reichen die Ränder als Unterscheidung, oder brauchst du zusätzlich Symbole je Art?
- [ ] Folien aus Paket 5b in der echten App ansehen (Editor, "Groß zeigen", Lehreransicht): Merkkasten, Tabelle, Mindmap, Exit Ticket, Titel, Advance Organizer. Was soll anders aussehen?
- [ ] Exit Ticket: Reicht der Hinweis im Editor als Erinnerung, oder soll auch die Lehreransicht erinnern, wenn die Stunde ohne Exit Ticket endet?
- [ ] Advance Organizer: Soll die aktuelle Station hervorgehoben werden? Dafür bräuchte jede Station eine Zuordnung zu den Unterthemen (Paket 8). Und Einblenden Station für Station per Klick?
- [ ] Titelfolie: Fußzeile mit Leitfrage und Pillen auch auf der Titelfolie, wie jetzt, oder ohne?
- [ ] Paket 7 an der Tafel ausprobieren: Öffnet "Tafel öffnen" ein Fenster, oder brauchst du den Weg über das zweite Fenster und "Als Tafel zeigen"? Welche Verzögerung zeigt die Lehreransicht? Geht Vollbild im claude.ai-Rahmen?
- [ ] Abschluss: Unmarkierte Aufträge erreichter Phasen werden "offen". Phasen, die du gar nicht erreicht hast, halten die Stunde (nächstes Mal geht es dort weiter). Passt diese Regel?
- [ ] Ring und Pillen zählen "erledigt" und "ausgelassen" als fertig. Soll "ausgelassen" den Ring auch füllen?
- [ ] Abweichungen gibt es bisher nur für Auftragstexte. Brauchst du auch Tagesziel, neue Aufträge oder Folientexte für heute? Und die Nachbereitung in der App ("in den Plan übernehmen" oder "verwerfen")?
- [ ] Phasenwechsel von der Tafel aus per Touch fehlt noch (nur Timer und Menü). Brauchst du ihn?
- [ ] Tafelfolie in der echten App ansehen (Editor, "Groß zeigen", und Reihenansicht): Tagesziel mit Farbstreifen, Tagesthema klein über der Frage, Pillen und Ring. Was soll anders?
- [ ] Unterpunkte: Auf die Frage nach dem Standard-Stil hast du "Alle drei" geantwortet. Gebaut ist: alle drei sind je Auftrag wählbar, ohne Wahl gilt a) b) c). Passt das, oder soll ein anderer Stil der Standard sein?
- [ ] Symbol der Sozialform neben dem Folientitel: Plenum = Austausch, Einzelarbeit = Schreiben, Partner- und Gruppenarbeit = Gruppe. Von mir gewählt. Passt das?
- [ ] Leitfragen ansehen: Dashboard, Stundendialog, Katalog, Reihe, Editor. Wo brauchst du sie, wo stören sie?
- [ ] Editor in der echten App ausprobieren: eine Stunde ändern, umordnen, speichern, frühere Fassung zurückholen. Passt die Aufteilung (Liste, Felder, Vorschau)?
- [ ] Editor, nächste Schritte: Soll er auch neue Stunden anlegen und Stunden aus der Reihe nehmen (archivieren)? Unterthemen kann er seit Paket 4a.
- [ ] Tagesziel: auf jeder Folie sichtbar oder nur auf der Zielfolie und der Aufgabenfolie?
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
