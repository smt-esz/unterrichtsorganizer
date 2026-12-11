#!/usr/bin/env python3
"""Gesetzliche Feiertage Sachsen als Dokumente feiertage/<jahr> berechnen.

Aufruf: python3 tools/feiertage_sachsen.py ZIELORDNER 2028 2029
Berechnet (Ostern nach Gauß, Buß- und Bettag = Mittwoch vor dem 23. November), NICHT gegen eine
offizielle Quelle geprüft. Das Feld geprueft bleibt false, bis Leonart es prüft.
"""
import json, os, sys
from datetime import date, timedelta

def ostern(y):
    a, b, c = y % 19, y // 100, y % 100
    d, e = b // 4, b % 4
    f = (b + 8) // 25
    g = (b - f + 1) // 3
    h = (19 * a + b - d - g + 15) % 30
    i, k = c // 4, c % 4
    l = (32 + 2 * e + 2 * i - h - k) % 7
    m = (a + 11 * h + 22 * l) // 451
    monat = (h + l - 7 * m + 114) // 31
    tag = (h + l - 7 * m + 114) % 31 + 1
    return date(y, monat, tag)

def bussundbettag(y):
    d = date(y, 11, 22)
    while d.weekday() != 2:
        d -= timedelta(days=1)
    return d

def tage(y):
    o = ostern(y)
    t = [(date(y, 1, 1), 'Neujahr'), (o - timedelta(2), 'Karfreitag'), (o + timedelta(1), 'Ostermontag'),
         (date(y, 5, 1), 'Tag der Arbeit'), (o + timedelta(39), 'Christi Himmelfahrt'), (o + timedelta(50), 'Pfingstmontag'),
         (date(y, 10, 3), 'Tag der Deutschen Einheit'), (date(y, 10, 31), 'Reformationstag'), (bussundbettag(y), 'Buß- und Bettag'),
         (date(y, 12, 25), '1. Weihnachtsfeiertag'), (date(y, 12, 26), '2. Weihnachtsfeiertag')]
    return sorted(t)

if __name__ == '__main__':
    ziel = sys.argv[1]
    os.makedirs(ziel, exist_ok=True)
    for y in map(int, sys.argv[2:]):
        doc = {'schemaVersion': 2, 'jahr': y, 'region': 'Sachsen', 'geprueft': False,
               'hinweis': 'Berechnet (Ostern und Buß- und Bettag per Formel), nicht gegen eine offizielle Quelle geprüft.',
               'tage': [{'datum': d.isoformat(), 'name': n} for d, n in tage(y)]}
        with open(os.path.join(ziel, 'feiertage-%d.json' % y), 'w', encoding='utf-8') as f:
            json.dump(doc, f, ensure_ascii=False)
