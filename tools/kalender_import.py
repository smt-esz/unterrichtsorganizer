#!/usr/bin/env python3
"""ICS-Kalender der Schule in das Datenmodell v2 umrechnen (Dokument kalender/<schuljahr>).

Aufruf: python3 tools/kalender_import.py KALENDER.ics 2026-27 > kalender.json
Der Freigabelink steht bewusst nicht im Repo. Die Einordnung der Art läuft über Stichwörter im Titel
und ist ungeprüft (siehe handoff.md, Abschnitt 3a).
"""
import json, re, sys
from datetime import date, datetime, timedelta, timezone

def entfalten(text):
    return re.sub(r'\r?\n[ \t]', '', text)

def wert(block, key):
    m = re.search(r'^' + key + r'([^:\n]*):(.*)$', block, flags=re.M)
    return (m.group(1), m.group(2).strip()) if m else ('', '')

def entmaskieren(s):
    return s.replace('\\,', ',').replace('\\;', ';').replace('\\n', ' ').replace('\\\\', '\\').strip()

def parse_datum(val):
    ganztaegig = 'T' not in val
    d = datetime.strptime(val[:8], '%Y%m%d').date()
    zeit = None if ganztaegig else val[9:13]
    return d, ganztaegig, zeit

def art(titel):
    t = titel.lower()
    if 'freibeweglich' in t: return 'frei'
    if re.fullmatch(r'\s*\w*ferien\s*', t): return 'ferien'     # nur reine Ferienblöcke, nicht "Ferienworkshop"
    if any(k in t for k in ('unterrichtsfrei', 'pädagogischer tag', 'studientag')): return 'frei'
    if any(k in t for k in ('reformationstag', 'buß- und bettag')): return 'feiertag'
    if 'verkürzter unterricht' in t: return 'verkuerzt'
    if any(k in t for k in ('themen- und fahrtenwoche', 'praktikum', 'besinn-dich-tage', 'studienfahrt', 'abschlussfahrt', 'skifreizeit')): return 'projektwoche'
    if any(k in t for k in ('klausur', 'nachschreibetermin', 'notenschluss', 'zeugniskonferenz', 'abitur')): return 'klausur'
    return 'sonstiges'

def jahrgaenge(titel):
    """Nur wo der Titel eindeutig ist. Sonst None (gilt für alle oder unklar)."""
    if re.search(r'\b(?:Klasse|JG|Jahrgang)\b', titel):
        m = re.search(r'\b(?:Klasse|JG|Jahrgang)\s*(\d{1,2})((?:\s*(?:/|und|&)\s*\d{1,2})*)(?![\d,\-])', titel)
        if not m: return None                                         # z. B. "JG 8, 9, 10-2/10-3, 11": Liste, unklar
        return sorted({int(x) for x in re.findall(r'\d{1,2}', m.group(1) + m.group(2))})
    m = re.search(r'\b(\d{1,2})\s*-\s*(\d{1,2})\b', titel)          # "5-11" als Bereich
    if m and 5 <= int(m.group(1)) < int(m.group(2)) <= 13: return list(range(int(m.group(1)), int(m.group(2)) + 1))
    m = re.search(r'\b(\d{1,2})(?:[A-C]\b|-\d\b)', titel)           # "7C", "9-1"
    if m and 5 <= int(m.group(1)) <= 13: return [int(m.group(1))]
    return None

def main(pfad, schuljahr):
    start_jahr = int(schuljahr[:4])
    von_grenze, bis_grenze = date(start_jahr, 8, 1), date(start_jahr + 1, 7, 31)
    with open(pfad, encoding='utf-8') as f: roh = entfalten(f.read())
    ereignisse = []
    for b in re.findall(r'BEGIN:VEVENT(.*?)END:VEVENT', roh, flags=re.S):
        _, s = wert(b, 'DTSTART'); _, e = wert(b, 'DTEND'); _, titel = wert(b, 'SUMMARY'); _, uid = wert(b, 'UID')
        if not s or not uid: continue
        d0, ganz, zeit = parse_datum(s)
        if e:
            d1, _, ez = parse_datum(e)
            if ganz or ez == '0000': d1 = d1 - timedelta(days=1)    # exklusives Ende -> inklusiv
        else:
            d1 = d0
        if d1 < d0: d1 = d0
        if not (von_grenze <= d0 <= bis_grenze): continue
        titel = entmaskieren(titel)
        eintrag = {'uid': uid, 'von': d0.isoformat(), 'bis': d1.isoformat(), 'titel': titel, 'art': art(titel), 'ganztaegig': ganz}
        j = jahrgaenge(titel)
        if j: eintrag['jahrgaenge'] = j
        ereignisse.append(eintrag)
    ereignisse.sort(key=lambda x: (x['von'], x['bis'], x['titel']))
    doc = {'schemaVersion': 2, 'schuljahr': schuljahr, 'quelle': 'Nextcloud-Kalender "Jahresplan ESZ_2026" der Schule (ICS)',
           'abgerufen': datetime.now(timezone.utc).strftime('%Y-%m-%d'),
           'hinweis': 'art und jahrgaenge werden aus dem Titel geraten, ungeprüft. bis ist inklusiv.',
           'ereignisse': ereignisse}
    json.dump(doc, sys.stdout, ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
