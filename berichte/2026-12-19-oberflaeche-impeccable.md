# Bericht: Oberfläche der App, Durchsicht mit Impeccable (19.12.2026)

⚠️ DEGRADED: single-context (Unteragenten werden in dieser Umgebung nur auf ausdrücklichen Wunsch gestartet. Bewertung und Detektor liefen nacheinander in einer Sitzung, die Bewertung zuerst.)

Ziel: die ganze Oberfläche von `src/app.html` außer den Tafelfolien. Nur Bericht, am Code ist nichts geändert. Impeccable 4.13.16, Engine 0.1.51.

Geprüft in Chromium mit einer Kopie der echten Daten (`.daten/store.json`, Attrappe der Datenbank, "heute" auf den 14.12.2026 gesetzt), bei 1280 x 900 und 390 x 844. Ansichten: Heute, Stundendialog, Planen, Editor (Englisch s08 zu und mit offener Phase 1), Unterrichten (Auswahl und Lehreransicht s08), Kalender, Prüfung der Daten, Prompts, Reihen im Überblick. Nicht geprüft: Safari, iPad, der Tafel-Laptop, Touch am echten Gerät, Ladezeit, das Tafelfenster.

## Bewertung nach Nielsen

| # | Heuristik | Punkte | Wichtigster Befund |
|---|---|---|---|
| 1 | Sichtbarkeit des Zustands | 3 | "Alles gespeichert", "No board yet" und der Weiter-Knopf sagen klar, was los ist. "Verbunden" oben rechts sagt nicht, womit. |
| 2 | Sprache der Nutzer | 3 | Schulsprache durchgehend. Interne Wörter bleiben stehen: "Läufe", "Rahmen", "Skizze", Datenbankpfade in der Prüfung (F6, F12). |
| 3 | Kontrolle und Freiheit | 3 | Rückgängig, Verwerfen, Pause mit Stand. Keine Lücke gefunden. |
| 4 | Einheitlichkeit | 2 | Karten mal mit Fachfarbe, mal grau; Knöpfe mal schwarz, mal Fachfarbe; "Unterrichten" im Menü, "Unterricht" als Seitentitel (F4, F5). |
| 5 | Fehler vermeiden | 3 | Die Prüfung warnt beim Speichern, Konflikte werden abgefangen. |
| 6 | Erkennen statt erinnern | 2 | Editor-Kopf und Lehreransicht zeigen viele gleichrangige Knöpfe, das Wichtige muss man suchen (F2, F3). |
| 7 | Flexibilität | 3 | Pfeiltasten und Fernbedienung in der Lehreransicht, Alle aufklappen, Phase holen. |
| 8 | Ästhetik und Reduktion | 2 | Der Look vom 19.12. ist ruhig. Lehreransicht und Editor-Kopf sind überladen (F2, F3). |
| 9 | Fehler beheben | 3 | Meldungen sind deutsch und konkret. Fehlerfälle selbst habe ich nicht durchgespielt. |
| 10 | Hilfe | 2 | Erklärtexte an der richtigen Stelle ("So steht die Phase an der Tafel"), einer verweist auf eine Ansicht, die es so nicht mehr gibt (F6). |
| | **Summe** | **26/40** | **Brauchbar** (65 %), deutliche Verbesserungen möglich |

## Technische Prüfung

| # | Bereich | Punkte | Befund |
|---|---|---|---|
| 1 | Barrierefreiheit | 3 | Kontrast ab 7:1 (Paket 26), Fokusrahmen sichtbar, `prefers-reduced-motion` beachtet. Im Editor vier Schalter unter 24 px (F7). |
| 2 | Leistung | n. g. | Nicht gemessen. |
| 3 | Farben und Werte | 2 | 62 verschiedene Hexwerte im Code, der Block "Look" überschreibt ältere Regeln (F8). |
| 4 | Schmale Bildschirme | 2 | Drei Ansichten laufen bei 390 px seitlich über (F1, F9). |
| 5 | Stimmigkeit | 3 | Detektor: ein Treffer, und der ist eine bewusste Entscheidung (siehe unten). |
| | **Summe** | **10/16** | |

## Eigenständigkeit

Die App sieht nach diesem Produkt aus und nicht nach einer Vorlage. Fachfarben tragen die Orientierung, die Heute-Ansicht denkt in Lerngruppen und Fristen, die Lehreransicht ist um die Tafel gebaut.

Detektor (`impeccable detect --json src/app.html`): ein Treffer, "Side-tab accent border" an `.std.haupt.heute` (4 px Balken links). Das ist der Fachfarbenbalken aus dem Look vom 19.12.2026, also eine Entscheidung und kein Fehler. Der Detektor beurteilt kein Layout, die Befunde unten kommen aus den Bildschirmfotos und aus Messungen im Browser. Die Live-Einblendung des Detektors im Browser lief nicht.

## Was gut ist

- **Fachfarbe als Orientierung.** Auf Heute und Planen sieht man ohne Lesen, welches Fach. Die Englisch-Karte mit Unterricht heute leuchtet, die anderen bleiben ruhig.
- **Der Weiter-Knopf** in der Lehreransicht ist groß, in Fachfarbe und sagt, was als Nächstes kommt ("Next: Exit ticket"). Das ist der wichtigste Knopf im Unterricht, und man sieht ihn sofort.
- **Fristenliste** mit großer Tageszahl links: in einer Sekunde lesbar, Überfälliges in Rot oben.

## Befunde

**F1 · P1 · Kalender läuft auf dem Handy seitlich über.** Bei 390 px ist die Tabelle "Zeitraum, Kalendertage, Art, Ereignis, Jahrgänge" 657 px breit, die Termintabelle 520 px. Die ganze Seite lässt sich seitlich schieben, auch Kopf und Karten. Abhilfe: Tabellen in einen eigenen Rahmen mit `overflow-x:auto`, oder unter 600 px als Liste. Befehl: `/impeccable adapt`.

**F2 · P1 · Lehreransicht: zu viele gleichrangige Knöpfe unter der Folie.** Unter der Folie stehen in fünf Reihen Back und Next, die Folienknöpfe, Startfolie, Tafel dunkel, Wo sind wir, Andere Folie, Frage oder Thema, vier Timer und die Vorschau. Das sind rund 15 Bedienelemente, alle mit demselben Rahmen. Wenn vorne 15 Schüler warten, zählt fast nur Weiter. Abhilfe: Weiter und Zurück bleiben allein, die Tafelwerkzeuge (Startfolie, dunkel, Wo sind wir, andere Folie, Fußzeile, Timer) kommen in eine eigene, schlichtere Leiste oder ein Fach. Befehl: `/impeccable distill`. Hinweis: Die Knöpfe selbst sind deine Entscheidung aus Paket 24, Teil 1. Gemeint ist nur die Anordnung.

**F3 · P2 · Editor-Kopf ohne Ordnung.** In einer Zeile stehen Überblick, Unterrichten …, der Status "Alles gespeichert.", Rückgängig, Verwerfen und Speichern, alle im selben Rahmen. Wege (Überblick, Unterrichten) und Speichern-Befehle sind nicht getrennt, der Status steht als loser Text dazwischen. Speichern ist grau, weil nichts geändert ist, das ist richtig. Bei 390 px bricht die Zeile in drei Zeilen. Abhilfe: Speichern, Verwerfen, Rückgängig und Status als Gruppe rechts, Überblick und Unterrichten als Wege beim Titel. Befehl: `/impeccable layout`.

**F4 · P2 · Fachfarbe und Knöpfe uneinheitlich.** Auf "Unterrichten" haben die Karten einen grauen Balken oben statt der Fachfarbe. Ursache im Code: `.un-gruppe` bekommt in Zeile 245 `border-top:4px solid var(--fach)`, der Block "Look" setzt in Zeile 694 `border-color:var(--line)` für alle Seiten und überschreibt damit die Fachfarbe. Das ist ein Versehen vom 19.12., keine Entscheidung. Auf Heute und Planen haben die Karten einen Kopf in Fachfarbe. In "Reihen im Überblick" sind die Hauptknöpfe schwarz, auf Unterrichten und Heute in Fachfarbe. Abhilfe: ein Kartenmuster und eine Regel für Hauptknöpfe. Befehl: `/impeccable polish`.

**F5 · P2 · Namen passen nicht zusammen.** Menü "Unterrichten", Seitentitel "Unterricht". Der Hinweis auf der Seite sagt "Eine neue Reihe beginnst du in der Ansicht Reihen", die heißt jetzt "Reihen im Überblick" und liegt unter "Mehr". Befehl: `/impeccable clarify`.

**F6 · P2 · Interne Wörter.** "Läufe: Leistungskurs Englisch 11 2026-27 (abgeschlossen)", die Marken "Rahmen" und "Skizze" auf Planen, "Verbunden" oben rechts. Unklar ist, ob du diese Wörter so benutzt. Befehl: `/impeccable clarify`.

**F7 · P2 · Kleine Schalter im Editor.** In der offenen Phase sind vier Schalter der Folienliste 18 x 22 und 22 x 22 px groß (`#ed-p1-fo-an`, `#ed-p1-fo-f10-voll` und weitere). Unter 24 px verfehlt WCAG 2.5.8, am iPad schwer zu treffen. Gemessen bei 390 px. Befehl: `/impeccable adapt`.

**F8 · P2 · Farben und Regeln an zwei Stellen.** 62 verschiedene Hexwerte. Der Block "Look" am Ende des Stils überschreibt ältere Regeln, zum Beispiel ist der Kopf in Zeile 19 dunkel und wird später hell. Wer eine neue Ansicht baut, muss beide Stellen kennen. Abhilfe: Werte in `:root` sammeln, alte Regeln bereinigen. Befehl: `/impeccable extract`.

**F9 · P2 · Zwei weitere Überläufe bei 390 px.** Die Auswahl `#reihenwahl` in "Reihen im Überblick" ist 414 px breit, in der Prüfung laufen lange Pfade bis 428 px. Abhilfe: `max-width:100%` und `overflow-wrap:anywhere`. Befehl: `/impeccable adapt`.

**F10 · P3 · Stundendialog: Schließen-Knopf.** Das Kreuz sitzt in einem hohen Kasten (44 x 106 px) und wirkt wie ein Fremdkörper neben dem Titel. Befehl: `/impeccable polish`.

**F11 · P3 · Planen: leere Karten.** Alle Karten einer Zeile sind so hoch wie die längste. Skizzen ohne Unterthemen bekommen große leere Flächen, und "Evangelische Religion · Jahrgang 11" bricht um. Befehl: `/impeccable layout`.

**F12 · P3 · Prüfung der Daten.** 55 Zeilen, Fehler und "in Ordnung" gemischt, die 36 Fehler findet man erst beim Scrollen. Für ein internes Werkzeug reicht ein Schalter "nur Probleme". Befehl: `/impeccable distill`.

## Wer es benutzt

- **Leonart am Schreibtisch, plant s08.** Öffnet Planen, klickt die Reihe, findet die Stunde links. Stolpert über den Editor-Kopf (F3): sechs gleich aussehende Knöpfe, Speichern ganz hinten. Auf dem Handy muss er erst drei Knopfzeilen überspringen.
- **Leonart am Tafel-Laptop, 15 Schüler schauen.** Weiter ist sofort da. Will er die Tafel kurz dunkel schalten, sucht er in der dritten Reihe unter der Folie zwischen gleich aussehenden Knöpfen (F2). Mit Fernbedienung geht Weiter, alles andere braucht Maus oder Finger.
- **Kollege, der die App zum ersten Mal sieht** (falls die App später weitergegeben wird). "Läufe", "Rahmen", "Skizze" und "Verbunden" erklärt niemand (F6).

## Offene Fragen

- Soll die Lehreransicht im Unterricht nur Weiter, Zurück und die Folie zeigen und alles andere einklappen?
- Bleibt "Prüfung der Daten" ein Werkzeug für die Code-Sitzungen, oder soll sie für dich lesbar werden?
- Sollen Knöpfe und Kopf auf Unterrichten auf Englisch bleiben, wenn die Navigation deutsch ist? (Entscheidung aus Paket 13, hier nur zur Kontrolle.)

## Alle Befunde

| ID | P | H | Wo | Was | Abhilfe |
|---|---|---|---|---|---|
| F1 | P1 | 8 | Kalender, 390 px | Tabellen 657 und 520 px breit | Scrollrahmen oder Liste |
| F2 | P1 | 8, 6 | Lehreransicht | ca. 15 gleichrangige Knöpfe unter der Folie | Weiter allein, Werkzeuge gebündelt |
| F3 | P2 | 6, 8 | Editor-Kopf | Wege und Speichern-Befehle gemischt | Gruppe Speichern rechts |
| F4 | P2 | 4 | Unterrichten, Reihen | Fachfarbe auf Unterrichten vom Look-Block überschrieben, Knopffarben uneinheitlich | Regel in Zeile 694 korrigieren, ein Kartenmuster |
| F5 | P2 | 4, 10 | Unterrichten | "Unterricht" und Verweis auf "Ansicht Reihen" | Namen angleichen |
| F6 | P2 | 2 | Planen, Reihen, Kopf | "Läufe", "Rahmen", "Skizze", "Verbunden" | Wörter klären |
| F7 | P2 | A11y | Editor, offene Phase | Schalter 18 x 22 px | mindestens 24, besser 44 px |
| F8 | P2 | 4 | Stil | 62 Hexwerte, Überschreibungen | Werte in `:root` |
| F9 | P2 | 8 | Reihen, Prüfung | Überlauf 414 und 428 px | Breite begrenzen |
| F10 | P3 | 8 | Stundendialog | Schließen-Knopf zu groß | kleiner, beim Titel |
| F11 | P3 | 8 | Planen | leere Kartenflächen | Höhe nach Inhalt |
| F12 | P3 | 8 | Prüfung | Fehler zwischen "in Ordnung" | Filter "nur Probleme" |

## Nachtrag 20.12.2026: umgesetzt in Paket 27, Teil B

F1 bis F5 und F7 bis F12 sind gebaut, F6 wartet auf Leonarts Wortwahl (`PLAN.md`, "Oberfläche"). Gegenprüfung von Hand, ohne die Engine (sie ließ sich in der Sitzung nicht starten): Nielsen 30 von 40, Technik 14 von 16 ohne Leistung. Einzelheiten in `handoff.md`, Abschnitt "Paket 27, Teil B".
