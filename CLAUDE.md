# Unterrichtsorganizer: Arbeitsprotokoll für jeden Chat

Diese Datei gilt für jede Sitzung, die in diesem Repo arbeitet. Sie geht allen anderen Hinweisen im Repo vor, auch älteren Abschnitten in `handoff.md`.

## Wo steht was

| Frage | Ort | Regel |
| --- | --- | --- |
| Was ist als Nächstes dran? | `PLAN.md`, Abschnitt "Als Nächstes" | Einzige Quelle. Nirgendwo sonst steht ein Paketplan. |
| Was ist erledigt, was wartet auf Leonart? | `PLAN.md` | Wird am Ende jeder Sitzung aktualisiert. |
| Warum ist etwas so entschieden, wie sieht das Datenmodell aus, was wurde gefunden? | `handoff.md` | Nachschlagewerk. Neue Erkenntnisse werden angehängt, nie als Plan. |
| Übersicht für Leonart und für Chats ohne Repo | Artifact "Unterrichtsorganizer Pakete" | Wird aus `PLAN.md` gebaut. Nie von Hand ändern. |
| Kommentare von Leonart in den Artifacts | `PLAN.md`, Abschnitt "Kommentare aus den Artifacts" | Jeder Kommentar wird dort festgehalten, bis er erledigt ist. |
| Der gemeinsame Stand | Zweig `main` | Nur was auf `main` liegt, gilt. Andere Zweige sind Baustellen. |

## Start einer Sitzung

1. `git fetch origin main` und auf dem Stand von `origin/main` arbeiten. Liegt der eigene Zweig dahinter, zuerst `git merge origin/main`.
2. `PLAN.md` ganz lesen. Dann aus `handoff.md` die Abschnitte, die das Paket betrifft (Datenmodell, Gestaltung, frühere Paketberichte).
3. Das Paket unter "Als Nächstes" bearbeiten, nichts anderes. Nennt Leonart im Chat ein anderes Paket oder eine andere Aufgabe, gilt Leonarts Wort. Dann zuerst "Als Nächstes" in `PLAN.md` entsprechend ändern.
4. Ist in "Als Nächstes" etwas unklar oder widerspricht es dem Code, Leonart fragen, bevor gebaut wird.
5. Kommentare holen: mit `read_comments` die Kommentare aller Artifacts unter "Feste Kennungen" lesen (App, Arbeitsstand, Layoutentwürfe, Tafelfolie). Jeder Kommentar, der in `PLAN.md` unter "Kommentare aus den Artifacts" noch fehlt, kommt dort hinein (Regel unten). Das gilt auch für Kommentare, die während der Sitzung als Benachrichtigung ankommen, und auch dann, wenn eine Sitzung sie sofort behebt.

## Ende einer Sitzung (Pflicht, in dieser Reihenfolge)

Eine Sitzung ist erst fertig, wenn alle Schritte erledigt sind. Fehlt ein Schritt, sagt der Chat das in der Abschlussnachricht ausdrücklich.

1. **Prüfen.**
   - `node --test test/core.test.mjs` (nicht `node --test test/`, das schlägt in dieser Node-Version fehl)
   - `node tools/build.mjs`
   - `node test/ui.mjs`
   - Bei Änderungen an der Oberfläche: `node test/kontrast.cjs .daten/store.json` (oder eine Fixture, falls `.daten/` fehlt). Ziel 7:1 für Text, nie unter 4,5:1.
2. **App veröffentlichen**, wenn sich `src/` geändert hat: `dist/index.html` als `index.html` in das Artifact `5ad89a5e-3582-428e-817f-18613acf5482`. Vorher die aktuelle Version mit `get_artifact` holen.
3. **`PLAN.md` aktualisieren.**
   - "Stand": Datum und zwei bis drei Sätze, was jetzt läuft.
   - Das erledigte Paket aus "Als Nächstes" nach "Erledigt" (oben anfügen, mit Datum).
   - Das nächste Paket aus der Paketliste nach "Als Nächstes" holen und dort ausformulieren: Ziel, Punkte, Abnahme, Modell. Ist das Paket nicht fertig geworden, bleibt es unter "Als Nächstes", und unter "Punkte" steht, was noch fehlt.
   - Neue Fragen an Leonart unter "Offene Fragen" in die passende Gruppe (`### ...`) eintragen, beantwortete löschen. Was ein Paket blockiert, kommt in die Gruppe "Zuerst". Keine Fragen doppelt, keine Fragen, die sich aus den Daten beantworten lassen.
   - Was Leonart in der echten App ansehen soll, kommt nicht unter "Offene Fragen", sondern unter "Zum Ausprobieren" in eine Gruppe `### Paket <Nr>: <Titel>`, je Punkt eine Zeile mit Ort und Frage.
   - "Kommentare aus den Artifacts": je Kommentar eine Zeile `- [ ] <Datum> · <Artifact>, <Ort> · "<Text>" · Stand: <was getan ist, was fehlt>`. Erledigt ist ein Kommentar erst, wenn die Änderung auf `main` liegt und Leonart sie bestätigt hat, dann die Zeile löschen und den Befund in `handoff.md` festhalten. Was Leonart am Gerät prüfen soll, steht zusätzlich unter "Zum Ausprobieren".
   - Bringt Leonart eine "Rückmeldung aus dem Arbeitsstand" in den Chat (kopiert aus dem Artifact), zuerst in `PLAN.md` übertragen: beantwortete Fragen löschen, Entscheidungen in `handoff.md`, abgehakte Punkte aus "Zum Ausprobieren" löschen.
4. **`handoff.md` ergänzen**: ein neuer Abschnitt am Ende, `## Paket <Nr>: <Titel> (<Datum>)`. Darin: Entscheidungen, Befunde, was geprüft ist und was nicht. Kein Plan, keine Liste der nächsten Pakete.
5. **Arbeitsstand bauen und veröffentlichen**: `node tools/build-arbeitsstand.mjs`, dann `arbeitsstand/index.html` als `index.html` in das Artifact `be28bcd0-59fd-4d3b-946b-1629dfbbe4c8`.
6. **Nach `main` bringen.**
   - Committen auf dem eigenen Zweig.
   - `git fetch origin main && git merge origin/main`. Bei Konflikten in `PLAN.md` beide Stände zusammenführen, nichts verwerfen. Danach Schritt 1 erneut.
   - `git push origin HEAD:main`. Wird der Push abgelehnt, weil `main` weiter ist: erneut holen, mergen, prüfen, pushen. Nie mit `--force`.
   - Zusätzlich den eigenen Zweig pushen.
   - Die Erlaubnis zum Push nach `main` steht im Startsatz, mit dem Leonart den Chat beginnt. Fehlt sie, fragt der Chat vor dem Push.
7. **Abschlussnachricht an Leonart**: was gebaut ist, was nur in Chromium geprüft ist, was nicht geprüft ist, welche Fragen offen sind, und der Startsatz für den nächsten Chat (unten).

## Startsatz für jeden neuen Chat

Leonart kopiert ihn aus dem Artifact "Unterrichtsorganizer Pakete" oder aus der letzten Abschlussnachricht:

> Wir arbeiten am Unterrichtsorganizer. Lies zuerst CLAUDE.md im Repo smt-esz/unterrichtsorganizer (Zweig main) und arbeite genau nach dem Protokoll dort. Du darfst am Ende nach main mergen und pushen.

Soll es ein anderes Paket sein, hängt Leonart einen Satz an, zum Beispiel "Abweichend vom Plan: Paket 5."

## Wer was darf

- **Claude-Code-Sitzungen mit Repo**: bauen, testen, veröffentlichen, `PLAN.md` und `handoff.md` pflegen, nach `main` pushen.
- **Fachprojekte in claude.ai (Englisch, Religion)**: schreiben nur in die Datenbank der App unter `faecher/<fach>/` (Anweisungen in `prompts/`). Sie ändern weder `PLAN.md` noch die Artifacts. Was sie melden, trägt die nächste Code-Sitzung in `PLAN.md` ein.
- **Chats ohne Repo**: lesen den Arbeitsstand im Artifact. Ändern nichts daran. Für Änderungen am Plan braucht es eine Code-Sitzung.
- Immer nur eine Code-Sitzung gleichzeitig an einem Paket. Laufen zwei Chats parallel, bekommt jeder ein anderes Paket, und beide mergen am Ende wie in Schritt 6.

## Feste Kennungen und Befehle

- App: Artifact `5ad89a5e-3582-428e-817f-18613acf5482`, Quelle `src/app.html` und `src/core.js`, Bau `node tools/build.mjs` nach `dist/index.html`. Die Fähigkeit `db` bleibt beim Veröffentlichen erhalten.
- Arbeitsstand: Artifact `be28bcd0-59fd-4d3b-946b-1629dfbbe4c8`, Bau `node tools/build-arbeitsstand.mjs` aus `PLAN.md`.
- Layoutentwürfe (Paket 1): Artifact `a5c6154b-deb3-4c3d-a60a-27f1c69b7d2a`, Bau `node tools/build-entwuerfe.mjs`.
- Tafelfolie, Muster (Paket 5a): Artifact `b7f7a992-76f7-4843-b3c5-c620593f3e95`, Quelle `entwuerfe/tafel-vorlage.html`, Bau `node tools/build-tafelmuster.mjs` nach `entwuerfe/tafel.html`.
- Datenmodell: `handoff.md`, Abschnitt "Datenmodell v2".
- `.daten/store.json` ist eine lokale Kopie der echten Datenbank zum Testen und steht nicht im Repo. Fehlt sie, mit `db_list` und `db_get` neu ziehen oder mit den Fixtures testen.

## Schreiben für Leonart

- Deutsch, direkt, kollegial. Keine Gedankenstriche, keine Ausrufezeichen, keine "Es geht nicht um X, sondern um Y"-Sätze, keine Ankündigungsfloskeln.
- Unsicheres kennzeichnen. Keine erfundenen Quellen, Funktionen oder Werkzeugnamen. Im Zweifel in der Werkzeugliste oder mit `describe_capabilities` nachsehen.
- Nichts als fertig melden, was nur in einer Vorschau lief. Immer sagen, worauf geprüft wurde (Chromium, Breite, echte Daten oder Attrappe).
- Oberfläche: Kontrast mindestens 7:1 für Text, kein `opacity` auf Text, Fachfarbe als Schrift nur in der dunklen Variante.
