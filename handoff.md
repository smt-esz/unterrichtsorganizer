# Handoff v2.1: Unterrichtsorganizer von Leonart Schmitt

Stand: 11.12.2026 (Nachtrag: Schulkalender, Stundenplan, Jahresplan-Vorlagen). Ersetzt Handoff v1. Gedacht als `docs/handoff.md` im Repo `unterrichtsorganizer`. Dieses Dokument ist das Nachschlagewerk für Entscheidungen, Datenmodell und Befunde.

> **Was als Nächstes dran ist, steht nur in `PLAN.md`. Wie jede Sitzung arbeitet, steht in `CLAUDE.md`.** Paketlisten und offene Fragen in älteren Abschnitten dieses Dokuments sind überholt. Neue Paketberichte werden unten als `## Paket <Nr>: <Titel> (<Datum>)` angehängt.

## 1. Ziel

Leonart ist Lehrer (Englisch und ev. Religion, ESZ Bad Düben). Er klärt nur noch den Inhalt: Aufgaben, Erwartungshorizonte, Fragen, Material. Die App übernimmt Layout, Nummerierung, Lernweg, Folien für die Tafel, Verlaufsplan, Fortschreibung zur nächsten Stunde und Exporte. Die Inhalte kommen aus seinen Claude-Projekten. Langfristig entsteht so eine vollständige Bibliothek aller Unterrichtseinheiten mit Advance Organizer, Verlaufsplan der Einheit und Stundenverläufen.

Kein Ordner-Suchen, kein OneNote, keine selbst gebaute PowerPoint mehr.

## 2. Entscheidungen

| Thema | Entscheidung |
| --- | --- |
| Plattform | Veröffentlichte Claude-Seite (Artifact) mit eingebauter Datenbank. Netz im Klassenraum ist laut Leonart zuverlässig. |
| Datenfluss | In beide Richtungen über dieselbe Datenbank. Claude schreibt aus den Fachprojekten, die App schreibt Änderungen und Abhakungen, Claude liest sie zurück. Kein Export dazwischen. |
| Mehrere Projekte | Jedes Fach hat einen festen Bereich in der Datenbank (`faecher/<fach>/...`). Jedes Projekt schreibt nur in seinen Bereich. |
| Plan und Lauf | Der Plan ist die Optimalversion. Jede Lerngruppe hat einen Lauf mit der laufenden Fassung. |
| Änderungen in der Stunde | Gelten nur für heute (Abweichung im Lauf). In den Plan kommen sie erst über die Nachbereitung. |
| Abhaken | Auf Ebene einzelner Aufträge: erledigt, offen, ausgelassen. |
| Offenes | Wird in die nächste Stunde der Lerngruppe mitgenommen und dort zuerst eingeplant. |
| Folien | Feste Folien mit eigener ID je Phase, klar definiert. Unterwegs in der Lehreransicht anpassbar. |
| Timer | Von Lehrer- und Tafelseite startbar. Setzt sich in eine freie Ecke und überdeckt nichts. |
| Erwartungshorizont | Je Auftrag. Steht in der Lehreransicht immer sichtbar neben der laufenden Phase, ohne Klicken. |
| Schulkalender | Die App kennt unterrichtsfreie Tage und den Schuljahresplan der Schule aus dem Nextcloud-Kalender (Abschnitt 3a). Ein Claude-Chat liest den Kalender ein und schreibt ihn normalisiert in die Datenbank. Ob die Seite den Kalender selbst abrufen kann, ist offen. |
| Stundenplan | Kommt aus den Fachprojekten, nicht aus einer Eingabe in der App. Die Projekte kennen, wann Unterricht stattfindet und wie geplant ist. Jede Lerngruppe trägt ihren Wochenraster. |
| Verlaufsplan und Stoffverteilungsplan | Welche Form am Ende sinnvoller ist, entscheidet die Datenlage nach dem ersten Import aus den Projekten. Daraus werden die Schritte für den Stoffverteilungsplan abgeleitet. |
| Exporte | Drei Ebenen als PDF, wählbar: Stundenverlauf, Verlaufsplan der Einheit, Jahresplan. |
| Arbeitsweise | GitHub-Repo für Code und Doku. Pro Paket ein neuer Chat (oder Claude Code, falls dort die Artifact-Werkzeuge verfügbar sind). Fachprojekte nur für Inhalte. |

## 3. Ergebnisse des Spikes (Paket 0)

Testseite: https://claude.ai/artifact/L7xfhqqhZwSRNnHG4ngA5N (Kennung `9ad66742-a33b-48b6-8629-96aa631d7cc9`). Die Testseite bleibt bestehen, bis der Tafeltest gemacht ist.

| Frage | Ergebnis |
| --- | --- |
| Claude schreibt aus einem Projekt in die Seite | Belegt am 11.12.2026 für Leistungskurs Englisch und Grundkurs Religion, jeweils in den eigenen Bereich. |
| Claude liest Änderungen aus der App | Belegt. Claude hat abgehakte Aufträge korrekt gelesen, inklusive Unterschied erledigt und ausgelassen. |
| Einträge erscheinen live in der App | Belegt, ohne Neuladen. |
| PDF-Export über die Plattform | Belegt. Erzeugt mit jsPDF 2.5.1 (cdnjs), gespeichert über die Fähigkeit `downloads`. |
| Zwei Fenster, Synchronisation, Touch, Vollbild auf zweitem Bildschirm | Offen. Test an der Tafel folgt. |
| OneDrive-Dateien anzeigen | Offen. Eigenes Paket (Paket 5). |

Bekannte Plattformgrenzen (aus der Plattformbeschreibung, Stand 11.12.2026):

* Datenbank: höchstens 25.000 Dokumente, 100 MB gesamt, 256 KiB pro Dokument, 64 Abos pro Ansicht.
* `window.open` scheitert bei den meisten Betrachtern, `window.print` wird ignoriert, eigene Downloads nur über die Fähigkeit `downloads`.
* Die Seite braucht eine angemeldete claude.ai-Sitzung, sonst kein Datenzugriff.
* Synchronisation zwischen Fenstern: drei Wege verfügbar (BroadcastChannel, Fähigkeit `room`, Datenbank mit `onSnapshot`). Welcher an der Tafel am schnellsten und zuverlässigsten ist, klärt der Tafeltest. Die Testseite zeigt Kanal und Verzögerung an.
* PDFs als Material: Upload über die Fähigkeit `assets` bis 32 MiB. Noch nicht getestet.

## 3a. Schulkalender (Befund vom 11.12.2026)

Quelle: öffentlicher Nextcloud-Kalender der Schule, Titel "Jahresplan ESZ_2026 (ESBD-Steiner)". Der Freigabelink liegt bei Leonart und steht bewusst nicht in diesem Repo.

* Abruf als ICS gelang aus einer Claude-Code-Sitzung, nachdem der Host `nc.evangelische-schulen-sachsen.de` in der Netzwerkfreigabe stand. Ohne Freigabe antwortet der Proxy mit 403.
* Inhalt: 648 Ereignisse von 2023 bis 2027, keine Wiederholungsregeln, keine Kategorien. Alles ist nur am Titel erkennbar.
* Das Schuljahr 2026/27 ist vollständig drin: Oktoberferien (12.10. bis 25.10.), Weihnachtsferien, Winterferien, Osterferien, Sommerferien, pädagogische Tage, "unterrichtsfrei", Themen- und Fahrtenwoche, Elternabendwoche, Notenschlüsse, Praktika, Fahrten, Abiball, letzter Schultag.
* Ganztägige Ereignisse haben im ICS ein exklusives Enddatum. "12.10. bis 26.10." heißt: letzter Ferientag ist der 25.10. Beim Import auf inklusives Ende umrechnen.
* Gesetzliche Feiertage stehen nur teilweise drin (Reformationstag, Buß- und Bettag ja). Himmelfahrt, Pfingstmontag und 1. Mai habe ich in der Auswertung nicht gefunden. Das solltest du verifizieren. Die App braucht eine eigene Feiertagsliste für Sachsen.
* Viele Ereignisse betreffen nur einzelne Jahrgänge oder Klassen ("Klasse 12/I", "JG 8", "7C"). Die Zuordnung zu einer Lerngruppe lässt sich aus dem Titel nicht verlässlich ableiten. Vorschlag: Import legt `jahrgaenge[]` nur an, wo der Titel eindeutig ist, den Rest stuft Leonart ein.
* Die Einordnung in Art (ferien, frei, feiertag, projektwoche, klausur, sonstiges) läuft über Stichwörter im Titel. Diese Regeln sind ungeprüft und gehören an einer Stelle gesammelt.
* Aktualisierung: Der Kalender meldet eine Aktualisierungszeit von vier Stunden. Die App braucht trotzdem nur einen Abruf pro Woche oder auf Zuruf.

## 3b. Schuljahre und Fortschreibung (Entscheidung vom 11.12.2026)

* Die App plant das Schuljahr 2026/27 und läuft in den folgenden Jahren weiter.
* Reihen sind eine Bibliothek ohne Schuljahr. Im nächsten Jahr entsteht für dieselbe Reihe nur eine neue Lerngruppe und ein neuer Lauf. Eine Reihe wird nur neu angelegt, wenn sie inhaltlich eine andere ist. Änderungen stehen mit Datum in `aenderungen[]`.
* Lerngruppen und Läufe tragen immer ein `schuljahr` in der Form `2026-27`. Lerngruppen-IDs enthalten es (`lk11-2026-27`). Das Schuljahr wechselt am 1. August (`schuljahrVon` in `src/core.js`).
* Der Schuljahresplan besteht aus den Läufen einer Lerngruppe mit `status` und Zeitraum. Reihen, die noch nicht ausgearbeitet sind, gibt es als `reife: "skizze"` ohne Unterthemen. So lässt sich das ganze Jahr planen, bevor jede Stunde geschrieben ist.
* Kalender und Feiertage liegen je Schuljahr bzw. Jahr. Für 2026/27 ist der Schulkalender importiert, Feiertage sind für 2026 bis 2029 berechnet (ungeprüft). Für jedes weitere Schuljahr wird `tools/kalender_import.py` mit dem neuen Schuljahr erneut aufgerufen, sobald die Schule den Kalender dafür gepflegt hat. Das Dokument `kalender/2027-28` gibt es heute noch nicht. Projekte sagen es, wenn es fehlt.

## 4. Struktur und Inhalte

* Ebenen: Fach, Jahrgang, Unterrichtsreihe, Unterthema, Stunde, Phase, Auftrag.
* Lerngruppen aktuell: Englisch Leistungskurs Klasse 11 (Reihe "Individual and Society"), Religion Klasse 7 (Islam), Religion Grundkurs 11 ("Wirklichkeit und Wahrheit").
* Bibliothek: Eine Reihe wird einmal angelegt und kann für mehrere Lerngruppen gestartet werden, jede mit eigenem Lauf.
* Stundenplan kommt aus den Projekten und hängt als Wochenraster an der Lerngruppe. Termine (Klausuren, Rückgaben) kommen ebenfalls aus den Projekten. Unterrichtsfreie Tage kommen aus dem Schulkalender (Abschnitt 3a). Noten und Klassenlisten erst später, Schülerdaten vorerst gar nicht.
* Phase: Sozialform, Dauer, Aufträge (automatisch nummeriert), Folien, Material. Für die Lehreransicht zusätzlich Differenzierung, vertiefende Aufgabe, Gedanken, Diskussionsfragen, private Notiz.
* Material: PDF, Links (OneDrive), QR-Codes, Querverweise. Hängt an der Phase. Eine Phase kann auf eine PDF-Seite oder eine Folie zeigen. Alles aus der Reihe bleibt jederzeit erreichbar, auch frühere Folien.
* Ideen entstehen in den Projekten und landen im Ideenspeicher, aus dem sie in Verlaufspläne übernommen werden.

## 5. Gestaltung (entschieden, in PowerPoint-Vorlagen umgesetzt)

* Fachcodierung nur über Farbe, kein Fachlabel auf der Folie. Englisch gelb (Akzent `#F2C230`, dunkel `#6E5200`, hell `#FDF3D3`). Religion lila (`#5E3144`, hell `#F4EAEF`, Zwischenton `#C198A9`).
* Farbrand links, 12 pt breit auf 960 x 540.
* Titel: Georgia, fett, Kapitälchen. Text: Source Sans Pro (in der App als Webfont "Source Sans 3" laden, freie Lizenz SIL OFL), Fallback Segoe UI, enge Laufweite. Georgia ist auf Windows, Mac und iPad vorinstalliert. Ob sie als Webfont mitgeliefert werden darf, ist ungeklärt, also nicht einbetten.
* Roter Faden unten: aktuelles Unterthema als Kapsel mit Füllstand, davor das vorige mit Haken und Namen, danach das nächste mit Namen, weitere als Punkte (erledigt gefüllt, kommende hohl). Keine Anzeige "Folie x von y". Passt sich an die Zahl der Unterthemen an.
* Füllstand der Kapsel: erledigte Aufträge des Unterthemas im Lauf geteilt durch alle Aufträge des Unterthemas.
* Zu Beginn jedes Unterthemas automatisch eine Folie "Where are we? / Wo sind wir?" mit der Liste aller Unterthemen.
* Datum automatisch oben rechts. Englisch "December 11th, 2026", Deutsch "11.12.2026".
* Englisch-Folien komplett Englisch, Religion komplett Deutsch.
* Aufträge: automatische Nummern (1., 2., a), b)), Nummer groß und in Fachfarbe. Symbole davor, nur wo nötig, Größe auf die Nummer abgestimmt.
* SOUL-Symbole (Ordner `icons/`): edit = Schreiben, forum = Austausch, groups = Partner/Gruppe, menu_book = Lesen, search = Prüfen, category = Zuordnen, lightbulb = Merken, headphones = Hören, psychology = Nachdenken bzw. Think-Pair-Share, hourglass = Zeit. Auf der Symbolfolie steht nicht "SOUL".
* Form-Glossar als Kästen: Beispiel (durchgezogen, leicht wellig), Hilfe (gestrichelt), Referenz (lang gestrichelt), Info (dünn durchgezogen), Expertenaufgabe (strichpunktiert, wellig).
* Ziel-Kasten mittig. Text in Tabellen und Kästen horizontal und vertikal mittig.
* Folientypen: Titel, Wo sind wir, Zielorientierung, Advance Organizer (Weg von links nach rechts, nummerierte Stationen, Stichpunkte, Leitfrage, Ziele als "I can ..."-Sätze, Einblenden per Klick), nummerierte Aufgaben, Inhalt mit Text, Zitat/Beispiel, Tabelle, Vergleich, Mindmap, Brainstorm, Bild/leer, Vollbild-Bild, Gedicht in zwei Spalten, Exit Ticket (3-2-1), Drei-Schritte-Karten, Frage-Folie, Symbolübersicht.
* Barrierefreiheit: hoher Kontrast, Schrift ab 16 pt, Alternativtexte.
* Referenz: "01 - Individual in society.pptx" und "Individual and Society.pptx" (neue Vorlage) als Anschauung für Layouts.

### Befunde zu den Symbolen

* edit, hourglass und lightbulb haben eine 24er-viewBox ohne Rand und wirken neben den anderen größer. Die übrigen sieben haben eine 96er-viewBox mit Rand. Vor Paket 2 alle auf dieselbe viewBox und denselben Rand bringen (auf der Testseite für edit gelöst mit `viewBox="-2.6 -2.6 29.2 29.2"`).
* Keine feste Füllfarbe, also per CSS `fill` einfärbbar.
* Sieben Dateien tragen IDs wie `Icons_Users`, das sieht nach der Office-Symbolbibliothek aus. Ob die Nutzung außerhalb von Office erlaubt ist, ist ungeklärt. Für die private App unkritisch, vor einer Weitergabe ans Kollegium prüfen.

## 6. Datenmodell v2

Alles JSON. Jedes Dokument trägt `schemaVersion: 2`. IDs sind kurz, stabil und werden nie neu vergeben. Pfade so, dass jedes Fach einen abgeschlossenen Bereich hat. Die Datenbank kennt Dokumente nur bei gerader Segmentzahl (`faecher/englisch` ist ein Dokument, `kalender/2026-27` ebenfalls). Ein Fachdokument `faecher/<fach>` muss existieren, sonst findet die App die Reihen darunter nicht.

```
faecher/<fach>                                  { name, sprache: "en"|"de", farbe }
faecher/<fach>/lerngruppen/<id>                 { name, jahrgang, schuljahr: "2026-27",
                                                  wochenraster: [ { wochentag, stunde?, minuten?, turnus?: "jede"|"A"|"B" } ],  // aus dem Projekt
                                                  turnusAnker?,                                         // Montag einer A-Woche
                                                  stundenplaene?: [ { ab, wochenraster, turnusAnker? } ],   // Paket 30: gilt ab diesem Tag, davor wochenraster
                                                  vorgaenger?, unsicher[] }                             // vorgaenger: Gruppe aus dem Vorjahr
faecher/<fach>/reihen/<reiheId>                 { titel, jahrgang, leitfrage, ziele[],
                                                  unterthemen: [ { id, titel, kurzname, ziele[] } ],   // Reihenfolge = Listenreihenfolge
                                                  stunden: [ stundeId, ... ],                          // Reihenfolge = Listenreihenfolge
                                                  advanceOrganizer: { stationen[], leitfrage, ziele[], kompetenzen?[] },   // Station: Text oder { text, unterthemaId } (Paket 26, Teil C)
                                                  geplanteStunden, quelle, unsicher[],
                                                  reife: "skizze"|"rahmen"|"voll", stand, aenderungen: [ { datum, text } ] }
faecher/<fach>/reihen/<reiheId>/stunden/<stundeId>
                                                { titel, unterthemaId, tagesziel, minuten, hausaufgabe?: { text },      // Hausaufgabe seit Paket 31
                                                  phasen: [ {
                                                    id, titel, sozialform, minuten, unterthemaId?,     // erbt von der Stunde, wenn leer
                                                    auftraege: [ { id, text, ebene: 1|2, symbole[],
                                                                   erwartungshorizont, erwartungshorizontKurz?, hilfe?, experte? } ],   // Kurzfassung seit Paket 13
                                                    folien: [ { id, typ, inhalt, aus? } ],             // feste Folien, aus: ausgeblendet (Paket 24)
                                                    schrittweise?: "aufdecken"|"hervorheben",          // Paket 24
                                                    ohneFolie?: true,                                  // Paket 24
                                                    material: [ { materialId, seite?, folieId? } ],
                                                    differenzierung, vertiefung, gedanken,
                                                    diskussionsfragen[], notizPrivat,
                                                    herkunft?: { reiheId, stundeId, phaseId, stunde } } ] }   // Paket 19: geholt aus dieser Stunde, stunde = Titel beim Holen
faecher/<fach>/material/<id>                    { typ: "pdf"|"link"|"qr"|"bild"|"verweis", titel,
                                                  url | assetId, seiten?, tags[],
                                                  status: "vorhanden"|"platzhalter" }
faecher/<fach>/laeufe/<laufId>                  { lerngruppeId, reiheId, schuljahr, status: "geplant"|"laufend"|"abgeschlossen"|"abgebrochen",
                                                  start, ende, position?: { stundeId, phaseId }, unsicher[] }   // start/ende geplant oder tatsächlich
faecher/<fach>/laeufe/<laufId>/stunden/<datum>  { datum, stundeId,
                                                  auftraege: { <auftragId>: "erledigt"|"offen"|"ausgelassen" },
                                                  abweichungen: [ { ziel: { typ, id }, neu, entschieden?: "uebernommen"|"verworfen" } ],   // entschieden seit Paket 23
                                                  notiz, nachbereitet: bool,
                                                  hausaufgabe?: { text, bis?, besprochen? },          // Paket 31
                                                  merkzettel?: { text, erledigt? } }                  // Paket 31, nie an die Tafel
faecher/<fach>/termine/<id>                     { schemaVersion:2, lerngruppeId, typ: "klausur"|"abgabe"|"rueckgabe"|"sonstiges",
                                                  datum, titel, dauerMinuten?, unsicher[] }
faecher/<fach>/ideen/<id>                       { reiheId?, text, quelle, status: "neu"|"uebernommen"|"verworfen" }
kalender/<schuljahr>                            { schuljahr: "2026-27", quelle, abgerufen,
                                                  ereignisse: [ { uid, von, bis,                      // beide inklusive, YYYY-MM-DD
                                                                  titel, art, ganztaegig, jahrgaenge? } ] }  // art: ferien|frei|feiertag|projektwoche|klausur|verkuerzt|sonstiges
                                                                                                              // 90 Ereignisse, rund 18 KiB
kalendereigen/<schuljahr>                       { schuljahr, ereignisse: [ { uid, von, bis, titel,       // Paket 16, schreibt nur die App
                                                    art: "frei"|"verkuerzt"|"sonstiges"|"ferien", minuten?, hinweis?,
                                                    gruppen?: [ "<fach>/<lerngruppeId>" ] } ],            // ohne gruppen: alle
                                                  notizen?: { <uid im Schulkalender>: text } }
bausteine/<id>                                  { name, phase: { de?, en? }, erstellt, geaendert, archiviert? }     // Paket 19, gilt für alle Fächer, schreibt nur die App
                                                                                                              // Kennung eines mitgelieferten Bausteins: nur { archiviert }
bausteine/<id>/fassungen/<zeit>                 { gesichert, grund, dokument }                               // vor jedem Ersetzen
feiertage/<jahr>                                { tage: [ { datum, name } ] }                         // Sachsen, eigene Liste
live/tafel                                      { folieId, timer, t }        // nur Laufzeitzustand
```

Regeln:

* Der Lauf zeigt auf eine Phasen-ID, nie auf einen Index. Ein Re-Import darf Phasen umsortieren, ohne Läufe zu beschädigen.
* Folien werden aus `folien[]` gerendert. Automatisch erzeugt werden nur "Wo sind wir", Zielorientierung und die Aufgabenfolie aus `auftraege`.
* Eine Stunde ist ein Dokument mit allen Phasen darin. Das hält jedes Dokument deutlich unter 256 KiB.
* Abweichungen werden nie direkt in den Plan geschrieben. Nur die Nachbereitung überträgt sie.
* Notizen speichert die App automatisch nach kurzer Tipppause, nicht erst beim Verlassen des Feldes (auf der Testseite ging eine Notiz deshalb verloren).
* Das Tafelfenster bekommt nur Schülerdaten. Erwartungshorizont, Gedanken, Differenzierung und private Notiz werden gar nicht erst übertragen, auch nicht über Synchronisationsnachrichten.

## 7. Standard-Prompt für die Fachprojekte

Kommt in die Projektanweisungen jedes Fachprojekts, mit Seitenkennung und eigenem Fach. Kernregeln:

1. Nur unter `faecher/<eigenes fach>/` schreiben.
2. Vor jeder Änderung den aktuellen Stand mit `db_get` lesen und vorhandene IDs behalten. Neue IDs nur für neue Dinge.
3. Bei vorhandenen Dokumenten `ifVersion` mitgeben (verlangt das Werkzeug ohnehin).
4. Unsichere Angaben nicht als Tatsache eintragen, sondern in `unsicher[]` vermerken, mit Stand (im Test hat Claude das von sich aus gemacht: "Stand vom 16.11.").
5. Fehlendes Material als `status: "platzhalter"` anlegen.
6. Nachbereitung auf Zuruf ("Bereite die Stunde von heute nach"): Logbuch und Abweichungen lesen, nächste Stunde vorschlagen, offene Aufträge zuerst, Übernahme in den Plan erst nach Bestätigung.

Hinweis: Die Datenbank unterscheidet nach Personen, nicht nach Projekten. Jeder Chat schreibt als Leonart und könnte technisch überall schreiben. Die Trennung beruht auf dem Prompt. Die App warnt, wenn ein Dokument ein anderes Fach angibt als sein Pfad.

## 8. Lehreransicht und Tafel

* Laptop an der Tafel, Bildschirm erweitert. Tafel zeigt die Schüleransicht, Laptop die Lehreransicht.
* Lehreransicht fest aufgeteilt: links aktuelle Folie und Vorschau der nächsten, rechts die Aufträge der laufenden Phase, jeder mit seinem Erwartungshorizont. Wechselt mit der Phase mit.
* Aufträge in der Lehreransicht direkt abhakbar (erledigt, offen, ausgelassen).
* Text der aktuellen Folie in der Lehreransicht direkt bearbeitbar, Tafel zeigt es sofort. Gespeichert als Abweichung im Lauf.
* Timer, Phasenwechsel und Whiteboard (Stift, Rückgängig, Leeren) auch von der Tafel aus per Touch bedienbar.
* Timer-Platzierung: Jede Folie markiert fest belegte Zonen (Datum, Roter Faden, Farbrand). Die App misst die Inhaltsblöcke der aktuellen Folie und setzt den Timer in die erste freie Ecke (oben rechts unter dem Datum, unten rechts, unten links, rechts mittig). Ist keine frei, rückt der Inhalt nach links und macht rechts Platz. Auf der Testseite umgesetzt, Funktion `platziereTimer`.
* Frühere Folien der Reihe jederzeit zeigen, ohne den Stand der Stunde zu verlieren.
* Private Notizen erscheinen nie auf der Tafel.

## 9. Stundenabschluss, Wiedereinstieg, Nachbereitung

* Abschluss: Stand der Aufträge wird im Logbuch des Laufs gespeichert.
* Wiedereinstieg: Beim nächsten Öffnen derselben Lerngruppe steht die App an der richtigen Stelle. Offene Aufträge kommen zuerst. Die App rechnet die Minuten zusammen und warnt, wenn die Stunde zu voll wird.
* Nachbereitung: Liste aller Abweichungen mit "in den Plan übernehmen" oder "verwerfen". Alternativ im Projekt-Chat durch Claude.

## 10. Exporte

Alle als PDF über die Fähigkeit `downloads`, Ebene wählbar:

1. **Stundenverlauf:** Tabelle Zeit, Phase, Sozialform, Auftrag, Erwartungshorizont, Material. Im Spike belegt.
2. **Verlaufsplan der Einheit:** Reihe mit Leitfrage, Zielen, Unterthemen, Stunden in Reihenfolge mit Tagesziel und Kernaufträgen. Wichtigster Export für Leonart.
3. **Jahresplan:** pro Lerngruppe die Reihen über das Schuljahr, mit Zeitraum, Stundenzahl und Terminen (Klausuren).

Vorlagen für den Jahresplan (Leonart hat zwei Beispiele geliefert):

* Schulvorlage "Stoffverteilungsplan" (docx, Beispiel Deutsch Klasse 12, 2025/26): Spalten KW, Datum (Wochenbereich), Std./Wo, Lernbereich/Thema (Format "LB xx: Titel (xx h)"), Bemerkung. Erste Zeile "Einführung, Organisatorisches" mit Advance Organizer. Ferien, Feiertage, Projektwoche und Buchmesse stehen als Bemerkung.
* Leonarts eigener Plan (xlsx, Englisch LK 12, 2023/24): Spalten Schulwoche, Datum, Stoffeinheit, Bemerkungen/Leistungsnachweise. Klausuren und Vorabitur stehen in der Bemerkung. Zeile 7 hat vermutlich einen Tippfehler im Datum (28.08. bis 01.08.).
* Std./Wo verstehe ich als Wochenstunden. Das ist nicht bestätigt.

Für den Jahresplan braucht das Modell: Schuljahreskalender mit Wochen (KW, Datumsbereich), Ferien, Feiertage, Projektwochen (kommen aus `kalender`), Zeitraum je Lauf (`start`, `ende`), Lernbereichsnummer und Stundenumfang je Reihe. Der Jahresplan wird aus Kalender, Wochenraster und Läufen gerechnet, nicht von Hand geführt. Die Ferientermine in der docx gelten für 2025/26 und sind nicht die Quelle.

## 11. Paketplan (überholt)

Der erste Paketplan (Pakete 0 bis 11, Stand Handoff v2) ist durch den Plan in Abschnitt 14 ersetzt worden. Der gültige Plan steht in `PLAN.md`. Die alte Tabelle ist in der Git-Geschichte erhalten.

## 12. Offene Fragen an Leonart (verschoben)

Die noch offenen Fragen stehen jetzt in `PLAN.md` unter "Offene Fragen an Leonart". Erledigt waren: Jahresplan-Vorlagen liegen vor, Wochenraster und Turnusanker (02.11.2026) sind bestätigt. In Cloud-Sitzungen von Claude Code stehen die Artifact-Werkzeuge zur Verfügung; ob das auch in Claude Code auf dem PC so ist, wurde nicht geprüft.

## 12a. Stand Paket 1 (11.12.2026)

* Neue Seite "Unterrichtsorganizer" (Kennung `5ad89a5e-3582-428e-817f-18613acf5482`), Datenbank deklariert. Die Testseite bleibt getrennt.
* Im Repo: `src/core.js` (Prüfung nach Schema v2, Lernweg, Roter Faden, Datumsformate), `src/app.html`, `tools/build.mjs` (baut `dist/index.html`), `tools/kalender_import.py`, `test/core.test.mjs` (15 Tests), `test/ui.mjs` (Oberflächentest mit Datenbank-Attrappe), `fixtures/test-reihe.json`, `prompts/`.
* Geschrieben in die Datenbank: `kalender/2026-27` (90 Ereignisse), `feiertage/2026` bis `feiertage/2029` (berechnet mit `tools/feiertage_sachsen.py`, ungeprüft).
* Schuljahr, Läufe und Skizzen sind im Schema und in der Prüfansicht (19 Tests). Die Reihenansicht zeigt die Läufe einer Reihe, die Kalenderansicht wählt das Schuljahr nach heutigem Datum.
* Offen für die Abnahme: Die Fachprojekte schreiben Fach, Lerngruppe, Reihe und Stunden (Prompts in `prompts/`). Erst dann ist "zweiter Schreibvorgang aktualisiert statt zu duplizieren" mit echten Daten belegt. Die Seite meldet Dubletten (gleicher Titel, andere ID) in der Ansicht Prüfung.
* Nicht gebaut: Läufe, echte Füllstände (Paket 4), Material (Paket 5). Der Rote Faden zeigt eine Vorschau mit Regler.
* Nicht im Browser auf dem Tafel-Laptop geprüft. Die Oberfläche lief bisher nur in Chromium mit Attrappe der Datenbank.

## 12b. Erster Import Englisch (11.12.2026, probeweise)

* In der Datenbank: Fachdokument `englisch`, Lerngruppe `lk11-2026-27`, Reihen `individual-and-society` (reife rahmen, 4 Unterthemen, 7 Stunden, die ersten drei ausgearbeitet) und `the-kite-runner` (Skizze), zwei Läufe (Individual and Society abgeschlossen, The Kite Runner laufend).
* Das Projekt hat Unsicheres als Objekte `{ text, grund, stand }` abgelegt. Das ist besser als reiner Text und gilt jetzt als Format. Die Prüfung akzeptiert beides.
* Das Projekt hat in den ersten drei Stunden selbst eine doppelt vergebene Auftrags-ID gefunden und beim Aktualisieren behoben. Beim zweiten Schreibvorgang entstanden keine Dubletten (Reihe Version 2, sieben Stunden, zwei Reihen).
* Die Gliederung von "Individual and Society" ist weiterhin nicht entschieden. Laut Projekt gibt es drei nicht passende Quellen: 26 Lessons à 45 Minuten aus 2022/23, eine Blockliste mit fünf Einzelblöcken vom 25.08.2026 und eine Themenfolge aus den Chats im November. Gewählt sind 4 Unterthemen aus den Chats. Nicht aufgenommen: Klausurvorbereitung und der kreative Brief.
* Stundenliste unvollständig: Was von August bis Oktober lief, steht nicht im Projekt. Start und Status der Läufe sind abgeleitet und nicht bestätigt.
* Das Wochenraster fehlt, weil das Schema es nicht ausdrücken konnte: nur Doppelstunden (80 Minuten), Mittwoch und Donnerstag jede Woche, Montag jede zweite Woche. Dafür gibt es jetzt `minuten`, `turnus`, `turnusAnker`, und `stunde` ist optional. Die Zahlen (Wochentage) stehen in den Projektnotizen, den Turnusanker muss Leonart nennen.
* Schemaänderungen daraus: `unsicher[]` als Text oder Objekt, `stunden` darf bei einer Skizze fehlen.

## 12c. Befund Englisch, Tests 4 bis 6 (11.12.2026)

Das Projekt hat Kalender, Feiertage und Wochenraster von Hand verrechnet. Ich habe die Rechnung mit eigenem Skript aus `kalender/2026-27` und den Feiertagslisten nachgebaut (Ankermontag 02.11.2026, Mittwoch und Donnerstag jede Woche, Montag in A-Wochen, 14.12.2026 bis 09.07.2027): 75 Doppelstunden nominal, 15 Ausfälle (ferien, frei, feiertag), 60 verbleibend, 22 Tage mit offener Frage. Die Zahlen und Daten stimmen mit denen des Projekts überein. Die App kann das also rechnen.

* **Turnusanker:** Die vier Klausurtage 02.11.2026, 11.01., 05.04.2027 und der Montagsunterricht am 30.11.2026 liegen alle in A-Wochen, wenn der Anker der 02.11.2026 ist und der Rhythmus kalendergenau durch die Ferien läuft. Das spricht für diesen Anker. Bestätigung durch Leonart fehlt.
* **22 offene Tage:** Ereignisse ohne `jahrgaenge` (Friedenslicht, Aufnahmegespräche, Elternabendwoche, Praktikum BGym, Wandertag und andere) lassen sich nicht automatisch einer Lerngruppe zuordnen. Das ist die größte Lücke im Jahresplan. Nötig ist eine Entscheidung je Lerngruppe und Ereignis (Ausfall, kein Ausfall, verkürzt auf x Minuten). Gebaut: Dokument `faecher/<fach>/kalenderentscheidungen/<lerngruppeId>` mit `{ schemaVersion:2, schuljahr, entscheidungen: { <uid>: { wirkung: "ausfall"|"keine"|"verkuerzt", minuten? } } }`. Die Kalenderansicht zeigt je Lerngruppe die Zahlen (Blöcke nominal, Ausfall, verkürzt, offen, normal) und jede offene Frage als Karte mit drei Antippflächen. Voraussetzung ist ein Wochenraster in der Lerngruppe. Die App schreibt das Dokument (liest vor jedem Schreiben frisch, schreibt seriell). Im Browser nur mit Datenbank-Attrappe getestet, nicht gegen die echte Datenbank.
* **Klausuren** stehen nicht im Schulkalender, sondern in den Projektnotizen. Sie gehören als `termine` in die Datenbank (Schema ergänzt, Prüfung und Kalenderansicht zeigen sie). Klausur 1 dauert 135 Minuten und passt nicht in einen 80-Minuten-Block. Dauer und Lage der Klausuren 2 bis 4 sind offen.
* **Datenlage:** Kalender, Wochenstunden (4, in A-Wochen 6) und Klausurtermine sind vollständig, die Spalte Lernbereich ist offen. Der Verlauf von August bis Oktober fehlt, die Stundeninhalte sind teils vom Projekt entworfen. Das Projekt empfiehlt den Stoffverteilungsplan zuerst. Ich teile das, weil sich alle Spalten der Schulvorlage bis auf Lernbereich rechnen lassen.
* **Quellen:** Im Projekt liegen keine Dokumente. Syllabus (.md, .docx), Verlaufstabelle (.xlsx), Folien (.pptx) und die Stundenprotokolle 2022/23 liegen auf dem Schulgerät. Das Projekt kann sie erst lesen, wenn Leonart sie hochlädt.
* **Schuljahreswechsel:** Für 2027/28 gibt es keinen Kalender. Das Projekt merkt es am fehlenden Dokument und sagt es. Aus `lk11-2026-27` entstünde `lk12-2027-28`, die Reihen bleiben in der Bibliothek. Laufende Läufe des Altjahres setzt das Projekt nur nach Bestätigung auf abgeschlossen.

### Schritte zum Stoffverteilungsplan

1. Turnusanker bestätigen und Wochenraster schreiben lassen (Nachtrag 1).
2. Klausurtermine als `termine` schreiben lassen (Nachtrag 2).
3. Syllabus, Verlaufstabelle und Folien ins Projekt hochladen. Danach Lernbereiche, Stundenumfänge und die Stunden s04 bis s07 nachtragen lassen.
4. Entscheidungen zu den offenen Kalendertagen einholen (Kalenderansicht, gebaut, wartet auf das Wochenraster).
5. Berechnung in `src/core.js`: Wochenzeilen mit KW, Datumsbereich, Wochenstunden, Lernbereich und Bemerkung aus Kalender, Wochenraster, Läufen und Terminen.
6. PDF-Export im Layout der Schulvorlage über die Fähigkeit `downloads` (Paket 6).

## 13. Hinweise zur Zusammenarbeit

* Leonart schreibt Deutsch. Rückmeldungen direkt, kollegial, ohne Füllsätze. Keine Gedankenstriche, keine Ausrufezeichen, keine "Es geht nicht um X, sondern um Y"-Konstruktionen.
* Unsicheres kennzeichnen statt behaupten. Keine erfundenen Quellen oder API-Namen, im Zweifel in der Plattformbeschreibung (`describe_capabilities`) nachsehen.
* Nichts als fertig melden, was nur in einer Vorschau lief. Tafelfunktionen gelten erst nach dem Test auf der echten Hardware als abgenommen.
* Der Prototyp "Unterrichtsorganizer-Baukasten.html" (Maple Hill) ist nur eine Ideenskizze. Die Testseite aus Paket 0 ist ein Spike, kein Gerüst für die App.

## 14. Vision und neuer Paketplan (Stand 11.12.2026, v3)

Quelle: Nachricht des Nutzers mit Vorlage_Englisch.pptx (13 Folien, 960x540, gelber Rand, Kapitälchen-Titel, Roter Faden unten mit Kapseln, Datum oben rechts, Folientypen: Titel, Wo sind wir, Aufgaben mit Tagesziel-Kasten und Symbolen, Drei Stufen Basic/Standard/Expert, Merkkasten, Mindmap, Tabelle, Advance Organizer mit vier Spalten, Boxen, Symbolseite) und Individual_and_Society.pptx (121 Folien, Praxisbeispiel mit Exit Ticket 3-2-1).

Gewünschte App:
- Beim Öffnen zuerst ein Dashboard: Stundenplan, kommende Einheiten, Fristen (Zeit bis zur Klausur, Korrektur muss zurück, Noten fehlen, Noten in die Software eintragen). Von dort direkt in die Verlaufsplanung.
- Katalog der Reihen mit Filter Fach und Jahrgang, Bearbeitung im Artefakt: Einheiten einfügen, terminieren, planen, Tafelscreen über Eingabefelder erstellen.
- Drag and Drop zum Verschieben und Umordnen, WYSIWYG.
- Funktion "diese Einheit unterrichten".
- Aufbau Einheit: Advance Organizer (Blumenstrauß: Lernweg, Themen, Kompetenzen, Ziele), Unterthemen, Stunden. Tafelbild zeigt immer Standort, Tagesziel, Roten Faden.
- Exit-Ticket als fester Bestandteil jeder Stunde, die App erinnert daran.
- Stundenfüller: Hangman, Wordle, Zufallsgruppen, Gruppenpuzzle.
- Das bisherige Layout der Arbeitsoberfläche gefällt dem Nutzer nicht. Layout wird zuerst neu entworfen (Paket 1, drei Richtungen zur Auswahl).
- Buchführung der Funktionspunkte nach Lichtung-Vorbild: Artefakt "Unterrichtsorganizer Pakete" (Slug be28bcd0-59fd-4d3b-946b-1629dfbbe4c8). Seit dem 11.12.2026 wird es mit `node tools/build-arbeitsstand.mjs` aus `PLAN.md` gebaut und nicht mehr von Hand gepflegt.
- Handoff immer aktuell halten, Prompts im Chat kopierbar.

Pakete (Stand v3, inzwischen fortgeschrieben in `PLAN.md`; Modelle sind Einschätzung, nicht verifiziert):
1 Layout, drei Richtungen (Opus 5.5) | 2 Dashboard (Opus 5.5) | 3 Termine und Fristen (Sonnet 5.5) | 4 Katalog mit Filter (Sonnet 5.5) | 5 Tafelfolien-Renderer (Opus 5.5) | 6 Editor mit Drag and Drop (Opus 5.5) | 7 Diese Einheit unterrichten (Opus 5.5) | 8 Advance-Organizer-Editor (Sonnet 5.5) | 9 Stundenfüller (Sonnet 5.5) | 10 Stoffverteilungsplan PDF (Opus 5.5) | 11 Prüfung auf echtem Gerät (Sonnet 5.5).

Offene Fragen an den Nutzer (Stand v3, gültige Liste in `PLAN.md`): welche Layoutrichtung genau stört, Turnusanker, Klausurdauer K2 bis K4, Sommernachtstraum, Uploads ins Englisch-Projekt, Religion-Ergebnis, PPTX-Export ja oder nein.

## 15. Stand Paket 1 neu: Layout, drei Richtungen (11.12.2026)

* Seite "Unterrichtsorganizer Layoutentwürfe" (Kennung `a5c6154b-deb3-4c3d-a60a-27f1c69b7d2a`), privat. Quelle `entwuerfe/vorlage.html`, gebaut mit `node tools/build-entwuerfe.mjs` nach `entwuerfe/index.html` (setzt die SOUL-Symbole als Sprite ein, 24er-Symbole mit `viewBox="-2.6 -2.6 29.2 29.2"`).
* Drei Richtungen, je Dashboard, Katalog, Tafelfolie: A Schreibtisch (Seitenleiste, Wochenraster, Katalog als Tabelle), B Ein Tag, eine Spalte (nächster Tag groß, Fristen als Balken, Katalog mit Lernwegen), C Lerngruppen nebeneinander (Spalte je Lerngruppe, Karteikarten).
* Daten: Reihen, Unterthemen, Stunde 3 von "Individual and Society", Kalender und Klausur 2 aus der Datenbank. Erfunden und als "Beispiel" markiert: Religionsstunden im Wochenplan, Blocknummern, Korrektur- und Notenfristen, Stand in "Wirklichkeit und Wahrheit".
* Geprüft nur in Chromium (1280 und 400 px), ohne Webfont. Nicht auf iPad oder Tafel-Laptop.
* Offen: Leonart wählt eine Richtung oder eine Mischung. Erst danach Arbeitsstand-Artefakt aktualisieren und Paket 2 beginnen.

### Entscheidung zu Paket 1 (11.12.2026, Leonart)

* Dashboard: Richtung C. Hat eine Lerngruppe an dem Tag Unterricht, leuchtet das auf. Gewünscht ist ein Wechsel zwischen Wochen- und Tagesansicht. Langfristig sollen alle drei Dashboards als Ansichten bleiben (C als Start, A als Woche, B als Tag). Zuerst wird nur C gebaut.
* Fristen: wie in Richtung A (Liste mit großer Tageszahl links, Titel, Lerngruppe und Datum darunter), nicht als Leiste wie in C. Wo die Liste im Dashboard C sitzt, ist offen. Vorschlag: rechts neben den Spalten, auf dem Handy darunter.
* Katalog: Tendenz Richtung C (Karteikarten).
* Tafelfolie: zwischen A und B, braucht noch viel Arbeit (Paket 5).
* Zur Frage, was am alten Layout störte: `src/app.html` war nur eine Prüfübersicht zum Testen und nie als fertige Oberfläche gedacht. Es gibt also keine alte Gestaltung, von der man sich absetzen muss. Die neue Oberfläche baut auf den Entwürfen in `entwuerfe/` auf. Ob die Prüfansicht als internes Werkzeug bleibt, ist offen.
* Nächstes Paket: 2, Dashboard nach Richtung C (erledigt, siehe Abschnitt 16). Der Prompt "PLAN.md" in früheren Fassungen des Arbeitsstands war falsch, es gibt keine solche Datei. Seit dem 11.12.2026 gilt `PLAN.md` (siehe Abschnitt 17).

## 16. Stand Paket 2: Dashboard (11.12.2026)

* Startansicht der App ist jetzt `#heute`. Kopfleiste dunkel wie in Entwurf C, Menü: Heute, Reihen, Kalender, Prüfung.
* Je Lerngruppe des laufenden Schuljahrs eine Spalte in Fachfarbe: Unterrichtstage der Woche (oder des Tages) mit Ausfall, offenen Kalenderfragen und Verkürzung, nächste Stunde, laufende oder nächste geplante Reihe mit Stand ("Stunde 3 von 7") und Punkten für die Unterthemen, nächste Frist, Knopf "Reihe öffnen" (springt in die Reihenansicht auf die aktuelle Stunde).
* Hat eine Lerngruppe heute Unterricht, leuchtet ihre Spalte (Rahmen und Schein in Fachfarbe, Abzeichen "Heute · 1./2. Stunde"). In der Tagesansicht treten Gruppen ohne Unterricht an dem Tag zurück.
* Umschalter Woche und Tag, Pfeile blättern (Tag überspringt das Wochenende), Knopf "Heute" erscheint, sobald man weggeblättert hat. Samstag und Sonntag zeigen die nächste Woche.
* Fristenliste rechts (auf dem Handy unten) wie Entwurf A: Termine aus `faecher/<fach>/termine` ab heute und der nächste Ferienbeginn aus dem Kalender.
* Neue Funktionen in `src/core.js`: `heuteIso` (Ortszeit statt UTC), `plusTage`, `wocheVon`, `kw`, `tagGruppen`, `naechsterTag`, `stundenText`, `standImLauf`, `fristen`. 31 Tests in `test/core.test.mjs` (Aufruf `node --test test/core.test.mjs`, nicht `node --test test/`), Oberflächentest `test/ui.mjs` mit festem Datum über `window.__UO_HEUTE`.
* Daten am 11.12.2026 auf Leonarts Angabe direkt eingetragen (nicht über ein Fachprojekt): Wochenraster Englisch LK 11 (Mo nur A-Woche, Mi, Do jeweils 3./4. Stunde, immer 80-Minuten-Doppelstunden, also 40 je Stunde, von Leonart bestätigt, Turnusanker 02.11.2026, damit ist der 14.12. A-Woche), Religion GK 11 (Fr 1./2. Stunde, Unsicherheit entfernt), neue Lerngruppe `faecher/religion/lerngruppen/kl7-2026-27` "Klasse 7" (Do 7./8. Stunde).
* Geprüft in Chromium mit echten Datenbankinhalten (Stand 11.12.2026) bei 1280 und 400 px, ohne Webfont. Nicht auf iPad, Tafel-Laptop oder in der echten Seite mit Live-Datenbank angesehen.
* Auffällig in den Daten: Es gibt noch keine Termine, die Fristenliste zeigt nur die Weihnachtsferien. Der Kalender schreibt "Weihnachferien" (Tippfehler in der Quelle, nicht korrigiert). Die meisten Kalenderfragen der vergangenen Tage sind unbeantwortet und erscheinen in der Wochenansicht als "Frage offen".
* Bekannt und nicht behoben: Die übrigen Ansichten nutzen für "heute" weiter `toISOString` (UTC). Zwischen 0 und 1 Uhr (2 Uhr Sommerzeit) zeigen sie den Vortag.

### Nachtrag Paket 2: Rückmeldung von Leonart umgesetzt (11.12.2026)

* Karten stehen in der Reihenfolge, in der die Gruppen drankommen: wer heute (oder am gewählten Tag) Unterricht hat, steht vorne, dann nach nächstem Unterrichtstag und Stundennummer.
* Hat eine Gruppe heute Unterricht, zeigt die Karte statt der Woche die heutige Stunde mit Thema und Tagesziel. Sonst "Als Nächstes" und in der Wochenansicht "Danach diese Woche".
* "Zuletzt (laut Plan)": die zwei vorigen Stunden mit Thema. Abgeleitet: Der erste Unterrichtstag ab heute bekommt die Stunde an `lauf.position`, frühere Tage die Stunden davor (`UO.zuordnen`). Das stimmt nur, wenn ohne Ausfall nach Plan unterrichtet wurde. Beispiel für eine Abweichung: Der Grundkurs 11 hatte am 04.12. Klausur, angezeigt wird "Konstruktivismus". Paket 4 (Logbuch) ersetzt das für vergangene Tage durch das tatsächlich Gelaufene.
* Termine aus dem Schulkalender (Jahresplan) erscheinen nicht mehr in den Karten, auch nicht als "Frage offen". Nur Ausfälle (Ferien, Feiertage, als Ausfall beantwortete Fragen) nehmen Tage heraus. Die Fristenliste zeigt weiter den nächsten Ferienbeginn.
* Reihe kompakt: Titel als Link in die Reihenansicht, rechts "3/7" (oder "Skizze"), darunter ein Mini-Faden mit dem aktuellen Unterthema als Kapsel.
* Oberstufe: "Leistungskurs 11" und "Grundkurs 11" (`UO.kursName`), das Fach steht darüber.
* Ein Klick auf eine Stunde mit Thema öffnet die Stundenübersicht als Dialog: Tagesziel, Phasen mit Minuten und Sozialform, Aufträge mit Erwartungshorizont, Knopf "In der Reihe ansehen".
* 33 Tests in `test/core.test.mjs`, Oberflächentest erweitert (Reihenfolge, Dialog, Kursname).

### Nachtrag Paket 2: Kontraste (11.12.2026)

* Leonart: Schrift- und Hintergrundfarben schlecht lesbar. Gemessen mit `test/kontrast.cjs` (WCAG-Kontrast jedes sichtbaren Textes gegen seinen tatsächlichen Hintergrund, Ansichten Heute Woche/Tag, Dialog, Reihen, Kalender, Prüfung): vorher 217 Texte unter 4,5:1, kleinste Schrift 11,5 px.
* Ursachen: Abdimmen per `opacity` (Karten ohne Unterricht, vergangene Kalenderzeilen), Fachfarbe Gelb als Schriftfarbe auf Weiß (1,7:1 in der Reihenansicht), helles Grau `#5d5a60` in kleiner Schrift.
* Jetzt: 0 Texte unter 4,5:1, alle Texte mindestens 7:1, kleinste Schrift 13,6 px. Grundfarben `--text #141215`, `--muted #3f3b42`, `--line #c4bec7`, Seitengrund `#efedf0`. Kein Abdimmen per `opacity` mehr. Karten ohne Unterricht bekommen einen grauen Kopf mit Fachfarben-Streifen und dem Text "An diesem Tag kein Unterricht".
* Fachfarbe als Schrift nur noch in der dunklen Variante `--fd` bzw. `--fachdunkel` (bei hellen Farben 40 % Fachfarbe, 60 % Schwarz). Gelb bleibt Fläche, Rand und Füllung.
* Regel für alle weiteren Pakete: nach Änderungen an der Oberfläche `node test/kontrast.cjs <store.json>` laufen lassen, Ziel 7:1 für Text, nie unter 4,5:1. Kein `opacity` auf Text.
* Die Fristenliste behält die Ferien (Leonart: Weihnachtsferien gehören nicht zu den auszublendenden Jahresplanterminen).

## 17. Arbeitsprotokoll für alle Chats (11.12.2026)

* Befund: Neue Sitzungen starten vom Zweig `main`. Dort lag noch Handoff v2 vom Vormittag, der ganze Stand ab Paket 1 lag auf Arbeitszweigen (`claude/zen-cray-8hfnzm`, `claude/blissful-hypatia-wx1t6j`). Dazu kamen zwei Paketpläne in diesem Dokument (Abschnitt 11 und 14), zwei Abschnitte mit der Nummer 13, ein von Hand gepflegtes Arbeitsstand-Artifact und ein Startsatz, der auf eine nicht vorhandene Datei `PLAN.md` und auf Abschnittsnummern zeigte. Jeder Chat fand deshalb einen anderen Stand.
* Entscheidung: `main` ist der gemeinsame Stand. `PLAN.md` ist die einzige Quelle für das, was dran ist. `CLAUDE.md` enthält das Protokoll für Start und Ende jeder Sitzung, Claude Code lädt diese Datei automatisch. Das Arbeitsstand-Artifact wird mit `node tools/build-arbeitsstand.mjs` aus `PLAN.md` gebaut (Vorlage `arbeitsstand/vorlage.html`). Der Startsatz ist fest und enthält keine Abschnittsnummern.
* Abschnitte 11 und 12 sind durch Verweise auf `PLAN.md` ersetzt. Die doppelte 13 ist aufgelöst, die folgenden Abschnitte sind um eins weitergezählt.
* Die offenen Fragen aus dem alten Abschnitt 12 stehen jetzt in `PLAN.md`. Nicht übernommen, weil inzwischen beantwortet oder überholt: Jahresplan-Vorlagen, Claude Code mit Artifact-Werkzeugen (in der Cloud ja, auf dem PC ungeprüft), mehrere Klassen je Jahrgang (steckt in der Frage zu Religion 7), Kalenderereignisse Jahrgängen zuordnen (über die Fragekarten gelöst, Abschnitt 12c).

## Paket 4: Katalog mit Filter und Logbuch (11.12.2026)

* Auf Leonarts Wunsch vor Paket 3 gebaut. Paket 3 bleibt in `PLAN.md` unter "Als Nächstes".
* Neue Ansicht `#katalog` (Menü: Heute, Katalog, Reihen, Kalender, Prüfung). Karteikarten nach Entwurf C: Fachfarbe als Fläche, Titel, Jahrgang, Reife, Zahl der Unterthemen, "x von y Stunden ausgearbeitet", Läufe mit Lerngruppe, Schuljahr und Status. Klick öffnet die Reihe in der Reihenansicht. Filter als Knöpfe für Fach und Jahrgang, beide kombinierbar, Zähler "1 von 2 Reihen".
* Reife: aus `reife` im Reihendokument (`skizze`, `rahmen`, `voll`, Anzeige "Skizze", "Rahmen", "Ausgearbeitet"). Fehlt das Feld, leitet `UO.reifeVon` sie ab: ohne Unterthemen Skizze, mit Unterthemen Rahmen. "Ausgearbeitet" zählt Stunden, deren Dokument mindestens eine Phase hat (`UO.ausgearbeitet`). Ob das streng genug ist, steht als Frage in `PLAN.md`.
* "Neue Reihe" legt `faecher/<fach>/reihen/<id>` als Skizze an (`UO.neueReihe`: leere Ziele, Unterthemen und Stunden, `quelle: "Katalog der App"`). Die ID kommt aus dem Titel (`UO.reiheId`, Umlaute aufgelöst, bei Kollision `-2`). Die App lehnt einen gleichen Titel im selben Fach ab (die Prüfansicht meldet Dubletten ohnehin) und überschreibt nie ein vorhandenes Dokument. Unterthemen und Stunden schreibt weiter das Fachprojekt.
* Logbuch: `faecher/<fach>/laeufe/<laufId>/stunden/<datum>` mit `{ schemaVersion: 2, datum, stundeId | ausgefallen: true, notiz? }` (das Modell aus Abschnitt 6, ohne `auftraege` und `abweichungen`, die kommen mit dem Abhaken). Ein Dokument je Tag, auch bei Doppelstunden. Felder, die die App nicht kennt, bleiben beim Ändern erhalten. Geschrieben wird im Stundendialog (Klick auf eine vergangene Stunde im Dashboard): Stunde wählen oder "Unterricht ist ausgefallen", Notiz, Speichern. "Eintrag löschen" geht zurück zu "laut Plan". `UO.pruefeLogbuch` und die Prüfansicht kennen die Dokumente.
* `UO.zuordnen(tage, heute, stand, logbuch, liste)`: Das Logbuch hat Vorrang vor dem Plan, die übrigen Tage behalten ihre Plan-Zuordnung (der Anker "erster Tag ab heute bekommt `position`" ist unverändert). Jeder Tag trägt `log`: `gelaufen`, `ausgefallen`, `unbekannt` oder `null` (laut Plan). Im Dashboard steht jetzt "Zuletzt" mit dem Zusatz "laut Plan", "gelaufen" oder "ausgefallen" je Tag, ältere Tage bis zu acht in einem aufklappbaren Block ("Ältere Tage"), nur ab `lauf.start`.
* Bekannt und nicht gelöst: Das Logbuch ändert `lauf.position` nicht. Wer eine Stunde als gelaufen einträgt, ohne dass das Projekt die Position nachführt, sieht für heute und später weiter die Plan-Zuordnung. Tage, die noch vor "Ältere Tage" liegen (mehr als acht eingetragene oder zugeordnete), sind in der Oberfläche nicht erreichbar.
* Datenbank: `claude.use("db")` bietet laut Plattformbeschreibung `get`, `set`, `update`, `delete` auf Dokumenten. Die App nutzt `get`, `set` und `delete`. Der Löschweg lief nur gegen die Attrappe im Oberflächentest, nicht gegen die echte Datenbank.
* Geprüft: 39 Tests in `test/core.test.mjs` (einer davon übersprungen, braucht `.daten/`), Oberflächentest `test/ui.mjs` gegen Attrappe (Katalog, Filter, Anlegen, Dublette, Logbuch eintragen, ändern, Ausfall, löschen, unbekannte Stunde, 1280 und 400 px), Kontrastprüfung mit Fixture-Daten und gelbem Zweitfach: alle Texte mindestens 7:1, kleinste Schrift 14 px. `test/kontrast.cjs` kennt jetzt Katalog, Filter, Anlegen-Dialog und Logbuch. Die Dialogstunde lässt sich mit der Umgebungsvariable `DIALOG` umstellen, wenn der Store nicht die echten Daten enthält.
* Nicht geprüft: echte Datenbank (kein `.daten/store.json`, nur Fixtures), iPad, Tafel-Laptop, Webfont. Schreiben und Löschen im Logbuch und das Anlegen einer Reihe sind in der echten Seite noch nicht ausprobiert.

## Reihenlogik und Baukasten (Entscheidungen vom 11.12.2026, Konzept, noch kein Code)

Gespräch mit Leonart am Beispiel Religion GK 11, Reihe "Wirklichkeit und Wahrheit". Alles hier ist beschlossen oder als Vorschlag gekennzeichnet. Geprüft ist nichts außer dem Lesen der Datenbank.

**Stand der Reihe (Angaben von Leonart, 11.12.2026):** Stunde 1 und 2 (Kleist, Platon, Matrix; Roth) liefen. Roth lief zwei Wochen vor der Klausur am 04.12., also vermutlich am 20.11. Eine Woche vor der Klausur (27.11.) fiel der Unterricht aus, Hausaufgabe war Konstruktivismus. Am 11.12. fiel der Unterricht wegen Krankheit aus. Stunde 3 ist noch nicht gelaufen, `position` auf `s03` stimmt. Die Daten sind abgeleitet und nicht ins Logbuch geschrieben. Das Projekt nennt in einer Notiz den 24.11.

**Gliederung:** Es bleibt bei 7 Stunden. Die Reihe hat im Projekt Gliederungen mit 7, 8 und 14 bis 16 Stunden, Leonart startet mit 7.

**Unterthema = Leitfrage.** In allen Reihen bekommt jedes Unterthema eine kurze Leitfrage, zum Beispiel "Wie nehmen wir die Welt wahr?". Die Leitfragen sollen insgesamt kürzer und prägnanter sein als die bisherigen Titel. Stunden sind in einem Unterthema verankert, mehrere Stunden pro Unterthema sind der Normalfall. Ein Unterthema je Stunde ist ausdrücklich nicht gewollt. Das Modell trägt das schon (`unterthemaId` an der Stunde). Neu ist nur `unterthemen[].leitfrage`. Der Rote Faden zeigt Unterthemen, der Füllstand zählt alle Aufträge aller Stunden darunter.

Entwurf (Vorschlag von Claude, Schnitt entscheidet Leonart in der gemeinsamen Planung, Stunden-IDs und Läufe bleiben):

| Leitfrage | Stunden |
| --- | --- |
| Wie nehmen wir wahr? | s01 Kleist, Platon, Matrix; s02 Roth |
| Was weiß die Naturwissenschaft? | s03 |
| Glaube oder Wissen? | s04 Glaube und Wissen; s05 Mythos und Logos |
| Woher kommt die Welt? | s06 Schöpfung und Evolution; s07 Kreationismus und Intelligent Design |

**Auftragsebene:** `ebene` 1 ist Pflicht, 2 ist Vertiefung (`prompts/00-projektanweisung.md`, Zeile 66). Leonart erinnert die Festlegung nicht. Ob sie bleibt, ist offen. Die App wertet sie bisher nicht aus.

**Baukasten (Idee von Leonart, Entscheidungen im Gespräch):**
* Geplantes wird nie einfach gelöscht. Löschen gibt es nur als Archivieren, jederzeit zurückholbar.
* Der Baustein ist die Phase (mit Aufträgen, Erwartungshorizont, Folien, Material). Eine Stunde besteht aus Plätzen, an jedem Platz liegen Varianten, eine ist aktiv. Wiederholt Leonart die Stunde später, wählt er aus Varianten, auch aus solchen, die er schon genutzt hat.
* Das Logbuch merkt sich die genutzte Variante je Lauf und Tag. Die App zeigt Wiederholung an, zum Beispiel "mit dem LK am 20.11. genutzt".
* Ändert Leonart oder ein Projekt eine Phase, entsteht eine neue Fassung. Die alte bleibt als Variante erhalten. Das ersetzt Regel 2 der Projektanweisung, die bisher vorhandene IDs behält und überschreibt.
* Varianten liegen als eigene Dokumente, nicht in der Stunde. Grund sind die Plattformgrenzen aus Abschnitt 3: 256 KiB je Dokument, 25.000 Dokumente, 100 MB gesamt (Stand der Plattformbeschreibung vom 11.12.2026, vor dem Bau neu nachsehen).
* Noch nicht entschieden: genaue Dokumentstruktur (Pfad, Verweis vom Platz auf die Varianten), ob einzelne Aufträge innerhalb einer Phase tauschbar sein sollen, wie die vorhandenen Stunden s01 bis s03 in das neue Modell übernommen werden, wie ein Projekt eine Variante schreibt, und die Reihenfolge der Anzeige.

**Reihenfolge:** Erst die Leitfragen (Paket 4a, klein, ändern nur das Reihendokument), danach das Baukasten-Modell (Paket 4b). Begründung: Beide Änderungen fassen verschiedene Dokumente an, und das Baukasten-Konzept braucht noch Entscheidungen von Leonart, bevor Code entsteht. Das ist eine Empfehlung von Claude, Leonart hat sie freigegeben ("was du für sinnvoller erachtest").

### Nachtrag: Logbuch Reli GK 11 und Fehler in `UO.zuordnen` (11.12.2026)

* Auf Leonarts Wort in die echte Datenbank geschrieben, unter `faecher/religion/laeufe/gk11-2026-27-wirklichkeit-und-wahrheit/stunden/<datum>`: 2026-11-20 `s02` (von Leonart am 11.12.2026 bestätigt, die Projektnotiz nennt den 24.11.), 2026-11-27 ausgefallen (Hausaufgabe, abgeleitet), 2026-12-04 ausgefallen (Klausur), 2026-12-11 ausgefallen (Krankheit). Das Datum von s01 ist unbekannt und steht nicht drin. `position` blieb auf `s03`.
* Fehler gefunden und behoben: Ein Tag mit Logbuch-Eintrag verbrauchte weiter eine Plan-Stunde. Mit dem Eintrag vom 11.12. hätte der 18.12. s04 statt s03 gezeigt. Jetzt verbrauchen Tage mit Eintrag keine Plan-Stunde, der Anker (erster freier Tag ab heute bekommt `position`) zählt nur Tage ohne Eintrag. Zwei neue Tests belegen es.
* Bekannt und weiter offen: Trägt jemand eine gelaufene Stunde ein (zum Beispiel s03 am 18.12.), schreibt die App `lauf.position` nicht fort. Der Plan zeigt für den folgenden Tag dann wieder s03, bis das Projekt die Position nachführt. Das ist die Frage aus Paket 4 in `PLAN.md`.
* Die Korrektur ist auf `main`, aber nicht veröffentlicht: Die parallele Sitzung (Zweig `claude/compassionate-brahmagupta-aclh0a`, Paket 3a) hat die App mit ihrem Stand veröffentlicht, und ein Veröffentlichen von hier hätte ihn überschrieben. Wer als Zweites nach `main` mergt, veröffentlicht die App.

## Tafelfolie: Gestaltungsregeln (Gedanken von Leonart, 11.12.2026)

Notiert aus dem Chat, während Leonart in der Tafelansicht arbeitete. Sie ergänzen Abschnitt 5 und ersetzen dort, wo sie widersprechen, die ältere Festlegung. Entscheidungen von Leonart sind Regeln, Vorschläge von Claude sind als solche gekennzeichnet. Noch nichts gebaut oder geprüft. Umgesetzt wird es mit Paket 5.

**Haltung:** Freundlich, professionell und ernstzunehmend, nicht verspielt, nicht kitschig, nicht überladen, nicht martialisch. Klar, auf den Punkt, übersichtlich, strukturiert. Alles hat seinen Platz. Die Formatierung passt zum Anlass und wiederholt sich, damit sie wiedererkennbar ist.

**Aufbau einer Folie, von oben nach unten:**
1. Das Thema des Tages als kleiner Titel ganz oben.
2. Darunter der Titel der Folie.
3. Darunter die Aufgaben.
4. Das Tagesziel ist sichtbar. Auf welchen Folien, steht als Frage in `PLAN.md`.
5. Fußzeile: der Rote Faden.

**Roter Faden (Klarstellung):** Es soll immer klar sein, welcher gesamten Frage wir gerade nachgehen. Gemeint ist die Leitfrage des aktuellen Unterthemas, gezeigt in einer Fußzeile. Die Kapselreihe mit Füllstand aus Abschnitt 5 bleibt als Vorschlag stehen, ob sie zusätzlich in die Fußzeile kommt, ist offen.

**Fach und Akzente:** Das Fach zeigt sich nur über die Farbe. Alle Akzente leiten sich aus der Fachfarbe ab.

**Schrift:** Ästhetisch, nicht drückend, insgesamt freundlich. Die Festlegung aus Abschnitt 5 (Titel Georgia, fett, Kapitälchen) wirkt auf Leonart zu schwer. Vorschlag von Claude, nicht entschieden: Muster mit leichterem Titel (nicht fett, normale Groß- und Kleinschreibung) neben dem alten, dazu Source Sans 3 im Text, wie bisher. Eine weichere Serifenschrift könnte Source Serif 4 sein. Dass sie existiert und unter freier Lizenz steht, ist von Claude nicht geprüft und muss vor der Nutzung in den Quellen des Anbieters verifiziert werden. Leonart entscheidet an Mustern, nicht an Namen.

**Aufgaben:**
* Aufgabenstellungen sind nummeriert.
* Unterpunkte sind wählbar als Bullet Points, a. b. c. oder I. II. III. Das Modell braucht dafür Unterpunkte mit einem Stil je Aufgabe. Der Stand heute (`auftraege[].ebene`, Pflicht oder Vertiefung) deckt das nicht ab.
* Reihenfolge in der Zeile: Symbol, Nummer, Aufgabe. Das Symbol steht immer vor der Nummer. (Die ältere Festlegung "nur wo nötig" in Abschnitt 5 ist damit zu klären.)

**Reihensymbol (Idee von Leonart):** Ein Symbol zeigt die Zugehörigkeit zur Einheit. Es kann über mehrere Stunden wachsen: Je mehr bearbeitet ist, desto fertiger wird das Symbol oder Bild. Das passt zum Roten Faden, dass Dinge verfolgt und fertiggestellt werden. Gedanke von Claude: Fortschritt als Anteil der erledigten Aufträge der Reihe, dieselbe Rechnung wie der Füllstand der Kapsel (`UO.faden`), nur über die ganze Reihe. Als Linienbild in Fachfarbe in einzelnen Etappen wirkt es ruhiger als ein gezeichnetes Bild. Das ist ein Vorschlag, weil "nicht verspielt" und "wächst" in Spannung stehen. Offene Fragen dazu stehen in `PLAN.md`.

**Folgen für Daten und Pakete:**
* Paket 4a (Leitfragen) kommt vor Paket 5, weil die Fußzeile die Leitfrage braucht.
* Neue Felder, noch nicht entschieden: Unterpunkte je Aufgabe mit Stil, ein Symbol je Reihe.
* Paket 5 beginnt mit zwei bis drei Mustern (wie die Layoutentwürfe aus Paket 1), Leonart wählt, dann folgt der Renderer.

## Paket 5a: Tafelfolie, Muster zur Auswahl (11.12.2026)

Anlass: Leonart wollte seine Gestaltungsgedanken (Abschnitt "Tafelfolie: Gestaltungsregeln") sehen, nicht lesen.

- Gebaut: `entwuerfe/tafel-vorlage.html` (Quelle), `tools/build-tafelmuster.mjs` (setzt das Symbol-Sprite ein), Ergebnis `entwuerfe/tafel.html`. Drei Richtungen, je Religion (Stunde s02 "Konstruktivismus ordnen") und Englisch (Stunde s03, Phase p3): A Leise (Serif normal, a) b) c), Ring), B Karten (Sans halbfett, Nummern im Kreis, Fußzeile mit Leitfrage und Kapselreihe, Weg), C Spalte (Fraunces, I. II. III., Fachfarbenstreifen als Fußzeile, Pflanze).
- Leitfragen, Datum, Fortschritt und Kapselnamen auf den Mustern sind Beispiele, nicht Daten aus der Datenbank.
- Geprüft: nur Screenshots in Chromium, 1320 px, Scale 2, Schriften lokal aus @fontsource (Source Sans 3, Source Serif 4, Fraunces). Lizenzen laut npm-Angabe OFL, vor Weitergabe verifizieren. Georgia fehlt auf dem Rechner, die "bisherige schwere Art" ist mit Source Serif 4 fett in Kapitälchen nur nachgestellt.
- Nicht geprüft: Kontrast der Muster, Tafel-Laptop, iPad, Projektor.
- Befund aus den Bildern: Das Weg-Symbol ist in der Fußzeile klein, die Pflanze wirkt bei 2 von 7 am besten, der Ring ist am ruhigsten.

Entscheidung zu Paket 5a (11.12.2026, vorläufig): Leonart hat Richtung A (Leise) und das Reihensymbol Ring festhalten lassen ("a kannst du erstmal festhalten, ring ist gut"). Schrift, Unterpunkt-Stil und Fußzeile hat er nicht einzeln benannt. Wir nehmen die Werte aus Muster A (Source Serif 4 normal, a) b) c), Fußzeile mit Leitfrage) als Arbeitsstand, bis er etwas anderes sagt.

## Paket 3a: Stundenkarten, Farben, Prompt-Seite (11.12.2026)

* Auf Leonarts Wunsch vor Paket 3 gebaut. Auslöser: Die Stundenübersicht (Klick auf eine Stunde im Dashboard) war eine Liste. Gewünscht waren Karten mit klaren Phasen, Zeitbedarf, Erwartungshorizont daneben, Material und einer Zusammenfassung der Sozialformen.
* Stundenkarten: je Phase eine Karte mit Nummer, Phasenart als Überschrift (der Titel der Phase steht darunter), Minuten und Zeitfenster, Sozialform als Marke. Je Auftrag eine Zeile mit zwei Spalten, links Auftrag, rechts Erwartungshorizont (schmal: untereinander). Oben eine Zeitleiste, deren Breite den Phasenminuten folgt, und die Summe je Sozialform ("Plenum 20 min"). Material steht oben gesammelt und je Phase. Differenzierung, Vertiefung, Gedanken und Notiz liegen in einem aufklappbaren Block je Phase.
* Neues optionales Feld `phasentyp` je Phase (`einstieg`, `erarbeitung`, `sicherung`, `vertiefung`, `transfer`, `abschluss`), dazu die Hilfen `UO.phasenTyp`, `UO.sozialSumme`, `UO.materialListe`. Die App leitet die Phasenart nicht aus dem Titel ab. Fehlt `phasentyp`, steht der Titel der Phase als Überschrift. Ein unbekannter Wert ist in der Prüfung eine Warnung. `material` als Liste von Texten wird geprüft. Beides steht in der Projektanweisung (`prompts/00`). Die vorhandenen Stunden in der echten Datenbank haben das Feld noch nicht, dafür gibt es den Prompt "Phasen ergänzen".
* Farben: `.knopf` nimmt die dunkle Variante der Fachfarbe (`--fachdunkel`), sonst Schwarz. Sozialformen haben feste Farben (Plenum blau, Einzelarbeit grün, Partnerarbeit orange, Gruppenarbeit türkis, ohne Angabe grau). Die Farbe sitzt auf Rand, Markierung und Zeitleiste, der Text bleibt dunkel auf hellem Grund. Ich habe nicht nachfragen können, welche Farben Leonart genau als "funktioniert nicht" gesehen hat. Vermutung: schwarze Knöpfe statt Fachfarbe und eine Verlaufsskizze ohne Farben. Das steht als Frage in `PLAN.md`.
* Prompt-Seite `#prompts`: kein Menüpunkt. Erreichbar über die Adresse mit `#prompts` oder durch doppelten Klick auf den Titel "Unterrichtsorganizer". Lerngruppe wählen, Karte "Kopieren". Der Prompt ist mit Fach-ID, Lerngruppe, Schuljahr, Reihe und Lauf ausgefüllt. Sechs Prompts: Projekt einrichten (der Basistext aus `prompts/00`, beim Bau eingesetzt), Einheit planen, Verlauf abgleichen, Phasen ergänzen, Stunde nachbereiten, Termine eintragen. Die Texte stehen in `src/app.html` (`PROMPTS`), der Basistext wird von `tools/build.mjs` aus `prompts/00-projektanweisung.md` eingesetzt.
* Verlauf abgleichen: Der Prompt lässt das Projekt Tag für Tag mit Leonart durchgehen, was wirklich lief, und schreibt danach Logbuch-Dokumente und die Position im Lauf. Er schreibt nichts, bevor Leonart "fertig" sagt. Das schließt die bekannte Lücke aus Paket 4 (Logbuch ändert `lauf.position` nicht) nur über das Projekt, nicht in der App.
* Geprüft: 41 Tests in `test/core.test.mjs`, Oberflächentest `test/ui.mjs` gegen Attrappe (Stundenkarten mit Phasenart und Material, Zeitband, Prompt-Seite kopiert den ausgefüllten Prompt, doppelter Klick auf den Titel), Kontrast mit Fixture-Daten: alle Texte mindestens 7:1, kleinste Schrift 14,08 px (zwei Stellen von 0,85 auf 0,88 rem angehoben).
* Nicht geprüft: echte Daten (kein `.daten/store.json`), Kopieren in die Zwischenablage in der echten Seite (die Seite läuft im Rahmen von claude.ai, `navigator.clipboard` kann dort gesperrt sein, dann greift der Ausweg über ein Textfeld, auch der ist ungeprüft), Aufruf der Adresse mit `#prompts` von außen (ob der Rahmen den Fragmentteil weitergibt, ist ungeprüft), iPad, Tafel-Laptop.

## Paket 6: Editor mit Drag and Drop (12.12.2026)

* Auf Leonarts Wunsch vor Paket 5a gebaut ("Abweichend vom Plan: Paket 6").
* Entscheidungen von Leonart vor dem Bau (12.12.2026): eigene Ansicht "Editor"; rechts die Stundenkarten als Vorschau, keine Folie (die Live-Folie hängt am Renderer aus Paket 5); umsortierbar sind Phasen, Aufträge auch zwischen Phasen, Stunden in der Reihe und in ein anderes Unterthema; Speichern überschreibt, sichert aber vorher die alte Fassung.
* Sicherung: Vor jedem Schreiben legt die App das bisherige Dokument ab, als `{ schemaVersion: 2, gesichert, grund: "Editor der App", dokument }` unter `faecher/<fach>/reihen/<reiheId>/stunden/<stundeId>/fassungen/<zeit>` und für die Reihenfolge unter `faecher/<fach>/reihen/<reiheId>/fassungen/<zeit>`. `<zeit>` ist der ISO-Zeitpunkt mit `-` statt `:` und `.` (`UO.fassungsId`), sortierbar. Der Editor zeigt die Fassungen einer Stunde ("Frühere Fassungen") und lädt eine davon in den Entwurf. Das ist bewusst die Vorstufe zum Baukasten (4b): Dort werden Varianten je Phase gebraucht, hier ist es nur die ganze Stunde. Das Datenmodell in Abschnitt 6 kennt `fassungen` noch nicht, die Prüfansicht liest sie nicht.
* Reihenfolge der Stunden: Der Editor schreibt `reihe.stunden` neu (Unterthemen in ihrer Reihenfolge, darin die Stunden, nicht zuordenbare Stunden hinten, `UO.ordneStunden`) und hängt einen Eintrag an `reihe.aenderungen` an. Wandert eine Stunde in ein anderes Unterthema, ändert sich ihr `unterthemaId`. Läufe zeigen auf Stunden-IDs, sie bleiben gültig. Was nach einer Umordnung "die nächste Stunde" ist, folgt der neuen Reihenfolge.
* Entwurf: Alle Änderungen bleiben bis "Speichern" im Speicher der Seite, über Ansichtswechsel hinweg, aber nicht über ein Neuladen (die Seite warnt beim Verlassen). "Geändert" wird nach Bereinigung verglichen (`UO.bereinigeStunde`: Zahlen aus Feldern, Leerzeichen, leere optionale Felder entfernt). Felder, die der Editor nicht kennt (`symbole`, `folien`, `diskussionsfragen`, `unsicher` usw.), bleiben unverändert erhalten. Material, das keine Textliste ist, zeigt der Editor nur als Hinweis und lässt es stehen.
* Konflikt: Beim Speichern liest die App jedes Dokument neu. Weicht es vom Stand ab, mit dem der Entwurf begann (Vergleich unabhängig von der Schlüsselreihenfolge, `UO.gleich`), schreibt sie es nicht und bietet "Trotzdem speichern" (die fremde Fassung wird dann gesichert) oder "Meine Änderung verwerfen". Die App nutzt dafür kein `ifVersion`, weil ich nicht geprüft habe, ob `claude.use("db")` im Browser das anbietet. Zwischen Lesen und Schreiben bleibt ein kurzes Fenster.
* Pflichtfelder: Gesperrt wird nur bei Fehlern aus `UO.pruefeStunde`, die durch die Bearbeitung neu entstehen (`UO.neueFehler`, gezählt je Meldung). Befund: In Religion `wirklichkeit-und-wahrheit` s01 bis s03 sind Auftrags-IDs nur je Phase eindeutig (a1 in jeder Phase). Die Prüfung meldet das als Fehler. Ohne diese Regel hätte der Editor jede Religionsstunde am Speichern gehindert. Der Editor zeigt solche vorhandenen Fehler als Hinweis. Frage an Leonart in `PLAN.md`. Neue Phasen und Aufträge bekommen IDs, die in der ganzen Stunde frei sind (`UO.neueId`, `p<n>`, `a<n>`).
* Ziehen: eigene Umsetzung mit Pointer Events (kein HTML5-Drag and Drop, das auf Touch nicht geht). Griff mit `touch-action: none`, Ablagelinie, Bildlauf am Fensterrand. Ohne Ziehen: Griff anwählen, Pfeiltaste hoch oder runter; Aufträge und Stunden wechseln am Rand in die Nachbarphase bzw. das Nachbarunterthema. Während des Ziehens wartet das Neuzeichnen nach Datenbankmeldungen.
* Neu in `core.js`: `verschiebe`, `neueId`, `neuePhase`, `neuerAuftrag`, `verschiebeAuftrag`, `ordneStunden`, `fassungsId`, `fassung`, `bereinigeStunde`, `phasenMinuten`, `gleich`, `stabil`, `pfadText`, `neueFehler`. In `app.html` ist der Kartenbau des Stundendialogs als `stundenKarten(s)` herausgelöst und wird von Dialog und Editor genutzt. `render()` stellt jetzt auch die Cursorposition im fokussierten Feld wieder her. Die Liste im Editor ist ein `nav` und brauchte `display:block`, weil die Kopfnavigation alle `nav` als Flex setzt.
* Projektanweisung (`prompts/00`): neuer Absatz "EDITOR DER APP": vor jeder Änderung neu lesen, `fassungen` nur lesen, dort nichts schreiben. Die Fachprojekte brauchen den neuen Text erst, wenn Leonart sie neu einrichtet (Prompt-Seite, "Projekt einrichten").
* Geprüft: 50 Tests in `test/core.test.mjs` (einer übersprungen), Oberflächentest `test/ui.mjs` gegen Attrappe (Tippen mit Vorschau, Auftrag per Maus in andere Phase, Phase per Pfeiltaste mit Fokus, Rückgängig, Pflichtfeldmeldung, Stunde per Maus in anderes Unterthema, Speichern mit Sicherung von Stunde und Reihe, unbekannte Felder bleiben, keine Dokument-ID im Inhalt, Konflikt und "Trotzdem speichern", 400 px, Weg aus dem Stundendialog). Mit echten Daten (`.daten/store.json`, am 12.12.2026 frisch gezogen, 40 Dokumente) gegen Attrappe: Religion s03 Tagesziel ändern, Phase verschieben, speichern; geschrieben wurden genau Sicherung und Stunde, sonst keine Änderung am Dokument. Ziehen mit simuliertem Finger (Chromium, CDP-Touch, Skript nur im Arbeitsordner, nicht im Repo). Kontrast mit Fixture und echten Daten: alle Texte mindestens 7:1, kleinste Schrift 14,08 px; `test/kontrast.cjs` kennt jetzt drei Editor-Fälle (mit echten Daten `KFACH=englisch` setzen, sonst bricht der Filterfall ab).
* Nicht geprüft: Schreiben in die echte Datenbank (nur Attrappe), ob die echte Datenbank Dokumente unter `.../stunden/<id>/fassungen/` annimmt (die Regeln sind die Standardregeln, also vermutlich ja), Speichern einer großen Reihe nahe 256 KiB, iPad und Tafel-Laptop mit echtem Finger, Safari, Webfont.

## Paket 4a: Leitfragen je Unterthema (12.12.2026)

* Auf Leonarts Wunsch vor Paket 5a gebaut ("Abweichend vom Plan: Paket 4a"). Grundlage ist der Abschnitt "Reihenlogik und Baukasten". Der Verweis "Abschnitt Paket 4a" in der alten Paketliste zeigte auf keinen Abschnitt, gemeint war dieser.
* Entscheidungen von Leonart vor dem Bau (12.12.2026): Leitfragen schreiben App-Editor und Fachprojekt. "Leitfrage ist der neue Untertitel. Wo das im Hintergrund ist wird sich zeigen. Manchmal ist es vielleicht auch keine Frage." Gelesen als: Die Leitfrage ist der Name des Unterthemas in der Oberfläche, der Titel bleibt im Dokument als Rückfall. Der Entwurf für Religion wird so übernommen. Anzeige erst einmal überall ("Mach mal alle und wir entscheiden dann ob es überall nötig ist").
* Datenmodell: `unterthemen[]` bekommt `leitfrage` (Text). Ein Unterthema braucht `leitfrage` oder `titel` (vorher war `titel` Pflicht). Fehlt die Leitfrage, ist das eine Warnung. Neu ist `unterthemenArchiv[]` in der Reihe: Unterthemen, die nicht mehr gebraucht werden, wandern dorthin, ihre IDs bleiben vergeben (`UO.neuesUnterthema` zählt sie mit). Eine ID darf nicht zugleich aktiv und im Archiv sein. Das Modell in Abschnitt 6 ist damit überholt, maßgeblich ist `prompts/00-projektanweisung.md`.
* Anzeige über `UO.utName(u)` (Leitfrage, sonst Titel, sonst ID). Geändert: Lernweg in der Reihenansicht (Leitfrage als Überschrift, Titel klein darunter), Folie "Wo sind wir?", Beschriftungen des Roten Fadens (der Kurzname bleibt in der Kapsel), Dashboard-Karte (Leitfrage des aktuellen Unterthemas unter dem Mini-Faden, nur wenn eine Leitfrage eingetragen ist), Stundendialog (Zeile über dem Stundentitel), Katalog (nummerierte Liste der Leitfragen auf der Karteikarte), Editor (Überschriften der Stundenliste, Auswahl "Unterthema"). `UO.faden` gibt `leitfrage` je Punkt mit.
* Editor: Knopf "Unterthemen und Leitfragen bearbeiten" über der Stundenliste schaltet die Mitte um. Je Unterthema Leitfrage, Titel (Hintergrund), Kurzname (Roter Faden), Zahl der Stunden, "Ins Archiv" (gesperrt, solange Stunden daran hängen). Umordnen per Ziehen oder Pfeiltasten, die Reihenfolge der Stunden in `reihe.stunden` folgt den Unterthemen. "+ Unterthema" legt eins mit freier ID im vorhandenen Format an (`u01` -> `u08`, `UO.neueId` übernimmt jetzt führende Nullen). Archiv mit "Zurückholen". Rechts die Folie "Wo sind wir?" aus dem Entwurf. Die Folie skaliert mit der Spalte, ihre kleinste Schrift (Datum) liegt bei rund 7,6 px. Das ist eine Vorschau, keine Leseschrift.
* Der Entwurf der Reihe im Editor ist jetzt das ganze Reihendokument (`ed.rd`), nicht nur die Reihenfolge. Konflikt wird gegen das ganze Dokument geprüft. Gesperrt wird nur bei neuen Fehlern (`UO.neueFehler` mit `UO.pruefeReihe`). Der Eintrag in `aenderungen` nennt, was geändert ist ("Unterthemen", "Reihenfolge der Stunden" oder beides).
* Fehler aus Paket 6 gefunden und behoben: Felder mit `onchange` zeichneten die ganze Ansicht neu. Wer tippte und sofort auf einen Knopf klickte (zum Beispiel "+ Phase"), verlor den Klick, weil der Knopf zwischen Drücken und Loslassen ersetzt wurde. Jetzt führt der Editor Stundentitel in der Liste, Phasenkopf, Sozialformfarbe und Unterthemen-Namen gezielt nach, ohne neu zu zeichnen. Ein Test hält das fest.
* Echte Datenbank, Religion `wirklichkeit-und-wahrheit` (auf Leonarts Wort, mit `ifVersion`, ein Aufruf mit acht Dokumenten, alles oder nichts): Reihe v2 -> v3 mit vier Unterthemen und Leitfragen u01 "Wie nehmen wir wahr?" (s01, s02), u03 "Was weiß die Naturwissenschaft?" (s03), u04 "Glaube oder Wissen?" (s04, s05), u06 "Woher kommt die Welt?" (s06, s07). u02, u05, u07 im Archiv, Titel und Kurznamen unverändert, Eintrag in `aenderungen`. s02 -> u01, s05 -> u04, s07 -> u06. Vorher gesichert unter `.../fassungen/2026-12-12T08-22-04-276Z` (Reihe, s02, s05, s07), im selben Format wie der Editor. Zurückgelesen und verglichen: stimmt. Lauf, Position (s03) und Logbuch sind nicht berührt. Damit ist auch belegt, dass die Datenbank Dokumente unter `.../stunden/<id>/fassungen/` annimmt, zumindest über die Artifact-Werkzeuge. Ob das Schreiben aus der Seite selbst (`claude.use("db")`) geht, ist weiter nur gegen die Attrappe geprüft.
* Befund: Die Reihe enthält sechs Einträge in `unsicher[]` mit `feld`, `grund`, `stand` statt `text`. `UO.pruefeReihe` meldet sie als Fehler. Nicht geändert, Frage in `PLAN.md`.
* Projektanweisung (`prompts/00`): `leitfrage` im Modell, Regeln zu Leitfrage, Titel als Rückfall, mehrere Stunden je Unterthema, Archiv statt Löschen. Prompt "Einheit planen" fragt nach Unterthemen mit je einer Leitfrage. Die Fachprojekte brauchen den neuen Text erst nach "Projekt einrichten" auf der Prompt-Seite.
* Geprüft: 56 Tests in `test/core.test.mjs` (einer übersprungen), Oberflächentest gegen Attrappe (Leitfragen in Reihenansicht, Folie, Dashboard, Stundendialog, Katalog; Unterthemen bearbeiten, neues Unterthema ohne Kurzname sperrt, Archiv und Zurückholen, Umordnen per Pfeiltaste mit Fokus, Speichern mit Sicherung, Prüfung ohne Fehler; Tippen und sofort klicken). Mit echten Daten nach der Umgliederung in Chromium: Dashboard (GK 11 zeigt 3/7, Kapsel "Naturwissenschaft", darunter "Was weiß die Naturwissenschaft?"), Katalog, Reihenansicht. Kontrast mit Fixture und echten Daten: alle Texte mindestens 7:1, zwei neue Fälle in `test/kontrast.cjs`.
* Nicht geprüft: iPad, Tafel-Laptop, echter Finger, Speichern aus der Seite in die echte Datenbank.

### Nachtrag Paket 4a: Fachprojekte erst am Ende (12.12.2026)

* Entscheidung von Leonart: Leitfragen für Englisch, Kurznamen der Reli-Unterthemen und die Datenbefunde (Auftrags-IDs nur je Phase eindeutig, `unsicher[]` mit `feld` statt `text`) werden nicht jetzt einzeln geklärt. "Am Ende, wenn wir hier soweit sind und hier die klare Struktur haben, wie das dann aussieht, dann müssen die Projekte entsprechend darauf getrimmt werden, angewiesen werden, dass sie die Struktur übernehmen und sie weitergeben." Dafür steht Paket 12 in `PLAN.md`. Die vier offenen Fragen dazu sind dort als Punkte aufgegangen.
* Folge für Code-Sitzungen bis dahin: Änderungen an der Struktur gehen nach `prompts/00-projektanweisung.md`. Die Fachprojekte werden nicht nach jedem Paket neu eingerichtet.

## Paket 5a: Stand der Rückfrage (12.12.2026)

Sitzung zu Paket 5a ohne Bau. Geprüft: `node --test test/core.test.mjs` (56 bestanden), `node tools/build.mjs`, `node test/ui.mjs`, `node tools/build-tafelmuster.mjs` (keine Änderung an `entwuerfe/tafel.html`). Nicht geprüft: Kontrast der Muster, `.daten/store.json` fehlt in dieser Sitzung. Befund: Die Religion-Leitfrage im Muster entspricht der echten Leitfrage des Unterthemas. Es fehlt Leonarts Bestätigung zu Schrift, Unterpunkt-Stil und Fußzeile, ohne die Paket 5 nicht sinnvoll beginnt.

## Paket 5a: Entscheidung abgeschlossen (12.12.2026)

Leonart hat entschieden: Richtung A (Leise) mit Reihensymbol Ring, Schrift wie im Muster (Source Serif 4 im Titel). Unterpunkte sind je Aufgabe als a) b) c), 1. 2. 3. oder Bullet Points wählbar, alle drei sollen immer verfügbar sein. Oben steht die Frage der Stunde ("Was ist unsere Frage heute?"). Die Fußzeile zeigt die Leitfrage des Unterthemas und daneben die Einordnung in der Reihe, damit klar ist, wo man heute steht.

Umsetzung im Muster: `entwuerfe/tafel-vorlage.html`, Funktion `muster`, Ergebnis `entwuerfe/tafel.html` (Muster B und C blieben als Vergleich unverändert). Einordnung als Reihenname, "Stunde x von y" und Kapselreihe der Unterthemen mit dem aktuellen markiert. Ich habe das als Lesart von "Einordnung innerhalb der Unterrichtsreihe" genommen, das ist nicht ausdrücklich bestätigt. Ebenso offen: ob das Tagesthema entfällt (im Muster A ersetzt die Frage der Stunde es oben). Die Fragen der Stunde und Fortschritt im Muster sind Beispiele, keine Daten. Neue Felder fürs Datenmodell, noch nicht angelegt: `frage` je Stunde, `stil` und `unterpunkte[]` je Auftrag.

Geprüft: Screenshots in Chromium, 1280 px breit, Religion und Englisch, nichts abgeschnitten. Nicht geprüft: Kontrast der Muster (`test/kontrast.cjs` kennt nur die App), Tafel-Laptop, Projektor, Reihenfolge der Kapseln bei langen Unterthemanamen.

Nachtrag zu Paket 5a (12.12.2026, nach Leonarts Rückmeldung zum Muster): "Stunde x von y" entfällt, es bleiben die Unterthemen als Pillen. Die laufende Pille hat einen Fortschrittsbalken am unteren Rand (bewusst als Balken am Rand, damit die Schrift auf Weiß bleibt und der Kontrast nicht vom Füllstand abhängt), vergangene Pillen sind in der Mittelton-Fachfarbe gefüllt. Fachfarbe kräftiger: Randstreifen links, dickerer Unterstrich, Fußzeile getönt mit Fachfarbenlinie. Das Tagesziel hat Leonart so nicht gefallen. Neuer Versuch: Farbstreifen links, kleines Etikett darüber, keine Box. Ob es ihm so gefällt, ist offen. Nicht geprüft: Kontrast (Mittelton-Pillen mit dunkler Schrift, Fachfarbe Gelb als Fläche), nur Screenshots in Chromium. In Religion sitzt das Tagesziel eng über der Fußzeile, bei drei Aufgaben mit Unterpunkten ist die Folie voll.

## Paket 5: Tafelfolien-Renderer (12.12.2026)

* Entscheidungen von Leonart vor dem Bau (12.12.2026, Rückfrage im Chat): Das Tagesthema bleibt klein über der Frage der Stunde. Die Frage der Stunde schreiben Editor und Fachprojekt. Tagesziel wie im Muster A bauen, Änderungen nach dem Ansehen. Auf die Frage nach dem Standard-Stil der Unterpunkte kam "Alle drei". Gebaut: alle drei je Auftrag wählbar, ohne Angabe gilt `abc`. Ob das so gemeint war, steht als Frage in `PLAN.md`.
* Datenmodell: Stunde bekommt `frage` (Text, optional). Auftrag bekommt `unterpunkte` (Liste von Texten) und `stil` (`abc`, `num`, `punkt`, `UO.STILE`). Prüfung: `frage` kein Text oder `unterpunkte` keine Textliste ist ein Fehler, unbekannter `stil` eine Warnung (wie `phasentyp`). `UO.bereinigeStunde` entfernt leere Frage, leere Unterpunkte und leeren Stil. Steht in `prompts/00-projektanweisung.md`, die Fachprojekte bekommen es erst mit Paket 12.
* `core.js`: `UO.tafelDaten({ stunde, sid, phaseId, reihe, stunden, sprache, heute })` liefert alles, was die Aufgabenfolie zeigt, und nur Schülerdaten (kein Erwartungshorizont, keine Notizen, das prüft ein Test). Phase: die gewünschte, sonst die erste mit Aufträgen, sonst die erste. Folientitel ist der Titel der Phase, sonst die Phasenart. `UO.tafelEinordnung` und `UO.einordnung` rechnen die Fußzeile: Leitfrage des aktuellen Unterthemas (`utName`), Pillen mit Kurzname (sonst Leitfrage), Zustand vor/hier/nach, Füllstand der laufenden Pille wie `UO.faden`, Ring = Aufträge früherer Stunden / alle Aufträge der Reihe. Ohne Lauf gelten frühere Stunden als erledigt. `UO.TAFEL_TEXTE` hat die Beschriftungen auf Deutsch und Englisch. Sozialformen werden für Englisch übersetzt (Whole class, Individual work, Pair work, Group work), das Symbol daneben ist meine Wahl (Plenum forum, Einzelarbeit edit, Partner- und Gruppenarbeit groups).
* `app.html`: CSS `.tf-*` nach Muster A, alle Maße in `cqw`. Fachfarben aus `fachStil`, das jetzt zusätzlich `--fachmittel` (dunkle Farbe 35 % mit Weiß, helle Farbe 90 % mit Schwarz) und `--fachgrund` liefert. Die alte Folie `.folie`/`.faden` ist entfernt, `folie()` zeichnet jetzt "Wo sind wir?" im neuen Stil (`tafelWo`). Neu: `tafelFolie`, `tafelFuss`, `ring`, `symbol`, `tafelGross` (Dialog). Source Serif 4 wird wie Source Sans 3 von Google Fonts geladen. Ob das im Rahmen von claude.ai lädt, ist nicht geprüft (Source Sans 3 lief bisher von dort, vermutlich also ja).
* Symbole: `tools/build.mjs` setzt die SOUL-Symbole aus `icons/` als Sprite ein (`#sym-<name>`, Platzhalter `<!--SYMBOLE-->`), wie `tools/build-tafelmuster.mjs`. Unbekannte Symbolnamen werden ausgelassen.
* Editor: rechte Spalte zeigt die Live-Folie statt der Stundenkarten (Umschalter "Tafelfolie / Stundenkarten"). Die angezeigte Phase folgt dem Fokus im Formular (`focusin` auf `[data-phase-id]`) oder den Knöpfen "Phase 1, 2 ...". "Groß zeigen" öffnet die Folie in einem Dialog über die ganze Breite. Läuft die Aufgabenliste über, erscheint ein Hinweis (`#ed-voll`, Vergleich `scrollHeight` mit `clientHeight`); die Folie selbst schneidet ab, sie verkleinert die Schrift nicht.
* Reihenansicht: Unter dem Positionsregler stehen "Wo sind wir?" und die erste Aufgabenfolie der gewählten Stunde nebeneinander.
* Befund mit echten Daten: Englisch hat noch keine Leitfragen, in der Fußzeile steht deshalb der Titel des Unterthemas ("Imposed by society: Born a Crime"), der auf zwei Zeilen umbricht. Das löst sich mit Paket 12. Keine echte Stunde hat bisher `frage` oder `unterpunkte`.
* Geprüft: 60 Tests in `test/core.test.mjs` (einer übersprungen), Oberflächentest `test/ui.mjs` gegen Attrappe (neue Felder, Folie folgt dem Fokus, Phasenknöpfe, Unterpunkte in drei Stilen, kein Erwartungshorizont auf der Folie, Hinweis bei voller Folie, Groß zeigen, Umschalter, Speichern schreibt `frage`, `unterpunkte`, `stil`, Englisch mit gelber Fachfarbe). Echte Daten (`.daten/store.json` am 12.12.2026 frisch gezogen, 40 Dokumente) gegen Attrappe in Chromium, 1280 px, Großansicht: Religion s01 Phase 4, s02 Phase 2, Englisch s02 Phase 4, s03 Phase 3. Kontrast mit Fixture (Lila) und echten Daten (Gelb im Editor): alle Texte mindestens 7:1. Die Folie in der Editorspalte hat Schrift bis 5,4 px, das ist eine Vorschau, zum Lesen dient "Groß zeigen". `test/kontrast.cjs` kennt zwei neue Fälle (`editor-tafel-gross`, `editor-tafel-phase2`, Phase über `KPHASE`). Mit Fixture-Daten braucht er `DIALOG='button.std'`.
* Nicht geprüft: Tafel-Laptop, Projektor, iPad, Safari, Webfont im Rahmen von claude.ai, Speichern aus der Seite in die echte Datenbank, sehr lange Unterthemen-Kurznamen in den Pillen (sie brechen in eine zweite Zeile um), Stunden mit vielen Unterpunkten an der echten Tafel.

## Baukasten: Konzept zur Abnahme (12.12.2026)

Grundlage: Abschnitt "Reihenlogik und Baukasten". Hier steht der Vorschlag von Claude für die offenen Punkte dort. Nichts davon ist gebaut, bevor Leonart es abnimmt. Stand der echten Datenbank am 12.12.2026: 44 Dokumente, rund 79 KB. Nur Religion s01 bis s03 haben Phasen (6, 5 und 4), die größte Stunde hat rund 6,3 KB. Platz ist also kein Engpass.

**Platz und Variante**
* Ein Platz ist eine Phase in der Stunde, erkannt an ihrer Phasen-ID (`p1`, `p2` ...). Die ID bleibt, was sie ist: Läufe zeigen weiter auf `{ stundeId, phaseId }`, die Position bleibt gültig, egal welche Variante aktiv ist.
* Die Stunde behält `phasen[]` mit dem vollen Inhalt der aktiven Variante je Platz. Neu je Phase: `variante` (zum Beispiel `v2`). Grund: Tafel, Stundenkarten, Editor, Prüfung und die Fachprojekte lesen weiter genau ein Dokument und brauchen keine Änderung, um die aktive Stunde zu sehen.
* Alle Varianten eines Platzes liegen als eigene Dokumente unter `faecher/<fach>/reihen/<reiheId>/stunden/<stundeId>/varianten/<phaseId>-<varianteId>`, zum Beispiel `.../stunden/s02/varianten/p2-v1`. Inhalt: `{ schemaVersion: 2, phaseId, variante, name, erstellt, quelle, archiviert?, phase: { ...die ganze Phase } }`. `name` ist ein kurzer Merktitel ("mit Rollenkarten"), ohne Angabe der Phasentitel.
* Eine Phase ohne `variante` ist stillschweigend `v1` und hat noch kein eigenes Dokument. So braucht es für s01 bis s03 keine Übernahme vorab: Das Dokument `v1` entsteht erst, wenn die Phase zum ersten Mal geändert wird.

**Neue Fassung statt Überschreiben**
* Speichert der Editor eine geänderte Phase, schreibt die App zuerst die bisherige Fassung als Variante (falls noch kein Dokument da ist), dann die neue als nächste Variante, dann die Stunde mit `variante` auf der neuen. Die bisherige Sicherung der ganzen Stunde unter `fassungen/` bleibt zusätzlich.
* Offen (Frage 2): ob jede Änderung eine neue Variante ist oder ob man beim Speichern zwischen "neue Variante" und "diese Variante korrigieren" wählt. Bei Tippfehlern entstünden sonst viele fast gleiche Varianten.

**Wechseln, Archivieren, neue Plätze**
* Im Editor bekommt jede Phase eine Leiste "Varianten" mit allen Varianten des Platzes, neueste zuerst, die aktive markiert, je Variante ihre Nutzung ("LK 11 am 20.11."). "Aktiv setzen" kopiert die Variante in die Stunde. Vorschau rechts zeigt die gewählte Variante als Folie.
* Löschen gibt es nicht. "Archivieren" setzt `archiviert: true`, die Variante verschwindet aus der Liste und steht unter "Archiv" mit "Zurückholen". Die aktive Variante lässt sich nicht archivieren.
* Ein ganzer Platz, der nicht mehr gebraucht wird, wandert aus `phasen[]` in `phasenArchiv[]` der Stunde, wie bei den Unterthemen. Seine ID bleibt vergeben. Neue Plätze bekommen eine freie ID (`UO.neueId` zählt das Archiv mit).

**Logbuch und Wiederholung**
* Der Logbuch-Eintrag eines Tages bekommt `varianten: { <phaseId>: <variante> }`, die beim Eintragen aktiven Varianten der gelaufenen Stunde. Die App setzt das selbst beim Speichern im Stundendialog.
* "Genutzt" liest alle Logbücher aller Läufe dieser Reihe, auch aus früheren Schuljahren, und zeigt je Variante Lerngruppe und Datum. Ältere Einträge ohne `varianten` zählen als `v1`, wenn die Phase damals keine andere Variante hatte. Das ist eine Näherung und wird so beschriftet ("vermutlich").

**Fachprojekte**
* Regel 2 der Projektanweisung bekommt einen Zusatz: Eine vorhandene Phase wird nie inhaltlich überschrieben. Das Projekt schreibt die alte Fassung als Variante (falls noch nicht da), die neue als nächste Variante und setzt `variante` in der Stunde. Neue Stunden und neue Phasen schreibt es wie bisher. Die Fachprojekte bekommen den Text erst mit Paket 12, bis dahin steht er nur in `prompts/00`.
* Ändert ein Projekt bis dahin eine Phase nach alter Regel, merkt die App das: Der Inhalt der Phase weicht von ihrem Variantendokument ab. Die Prüfansicht meldet das als Warnung, der Editor bietet "als neue Variante sichern".

**Aufträge tauschen:** Beim Bearbeiten einer Phase lässt sich ein Auftrag aus einer anderen Variante desselben Platzes oder aus einer anderen Stunde der Reihe hereinholen, als neuer Auftrag oder anstelle eines vorhandenen. Gespeichert wird das Ergebnis als Phasenvariante. Aufträge haben keine eigenen Varianten.

**Nicht im Konzept:** Ganze Phasen über Stunden hinweg verwenden, also eine Phase aus s02 in s05 einsetzen.

**Entscheidungen von Leonart (12.12.2026, Rückfrage im Chat):**
1. Aufbau wie vorgeschlagen: aktive Variante in der Stunde, alle Varianten als eigene Dokumente daneben.
2. Speichern: Leonart wählt je geänderter Phase "Als neue Variante" oder "Diese Variante korrigieren". Die alte Fassung der Stunde wird in beiden Fällen unter `fassungen/` gesichert.
3. Eine aktive Variante je Platz für alle Lerngruppen. Das Logbuch merkt die genutzte Variante je Tag.
4. Aufträge sollen einzeln tauschbar sein. Auf Nachfrage: Variante A, Auftrag aus anderer Variante oder anderer Stunde hereinholen, Ergebnis ist eine Phasenvariante (Text oben unter "Aufträge tauschen").

## Paket 4b: Baukasten, Varianten je Phase (12.12.2026)

* Auf Leonarts Wunsch vor Paket 3 gebaut ("Abweichend vom Plan: Paket 4b"). Paket 3 bleibt unter "Als Nächstes". Grundlage ist der Abschnitt "Baukasten: Konzept zur Abnahme" oben, mit Leonarts vier Entscheidungen.
* Datenmodell: Phase bekommt `variante` (`v1`, `v2` ..., ohne Feld `v1`). Stunde bekommt `phasenArchiv[]`. Neu ist `.../stunden/<stundeId>/varianten/<phaseId>-<variante>` mit `{ schemaVersion, phaseId, variante, name?, erstellt, quelle, archiviert?, geaendert?, phase }`. Logbuch bekommt `varianten: { <phaseId>: <variante> }`. Maßgeblich ist `prompts/00-projektanweisung.md` (Abschnitt BAUKASTEN), Abschnitt 6 hier ist überholt.
* `core.js`: `variantenSchritte` rechnet aus Basis, Entwurf, vorhandenen Dokumenten und Wahl, was zu schreiben ist. Regeln: Umordnen ist keine Änderung (Vergleich nach `bereinigeStunde`). Neue Variante: die bisherige wird gesichert, wenn sie noch kein Dokument hat (quelle "bisherige Fassung"), oder als eigene Variante, wenn ihr Dokument vom Stand in der Stunde abweicht (quelle "von außen geändert"); dann die nächste freie Nummer. Korrigieren: überschreibt nur ein vorhandenes Variantendokument, die implizite v1 ohne Dokument bleibt ohne. Wechsel auf eine vorhandene Variante ohne Inhaltsänderung fragt nicht und sichert nur die bisherige. Neue Plätze (Phase nicht in der Basis) erzeugen kein Dokument. Dazu `variantenListe`, `setzeVariante`, `phaseArchivieren`, `phaseZurueck`, `variantenDerStunde`, `variantenNutzung`, `nutzungText`, `auftragHolen`, `auftragQuellen`, `pruefeVariante`. `neuePhase` und `neuerAuftrag` zählen das Phasenarchiv mit, `neuerAuftrag` auf Wunsch auch Auftrags-IDs aus Varianten.
* Nutzung: Logbuch-Einträge ohne `varianten` (alle bisherigen) zählen als v1 mit dem Zusatz "(vermutlich)", wenn bis zu dem Tag keine andere Variante des Platzes angelegt war. Im Stundendialog kennt die App die Variantendokumente nicht (kein Abo), dort gilt die Vermutung ohne diese Prüfung.
* Abos: Variantendokumente werden nur für die im Editor geöffnete Stunde abonniert (Grenze 64 Abos je Ansicht). Beim Speichern einer anderen geänderten Stunde liest die App die Dokumente einzeln (`v1`, `v2` ... je Phase, bis eines fehlt), damit keine Nummer doppelt vergeben wird. Die Prüfansicht prüft Variantendokumente deshalb nicht, nur `variante`, `phasenArchiv` und Logbuch-`varianten`.
* Editor: Kennung neben dem Phasennamen, Block "Varianten" am Ende jeder Phase, "Auftrag holen" neben "+ Auftrag", "Ins Archiv" für gespeicherte Phasen (ungespeicherte werden weiter entfernt), "Archivierte Phasen" unter der Phasenliste. Die Rückfrage beim Speichern steht oben über dem Raster, Vorauswahl "Als neue Variante". Archivieren einer Variante schreibt sofort, ohne "Speichern"; die in der Datenbank aktive Variante lässt sich nicht archivieren. Übernommene Aufträge sind Kopien mit neuer ID, ohne Verweis auf die Herkunft.
* Logbuch: `schreibeLog` setzt `varianten` aus der aktuellen Stunde. Wer einen vorhandenen Eintrag für dieselbe Stunde ändert, behält die alte Angabe.
* Bekannt und offen: Korrigieren bei einer Phase, die das Fachprojekt nach alter Regel geändert hat, überschreibt das Variantendokument mit dem korrigierten Stand. Der fremde Stand steht dann nur noch in der Sicherung der Stunde unter `fassungen/`. Das ist ein Randfall bis Paket 12.
* Geprüft: 69 Tests in `test/core.test.mjs` (einer übersprungen, braucht eine Kalenderdatei), Oberflächentest `test/ui.mjs` gegen Attrappe (neuer Block Paket 4b: neue Variante mit Name, Wechsel ohne Rückfrage, Ansehen, Archivieren, Auftrag holen aus archivierter Variante und aus anderer Stunde, Phase ins Archiv und zurück, Korrigieren, 400 px, Stundendialog mit "lief schon mit"); die älteren Editor-Tests klicken jetzt die Rückfrage. Echte Daten (`.daten/store.json` am 12.12.2026 frisch gezogen, 40 Dokumente) gegen Attrappe in Chromium, 1280 px: Religion s02, Phase 2 zeigt "aktive lief mit Grundkurs 11 am 20.11.2026 (vermutlich)", Änderung als neue Variante schreibt Sicherung, `p2-v1`, `p2-v2`, Stunde, unbekannte Felder bleiben. In die echte Datenbank wurde nichts geschrieben. Kontrast mit Fixture samt Variantendokumenten und mit echten Daten: alle Texte mindestens 7:1, zwei neue Fälle in `test/kontrast.cjs` (`editor-varianten`, `editor-varwahl`).
* Nicht geprüft: Speichern aus der Seite in die echte Datenbank, ob `.../stunden/<id>/varianten/` aus der Seite angenommen wird (für `fassungen/` über die Artifact-Werkzeuge belegt), iPad, Tafel-Laptop, Safari, Stunden mit sehr vielen Varianten (Liste wird lang, keine Begrenzung).

## Paket 7: Diese Einheit unterrichten (13.12.2026)

* Auf Leonarts Wunsch vor Paket 3 gebaut ("Abweichend vom Plan: Paket 7"). Paket 3 steht wieder unter "Als Nächstes".
* Entscheidungen von Leonart vor dem Bau (13.12.2026, Rückfrage im Chat): Der erste Vorschlag (zweites Fenster selbst öffnen, dort "Als Tafel zeigen") war ihm "unbefriedigend". Auf Nachfrage gewählt: "Ein Klick soll reichen" und "Tafel als eigenes Gerät". Gebaut ist beides: "Tafel öffnen" versucht `window.open` auf die Artifact-Adresse, klappt das nicht, wird jedes zweite Fenster oder Gerät mit einem Tipp zur Tafel. Dazu Abweichungen, Timer, frühere Folien (Whiteboard nicht). Die App schreibt `lauf.position` selbst. Offene Aufträge erscheinen in der nächsten Stunde vorn.
* Plattform (laut `describe_capabilities`, Vertrag 0.2.110, nicht an der Tafel geprüft): `window.open` scheitert bei den meisten Betrachtern. Die Fähigkeit `desktop` bietet nur ein Fenster je installierter App, also keinen Ausweg für ein Tafelfenster. Die Fähigkeit `room` wäre ein dritter Abgleichsweg, ist aber nicht deklariert und nicht gebaut.
* Abgleich: Die Lehreransicht schreibt `live/tafel` `{ schemaVersion, aktiv, fach, laufId, reiheId, datum, sid, phaseId, ansicht: aufgaben|wo|frueher|offen, frueher, status, nachgeholt, offen, abweichungen, t, nr, von }` und schickt dasselbe über `BroadcastChannel('uo-tafel')`. Der neuere Stand gewinnt (`t`). Die Tafel liest Reihe und Stunde selbst aus der Datenbank und rechnet die Folie wie die Lehreransicht (`tafelKnoten`). In `live/tafel` stehen keine Erwartungshorizonte, Gedanken, Differenzierung oder Notizen; ein Test prüft das. Bekannt: Das Tafelfenster hat diese Daten trotzdem im Speicher, weil es die Stunden-Dokumente selbst abonniert. Es zeigt sie nicht an. Quittung der Tafel: über den Kanal oder `live/tafel-da` (höchstens alle 1,5 s), die Lehreransicht zeigt Weg und Verzögerung. Bei zwei Geräten hängt die gemessene Verzögerung über die Datenbank an den Uhren beider Geräte.
* Hinweis "Eine Stunde läuft" mit "Als Tafel zeigen" und "Hier weiterführen" erscheint in jedem Fenster außer dem, das die Stunde führt, solange `live/tafel` aktiv und jünger als acht Stunden ist. Ein neu geladenes Lehrerfenster sieht ihn auch und kommt mit "Hier weiterführen" zurück. Fensterkennung ist zufällig je Laden.
* Timer: `live/timer` `{ ende (ms) | rest (ms, angehalten), dauer, t, von }`, von beiden Seiten. Auf der Folie sucht `platziereTimer` die erste Ecke ohne Text (oben rechts, unten rechts, unten links, rechts mittig), gemessen an den Textzeilen; ist keine frei, rückt der Inhalt nach links (`tf-platz`).
* Logbuch: Der Eintrag des Tages entsteht mit "Stunde starten" und wird während der Stunde fortgeschrieben (`auftraege`, `nachgeholt`, `abweichungen`, `varianten`, `notiz`, beim Abschluss `abgeschlossen: true`, `nachbereitet: false`). Unbekannte Felder bleiben. `UO.pruefeLogbuch` prüft die neuen Felder.
* Befund mit echten Daten: In Religion s01 bis s03 sind Auftrags-IDs nur je Phase eindeutig (siehe Paket 6). Ein Haken auf `a1` in Phase 2 erschien deshalb auch an Phase 1 und 4. Lösung: `UO.auftragKey` nimmt die ID, solange sie in der Stunde eindeutig ist, sonst `<phaseId>:<auftragId>`. Das gilt für Status, Abweichung und Abschluss. Nach Paket 12 entfällt der Fall von selbst. Steht in `prompts/00`.
* Neu in `core.js`: `offeneAuftraege`, `auftragsStand`, `fertigImLauf`, `fortschrittImLauf`, `mitAbweichungen`, `setzeAbweichung`, `abschlussVorschlag`, `auftragKey`, `auftragZuKey`, `laufId`, `timerRest`, `timerText`. `tafelDaten` nimmt optional `fertig` und rechnet Ring und Pille dann aus dem Abhaken: erledigt und ausgelassen zählen als fertig, Stunden ohne Angabe im Logbuch vor der aktuellen gelten als erledigt (wie bisher ohne Lauf).
* Abschlussregel (Vorschlag von Claude, als Frage in `PLAN.md`): Eine Phase ist erreicht, wenn sie nicht hinter der zuletzt gezeigten liegt oder einer ihrer Aufträge markiert ist. Unmarkierte Aufträge erreichter Phasen werden offen. Gibt es noch unerreichte Phasen mit Aufträgen, steht die Position nächstes Mal dort, sonst auf der ersten Phase der nächsten Stunde. In der letzten Stunde der Reihe bietet der Dialog "Lauf abschließen" an.
* Neuer Lauf aus der Reihenansicht: Kennung `<lerngruppeId>-<reiheId>` (`UO.laufId`), Status laufend, Start heute, Position erste Stunde. Gibt es schon einen laufenden oder geplanten Lauf dieser Reihe mit der Gruppe, öffnet die App ihn. Reihen ohne zugeordnete Stunden lassen sich nicht starten (Befund: Englisch "The Kite Runner" ist laufend, aber eine Skizze ohne Stunden; dort zeigt die App jetzt einen Hinweis statt "Unterrichten").
* `prompts/00`: Abschnitt NACHBEREITUNG mit dem Logbuch-Format, Position schreibt die App, `live/*` nicht anfassen. Die Fachprojekte bekommen das mit Paket 12.
* Geprüft: 76 Tests in `test/core.test.mjs` (einer übersprungen), `node tools/build.mjs`, Oberflächentest `test/ui.mjs` gegen Attrappe (neuer Block Paket 7: Start aus dem Dashboard, Logbuch und Varianten, Abhaken, Phase weiter mit Position, Abweichung ohne Schreiben in den Plan, `live/tafel` ohne Lehrerdaten, Timer, frühere Folie, Abschluss mit offen und Position s03, Tafelfenster aus `live/tafel` mit Folgeänderung und Quittung, Timer von der Tafel, Hinweis im zweiten Fenster, nächste Stunde mit "Noch offen" und `nachgeholt`, 400 px, neuer Lauf aus der Reihenansicht). Echte Daten (`.daten/store.json` am 13.12.2026 frisch gezogen, 40 Dokumente) gegen Attrappe in Chromium, 1280 px: Religion GK 11 am 18.12., Stunde 3, Start, Haken, Phase weiter, Tafel. In die echte Datenbank wurde nichts geschrieben. Kontrast mit Fixture und echten Daten: alle Texte mindestens 7:1, fünf neue Fälle in `test/kontrast.cjs` (`unterricht-wahl`, `unterricht`, `unterricht-abschluss`, `tafel`, `tafel-menue`; mit echten Daten `KUNT` und `KOFFEN` setzen). Die Folien in der Lehreransicht haben Schrift bis 4,8 px, das sind Vorschauen.
* Nicht geprüft: Tafel-Laptop, zweites Gerät, Touch mit echtem Finger, `window.open` und Vollbild im Rahmen von claude.ai, ob `BroadcastChannel` zwischen zwei claude.ai-Tabs ankommt (die Seite läuft in einem Rahmen, dessen Herkunft ich nicht kenne), Verzögerung über die echte Datenbank, Schreiben unter `live/` und in Logbuch und Lauf aus der Seite in die echte Datenbank, Safari, iPad, Präsentationsfernbedienung.

## Paket 5b: Weitere Folientypen (13.12.2026)

* Entscheidungen von Leonart vor dem Bau (13.12.2026, Rückfrage im Chat): Gebaut werden Abschluss (Exit Ticket, Merkkasten), Struktur (Tabelle, Mindmap) und Einstieg (Titel, Advance Organizer). Folien sind frei sortierbar, die Aufgabenfolie ist eine Folie unter anderen, Weiter geht erst durch die Folien der Phase. Drei Stufen: eigene Texte je Karte (nicht aus `hilfe`/`experte` abgeleitet). Boxen: als Kasten an einem Auftrag, rechts neben den Aufgaben, nicht als eigene Folie. Drei Stufen und Boxen sind nicht gebaut (Paket 5c).
* Befund vor dem Bau: In der echten Datenbank ist `folien[]` in allen 39 Phasen leer. Das Format war also frei.
* Datenmodell (`core.js`, Kommentar über `FOLIENTYPEN`): `phase.folien = [ { id, typ, inhalt } ]`, Reihenfolge der Liste ist die Reihenfolge an der Tafel. Typen `aufgaben` (ohne inhalt, höchstens einmal je Phase), `titel { titel?, untertitel? }`, `merk { titel?, text, punkte? }`, `tabelle { titel?, kopf[], zeilen[[]] }`, `mindmap { titel?, mitte, aeste[{ text, punkte? }] }` (höchstens 8 Äste, `MINDMAP_MAX`), `exit { titel?, zeilen?[{ zahl?, text }] }` (ohne zeilen 3-2-1 in der Sprache des Fachs), `ao {}` (liest `reihe.advanceOrganizer`). Fehlt `titel`, gilt der Titel der Phase (beim Titel: Stunde, beim AO: Reihe, beim Exit Ticket: "Exit Ticket"). Folien-IDs `f1, f2 ...`, eindeutig in der Stunde (`UO.neueFolie`), die Prüfung verlangt Eindeutigkeit nur je Phase.
* Ohne gespeicherten `aufgaben`-Eintrag steht die Aufgabenfolie vorn, wenn die Phase Aufträge hat oder sonst keine Folie (`UO.folienFolge`). So zeigen alle Stunden von vor Paket 5b dasselbe wie bisher. Sobald im Editor sortiert oder eine Folie ergänzt wird, schreibt er die Aufgabenfolie als festen Eintrag `{ id: "aufgaben", typ: "aufgaben" }` (`UO.setzeFolienFolge`). In einer Phase ohne Aufträge fällt die vorn ergänzte, leere Aufgabenfolie dabei weg.
* Prüfung: unbekannter Typ ist eine Warnung (die Folie fällt in der Anzeige weg), falsche Feldtypen, zwei Aufgabenfolien und doppelte IDs je Phase sind Fehler, leere Inhalte Warnungen. `UO.pfadText` kennt "Folie n".
* `UO.tafelDaten` hat neu `folieId` (Eingabe) und liefert `folien` (Liste mit Name), `folie` (der aufbereitete Inhalt der gewählten Folie, `UO.folieInhalt`) und `folieNr`. Ein Test prüft für alle Typen, dass kein Erwartungshorizont darin steht. `UO.folienSchritt(stunde, phaseId, folieId, ±1)` geht über Phasengrenzen. `UO.hatExitTicket` für die Erinnerung.
* Renderer (`app.html`): `tafelFolie` verteilt nach `d.folie.typ`, die alte Aufgabenfolie heißt jetzt `tafelAufgaben`. Neue Funktionen `tfTitel`, `tfMerk`, `tfTabelle`, `tfMindmap`, `tfExit`, `tfAo`, gemeinsamer Rahmen `tfFeste` mit Fußzeile. Kopf mit Frage der Stunde bei Merkkasten, Tabelle, Mindmap, Exit Ticket; nur Datum bei Titel und AO. Das Tagesziel steht weiter nur auf der Aufgabenfolie. Mindmap: Äste auf einer Ellipse, bei gerader Zahl in den Zwischenrichtungen, Linien als SVG. Tabelle füllt die Höhe, damit leere Zeilen Platz zum Schreiben haben. Die Klassen der Inhaltsfläche heißen `tf-art-<typ>` (erst `tf-<typ>`, das kollidierte mit `.tf-merk` und `.tf-titel`). `platziereTimer` kennt die neuen Textblöcke.
* Editor: `edFolienBlock` je Phase, Felder mit IDs `ed-<phase>-fo-<folie>-<feld>`, Knöpfe `-hoch`, `-runter`, `-zeigen`, `-weg`, neue Folie über `ed-<phase>-fo-neu` und `-plus`. Die Vorschau folgt `ed.folFolie`: Fokus in einer Folie zeigt sie, Fokus in einem Auftrag zeigt die Aufgabenfolie, Fokus auf "+ Folie" ändert nichts (sonst sprang die Vorschau nach dem Anlegen zurück, weil der Fokus auf den Knopf zurückkehrt). Nach "Entfernen" zeigt die Vorschau die Folie davor. "Die Folie ist voll" prüft jetzt auch die Inhaltsfläche der festen Folien.
* Lehreransicht: `un.folieId`, `unSchritt(±1)` für Weiter, Zurück, Pfeiltasten und Bild auf/ab. `live/tafel` trägt `folieId` (null = erste Folie der Phase), `frueher` trägt `folieId` nur, wenn eine einzelne Folie gewählt ist. `lauf.position` bleibt auf Phasenebene. Die Tafel liest `folieId` in `tafelKnoten`. Eine ältere Tafel ohne `folieId` zeigt die erste Folie der Phase.
* `prompts/00-projektanweisung.md` beschreibt `folien` für die Fachprojekte. Sie bekommen es erst mit Paket 12.
* Geprüft: 79 Tests in `test/core.test.mjs` bestanden, einer übersprungen (vier neue), `node tools/build.mjs`, `node test/ui.mjs` gegen Attrappe mit neuem Block Paket 5b (alle sechs Arten anlegen und füllen, Sortieren inklusive Aufgabenfolie, Entfernen, Exit-Erinnerung, Groß zeigen, Speichern mit Rückfrage, gespeicherte Form; Lehreransicht Weiter durch die Folien, `live/tafel` mit `folieId`, Position bleibt Phase, Pfeiltasten, letzte Folie, frühere Folie mit Folien-ID; Tafelfenster zeigt Exit Ticket und folgt auf Merkkasten). Die Höhe der Editorseite im älteren Editor-Test ist von 2000 auf 2600 px gestiegen, weil jede Phase jetzt den Folienblock hat. Screenshots aller Arten in Chromium, 1280 px, Lila und Gelb, Deutsch und Englisch. Kontrast mit Fixture in Lila und Gelb, mit Folien in Phase p1 jeder Stunde: alle Texte mindestens 7:1, neue Fälle in `test/kontrast.cjs` nur mit `KFOLIEN=1` (die Fixture braucht dafür Folien `f1` bis `f6` in Phase `p1`).
* Nicht geprüft: echte Datenbank (`.daten/store.json` fehlte, echte Stunden haben ohnehin keine Folien), Tafel-Laptop, Projektor, iPad, Safari, Webfont im Rahmen von claude.ai, Speichern aus der Seite in die echte Datenbank, Mindmap mit langen Asttexten (Äste können sich überlappen, die Folie verkleinert nichts), Advance Organizer mit mehr als acht Stationen.

## Paket 5c: Drei Stufen, Boxen, leere Folie, Bild (13.12.2026)

* Entscheidungen von Leonart (13.12.2026, im Chat nach Paket 5b): "Boxen soll auf beides" (eigene Folie und Kasten an einem Auftrag), "Es braucht auch leere Folien für Bilder etc." Auf Rückfrage: jetzt bauen, leere Folie und Bild mit Hochladen beides, Bild je Folie wählbar mit Rahmen oder als Vollbild. Drei Stufen mit eigenem Text je Karte (Entscheidung von vorher).
* Datenmodell: neue Folientypen `stufen { titel?, karten[{ name?, text, punkte? }] }`, `box { titel?, boxen[{ art, titel?, text, punkte? }] }` (höchstens drei, `BOX_MAX`), `leer { titel? }`, `bild { titel?, assetId, alt?, vollbild? }`. Neues Feld am Auftrag `kasten { art, titel?, text, punkte? }`. Arten in `UO.BOXARTEN`: beispiel, hilfe, referenz, info, experte. Unbekannte Art ist eine Warnung und wird als info gezeigt. `assetId` muss `[A-Za-z0-9_-]+` sein, sonst Fehler und die Folie zeigt kein Bild. Leere Kästen fallen beim Bereinigen weg, ein Kasten am Auftrag ohne Text und Punkte wird nicht gespeichert.
* Namen der Stufen ohne Angabe: Basis, Standard, Experte; Englisch Basic, Standard, Expert (aus der Englisch-Vorlage). Die deutschen Namen sind meine Wahl, gefragt in `PLAN.md`.
* Renderer: `tfStufen` (drei Karten, Punkte zeigen die Stufe), `tfBox`, `tfLeer`, `tfBild`, gemeinsamer `kasten(k, zu)`. Der Rand der Kästen ist ein SVG-Rechteck über dem Kasten (`KASTEN_RAND`: Beispiel 3 px durchgezogen, Hilfe "7 6", Referenz "18 8", Info 1,5 px, Experte "14 5 2 5"), Strichlängen in Bildschirmpixeln, sie wachsen also nicht mit der Folie. Wellige Ränder aus dem Form-Glossar sind nicht umgesetzt. Kästen an Aufträgen stehen auf der Aufgabenfolie in einer rechten Spalte (30 cqw) mit "zu 2." (Englisch "task 2.").
* Bild: Die Seite deklariert jetzt `assets` zusätzlich zu `db` (`declare_capabilities`, vor dem Veröffentlichen). Hochladen im Editor über `claude.use('assets').upload(file)`, gespeichert wird nur die ID, die Folie zeigt `/_blob/<id>`. Ohne die Fähigkeit (Nicht-Bearbeiter) erscheint ein Hinweis. Als Bildbeschreibung wird der Dateiname vorbelegt. Vollbild: nur das Bild auf dunklem Grund, ohne Fachstreifen, Kopf und Fußzeile.
* Geprüft: 80 Tests in `test/core.test.mjs` bestanden, einer übersprungen, `node tools/build.mjs`, `node test/ui.mjs` mit neuem Block Paket 5c (Stufen, Boxen mit Art, Rand, Entfernen, leere Folie, Bild ohne und mit Hochladen über eine Attrappe von `assets`, Vollbild, Kasten am Auftrag, gespeicherte Form). Die Attrappe in `test/ui.mjs` liefert `assets` nur, wenn `window.__assets` gesetzt ist. Screenshots in Chromium, 1280 px, Lila und Gelb. Kontrast siehe unten.
* Nicht geprüft: Hochladen in der echten Seite, ob `/_blob/<id>` im Rahmen von claude.ai und auf einem zweiten Gerät lädt, Darstellung eines echten Bildes (im Test lädt die Datei nicht, geprüft sind nur `src` und `alt`), Tafel-Laptop, iPad, Safari.
* Kontrast (Paket 5c): Fixture in Lila und Gelb mit Folien f1 bis f9 in Phase p1 und einem Kasten an Auftrag 1, `KFOLIEN=1`: alle Texte mindestens 7:1, neue Fälle `editor-folie-aufgaben`, `editor-folie-f7` bis `-f9`.

## Korrektur: App immer hell bei dunklem Design (13.12.2026)

* Befund: Leonart meldete mit Bildschirmfoto, dass im Stunden-Dialog (Englisch, Gelb) Text nicht lesbar ist. Ursache: `dialog` hatte keinen eigenen Hintergrund, `.pfeil` und andere Knöpfe keine eigene Schriftfarbe. Ist das Gerät auf dunkles Design gestellt und setzt die Umgebung in claude.ai `color-scheme` auf hell und dunkel, nimmt der Browser dafür die dunklen Systemfarben: Dialogfläche schwarz, dunkle Schrift darauf, das Kreuz zum Schließen und im Dashboard "Tag", ‹ und › weiß auf Weiß. Ich habe nicht nachgesehen, was die Umgebung genau setzt. Nachgestellt habe ich es mit `colorScheme: 'dark'` in Playwright plus `:root{color-scheme:light dark}`, und das ergibt genau das Bild aus dem Foto.
* Entscheidung: Die App ist immer hell. `<meta name="color-scheme" content="light only">`, `html:root { color-scheme: light only !important; }`, dazu `dialog { background:#fff; color:var(--text); }` und `button, input, select, textarea { color:var(--text); }` als Grundwerte. Klassen mit eigener Farbe überschreiben das wie bisher.
* Nicht geändert: Im Zeitband stehen bei Phasen unter 10 Prozent der Stunde keine Namen. Die Namen stehen im Tooltip und in den Karten darunter.
* Geprüft: 80 Tests in `test/core.test.mjs` bestanden, einer übersprungen. `node tools/build.mjs` und `node test/ui.mjs` laufen durch, der UI-Test auch einmal mit erzwungenem Dunkelmodus. Screenshots des Dialogs und des Editors im Dunkelmodus, Chromium, 1280 px. Kontrast mit der Fixture in Lila: alle Texte in allen Fällen mindestens 7:1. Nicht geprüft: auf Leonarts Gerät in der echten App, Safari, iPad.

## Paket 13: Unterricht auf einen Blick (13.12.2026)

* Auftrag von Leonart im Chat (Prioritäten 1 bis 3, zwölf Punkte). Diese Sitzung hat Priorität 1 gebaut (Punkte 1 bis 4) und den Wunsch "Stunde schließen" aus dem laufenden Chat. Punkte 5 bis 7 sind Paket 14, 8 bis 12 Paket 15. Die genannte Lückenliste `claude/organizer-luecken.md` liegt nicht im Repo und war nicht lesbar.
* Datenformat: nur ein neues optionales Feld, `auftrag.erwartungshorizontKurz` (Text). Prüfung: kein Text ist ein Fehler. Bereinigung entfernt es, wenn leer. Vorhandene Stunden und Varianten brauchen nichts, ohne Kurzfassung zeigt die App den Anfang des Langtexts. Laufzeit: `live/tafel` trägt neu `fuss: "frage"|"thema"|null`; eine Tafel ohne das Feld zeigt die Frage, wenn es eine gibt.
* Sprache: `tr(sprache)(de, en)` in `app.html`. Umgestellt sind `ansichtUnterricht`, `abschlussDialog`, `statusKnoepfe`, `tafelStatusText`, `tafelOeffnen`, `ansichtTafel`, `laufendeStundeHinweis`, `stundeZeigen`, `logbuchBereich`, `stundenKarten` (Option `sprache`). In `core.js`: `phasenTyp(p, sprache)`, `sozialformText(sf, sprache)`, `folienTypText(typ, sprache)`, `folieName(f, sprache)`, englische Namen in `PHASENTYPEN` und `FOLIENTYPEN`. Die englischen Phasennamen (Lead-in, Work phase, Consolidation, Extension, Transfer, Closing) sind meine Wahl. Nicht umgestellt: Navigation, Dashboard, Katalog, Reihen, Kalender, Prüfung, Editor, Prompt-Seite.
* Erwartungshorizont: `UO.erwartung(a)` liefert `{ zeile, lang, gekuerzt }`, `ehZeile` zeichnet eine Zeile mit Etikett "Erwartung"/"Expected". Bis 50 Zeichen ohne Kurzfassung ein einfacher Block, sonst `details` mit abgeschnittener Zeile und Pfeil. Phasenkarte (`.pk-zeile`) ist jetzt einspaltig: Auftrag, darunter die Zeile. Vorher standen Auftrag und Erwartungshorizont nebeneinander.
* Startfolie: `UO.START_ID = "start"`, `UO.folienDerPhase(stunde, phaseId)` setzt sie vor die Folien der ersten Phase. `folienFolge(phase)` bleibt ohne sie, `setzeFolienFolge` und `folienFolge` verwerfen eine gespeicherte Folie mit ID `start`. `folienSchritt`, Lehreransicht, frühere Folien und `tafelDaten` nutzen `folienDerPhase`. Inhalt in `tafelDaten`: `einheit, thema, frage, tagesziel, unterthemen, aktuell, stunde` ("Lesson 6 of 7"). Renderer `tfStart`, ohne Fußzeile (meine Wahl, gefragt). Im Editor steht sie fest als "0. Startfolie" in Phase 1 mit Vorschau-Knopf. Folge: `lauf.position` bleibt auf Phasenebene; beim Start und nach "Weiter" in Phase 1 steht zuerst die Startfolie, ein Klick mehr als vorher.
* Inhaltsfolien: `tafelKopf(d)` zeigt nur das Datum. Frage, Tagesthema oben und Tagesziel sind von allen anderen Folien entfernt. CSS `.tf-thema`, `.tf-frage`, `.tf-pillen` bleiben vorerst stehen (ungenutzt bis auf `.tf-frage` im Timer-Abgleich).
* Fußzeile: `tafelFuss` mit `.tf-leit` (`.tf-lab` Einheit, `.tf-ut` Unterthema, eine Zeile mit Auslassung) und `.tf-einordnung` (`.tf-fusstext`, höchstens zwei Zeilen; als `q` kursiv, wenn es die Frage ist), dann Ring. `tafelDaten` liefert `einheit, unterthema, fuss, fussText`. "Wo sind wir?" aus der Reihenansicht zeigt rechts den Titel der Stunde am Regler.
* Ring: `einordnung` rechnet `fortschritt = Stelle der Stunde in reihe.stunden / Länge`, dazu `stundeNr`, `stundenGesamt` und `aufgabenAnteil` (die alte Rechnung, ungenutzt). `tafelDaten` nimmt den Ring nicht mehr aus `fortschrittImLauf`; der Füllstand der Pillen (`pillen`) wird weiter geliefert, aber nicht mehr gezeigt.
* "Stunde schließen": Knopf `#stunde-schliessen` im Hinweis `laufendeStundeHinweis`, ruft `tafelAus()` (setzt `live/tafel` auf `aktiv: false`). `liveEmpfangen` setzt im führenden Fenster `un.gestartet = false`, damit es den Stand nicht gleich wieder sendet. Logbuch, Haken und Position bleiben unberührt, es gibt keinen Abschluss.
* Befund echte Daten: `live/tafel` stand am 13.12.2026 noch auf `aktiv: true` (Englisch s01, Test vom selben Tag). Der Hinweis verschwindet nach acht Stunden von selbst (`LIVE_ALTER`), mit dem neuen Knopf auch sofort. `material` ist in den echten Englischstunden eine Liste von Texten, nicht die Objektform aus Abschnitt 6. In Englisch s08 heißen Aufträge "THINK: ...", "PAIR: ...", "SHARE: ..." (Vorlage für den Folientyp in Paket 14).
* Geprüft: `node --test test/core.test.mjs` 85 bestanden (fünf neue Tests), einer übersprungen. `node tools/build.mjs`. `node test/ui.mjs` mit angepassten Erwartungen (keine Pillen, Startfolie zuerst, Fußzeile, Etikett "Erwartung"). Neues Skript `test/echt-englisch.mjs` gegen `.daten/store.json` (am 13.12.2026 frisch gezogen, 54 Dokumente): Lehreransicht s08 am 14.12. englisch, Startfolie mit allen Teilen und "Lesson 6 of 7", Fußzeile mit Frage und nach Umschalten mit Thema, `live/tafel.fuss`, Ring 71 %, Erwartungshorizont einzeilig unter 40 px, Stundendialog, "Stunde schließen". Chromium, 1280 px, Attrappe der Datenbank, in die echte Datenbank wurde nichts geschrieben. Kontrast mit echten Englischdaten (nur Fach Englisch, Reihe Individual and Society, `KPHASE=p2`, `KUNT` auf s08) und mit der Fixture: alle Texte mindestens 7:1. Die Folien in den Vorschauen haben Schrift bis 4,8 px.
* Nicht geprüft: Tafel-Laptop, Projektor, zweites Gerät, Safari, iPad, echte App im Rahmen von claude.ai, Startfolie mit sehr langen Unterthemen (mehr als fünf Unterthemen werden eng), Religion mit echten Daten in der Lehreransicht (nur über die Fixture).

## Paket 15: Planung: Termine, Aufgaben vor der Stunde, Abhängigkeiten, Bewertung, Historie (18.12.2026)

* Auftrag: Leonart im Startsatz ("Abweichend vom Plan: Paket 15"). Punkte 8 bis 12 aus dem Auftrag vom 13.12.2026 lagen nur als Zusammenfassung in der Paketliste vor, der Originaltext und die Lückenliste nicht. Gebaut nach der Zusammenfassung. Paket 14 bleibt unter "Als Nächstes".
* Entscheidungen von Leonart (18.12.2026, Rückfrage im Chat): Korrektur zurück 14 Tage, Ferientage zählen nicht (`KORREKTUR_TAGE`). Noten eintragen 7 Tage nach der Rückgabe (`NOTEN_TAGE`), ohne Rückgabe 7 Tage nach der Korrekturfrist. Englisch LK 11: 3 kleine Noten je Halbjahr. Aufbau aus Vorlagen, nicht frei gezeichnet. Der Funktionskatalog nannte schon "2 Wochen"; eine Rechtsgrundlage dafür habe ich nicht geprüft.
* Datenformat, alles optional, `schemaVersion` bleibt 2, keine Migration:
  * Termin: `bis`, `leistungsart` (klausur, kleineNote, projekt), `halbjahr` (1, 2), `zurueckgegeben` (Datum), `rueckgabeBis` (Datum, überschreibt die Regel; nur in `core.js`, keine Oberfläche), `notenEingetragen` (bool). `UO.leistungsart(t)`: ohne Feld gilt `typ: klausur` als Klausur, sonst keine Leistung.
  * Lerngruppe: `kleineNotenSoll` (ganze Zahl).
  * Stunde: `vorbereitung: [{ id, text }]`, `aufbau: { vorlage, text }`, `braucht: [{ stundeId, text }]`, `bewertung: { terminId, kriterien: [{ id, text }] }`. Bereinigung (`bereinigePlanung`) entfernt leere Felder; eine Bewertung ohne Kriterien fällt weg.
  * Lauf: `vorbereitet: { <stundeId>: [vorbereitungsId] }`. Abweichung von der Ankündigung im Chat: Ich hatte das Logbuch genannt. Ein Logbuch-Dokument für einen künftigen Tag würde aber in `zuordnen` als Eintrag zählen. Deshalb im Lauf, je Stunde statt je Tag.
* Halbjahr: `halbjahrGrenze` nimmt den frühesten Kalendereintrag mit "Notenschluss" im Titel für den Jahrgang (`jahrgaenge` leer gilt für alle), ohne ihn den 31.01. Datum bis einschließlich Grenze ist 1. Halbjahr. Meine Annahme, gefragt.
* IDs aus Textfeldern: `zeilenZuEintraegen` behält IDs bei gleichem Text, sonst nach Position. Tippen und Umstellen behalten damit die Haken.
* Oberfläche (`app.html`): `docAendern(pfad, fn)` als allgemeines Lesen-Ändern-Schreiben. Termine: `termineDialog`, `terminDialog` (schreibt nur die eigenen Felder, fremde wie `unsicher` und `dauerMinuten` bleiben). Fristenspalte mischt `UO.fristen` und `UO.leistungsFristListe`, überfällige mit roter Zahl und "überfällig", Klick öffnet den Termin. Karte: Zeile kleine Noten (`#kn-<fach>-<lg>`, warn-Farbe unter Soll) und Knopf "Termine und Leistungen". Stundenknopf "Als Nächstes": "Vor der Stunde: x von y erledigt". Stundendialog: `planungBereich` (Vorbereitung mit Haken, Aufbau mit `aufbauSkizze`, Abhängigkeiten, Bewertungstabelle), `historieBereich` (ersetzt sich selbst, wenn Fassungen eintreffen, der Dialog wird sonst nicht neu gezeichnet), `positionBereich`. Unterrichtsansicht vor dem Start: Planung ohne Bewertung und Stelle im Lauf. Editor: `edPlanungBlock` unter den Phasen, vor "Frühere Fassungen". Der Planungsteil im Dialog ist zweisprachig, Termindialoge sind deutsch (Arbeitswerkzeug, wie Dashboard).
* Abonnement der Fassungen: Schlüssel `fa/<pfad>` teilen sich Editor und Dialog; wer zuerst abonniert, bekommt die Rückrufe. Öffnet man den Dialog nach dem Editor, aktualisiert sich die Historie im offenen Dialog nicht von selbst, zeigt aber den Stand beim Öffnen.
* Befund echte Daten (18.12.2026): Das Logbuch des Laufs Englisch "Individual and Society" hat seit dem 13.12. Einträge für den 13. und 14.12. (s08). `test/echt-englisch.mjs` lief deshalb auch auf dem alten Stand nicht mehr (Stunde galt als gestartet). Das Skript entfernt jetzt Logbuch-Einträge ab dem 13.12. aus seiner Kopie. Exam 1 hat keinen Eintrag `zurueckgegeben`, deshalb zeigt das Dashboard die Korrekturfrist als überfällig, obwohl laut Termin "Exam 1 review" am 02.12. zurückgegeben wurde. Das Socratic Seminar ist `typ: sonstiges` ohne Leistungsart und zählt erst nach Markierung als kleine Note. In die echte Datenbank wurde nichts geschrieben, auch nicht das Soll 3.
* Geprüft: `node --test test/core.test.mjs` 95 bestanden (zehn neue), einer übersprungen. `node tools/build.mjs`. `node test/ui.mjs`. `node test/echt-englisch.mjs .daten/store.json`. Neu `node test/echt-planung.mjs .daten/store.json` (frisch gezogen am 18.12.2026, 53 Dokumente): Soll speichern, Fristen am 18.12. mit Exam 1 überfällig, Socratic Seminar als kleine Note (1. Halbjahr, Korrektur bis 11.01.2027), Rückgabe Exam 1 eintragen, Editor s08 Vorbereitung und Aufbau, s07 Abhängigkeit und Bewertung, Fassung gesichert, Dialog s08 mit Haken im Lauf, Historie, Stelle im Lauf, Unterrichtsansicht s07 vor dem Start. Chromium, 1280 px, Attrappe. Kontrast mit `.daten/store-p15.json` (nur Englisch, Reihe Individual and Society, alle Stunden mit Planungsfeldern) und neuen Fällen (`KTERMINE=englisch-lk11-2026-27 KTERMIN=lk11-2026-27-klausur-1`, dazu `KFACH=englisch KPHASE=p2 DIALOG='button.std.haupt' KUNT='#un-start-englisch-lk11-2026-27|#un-los|#un-a-a18-erledigt' KOFFEN='#un-a-a18-offen'`): alle Texte mindestens 7:1.
* Nicht geprüft: echte App im claude.ai-Rahmen, Schreiben in die echte Datenbank, Safari, iPad, Touch, schmale Breite unter 1280 px, Religion mit echten Daten, Datumsfelder in deutscher Browsersprache (in Chromium der Prüfung erscheint mm/dd/yyyy).

### Nachtrag Paket 15: ohne Bewertungsbogen, große und kleine Noten, Notenschluss, Rückgabe bis (18.12.2026)

* Rückmeldung von Leonart im selben Chat: Bewertungsbögen bleiben in den Fachprojekten (mit den Skills), nicht in der App. Wichtig ist ihm die Fristenplanung: wann muss was zurück, was ist erledigt, was steht als Nächstes an. Projekte, die er als Leistungsmessung markiert, bekommen automatisch eine Rückgabefrist zwei Wochen später. Die Rückgabe muss sich im Nachgang verschieben lassen (Feld "Rückgabe bis"). Notenschluss ist immer zwei Wochen vor Halbjahres- und Schuljahresende. Soll je Halbjahr: LK 2 Klausuren und 3 kleine Noten, GK 1 Klausur und 2 kleine Noten, Religion 5 bis 10 mindestens 2 kleine Noten. Englisch 5 bis 10 nannte er mit "ich glaube" (3 Klassenarbeiten im Schuljahr, 3 kleine Noten je Halbjahr), deshalb nicht eingetragen, als Frage in `PLAN.md`.
* Einen Schulkalender will er ausdrücklich nicht. Gewünscht ist ein Kalender nur mit Ferien, Feiertagen, Unterrichtsausfall mit Hinweisen und pädagogischen Tagen, dazu eine Ansicht, wann eine Einheit läuft und wo sie unterbrochen wird. Nicht gebaut, als Paket 16 in die Paketliste.
* Datenformat geändert gegenüber dem Abschnitt oben: `bewertung` an der Stunde entfällt (Prüfung, Bereinigung, Oberfläche, Skala). `leistungsart` ist jetzt `klausur`, `grosseNote` oder `kleineNote` (statt `projekt`); `LEISTUNGSARTEN[art].gewicht` ist `gross` oder `klein`, `UO.notenGewicht(t)`. Lerngruppe hat zusätzlich `grosseNotenSoll`. `notenStand` liefert `{ gross: { ist, soll, termine }, klein: {...} }`, Text über `notenStandText`.
* `notenschlussFristen(ereignisse, gruppen, heute)`: je Lerngruppe der nächste Kalendereintrag mit "Notenschluss" für ihren Jahrgang, als Frist der Art `notenschluss`. Die Karte zeigt dazu "Bis Notenschluss TT.MM.: noch X Noten offen, N Unterrichtstage" (`#ns-<fach>-<lg>`).
* "Erledigt" in der Fristenspalte: Korrekturfrist setzt `zurueckgegeben` auf heute oder auf die Frist, wenn die früher liegt (damit eine verspätet abgehakte Rückgabe die Notenfrist nicht nach hinten schiebt). Notenfrist setzt `notenEingetragen: true`. Das ist meine Wahl, nicht mit Leonart abgesprochen.
* "Rückgabe bis" im Termindialog (`#td-rueckgabeBis`): leer heißt zwei Wochen automatisch, sonst gilt das Datum, die Info-Zeile zeigt "(von dir festgelegt)". Liegt eine Frist nach dem Notenschluss, warnt der Dialog.
* Echte Datenbank, geschrieben am 18.12.2026 (`db_write`): Englisch Termine `klausur-1` (leistungsart klausur, zurueckgegeben 2026-12-02), `socratic-seminar` und `utopia-projekt` (kleineNote); Lerngruppe Englisch `lk11-2026-27` (grosseNotenSoll 2, kleineNotenSoll 3), Religion `gk11-2026-27` (1 und 2), Religion `kl7-2026-27` (kleineNotenSoll 2).
* Befunde mit diesen Daten am 18.12.: Utopia Project "Korrektur zurück" und "Noten eintragen" sowie Exam 1 "Noten eintragen" stehen überfällig (nicht auf Verdacht abgehakt). Religion GK 11 zeigt 0 von 1 großen Noten, weil die Klausur vom 04.12. als Termin fehlt. Exam 2: Frist "Noten eintragen" 01.02.2027 liegt nach dem Notenschluss 22.01.2027.
* Geprüft: `node --test test/core.test.mjs` 96 bestanden, einer übersprungen. `node tools/build.mjs`, `node test/ui.mjs`, `node test/echt-englisch.mjs .daten/store.json`, `node test/echt-planung.mjs .daten/store.json` (Block 5 mit dem echten Stand nach den Einträgen: Erledigt-Klicks, "Rückgabe bis" 07.01.2027 beim Socratic Seminar). Kontrast mit `.daten/store-p15.json` und denselben Umgebungsvariablen wie oben: alle Texte mindestens 7:1. Chromium, 1280 px, Attrappe.
* Nicht geprüft: wie oben, dazu der Kalenderwunsch (nicht gebaut) und die Fristen für Religion mit echten Terminen.

## Paket 14, Teil 1: Think-Pair-Share, Zeit und Sozialform je Auftrag (18.12.2026)

* Entscheidungen von Leonart (18.12.2026): Die Schülerfolie zeigt keine Minuten. Minuten sind nur für den Timer da ("wenn ich denen eine Zeit gebe, bis es weitergeht"). Umgesetzt für Auftrag, TPS-Schritt und auch für die Minuten der Phase oben auf der Aufgabenfolie (Rückfrage in `PLAN.md`). Englisch s08 wird in der echten Datenbank nicht umgebaut, nur die Funktion. Lizenz beim Material wird ein freies Textfeld. Die Formfrage zum Material hat Leonart vertagt.
* Datenformat: alles optional, `schemaVersion` bleibt 2, keine Migration.
  - Folie `{ id, typ: "tps", inhalt: { titel?, schritte?: [ { name?, text, minuten?, sozialform? } ], sprachhilfen?: [] } }`. Ohne `schritte` gilt `UO.TPS_STANDARD` der Fachsprache, ein leerer `name` oder `text` nimmt die Vorgabe desselben Platzes. Höchstens `UO.TPS_MAX` (4) Schritte werden gezeigt.
  - Auftrag `minuten?` (positive Zahl), `sozialform?` (Plenum, Einzelarbeit, Partnerarbeit, Gruppenarbeit; Unbekanntes ist eine Warnung). Ohne Angabe gilt die Phase.
  - Prüfung: Summe der Auftragsminuten und Summe der TPS-Minuten über der Phasenzeit sind Warnungen, keine Fehler.
* Neu in `core.js`: `TPS_STANDARD`, `TPS_MAX`, `tpsMinuten`, `auftragsMinuten`, `SOZIALFORMEN` (aus `SOZIAL_EN`). `tafelDaten().aufgaben[]` hat `minuten`, `sozialform` (übersetzt), `sozialSymbol`. Der Renderer zeigt `minuten` nicht, die Werte bleiben für spätere Zwecke in den Daten.
* Oberfläche: `tfTps` (Schritte untereinander, Sprachhilfen als Kasten Art "hilfe" rechts), `sozMeta` an Auftrag und Schritt. Lehreransicht und Phasenkarten zeigen `auftragMeta` ("Individual work · 4 min"). Timer-Block: `unTimerZeiten` macht aus den Schritten der gezeigten TPS-Folie und aus den Aufträgen der Phase Knöpfe (`#un-timer-s<n>`, `#un-timer-a-<auftragId>`).
* Befund echte Daten (frisch gezogen am 18.12.2026, 58 Dokumente): s08 hat schon Folien aus dem Englisch-Projekt (p1 drei Bildfolien f10 bis f12 mit Titeln THINK, PAIR, SHARE; p6 Merkkasten, Tabelle, Boxen; p7 Box, Aufgabenfolie f15, Merkkasten; p5 Exit Ticket). Die Phase p4 aus dem alten Plan gibt es nicht mehr, die zweite TPS-artige Phase ist p7 ("The Sick Lion"). `material` ist weiter in allen Stunden Text (15 Einträge), Lizenzangaben stehen in Klammern im Text. Das Utopia Project hat seit dem 18.12. abends `zurueckgegeben: 2026-10-08`; `test/echt-planung.mjs` nimmt das für seinen Teil 5 in der Kopie zurück.
* Geprüft: `node --test test/core.test.mjs` 99 bestanden (drei neue), einer übersprungen. `node tools/build.mjs`. `node test/ui.mjs` (Erwartung an `.tf-meta` jetzt ohne Minuten). `node test/echt-englisch.mjs`, `node test/echt-planung.mjs` und neu `node test/echt-tps.mjs .daten/store.json`: s08 p1 mit TPS-Folie statt drei Aufträgen in der Kopie, Folie ohne Minuten, nichts läuft über, Timer-Knopf "Pair · 7 min" startet 7 Minuten, p7 Aufgabenfolie mit Sozialform je Auftrag, Lehreransicht mit Minuten, Editor ändert Text und Minuten eines Schritts und leert Minuten und Sozialform eines Auftrags, gespeichert wird bereinigt. Vergleich alter und neuer `core.js` über alle 60 Folien der echten Stunden: `tafelDaten` und `pruefeStunde` gleich bis auf die neuen leeren Felder. Kontrast mit `.daten/store-p14.json` (nur Englisch, Reihe Individual and Society, s08 wie in `echt-tps`) und `KTPS='#un-ph-p1|#un-fo-f20;#un-ph-p7|#un-fo-f15'` (neu in `test/kontrast.cjs`) plus die Werte aus Paket 15: alle Texte mindestens 7:1. Chromium, 1280 px, Attrappe der Datenbank. In die echte Datenbank wurde nichts geschrieben.
* Nicht geprüft: echte App im Rahmen von claude.ai, Tafel im zweiten Fenster mit TPS-Folie, iPad, Tafel-Laptop, TPS mit vier Schritten und langen Texten (die Folie verkleinert nichts).
* Parallele Sitzung: Um 22:35 am 18.12.2026 stand im Arbeitsstand-Artifact eine Fassung mit den Paketen 17 bis 22 (Prüfung beim Speichern, Folienmaster, Phasenbausteine, Varianten vergleichen, PPTX-Export, Entwurfsstatus) und sechs neuen Fragen, die auf keinem Zweig im Repo lagen. Diese Sitzung hat Paketzeilen und Fragen wörtlich in `PLAN.md` übernommen. Paket 18 verlangt laut dieser Planung "keine Zeile mit Sozialform und Minuten auf Folien"; Paket 14 hat nur die Minuten entfernt, die Sozialform steht noch (Rückfrage in `PLAN.md`).

## Aufräumen: Paketliste und Arbeitsstand (18.12.2026)

* Auftrag von Leonart: Pakete auf Doppelungen prüfen, sinnvoll zusammenlegen, gute Häppchen schneiden, eigene Ideen ergänzen, das Artifact "Unterrichtsorganizer Pakete" aufräumen. Leonart bestätigte, dass die Pakete 17 bis 22 aus dem Englisch-Projekt sinnvoll sind.
* Paketliste: 18 Folienmaster in 18a (Feinschliff am Bestehenden) und 18b (neue Folientypen) geteilt, weil es für eine Sitzung zu groß war. 22 Entwurfsstatus in 20 aufgegangen, weil ein Entwurf aus dem Fachprojekt technisch eine Variante mit Status ist und denselben Vergleich braucht. 11 ist jetzt die Abnahme mit der Liste "Zum Ausprobieren" und steht vorn, weil seit Paket 3a fast alles mit "Abnahme offen" endet. Neu als Vorschlag 23 Nachbereitung nach der Stunde (aus der offenen Frage zu Abweichungen). Offene Fragen, die zu einem Paket gehören, stehen jetzt im Inhalt des Pakets (Advance Organizer hervorheben in 8, Verschiebung bei Ausfall in 16, ganze Phasen holen in 19). Die Paketnummern sind gleich geblieben, damit ältere Verweise stimmen.
* Offene Fragen: von 63 auf 43, in sieben Gruppen. Weg sind nur Doppelungen (PPTX-Export, Lückenliste, Tafeltest, Sozialform und Phasenminuten), die Frage nach den Klausurterminen Englisch (alle vier stehen in der Datenbank), der Vermerk zur parallelen Sitzung und deren Frage nach der Reihenfolge (ersetzt durch die neue Reihenfolge). Alle "in der echten App ansehen"-Fragen stehen jetzt unter "Zum Ausprobieren" (14 Punkte in 9 Gruppen). Stand vorher: `git show 46a0e0a:PLAN.md`.
* Artifact: neue Vorlage `arbeitsstand/vorlage.html`, Bauskript liest `###`-Gruppen in "Offene Fragen" und den neuen Abschnitt "Zum Ausprobieren" und hängt an jede Gruppe "Paket <Nr>" die Punkte aus dem Abschnitt `## Paket <Nr>: ...` als "Was gebaut ist". Erledigt zeigt Datum und Kurztitel. Jede Frage hat ein Antwortfeld, jeder Ausprobier-Punkt Haken und Notiz; eine Leiste unten kopiert alles als "Rückmeldung aus dem Arbeitsstand", wahlweise mit Startsatz. Gespeichert wird nur im Browser (`localStorage`, Schlüssel `uo-arbeitsstand`); ob das im claude.ai-Rahmen dauerhaft hält, ist ungeprüft. Kontrast hell und dunkel gemessen: alle Texte mindestens 8:1. Geprüft in Chromium bei 420 und 1100 px mit Datei, nicht im Artifact-Rahmen.

## Paket 24, Teil 1: Tafel und Unterrichten (18.12.2026)

Auftrag von Leonart im Chat: Die App ist vor dem Feldtest nicht benutzerfreundlich, sie wirkt wie eine Sammlung von Funktionen. Genannt: Folien lassen sich nicht ausblenden, man kann nicht "keine Folie" sagen, das Durchklicken mit einer Folie je Schritt ist wackelig. Befund mit Bildschirmfotos (echte Daten, 1280 px): sieben gleichrangige Menüpunkte, Editor s08 rund 18.400 px lang, drei Reihen Navigation in der Lehreransicht, jede Phase hatte zwangsläufig eine Folie.

Entscheidungen von Leonart (18.12.2026):
* Menü mit vier Bereichen (Heute, Planen, Unterrichten, Kalender) und "Mehr". Kommt in Teil 2.
* Schritte einer Phase: beides, nacheinander aufdecken oder alle zeigen und den aktuellen hervorheben.
* Phase ohne Folie: letzte Folie bleibt stehen, dazu Startfolie und Tafel dunkel. Zu anderen Folien springen, auch aus früheren Einheiten, soll besser gehen.
* Stunde als Baukasten mit Plus (Phase nach Art anlegen, darunter Aufgaben, Think-Pair-Share als Aufgabentyp) und Presets (fertige Stundenverläufe). Kommt in Teil 2 und Paket 19.
* Idee Paar-Challenge beim Pair ("Pair with someone who ..."), Leonart war unsicher, ob sinnvoll. Als Paket 25 mit Frage aufgenommen.

Datenmodell (nur zusätzliche Felder, alte Stunden unverändert):
* `folien[].aus: true` blendet eine Folie aus. `UO.folienFolge(phase)` lässt sie weg, `UO.folienFolge(phase, { alle: true })` liefert sie mit `aus: true` (Editor). `setzeFolienFolge` behält `aus`. Sind alle gespeicherten Folien ausgeblendet und die Phase hat keine Aufträge, kommt keine leere Aufgabenfolie mehr dazu (vorher: leere Phase bekam immer eine).
* `phase.ohneFolie: true`: `folienFolge` liefert eine leere Liste. Mit `alle: true` kommen die gespeicherten Folien trotzdem (der Editor zeigt sie aber nicht, nur einen Hinweis).
* `phase.schrittweise: "aufdecken" | "hervorheben"`. `UO.schrittZahl(phase, folie, sprache)` zählt Aufträge mit Text (Aufgabenfolie) oder Schritte (Think-Pair-Share), sonst 0. `UO.halte(stunde, sprache)` liefert alle Halte der Stunde: je Folie einer, bei schrittweisen Folien je Schritt `{ phaseId, folieId, schritt }`, eine Phase ohne Folie `{ phaseId, folieId: null }`.
* `UO.folienSchritt(stunde, phaseId, folieId, richtung, schritt?, sprache?)` geht über diese Halte. Ohne Schritte verhält es sich wie vorher (alte Tests unverändert grün).
* `UO.tafelDaten` nimmt `schritt` und liefert `schritt: { modus, nr, von }` oder null. Ohne `schritt` steht alles da (auch für schrittweise Phasen, zum Beispiel in "Andere Folie zeigen").
* `live/tafel` hat neu `schritt`, `ansicht` kennt neu `start` und `dunkel`, `frueher` hat neu `reiheId` (andere Reihe desselben Fachs). Bei einer Phase ohne Folie schickt die Lehreransicht Phase und Folie des letzten Halts mit Folie (`un.halt`), ohne solchen Halt die Startfolie.
* Prüfung: unbekanntes `schrittweise` und nicht-boolesches `ohneFolie` sind Warnungen. Bereinigung löscht `ohneFolie` ungleich true, unbekanntes `schrittweise` und `aus` ungleich true.

Oberfläche:
* Tafel: `.tf-schritte > li.tf-zu` ist `visibility:hidden` (Platz bleibt, nichts springt), `li.tf-akt` hat den hellen Fachgrund und links einen Balken in der Fachfarbe. Kein `opacity`. Kästen an verdeckten Aufträgen fehlen. `.tf-dunkel` ist eine fast schwarze Fläche ohne Text.
* Lehreransicht: Phasenleiste ohne Pfeile, unter der Folie "Zurück" und ein großer "Weiter" mit dem Namen des nächsten Halts, beim Aufdecken "Alles aufdecken", Halte der Phase als kleine Knöpfe (IDs `un-fo-<folie>` für den ersten Schritt, `un-fo-<folie>-s<n>` für weitere). Werkzeuge: `#un-start-folie`, `#un-dunkel`, `#un-wo` (zweiter Klick zurück zur Phase), `#un-suchen` öffnet `#su-dialog` mit Reihe, Stunde und Folien als kleine Bilder (`#su-<phase>-<folie>`). "Tafel öffnen" sitzt jetzt oben bei den anderen Knöpfen. Die Auswahlliste "frühere Folie" ist weg.
* Editor: je Phase `#ed-<pid>-fo-an` (Haken "Folie an der Tafel") und `#ed-<pid>-fo-schritte`, je Folie `#ed-<pid>-fo-<fid>-aus`. Der Editor ist sonst unverändert lang, das ist Teil 2.
* `prompts/00` und `handoff.md` Datenmodell v2 kennen die drei Felder.

Geprüft:
* `node --test test/core.test.mjs` 101 Tests (100 bestanden, 1 übersprungen), davon neu "Paket 24".
* `node test/ui.mjs` (angepasst: "Andere Folie zeigen" statt Auswahlliste).
* Echte Daten (`.daten/store.json`, Kopie, Chromium): `echt-englisch`, `echt-planung`, `echt-tps` und neu `test/echt-p24.mjs` (s08: p1 aufdecken, zwei Bilder ausgeblendet, p6 leere Folie ausgeblendet, p2 ohne Folie, Tafel dunkel, Startfolie, andere Folie aus s07, Tafel im zweiten Fenster zeigt den Schritt, Editor-Schalter speichern bereinigt).
* Kontrast mit `.daten/store-p24.json` (Kopie von store-p14 mit p1 hervorheben, p7 aufdecken, p2 ohne Folie), Fälle Lehreransicht p1, p7 nach zwei Schritten, p2, Suchdialog: 0 unter AA, alles ab 7:1.
* Nicht geprüft: echtes Gerät, Fernbedienung, zweites Gerät über die Datenbank (nur die Attrappe), Touch.
* Befund: s08 p1 mit beiden Kästen ragt der Hilfe-Kasten in die Fußzeile. Lag schon vorher so, gehört zu 18a.

## Look der App (19.12.2026)

Auftrag von Leonart im Chat: Die App soll ansehnlicher werden, nicht super modern, aber clean und nicht wie eine Baustelle. Weg von fetten Schriften, eher dünn, serifenlos, feine Striche.

* Schrift: Manrope (Google Fonts, 300 bis 600) als `--ui` in `:root`. Ersetzt Source Sans 3 und Georgia in allen Regeln außerhalb der Tafelfolien. Tauschen geht an einer Stelle (`--ui` und der `<link>` im Kopf). Die Wahl ist meine, Leonart hat nur die Richtung vorgegeben.
* Keine Kapitälchen mehr. Überschriften Gewicht 500, Seitentitel 300 in 1,75rem. `font-weight:700` ist überall außerhalb der Tafel 600, Knöpfe 500.
* Ränder: 2 px wurden 1 px, Akzentbalken links und oben 4 px statt 6 bis 12 px. Eingabefelder haben einen Rand in #8a838e (über 3:1 gegen Weiß). Hintergrund #f5f4f6, Linien #d9d5dc.
* Kopfleiste hell mit feiner Linie, aktiver Menüpunkt als graue Fläche statt Unterstrich.
* Umsetzung: Die alten Regeln sind direkt angepasst (Schrift, Gewicht, Randbreiten per Skript, Regeln mit `.tf` ausgenommen), dazu ein Block "Look" am Ende des `<style>` mit den Überschreibungen. Neue Oberfläche sollte gleich so gebaut werden.
* Tafelfolien unverändert (Source Serif 4 und Source Sans 3, Entscheidung Paket 5a). Frage an Leonart steht in PLAN.md.
* In der Lehreransicht zeigen die Knöpfe der Folien einer Phase nur Nummer und Art ("3. Bild"), der volle Name steht im Tooltip. Vorher waren es lange Titel, die drei Zeilen füllten.
* Geprüft: alle Tests wie in Paket 24, Teil 1, Kontrast mit `.daten/store-p24.json`: 0 unter AA, alles ab 7:1. Bildschirmfotos in Chromium bei 1280 px (Heute, Stundendialog, Katalog, Editor s08, Unterricht). Die Schrift lädt von fonts.googleapis.com; ob das im claude.ai-Rahmen auf Leonarts Geräten lädt, ist nicht geprüft (vorher kamen Source Sans und Source Serif von dort, also wahrscheinlich ja). Fällt sie aus, greift Segoe UI oder die Systemschrift.

Rückmeldung Leonart (19.12.2026): Die neue Schrift gefällt ihm besser. Die Tafelfolien bleiben vorerst, wie sie sind (Source Serif 4, Paket 5a). Paar-Challenge (Paket 25) im Hinterkopf behalten, nach hinten geschoben.

## Paket 24, Teil 2: Planen und Menü (19.12.2026)

Auftrag von Leonart im Chat ("Mach weiter mit Teil 2"), nach den Entscheidungen vom 18.12.2026 (siehe Teil 1).

Entscheidungen beim Bau:
* Menü: Heute, Planen (`#planen`), Unterrichten, Kalender, dazu `<details id="nav-mehr">` mit Prüfung, Prompts und Reihen im Überblick. `#planen` zeigt die bisherige Katalogansicht. `#katalog`, `#reihen` und `#editor` bleiben als Adressen und markieren "Planen" als aktiv. Eine Umleitung aller drei auf eine Ansicht wurde nicht gebaut: Reihenübersicht und Editor sind zu verschieden, und die Tests und Links zeigen auf sie.
* Ein Klick auf eine Karte in Planen öffnet die Reihe im Editor (`edOeffnen`), nicht mehr den Überblick.
* Phasen im Editor sind zugeklappt, bis man sie öffnet. Der Zustand steht nur im Speicher (`ed.auf`, je Phase), nicht in der Datenbank. `window.__UO_ALLE_AUF = true` öffnet für Tests alle Phasen und alle Auftragsdetails; alle Testseiten setzen es, außer `test/echt-editor.mjs` und dem Kontrastfall `editor-zu`.
* Zugeklappte Phase: Kopf mit Nummer, Phasenart, Titel und Sozialform (bricht um, wird nicht abgeschnitten), Zeit von bis. Darunter je Auftrag eine Zeile (mit Auslassungspunkten) und die Folien als Text. Kleine Folienbilder wären zu teuer gewesen (je Folie ein ganzer Tafelknoten); steht jetzt in Paket 26, Teil B (`PLAN.md`).
* Auftrag offen: Text und "Erwartung in einer Zeile" sichtbar, alles andere unter `<details id="ed-<pid>-<aid>-mehr">`. Offen gehaltene Details merkt sich `ed.aMehr`.
* Neue Phasenart `diskussion` (Diskussion, Discussion) in `UO.PHASENTYPEN`, nach `erarbeitung`. Steht in `prompts/00-projektanweisung.md`. Kein neues Feld.
* Plus-Leiste legt die Phase mit `phasentyp` an und setzt den Titel auf den Namen der Art in der Sprache des Fachs. Ohne Titel sperrt die Prüfung das Speichern ("Titel fehlt"), deshalb der Vorschlag.
* "+ Think-Pair-Share" in der Phase legt drei Aufträge aus `UO.TPS_STANDARD` an, Text mit "THINK: ", "PAIR: ", "SHARE: " davor, Sozialform je Schritt, und setzt `schrittweise: 'aufdecken'`, wenn noch nichts gesetzt ist. Die Folienart `tps` bleibt; ob sie gebraucht wird, steht als Frage in `PLAN.md`.
* Hinweise der Prüfung (`pruefeStunde` auf der bereinigten Stunde) stehen als `<details id="ed-hinweise">` oben an der Stunde, rot bei Fehlern.

Befunde:
* `edVorschauPlanen` setzte nach dem Tippen `li.className` neu und warf dabei `zu` weg, alle Phasen sprangen auf. Behoben, `echt-editor` prüft es.
* Bei 390 px ragte die Auswahl "Reihe wechseln" 16 px über den Rand (Flex-Kind ohne `min-width:0`). Behoben.

Geprüft:
* Chromium, echte Daten (Kopie aus `.daten/store.json`), Englisch s08: `test/echt-editor.mjs` (neu: Menü, Planen öffnet Editor, Phasen zu, Breite der Kurzfassung, auf und zu ohne Schreiben, Plus-Leiste mit Diskussion, Titel auf Englisch, Think-Pair-Share, Speichern). Höhe zugeklappt: Verlauf 1.051 px, Seite 2.174 px bei 1280 px; aufgeklappt Verlauf 15.022 px.
* `core` (100), `ui`, `echt-englisch`, `echt-planung`, `echt-tps`, `echt-p24`, Kontrast mit `.daten/store-p24.json` (neu mit Fall `editor-zu`): alles mindestens 7:1.
* Breiten 1280, 768, 390 px ohne waagrechtes Scrollen im Editor.

Nicht geprüft: echte App im Browser von Leonart, Touch, andere Browser als Chromium, Religion im Editor mit zugeklappten Phasen (nur über die Tests mit Fixtures).

## Hintergrundpaket 26 angelegt (19.12.2026)

Leonart wollte ein Paket für alles, was ohne seinen fachlichen Input gebaut werden kann. Paket 26 hat fünf Teile, je eine Sitzung: A Prüfung (früher 17, nur Warnungen), B Planen (früher 24 Rest, dazu Phase aus einer anderen Stunde holen aus 19), C Advance Organizer (früher 8), D Varianten vergleichen (Teil von 20), E Zufallsgruppen und Timer (Teil von 9). Die Reste von 9, 19 und 20 bleiben als eigene Zeilen, weil sie Inhalte oder Entscheidungen von Leonart brauchen. Teile nie gleichzeitig bauen, alle ändern `src/app.html`.

## Paket 26, Teil A: Prüfung beim Speichern (19.12.2026)

* Entscheidung: Alle neuen Prüfungen sind Warnungen, nie Fehler. Sie stehen in `UO.pruefeSpeichern` (core.js), aufgerufen am Ende von `pruefeStunde`. Das Speichern wird nicht gesperrt, solange Leonart die Frage dazu nicht beantwortet hat.
* Regeln: (1) Phasenminuten, die nicht durch 5 teilbar sind. (2) Summe der Phasen gegen Stundenminuten und doppelte IDs innerhalb der aktiven Phasen gab es schon (Warnung beziehungsweise Fehler), unverändert. (3) Auftrags-IDs, die in zwei verschiedenen Plätzen vorkommen, wenn mindestens einer davon Archiv oder Variante ist. Varianten desselben Platzes teilen ihre Auftrags-IDs absichtlich und warnen nicht. Dazu doppelte Phasen-IDs im Archiv, doppelte Variantendokumente (gleicher Platz, gleiche Variante) und Variantendokumente, deren Phase eine andere ID trägt als `phaseId`. (4) Mehrzeiliger Erwartungshorizont (Zeilenschaltung im getrimmten Text), nur wenn `ctx.sprache === 'en'`.
* Kontext: `pruefeStunde` bekommt optional `ctx.sprache` und `ctx.varianten` (Variantendokumente der Stunde). Ohne sie entfallen Regel 4 und die Variantenprüfung. Die App liefert beides im Editor und in der Prüfansicht über `varDocsPruefung` (Abo auf `.../varianten` je Stunde, rendert neu, sobald Daten da sind).
* Unsicher: Der Plan nennt "mehrzeiliger Erwartungshorizont in Englisch" ohne Begründung. Ich habe es als "Zeilenschaltung im Text" gedeutet. Frage steht in PLAN.md.
* Geprüft: `node --test test/core.test.mjs` 103 bestanden (drei neue), einer übersprungen. `node tools/build.mjs`, `node test/ui.mjs`. Echte Daten per `db_get` geholt: Englisch s07 und s08 mit allen 19 Varianten, `pruefeStunde` mit `sprache: 'en'` liefert keine Meldung.
* Nicht geprüft: `echt-*`-Skripte und Kontrast (kein `.daten/store.json` in dieser Sitzung, Oberfläche nur um Meldungstext in bestehender Liste erweitert), die Anzeige in der echten App, Religion mit echten Daten.

## Paket 26, Teil B und C: Planen und Advance Organizer (19.12.2026)

Auftrag von Leonart im Chat: "Abweichend vom Plan: Paket 26, Teil B & C". Beide Teile in einer Sitzung, obwohl der Plan je Teil eine Sitzung vorsah.

Teil C, Entscheidungen:
* Datenmodell: `advanceOrganizer.stationen[]` nimmt Text oder `{ text, unterthemaId }`. Text bleibt gültig, die App ordnet ihn über Kurzname, Titel oder Leitfrage eines Unterthemas zu (Groß- und Kleinschreibung egal, `UO.aoStationen`). Als Objekt gilt `unterthemaId`, auch leer (bewusst keinem Unterthema). Neues Feld `kompetenzen[]`. Ein unbekanntes Unterthema ist eine Warnung, falsche Form ein Fehler (`pruefeReihe`).
* Bereinigen (`UO.bereinigeAo`, `UO.bereinigeReihe`, ersetzt `normReihe` im Editor): eine Station ohne Feld `unterthemaId` bleibt Text. So schreibt der Editor nur dort Objekte, wo im Editor ein Unterthema gewählt wurde. Ändert man nur den Text einer Textstation, bleibt sie Text und die Zuordnung über den Namen kann dabei wegfallen (im Editor als "über den Namen" sichtbar).
* Folie: die Station, deren Unterthema das der Stunde ist, hat einen gefüllten Kreis in der dunklen Fachfarbe und "Hier sind wir" / "We are here"; Stationen davor haben hellen Fachgrund. Kompetenzen stehen neben den Zielen ("Kompetenzen" / "Skills", meine Wahl, gefragt in PLAN.md).
* Station für Station: läuft über das vorhandene `phase.schrittweise`. `UO.schrittZahl`, `UO.halte` und `UO.folienSchritt` haben einen neuen letzten Parameter `reihe`; ohne ihn hat die Organizerfolie keine Schritte (alte Aufrufe unverändert). Beim Aufdecken endet die Verbindungslinie an der letzten sichtbaren Station (`--bis`). Eigene Klassen statt `.tf-schritte`, weil dessen `::before` die Kreiszahl überschrieben hätte.
* Editor: eigener Modus "Advance Organizer bearbeiten" (`#ed-ao`) neben "Unterthemen und Leitfragen". Felder `#ed-ao-lf`, je Station `#ed-ao-st-<i>-text`, `-ut`, `-hoch`, `-runter`, `-weg`, `#ed-ao-plus`, `#ed-ao-aus-ut` (nur ohne Stationen), `#ed-ao-ziele`, `#ed-ao-komp`. Vorschau mit Wahl der Stunde (`#ed-ao-stunde`), `#ed-ao-gross`. Gespeichert wird mit der Reihe, im Änderungsprotokoll steht "Advance Organizer". Die Organizerfolie in einer Phase hat einen Knopf dorthin.
* Befund Religion "Wirklichkeit und Wahrheit": 7 Stationen, 4 Unterthemen. Konstruktivismus, Mythos/Logos und Kreationismus haben kein Unterthema, die Stunden dazu markieren die Station ihres Unterthemas. Frage in PLAN.md.

Teil B, Entscheidungen:
* "+ Folie" (`#ed-<pid>-fo-plus`) klappt Kacheln auf (`#ed-<pid>-fo-neu-<typ>`, Name und Kurzbeschreibung aus `FOLIEN_KURZ`). Die Auswahlliste ist weg, `test/ui.mjs` ist umgestellt.
* Zugeklappte Phase: Folien als kleine Bilder (56 px breit, höchstens drei je Zeile) rechts neben den Aufträgen, `#ed-<pid>-bilder`, Text der Folienliste im `title` und unsichtbar für Vorlesehilfen. Je Bild ein echter Tafelknoten (`edMiniFolie`), Reihe und Stunden einmal je Zeichnen (`edMiniKontext`). Ergebnis s08 bei 1280 px: Seite 2.086 px statt 2.174, Verlauf 921 statt 1.051 px. Aufträge werden dafür früher abgeschnitten.
* Vorschau-Schalter `#ed-vo-rechts` / `#ed-vo-phase`, gemerkt in `localStorage` (`uo-vorschau-ort`), Standard rechts. An der Phase steht die Vorschau in der gewählten offenen Phase (sonst der ersten offenen) als zweite Spalte, der Editor hat dann zwei Spalten (`.ohne-rechts`). Ist keine Phase offen, bleibt sie rechts. Tippt man in einer anderen offenen Phase, wandert sie mit (`edVorschauPlanen`). Die Wahl "Phase 1, Phase 2 ..." entfällt dort. Unter 900 px steht sie unter den Feldern der Phase.
* Phase holen: Chip "aus anderer Stunde ..." (`#ed-phase-holen`) in der Plus-Leiste, Auswahl der Reihe des Fachs (`#ed-ph-reihe`), je Phase "Ansehen" und "Holen" (`#ed-ph-<sid>-<pid>`). `UO.phaseHolen` kopiert mit neuer Phasen-ID (auch gegen Archiv und Variantendokumente), neuen Auftrags-IDs (auch gegen Varianten) und neuen Folien-IDs; die Aufgabenfolie mit ID `aufgaben` behält sie. `variante` fällt weg, `unterthemaId` der Phase nur, wenn es das Unterthema in der Zielreihe nicht gibt. Die Kopie kommt ans Ende und ist offen. Kein Herkunftsvermerk (Frage in PLAN.md). In der eigenen Reihe zählt der Entwurf im Editor, in anderen Reihen die Datenbank.

Geprüft:
* `node --test test/core.test.mjs` 107 bestanden, einer übersprungen (vier neue Tests Paket 26 B und C). `node tools/build.mjs`, `node test/ui.mjs`.
* Echte Daten (`.daten/store.json`, in dieser Sitzung mit `db_list` neu gezogen: Fächer, Reihen, Stunden beider gefüllter Reihen, Varianten von s08, Lerngruppen, Läufe, Logbuch der zwei Läufe mit Einträgen, Termine, Kalender, Feiertage; nicht gezogen: Logbücher anderer Läufe und Varianten anderer Stunden, die waren leer oder fehlen): `echt-englisch`, `echt-planung`, `echt-tps`, `echt-p24`, `echt-editor` (Breitenprüfung ohne das Innere der kleinen Folien) und neu `test/echt-p26.mjs` (Folienbilder und Höhe, Kacheln, Vorschau an der Phase und zurück, Phase p2 aus s07 in s08 geholt und gespeichert ohne Fehler und ohne doppelte IDs, Organizer von "Individual and Society" im Editor geändert und gespeichert, Tafel in der Lehreransicht mit Organizer in s08 Phase 1 und Aufdecken, 768 und 390 px ohne waagrechtes Scrollen). Rauchtest Religion im Editor ohne Fehler.
* Kontrast mit `.daten/store-p26.json` (Kopie ohne die drei leeren Englisch-Reihen, damit der Editor mit einer Stunde öffnet), `KFACH=englisch KUNT='#un-start-englisch-lk11-2026-27|#un-los' KOFFEN='#un-weiter'`, neue Fälle `editor-kacheln`, `editor-phholen`, `editor-vorschau-phase`, `editor-ao`, `editor-ao-gross`: 0 unter AA, alles ab 7:1. Die Kreiszahlen der Stationen (Pseudo-Elemente, misst das Skript nicht) nachgerechnet: Weiß auf dunkler Fachfarbe 8,1:1 (Englisch), 10,5:1 (Religion); dunkle Fachfarbe auf Fachgrund 7,3:1 und 8,9:1.
* Nur Chromium. Nicht geprüft: echte App im claude.ai-Rahmen, Speichern in die echte Datenbank, Touch, Tafel-Laptop, zweites Fenster mit dem Organizer, Bilder in den kleinen Folien (laden im Test nicht, die Beschreibung ist dort unsichtbar gemacht), Leistung bei Stunden mit sehr vielen Folien.

## Paket 27, Teil A: Oberfläche mit Impeccable durchgesehen (19.12.2026)

Auftrag von Leonart im Chat: "Insgesamt das UI mit /impeccable überarbeiten". Auf Rückfrage: erst nur ein Bericht, ohne Tafelfolien, als eigenes Paket vor Paket 11.

* Werkzeug: Skill Impeccable von Paul Bakaus (github.com/pbakaus/impeccable, Version 4.13.16, Engine 0.1.51), nur im Container dieser Sitzung installiert, nicht im Repo. Ponytail (DietrichGebert/ponytail) wurde ebenfalls nur im Container installiert, Leonart will es nicht im Repo.
* Bericht: `berichte/2026-12-19-oberflaeche-impeccable.md`. 26 von 40 Punkten nach Nielsen, technische Prüfung 10 von 16 (Leistung nicht gemessen). Zwölf Befunde: 0 sehr wichtig, 2 wichtig, 7 mittel, 3 klein.
* Befund mit Ursache im Code: Der Block "Look" setzt in Zeile 694 `.sp, .un-gruppe, .un-auftrag, .leer { border-color:var(--line) }`. Das überschreibt bei `.un-gruppe` den oberen Rand in Fachfarbe (Zeile 245). Die Karten auf "Unterrichten" sind deshalb seit dem 19.12. grau statt gelb oder lila.
* Überlauf bei 390 px, im Browser gemessen: Kalender 657 px (Tabelle "Zeitraum, Kalendertage ..."), Prüfung 428 px (lange `code`-Pfade), "Reihen im Überblick" 414 px (`#reihenwahl`). Alle anderen Ansichten bleiben bei 390 px.
* Zielgrößen: im Editor mit offener Phase vier Schalter unter 24 px (`#ed-p1-fo-an` 22 x 22, `#ed-p1-fo-f10-voll` usw. 18 x 22). Sonst nichts unter 24 px auf Heute, Editor und Kalender.
* Detektor (`impeccable detect --json src/app.html`): ein Treffer, der Fachfarbenbalken an `.std.haupt.heute`. Das ist die Entscheidung aus dem Look vom 19.12. und bleibt.
* Entscheidungen von Leonart (19.12.2026): alle zwölf Befunde umsetzen. Lehreransicht: unter der Folie nur Zurück, Weiter und Folienknöpfe, die übrigen Tafelwerkzeuge eingeklappt in einem Fach. Wörter wie "Läufe", "Rahmen", "Skizze", "Verbunden" verständlicher machen, Vorschläge zur Auswahl vor dem Einbau.
* Geprüft: Chromium, Kopie der echten Daten (`.daten/store.json`, Attrappe, heute = 14.12.2026), 1280 x 900 und 390 x 844, alle Ansichten außer dem Tafelfenster. Nicht geprüft: Safari, iPad, Tafel-Laptop, Touch am echten Gerät, Ladezeit, Live-Einblendung des Detektors. Die Bewertung lief in einer Sitzung statt in zwei getrennten Prüfern, wie Impeccable es vorsieht.
* Der Englischteil der Lehreransicht (Knöpfe auf Englisch bei deutscher Navigation) ist die Entscheidung aus Paket 13 und kein Befund.

## Paket 27, Teil B: Oberfläche überarbeiten (20.12.2026)

Auftrag aus `PLAN.md`, Startsatz ohne Abweichung. Leonart wollte dazu `/impeccable doctor`.

* Impeccable in dieser Sitzung: nicht installiert und nicht im Plugin-Katalog. Das Repo `pbakaus/impeccable` ließ sich in den Arbeitsordner klonen, das Starten seines Programms (`scripts/impeccable doctor --json`) hat die Sicherheitsprüfung der Umgebung aber blockiert. `doctor` von Hand nach `reference/doctor.md` und dem Quelltext (`crates/context/src/doctor.rs`, `staleness.rs`): Er prüft nur Impeccable-eigene Dateien (`PRODUCT.md`, `DESIGN.md`, `.impeccable/`). Keine davon liegt im Repo, also keine Befunde. `init` (legt `PRODUCT.md` an) ist ein Gespräch mit Leonart und wurde nicht gestartet. Die Gegenprüfung des Berichts lief deshalb von Hand, nicht mit der Engine.
* F1, F9: Kalendertabellen stehen in `.tab-rahmen` (eigener Scrollrahmen) und werden unter 600 px zur Liste (`.tabelle.stapel`, Beschriftung je Zelle aus `data-l`). `.dok code` und Meldungen brechen überall um, `#reihenwahl` und Auswahlen in `.werkzeug` sind auf 100 % begrenzt.
* F2 (Entscheidung Leonart 19.12.2026): In der Lehreransicht liegen Startfolie, dunkel, Wo sind wir, andere Folie, Fußzeile und Timer in `details#un-werkzeuge` ("Tafel-Werkzeuge"), die Vorschau der nächsten Folie in `details#un-danach` ("Danach", Englisch "Coming up", weil "Next" schon der Weiter-Knopf heißt). Beide sind zu. Auf oder zu merkt sich `unFach` im Speicher der Seite, also bis zum Neuladen. Ein laufender Timer steht auch im eingeklappten Fach in der Zusammenfassung. Tests setzen `window.__UO_ALLE_AUF`, dann sind beide Fächer offen (wie bei den Phasen im Editor). Die Vorschau einzuklappen war meine Auslegung von "nur Zurück, Weiter und Folienknöpfe", Frage an Leonart steht im Plan.
* F3: Editor-Kopf: links "‹ Alle Reihen", Titel, darunter `.ed-wege` (Reihe wechseln, Überblick, Unterrichten ...). Rechts `.ed-leiste` als Gruppe "Speichern": Status oben, darunter Rückgängig, Verwerfen, Speichern. Unter 600 px steht die Gruppe über die ganze Breite.
* F4: `.un-gruppe` hat jetzt denselben Aufbau wie `.sp` auf Heute (Kopf in Fachfarbe, Inhalt weiß). Regel für Hauptknöpfe: `.knopf` steht in `--fachdunkel`, sobald die Ansicht zu einem Fach gehört, ohne Fach in `--dunkel`. "Reihen im Überblick" bekommt dafür `fachStil` am Wurzelelement.
* F5: Seitentitel "Unterrichten" wie im Menü. Der Hinweis verweist auf Planen ("Reihe öffnen, dann Unterrichten ...") statt auf die Ansicht Reihen. F6 (Läufe, Skizze, Rahmen, Verbunden) ist nicht umbenannt, die Vorschläge stehen unter "Oberfläche" in `PLAN.md`.
* F7: Schalter (`.ed-check`, `.pl-haken`, `.td-haken`) 24 x 24 px, `flex:none`, die Zeile bleibt 44 px hoch und als Ganzes klickbar. Nebenbei gefunden: Die Zeilen "Erwartung" (`details.eh1 > summary`) waren 23 px hoch, jetzt mindestens 24.
* F8: Ein `:root` mit allen Werten der Oberfläche (neu `--dunkel`, `--feldrand`, `--grund`, `--grund-hell`, `--grau`, `--hover`, `--gewaehlt`, `--warn-text`; `--line` und `--bg` mit den Werten aus dem Look). Grautöne außerhalb der Tafelfolien durch Namen ersetzt, Tafelfolien (`.tf`) unberührt. Zusammengeführt: Seite, Überschriften, Seitenkopf (jetzt `body > header`), Menü (jetzt `#hauptnav`), `.knopf`, `.knopf.hell`. Befund dabei: Die Regel `header { display:flex ... }` galt für jedes `header`-Element, auch in Karten (`.sp`, `.pk`). Die Karten erbten davon die feine Linie unten, die steht jetzt ausdrücklich an `.sp > header` und `.pk > header`. Zweiter Befund: `.fr-ok` ("Erledigt" in der Fristenliste) hatte eine eigene, schmalere Polsterung, die der Look-Block überschrieb. Sie steht jetzt auf dem sichtbaren Wert. Verschiedene Hexwerte im Stil: 62 vorher, 58 jetzt (der Großteil steckt in den Tafelfolien, den Sozialform- und den Kalenderfarben). Die übrigen Überschreibungen im Look-Block (`.un-*`, `.sp`, `.seg`, Ränder) sind nicht zusammengeführt.
* Bildvergleich F8: Rundgang `test/echt-p27.mjs` vor und nach F8 mit abgeschalteter Bewegung, 22 Bilder (11 Ansichten bei 1280 und 390 px) pixelgleich. Ohne `reducedMotion` unterscheiden sich schon zwei Läufe mit demselben Code auf "Heute" (Leucht-Animation der Karte).
* F10: `.sd-kopf` richtet oben aus, das Kreuz ist 44 x 44 statt 44 x 106. F11: `.k-karten { align-items:start }`, Feld in Fachfarbe 96 statt 118 px hoch. F12: Prüfung mit Umschalter "Nur Probleme" (Vorgabe) und "Alle", Fehler vor Warnungen vor dem Rest.
* Gegenprüfung des Berichts von Hand (eine Person, nicht zwei getrennte Prüfer, ohne Engine): Nielsen 30 von 40 (Einheitlichkeit 3, Erkennen statt erinnern 3, Ästhetik 3, Hilfe 3, Sprache bleibt 3 bis F6 gebaut ist). Technik 14 von 16 ohne Leistung (Barrierefreiheit 4: alle gemessenen Ziele ab 24 px, Kontrast ab 7:1; Farben 3; schmale Bildschirme 4: kein Überlauf in 11 Ansichten bei 390 px; Stimmigkeit 3).
* Geprüft: `node --test test/core.test.mjs` 107 bestanden, einer übersprungen. `node tools/build.mjs`. `node test/ui.mjs`. Mit echten Daten (`.daten/store.json`, am 19.12.2026 mit `db_list` neu gezogen, 74 Dokumente: Fächer, Lerngruppen, Läufe, Termine, Kalenderentscheidungen, Reihen, Stunden beider gefüllter Reihen, Logbuch der zwei Läufe, Varianten von s08, Kalender, Feiertage): `echt-englisch`, `echt-planung`, `echt-tps`, `echt-p24`, `echt-editor`, `echt-p26` und neu `echt-p27` (Rundgang mit Überlauf und Zielgrößen in 11 Ansichten bei 1280 und 390 px, dazu Lehreransicht mit eingeklapptem Fach, Fach bleibt offen, Pfeil rechts, Karten in Fachfarbe, Prüfungsfilter, Editor-Kopf). Kontrast mit `.daten/store-p27.json` (Kopie ohne die drei leeren Englisch-Reihen) und `KFACH=englisch KUNT='#un-start-englisch-lk11-2026-27|#un-los' KOFFEN='#un-weiter'`, neue Fälle `unterricht-zu` und `pruefung-alle`: 34 Fälle, 0 unter AA, alles ab 7:1. Alles in Chromium mit Attrappe der Datenbank, in die echte Datenbank wurde nichts geschrieben.
* Nicht geprüft: Safari, iPad, Tafel-Laptop, Touch am echten Gerät, Kontrast bei 390 px (das Skript misst bei 1280), Tafelfenster im Rundgang, Ladezeit.


## Paket 28: App einfacher bedienen (22.12.2026)

Auftrag Leonart, 22.12.2026: "Menü und Daten bleiben. Alles andere darf angefasst werden." Rückmeldung gibt Leonart anhand von Screenshots, deshalb ist nichts veröffentlicht, solange das Ja fehlt.

**Entscheidungen**

- Eine Stunde sieht überall gleich aus: Kopf mit Titel und Tagesziel, Phasenleiste (`phasenLeiste`), darunter genau eine Phase mit Folie links und Aufträgen rechts. Gilt für Dialog (`stundeAnsicht`), Editor und Lehreransicht. Das Zeitband und die Stundenkarten (`stundenKarten`) sind entfernt.
- Die Folie ist das Eingabefeld. Texte, die auf der Folie stehen, tragen `data-f` mit ihrem Pfad (`s.titel`, `p.titel`, `a.<id>.text`, `f.<feld>`). `edZiel` übersetzt den Pfad in die Stelle im Dokument, `edScharf` macht den Text beschreibbar. Enter legt den nächsten Auftrag oder Punkt an, Löschen in einem leeren nimmt ihn weg, aber nur, wenn am Auftrag sonst nichts hängt. Bis 760 px Breite öffnet ein Tipp ein großes Feld unter der Folie, weil die Schrift auf der kleinen Folie zu klein zum Schreiben ist.
- Rechts neben der Folie steht "Nur für dich, nie an der Tafel": Minuten, Art, Sozialform, Erwartung. Seltenes liegt unter "Mehr zur Folie", "Mehr zur Phase", "Mehr zur Stunde", "Mehr zur Reihe".
- Der Editor öffnet die Stunde an der Position des laufenden Laufs (`edPosition`), sonst die erste.
- Unterrichten startet direkt, wenn die Gruppe heute Unterricht hat und die Stunde dran ist. Sonst kommt weiter die Seite mit "Stunde starten". Unter `un-wechsel` lässt sich die Stunde wechseln oder der Start zurücknehmen (löscht den eben angelegten Logbucheintrag). Vorbereitung, Aufbau und "braucht aus" stehen in der laufenden Stunde eingeklappt unter `un-vorab`.
- Speichern von selbst 1,2 Sekunden nach der letzten Eingabe, sofort beim Verlassen der Ansicht. Im Autospeichern höchstens alle 15 Minuten eine Fassung je Dokument unter `fassungen/`. Bei Fehlern der Prüfung (zum Beispiel leerer Auftrag) hält das Speichern an und der Kopf nennt den Grund.
- Die Frage "alte Fassung als Variante behalten?" kommt nur noch, wenn die Phase laut Logbuch schon lief, und je Phase einmal pro Sitzung. Lief sie noch nicht, wird die aktive Variante geändert.

**Schalter für Tests:** `window.__UO_ALLE_AUF` (alle Phasen, alle Fächer offen, Speichern von Hand), `window.__UO_OHNE_AUTO` (nur Speichern von Hand), `window.__UO_OHNE_START` (kein Direktstart).

**Befunde**

- Im Dialog standen bei "Stelle im Lauf" die Phasen als "[object HTMLOptionElement]" statt als Namen. Das war vorher schon so, behoben, mit Test.
- Durch den Direktstart war "braucht aus der vorigen Stunde" zunächst aus der Lehreransicht verschwunden. `test/echt-planung.mjs` hat es gefunden, jetzt steht es unter `un-vorab`.
- Entfallen und in den Tests ersetzt: Ort der Vorschau (`ed-vo-*`), "Alle aufklappen", zugeklappte Phasen mit Kurzfassung, Wechsel Stundenkarten und Folie im Editor, Seite vor dem Start am Unterrichtstag.

**Geprüft** in Chromium mit Attrappe der Datenbank: `test/core.test.mjs`, `test/ui.mjs` (neu: Schreiben auf der Folie, Autospeichern, Rückgängig über das Speichern hinweg, Rückfrage, Direktstart zurücknehmen), alle `test/echt-*.mjs` mit einer Kopie der echten Daten, neu `test/echt-p28.mjs` als Rundgang bei 1280 und 390 px. `test/echt-p27.mjs` misst dieselben Breiten: kein waagrechtes Scrollen, kein Ziel unter 24 px. `test/kontrast.cjs` bei 1280 px: kein Text unter 7:1.

**Nicht geprüft:** echtes Handy mit offener Tastatur, Safari und Firefox (dort besonders das Schreiben auf der Folie, `contenteditable="plaintext-only"`), Tafel-Laptop, gleichzeitiges Schreiben mit einem Fachprojekt im Autospeichern, hochgeladene Bilder (in den Tests nur Platzhalter).

**Nachtrag 22.12.2026, Symbole auf der Aufgabenfolie** (Rückmeldung Leonart zu den Screenshots)

- Entscheidung Leonart: Immer nur ein Symbol je Auftrag. Sind es mehr, stehen sie untereinander.
- Ursache der Lücke: `.tf-aufgaben > li` hatte eine feste Spalte für zwei Symbole (8,4cqw), ein einzelnes stand links darin. Jetzt richten sich die Spalten nach dem Inhalt und gelten für alle Aufträge der Folie (`subgrid`), Symbol, Nummer und erste Textzeile sind auf gleicher Höhe zentriert. Die Symboldateien selbst sitzen richtig (Mitte je Symbol gemessen).
- Der Abstand zwischen Aufzählungspunkt und Text der Unterpunkte ist ebenfalls kürzer (aus der Kurzfassung von Paket 18a). Die Originalpunkte 32 bis 37 in claude/organizer-folienmaster.md liegen weiter nicht im Repo und sind nicht abgeglichen.
- Projektanweisung (`prompts/00`): höchstens ein Symbol je Auftrag, das für die Haupttätigkeit. Vorhandene Aufträge mit zwei Symbolen sind in der Datenbank nicht geändert.
- Geprüft in Chromium: neuer Test in `test/ui.mjs` misst Höhe und Abstände, alle 24 Aufgabenfolien aus "Individual and Society" passen in den Platz. Safari und Firefox nicht geprüft.
- `test/ui.mjs` lässt seine Teile jetzt zu viert gleichzeitig laufen (45 Sekunden statt über 100).

**Nachtrag 22.12.2026, Freigabe und Durchsicht**

- Leonart hat den Stand am 22.12.2026 freigegeben ("Den Stand kannst du schon auf jeden Fall hochladen"). Vorher geprüft: Die veröffentlichte Fassung war bytegleich mit dem Bau von `main`.
- Auftrag Leonart: Die App soll zuerst allgemein ein guter, umfangreicher Unterrichtsorganizer sein, die Anpassung an Leonart kommt später.
- Befund, geprüft mit leerer Datenbank und mit einer Kopie der echten Daten: In der App lassen sich Reihen als Skizze, Unterthemen, Phasen, Aufträge, Folien und Termine anlegen, aber keine Stunden, keine Lerngruppen, kein Stundenplan und keine Fächer. Eine Reihe ohne Stunden ist eine Sackgasse. 6 der 8 Reihen haben noch keine Stunde.
- Das Wochenraster hat kein "gültig ab". Ändert man es zum Halbjahr, ändern sich auch vergangene Tage mit der Anzeige "laut Plan".
- Es fehlen ganz: Hausaufgaben, PDF oder Druck, Sicherung außerhalb der Datenbank, Suche über alles. Frühere Fassungen liegen in derselben Datenbank und ersetzen keine Sicherung.
- Laut `describe_capabilities` gibt es für Seiten `downloads` (Datei anbieten) und `assets` (auch PDF). Die Seite hat bisher `db` und `assets`. Mit PDF nicht ausprobiert.
- Bewusst nicht vorgeschlagen: Schülernamen, Anwesenheit und einzelne Noten. Das sind personenbezogene Daten, dafür gibt es die Schulsoftware.

## Paket 29: Stunden in der App anlegen (22.12.2026)

**Entscheidungen**

- Neues Feld an der Reihe: `stundenArchiv: [{ id, nach, archiviert, laeufe?: [{ id, vorher, neu }] }]`. `nach` ist die Stunde, hinter der sie stand, `laeufe` merkt sich, welcher Lauf beim Archivieren weitergerückt ist. Das Dokument der Stunde bleibt liegen, die ID bleibt vergeben und wird nie neu benutzt.
- Neue Stunde: Einstieg, Erarbeitung, Abschluss (in Englisch auf Englisch), sofort offen. Eine Reihe ohne Unterthemen bekommt dabei eines mit dem Titel der Reihe, aus `reife` "skizze" wird "rahmen".
- Minuten: häufigste Blocklänge aus dem Wochenraster der Gruppe, die einen Lauf dieser Reihe hat. Fehlt sie dort, die übliche Länge in der Reihe, dann Stundenzahl mal Schulstunde, zuletzt 45.
- "Mehrere auf einmal": eine Zeile je Stunde, ohne Phasen. In einer solchen Stunde setzt ein Knopf die drei Phasen ein.
- Kopieren geht in jede Reihe desselben Fachs. Die Kopie hat eigene Dokumente und keine Verbindung zum Original.
- Anlegen, Kopieren, Archivieren und Zurückholen schreiben sofort. Offene Änderungen werden vorher gespeichert, danach ist der Verlauf von Rückgängig leer. Sonst könnte Rückgängig eine neue Stunde aus der Liste nehmen, deren Dokument schon steht. Vor jedem Umbau liegt eine Fassung der Reihe unter `fassungen/`.
- Archivieren: Zuerst rücken die Läufe auf die nächste Stunde, sonst auf die vorige, sonst haben sie keine Position. Erst dann ändert sich die Reihe. Eine Stunde, die gerade läuft, lässt sich nicht archivieren. Beim Zurückholen geht die Position nur zurück, wenn der Lauf seither nicht weitergegangen ist.
- "Nicht in der Reihe" zeigt auch Stunden, deren Dokument in der Datenbank liegt, die aber nie über die App archiviert wurden. Beispiel: "Cheever: The Fourth Alarm" (Englisch s06), von Leonart am 13.12.2026 gestrichen.
- "Unterrichten" aus dem Editor bei einer Reihe, deren Lauf erst geplant ist, während eine andere läuft: Der Dialog fragt, ob die bisherige als abgeschlossen gilt. Der Haken ist gesetzt, wie bisher bei neuen Läufen. Frage an Leonart steht in `PLAN.md`.
- Nicht gebaut, weil die Zustimmung fehlt: Logbucheintrag erst beim ersten "Weiter".
- `prompts/00` kennt das Archiv jetzt: Das Fachprojekt löscht keine Stunden und benutzt archivierte IDs nicht neu. Die Fachprojekte in claude.ai haben den neuen Text erst, wenn Leonart ihn dort einsetzt.

**Befunde**

- Das Raster von Religion GK 11 (Freitag, 1. und 2. Stunde) hat keine Minuten. Vorhandene Religionsstunden stehen auf 90, Englisch rechnet mit 40 je Schulstunde.
- Laufen zwei Reihen einer Gruppe gleichzeitig, zeigt Heute nur die erste laufende.
- `test/kontrast.cjs` bricht ab, wenn ein Klickziel in den Daten fehlt, und prüft die Fälle dahinter dann nicht. Neu ist `NUR='muster'`, damit laufen einzelne Fälle für sich.

**Geprüft** in Chromium mit Attrappe der Datenbank: `test/core.test.mjs` (acht neue Tests), `test/ui.mjs` (neuer Teil), neu `test/echt-p29.mjs` mit einer Kopie der echten Daten bei 1280 und 390 px. Darin bekommt "The Kite Runner" drei Stunden, eine mit Folien, und wird unterrichtet, dazu Archivieren und Zurückholen samt Position und Logbuch. Die übrigen `test/echt-*.mjs` liefen ebenfalls durch. Kontrast: neue Ansichten mit Fixture und echten Daten, kein Text unter 7:1. Die Fälle von `test/kontrast.cjs` liefen in mehreren Teilen. Ob dabei jeder alte Fall mit echten Daten drankam, ist nicht belegt.

**Nicht geprüft:** Anlegen und Archivieren gegen die echte Datenbank, echtes Handy, Safari und Firefox, Tafel-Laptop, gleichzeitiges Schreiben mit einem Fachprojekt. In die echte Datenbank hat die Sitzung nichts geschrieben.

## Paket 30: Klassen und Stundenplan (22.12.2026)

Auftrag Leonart, 22.12.2026: gleich im selben Chat nach Paket 29.

**Entscheidungen**

- Leonart, 22.12.2026: "Immer der erste Block des Tages sind 90 Minuten, danach 80 Minuten." Umgesetzt als 45 Minuten je Schulstunde in der 1. und 2. Stunde, danach 40 (`UO.schulstunde`). Die Vorgabe greift nur, wo im Stundenplan keine Minuten stehen, und wird nicht in die Dokumente geschrieben. Annahme: Eine einzelne Stunde dauert die Hälfte des Blocks. Dass Religion Klasse 7 (7./8. Stunde) damit 80 Minuten hat, folgt aus der Regel, Leonart hat es nicht einzeln bestätigt.
- Neues Feld an der Lerngruppe: `stundenplaene: [{ ab, wochenraster, turnusAnker? }]`. `wochenraster` bleibt der erste Plan. An einem Tag gilt der letzte Eintrag mit `ab` <= Tag (`UO.planAm`). Alte Dokumente ohne das Feld verhalten sich wie vorher. Alle Stellen, die Unterrichtstage rechnen, gehen über `UO.bloecke`.
- Fehlt der Anker an einem späteren Plan, gilt der der Gruppe. Deshalb löscht die App ihn auch dann nicht, wenn der erste Plan keine A- und B-Wochen mehr hat.
- Neue Ansicht `#klassen` unter "Mehr", weil das Menü oben nach Leonarts Wort (Paket 28) bleibt. Dort: Wochenübersicht aller Klassen zu einem wählbaren Tag, Karten je Klasse, Fächer.
- Zwei Wege am Stundenplan: "Neuer Stundenplan ab ..." für einen Wechsel, "Korrigieren" für einen Fehler im vorhandenen Plan. Doppelt belegte Stunden werden gemeldet, sperren aber nicht.
- Neues Schuljahr: neue Lerngruppe mit `vorgaenger`, Jahrgang und Zahl im Namen plus eins, Noten-Soll übernommen, Stundenplan nur auf Wunsch. Läufe, Termine und Logbuch bleiben bei der alten Gruppe und stehen auf ihrer Karte unter "Reihen und Logbuch".
- Entfernen geht nur bei Klassen ohne Lauf, Termin und Kalenderentscheidung, mit zwei Klicks. Fächer lassen sich nicht entfernen.
- Fachfarben sind eine feste Auswahl von zwölf. `test/ui.mjs` misst je Farbe mindestens 7:1 für die Schrift darauf und für die dunkle Variante auf Weiß. Eine freie Farbwahl könnte das nicht garantieren.
- Jede Änderung an Fach oder Klasse legt die alte Fassung unter `.../fassungen/<zeit>` ab. Eine Oberfläche zum Zurückholen gibt es dafür nicht.
- "In drei Schritten zur ersten Stunde" steht auf Heute, solange Fach, Klasse oder Reihe fehlen, auch zu Beginn eines neuen Schuljahrs.

**Befunde**

- Englisch und Religion sind in der App nirgends fest eingebaut. Das angelegte Fach Geschichte lief ohne Anpassung durch.
- Kalender und Feiertage lassen sich weiter nicht in der App anlegen. Ohne `kalender/<schuljahr>` rechnet sie ohne Ferien. Das betrifft auch das Schuljahr 2027/28 (gehört zu Paket 16).
- Zu Beginn eines neuen Schuljahrs stehen auf Heute noch alle unerledigten Fristen des alten.

**Geprüft** in Chromium mit Attrappe der Datenbank: `test/core.test.mjs` (vier neue Tests), `test/ui.mjs`, neu `test/echt-p30.mjs` bei 1280 und 390 px. Teil 1 geht von der leeren Datenbank bis zur unterrichteten Stunde, Teil 2 prüft an einer Kopie der echten Daten, dass ein Plan ab 01.02.2027 alle Tage davor unverändert lässt. Alle übrigen `test/echt-*.mjs` bestanden. Kontrast der neuen Ansichten: kein Text unter 7:1.

**Nicht geprüft:** Schreiben in die echte Datenbank, echtes Handy, Safari und Firefox (dort besonders die Datumsfelder), gleichzeitiges Schreiben mit einem Fachprojekt.

## Paket 31: Hausaufgaben und Merkzettel (22.12.2026)

**Datenmodell** (ergänzt Datenmodell v2, Abschnitt 6)

- Beides steht im Logbuchdokument des Tages, an dem es festgehalten wurde: `hausaufgabe: { text, bis?, besprochen? }` und `merkzettel: { text, erledigt? }`. Alle Daten als YYYY-MM-DD. Ein eigenes Dokument wäre ein zweiter Ort für denselben Tag gewesen.
- Fehlt `bis`, gilt der nächste Unterrichtstag. Die Fälligkeit wird nie gespeichert, sondern bei jedem Zeichnen gerechnet (`UO.unterrichtstage`, `UO.faelligAm`, `UO.mitgebracht`). Deshalb rückt beides bei Ausfall oder neuem Stundenplan von selbst weiter.
- Unterrichtstage sind die Tage laut Stundenplan ohne Ausfall im Kalender, ohne Tage, die im Logbuch als ausgefallen stehen, dazu Tage mit gelaufener Stunde im Logbuch.
- Planung an der Stunde: `stunde.hausaufgabe: { text }`, ohne Datum.
- Auch ein ausgefallener Tag darf eine Hausaufgabe tragen. In den echten Daten gibt es den Fall schon (Religion, 27.11.2026, dort als Notiz).

**Entscheidungen**

- Gelesen wird über alle Läufe der Lerngruppe im Fach. Die Hausaufgabe aus der letzten Stunde einer Reihe steht so in der ersten Stunde der nächsten, auch wenn gerade keine Reihe läuft.
- Nicht Abgehaktes bleibt stehen, bis es abgehakt ist. Abhaken geht ab dem Tag der Fälligkeit, am selben Tag lässt es sich zurücknehmen.
- Eine geplante Hausaufgabe ist beim Unterrichten nur ein Vorschlag mit "Übernehmen". Beim Abschließen steht sie schon im Feld, wenn die Stunde durch ist. Geht es in derselben Stunde weiter, bleibt sie Vorschlag, damit nichts zu früh als aufgegeben gilt.
- Tafel: `live/tafel` bekommt `hausaufgabe: { text, faellig }` nur, solange die Ansicht "hausaufgabe" gewählt ist. Notiz und Merkzettel kommen dort nie hinein. `test/echt-p31.mjs` prüft alles, was über den Kanal und nach `live/` geht.
- Grenze: Das Tafelfenster ist dieselbe App mit derselben Datenbank und lädt das Logbuch wie bisher schon die Notiz. Gezeigt wird davon nichts. Wer am Tafel-Laptop auf Heute wechselt, sieht dort den Merkzettel.
- Viel Text verkleinert die Schrift auf der Folie in zwei Stufen. Geprüft mit rund 500 Zeichen und mit acht Zeilen. Deutlich mehr kann über den Rand laufen.

**Befund**

- Die Abnahme nannte s07 vor s08. In den echten Daten liegt s07 inzwischen hinter s08 und ist die letzte Stunde der Reihe. Der Test stellt die alte Reihenfolge in seiner Kopie her und prüft das Ende der Reihe extra.

**Geprüft** in Chromium mit Attrappe der Datenbank: `test/core.test.mjs` (vier neue Tests), `test/ui.mjs`, neu `test/echt-p31.mjs` mit einer Kopie der echten Daten bei 1280 und 390 px, alle übrigen `test/echt-*.mjs`. Kontrast der neuen Ansichten (`KMIT` in `test/kontrast.cjs`): kein Text unter 7:1.

**Nicht geprüft:** echte Datenbank, echtes Handy, Safari und Firefox, Tafel-Laptop, Lesbarkeit der Hausaufgabe im Raum. In die echte Datenbank hat die Sitzung nichts geschrieben.

## Paket 16: Kalender für die Verlaufsplanung (22.12.2026)

**Entscheidungen**

- Eigene Termine liegen in `kalendereigen/<schuljahr>`, getrennt vom Schulkalender. Den schreibt ein Chat bei jedem Einlesen neu, eigene Einträge wären dabei verloren gegangen. Damit ist die Frage "Schulkalender oder Eintrag in der App" mit beidem beantwortet, ohne dass Leonart wählen musste.
- Die App liest beide zusammen über `ereignisseJahr` und `alleEreignisse`. Eigene Termine tragen dort `eigen: true` und wirken sofort, sie fragen nie nach. Termine des Schulkalenders fragen weiter über `kalenderentscheidungen`.
- `UO.verlaufsplan` legt alle Läufe einer Lerngruppe auf ihre Unterrichtstage. Vergangenes kommt aus dem Logbuch, sonst aus Start und Ende des Laufs. Ab heute rücken die Stunden der Reihe nach auf, erst laufende, dann geplante Reihen. Gespeichert wird davon nichts, deshalb steht nach dem Löschen eines Ausfalls alles wie vorher.
- Reihen ohne Stunden brauchen `ende` oder `geplanteStunden`, sonst stehen sie unter "Noch ohne Zeitraum".
- Ferien für ein neues Jahr tippt Leonart ein. Die App rät keine Termine. Ohne Sommerferien nimmt sie den 31. Juli als Ende und sagt das.
- Der ganze Schulkalender, Klausuren und Feiertage sind eingeklappt, weil Leonart keinen Kalender mit allen Schulterminen will.

**Grenze:** Zwei parallel laufende Reihen einer Gruppe legt der Plan hintereinander. Ob es das bei Leonart gibt, ist eine offene Frage (Paket 29).

## Paket 32: Mitnehmen und sichern (22.12.2026)

- Die Seite hat seit heute die Fähigkeit `downloads` (Deklaration: `assets`, `db`, `downloads`). Wer neu deklariert, muss alle drei nennen.
- PDF: eigener kleiner Schreiber in `src/core.js` (`UO.stundenPdf`), keine fremde Bibliothek. A4, Helvetica nach WinAnsi, Zeichenbreiten aus den Adobe-Metriken. Zeichen außerhalb davon werden ersetzt (Pfeile, Haken) oder als Fragezeichen gesetzt, Emoji fallen weg. Die Schrift geht von 10,5 bis 8 Punkt herunter, damit es auf zwei Seiten passt, sonst werden es mehr Seiten. Paket 10 kann `pdfZeilen` und `pdfDatei` weiterverwenden.
- Folien und Bilder sind nicht im PDF.
- Sicherung: `UO.SAMMLUNGEN` ist der Baum aller Sammlungen. Jede neue Sammlung muss dort hinein, sonst fehlt sie in der Datei. `live/` bleibt draußen.
- Gelesen wird frisch aus der Datenbank. Antwortet sie nur aus dem Zwischenspeicher, bricht die Sicherung ab, statt eine unvollständige Datei zu liefern. Ab 1.000 Dokumenten in einer Sammlung bricht sie ebenfalls ab.
- Einlesen vergleicht zuerst. Vorgabe ist nur ergänzen, Überschreiben braucht zwei Klicks, gelöscht wird nie.
- Bilder stehen nur als Verweis (`assetId`) in der Datei. In einer neuen App fehlen sie.
- Zusammenstellen und Speichern sind zwei Knöpfe, weil das Speichern an einem frischen Klick hängen kann.

## Paket 33: Suche (22.12.2026)

- `UO.suchIndex` und `UO.suche`. Der Index entsteht beim Öffnen aus den schon geladenen Daten. Alle Wörter müssen vorkommen, mindestens eines im Eintrag selbst. Ohne diese Regel zählte jeder Auftrag einer Stunde als Treffer, sobald das Wort im Stundentitel stand (46 Treffer für "Socratic").
- Groß und klein, Umlaute und ß spielen keine Rolle. Archivierte Stunden und das Logbuch durchsucht sie nicht.

## Paket 23: Nachbereitung nach der Stunde (22.12.2026)

- Vorgabe ist überall, was ohne Nachbereitung gälte: der Plan bleibt, Offenes bleibt offen, die Notiz bleibt im Logbuch.
- "In den Plan übernehmen" geht über `UO.uebernehme` und `variantenSchritte`: neue Variante mit dem Namen "Nach der Stunde am ...", die bisherige bleibt, vorher eine Fassung. Das Logbuch behält die Variante, die wirklich lief.
- Die Notiz kommt mit Datum an `notizPrivat` der Stunde.
- Auf Heute steht "Noch nachzubereiten" nur bei Abweichung oder Notiz und nur 21 Tage lang. Offene Aufträge allein reichen nicht, die kommen ohnehin nächstes Mal vorn.
- Hat der Editor ungespeicherte Änderungen an der Reihe, schreibt die Nachbereitung nicht und sagt es.

**Geprüft (16, 32, 33, 23)** in Chromium mit Attrappe der Datenbank und der Downloads: `test/core.test.mjs` (131 bestanden, einer wie bisher übersprungen), `test/ui.mjs` (zwei Prüfungen des Kalenders an die neue Ansicht angepasst), neu `test/echt-p16.mjs` und `test/echt-p32.mjs` mit einer Kopie der echten Daten bei 1280 und 390 px, alle übrigen `test/echt-*.mjs`. Kontrast der neuen Ansichten (`KNEU=1` in `test/kontrast.cjs`): kein Text unter 7:1. Das PDF ist mit Poppler gerendert und angesehen.

**Nicht geprüft:** echte Datenbank, das echte Speichern einer Datei in claude.ai, Lesen aller Dokumente am Stück gegen die echte Aufrufgrenze, Handy, Safari und Firefox, Tafel-Laptop, Ausdruck auf Papier. In die echte Datenbank hat die Sitzung nichts geschrieben.

## Paket 34: Unterrichten ohne Internet, Vorarbeit (26.12.2026)

**Entscheidungen von Leonart**

- Ein Laptop mit Windows, die Tafel (ViewSonic) kabellos per vCast. Kein zweites Gerät, nicht ans Internet gebunden. Das ersetzt "Tafel als eigenes Gerät" aus Paket 7 als Hauptweg, der alte Weg bleibt in der App.
- Kernfunktion, kommt vor Paket 19.
- Geplant wird weiter im Artifact, von dort geht ein Export in das lokale Programm. Kein Live-Abgleich.

**Vorschläge von Claude, noch nicht bestätigt**

- Eine lokale HTML-Datei statt eines installierten Programms: keine Installation, dieselbe Quelle `src/`. Ein Programm (Electron oder ähnlich) nur, wenn die Datei an der Tafel nicht reicht.
- Zurück ins Artifact gehen nur Logbuch und Position, nie die Planung.

**Befunde**

- vCast kann erweitern: Leonart sagt es aus eigener Erfahrung, ViewSonic beschreibt es ebenso (Windows ab 10 v1709, https://viewsonicvsa.freshdesk.com/support/solutions/articles/43000646100-share-extend-screen-not-available-on-vcastsender-for-windows). Laut Handbuch müssen Laptop und Tafel im selben Netz sein. Ob es ohne Internet läuft, sagt keine gefundene Quelle.
- Die Fähigkeit `desktop` (Vertrag 0.2.112) hat weiter nur ein Fenster je installierter App. Neu gegenüber dem Stand von Paket 7: Zugriff auf Dateien und Programme mit Erlaubnis. Als späterer Weg für Export ohne Handgriff denkbar, nicht geprüft.
- Probe (nicht im Repo): `dist/index.html` als lokale Datei mit einem Ersatz für `claude.use('db')`. Der Bestand lag in `localStorage`, das Tafelfenster holte ihn per `postMessage` vom Fenster, das es geöffnet hat. `APP_URL` zeigte auf die Datei selbst. "Tafel öffnen" ging mit einem Klick, "Weiter" kam nach 154 bis 181 ms an, das Logbuch überstand das Neuladen, keine Seitenfehler. Die Probe schickte den ganzen Bestand an die Tafel, das darf die echte Fassung nicht.
- Benutzt wird von der Datenbank: `collection().onSnapshot`, `collection().limit().get`, `doc().get`, `doc().set`, `doc().delete`.
- Fenster lokaler Dateien dürfen einander nicht direkt lesen, `postMessage` geht. Vollbild ließ sich vom Laptop aus nicht auslösen, per Knopf im Tafelfenster schon.
- `getScreenDetails` fragt um Erlaubnis und wartet, bis die Frage beantwortet ist. In der Testumgebung ließ sie sich nicht erteilen, das Platzieren auf der Tafel ist also unbelegt.

**Gebaut:** `tafeltest/tafeltest.html` (eine Datei, lädt nichts, speichert nichts) und `test/tafeltest.mjs`.

**Geprüft** nur in Chromium ohne sichtbares Fenster, mit simuliertem zweiten Bildschirm und Testdaten. **Nicht geprüft:** Windows, Edge, vCast, die Tafel, Touch, Betrieb ohne Internet. An `src/` ist nichts geändert.

### Nachtrag: Firefox, Uhrzeit, Einfrieren (26.12.2026)

- Leonart nutzt Firefox, Edge selten, Chrome nicht. Hauptziel der lokalen Datei ist deshalb Firefox.
- Geprüft in Firefox 162 (Linux, ohne sichtbares Fenster, Testdaten): `tafeltest.html` und die Probe der ganzen App als lokale Datei. Zweites Fenster, Mitlaufen, Vollbild per Knopf an der Tafel und `localStorage` nach dem Neuladen gehen. `getScreenDetails` und `screen.isExtended` gibt es dort nicht, das Fenster muss also einmal von Hand auf die Tafel.
- Warum Browser: keine Installation, dieselbe Quelle wie das Artifact. Ein eigenes Programm bleibt der Ausweg, wenn das Hinüberziehen oder der Speicher im Browser stört.
- Entscheidung Leonart: die lokale Datei hauptsächlich zum Unterrichten, dazu kleine Änderungen ad hoc. Das Zurückspielen darf nicht nerven.
- Einfrieren: `un.eis`, in `live/tafel` steht `eis: true`. Solange es gilt, schickt `sendeTafel()` nichts. `unOeffnen` übernimmt es nach Pause oder Neuladen für denselben Tag und Lauf. Logbuch und Position schreibt die App normal weiter. `live/timer` ist davon unabhängig, der Timer läuft an der Tafel weiter (Wahl von Claude).
- Uhrzeit: `#un-uhr`, Uhr des Geräts, jede Sekunde geprüft.
- Geprüft: `test/core.test.mjs`, `test/ui.mjs` mit neuem Teil, `test/tafeltest.mjs`, Kontrast der Lehreransicht mit Testdaten (alles ab 7:1). Nicht geprüft: echte Daten, echte Datenbank, echte Tafel, Einfrieren mit einem zweiten Fenster (geprüft ist, dass nichts gesendet wird).

## Paket 19: Entscheidung vor dem Bau (26.12.2026)

- Leonart: Bausteine und fertige Stundenverläufe gelten für Englisch und Religion gemeinsam. Der Text erscheint je nach Fach englisch oder deutsch.
- Folge: Die Bibliothek braucht eine eigene Sammlung außerhalb von `faecher/<fach>/` und muss in `UO.SAMMLUNGEN`. Name und Form legt Paket 19 fest.

## Kommentare in der App und Tastatur auf dem iPad (27.12.2026)

- Leonart kann in claude.ai direkt an der Oberfläche der App kommentieren. Lesen mit `read_comments` (Artifact der App), antworten mit `reply_comment`. Der erste Kommentar kam mit Überschrift, Feldname und Element-ID an (`#ed-neu-text`). Welche Klasse, Reihe oder Stunde offen war, steht nicht dabei. Eine Erweiterung über die Fähigkeit `comments` (`customAnchors` mit `label` und `detail`) wäre möglich, vorerst nicht nötig.
- Die lokale Datei aus Paket 34 hat diese Kommentare nicht.
- Kommentar: Die Tastatur des iPads lag über dem Feld "Titel der Stunde". Vermutete Ursache: Die Seite einer Reihe ohne Stunden ist zu kurz zum Rollen. Lösung für alle Textfelder auf Touchgeräten: Klasse `tastatur` am `body` gibt unten Platz, das Feld rückt nach oben, Dialoge sind so lange höchstens 48vh hoch.
- Geprüft in Chromium mit nachgestelltem Touch, 820 x 1180 und 1180 x 820, ohne echte Tastatur. Nicht geprüft: iPad, Safari, Claude-App, Dialoge.

## Korrektur: Tastatur verdeckt Eingabefelder auf dem iPad (26.12.2026)

* Anlass: Kommentar von Leonart an der App, Feld "Titel der Stunde" in einer leeren Reihe (`#ed-neu-text`): Die Tastatur liegt über dem Text.
* Vermutete Ursache, nicht am Gerät belegt: Die App läuft in claude.ai in einem Rahmen (iframe). Safari auf dem iPad schiebt dort das fokussierte Feld nicht über die Tastatur.
* Lösung in `src/app.html` (`tastaturHilfe`, am Ende des Skripts): nur bei `pointer: coarse` (oder `window.__UO_TOUCH = true` im Test). Bei `focusin` auf Textfeld, Textbereich oder editierbarem Element wird zweimal (60 und 420 ms) und bei `visualViewport`-Größenänderung geprüft, ob das Feld im sichtbaren Bereich liegt. Meldet `visualViewport` eine kleinere Höhe, gilt sie, sonst die halbe Fensterhöhe. Liegt das Feld tiefer, rückt es etwa 80 px unter die Oberkante, in einem scrollbaren Elternteil (Dialog) über dessen `scrollTop`, sonst über das Fenster. Dafür bekommt `html` die Klasse `tastatur-platz` (60vh Platz unten), die 400 ms nach dem Verlassen aller Felder wieder fällt. Scrollt das Fenster nicht (Rahmen wächst mit dem Inhalt), folgt `scrollIntoView`.
* Datums- und Zeitfelder, Auswahllisten und Haken sind ausgenommen, sie öffnen keine Tastatur.
* Geprüft: neuer Teil in `test/ui.mjs` (1180 × 820, Touch): "Minuten" und "Titel der Stunde" liegen nach dem Antippen in der oberen Hälfte, der Platz unten verschwindet wieder. Ohne die Korrektur schlägt der Test fehl (Minuten bei 497 px von 820). `node --test test/core.test.mjs` 131 bestanden, `node test/ui.mjs` bestanden. Kontrast nicht neu gemessen, keine Farbe und kein Text geändert.
* Nicht geprüft: echtes iPad, Safari, der claude.ai-Rahmen. Ob der Rahmen selbst scrollt oder mitwächst, weiß ich nicht.
* App nicht veröffentlicht: Das Artifact stand bei Abschluss auf einer Version, die nicht aus `main` gebaut ist (713571 statt 711857 Bytes). Laut Kommentarverlauf hat eine andere Sitzung dort schon einen eigenen Fix für denselben Kommentar eingebaut, der nicht auf `main` liegt. Beim nächsten Veröffentlichen nur einen der beiden behalten.

## Ein Tastaturfix und ein Chat für Kommentare (27.12.2026)

- Der iPad-Kommentar hat viele alte Chats gleichzeitig geweckt, weil jeder Chat, der ein Artifact veröffentlicht hat, dessen Kommentare bekommt. Mehrere bauten denselben Fix.
- Auf `main` lag `tastaturHilfe` (Abschnitt "Korrektur: Tastatur verdeckt Eingabefelder"), in der App lief die Fassung mit der Klasse `tastatur` am `body`. Es bleibt die Fassung aus der App. `tastaturHilfe` ist entfernt, ihr Test auf die bleibende Fassung umgestellt.
- Leonart am 27.12.2026: Der Fehler ist behoben. Ob das am iPad geprüft ist, steht nicht dabei, deshalb bleibt der Punkt unter "Zum Ausprobieren".
- Entscheidung Leonart: Nur der aktuellste Chat liest Kommentare ein. Die alten Chats zum Unterrichtsorganizer sind archiviert, die Regel steht in `CLAUDE.md`.
- Hinweis aus einem gestoppten Chat, hier nicht nachgeprüft: Mit `tastaturHilfe` blieb "+ Stunde" in der linken Liste des Editors unter der Tastatur. Ob das auch für die bleibende Fassung gilt, ist offen.

## Umbau der Projektübersicht (30.12.2026)

- Auftrag von Leonart: eine Seite mit den Bereichen Pakete und Prüfen nach dem Vorbild "ESZ Digital Pakete", unter dem bisherigen Link, `PLAN.md` bleibt die einzige Quelle.
- `PLAN.md` hat einen neuen Aufbau mit festen Kennungen. Der alte Plan liegt unverändert in `berichte/2026-12-30-plan-vor-dem-umbau.md`, dort stehen auch die langen Bauberichte und die alten Prüfpunkte. Verweise in älteren Abschnitten hier auf "Als Nächstes", "Offene Fragen" oder "Zum Ausprobieren" meinen den alten Aufbau.
- Neue Pakete aus der Durchsicht: 35, 38, 39 bis 42 (Lücken), 36 und 37 (Reste und Fragen aus dem Plan, zu Paketen gebündelt), 43 (stand im Funktionskatalog, hatte kein Paket), 44 (neue Idee).
- Befund: Die veröffentlichte App war bytegleich mit einem Bau aus dem Zweig `claude/tender-goldberg-wshjnf`, nicht mit `main`. Leonart am 30.12.2026: Die App läuft als Artifact in Claude, der neueste Stand soll auch im Repo liegen. Deshalb sind `src/app.html` und `test/ui.mjs` aus diesem Zweig unverändert übernommen. An der App selbst ist nichts geändert. Folge für das Protokoll: `main`, App und Übersichtsseite kommen künftig in einem Zug auf denselben Stand.
- Befunde im Code, jeweils in einem Paket: `td-titel` doppelt im Termindialog (35), "Stunde schließen" beendet nur die Anzeige (36), Sicherung ohne Bilder und mit Abbruch ab 1.000 Dokumenten je Sammlung (38), frühere Fassungen von Klasse und Fach ohne Weg zurück (38), kein Prüflauf bei GitHub (39), Heute zeigt je Gruppe nur eine laufende Reihe (40), Suche ohne Archiv und Logbuch (42).
- Speicher der Seite: Fähigkeiten `db` und `user`, je Eintrag ein Dokument unter `data/users/<Nutzer>` mit `{v, t, d}`, der jüngere Eintrag gewinnt. Dazu eine Kopie im Browser unter `uo-pakete`. Kennungen: `a-` und `t-` je Frage, `s-` und `n-` je Prüfschritt, `g-` je Ort, `idee`.
- Alte Einträge lagen im Browser unter `uo-arbeitsstand` und hingen am Wortlaut. Die Seite übernimmt sie beim ersten Öffnen als Text (`arbeitsstand/alte-texte.json`). Alte Häkchen zählen nicht als geprüft, weil die Schritte neu geschnitten sind. Der alte Speicher bleibt liegen. Ob der Browser ihn der neuen Fassung noch gibt, ist nur auf Leonarts Geräten zu sehen.
- Geprüft am 30.12.2026 in Chromium unter Linux, mit nachgestellter Datenbank: `test/arbeitsstand.test.mjs` (Bau und Abgleich mit `PLAN.md`) und `test/arbeitsstand-ui.mjs` (alle Kopierknöpfe samt Ausweg bei gesperrter Zwischenablage, Neuladen, zweites und drittes Gerät, Ausfall des Speichers, Übernahme alter Einträge, 360, 390, 820, 1180 und 1366 px, hell und dunkel, Kontrast ab 7:1, Bedienflächen ab 44 px). Dazu die Tests der App.
- Nicht geprüft: Firefox, Safari, echtes iPad und Handy, der gemeinsame Speicher zwischen zwei echten Geräten, die Tests mit echten Daten.

## Paket 35: Aufräumen: alte Zweige und kleine Tastaturreste (30.12.2026)

**Ausgangsstand**

- Die veröffentlichte App war bytegleich mit einem Bau aus `main` (713.571 Bytes, SHA-256 beginnt mit `f7035394`).

**Entscheidungen**

- Termindialog: Die Überschrift heißt jetzt `td-kopf`, das Titelfeld behält `td-titel`. Denselben Namen hatte schon der verworfene Zweig `sleepy-franklin` gewählt, dort kam er nie nach `main`.
- Test dazu in `test/ui.mjs` (`dialogWache`): Jede Testseite meldet doppelte Kennungen, sobald ein Dialog im Dokument steht. Am Ende muss jede Dialogart aus `src/app.html` mindestens einmal offen gewesen sein, auch eine später neu gebaute. Vorher öffneten die Tests 8 von 19, den Termindialog gar nicht.
- An der Tastaturlösung ist nichts geändert.

**Befund "+ Stunde"**

Gemessen: Unterkante von "Titel der Stunde" nach "+ Stunde", als Anteil der Fensterhöhe, mit 4 und mit 16 Stunden in der Liste.

| Fenster | jetzige Lösung | alte `tastaturHilfe` (16ddac8) |
| --- | --- | --- |
| 744 x 1133 | 0,12 | 0,11 |
| 820 x 1180 | 0,41 | 0,70 bei 4 Stunden |
| 1024 x 768 | 0,19 | 0,53 bis 0,57 |
| 1180 x 820 | 0,18 | 0,43 |
| 1366 x 1024 | 0,32 | 0,32 bis 0,53 |

Der Hinweis aus dem gestoppten Chat trifft also auf die alte Lösung zu, auf die jetzige in dieser Nachstellung nicht. Der Fall 820 x 1180 steht jetzt im Test.

**Zweige (Stand beim Bericht, noch nicht gelöscht)**

- 16 sind vollständig in `main` enthalten: `beautiful-euler-398teo` c391ca3, `blissful-hypatia-wx1t6j` d0e602c, `bold-mayer-o8dvpm` eb40210, `compassionate-brahmagupta-aclh0a` 27271b5, `eager-davinci-5abtlh` 53abf2d, `ecstatic-cannon-7dlpyl` 8555192, `elegant-johnson-tk83o3` c7e814c, `great-bohr-o0h23b` e1875be, `intelligent-shannon-f06wp8` ee65618, `keen-clarke-aptbn9` 1b7d9b5, `paket-26-teil-a` 8f16025, `relaxed-tesla-bey207` e1875be, `trusting-hypatia-jezghr` c4c6748, `vigilant-lamport-j0i2t0` ef31630, `youthful-euler-sihiyc` e1875be, `zen-cray-8hfnzm` a72611b.
- 4 sind überholt:
  - `tender-goldberg-wshjnf` 64013e6: `src/app.html` und `test/ui.mjs` sind in `main` übernommen, die Regel zu Kommentaren steht in `CLAUDE.md`.
  - `confident-gauss-oaosnh` cdbac37: ein Tastaturfix samt seiner Rücknahme, unterm Strich keine Änderung.
  - `sleepy-franklin-nu7ysh` 6027280: eigene Tastaturlösung `tastaturPlatz`, verworfen. Die Korrektur an `td-titel` ist jetzt neu gemacht, der Fund zum 16 px breiten Kalenderbalken steht in `PLAN.md`.
  - `youthful-curie-1ozo5j` ac6ee9c: eigene Tastaturlösung `feldSichtbar` samt `test/tastatur.mjs`, verworfen.
- Beim Zählen: Die frische Kopie im Container war flach. Erst nach `git fetch --unshallow` stimmt, was in `main` steckt.

**Löschen (30.12.2026):** Leonart hat Ja gesagt. `git push origin --delete` aus der Sitzung endete mit HTTP 403, gelöscht wurde nichts. Die REST-Schnittstelle ist nicht probiert, das wäre ein Umweg um dieselbe Sperre gewesen. Leonart löscht auf GitHub von Hand. Kommende Sitzungen: nicht neu versuchen, nur mit `git ls-remote --heads origin` nachsehen.

**Chats:** Drei fertige Chats zum Unterrichtsorganizer archiviert. Neue Kommentare in den vier Artifacts gab es nicht.

**Geprüft** in Chromium unter Linux mit Attrappe der Datenbank und erfundenen Daten: `test/core.test.mjs` (131 bestanden, einer übersprungen), `test/ui.mjs`, `test/tafeltest.mjs`. Gegenprobe: Mit zurückgenommener Korrektur bricht `test/ui.mjs` mit "doppelte Kennungen in Dialogen" ab.

**Nicht geprüft:** echtes iPad, Safari, die Claude-App, der Rahmen von claude.ai, eine echte Bildschirmtastatur, die Tests mit echten Daten. Der Kontrast ist nicht neu gemessen, weil sich weder Farbe noch Text geändert hat.

## Folien einstellen: Tabelle, Merkkasten, leere Seitenspalte (30.12.2026)

Auslöser: Kommentar von Leonart in der App (Thread `2852c3a9`), Wortlaut in `PLAN.md`.

Befunde:
- Die rechte Spalte des Editors zeigte immer die Aufträge der Phase, egal welche Folie gewählt war. War es nicht die Aufgabenfolie, standen sie dort als Felder. Das war der "Arbeitsauftrag von einer vorherigen Folie".
- Eine neue Tabelle ließ sich nicht speichern: `pruefeStunde` verlangte in jeder Kopfzelle Text, `neueFolie` legt leere an. Der Editor meldete "kopf[0] muss Text sein" und schrieb die ganze Stunde nicht. Ob Leonart dadurch etwas verloren hat, ist nicht geprüft.

Entscheidungen:
- Ist eine andere Folie als die Aufgabenfolie gewählt, stehen rechts die Einstellungen der Folie und ein Verweis "Aufträge auf der Aufgabenfolie ansehen". Hat die Phase keine Aufgabenfolie, bleiben die Aufträge stehen, sonst wären sie nicht erreichbar. Auf der Startfolie ist alles wie vorher.
- Aktionen, die Aufträge anlegen oder holen ("+ Think-Pair-Share", "Übernehmen"), wählen die Aufgabenfolie.
- Tabelle: höchstens 6 Spalten und 10 Zeilen per Knopf, die Kopfzeile zählt nicht. Größere Tabellen aus den Daten bleiben. Ab 7 Zeilen kleinere Schrift (`.tf-tab.dicht`), sonst lief die Folie unten über.
- Merkkasten: `inhalt.groesse` "klein" oder "gross", ohne Angabe mittel wie bisher. "Groß" mit viel Text kann überlaufen, der Editor meldet dann "Die Folie ist voll".

Geprüft in Chromium auf Linux mit erfundenen Daten: Rechentests, `test/ui.mjs`, `test/tafeltest.mjs`, Kontrast für die zwei neuen Ansichten (`editor-eigen-*-zu`, 0 unter 7:1). Nicht geprüft: echte Daten, Safari, Firefox, iPad, der Rahmen von claude.ai. `test/kontrast.cjs` läuft mit der erfundenen Testreihe nicht ganz durch (Fälle mit festen Kennungen aus den echten Daten), das war vor dieser Änderung genauso angelegt.

## Änderungen aus der App zurückgeholt (30.12.2026)

Befund: Die veröffentlichte App (Version `1798663164-9202`, 20:39 UTC) passte weder zu `main` noch zu einem Zweig. Darin zusätzlich: Werkzeug "Bild anpassen" (`bildWerkzeug`, `bildNochmal`, `bildSpeichern`), `overscroll-behavior` und `html:has(dialog:modal)` gegen Mitscrollen, `edOeffnen(..., phaseId, folieId)`. Beim Veröffentlichen hat der Dienst bestätigt: Diese Version wurde aus der App-Seite heraus gespeichert, also nicht aus einem Code-Chat.

Vorgehen: Unterschied als Patch auf `src/app.html` von `baf459a`, Bau bytegleich mit der veröffentlichten Datei verglichen, als eigener Commit auf den Zweig gesetzt. Leonarts Auftrag: "bring alle änderungen zusammen auf main".

Folge für den Test: PNG, JPEG und WebP öffnen jetzt erst den Dialog. `test/ui.mjs` lädt darüber hoch und dreht einmal. Zuschnitt, Regler, "Bild anpassen" an einem schon hochgeladenen Bild (`/_blob/`) und Safari sind ungeprüft.

Für künftige Sitzungen: Was direkt in der App geändert wird, steht nicht im Repo. Vor jedem Veröffentlichen die App gegen den Bau aus `main` vergleichen (CLAUDE.md, Start, Schritt 3).

## Anfassen auf der Folie (30.12.2026)

Leonart zum gebauten Stand: Einstellungen vorab seien nett, es gehe darum, das Bild auf der Folie anklicken und dort anpassen zu können. Rückfrage, Antwort: Größe ziehen, verschieben, zuschneiden, drehen und Helligkeit, und zwar gleich für Bild, Merkkasten, Tabelle und Kästen.

Datenmodell (alles optional, ohne Angabe sieht die Folie aus wie vorher):
- `lage { x, y, s }` an `inhalt` (bild, merk, tabelle), an `inhalt.boxen[n]` und an `auftrag.kasten`. x, y in cqw der Folie, s 0,3 bis 3.
- Bild: `inhalt.zuschnitt { l, t, r, b }` (Anteile in der gezeigten Richtung), `dreh` 1 bis 3, `spiegel`, `hell`, `kontrast` (je -50 bis 50), `seite` (Breite durch Höhe des Originals). Nichts davon ändert die hochgeladene Datei.

Entscheidungen:
- Größe ist ein Faktor auf das ganze Element, Schrift wächst mit. Breite und Höhe getrennt ziehen geht nicht.
- Der Rahmen (`edGreifbar`) liegt über der Folie, nicht in ihr. Die Lage setzt `tfLage`, also gilt sie für Tafel, Vorschau und Folienbilder.
- Mit Finger oder Stift wählt die erste Berührung nur aus, damit Rollen nichts verschiebt.
- Die Mitte eines Elements bleibt auf der Folie, der Rest darf hinausragen und wird abgeschnitten.
- Ein neu hochgeladenes Bild verwirft Zuschnitt, Drehung, Spiegelung, Helligkeit und Kontrast. Die Lage bleibt.
- "Bild anpassen" (Dialog, "Mehr zur Folie") bleibt. Er arbeitet auf der Datei und kennt die Verstellungen auf der Folie nicht.

Befund: Ein großes Querformatfoto lief auf `main` unten aus der Folie (349 statt höchstens 220 Pixel Höhe in der Vorschau). Ursache: `.tf-bildflaeche` ohne feste Rasterspur. Behoben. Der alte Test hatte nur ein 1-Pixel-Bild.

Geprüft in Chromium auf Linux mit erfundenen Daten: Maus, nachgestellte Berührung, 820x1180 und 1180x820 mit Touch-Kontext. Nicht geprüft: echtes iPad, Safari, Firefox, Stift, der Rahmen von claude.ai, echte Daten.

## Folien: was noch anfassbar werden soll (30.12.2026)

Leonart zum Vorschlag, Aufgabenliste, Mindmap und Exit Ticket ebenfalls anfassbar zu machen: im Hinterkopf behalten. Die Mindmap soll sich nach ihrem Inhalt organisch füllen. Steht als Paket 45 weit hinten in der Reihenfolge, die Frage `folien-eigenschaften` ist damit abgelegt.


## Paket 19: Presets (31.12.2026)

Nachtpaket, gebaut ohne Rückfragen. Leonart hat vorab entschieden: Think-Pair-Share als Baustein sind drei Aufträge, die eigene Folie bleibt daneben. Die Herkunft einer geholten Phase steht klein unter "Mehr zur Phase". Die Verläufe entwirft Claude, Leonart prüft sie.

Entscheidungen beim Bauen:
- Die mitgelieferten Verläufe (`VERLAEUFE`) und Bausteine (`BAUSTEINE`) stehen in `src/core.js`, jeweils deutsch und englisch. In die Datenbank schreibt die App dafür nichts. Ändern kann sie nur ein Code-Chat. Eigene Bausteine liegen unter `bausteine/<id>` und lassen sich in der App ersetzen, umbenennen und weglegen. Die Kennungen `tps`, `sprachhilfe`, `exit`, `merk` sind vergeben.
- `entwurf: true` an einem Verlauf zeigt "Entwurf" in der Auswahl. Hat Leonart einen geprüft, fällt das Feld weg. Der Test zu Paket 19 verlangt es noch für alle vier und muss dann mitgehen.
- Ein eigener Baustein hat die Sprache des Fachs, aus dem er kommt. Im anderen Fach steht "nur auf Englisch" oder "nur auf Deutsch" dabei, einsetzen geht trotzdem. Sichert Leonart aus dem anderen Fach über denselben Baustein, kommt die zweite Sprache dazu.
- Nicht in den Baustein kommen Variante, Unterthema, Herkunft und die private Notiz. Gedanken, Differenzierung und Erwartung kommen mit.
- Einsetzen geht auf zwei Wegen: als neue Phase am Ende (`phaseHolen`) oder in eine vorhandene Phase (`phaseErgaenzen`, Aufträge und Folien ans Ende, Titel und Minuten bleiben). Bei "in die Phase" bleibt eine schon gesetzte `schrittweise` stehen.
- "+ Think-Pair-Share" nutzt jetzt denselben Baustein. Neu daran: Die drei Aufträge haben eine kurze Erwartung.
- Zeiten: `verteileMinuten` rechnet die 80-Minuten-Vorlage auf die Länge der Stunde um, in 5er-Schritten, jede Phase bekommt mindestens 5. Unter 5 Minuten je Phase rechnet es minutengenau.
- "Mehrere auf einmal" bleibt ohne Phasen. In so einer Stunde lässt sich der Verlauf nachträglich wählen.
- Herkunft (`phase.herkunft`): gilt nur für Phasen, die ab jetzt geholt werden. Gezeigt wird der heutige Titel der Stunde, sonst der gemerkte. Wird eine geholte Phase weitergeholt, zählt die letzte Stunde. An einer Phase aus einem Baustein steht nichts.

Nicht gebaut: eine eigene Stunde als Verlauf sichern. Das stand nicht im Auftrag, "Stunde kopieren" gibt es schon.

Befund: Die Datenbankregeln der App sind leer (gelesen mit `db_rules_get`), eine neue Sammlung ist also nicht gesperrt. Geschrieben wurde in die echte Datenbank nichts.

Geprüft in Chromium auf Linux mit erfundenen Daten: alle Verläufe in sieben Längen und beiden Sprachen durch `pruefeStunde`, Anlegen, Anpassen, Speichern, derselbe Baustein in zwei Stunden, Ersetzen mit alter Fassung, Weglegen und Zurückholen, Sichern und Einlesen in eine leere App, 390 px Breite, Kontrast der neuen Ansichten (0 unter 7:1), keine der Verlaufsfolien läuft über. Nicht geprüft: echte Daten, das Schreiben in die neue Sammlung in claude.ai, iPad, Firefox, Safari, Tafel.

## Paket 44: Blatt für Fehlende (31.12.2026)

- `UO.schuelerBlatt(stunde, { sprache, hausaufgabe })` zählt jedes Feld einzeln auf, das auf das Blatt darf. `UO.stundenPdf({ schueler: true })` druckt nur dieses Ergebnis. Ein neues Feld für Leonart landet deshalb nie von selbst auf dem Blatt. Der Test füllt alle bekannten Lehrerfelder und ein erfundenes mit einem Kennwort und sucht es im PDF.
- Drauf kommen: Fach, Reihe, Titel der Stunde, Datum, Frage der Stunde, Aufträge mit Unterpunkten und Kasten, Material, Hausaufgabe. Phasen ohne Auftrag fallen weg. Eine Think-Pair-Share-Folie zählt als Aufträge, weil die sonst nirgends stehen.
- Nicht drauf: Tagesziel, Minuten, Sozialform, Kursname, Merkkästen und andere Folien. Die Aufgabe nennt nur Frage, Aufträge, Material und Hausaufgabe, dabei ist es geblieben.
- Aus einer gehaltenen Stunde ("Als PDF" im Dialog der Stunde) gilt der Auftrag so, wie er an dem Tag hieß, und die Hausaufgabe aus dem Logbuch samt Termin. Vom Editor aus gilt der Plan.
- Grenze: Was Leonart selbst in einen Auftrag oder ins Material schreibt, steht auf dem Blatt. Den Inhalt dieser Felder kann die App nicht beurteilen.
- Der Weg ist ein Auswahlfeld "Für wen" im vorhandenen PDF-Dialog, Vorgabe bleibt "Für mich oder eine Vertretung".

Geprüft in Chromium auf Linux mit erfundenen Daten: Rechentests, Dialog aus einer gehaltenen Stunde mit gespeicherter Datei, PDF mit Poppler gelesen, Kontrast des Dialogs. Nicht geprüft: Drucken, Speichern in claude.ai, echte Stunden, iPad.

## Paket 42: Suche in Logbuch und Archiv (31.12.2026)

- `UO.suchIndex` nimmt jetzt auch `lerngruppen`, `laeufe` und `logbuch`. Neue Art `logbuch`: je Tag bis zu drei Einträge (Notiz, Hausaufgabe, Merkzettel), der neueste Tag zuerst. Was es ist, steht vorn in der zweiten Zeile, "hausaufgabe vokabeln" findet also nur Hausaufgaben mit dem Wort, dazu Stellen, an denen beide Wörter im Text stehen.
- Durchsucht werden alle Läufe, auch abgeschlossene. Fehlt die Lerngruppe zu einem Lauf, steht der Treffer trotzdem da, beim Öffnen sagt die App das.
- `logbuchTagZeigen` baut den Tag aus dem Lauf des Eintrags. `kartenDaten` kennt nur den aktuellen Lauf und 70 Tage zurück und reicht dafür nicht. Steht der Tag nicht mehr im Stundenplan, öffnet er sich ohne Unterrichtsstunden.
- "Nicht in der Reihe" steht an jeder Stunde, die ein Dokument hat, aber nicht in der Reihe steht, archiviert oder nie eingeordnet. Diese Treffer kommen nach denen aus den Reihen.
- Ein Archivtreffer öffnet den Editor der Reihe mit aufgeklapptem Block "Nicht in der Reihe", der Knopf "Zurückholen" ist gewählt. Lesen lässt sich eine weggelegte Stunde weiterhin erst nach dem Zurückholen. War sie einmal im Logbuch, zeigt der Tag sie auch so.
- `suchDialog` bricht im Tafelfenster ab. Knopf und Tastenkürzel waren dort schon vorher weg.
- Nicht durchsucht werden weiterhin: Gedanken und private Notiz einer Phase, archivierte Phasen, frühere Fassungen, eigene Bausteine, geänderte Aufträge im Logbuch.

Geprüft in Chromium auf Linux mit erfundenen Daten, 1280 und 390 px, dazu Kontrast der Trefferliste. Nicht geprüft: echte Daten und wie schnell die Suche mit einem vollen Schuljahr ist, iPad.
- `test/arbeitsstand.test.mjs` nahm Paket 42 als Beispiel für ein offenes Paket und brach, als es fertig war. Der Test wählt seine Beispiele jetzt aus den offenen Paketen, geprüft wird dasselbe.

## Paket 46: Knopfdurchgang und Aufräumen (31.12.2026)

Anlass: Leonart findet die App unübersichtlich und wollte eine Prüfung aller Knöpfe.

Durchgang: 836 Bedienelemente in 19 Zuständen und 18 Dialogarten einzeln gedrückt, vor dem Umbau, in Chromium bei 1280 px mit einer erfundenen Schule (2 Fächer, 4 Klassen, 6 Reihen). Kein Absturz, kein Fehler in der Konsole. Ohne sichtbare Wirkung waren Ziehgriffe, schon Gewähltes und "Auf die Tafel" bei leerer Hausaufgabe. Nach dem Umbau wurden 156 Bedienelemente auf den geänderten Seiten noch einmal gedrückt. Nicht durchgeklickt: das zweite Fenster als Tafel und die Handybreite. Ob ein Knopf das Richtige tut, zeigt so ein Durchgang nicht, dafür sind die Tests da.

Entscheidungen, alle von Claude und leicht zurückzunehmen:

- Heute: Die Karten je Klasse bleiben (Entscheidung vom 11.12.2026). Offen stehen nächste Stunde, Hausaufgabe, Merkzettel und Reihe. Rückblick, nächste Frist, Noten und Termine liegen in `details#mehr-<fach>-<gruppe>`. Fehlen Noten, steht die Zahl in der zugeklappten Zeile. Auf oder zu merkt sich `kartenAuf` bis zum Neuladen.
- Unterrichten: Klassen von heute zuerst, nach Stunde sortiert, mit Abzeichen und dunklem Knopf. Hat heute niemand Unterricht, sind alle Knöpfe dunkel. Der Hinweis nannte einen Knopf, den es nicht mehr gab.
- Klassen: neuer Stundenplan, Name und nächstes Schuljahr liegen unter "Klasse ändern". Ohne Stundenplan bleibt der Knopf dafür offen.
- Reihen im Überblick: ein Hauptknopf, "Diese Einheit unterrichten" heißt "Mit einer Klasse unterrichten", der Text aus der Bauzeit ist weg.
- "Einheit" heißt in der Oberfläche überall "Reihe". Auf den Folien und in den Prompts bleibt "Einheit".
- Menü "Mehr": Prompts und Prüfung der Daten stehen unten unter "Für die Chats". Neu ist `#hilfe` ("Wo finde ich was?"), Inhalt in `WEGE`. Wird ein Knopf umbenannt, gehört `WEGE` dazu. Der Test klickt die Links, die Wegbeschreibungen daneben prüft er nicht.
- Auswahlpunkte sind 24 px groß, vorher 13.

Nicht angefasst: "Läufe", "Rahmen", "Verbunden" (Frage `woerter`) und der Editor mit 59 Bedienelementen auf dem ersten Bildschirm. 28 davon sind die Stundenliste mit ihren Griffen.

Geprüft in Chromium auf Linux mit erfundenen Daten, 1280 und 390 px. Nicht geprüft: echte Daten, iPad, Handy, Tafel.

## Paket 37: Wörter und Kleinigkeiten in der Oberfläche (31.12.2026)

Antwort von Leonart auf `woerter`: "Läufe" wird "Unterrichtet mit", "Skizze" wird "Idee", "Rahmen" wird "Gegliedert", "Ausgearbeitet" bleibt, "Verbunden" wird "Bereit". Bei den übrigen Fragen zum Paket gilt der Vorschlag. Alle vier Vorschläge heißen "bleibt, wie es ist", daran wurde also nichts gebaut: nächste Folie eingeklappt, Prüfung der Daten nur für die Chats, Oberfläche beim Planen deutsch, eine Stunde mit einer Phase zählt als ausgearbeitet.

- Nur die Anzeige ist geändert. In der Datenbank stehen weiter `laeufe`, `reife: skizze | rahmen | voll`. Die Namen dazu kommen aus `UO.REIFE_TEXT`.
- Dazu, von Claude entschieden: "Lauf" steht auch in keiner Meldung mehr ("Stelle in der Reihe", "Reihe abschließen", "Du unterrichtest diese Reihe schon mit der Gruppe"). Vorher stand das Wort an acht weiteren Stellen.
- In den Prompts an die Fachprojekte bleiben "Lauf", "Rahmen" und "Skizze", weil es dort Feldnamen sind.
- Ein Rechentest liest `src/app.html` und `src/core.js` und schlägt an, wenn eines der alten Wörter in einem Text steht. Texte in Backticks sieht er nicht.

Geprüft in Chromium auf Linux mit erfundenen Daten: Rechentests, `test/ui.mjs`.

## Paket 43: Heute als Karten, Woche und Tag (31.12.2026)

Von Leonart vorgezogen. Vorgabe: eine einzige Auswahl auf Heute, Start bleibt die Kartenansicht. Der alte Umschalter Woche und Tag galt nur für die Karten und ist weg.

- Auswahl `DASH`: `karten`, `woche`, `tag`, Knöpfe `#dash-karten`, `#dash-woche`, `#dash-tag`. Alle drei lesen dieselben `kartenDaten`, neu daran ist nur `tage` (alle Unterrichtstage mit Thema). In die Datenbank wird nichts geschrieben.
- Gemerkt wird die Ansicht im Browser (`localStorage`, Schlüssel `uo-heute-ansicht`), also je Gerät. Ohne Eintrag oder ohne Speicher starten die Karten. Laut Anleitung der Artifacts (gelesen am 31.12.2026) ist der Speicher dort erlaubt, kann aber fehlen. In der echten App nicht ausprobiert.
- Woche (`wochenRaster`, Entwurf A): fünf Spalten, je Stunde Klasse, Stundennummer und Thema. Termine stehen an jedem Tag, über den sie gehen. Ausfall steht je Grund einmal im gestrichelten Kasten. Unter 700 px liegen die Tage untereinander.
- Tag (`tagesSpalte`, Entwurf B): heute, oder der nächste Unterrichtstag, wenn heute nichts ist. Mit den Pfeilen steht genau der gewählte Tag da, auch ein freier. Darunter "Danach diese Woche", am Ende der Woche "Nächste Woche".
- Die A- oder B-Woche steht jetzt in allen drei Ansichten unter der Überschrift, wenn ein Stundenplan danach wechselt.

Von Claude entschieden: Fristen sehen überall gleich aus (Entscheidung vom 11.12.2026: Liste wie in A), die Balken aus Entwurf B gibt es deshalb nicht. Die Liste "Als Nächstes planen" aus Entwurf A fehlt, weil "Thema noch nicht geplant" schon im Raster steht. "Evangelische Religion" heißt in Woche und Tag kurz "Religion".

Geprüft in Chromium auf Linux mit der erfundenen Schule: A-Woche, B-Woche, Ausfall, Tag ohne Unterricht, 1280, 820 und 390 px, Kontrast 7:1 in allen Fällen. Nicht geprüft: echte Daten, iPad, Handy.

## Erfundene Schule für die Tests (31.12.2026)

`fixtures/schule.mjs` baut einen Datenbestand mit zwei Fächern, drei Klassen, fünf Reihen, Kalender und Logbuch. Alles daran ist erfunden, Schüler kommen nicht vor. Damit laufen die Tests `test/echt-*.mjs` ohne die Kopie der echten Datenbank: `node fixtures/schule.mjs ziel.json`, dann `node test/echt-p26.mjs ziel.json`. Die Kennungen heißen wie in der echten App, weil die Tests nach ihnen suchen.

## Paket 39: Automatisch prüfen bei jeder Änderung (31.12.2026)

- Ein Befehl für alles: `node tools/pruefen.mjs`. Er baut die App und die erfundene Schule und startet dann jeweils drei Prüfungen gleichzeitig. `--browser=firefox` und `--browser=webkit` lassen nur die Oberfläche laufen, `--nur=<Muster>` nur einzelne Prüfungen, `--gegenprobe` baut zwei Fehler in eine Kopie ein und verlangt, dass die richtige Prüfung sie mit der richtigen Meldung findet.
- GitHub: `.github/workflows/pruefen.yml` läuft bei jedem Push auf jeden Zweig, mit vier Aufgaben nebeneinander (Chromium, Firefox, WebKit, Gegenprobe). Leonart musste dafür nichts freigeben. Playwright ist auf 1.63.0 festgelegt. Bei einem Fehlschlag hängen die Bilder sieben Tage am Lauf.
- In dieser Umgebung liegt nur Chromium. Firefox und WebKit laufen im nächsten Chat also nur auf GitHub. Ergebnis ansehen: `gh api repos/smt-esz/unterrichtsorganizer/actions/runs`.
- WebKit unter Linux ist der Kern von Safari, aber nicht Safari auf dem iPad. Bildschirmtastatur, Stift und Berühren sind dort weiter ungeprüft.

Befunde:

- Die App selbst brauchte für Firefox und WebKit keine Änderung. Zehn scheinbare Fehler in Firefox kamen vom Test: Liegen mehrere Seiten gleichzeitig in einem Firefox, verliert die eine den Fokus an die andere. Jeder der vier Abläufe bekommt dort jetzt einen eigenen Browser.
- `test/ui.mjs` brach beim ersten Fehler ab, jetzt sammelt es alle. `test/kontrast.cjs` meldet ein fehlendes Klickziel als "NICHT GEPRÜFT", macht weiter und endet mit Fehler.
- Der Balken im Kalender war wirklich 16 px breit, jetzt 24.
- Übersichtsseite: Verbietet der Browser das Kopieren, ging die Markierung des Auftragstexts verloren. Behoben in `arbeitsstand/vorlage.html`.
- `test/arbeitsstand-ui.mjs` hing an Fragen, die inzwischen beantwortet sind. Einzelheiten prüft es jetzt an `fixtures/uebersicht-muster.md` (Stand vom 31.12.2026), Aussehen und Kopierknöpfe weiter an der echten Seite.
- Die Gegenprobe scheiterte beim ersten Lauf auf GitHub, weil ihre Kopie das dort im Repo-Ordner installierte Playwright nicht fand. Behoben.

Geprüft: alle 21 Prüfungen in Chromium, die Oberfläche in Firefox 155 und WebKit 26.6, hier und auf GitHub.

## Paket 38: Sicherung mit Bildern (31.12.2026)

**Darf die Seite ihre Bilder unter `/_blob/` selbst lesen?** Wahrscheinlich ja, in der echten App aber nicht ausprobiert. Die Beschreibung der Fähigkeit `assets` (Vertrag 0.2.114, gelesen am 31.12.2026) sagt für Textdateien ausdrücklich, dass eine Seite sie über ihre Adresse zurückliest, und nennt die Adresse "same-origin". Für Bilder steht es dort nicht. `bildLesen(id)` hat deshalb zwei Wege: zuerst `fetch('/_blob/' + id)`, und wenn das nicht geht, das angezeigte Bild auf eine Zeichenfläche malen und als PNG auslesen. Welcher Weg geklappt hat, steht in der Datei bei jedem Bild (`weg: "direkt"` oder `"kopie"`). Auflösen kann es der Prüfschritt `sicherung-bilder`. Paket 34 braucht dieselbe Funktion.

- Format: `bilder: { <assetId>: { typ, daten, weg } }` neben `dokumente`, Daten als Base64. Die Nummer des Formats bleibt 1, alte Dateien ohne Bilder lassen sich weiter einlesen. Gesichert wird jedes Bild, auf das ein Dokument verweist, auch aus früheren Fassungen.
- Einlesen: Zuerst gehen die Bilder hoch, dann die Dokumente mit den neuen Kennungen (`UO.bildIdsTauschen`). Bricht das Hochladen ab, ist noch kein Dokument geändert.
- Dieselbe Datei zweimal: Die Kennungen sind in einer anderen App andere. `bilderAbgleichen` erkennt ein Bild deshalb auch am Inhalt (gleiche Größe und Art, dann Byte für Byte). So entsteht nichts doppelt. SVG säubert die Plattform beim Hochladen, dort kann der Inhalt abweichen und ein Bild ein zweites Mal hochgehen.
- Ein Dokument, das gleich ist, dessen Bild hier aber fehlt, zählt als "gleich, aber ihr Bild fehlt hier" und wird mit ergänzt.
- Mehr als 1.000 Dokumente: Die Datenbank liefert höchstens 1.000 je Anfrage und hat kein "weiter ab hier", nur `where`, `orderBy` und `limit`. `sammlungLesen` blättert deshalb über das Feld `gesichert`, das jede frühere Fassung trägt. Nur dort sind so viele Dokumente denkbar. Jede andere Sammlung bricht ab 1.000 weiter mit einer Meldung ab, damit nichts still fehlt.
- Hinweis nach vier Wochen (Leonart: ja): `live/sicherung` mit `{ tag, zeit, dokumente, bilder }`, geschrieben nach dem Speichern der Datei. Er gilt damit auf allen Geräten. `live/` steht nie in der Sicherung. Auf Heute ganz unten, eine graue Zeile mit Link. Wer noch nie mit Bildern gesichert hat, sieht ihn sofort.
- Frühere Fassungen: bei der Klasse unter "Klasse ändern", beim Fach im Fenster "Fach ändern". Zurückholen läuft über `klSchreiben`, der jetzige Stand landet also selbst in der Liste. Gezeigt werden die letzten 30, die vom jetzigen Stand abweichen.

Geprüft mit erfundenen Daten und nachgestellter Bildablage in Chromium, Firefox und WebKit. Nicht geprüft: das Lesen und Hochladen in der echten App, sehr große Dateien, iPad.

## Paket 26 E: Zufallsgruppen und Timer (31.12.2026)

**Gruppen.** Unter "Tafel-Werkzeuge" steht eine Zeile "Gruppen" mit Zahlfeld, "Paare" und "Dreiergruppen". Ein Tipp mischt und zeigt die Gruppen sofort an der Tafel, noch ein Tipp mischt neu, "Ausblenden" bringt die Folie zurück. Gerechnet wird in `UO.zufallsgruppen(anzahl, groesse, zufall)`, erlaubt sind 2 bis 35.

- Paare bei ungerader Zahl: eine Gruppe hat drei. 15 ergibt sieben Gruppen.
- Dreier, einer übrig: eine Gruppe hat vier. Zwei übrig: ein Paar. Niemand bleibt allein.
- Nur Nummern. Das Feld nimmt eine Zahl, Namen gehen nirgends hinein.
- Die Zahl merkt sich der Browser je Klasse, sie liegt nicht in der Datenbank. Die gewürfelten Gruppen stehen im Live-Dokument der laufenden Stunde, damit Tafel und zweites Gerät dasselbe zeigen.

**Timer.** Dazugekommen sind 2 und 15 Minuten und eine große Uhr. "Uhr groß" steht nur da, wenn ein Timer läuft. An der Tafel hat sie Anhalten oder Weiter, eine Minute weniger oder mehr, Von vorn, Klein und Beenden. Der Rand ist gestrichelt, solange die Uhr steht.

**Selbst entschieden.** Zahlen 2 und 15 beim Timer, die Gruppen heißen A, B, C, und auf der Folie steht "Zählt durch und sucht eure Nummer." Bei Englisch auf Englisch.

Geprüft mit erfundenen Daten in Chromium, Firefox und WebKit: alle Zahlen von 2 bis 35 in beiden Größen, Anzeige mit 15 und 35, Uhr an der Tafel, Neuladen mitten in der Stunde, Kontrast. Nicht geprüft: Tippen an der ViewSonic-Tafel, Lesbarkeit von hinten.

## Paket 26 D: Zwei Varianten vergleichen (31.12.2026)

**Vergleich.** In der Klappe "Varianten" steht "Varianten vergleichen", sobald es zwei gibt. Links steht die aktive, rechts die neueste andere, beides ist wählbar, auch Archiviertes. Gezeigt wird nur, was sich unterscheidet, die Wörter sind markiert und unterstrichen. "Auch zeigen, was gleich ist" bringt den Rest. Am Handy stehen beide untereinander.

- `UO.phasenVergleich(a, b)` liefert die Zeilen, `UO.wortVergleich(a, b)` die Wörter. Aufträge und Folien gehören zusammen, wenn die Kennung gleich ist, sonst bei gleichem Text.
- Was kein eigenes Feld im Vergleich hat, gibt eine Zeile "Gestaltung" oder "Weitere Einstellungen". So bleibt auch ein Feld sichtbar, das es heute noch nicht gibt. Folien mit Unterschied stehen als kleines Bild daneben.

**Notiz.** Neues Feld `warum` am Variantendokument, freiwillig, höchstens 200 Zeichen in der App. Es steht in der Liste der Varianten und im Vergleich. In `prompts/00-projektanweisung.md` nachgetragen, das wirkt in den Fachprojekten erst nach Paket 12.

**Wechseln auf Heute.** Im Fenster einer Stunde von heute oder später steht rechts "Variante v1, wechseln oder vergleichen". `fassungSetzen` liest Stunde und Varianten frisch, sichert den alten Stand unter `fassungen` und schreibt dann die Stunde. Bei vergangenen Stunden und bei Tagen mit Logbuch fehlt der Knopf. Aus dem Archiv lässt sich nichts aktiv setzen, erst "Zurückholen".

**Nummern.** Die angezeigte Nummer ist immer der Platz in der Stunde. Stellen, an denen ersatzweise die Kennung stand (p6, p7), zeigen jetzt den Namen oder "Phase 2" (`UO.phasenName`).

**Fehler behoben.** Fehlte in der Reihe v1, v2, v3 eine Nummer, hörte die App beim Speichern außerhalb des Editors nach der Lücke auf zu lesen. Unter Umständen hätte sie dann eine vorhandene Variante mit derselben Nummer überschrieben. Jetzt liest sie die ganze Sammlung. Aufgefallen ist es an der erfundenen Schule, dort fehlt v2 absichtlich. Ob es in den echten Daten so eine Lücke gibt, ist nicht nachgesehen.

**Selbst entschieden.** Leonart sagt "Fassung", in der App heißt es "Variante". Dabei bleibt es, weil "Frühere Fassungen" dort schon die älteren Stände einer Stunde sind.

Geprüft mit erfundenen Daten in Chromium, Firefox und WebKit, dazu s08, Phase p1, Variante 3 neben 4 in Chromium. Nicht geprüft: echte Daten, iPad.

**Nachtrag Prüflauf.** Auf GitHub scheiterte beim Stand aaf5b40 die Prüfung der Übersichtsseite ("Kommt nicht an: Nachreichen"). Ursache war der Test: Er wartete 3 Sekunden, während nebenan ganzseitige Bilder entstanden, und die halten andere Seiten an. Auf einem Kern nachgestellt, eine Stelle brauchte 5,3 Sekunden. Der Test wartet jetzt bis zu 20 Sekunden, geprüft wird dasselbe.

Danach scheiterte WebKit auf GitHub einmal am leeren Speicherstand im Editor. Ursache war die App: `#ed-zustand` wurde beim Neuzeichnen leer angelegt und erst nach `setTimeout` gefüllt. Jetzt füllt `edZustandZeigen(false, wurzel)` ihn beim Bauen. Der Test dazu prüft das Neuzeichnen ohne Wartezeit.

## Paket 45: Aufgabenliste, Mindmap und Exit Ticket anfassen (31.12.2026)

**Aufgabenliste und Exit Ticket.** Größer und kleiner ändert die Schrift, der Text bricht neu um und die rechte Kante bleibt stehen (`tfFlaeche`). Ein Klick in den Text schreibt weiter, ausgewählt wird die Liste an Nummer, Symbol oder freier Stelle.

**Mindmap.** Mitte und Äste lassen sich einzeln verschieben und in der Größe ändern, die Linie geht mit (`tfPlatz`). `UO.mindmapPlaetze` verteilt nach geschätztem Platzbedarf: Mehr Text bekommt mehr Fläche, wenig Text wird größer gezeigt. Gleicher Inhalt ergibt immer dasselbe Bild. Was von Hand hingezogen ist, bleibt, die übrigen weichen aus.

**Neue Felder.**

- `phase.aufgabenLage { x, y, s }`. Sie steht an der Phase, weil die Aufgabenfolie keinen `inhalt` hat und `setzeFolienFolge` ihn verwerfen würde.
- `inhalt.lage { x, y, s }` beim Exit Ticket, wie bei Tabelle und Merkkasten.
- Mindmap: `verteilung: 'inhalt'`, dazu `platz { x, y, s }` an der Folie (Mitte) und an jedem Ast. x und y sind der Mittelpunkt in Prozent der Fläche, s geht von 0,3 bis 3.

**Vorhandene Folien.** Ohne diese Felder bleibt alles, wie es war, auch die festen Plätze der Mindmap. Umstellen geht rechts neben der Folie mit "Äste nach Inhalt verteilen". Neue Mindmaps haben das von Anfang an.

**Grenze.** Die Größe der Kästen ist aus der Textlänge geschätzt, nicht gemessen, damit Tafel und kleines Bild dasselbe zeigen. An 40 erfundenen Mindmaps mit einem bis acht Ästen in Chromium nachgemessen: Nichts lag übereinander und nichts ragte über den Rand. Dazu 61 Folien der erfundenen Schule vor und nach dem Umbau verglichen (46 Aufgabenlisten, 3 Exit Tickets, 2 Mindmaps, übrige Arten): kein Bildpunkt anders. Sehr lange Texte an acht Ästen können trotzdem eng werden.

**Griff.** Der Griff ✥ lag bei der Mitte auf dem leeren Ast darüber, der Klick dort ging ins Leere. Der erste ganze Prüflauf ist daran gescheitert. `griffSeite` setzt ihn jetzt an die Seite, an der er keinen Text verdeckt: oben, sonst unten, links oder rechts. Das gilt für alle Folienarten.

**Befunde aus Firefox, WebKit und GitHub.**

- Die Schrift ist auf GitHub breiter als hier, im kleinen Folienbild brach dadurch ein Wort in der Mitte um. Äste brechen jetzt nie mitten im Wort um (Ausnahme: Wörter, die breiter als ein Drittel der Folie wären). Zeilen, die in einem Stück passen sollen, bleiben außerhalb des Editors in einem Stück.
- "Die Folie ist voll" erschien in Firefox zu Unrecht, weil dort 2 Pixel anders gerundet wird. `edVollPruefen` lässt jetzt ein halbes Prozent der Breite als Rundung durchgehen.
- Der Test dazu wartete fest 0,3 Sekunden auf den Hinweis. Unter Last braucht WebKit gut 0,4 (gemessen), deshalb scheiterte er hier einmal. Er wartet jetzt, bis der Hinweis da ist.
- Der Auswahlrahmen fehlte nach jedem Neuzeichnen für einen Moment. Er wird jetzt gezeichnet, bevor das nächste Bild erscheint.

**Selbst entschieden.** Mitte und Äste einzeln statt der ganzen Mindmap, Umstellen alter Mindmaps nur von Hand, Auswahl der Aufgabenliste an Nummer und Symbol.

**Hinweis zum Rechner.** Stürzt WebKit lokal bei jeder Seite ab ("Page crashed"), nach einem Neustart des Containers `MESA_SHADER_CACHE_DISABLE=true` setzen. Der Zwischenspeicher der Grafikbibliothek stammte vermutlich von einem anderen Prozessor.

Geprüft mit erfundenen Daten in Chromium, Firefox und WebKit: ziehen, Größe, speichern, neu laden, groß an der Tafel, zurücksetzen. Nicht geprüft: echte Daten, iPad, Finger auf einem echten Gerät.

## Paket 47: Eigene Einheit von null bis zur Tafel planen (31.12.2026)

**Anlass.** Wunsch Leonart: eine Reihe und Stunden anlegen, ohne Claude zu brauchen, und damit die nächste Einheit planen. Anlegen ging schon, danach fehlten Gliederung, Beginn und Termine.

**Anlegen.** Nach "Reihe anlegen" ist die neue Reihe offen. "Mehrere auf einmal" nimmt Unterthemen und Stunden in einem Feld (`UO.gliederung`): Eine Zeile mit Doppelpunkt am Ende oder # davor ist ein Unterthema. Ein Name mit Fragezeichen wird Leitfrage, sonst Titel, der Kurzname entsteht aus ganzen Wörtern bis 22 Zeichen (`UO.kurzAus`). Gibt es das Unterthema schon, kommen die Stunden dort dazu. Der Verlauf gilt für alle neuen Stunden, Vorgabe ist "Noch ohne Phasen" wie bisher.

**Einplanen.** `zuweisenDialog` legt einen Lauf mit Status `geplant` und Beginn an, die laufende Reihe bleibt unberührt. Vorschlag ist der erste freie Termin nach allem Geplanten (`UO.naechsterFreierTag`). Einen Beginn an einem Tag ohne Unterricht lässt die App zu, die erste Stunde liegt dann am nächsten Termin. Beide Dialoge zeigen vor dem Speichern, wann die erste und letzte Stunde liegt und ob alles passt (`UO.terminLage`, gerechnet mit `verlaufsplan` wie im Kalender).

**Zurücknehmen.** Nur bei geplanten Reihen ohne Logbuch. Der Lauf bekommt `status: "abgebrochen"` und `zurueckgenommen: <Datum>`, die App lädt ihn dann nicht mehr. Wer die Reihe in derselben Klasse wieder einplant, bekommt denselben Lauf zurück.

**Neue Felder.** `reihe.archiviert: "JJJJ-MM-TT"` (weggelegt, steht unter Planen in der Klappe "Weggelegt") und `lauf.zurueckgenommen`. Weglegen geht nur, wenn die Reihe in keiner Klasse läuft oder geplant ist. Eine Kopie (`UO.reiheKopieren`) behält die Kennungen der Stunden, weil sie nur innerhalb der Reihe gelten, und lässt Varianten, Archiv und Klassen beim Original.

**Fehler gefunden und behoben.**

- Heute zeigte bei einer geplanten Reihe nie eine Stunde, nur "Thema noch nicht geplant". Der Kalender rechnete richtig. Jetzt nehmen Karten, Woche und Tag für kommende Tage ohne laufende Stunde den Plan des Kalenders (`planTage`, je Tag `teil` mit der richtigen Reihe).
- Eine leere geplante Reihe mit früherem Beginn hielt die nächste auf, es gab dann keinen Knopf "Unterrichten". `laufDran` nimmt jetzt die Reihe, die am nächsten Unterrichtstag dran ist.
- Startet auf Heute eine geplante Reihe, während noch eine andere läuft, fragt die App vorher (`laufStarten`). Bisher gab es die Frage nur im Editor.
- "8 von 8 Stunden ausgearbeitet" zählte Stunden mit leeren Phasen mit. Auf der Karte unter Planen zählt jetzt nur, was einen Auftrag oder eine eigene Folie hat (`UO.nurPhasen`).

**Grenzen.** Verschiebt man Stunden, wandern die Daten erst nach dem automatischen Speichern mit, also nach etwa einer Sekunde. Einen eigenen Dialog für `geplanteStunden` gibt es nicht.

**Test angepasst.** Beim Bild drehen wartete ein Test fest 0,5 Sekunden und las unter Last noch das vorige Bild. Er wartet jetzt auf das zweite Hochladen.

Geprüft mit erfundenen Daten in Chromium, Firefox und WebKit, der Durchlauf in Chromium auch bei 820 und 390 Pixeln. Nicht geprüft: echte Daten, iPad, Handy.

## Paket 48: Stoppuhr mit festem Platz auf der Folie (31.12.2026)

**Anlass.** Wunsch Leonart: Die Uhr soll einen festen Platz haben und klein sein, damit die Aufgaben lesbar bleiben. Vorher suchte `platziereTimer` auf jeder Folie eine freie Ecke, die Uhr konnte springen.

**Platz.** Oben rechts unter dem Datum, immer 9,4 mal 4 cqw, auch bei "Zeit um". Der Titel bekommt rechts einen Rand (`tf-uhr`). Läge danach noch etwas unter der Uhr oder liefe die Folie dadurch über, zeigt `tf-platz` den Inhalt auf 84 Prozent verkleinert und lässt rechts einen Streifen frei, Datum und Fußzeile bleiben breit. Beim Bild im Vollbild rückt nur das Bild. Ohne laufende Uhr gibt es keine der beiden Klassen, die Folien sehen aus wie vorher.

**Stoppuhr.** Neue Felder in `live/timer`: `seit` (Beginn in Millisekunden) und angehalten `lief` (gelaufene Millisekunden). `UO.uhrStand` liest beide Richtungen, `timerRest` bleibt für rückwärts. "+1" gibt es nur rückwärts.

**Bedienung.** Der Block mit den Minuten ist aus den Tafel-Werkzeugen in einen eigenen Knopf "Uhr" neben "Weiter" gezogen, damit es ihn nur einmal gibt. Nach dem Start klappt er zu, die Zeit steht im Knopf. An der Tafel zeigt die kleine Uhr nur die Zeit, ein Tipp öffnet die Knöpfe für 8 Sekunden. In der App heißt es "Uhr" und "Stoppuhr" statt "Timer".

**Tests angepasst.** Die Tests tippen an der Tafel erst auf die Uhr und suchen die Minuten hinter dem Knopf "Uhr". Neu: sechs schwierige Folien (langer Titel mit voller Aufgabenliste, Tabelle und Ast nach oben rechts gezogen, Vollbild) bei 1280 und 390 Pixeln, gemessen an jeder Textzeile.

Geprüft mit erfundenen Daten in Chromium, Firefox und WebKit. Nicht geprüft: echte Tafel, Lesbarkeit aus der letzten Reihe, iPad, echte Daten.

## Paket 36: Unterrichten: Abschluss, Logbuch und Weiter an der Tafel (31.12.2026)

**Entscheidung Leonart (31.12.2026, im Chat).** Alle vier Regeln gelten: Logbucheintrag erst beim ersten "Weiter", bei Haken oder Notiz. "Stunde schließen" fragt nach dem Abschluss. An der Tafel Zurück und Weiter zum Tippen. Ohne Exit Ticket erinnert die Lehreransicht kurz.

**Logbuch.** `unOeffnen` zeigt die Stunde an der Tafel und setzt `un.nurBlick`, schreibt aber weder Logbuch noch Lauf. Der erste Aufruf von `unLogSchreiben` aus einer Handlung beendet den Zustand und schreibt beides. Als "Weiter" zählt jeder Sprung auf eine andere Folie oder Phase, auch über die Phasenleiste. Auch Hausaufgabe, Merkzettel, Änderung für heute und eine andere gewählte Stunde legen den Eintrag an. Uhr, Gruppen und Tafel dunkel tun es nicht. Eine geplante Reihe wird damit auch erst dann zu "laufend". Der Knopf "Stunde starten" (an Tagen ohne Unterricht) schreibt weiter sofort.

**Stunde schließen.** Steht für den Tag etwas im Logbuch, öffnet der Knopf den Abschluss mit offenen Aufträgen und Position, gebaut aus dem Logbuch (`unStand`). "Nur Tafel beenden" tut, was der Knopf bisher tat. Steht nichts im Logbuch, schließt er ohne Frage. Führt das erste Fenster die Stunde danach weiter, holt es vorher, was im anderen Fenster eingetragen wurde (`un.zu`).

**Weiter an der Tafel.** Die Knöpfe liegen links und rechts am Rand, 4 cqw breit, dort steht auf keiner Folie Text. Pfeiltasten und Fernbedienung gehen am Tafelfenster auch. Die Tafel schickt die neue Stelle, keine Bitte um einen Schritt, deshalb wird bei gleichzeitigem Tippen nichts doppelt gezählt.

- `live/tafel` hat dafür `punkt { phaseId, folieId, schritt }` (Stelle der Lehreransicht, auch in einer Phase ohne Folie), `vonTafel` und `basis` (Zeitstempel des letzten Stands der Lehreransicht, den die Tafel kannte).
- Passt `basis` nicht mehr, war der Laptop schon weiter. Dann gilt der Laptop und schickt seinen Stand noch einmal.
- Ist kein Laptop offen, schreibt die Tafel die Position. Einen Logbucheintrag legt sie nach 2,5 Sekunden an, wenn noch keiner da ist.
- Eingefroren hat die Tafel keine Knöpfe.

**Exit Ticket.** In der letzten Phase steht unter "Weiter" ein Hinweis, der sich ausblenden lässt.

**Beim Testen gefunden.** Die Klappe "Andere Stunde oder Start zurücknehmen" fiel zu, wenn sich die Seite im Hintergrund neu zeichnete. Sie bleibt jetzt offen (`u.wechselAuf`), bis man sie schließt oder die Stunde wechselt. Aufgefallen ist es in WebKit.

**Alte Tests umgestellt.** Drei Stellen erwarteten den Logbucheintrag schon beim Öffnen (`ui.mjs` zweimal, `echt-p30.mjs`). Sie prüfen jetzt beides: nach dem Öffnen steht nichts da, nach der ersten Handlung der Eintrag.

**Abschlussregel.** Die Frage `abschlussregel` war offen und hielt nichts auf, es gilt der Vorschlag und damit das bisherige Verhalten.

Geprüft mit erfundenen Daten in Chromium, Firefox und WebKit, zwei Fenster mit nachgestellter Datenbank. Nicht geprüft: zwei echte Geräte, echte Tafel, echte Daten.

## Paket 14, Rest: Material mit Titel, Lizenz und Bild (31.12.2026)

**Entscheidung Leonart (31.12.2026, im Chat).** Das Material wird direkt an der Phase gespeichert, es gibt keine Sammlung je Fach. Lizenz ist ein freies Textfeld (18.12.2026).

**Datenmodell.** Ein Eintrag in `phasen[].material[]` ist Text wie bisher oder `{ titel, lizenz?, datei?, assetId? }`. `titel` ist Pflicht. Beides darf in einer Liste gemischt stehen. `schemaVersion` bleibt 2, nichts wird von selbst umgewandelt. `UO.materialZeile` macht aus jedem Eintrag eine Zeile, "Titel (Datei, Lizenz)", alle Anzeigen laufen darüber.

**Umwandeln.** Ein Tipp auf "Lizenz, Datei, Bild" macht aus der Textzeile Felder. Steht am Ende eine Klammer, die nach Lizenz oder Quelle aussieht (CC, ©, Quelle und ähnliche), kommt ihr Inhalt in das Feld Lizenz. Jede andere Klammer bleibt im Titel, zum Beispiel "Text (Seite 14 bis 16)". Rückgängig geht wie bei jeder Änderung.

**Anzeige.** Im Fenster der Stunde und in der Lehreransicht steht die Zeile wie vorher, ein Bild steht klein darunter und öffnet sich groß. Neu ist der Block "Mitbringen" mit dem Material aller Phasen, in der Lehreransicht in der Klappe "Für diese Stunde". Im Fenster der Stunde auf Heute gibt es ihn nicht, dort steht seit Paket 28 immer nur eine Phase. Er erscheint auch bei alten Stunden, sobald sie Material haben. An die Tafel kommt nichts davon. Auf dem Blatt für Fehlende stehen Titel und Lizenz, der Dateiname fehlt dort mit Absicht, weil er nur Leonart hilft.

**Bilder.** Sie gehen ohne Zuschneiden hoch. Die Sicherung nimmt sie mit, weil `bildIds` jede `assetId` im Dokument findet. Der Vergleich zweier Varianten zeigt "[Bild]" hinter dem Material.

**Nachtrag zu Paket 36.** Im Fenster "Stunde abschließen" lagen die Knöpfe bei 900 Pixeln Höhe unter dem sichtbaren Rand. Die Knopfzeile bleibt jetzt unten stehen, ab 600 Pixeln Höhe.

**Beim Bauen gefunden.** Die Meldung "Bitte eine Zahl von 2 bis 35 eintragen" bei den Zufallsgruppen verschwand, sobald sich die Seite neu zeichnete. Behoben mit Paket 48 (`u.grMeld`), gefunden durch WebKit. Die kleine Uhr war nach jedem Neuzeichnen leer, bis zum nächsten Takt. `render` füllt sie jetzt sofort, gefunden durch den Prüflauf auf GitHub, der bei Paket 48 und 36 deshalb rot war.

Geprüft mit erfundenen Daten in Chromium, Firefox und WebKit bei 1280 und 390 Pixeln, das Hochladen mit einer Attrappe. Nicht geprüft: Hochladen in der echten App, die Stunde Englisch s08 mit echten Daten, iPad.
