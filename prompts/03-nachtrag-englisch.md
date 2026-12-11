# Nachtrag Englisch nach Test 1 bis 3 (im selben Chat)

Vor dem Absenden TURNUSANKER und SOMMERNACHTSTRAUM ausfüllen.

```
TURNUSANKER: JJJJ-MM-TT     (ein Montag einer Woche mit dem zusätzlichen Montag, sonst leer lassen)
SOMMERNACHTSTRAUM: NEIN     (JA, wenn die Aufführung im März 2027 eine Reihe meines Kurses ist)

NACHTRAG zu Test 1 bis 3. Zwei Schema-Änderungen folgen aus deinem Bericht.

1. unsicher[] als Objekte { text, grund, stand } ist das vorgesehene Format. Daran ändert sich nichts.
2. Das Wochenraster kennt jetzt Doppelstunden und Zweiwochenrhythmus:
   wochenraster:[ { wochentag:"Mi", minuten:80, turnus:"jede" }, { wochentag:"Do", minuten:80, turnus:"jede" }, { wochentag:"Mo", minuten:80, turnus:"A" } ]
   stunde (Nummer 1 bis 12) ist optional. Kennst du sie nicht, lass sie weg. turnus "A" oder "B" braucht in der Lerngruppe turnusAnker: den Montag einer A-Woche als JJJJ-MM-TT.
   Skizzen dürfen die Stundenliste weglassen. Eine Zeichenzahl musst du nicht mehr melden, die Version genügt.

AUFGABEN
a) Lies lerngruppen/lk11-2026-27 und schreibe das Wochenraster hinein (mit ifVersion). Mittwoch und Donnerstag je 80 Minuten jede Woche, Montag 80 Minuten jede zweite Woche, so wie in deinen Projektnotizen. Steht oben kein TURNUSANKER, schreib den Montag ohne turnus und ohne turnusAnker und trag in unsicher[] ein, dass der Anker fehlt.
b) Ist das Raster vollständig, entferne den Eintrag "wochenraster fehlt" aus unsicher[]. Alle anderen Einträge bleiben.
c) Nur wenn oben SOMMERNACHTSTRAUM: JA steht: Lege eine Skizze an (reife "skizze", Titel, Jahrgang, ziele, quelle, unsicher[]) und einen Lauf dazu mit status "geplant". Der Kalender nennt die Aufführung für die Eltern am 2027-03-20 und die öffentliche am 2027-03-25. Mehr weißt du nicht, also rate nichts. Steht dort NEIN, tust du hier nichts.
d) Lies alles zurück und gib mir Pfad und Version der geänderten Dokumente.
```
