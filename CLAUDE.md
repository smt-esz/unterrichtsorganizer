# Unterrichtsorganizer: Arbeitsprotokoll für jeden Chat

Diese Datei gilt für jede Sitzung, die in diesem Repo arbeitet. Sie geht allen anderen Hinweisen im Repo vor, auch älteren Abschnitten in `handoff.md`.

## Wo steht was

| Frage | Ort | Regel |
| --- | --- | --- |
| Was ist als Nächstes dran? | `PLAN.md`, Abschnitt "Reihenfolge", ausformuliert unter "Pakete" | Einzige Quelle. Nirgendwo sonst steht ein Paketplan. |
| Was ist erledigt, was wartet auf Leonart? | `PLAN.md` | Wird am Ende jeder Sitzung aktualisiert. |
| Warum ist etwas so entschieden, wie sieht das Datenmodell aus, was wurde gefunden? | `handoff.md` | Nachschlagewerk. Neue Erkenntnisse werden angehängt, nie als Plan. |
| Übersicht und Prüfliste für Leonart | Artifact "Unterrichtsorganizer Pakete", Bereiche Pakete und Prüfen | Wird aus `PLAN.md` gebaut. Nie von Hand ändern. |
| Kommentare von Leonart in den Artifacts | `PLAN.md`, Abschnitt "Kommentare aus den Artifacts" | Jeder Kommentar wird dort festgehalten, bis er erledigt ist. |
| Der gemeinsame Stand | Zweig `main` | Nur was auf `main` liegt, gilt. Andere Zweige sind Baustellen. |

## Start einer Sitzung

1. `git fetch origin main` und auf dem Stand von `origin/main` arbeiten. Liegt der eigene Zweig dahinter, zuerst `git merge origin/main`.
2. `PLAN.md` ganz lesen. Dann aus `handoff.md` die Abschnitte, die das Paket betrifft (Datenmodell, Gestaltung, frühere Paketberichte).
3. Das Paket aus dem Auftrag bearbeiten, den Leonart von der Übersichtsseite kopiert hat, nichts anderes. Nennt Leonart keines, gilt das erste Paket unter "Reihenfolge", das auf nichts wartet. Prüfen, ob die veröffentlichte App zu einem Bau aus `main` passt. Wenn nicht, zuerst Leonart fragen und nichts veröffentlichen.
4. Ist am Paket etwas unklar oder widerspricht es dem Code, Leonart fragen, bevor gebaut wird.
5. Nur der aktuellste Chat kümmert sich um Kommentare (Entscheidung Leonart, 27.12.2026). Jeder Chat, der ein Artifact veröffentlicht hat, wird von neuen Kommentaren geweckt, bis er archiviert ist. Deshalb:
   - Zu Beginn mit `list_sessions` die älteren Chats zum Unterrichtsorganizer suchen. Fertige (nicht laufend, alles gepusht und auf `main`) mit `archive_session` archivieren. Läuft einer noch oder fehlt etwas auf `main`, Leonart nennen und nicht anfassen. Chats anderer Projekte bleiben unberührt.
   - Wird ein Chat von einem Kommentar geweckt und es gibt einen neueren Chat zum Unterrichtsorganizer, tut er nichts: nicht bauen, nicht antworten, nicht veröffentlichen.
6. Kommentare holen (nur der aktuellste Chat): mit `read_comments` die Kommentare aller Artifacts unter "Feste Kennungen" lesen (App, Arbeitsstand, Layoutentwürfe, Tafelfolie). Jeder Kommentar, der in `PLAN.md` unter "Kommentare aus den Artifacts" noch fehlt, kommt dort hinein (Regel unten). Das gilt auch für Kommentare, die während der Sitzung als Benachrichtigung ankommen, und auch dann, wenn eine Sitzung sie sofort behebt.

## Ende einer Sitzung (Pflicht, in dieser Reihenfolge)

Eine Sitzung ist erst fertig, wenn alle Schritte erledigt sind. Fehlt ein Schritt, sagt der Chat das in der Abschlussnachricht ausdrücklich.

1. **Prüfen.** `node tools/pruefen.mjs` führt alles in einem Zug aus, mit einer erfundenen Schule statt echter Daten (gut drei Minuten). Es muss "bestanden" melden.
   - Einzeln, zum Beispiel beim Bauen: `node tools/build.mjs`, dann `node --test test/core.test.mjs` (nicht `node --test test/`, das schlägt in dieser Node-Version fehl) und `node test/ui.mjs`. Oder `node tools/pruefen.mjs --nur=kontrast`.
   - Kontrast: Ziel 7:1 für Text, nie unter 4,5:1.
   - Firefox und WebKit laufen nach dem Push auf GitHub (`.github/workflows/pruefen.yml`). Ergebnis abwarten und ansehen mit `gh api repos/smt-esz/unterrichtsorganizer/actions/runs`. Rot heißt: beheben, bevor etwas auf `main` geht.
2. **`PLAN.md` aktualisieren** (Regeln unten unter "Die Übersichtsseite").
3. **`handoff.md` ergänzen**: ein neuer Abschnitt am Ende, `## Paket <Nr>: <Titel> (<Datum>)`. Darin: Entscheidungen, Befunde, was geprüft ist und was nicht. Kein Plan, keine Liste der nächsten Pakete.
4. **Übersichtsseite bauen und prüfen**: `node tools/build-arbeitsstand.mjs`, dann `node --test test/arbeitsstand.test.mjs`. Hat sich `arbeitsstand/vorlage.html` geändert, auch `node test/arbeitsstand-ui.mjs`.
5. **Auf dem eigenen Zweig sichern**: committen, `git fetch origin main && git merge origin/main`, eigenen Zweig pushen. Bei Konflikten in `PLAN.md` beide Stände zusammenführen, nichts verwerfen. Danach Schritt 1 und 4 erneut. Leonart das Ergebnis zeigen.
6. **In einem Zug auf denselben Stand bringen**, sobald Leonarts Ja da ist (im Startsatz oder im Chat): `main`, App und Übersichtsseite. Nie nur eines davon, sonst überschreibt der nächste Chat die App mit einem älteren Stand.
   - `git push origin HEAD:main`. Wird der Push abgelehnt, weil `main` weiter ist: erneut holen, mergen, prüfen, pushen. Nie mit `--force`.
   - Hat sich `src/` geändert: `dist/index.html` als `index.html` in das Artifact `5ad89a5e-3582-428e-817f-18613acf5482`. Vorher die aktuelle Version mit `get_artifact` holen.
   - `arbeitsstand/index.html` als `index.html` in das Artifact `be28bcd0-59fd-4d3b-946b-1629dfbbe4c8`.
7. **Abschlussnachricht an Leonart**: was gebaut ist, was nur in Chromium geprüft ist, was nicht geprüft ist, welche Fragen offen sind, welche Prüfschritte jetzt dran sind, und womit es weitergeht.

## Die Übersichtsseite

Sie wird am Ende jedes Pakets aus `PLAN.md` neu gebaut. Das Bauskript bricht ab, wenn ein Feld fehlt, eine Kennung doppelt ist oder still verschwindet. Dann `PLAN.md` richtigstellen, nie das Skript lockern.

- Paket fertig: aus "Reihenfolge" und "Pakete" nehmen, oben in "Erledigt" eintragen als `- <Datum> · Paket <Nr>: <was neu ist>`. "Stand" anpassen. Bei Paketen, die darauf gewartet haben, "Wartet auf" ändern. Nicht fertig: Das Paket bleibt, unter "Aufgaben" steht nur noch, was fehlt.
- Neues Paket: nächste freie Nummer aus dem Kopf von `PLAN.md`, alle Felder ausfüllen, "Kurz" in ein bis zwei einfachen Sätzen für Leonart.
- Frage an Leonart: unter "Fragen", immer mit Vorschlag. "Hält auf: ja" nur, wenn das Paket ohne Antwort nicht gebaut werden kann. Nichts doppelt fragen und nichts, was sich aus Code oder Daten klären lässt. Beantwortet: Frage löschen, Entscheidung in `handoff.md`, Kennung unter "Abgelegte Kennungen".
- Prüfschritt: Bei einem fertigen Paket "Geht: ab Paket ..." auf "Geht: jetzt" stellen. Hat sich etwas geändert, das Leonart schon abgehakt hat, "Neu prüfen seit: JJJJ-MM-TT" eintragen, dann zählt der Schritt wieder als offen. Lieber einen vorhandenen Schritt anpassen als einen neuen anlegen, je Ort soll es bei etwa 15 Minuten bleiben. Was ein automatischer Test abdeckt, kommt nicht hinein.
- Kennungen nie umbenennen und nie neu vergeben. An ihnen hängen Leonarts Häkchen, Notizen und Antworten. `arbeitsstand/kennungen.json` schreibt das Bauskript, sie wird mit committet.
- Leonarts Einträge liegen in der Datenbank dieses Artifacts, nur für Leonart lesbar. Die Fähigkeiten `db` und `user` bleiben beim Veröffentlichen erhalten und werden nicht entfernt. Die Einträge nicht auslesen, außer Leonart bittet darum.
- Bringt Leonart Antworten oder ein Prüfergebnis in den Chat: Das Repo ist öffentlich. Erst den Wortlaut zeigen, der hineinsoll, und auf ein Ja warten.
- "Kommentare aus den Artifacts": je Kommentar eine Zeile `- [ ] <Datum> · <Artifact>, <Ort> · "<Text>" · Stand: <was getan ist, was fehlt>`. Erledigt ist ein Kommentar erst, wenn die Änderung auf `main` liegt und Leonart sie bestätigt hat, dann die Zeile löschen und den Befund in `handoff.md` festhalten. Muss Leonart am Gerät nachsehen, gehört ein Prüfschritt dazu.

## Startsatz für jeden neuen Chat

Meist kopiert Leonart den fertigen Auftrag zu einem Paket von der Übersichtsseite. Dort steht, dass vor `main` ein Ja nötig ist. Ohne Auftrag geht auch dieser Satz, er enthält das Ja schon:

> Wir arbeiten am Unterrichtsorganizer. Lies zuerst CLAUDE.md im Repo smt-esz/unterrichtsorganizer (Zweig main) und arbeite genau nach dem Protokoll dort. Du darfst am Ende nach main mergen und pushen.

Soll es ein bestimmtes Paket sein, hängt Leonart einen Satz an, zum Beispiel "Nimm Paket 19."

## Wer was darf

- **Claude-Code-Sitzungen mit Repo**: bauen, testen, veröffentlichen, `PLAN.md` und `handoff.md` pflegen, nach `main` pushen.
- **Fachprojekte in claude.ai (Englisch, Religion)**: schreiben nur in die Datenbank der App unter `faecher/<fach>/` (Anweisungen in `prompts/`). Sie ändern weder `PLAN.md` noch die Artifacts. Was sie melden, trägt die nächste Code-Sitzung in `PLAN.md` ein.
- **Chats ohne Repo**: lesen den Arbeitsstand im Artifact. Ändern nichts daran. Für Änderungen am Plan braucht es eine Code-Sitzung.
- Immer nur eine Code-Sitzung gleichzeitig an einem Paket. Laufen zwei Chats parallel, bekommt jeder ein anderes Paket, und beide mergen am Ende wie in Schritt 6.

## Feste Kennungen und Befehle

- App: Artifact `5ad89a5e-3582-428e-817f-18613acf5482`, Quelle `src/app.html` und `src/core.js`, Bau `node tools/build.mjs` nach `dist/index.html`. Die Fähigkeit `db` bleibt beim Veröffentlichen erhalten.
- Arbeitsstand: Artifact `be28bcd0-59fd-4d3b-946b-1629dfbbe4c8`, Bau `node tools/build-arbeitsstand.mjs` aus `PLAN.md` und `arbeitsstand/vorlage.html`.
- Layoutentwürfe (Paket 1): Artifact `a5c6154b-deb3-4c3d-a60a-27f1c69b7d2a`, Bau `node tools/build-entwuerfe.mjs`.
- Tafelfolie, Muster (Paket 5a): Artifact `b7f7a992-76f7-4843-b3c5-c620593f3e95`, Quelle `entwuerfe/tafel-vorlage.html`, Bau `node tools/build-tafelmuster.mjs` nach `entwuerfe/tafel.html`.
- Datenmodell: `handoff.md`, Abschnitt "Datenmodell v2".
- `.daten/store.json` ist eine lokale Kopie der echten Datenbank zum Testen und steht nicht im Repo. Fehlt sie, mit `db_list` und `db_get` neu ziehen oder mit den Fixtures testen.

## Schreiben für Leonart

- Deutsch, direkt, kollegial. Keine Gedankenstriche, keine Ausrufezeichen, keine "Es geht nicht um X, sondern um Y"-Sätze, keine Ankündigungsfloskeln.
- Unsicheres kennzeichnen. Keine erfundenen Quellen, Funktionen oder Werkzeugnamen. Im Zweifel in der Werkzeugliste oder mit `describe_capabilities` nachsehen.
- Nichts als fertig melden, was nur in einer Vorschau lief. Immer sagen, worauf geprüft wurde (Chromium, Breite, echte Daten oder Attrappe).
- Oberfläche: Kontrast mindestens 7:1 für Text, kein `opacity` auf Text, Fachfarbe als Schrift nur in der dunklen Variante.
