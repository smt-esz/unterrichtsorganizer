// Schema-Prüfung und Rechenlogik für den Unterrichtsorganizer (Datenmodell v2).
// Läuft im Browser (window.UO) und in Node (module.exports). Keine Abhängigkeiten.
(function (root) {
  'use strict';

  const ARTEN = ['ferien', 'frei', 'feiertag', 'projektwoche', 'klausur', 'verkuerzt', 'sonstiges'];
  const WOCHENTAGE = ['Mo', 'Di', 'Mi', 'Do', 'Fr'];
  const SCHULJAHR_RE = /^\d{4}-\d{2}$/;
  const STATI = ['geplant', 'laufend', 'abgeschlossen', 'abgebrochen'];
  const ID_RE = /^[A-Za-z0-9_.~:@+-]{1,60}$/;
  const VARIANTE_RE = /^v\d+$/;

  const isS = (v) => typeof v === 'string' && v.trim() !== '';
  const isN = (v) => typeof v === 'number' && Number.isFinite(v);
  const isA = Array.isArray;
  const isO = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  const isDatum = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

  function Meldungen() {
    const liste = [];
    return {
      liste,
      f: (pfad, text) => liste.push({ level: 'fehler', pfad, text }),
      w: (pfad, text) => liste.push({ level: 'warnung', pfad, text }),
    };
  }

  function grund(d, m, ctx) {
    if (!isO(d)) { m.f('', 'Dokument ist kein Objekt'); return false; }
    if (d.schemaVersion !== 2) m.f('schemaVersion', 'muss 2 sein');
    if (d.fach !== undefined && ctx && ctx.fach && d.fach !== ctx.fach) {
      m.w('fach', 'Dokument nennt Fach "' + d.fach + '", der Pfad liegt aber unter "' + ctx.fach + '"');
    }
    return true;
  }

  function strings(v, pfad, m, pflicht) {
    if (v === undefined) { if (pflicht) m.f(pfad, 'fehlt'); return; }
    if (!isA(v)) { m.f(pfad, 'muss eine Liste sein'); return; }
    v.forEach((x, i) => { if (!isS(x)) m.f(pfad + '[' + i + ']', 'muss Text sein'); });
  }

  // Paket 14: Ein Material ist Text wie bisher oder { titel, lizenz?, datei?, assetId? }.
  function pruefeMaterial(v, pfad, m) {
    if (!isA(v)) { m.f(pfad, 'muss eine Liste sein'); return; }
    v.forEach((x, i) => {
      const q = pfad + '[' + i + ']'; if (isS(x)) return;
      if (!isO(x)) { m.f(q, 'muss Text sein oder ein Material mit titel'); return; }
      if (!isS(x.titel)) m.f(q + '.titel', 'fehlt');
      ['lizenz', 'datei'].forEach((k) => { if (x[k] !== undefined && typeof x[k] !== 'string') m.f(q + '.' + k, 'muss Text sein'); });
      if (x.assetId !== undefined && (!isS(x.assetId) || !/^[A-Za-z0-9_-]+$/.test(x.assetId))) m.f(q + '.assetId', 'ist keine gültige Asset-ID');
    });
  }

  // unsicher[] darf Text sein oder ein Objekt { text, grund?, stand? } (so schreiben es die Projekte).
  function unsicher(v, pfad, m) {
    if (v === undefined) return;
    if (!isA(v)) { m.f(pfad, 'muss eine Liste sein'); return; }
    v.forEach((x, i) => {
      if (isS(x)) return;
      if (!isO(x) || !isS(x.text)) m.f(pfad + '[' + i + ']', 'muss Text oder Objekt mit "text" sein');
    });
  }

  function unsicherText(u) {
    if (typeof u === 'string') return u;
    if (!u || typeof u !== 'object') return String(u);
    return (u.text || '') + (u.grund ? ': ' + u.grund : '') + (u.stand ? ' (Stand ' + u.stand + ')' : '');
  }

  function eindeutig(ids, pfad, m, was) {
    const gesehen = new Set();
    ids.forEach((id) => {
      if (gesehen.has(id)) m.f(pfad, was + ' "' + id + '" kommt doppelt vor');
      gesehen.add(id);
    });
  }

  function pruefeFach(d, ctx) {
    const m = Meldungen();
    if (!grund(d, m, ctx)) return m.liste;
    if (!isS(d.name)) m.f('name', 'fehlt');
    if (d.sprache !== 'en' && d.sprache !== 'de') m.f('sprache', 'muss "en" oder "de" sein');
    if (!/^#[0-9A-Fa-f]{6}$/.test(d.farbe || '')) m.f('farbe', 'muss Hexfarbe wie #F2C230 sein');
    return m.liste;
  }

  function pruefeRaster(r, pfad, anker, ankerPfad, m) {
    if (!isA(r)) { m.f(pfad, 'muss eine Liste sein'); return; }
    let ab = false;
    r.forEach((e, i) => {
      const p = pfad + '[' + i + ']';
      if (!isO(e) || !WOCHENTAGE.includes(e.wochentag)) m.f(p + '.wochentag', 'muss Mo, Di, Mi, Do oder Fr sein');
      if (isO(e) && e.stunde !== undefined && (!Number.isInteger(e.stunde) || e.stunde < 1 || e.stunde > 12)) m.f(p + '.stunde', 'muss ganze Zahl von 1 bis 12 sein');
      else if (isO(e) && e.stunde === undefined) m.w(p + '.stunde', 'Stundennummer fehlt (nur Wochentag bekannt)');
      if (isO(e) && e.minuten !== undefined && (!isN(e.minuten) || e.minuten <= 0)) m.f(p + '.minuten', 'muss positive Zahl sein (Dauer des Blocks, zum Beispiel 80)');
      if (isO(e) && e.turnus !== undefined) {
        if (!['jede', 'A', 'B'].includes(e.turnus)) m.f(p + '.turnus', 'muss jede, A oder B sein');
        else if (e.turnus !== 'jede') ab = true;
      }
    });
    if (ab && !isDatum(anker)) m.f(ankerPfad, 'fehlt: Montag einer A-Woche als YYYY-MM-DD, nötig bei turnus A oder B');
  }

  function pruefeLerngruppe(d, ctx) {
    const m = Meldungen();
    if (!grund(d, m, ctx)) return m.liste;
    if (!isS(d.name)) m.f('name', 'fehlt');
    if (!isS(String(d.jahrgang === undefined ? '' : d.jahrgang))) m.f('jahrgang', 'fehlt');
    if (!SCHULJAHR_RE.test(d.schuljahr || '')) m.f('schuljahr', 'fehlt oder hat nicht die Form 2026-27 (eine Lerngruppe gilt für ein Schuljahr)');
    if (d.wochenraster === undefined && !stundenplaene(d).length) m.w('wochenraster', 'fehlt noch (unter "Klassen und Stundenplan" eintragen)');
    else if (d.wochenraster !== undefined) pruefeRaster(d.wochenraster, 'wochenraster', d.turnusAnker, 'turnusAnker', m);
    if (d.stundenplaene !== undefined) {
      if (!isA(d.stundenplaene)) m.f('stundenplaene', 'muss eine Liste sein');
      else {
        const abs = new Set();
        d.stundenplaene.forEach((x, i) => {
          const p = 'stundenplaene[' + i + ']';
          if (!isO(x) || !isDatum(x.ab)) { m.f(p + '.ab', 'fehlt oder ist kein Datum (YYYY-MM-DD)'); return; }
          if (abs.has(x.ab)) m.f(p + '.ab', 'zwei Stundenpläne gelten ab ' + x.ab);
          abs.add(x.ab);
          if (SCHULJAHR_RE.test(d.schuljahr || '') && schuljahrVon(x.ab) !== d.schuljahr) m.w(p + '.ab', 'liegt nicht im Schuljahr der Gruppe');
          pruefeRaster(x.wochenraster, p + '.wochenraster', x.turnusAnker || d.turnusAnker, p + '.turnusAnker', m);
        });
      }
    }
    ['kleineNotenSoll', 'grosseNotenSoll'].forEach((k) => { if (d[k] !== undefined && (!Number.isInteger(d[k]) || d[k] < 0)) m.f(k, 'muss eine ganze Zahl ab 0 sein'); });
    unsicher(d.unsicher, 'unsicher', m);
    return m.liste;
  }

  function pruefeReihe(d, ctx) {
    const m = Meldungen();
    if (!grund(d, m, ctx)) return m.liste;
    if (!isS(d.titel)) m.f('titel', 'fehlt');
    if (!isS(String(d.jahrgang === undefined ? '' : d.jahrgang))) m.f('jahrgang', 'fehlt');
    if (!isS(d.leitfrage)) m.w('leitfrage', 'fehlt');
    if (d.archiviert !== undefined && !isDatum(d.archiviert)) m.f('archiviert', 'muss YYYY-MM-DD sein');
    strings(d.ziele, 'ziele', m, true);

    const utIds = [];
    if (d.reife !== undefined && !['skizze', 'rahmen', 'voll'].includes(d.reife)) m.f('reife', 'muss skizze, rahmen oder voll sein');
    if (!isA(d.unterthemen) || d.unterthemen.length === 0) {
      if (d.reife === 'skizze') m.w('unterthemen', 'Idee ohne Unterthemen (noch nicht gegliedert)');
      else m.f('unterthemen', 'fehlt oder ist leer');
    } else d.unterthemen.forEach((u, i) => {
      const p = 'unterthemen[' + i + ']';
      if (!isO(u)) { m.f(p, 'muss ein Objekt sein'); return; }
      if (!isS(u.id) || !ID_RE.test(u.id)) m.f(p + '.id', 'fehlt oder enthält ungültige Zeichen'); else utIds.push(u.id);
      if (!isS(u.titel) && !isS(u.leitfrage)) m.f(p, 'braucht eine Leitfrage oder einen Titel');
      if (u.leitfrage !== undefined && typeof u.leitfrage !== 'string') m.f(p + '.leitfrage', 'muss Text sein');
      else if (!isS(u.leitfrage)) m.w(p + '.leitfrage', 'fehlt (jedes Unterthema bekommt eine kurze Leitfrage)');
      if (!isS(u.kurzname)) m.f(p + '.kurzname', 'fehlt (steht im Roten Faden)');
      strings(u.ziele, p + '.ziele', m);
    });
    // Archivierte Unterthemen: aus der Reihe genommen, aber nie gelöscht. Ihre IDs bleiben vergeben.
    if (d.unterthemenArchiv !== undefined) {
      if (!isA(d.unterthemenArchiv)) m.f('unterthemenArchiv', 'muss eine Liste sein');
      else d.unterthemenArchiv.forEach((u, i) => {
        if (!isO(u) || !isS(u.id)) { m.f('unterthemenArchiv[' + i + ']', 'braucht eine id'); return; }
        if (utIds.includes(u.id)) m.f('unterthemenArchiv[' + i + ']', 'ID "' + u.id + '" ist zugleich aktiv');
      });
    }
    eindeutig(utIds, 'unterthemen', m, 'Unterthema-ID');

    const sIds = isA(d.stunden) ? d.stunden : (d.reife === 'skizze' && d.stunden === undefined ? [] : null);
    if (!sIds) m.f('stunden', 'fehlt oder ist keine Liste');
    else {
      sIds.forEach((id, i) => { if (!isS(id) || !ID_RE.test(id)) m.f('stunden[' + i + ']', 'muss eine gültige Stunden-ID sein'); });
      eindeutig(sIds, 'stunden', m, 'Stunden-ID');
      if (ctx && ctx.stundenIds) {
        sIds.forEach((id) => { if (!ctx.stundenIds.has(id)) m.w('stunden', 'Stunde "' + id + '" ist gelistet, hat aber noch kein Dokument'); });
        const arch = stundenArchivIds(d);
        ctx.stundenIds.forEach((id) => { if (!sIds.includes(id) && !arch.includes(id)) m.w('stunden', 'Dokument "' + id + '" liegt vor, steht aber nicht in der Liste'); });
      }
      if (d.geplanteStunden !== undefined && isN(d.geplanteStunden) && d.geplanteStunden !== sIds.length) {
        m.w('geplanteStunden', d.geplanteStunden + ' geplant, ' + sIds.length + ' gelistet');
      }
    }
    if (d.stundenArchiv !== undefined) {
      if (!isA(d.stundenArchiv)) m.f('stundenArchiv', 'muss eine Liste sein');
      else d.stundenArchiv.forEach((x, i) => {
        if (!isO(x) || !isS(x.id)) { m.f('stundenArchiv[' + i + ']', 'braucht eine id'); return; }
        if ((sIds || []).includes(x.id)) m.f('stundenArchiv[' + i + ']', 'Stunde "' + x.id + '" ist zugleich aktiv');
      });
    }
    if (d.advanceOrganizer !== undefined) {
      const a = d.advanceOrganizer;
      if (!isO(a)) m.f('advanceOrganizer', 'muss ein Objekt sein');
      else {
        // Paket 26, Teil C: Station als Text oder als { text, unterthemaId } (Zuordnung zu einem Unterthema).
        if (a.stationen === undefined) m.f('advanceOrganizer.stationen', 'fehlt');
        else if (!isA(a.stationen)) m.f('advanceOrganizer.stationen', 'muss eine Liste sein');
        else a.stationen.forEach((x, i) => {
          const sp = 'advanceOrganizer.stationen[' + i + ']';
          if (isS(x)) return;
          if (!isO(x) || !isS(x.text)) { m.f(sp, 'muss Text sein oder { text, unterthemaId }'); return; }
          if (x.unterthemaId !== undefined && typeof x.unterthemaId !== 'string') m.f(sp + '.unterthemaId', 'muss Text sein');
          else if (isS(x.unterthemaId) && !utIds.includes(x.unterthemaId)) m.w(sp + '.unterthemaId', 'Unterthema "' + x.unterthemaId + '" gibt es in der Reihe nicht');
        });
        strings(a.ziele, 'advanceOrganizer.ziele', m); strings(a.kompetenzen, 'advanceOrganizer.kompetenzen', m);
        if (a.leitfrage !== undefined && typeof a.leitfrage !== 'string') m.f('advanceOrganizer.leitfrage', 'muss Text sein');
      }
    }
    unsicher(d.unsicher, 'unsicher', m);
    if (!isS(d.quelle)) m.w('quelle', 'fehlt (woher kommt der Plan?)');
    return m.liste;
  }

  function pruefeKasten(b, pfad, m) {
    if (!isO(b)) { m.f(pfad, 'muss ein Objekt sein'); return; }
    if (!BOXARTEN.some((x) => x.id === b.art)) m.w(pfad + '.art', '"' + b.art + '" ist unbekannt, erlaubt: ' + BOXARTEN.map((x) => x.id).join(', '));
    ['titel', 'text'].forEach((k) => { if (b[k] !== undefined && typeof b[k] !== 'string') m.f(pfad + '.' + k, 'muss ein Text sein'); });
    if (b.punkte !== undefined) strings(b.punkte, pfad + '.punkte', m);
  }
  // Feste Folien einer Phase (Paket 5b). inhalt je Typ siehe FOLIENTYPEN.
  function pruefeFolien(liste, pfad, m) {
    if (!isA(liste)) { m.f(pfad, 'muss eine Liste sein'); return; }
    const ids = []; let aufg = 0;
    liste.forEach((fo, j) => {
      const fp = pfad + '[' + j + ']';
      if (!isO(fo) || !isS(fo.id) || !isS(fo.typ)) { m.f(fp, 'braucht id und typ'); return; }
      if (!ID_RE.test(fo.id)) m.f(fp + '.id', 'enthält ungültige Zeichen');
      ids.push(fo.id);
      if (!FOLIENTYPEN.some((x) => x.id === fo.typ)) { m.w(fp + '.typ', '"' + fo.typ + '" ist unbekannt, erlaubt: ' + FOLIENTYPEN.map((x) => x.id).join(', ')); return; }
      if (fo.typ === 'aufgaben') aufg++;
      const i = fo.inhalt;
      if (i === undefined) { if (!['aufgaben', 'ao', 'titel', 'exit', 'leer', 'tps'].includes(fo.typ)) m.w(fp + '.inhalt', 'fehlt'); return; }
      if (!isO(i)) { m.f(fp + '.inhalt', 'muss ein Objekt sein'); return; }
      const ip = fp + '.inhalt';
      ['titel', 'untertitel', 'text', 'mitte'].forEach((k) => { if (i[k] !== undefined && typeof i[k] !== 'string') m.f(ip + '.' + k, 'muss ein Text sein'); });
      if (i.punkte !== undefined) strings(i.punkte, ip + '.punkte', m);
      if (fo.typ === 'merk' && !isS(i.text) && !(isA(i.punkte) && i.punkte.length)) m.w(ip + '.text', 'Merkkasten ist leer');
      if (fo.typ === 'merk' && i.groesse !== undefined && !MERK_GROESSEN.includes(i.groesse)) m.w(ip + '.groesse', 'unbekannt, erlaubt: ' + MERK_GROESSEN.join(', '));
      if (fo.typ === 'tabelle') {
        // Kopfzellen dürfen leer sein wie die übrigen, sonst ließe sich eine neue Tabelle nicht speichern.
        if (i.kopf !== undefined && (!isA(i.kopf) || !i.kopf.every((c) => typeof c === 'string'))) m.f(ip + '.kopf', 'muss eine Liste von Texten sein');
        if (i.zeilen !== undefined && (!isA(i.zeilen) || !i.zeilen.every((z) => isA(z) && z.every((c) => typeof c === 'string')))) m.f(ip + '.zeilen', 'muss eine Liste von Textlisten sein');
        if (!(isA(i.kopf) && i.kopf.length) && !(isA(i.zeilen) && i.zeilen.length)) m.w(ip, 'Tabelle ist leer');
      }
      if (fo.typ === 'mindmap') {
        if (i.verteilung !== undefined && i.verteilung !== 'inhalt') m.w(ip + '.verteilung', 'unbekannt, erlaubt: inhalt');
        if (!isS(i.mitte)) m.w(ip + '.mitte', 'fehlt');
        if (i.aeste !== undefined && (!isA(i.aeste) || !i.aeste.every((a) => isO(a) && typeof a.text === 'string' && (a.punkte === undefined || (isA(a.punkte) && a.punkte.every((x) => typeof x === 'string')))))) m.f(ip + '.aeste', 'muss eine Liste von { text, punkte[] } sein');
        else if (isA(i.aeste) && i.aeste.length > MINDMAP_MAX) m.w(ip + '.aeste', 'mehr als ' + MINDMAP_MAX + ' Äste passen nicht auf die Folie');
      }
      if (fo.typ === 'stufen' && i.karten !== undefined && (!isA(i.karten) || !i.karten.every((k) => isO(k) && (k.text === undefined || typeof k.text === 'string') && (k.name === undefined || typeof k.name === 'string') && (k.punkte === undefined || (isA(k.punkte) && k.punkte.every((x) => typeof x === 'string')))))) m.f(ip + '.karten', 'muss eine Liste von { name, text, punkte[] } sein');
      else if (fo.typ === 'stufen' && isA(i.karten) && i.karten.length > 3) m.w(ip + '.karten', 'mehr als drei Karten, gezeigt werden drei');
      if (fo.typ === 'box') {
        if (i.boxen !== undefined && !isA(i.boxen)) m.f(ip + '.boxen', 'muss eine Liste sein');
        else (i.boxen || []).forEach((b, k) => pruefeKasten(b, ip + '.boxen[' + k + ']', m));
        if (isA(i.boxen) && i.boxen.length > BOX_MAX) m.w(ip + '.boxen', 'mehr als ' + BOX_MAX + ' Kästen passen nicht auf die Folie');
      }
      if (fo.typ === 'bild') {
        if (i.assetId !== undefined && (!isS(i.assetId) || !/^[A-Za-z0-9_-]+$/.test(i.assetId))) m.f(ip + '.assetId', 'ist keine gültige Asset-ID');
        if (i.assetId === undefined) m.w(ip + '.assetId', 'noch kein Bild');
        if (i.vollbild !== undefined && typeof i.vollbild !== 'boolean') m.f(ip + '.vollbild', 'muss true oder false sein');
        if (i.alt !== undefined && typeof i.alt !== 'string') m.f(ip + '.alt', 'muss ein Text sein');
      }
      if (fo.typ === 'tps') {
        if (i.schritte !== undefined && !isA(i.schritte)) m.f(ip + '.schritte', 'muss eine Liste sein');
        else (i.schritte || []).forEach((x, k) => {
          const sp = ip + '.schritte[' + k + ']';
          if (!isO(x)) { m.f(sp, 'muss ein Objekt { name, text, minuten?, sozialform? } sein'); return; }
          ['name', 'text', 'sozialform'].forEach((q) => { if (x[q] !== undefined && typeof x[q] !== 'string') m.f(sp + '.' + q, 'muss ein Text sein'); });
          if (x.minuten !== undefined && (!isN(x.minuten) || x.minuten <= 0)) m.f(sp + '.minuten', 'muss positive Zahl sein');
          if (isS(x.sozialform) && !SOZIALFORMEN.includes(x.sozialform)) m.w(sp + '.sozialform', '"' + x.sozialform + '" ist unbekannt, üblich: ' + SOZIALFORMEN.join(', '));
        });
        if (isA(i.schritte) && i.schritte.length > TPS_MAX) m.w(ip + '.schritte', 'mehr als ' + TPS_MAX + ' Schritte, gezeigt werden ' + TPS_MAX);
        if (i.sprachhilfen !== undefined) strings(i.sprachhilfen, ip + '.sprachhilfen', m);
      }
      if (fo.typ === 'exit' && i.zeilen !== undefined && (!isA(i.zeilen) || !i.zeilen.every((z) => isO(z) && typeof z.text === 'string' && (z.zahl === undefined || isN(z.zahl))))) m.f(ip + '.zeilen', 'muss eine Liste von { zahl, text } sein');
    });
    if (aufg > 1) m.f(pfad, 'hat mehr als eine Aufgabenfolie');
    eindeutig(ids, pfad, m, 'Folien-ID');
  }

  function pruefeStunde(d, ctx) {
    const m = Meldungen();
    if (!grund(d, m, ctx)) return m.liste;
    if (!isS(d.titel)) m.f('titel', 'fehlt');
    const utIds = ctx && ctx.reihe && isA(ctx.reihe.unterthemen) ? ctx.reihe.unterthemen.map((u) => u && u.id) : null;
    if (!isS(d.unterthemaId)) m.f('unterthemaId', 'fehlt');
    else if (utIds && !utIds.includes(d.unterthemaId)) m.f('unterthemaId', '"' + d.unterthemaId + '" kommt in der Reihe nicht vor');
    if (!isS(d.tagesziel)) m.w('tagesziel', 'fehlt');
    if (d.frage !== undefined && typeof d.frage !== 'string') m.f('frage', 'muss ein Text sein');
    if (!isN(d.minuten) || d.minuten <= 0) m.f('minuten', 'muss positive Zahl sein');

    if (!isA(d.phasen)) { m.f('phasen', 'fehlt oder ist keine Liste'); return m.liste; }
    if (d.phasen.length === 0) m.w('phasen', 'noch keine Phasen (die Stunde hat erst einen Titel)');
    const phasenIds = [], auftragIds = [];
    let summe = 0;
    d.phasen.forEach((p, i) => {
      const pp = 'phasen[' + i + ']';
      if (!isO(p)) { m.f(pp, 'muss ein Objekt sein'); return; }
      if (!isS(p.id) || !ID_RE.test(p.id)) m.f(pp + '.id', 'fehlt oder enthält ungültige Zeichen'); else phasenIds.push(p.id);
      if (!isS(p.titel)) m.f(pp + '.titel', 'fehlt');
      if (!isS(p.sozialform)) m.w(pp + '.sozialform', 'fehlt');
      if (p.schrittweise !== undefined && !SCHRITTWEISE.includes(p.schrittweise)) m.w(pp + '.schrittweise', '"' + p.schrittweise + '" ist unbekannt, erlaubt: ' + SCHRITTWEISE.join(', '));
      if (p.ohneFolie !== undefined && typeof p.ohneFolie !== 'boolean') m.w(pp + '.ohneFolie', 'muss true oder false sein');
      if (p.phasentyp !== undefined && !PHASENTYPEN.some((x) => x.id === p.phasentyp)) m.w(pp + '.phasentyp', '"' + p.phasentyp + '" ist unbekannt, erlaubt: ' + PHASENTYPEN.map((x) => x.id).join(', '));
      if (p.material !== undefined) pruefeMaterial(p.material, pp + '.material', m);
      if (p.variante !== undefined && !VARIANTE_RE.test(String(p.variante))) m.f(pp + '.variante', 'muss die Form v1, v2 ... haben');
      if (!isN(p.minuten) || p.minuten <= 0) m.f(pp + '.minuten', 'muss positive Zahl sein'); else summe += p.minuten;
      if (p.unterthemaId !== undefined && utIds && !utIds.includes(p.unterthemaId)) m.f(pp + '.unterthemaId', 'kommt in der Reihe nicht vor');
      if (!isA(p.auftraege)) m.f(pp + '.auftraege', 'fehlt oder ist keine Liste');
      else p.auftraege.forEach((a, j) => {
        const pa = pp + '.auftraege[' + j + ']';
        if (!isO(a)) { m.f(pa, 'muss ein Objekt sein'); return; }
        if (!isS(a.id) || !ID_RE.test(a.id)) m.f(pa + '.id', 'fehlt oder enthält ungültige Zeichen'); else auftragIds.push(a.id);
        if (!isS(a.text)) m.f(pa + '.text', 'fehlt');
        if (a.ebene !== 1 && a.ebene !== 2) m.f(pa + '.ebene', 'muss 1 oder 2 sein');
        if (a.symbole !== undefined) strings(a.symbole, pa + '.symbole', m);
        if (a.unterpunkte !== undefined) strings(a.unterpunkte, pa + '.unterpunkte', m);
        if (a.stil !== undefined && !STILE.some((x) => x.id === a.stil)) m.w(pa + '.stil', '"' + a.stil + '" ist unbekannt, erlaubt: ' + STILE.map((x) => x.id).join(', '));
        if (!isS(a.erwartungshorizont)) m.w(pa + '.erwartungshorizont', 'fehlt');
        if (a.erwartungshorizontKurz !== undefined && typeof a.erwartungshorizontKurz !== 'string') m.f(pa + '.erwartungshorizontKurz', 'muss ein Text sein');
        if (a.kasten !== undefined) pruefeKasten(a.kasten, pa + '.kasten', m);
        // Paket 14: Zeit und Sozialform je Auftrag, beide optional. Ohne Angabe gelten die Werte der Phase.
        if (a.minuten !== undefined && (!isN(a.minuten) || a.minuten <= 0)) m.f(pa + '.minuten', 'muss positive Zahl sein');
        if (a.sozialform !== undefined && typeof a.sozialform !== 'string') m.f(pa + '.sozialform', 'muss ein Text sein');
        else if (isS(a.sozialform) && !SOZIALFORMEN.includes(a.sozialform)) m.w(pa + '.sozialform', '"' + a.sozialform + '" ist unbekannt, üblich: ' + SOZIALFORMEN.join(', '));
      });
      if (p.folien !== undefined) pruefeFolien(p.folien, pp + '.folien', m);
      if (isN(p.minuten) && p.minuten > 0) {
        const am = auftragsMinuten(p);
        if (am > p.minuten) m.w(pp + '.auftraege', 'Aufträge ergeben ' + am + ' min, die Phase hat ' + p.minuten + ' min');
        (isA(p.folien) ? p.folien : []).forEach((fo, k) => { if (isO(fo) && fo.typ === 'tps' && isO(fo.inhalt)) {
          const tm = tpsMinuten(fo.inhalt);
          if (tm > p.minuten) m.w(pp + '.folien[' + k + ']', 'Think-Pair-Share ergibt ' + tm + ' min, die Phase hat ' + p.minuten + ' min');
        } });
      }
    });
    eindeutig(phasenIds, 'phasen', m, 'Phasen-ID');
    eindeutig(auftragIds, 'phasen', m, 'Auftrags-ID');
    // Archivierte Phasen (Plätze): aus der Stunde genommen, nie gelöscht. Ihre IDs bleiben vergeben.
    if (d.phasenArchiv !== undefined) {
      if (!isA(d.phasenArchiv)) m.f('phasenArchiv', 'muss eine Liste sein');
      else d.phasenArchiv.forEach((p, i) => {
        if (!isO(p) || !isS(p.id)) { m.f('phasenArchiv[' + i + ']', 'braucht eine id'); return; }
        if (phasenIds.includes(p.id)) m.f('phasenArchiv[' + i + ']', 'ID "' + p.id + '" ist zugleich aktiv');
      });
    }
    pruefeStundePlanung(d, m, ctx);
    pruefeSpeichern(d, m, ctx);
    if (isN(d.minuten) && d.phasen.length && summe !== d.minuten) m.w('minuten', 'Phasen ergeben ' + summe + ' min, Stunde nennt ' + d.minuten + ' min');
    return m.liste;
  }

  // Paket 26, Teil A: Prüfung beim Speichern. Nur Warnungen, nie Fehler.
  // ctx.sprache: 'en' schaltet die Regel zum Erwartungshorizont ein. ctx.varianten: Variantendokumente der Stunde (optional).
  function pruefeSpeichern(d, m, ctx) {
    (d.phasen || []).forEach((p, i) => {
      if (isO(p) && isN(p.minuten) && p.minuten > 0 && p.minuten % 5 !== 0) m.w('phasen[' + i + '].minuten', p.minuten + ' min liegen nicht in 5er-Schritten');
    });
    if (ctx && ctx.sprache === 'en') {
      (d.phasen || []).forEach((p, i) => { if (isO(p) && isA(p.auftraege)) p.auftraege.forEach((a, j) => {
        if (isO(a) && typeof a.erwartungshorizont === 'string' && /\n/.test(a.erwartungshorizont.trim())) m.w('phasen[' + i + '].auftraege[' + j + '].erwartungshorizont', 'ist mehrzeilig, im Englisch-Unterricht besser ein Absatz');
      }); });
    }
    // IDs über Plätze hinweg: aktive Phasen, Archiv und Varianten. Varianten desselben Platzes teilen ihre Auftrags-IDs mit Absicht.
    const aktiv = new Set((d.phasen || []).filter(isO).map((p) => p.id));
    const plaetze = new Map();                       // Auftrags-ID -> Set der Phasen-IDs
    const extern = new Set();                          // Auftrags-IDs, die auch in Archiv oder Varianten stehen
    const merke = (pid, ph, ex) => { if (isO(ph) && isA(ph.auftraege)) ph.auftraege.forEach((a) => { if (isO(a) && isS(a.id)) { if (!plaetze.has(a.id)) plaetze.set(a.id, new Set()); plaetze.get(a.id).add(pid); if (ex) extern.add(a.id); } }); };
    (d.phasen || []).forEach((p) => { if (isO(p)) merke(p.id, p); });
    const archivIds = [];
    (isA(d.phasenArchiv) ? d.phasenArchiv : []).forEach((p) => { if (isO(p) && isS(p.id)) { archivIds.push(p.id); merke(p.id, p, true); } });
    eindeutig(archivIds, 'phasenArchiv', m, 'Phasen-ID');
    const vDocs = ctx && isA(ctx.varianten) ? ctx.varianten.filter((v) => isO(v) && isS(v.phaseId) && isO(v.phase)) : [];
    const vSchluessel = [];
    vDocs.forEach((v) => { vSchluessel.push(v.phaseId + '/' + v.variante); merke(v.phaseId, v.phase, true); });
    eindeutig(vSchluessel, 'varianten', m, 'Variante');
    plaetze.forEach((ids, aid) => {
      if (ids.size < 2 || !extern.has(aid)) return;   // nur aktive Phasen: meldet schon der Fehler oben
      m.w('varianten', 'Auftrags-ID "' + aid + '" steht in den Phasen ' + [...ids].join(', ') + ' (Archiv oder Varianten eingerechnet)');
    });
    if (vDocs.length) vDocs.forEach((v) => { if (isO(v.phase) && isS(v.phase.id) && v.phase.id !== v.phaseId) m.w('varianten', 'Variante ' + v.variante + ' gehört zu "' + v.phaseId + '", enthält aber die Phase "' + v.phase.id + '"'); });
  }

  function pruefeLauf(d, ctx) {
    const m = Meldungen();
    if (!grund(d, m, ctx)) return m.liste;
    if (!isS(d.lerngruppeId)) m.f('lerngruppeId', 'fehlt');
    else if (ctx && ctx.lerngruppen && !ctx.lerngruppen.has(d.lerngruppeId)) m.f('lerngruppeId', '"' + d.lerngruppeId + '" hat kein Lerngruppen-Dokument');
    if (!isS(d.reiheId)) m.f('reiheId', 'fehlt');
    else if (ctx && ctx.reihen && !ctx.reihen.has(d.reiheId)) m.f('reiheId', '"' + d.reiheId + '" hat kein Reihen-Dokument');
    if (!SCHULJAHR_RE.test(d.schuljahr || '')) m.f('schuljahr', 'fehlt oder hat nicht die Form 2026-27');
    if (!STATI.includes(d.status)) m.f('status', 'muss eine von ' + STATI.join(', ') + ' sein');
    if (d.start !== undefined && !isDatum(d.start)) m.f('start', 'muss YYYY-MM-DD sein');
    if (d.ende !== undefined && !isDatum(d.ende)) m.f('ende', 'muss YYYY-MM-DD sein');
    if (isDatum(d.start) && isDatum(d.ende) && d.ende < d.start) m.f('ende', 'liegt vor "start"');
    if (d.start === undefined && d.status !== 'geplant') m.w('start', 'fehlt bei Status ' + d.status);
    if (d.start === undefined && d.status === 'geplant') m.w('start', 'geplanter Zeitraum fehlt noch');
    if (d.position !== undefined && (!isO(d.position) || !isS(d.position.stundeId))) m.f('position', 'braucht stundeId (und phaseId)');
    else if (d.position && ctx && ctx.archiv && ctx.archiv(d.reiheId).includes(d.position.stundeId)) m.f('position', 'zeigt auf die archivierte Stunde "' + d.position.stundeId + '"');
    if (d.vorbereitet !== undefined && (!isO(d.vorbereitet) || !Object.values(d.vorbereitet).every((l) => isA(l) && l.every(isS)))) m.f('vorbereitet', 'muss { stundeId: [ID, ...] } sein');
    unsicher(d.unsicher, 'unsicher', m);
    return m.liste;
  }

  const TERMINTYPEN = ['klausur', 'abgabe', 'rueckgabe', 'sonstiges'];

  function pruefeTermin(d, ctx) {
    const m = Meldungen();
    if (!grund(d, m, ctx)) return m.liste;
    if (!isS(d.lerngruppeId)) m.f('lerngruppeId', 'fehlt');
    else if (ctx && ctx.lerngruppen && !ctx.lerngruppen.has(d.lerngruppeId)) m.f('lerngruppeId', '"' + d.lerngruppeId + '" hat kein Lerngruppen-Dokument');
    if (!TERMINTYPEN.includes(d.typ)) m.f('typ', 'muss eine von ' + TERMINTYPEN.join(', ') + ' sein');
    if (!isDatum(d.datum)) m.f('datum', 'muss YYYY-MM-DD sein');
    if (!isS(d.titel)) m.f('titel', 'fehlt');
    if (d.dauerMinuten !== undefined && (!isN(d.dauerMinuten) || d.dauerMinuten <= 0)) m.f('dauerMinuten', 'muss positive Zahl sein');
    if (d.typ === 'klausur' && d.dauerMinuten === undefined) m.w('dauerMinuten', 'Dauer der Klausur fehlt');
    // Paket 15: Zeitraum, Leistungsart, Halbjahr, Rückgabe und Noten
    if (d.bis !== undefined && !isDatum(d.bis)) m.f('bis', 'muss YYYY-MM-DD sein');
    else if (isDatum(d.bis) && isDatum(d.datum) && d.bis < d.datum) m.f('bis', 'liegt vor "datum"');
    if (d.leistungsart !== undefined && !LEISTUNGSARTEN.some((x) => x.id === d.leistungsart)) m.f('leistungsart', 'muss eine von ' + LEISTUNGSARTEN.map((x) => x.id).join(', ') + ' sein');
    if (d.halbjahr !== undefined && d.halbjahr !== 1 && d.halbjahr !== 2) m.f('halbjahr', 'muss 1 oder 2 sein');
    ['zurueckgegeben', 'rueckgabeBis'].forEach((k) => { if (d[k] !== undefined && !isDatum(d[k])) m.f(k, 'muss YYYY-MM-DD sein'); });
    if (d.notenEingetragen !== undefined && typeof d.notenEingetragen !== 'boolean') m.f('notenEingetragen', 'muss true oder false sein');
    unsicher(d.unsicher, 'unsicher', m);
    return m.liste;
  }

  // Logbuch: was an einem Tag in einem Lauf tatsächlich gelaufen ist.
  // Pfad: faecher/<fach>/laeufe/<laufId>/stunden/<datum>. Entweder stundeId oder ausgefallen: true.
  function pruefeLogbuch(d, ctx) {
    const m = Meldungen();
    if (!grund(d, m, ctx)) return m.liste;
    if (!isDatum(d.datum)) m.f('datum', 'muss YYYY-MM-DD sein');
    else if (ctx && ctx.datum && d.datum !== ctx.datum) m.f('datum', 'weicht von der Dokument-ID "' + ctx.datum + '" ab');
    if (d.ausgefallen !== undefined && typeof d.ausgefallen !== 'boolean') m.f('ausgefallen', 'muss true oder false sein');
    if (d.ausgefallen === true) {
      if (d.stundeId !== undefined) m.f('stundeId', 'darf bei ausgefallen nicht gesetzt sein');
    } else if (!isS(d.stundeId) || !ID_RE.test(d.stundeId)) m.f('stundeId', 'fehlt (oder ausgefallen: true setzen)');
    else if (ctx && ctx.stundenIds && !ctx.stundenIds.has(d.stundeId)) m.w('stundeId', '"' + d.stundeId + '" kommt in der Reihe nicht vor');
    if (d.notiz !== undefined && typeof d.notiz !== 'string') m.f('notiz', 'muss Text sein');
    // Paket 31: gehen auch an ausgefallenen Tagen (Hausaufgabe trotz Ausfall).
    [['hausaufgabe', 'besprochen'], ['merkzettel', 'erledigt']].forEach(([k, haken]) => {
      const x = d[k]; if (x === undefined) return;
      if (!isO(x) || !isS(x.text)) { m.f(k, 'muss ein Objekt mit text sein'); return; }
      if (x[haken] !== undefined && !isDatum(x[haken])) m.f(k + '.' + haken, 'muss YYYY-MM-DD sein');
      if (k === 'hausaufgabe' && x.bis !== undefined) {
        if (!isDatum(x.bis)) m.f('hausaufgabe.bis', 'muss YYYY-MM-DD sein');
        else if (isDatum(d.datum) && x.bis <= d.datum) m.w('hausaufgabe.bis', 'liegt nicht nach dem Tag selbst, dann gilt die nächste Stunde');
      }
    });
    const stati = (o, pfad) => {
      if (!isO(o)) { m.f(pfad, 'muss ein Objekt { auftragId: status } sein'); return; }
      Object.entries(o).forEach(([k, v]) => { if (!AUFTRAG_STATI.includes(v)) m.f(pfad + '.' + k, 'muss erledigt, offen oder ausgelassen sein'); });
    };
    if (d.auftraege !== undefined) stati(d.auftraege, 'auftraege');
    if (d.nachgeholt !== undefined) {
      if (!isO(d.nachgeholt)) m.f('nachgeholt', 'muss ein Objekt { stundeId: { auftragId: status } } sein');
      else Object.entries(d.nachgeholt).forEach(([k, v]) => stati(v, 'nachgeholt.' + k));
    }
    if (d.abweichungen !== undefined) {
      if (!isA(d.abweichungen)) m.f('abweichungen', 'muss eine Liste sein');
      else d.abweichungen.forEach((x, i) => { if (!isO(x) || !isO(x.ziel) || !isS(x.ziel.typ) || typeof x.neu !== 'string') m.f('abweichungen[' + i + ']', 'braucht ziel { typ, id } und neu (Text)'); });
    }
    if (d.varianten !== undefined) {
      if (!isO(d.varianten)) m.f('varianten', 'muss ein Objekt { phaseId: variante } sein');
      else Object.entries(d.varianten).forEach(([k, v]) => { if (!VARIANTE_RE.test(String(v))) m.f('varianten.' + k, 'muss die Form v1, v2 ... haben'); });
    }
    return m.liste;
  }

  // Variante einer Phase: faecher/<fach>/reihen/<reiheId>/stunden/<stundeId>/varianten/<phaseId>-<variante>
  function pruefeVariante(d, ctx) {
    const m = Meldungen();
    if (!grund(d, m, ctx)) return m.liste;
    if (!isS(d.phaseId)) m.f('phaseId', 'fehlt');
    if (!VARIANTE_RE.test(String(d.variante || ''))) m.f('variante', 'muss die Form v1, v2 ... haben');
    if (ctx && ctx.id && isS(d.phaseId) && ctx.id !== d.phaseId + '-' + d.variante) m.f('', 'Dokument-ID "' + ctx.id + '" passt nicht zu ' + d.phaseId + '-' + d.variante);
    if (!isO(d.phase)) m.f('phase', 'fehlt');
    else if (d.phase.id !== d.phaseId) m.f('phase.id', 'muss gleich phaseId sein');
    if (!isS(d.erstellt)) m.w('erstellt', 'fehlt');
    if (d.archiviert !== undefined && typeof d.archiviert !== 'boolean') m.f('archiviert', 'muss true oder false sein');
    if (d.name !== undefined && typeof d.name !== 'string') m.f('name', 'muss Text sein');
    if (d.warum !== undefined && typeof d.warum !== 'string') m.f('warum', 'muss Text sein');
    return m.liste;
  }

  function pruefeKalender(d, ctx) {
    const m = Meldungen();
    if (!grund(d, m, ctx)) return m.liste;
    if (!/^\d{4}-\d{2}$/.test(d.schuljahr || '')) m.f('schuljahr', 'muss Form 2026-27 haben');
    if (!isS(d.quelle)) m.w('quelle', 'fehlt');
    if (!isS(d.abgerufen)) m.w('abgerufen', 'fehlt');
    if (!isA(d.ereignisse)) { m.f('ereignisse', 'fehlt oder ist keine Liste'); return m.liste; }
    const uids = [];
    d.ereignisse.forEach((e, i) => {
      const p = 'ereignisse[' + i + ']';
      if (!isO(e)) { m.f(p, 'muss ein Objekt sein'); return; }
      if (!isS(e.uid)) m.f(p + '.uid', 'fehlt'); else uids.push(e.uid);
      if (!isDatum(e.von)) m.f(p + '.von', 'muss YYYY-MM-DD sein');
      if (!isDatum(e.bis)) m.f(p + '.bis', 'muss YYYY-MM-DD sein');
      if (isDatum(e.von) && isDatum(e.bis) && e.bis < e.von) m.f(p + '.bis', 'liegt vor "von"');
      if (!isS(e.titel)) m.f(p + '.titel', 'fehlt');
      if (!ARTEN.includes(e.art)) m.f(p + '.art', 'muss eine von ' + ARTEN.join(', ') + ' sein');
    });
    eindeutig(uids, 'ereignisse', m, 'UID');
    return m.liste;
  }

  // Eigene Termine (Paket 16): kalendereigen/<schuljahr>. Getrennt vom Schulkalender, den ein Chat neu schreibt.
  // { schemaVersion, schuljahr, ereignisse: [ { uid, von, bis, titel, art, minuten?, hinweis?, gruppen? } ], notizen: { <uid im Schulkalender>: text } }
  // gruppen: [ "<fach>/<lerngruppeId>" ], fehlt es, gilt der Termin für alle Klassen.
  const EIGENE_ARTEN = ['frei', 'verkuerzt', 'sonstiges', 'ferien'];
  function pruefeEigenKalender(d, ctx) {
    const m = Meldungen();
    if (!grund(d, m, ctx)) return m.liste;
    if (!/^\d{4}-\d{2}$/.test(d.schuljahr || '')) m.f('schuljahr', 'muss Form 2026-27 haben');
    if (d.notizen !== undefined && !isO(d.notizen)) m.f('notizen', 'muss ein Objekt { uid: text } sein');
    if (d.ereignisse === undefined) return m.liste;
    if (!isA(d.ereignisse)) { m.f('ereignisse', 'ist keine Liste'); return m.liste; }
    d.ereignisse.forEach((e, i) => {
      const p = 'ereignisse[' + i + ']';
      if (!isO(e)) { m.f(p, 'muss ein Objekt sein'); return; }
      if (!isS(e.uid)) m.f(p + '.uid', 'fehlt');
      if (!isDatum(e.von)) m.f(p + '.von', 'muss YYYY-MM-DD sein');
      if (!isDatum(e.bis)) m.f(p + '.bis', 'muss YYYY-MM-DD sein');
      if (isDatum(e.von) && isDatum(e.bis) && e.bis < e.von) m.f(p + '.bis', 'liegt vor "von"');
      if (!isS(e.titel)) m.f(p + '.titel', 'fehlt');
      if (!EIGENE_ARTEN.includes(e.art)) m.f(p + '.art', 'muss eine von ' + EIGENE_ARTEN.join(', ') + ' sein');
      if (e.minuten !== undefined && !(isN(e.minuten) && e.minuten > 0)) m.f(p + '.minuten', 'muss positive Zahl sein');
      if (e.gruppen !== undefined && !(isA(e.gruppen) && e.gruppen.every(isS))) m.f(p + '.gruppen', 'muss eine Liste aus fach/lerngruppe sein');
    });
    eindeutig(d.ereignisse.map((e) => e && e.uid).filter(isS), 'ereignisse', m, 'UID');
    return m.liste;
  }

  function pruefeFeiertage(d, ctx) {
    const m = Meldungen();
    if (!grund(d, m, ctx)) return m.liste;
    if (!isA(d.tage)) { m.f('tage', 'fehlt oder ist keine Liste'); return m.liste; }
    d.tage.forEach((t, i) => {
      if (!isO(t) || !isDatum(t.datum)) m.f('tage[' + i + '].datum', 'muss YYYY-MM-DD sein');
      if (!isO(t) || !isS(t.name)) m.f('tage[' + i + '].name', 'fehlt');
    });
    if (d.geprueft !== true) m.w('geprueft', 'Liste ist noch nicht gegen eine offizielle Quelle geprüft');
    return m.liste;
  }

  // ---- Lernweg und Roter Faden -------------------------------------------------

  function anzahlAuftraege(stunde) {
    return (stunde.phasen || []).reduce((a, p) => a + ((p && p.auftraege) || []).length, 0);
  }

  // Ordnet die Stunden einer Reihe den Unterthemen zu (Reihenfolge = Listenreihenfolge).
  function lernweg(reihe, stunden) {
    const ut = (reihe.unterthemen || []).map((u) => ({ ...u, stunden: [], auftraege: 0, minuten: 0 }));
    const nachId = new Map(ut.map((u) => [u.id, u]));
    const lose = [];
    (reihe.stunden || []).forEach((id) => {
      const s = stunden[id];
      if (!s) { lose.push({ id, grund: 'Dokument fehlt' }); return; }
      const u = nachId.get(s.unterthemaId);
      if (!u) { lose.push({ id, titel: s.titel, grund: 'unterthemaId unbekannt' }); return; }
      const n = anzahlAuftraege(s);
      u.stunden.push({ id, titel: s.titel, minuten: s.minuten || 0, auftraege: n, tagesziel: s.tagesziel });
      u.auftraege += n;
      u.minuten += s.minuten || 0;
    });
    return { unterthemen: ut, lose };
  }

  // Zustand des Roten Fadens, wenn die Klasse bei Stunde Nummer `position` steht
  // (0-basiert, gezählt über alle zugeordneten Stunden in Reihenfolge).
  // Füllstand = erledigte Aufträge des Unterthemas / alle Aufträge des Unterthemas.
  // Vorschau: alle Aufträge früherer Stunden gelten als erledigt.
  function faden(weg, position) {
    const flach = [];
    weg.unterthemen.forEach((u, ui) => u.stunden.forEach((s) => flach.push({ ui, auftraege: s.auftraege })));
    if (flach.length === 0) return null;
    const pos = Math.max(0, Math.min(position, flach.length - 1));
    const aktuell = flach[pos].ui;
    const fertigImAktuellen = flach.slice(0, pos).filter((x) => x.ui === aktuell).reduce((a, x) => a + x.auftraege, 0);
    const gesamt = weg.unterthemen[aktuell].auftraege;
    return {
      position: pos,
      aktuell,
      fuellstand: gesamt > 0 ? fertigImAktuellen / gesamt : 0,
      punkte: weg.unterthemen.map((u, ui) => ({ id: u.id, kurzname: u.kurzname, titel: u.titel, leitfrage: u.leitfrage, zustand: ui < aktuell ? 'erledigt' : ui === aktuell ? 'aktuell' : 'kommend' })),
    };
  }

  // ---- Kalender ------------------------------------------------------------------

  // Schuljahr beginnt am 1. August: 2026-12-11 gehört zu "2026-27", 2027-03-01 ebenfalls.
  function schuljahrVon(iso) {
    const [y, m] = iso.split('-').map(Number);
    const start = m >= 8 ? y : y - 1;
    return start + '-' + String((start + 1) % 100).padStart(2, '0');
  }

  // ---- Unterrichtsblöcke und Wirkung des Kalenders -------------------------------------

  const WT_IDX = { Mo: 0, Di: 1, Mi: 2, Do: 3, Fr: 4 };
  const WIRKUNGEN = ['ausfall', 'keine', 'verkuerzt'];
  const HART = ['ferien', 'frei', 'feiertag'];
  const TAG = 86400000;
  const utc = (iso) => { const [y, m, d] = iso.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
  const iso = (t) => t.toISOString().slice(0, 10);
  const wochentagIdx = (t) => (t.getUTCDay() + 6) % 7;
  const montagVon = (t) => new Date(t.getTime() - wochentagIdx(t) * TAG);

  // Stundenplan (Paket 30). wochenraster gilt von Anfang an, jeder Eintrag in stundenplaene ({ ab, wochenraster, turnusAnker? })
  // ersetzt ihn ab seinem Datum. So bleibt für die Wochen davor stehen, was damals galt.
  function stundenplaene(lg) {
    return (lg && isA(lg.stundenplaene) ? lg.stundenplaene : []).filter((x) => isO(x) && isDatum(x.ab)).slice().sort((a, b) => a.ab.localeCompare(b.ab));
  }
  // Der Plan, der an einem Tag gilt. ab ist null, solange der erste Plan gilt.
  function planAm(lg, datum) {
    const x = stundenplaene(lg).filter((p) => p.ab <= datum).pop();
    return x ? { ab: x.ab, raster: isA(x.wochenraster) ? x.wochenraster.filter(isO) : [], anker: x.turnusAnker || (lg && lg.turnusAnker) }
      : { ab: null, raster: lg && isA(lg.wochenraster) ? lg.wochenraster.filter(isO) : [], anker: lg && lg.turnusAnker };
  }
  // Alle Pläne mit Zeitraum, der erste zuerst. Ein leerer erster Plan fehlt, wenn es spätere gibt.
  function planListe(lg) {
    const sp = stundenplaene(lg), l = [null, ...sp.map((x) => x.ab)].map((ab, i) => Object.assign(planAm(lg, ab || '0000-00-00'), { bis: sp[i] ? iso(new Date(utc(sp[i].ab).getTime() - TAG)) : null }));
    return l.filter((x) => x.ab || x.raster.length);
  }
  const hatRaster = (lg) => planListe(lg).some((x) => x.raster.length);
  const imTurnus = (e) => e.turnus === 'A' || e.turnus === 'B';
  const ankerFehlt = (lg) => planListe(lg).some((x) => x.raster.some(imTurnus) && !isDatum(x.anker));
  // Leonart, 22.12.2026: Der erste Block des Tages dauert 90 Minuten, alle danach 80. Gilt nur, wo der Plan keine Minuten nennt.
  const schulstunde = (nr) => (Number.isInteger(nr) ? (nr <= 2 ? 45 : 40) : null);
  const blockMinuten = (e) => (isN(e.minuten) && e.minuten > 0 ? e.minuten : schulstunde(e.stunde));
  // Ist die Woche von datum eine A- oder B-Woche? Gerader Abstand zum Montag des Ankers ist A.
  function wochenTyp(datum, anker) {
    if (!isDatum(anker)) return null;
    const w = Math.round((montagVon(utc(datum)) - montagVon(utc(anker))) / (7 * TAG));
    return ((w % 2) + 2) % 2 === 0 ? 'A' : 'B';
  }
  // Montag der Woche von datum, wenn sie A sein soll, sonst der Montag danach.
  function ankerAus(datum, typ) {
    const mo = montagVon(utc(datum));
    return iso(typ === 'B' ? new Date(mo.getTime() + 7 * TAG) : mo);
  }
  // Schreibt einen Plan in die Lerngruppe. ab null: der erste Plan, sonst der Plan ab diesem Tag (neu oder ersetzt). raster null nimmt ihn heraus.
  function planSetzen(lg, ab, raster, anker) {
    const g = kopie(lg);
    const l = (raster || []).slice().sort((a, b) => WOCHENTAGE.indexOf(a.wochentag) - WOCHENTAGE.indexOf(b.wochentag) || (a.stunde || 0) - (b.stunde || 0));
    if (ab) {
      const rest = stundenplaene(g).filter((x) => x.ab !== ab);
      if (raster) rest.push(Object.assign({ ab, wochenraster: l }, l.some(imTurnus) && anker ? { turnusAnker: anker } : {}));
      if (rest.length) g.stundenplaene = rest.sort((a, b) => a.ab.localeCompare(b.ab)); else delete g.stundenplaene;
    } else {
      g.wochenraster = l;
      // Spätere Pläne ohne eigenen Anker hängen an dem der Gruppe, deshalb wird er nie entfernt.
      if (l.some(imTurnus) && anker) g.turnusAnker = anker;
    }
    return g;
  }
  // Kurzform je Tag: "Mo (A) 3./4. Stunde".
  function rasterText(raster) {
    const m = new Map();
    (raster || []).forEach((e) => { const k = e.wochentag + '|' + (imTurnus(e) ? e.turnus : ''); if (!m.has(k)) m.set(k, []); if (e.stunde) m.get(k).push(e.stunde); });
    return [...m].sort((a, b) => WOCHENTAGE.indexOf(a[0].slice(0, 2)) - WOCHENTAGE.indexOf(b[0].slice(0, 2)) || a[0].localeCompare(b[0]))
      .map(([k, st]) => { const [t, w] = k.split('|'); return t + (w ? ' (' + w + '-Woche)' : '') + (st.length ? ' ' + stundenText([...new Set(st)].sort((a, b) => a - b)) : ''); });
  }
  const naechstesSchuljahr = (j) => { const a = Number(String(j).slice(0, 4)) + 1; return a + '-' + String((a + 1) % 100).padStart(2, '0'); };
  // Dieselbe Gruppe ein Jahr später. Läufe, Termine und Logbuch bleiben bei der alten, der Stundenplan nur auf Wunsch.
  function gruppeWeiter(lg, id, mitPlan) {
    const jg = Number(lg.jahrgang), ok = Number.isInteger(jg);   // "5/6" lässt sich nicht hochzählen
    const neu = { schemaVersion: 2, name: ok ? String(lg.name || '').replace(new RegExp('(^|\\D)' + jg + '(?!\\d)', 'g'), (x, v) => v + (jg + 1)) : String(lg.name || ''), jahrgang: ok ? jg + 1 : lg.jahrgang, schuljahr: naechstesSchuljahr(lg.schuljahr), vorgaenger: id, unsicher: [] };
    ['kleineNotenSoll', 'grosseNotenSoll'].forEach((k) => { if (lg[k] !== undefined) neu[k] = lg[k]; });
    if (mitPlan) {
      const p = planListe(lg).pop();
      if (p) { neu.wochenraster = kopie(p.raster); if (p.raster.some(imTurnus) && p.anker) neu.turnusAnker = p.anker; }
    }
    return neu;
  }

  // Alle Unterrichtsblöcke einer Lerngruppe zwischen von und bis (inklusive), je Tag aus dem Plan, der dann gilt.
  // turnus A gilt in Wochen mit geradem Abstand zum Montag turnusAnker, B in ungeraden. Der Rhythmus läuft kalendergenau.
  function bloecke(lg, von, bis) {
    const res = [];
    if (!hatRaster(lg)) return res;
    for (let t = utc(von); t <= utc(bis); t = new Date(t.getTime() + TAG)) {
      const wd = wochentagIdx(t), tag = iso(t);
      if (wd > 4) continue;
      const plan = planAm(lg, tag);
      plan.raster.forEach((e) => {
        if (WT_IDX[e.wochentag] !== wd) return;
        if (e.turnus && e.turnus !== 'jede' && wochenTyp(tag, plan.anker) !== e.turnus) return;
        res.push({ datum: tag, wochentag: e.wochentag, minuten: blockMinuten(e), stunde: e.stunde || null });
      });
    }
    return res;
  }

  // Ordnet jedem Block einen Status zu: normal, ausfall, verkuerzt oder offen (Frage an den Lehrer).
  // ctx: { ereignisse, feiertage: Map datum->name, jahrgang: Zahl, entscheidungen: { uid: { wirkung, minuten } } }
  function bewerte(bl, ctx) {
    const jg = Number.isFinite(ctx.jahrgang) ? ctx.jahrgang : null;
    const relevant = (e) => (!isA(e.jahrgaenge) || (jg !== null && e.jahrgaenge.includes(jg))) && (!isA(e.gruppen) || !e.gruppen.length || e.gruppen.includes(ctx.gruppe));
    const ents = ctx.entscheidungen || {};
    return bl.map((b) => {
      const am = (ctx.ereignisse || []).filter((e) => e.von <= b.datum && b.datum <= e.bis && relevant(e));
      const fn = ctx.feiertage && ctx.feiertage.get(b.datum);
      const hart = am.filter((e) => HART.includes(e.art));
      if (fn || hart.length) {
        return { ...b, status: 'ausfall', hart: true, gruende: (fn ? [fn] : []).concat(hart.map((e) => e.titel)), ereignisse: [], offen: [] };
      }
      const weich = am.filter((e) => !HART.includes(e.art));
      let status = 'normal', minuten = b.minuten;
      const gruende = [], offen = [];
      weich.forEach((e) => {
        // Paket 16: eigene Termine sagen selbst, was sie bewirken. Sie fragen nicht nach.
        if (e.eigen) { if (e.art === 'verkuerzt' && status !== 'ausfall') { status = 'verkuerzt'; minuten = e.minuten || minuten; gruende.push(e.titel); } return; }
        const d = ents[e.uid];
        if (!d) { offen.push(e); return; }
        if (d.wirkung === 'ausfall') { status = 'ausfall'; gruende.push(e.titel); }
        else if (d.wirkung === 'verkuerzt' && status !== 'ausfall') { status = 'verkuerzt'; minuten = d.minuten || minuten; gruende.push(e.titel); }
      });
      if (status !== 'ausfall' && offen.length) status = 'offen';
      return { ...b, status, hart: false, minuten, gruende, ereignisse: weich, offen };
    });
  }

  function zaehle(tage) {
    const z = { nominal: tage.length, ausfall: 0, verkuerzt: 0, offen: 0, normal: 0 };
    tage.forEach((t) => { z[t.status] += 1; });
    return z;
  }

  // Ereignisse, die mindestens einen nicht ohnehin ausfallenden Block berühren, mit ihren Terminen und der gespeicherten Entscheidung.
  function betroffeneEreignisse(tage, entscheidungen) {
    const m = new Map();
    tage.forEach((t) => {
      if (t.hart) return;
      t.ereignisse.forEach((e) => {
        if (e.eigen) return;
        if (!m.has(e.uid)) m.set(e.uid, { e, daten: [], entscheidung: (entscheidungen || {})[e.uid] || null });
        m.get(e.uid).daten.push({ datum: t.datum, wochentag: t.wochentag });
      });
    });
    return [...m.values()].sort((a, b) => a.daten[0].datum.localeCompare(b.daten[0].datum) || a.e.titel.localeCompare(b.e.titel));
  }

  function pruefeEntscheidungen(d, ctx) {
    const m = Meldungen();
    if (!grund(d, m, ctx)) return m.liste;
    if (!SCHULJAHR_RE.test(d.schuljahr || '')) m.f('schuljahr', 'fehlt oder hat nicht die Form 2026-27');
    if (!isO(d.entscheidungen)) { m.f('entscheidungen', 'fehlt oder ist kein Objekt'); return m.liste; }
    Object.entries(d.entscheidungen).forEach(([uid, e]) => {
      const p = 'entscheidungen.' + uid;
      if (!isO(e) || !WIRKUNGEN.includes(e.wirkung)) { m.f(p + '.wirkung', 'muss ' + WIRKUNGEN.join(', ') + ' sein'); return; }
      if (e.wirkung === 'verkuerzt' && (!isN(e.minuten) || e.minuten <= 0)) m.f(p + '.minuten', 'fehlt bei verkuerzt');
      if (ctx && ctx.uids && !ctx.uids.has(uid)) m.w(p, 'Ereignis steht nicht (mehr) im Kalender');
    });
    return m.liste;
  }

  const tageZwischen = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);

  // ---- Dashboard -------------------------------------------------------------------

  // Heutiges Datum in Ortszeit (nicht UTC), als YYYY-MM-DD.
  function heuteIso(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  const plusTage = (d, n) => iso(new Date(utc(d).getTime() + n * TAG));

  // Montag bis Freitag der Woche, in der d liegt. Samstag und Sonntag zählen zur folgenden Woche.
  function wocheVon(d) {
    const t = utc(d), wd = wochentagIdx(t);
    const mo = wd >= 5 ? new Date(t.getTime() + (7 - wd) * TAG) : montagVon(t);
    return [0, 1, 2, 3, 4].map((i) => iso(new Date(mo.getTime() + i * TAG)));
  }

  // Kalenderwoche nach ISO 8601.
  function kw(d) {
    const t = utc(d);
    const do_ = new Date(t.getTime() + (3 - wochentagIdx(t)) * TAG);
    const jan4 = new Date(Date.UTC(do_.getUTCFullYear(), 0, 4));
    return 1 + Math.round((montagVon(do_) - montagVon(jan4)) / (7 * TAG));
  }

  // Fasst bewertete Blöcke (aus bewerte) je Datum zusammen: ein Unterrichtstag mit seinen Stunden.
  // Status des Tages: normal, wenn ein Block normal ist; sonst der schwerste (offen vor verkuerzt vor ausfall).
  function tagGruppen(tage) {
    const m = new Map();
    tage.forEach((b) => {
      if (!m.has(b.datum)) m.set(b.datum, { datum: b.datum, wochentag: b.wochentag, stunden: [], minuten: 0, bloecke: [] });
      const g = m.get(b.datum);
      g.bloecke.push(b);
      if (b.stunde) g.stunden.push(b.stunde);
      if (b.status !== 'ausfall') g.minuten += b.minuten || 0;
    });
    const rang = { normal: 0, verkuerzt: 1, offen: 2, ausfall: 3 };
    return [...m.values()].map((g) => {
      const status = g.bloecke.reduce((s, b) => (rang[b.status] < rang[s] ? b.status : s), 'ausfall');
      const gruende = [...new Set(g.bloecke.flatMap((b) => b.gruende || []))];
      const offen = [...new Map(g.bloecke.flatMap((b) => b.offen || []).map((e) => [e.uid, e])).values()];
      g.stunden.sort((a, b) => a - b);
      return { datum: g.datum, wochentag: g.wochentag, stunden: g.stunden, minuten: g.minuten || null, status, gruende, offen };
    }).sort((a, b) => a.datum.localeCompare(b.datum));
  }

  // Erster Unterrichtstag ab (inklusive) d, der nicht ausfällt.
  function naechsterTag(gruppen, d) {
    return gruppen.find((g) => g.datum >= d && g.status !== 'ausfall') || null;
  }

  // "1./2. Stunde" oder "3. Stunde" aus einer Liste von Stundennummern (Schreibweise wie im Stundenplan).
  function stundenText(st) {
    if (!st || !st.length) return '';
    return st.map((x) => x + '.').join(st.length === 2 && st[1] === st[0] + 1 ? '/' : ', ') + ' Stunde';
  }

  // Wo steht ein Lauf in seiner Reihe? Stundennummer über alle zugeordneten Stunden, dazu der Rote Faden.
  function standImLauf(lauf, reihe, stunden) {
    if (!lauf || !reihe) return null;
    const weg = lernweg(reihe, stunden || {});
    const flach = [];
    weg.unterthemen.forEach((u) => u.stunden.forEach((s) => flach.push(s)));
    const gesamt = (reihe.stunden || []).length;
    const sid = lauf.position && lauf.position.stundeId;
    const pos = sid ? flach.findIndex((s) => s.id === sid) : -1;
    if (pos < 0) return { nr: null, gesamt, stunde: null, faden: null, liste: flach, pos: -1 };
    return { nr: pos + 1, gesamt, stunde: flach[pos], faden: faden(weg, pos), liste: flach, pos };
  }

  // Ordnet Unterrichtstagen (ohne Ausfälle, sortiert) die Stunden der Reihe zu, laut Plan:
  // Der erste Unterrichtstag ab heute bekommt die Stunde an der Position des Laufs, frühere Tage
  // die Stunden davor, spätere die danach. Ohne Position oder außerhalb der Reihe: stunde null.
  // logbuch (datum -> { stundeId | ausgefallen }) hat Vorrang vor dem Plan: Dort steht, was wirklich lief.
  // liste: die Stunden der Reihe in Reihenfolge, damit das Logbuch auch ohne Plan-Position aufgelöst wird.
  // archiv: Stunden, die nicht mehr in der Reihe stehen ({ id, titel, tagesziel }), damit das Logbuch lesbar bleibt.
  // Jeder Tag trägt log: 'gelaufen', 'ausgefallen', 'unbekannt' (Stunde nicht in der Reihe) oder null (laut Plan).
  function zuordnen(tage, heute, stand, logbuch, liste, archiv) {
    // Tage mit Logbuch-Eintrag verbrauchen keine Plan-Stunde. Sonst schöbe ein ausgefallener Tag
    // (Krankheit, Klausur) alle folgenden Stunden um eine nach hinten, obwohl nichts gelaufen ist.
    const imLog = (t) => !!(logbuch && logbuch[t.datum]);
    const rang = new Map();
    tage.forEach((t) => { if (!imLog(t)) rang.set(t.datum, rang.size); });
    const frei = tage.filter((t) => !imLog(t));
    const anker = frei.findIndex((t) => t.datum >= heute);
    const a = anker < 0 ? frei.length : anker;
    const alle = liste || (stand && stand.liste) || [];
    return tage.map((t) => {
      const e = logbuch && logbuch[t.datum];
      if (e) {
        if (e.ausgefallen === true) return { ...t, stunde: null, nr: null, log: 'ausgefallen', notiz: e.notiz || '' };
        const k = alle.findIndex((x) => x.id === e.stundeId);
        if (k >= 0) return { ...t, stunde: alle[k], nr: k + 1, log: 'gelaufen', notiz: e.notiz || '' };
        const x = (archiv || []).find((y) => y.id === e.stundeId);           // Paket 29: gelaufen, inzwischen im Archiv
        if (x) return { ...t, stunde: x, nr: null, log: 'gelaufen', archiviert: true, notiz: e.notiz || '' };
        return { ...t, stunde: null, nr: null, log: 'unbekannt', logStundeId: e.stundeId, notiz: e.notiz || '' };
      }
      const k = stand && stand.pos >= 0 ? stand.pos + (rang.get(t.datum) - a) : -1;
      const s = k >= 0 && stand.liste[k] ? stand.liste[k] : null;
      return { ...t, stunde: s, nr: s ? k + 1 : null, log: null };
    });
  }

  // ---- PDF (Paket 32) ------------------------------------------------------------------
  // Kleiner PDF-Schreiber ohne fremde Bibliothek: A4 hoch, Helvetica (in jedem PDF-Programm eingebaut), Zeichen nach WinAnsi.
  // Breiten der Zeichen 32 bis 255 in Tausendsteln, aus den Adobe-Metriken.
  const PDF_BREITEN = { n: '278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584 350 556 350 222 556 333 1000 556 556 333 1000 667 333 1000 350 611 350 350 222 222 333 333 350 556 1000 333 1000 500 333 944 350 500 667 278 333 556 556 556 556 260 556 333 737 370 556 584 333 737 333 400 584 333 333 333 556 537 278 333 333 365 556 834 834 834 611 667 667 667 667 667 667 1000 722 667 667 667 667 278 278 278 278 722 722 778 778 778 778 778 584 778 722 722 722 722 667 667 611 556 556 556 556 556 556 889 500 556 556 556 556 278 278 278 278 556 556 556 556 556 556 556 584 611 556 556 556 556 500 556 500'.split(' ').map(Number), f: '278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584 350 556 350 278 556 500 1000 556 556 333 1000 667 333 1000 350 611 350 350 278 278 500 500 350 556 1000 333 1000 556 333 944 350 500 667 278 333 556 556 556 556 280 556 333 737 370 556 584 333 737 333 400 584 333 333 333 611 556 278 333 333 365 556 834 834 834 611 722 722 722 722 722 722 1000 722 667 667 667 667 278 278 278 278 722 722 778 778 778 778 778 584 778 722 722 722 722 667 667 611 556 556 556 556 556 556 889 556 556 556 556 556 278 278 278 278 611 611 611 611 611 611 611 584 611 611 611 611 611 556 611 556'.split(' ').map(Number) };
  const PDF_SONDER = { '€': 128, '‚': 130, 'ƒ': 131, '„': 132, '…': 133, '†': 134, '‡': 135, 'ˆ': 136, '‰': 137, 'Š': 138, '‹': 139, 'Œ': 140, 'Ž': 142, '‘': 145, '’': 146, '“': 147, '”': 148, '•': 149, '–': 150, '—': 151, '˜': 152, '™': 153, 'š': 154, '›': 155, 'œ': 156, 'ž': 158, 'Ÿ': 159 };
  const PDF_ERSATZ = { '→': '->', '←': '<-', '↔': '<->', '⇒': '=>', '≠': '!=', '≤': '<=', '≥': '>=', '−': '-', '‑': '-', '\u00a0': ' ', '\u202f': ' ', '\u2009': ' ', '\u200b': '', '✓': 'x', '✔': 'x', '☐': '[ ]', '☑': '[x]', '●': '•', '▪': '•', '■': '•' };
  function pdfCodes(text) {
    const out = [], je = (z) => { const c = z.codePointAt(0); if (c >= 32 && c < 127 || c >= 161 && c <= 255) { out.push(c); return true; } if (PDF_SONDER[z]) { out.push(PDF_SONDER[z]); return true; } return false; };
    for (const z of String(text === undefined || text === null ? '' : text).normalize('NFC').replace(/\s+/g, ' ')) {
      if (PDF_ERSATZ[z] !== undefined) { for (const y of PDF_ERSATZ[z]) je(y); continue; }
      if (je(z)) continue;
      const einfach = z.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); // Buchstaben mit fremden Zeichen: Grundbuchstabe
      if (einfach !== z && je(einfach)) continue;
      if (!/[\p{Extended_Pictographic}\ufe0f\u200d]/u.test(z)) out.push(63);
    }
    return out;
  }
  const pdfBreite = (codes, gr, fett) => codes.reduce((s, c) => s + (PDF_BREITEN[fett ? 'f' : 'n'][c - 32] || 0), 0) * gr / 1000;
  const pdfText = (codes) => '(' + codes.map((c) => (c === 40 || c === 41 || c === 92 ? '\\' + String.fromCharCode(c) : c < 127 ? String.fromCharCode(c) : '\\' + c.toString(8))).join('') + ')';
  // Bricht Text auf eine Breite um. Ergebnis: Zeilen aus Zeichencodes. Zu lange Wörter werden geteilt.
  function pdfZeilen(text, gr, breite, fett) {
    const zeilen = [];
    String(text || '').split(/\n+/).forEach((absatz) => {
      let z = [];
      pdfCodes(absatz.trim()).reduce((l, c) => { if (c === 32) l.push([]); else l[l.length - 1].push(c); return l; }, [[]]).filter((x) => x.length).forEach((wort) => {
        const mit = z.length ? z.concat([32], wort) : wort;
        if (pdfBreite(mit, gr, fett) <= breite) { z = mit; return; }
        if (z.length) zeilen.push(z);
        z = [];
        wort.forEach((c) => { if (z.length && pdfBreite(z.concat([c]), gr, fett) > breite) { zeilen.push(z); z = []; } z.push(c); });
      });
      if (z.length) zeilen.push(z);
    });
    return zeilen;
  }
  // seiten: [ [ Zeichenbefehle ] ]. Ergebnis: Uint8Array. Alles ist ASCII, deshalb stimmen Zeichen und Bytes überein.
  function pdfDatei(seiten, titel) {
    const obj = [null, '<< /Type /Catalog /Pages 2 0 R >>', '', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>', '<< /Title ' + pdfText(pdfCodes(titel).filter((c) => c < 128 || c > 160)) + ' /Producer (Unterrichtsorganizer) >>'];
    const ids = seiten.map((b) => { const inhalt = b.join('\n'); obj.push('<< /Length ' + inhalt.length + ' >>\nstream\n' + inhalt + '\nendstream'); obj.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' + (obj.length - 1) + ' 0 R >>'); return obj.length - 1; });
    obj[2] = '<< /Type /Pages /Kids [' + ids.map((i) => i + ' 0 R').join(' ') + '] /Count ' + ids.length + ' >>';
    let s = '%PDF-1.4\n'; const ab = [];
    for (let i = 1; i < obj.length; i += 1) { ab[i] = s.length; s += i + ' 0 obj\n' + obj[i] + '\nendobj\n'; }
    const x = s.length;
    s += 'xref\n0 ' + obj.length + '\n0000000000 65535 f \n' + ab.slice(1).map((n) => String(n).padStart(10, '0') + ' 00000 n \n').join('') + 'trailer\n<< /Size ' + obj.length + ' /Root 1 0 R /Info 5 0 R >>\nstartxref\n' + x + '\n%%EOF\n';
    return Uint8Array.from(s, (c) => c.charCodeAt(0));
  }
  // Blatt für Fehlende (Paket 44): nur, was die Klasse ohnehin gesehen hat. Jedes Feld ist hier einzeln aufgezählt, damit ein
  // neues Feld für Leonart nie von selbst auf dem Blatt landet. hausaufgabe: die aus dem Logbuch, sonst gilt die geplante.
  function schuelerBlatt(stunde, o) {
    const s = isO(stunde) ? stunde : {}, sp = (o || {}).sprache, ha = [(o || {}).hausaufgabe, s.hausaufgabe].find((x) => isO(x) && txt(x.text)) || {};
    const phasen = (isA(s.phasen) ? s.phasen : []).filter(isO).map((p) => ({ titel: txt(p.titel) || phasenTyp(p, sp),
      auftraege: (isA(p.auftraege) ? p.auftraege : []).filter((a) => isO(a) && txt(a.text)).map((a) => { const k = isO(a.kasten) ? kastenDaten(a.kasten, sp === 'en') : null;
        return { text: txt(a.text), vertiefung: a.ebene === 2, unterpunkte: textListe(a.unterpunkte), hilfe: k && (k.text || k.punkte.length) ? { name: k.titel || k.name, text: k.punkte.concat(k.text || []).join(' · ') } : null }; })
        // Think-Pair-Share als Folie enthält Aufträge, die sonst nirgends stehen.
        .concat(folienFolge(p).filter((f) => f.typ === 'tps').flatMap((f) => { const i = folieInhalt(f, { sprache: sp, stunde: s, phase: p }); return i.schritte.map((x, n) => ({ text: x.name + ': ' + x.text, vertiefung: false, unterpunkte: [], hilfe: n === 0 && i.sprachhilfen.length ? { name: FOLIEN_TEXTE[sp === 'en' ? 'en' : 'de'].sprachhilfen, text: i.sprachhilfen.join(' · ') } : null })); })) }))
      .filter((p) => p.auftraege.length);
    return { titel: txt(s.titel), frage: txt(s.frage), phasen, material: materialListe(s.phasen, true), hausaufgabe: txt(ha.text), bis: isDatum(ha.bis) ? ha.bis : null };
  }
  // Stundenverlauf auf möglichst zwei Seiten. Die Schrift wird in Stufen kleiner, nie unter 8 Punkt.
  // o = { stunde, reihe, fach, kurs, datum, stunden (Text), nr, gesamt, sprache, erwartung: true|false, notizen: true|false }
  // Mit schueler: true wird es das Blatt für Fehlende, dazu hausaufgabe aus dem Logbuch. Gedruckt wird dann nur schuelerBlatt().
  // Ergebnis: { daten: Uint8Array, seiten, schrift }
  function stundenPdf(o) {
    const blatt = o.schueler ? schuelerBlatt(o.stunde, o) : null, s = blatt ? { titel: blatt.titel } : o.stunde || {}, en = o.sprache === 'en', tx = (d, e) => (en ? e : d), L = 45, R = 550.28, OBEN = 797, UNTEN = 50, SPALTE = 78;
    const setze = (gr) => {
      const seiten = [[]]; let y = OBEN;
      const b = () => seiten[seiten.length - 1], neu = () => { seiten.push([]); y = OBEN; };
      const schreibe = (codes, x, g, fett, grau) => b().push((grau ? '0.3 g ' : '0 g ') + 'BT /' + (fett ? 'F2' : 'F1') + ' ' + g + ' Tf ' + x.toFixed(2) + ' ' + y.toFixed(2) + ' Td ' + pdfText(codes) + ' Tj ET');
      const linie = (yy, d) => b().push((d || 0.5) + ' w 0.6 G ' + L + ' ' + yy.toFixed(2) + ' m ' + R + ' ' + yy.toFixed(2) + ' l S');
      const hoehe = (g) => g * 1.3;
      // Absatz mit fettem Vorsatz: vor steht nur in der ersten Zeile, der Text läuft daneben weiter.
      const absatz = (text, x, k) => {
        const g = k.gr || gr, vor = k.vor ? pdfCodes(k.vor) : null, rueck = vor ? (k.rueck || pdfBreite(vor, g, true) + 4) : 0;
        pdfZeilen(text, g, R - x - rueck, k.fett).forEach((z, i) => { if (y - hoehe(g) < UNTEN) neu(); y -= hoehe(g); if (!i && vor) schreibe(vor, x, g, true); schreibe(z, x + rueck, g, k.fett, k.grau); });
      };
      const fuerSchueler = () => {
        absatz([o.fach, (o.reihe || {}).titel].filter(Boolean).join(' · '), L, { gr: gr - .5, grau: true });
        absatz(blatt.titel, L, { gr: gr + 6, fett: true });
        absatz([tx('Zum Nacharbeiten', 'To catch up on'), o.datum ? (en ? datumEn(o.datum) : datumDe(o.datum)) : ''].filter(Boolean).join(' · '), L, { gr });
        y -= 4;
        if (blatt.frage) absatz(blatt.frage, L, { vor: tx('Frage der Stunde:', "Today's question:") });
        if (blatt.material.length) absatz(blatt.material.join(' · '), L, { vor: 'Material:' });
        blatt.phasen.forEach((p) => {
          if (y - hoehe(gr) * 3 - 12 < UNTEN) neu(); else { y -= 7; linie(y); y -= 2; }
          absatz(p.titel, L, { fett: true, gr: gr + .5 });
          p.auftraege.forEach((a, j) => {
            absatz(a.text + (a.vertiefung ? tx(' (Vertiefung)', ' (extension)') : ''), L, { vor: (j + 1) + '.', rueck: 14 });
            a.unterpunkte.forEach((u) => absatz(u, L + 14, { vor: '•', rueck: 9 }));
            if (a.hilfe) absatz(a.hilfe.text, L + 14, { vor: a.hilfe.name + ':', gr: gr - .5 });
          });
        });
        if (blatt.hausaufgabe) { if (y - 30 < UNTEN) neu(); else { y -= 7; linie(y); y -= 2; } absatz(blatt.hausaufgabe + (blatt.bis ? tx(' (bis ', ' (due ') + (en ? datumEn(blatt.bis) : datumDe(blatt.bis)) + ')' : ''), L, { vor: tx('Hausaufgabe:', 'Homework:') }); }
      };
      const fuerMich = () => {
        absatz([o.fach, o.kurs, (o.reihe || {}).titel, o.nr ? tx('Stunde ', 'Lesson ') + o.nr + (o.gesamt ? tx(' von ', ' of ') + o.gesamt : '') : ''].filter(Boolean).join(' · '), L, { gr: gr - .5, grau: true });
        absatz(s.titel || '', L, { gr: gr + 6, fett: true });
        absatz([o.datum ? (en ? datumEn(o.datum) : datumDe(o.datum)) : '', o.stunden, s.minuten ? s.minuten + ' min' : ''].filter(Boolean).join(' · '), L, { gr });
        y -= 4;
        if (s.tagesziel) absatz(s.tagesziel, L, { vor: tx('Tagesziel:', "Today's goal:") });
        if (s.frage) absatz(s.frage, L, { vor: tx('Leitfrage:', 'Question:') });
        const vb = (isA(s.vorbereitung) ? s.vorbereitung : []).map((x) => x && x.text).filter(isS); if (vb.length) absatz(vb.join(' · '), L, { vor: tx('Vorbereiten:', 'Prepare:') });
        if (isO(s.aufbau) && isS(s.aufbau.text)) absatz(s.aufbau.text, L, { vor: tx('Raum:', 'Room:') });
        let zeit = 0; const x0 = L + SPALTE;
        (isA(s.phasen) ? s.phasen : []).filter(isO).forEach((p, i) => {
          const min = Number(p.minuten) || 0, k = isA(p.auftraege) ? p.auftraege.filter(isO) : [];
          if (y - hoehe(gr) * 4 - 12 < UNTEN) neu(); else { y -= 7; linie(y); y -= 2; }
          const oben = y, links = [[zeit + ' ' + tx('bis', 'to') + ' ' + (zeit + min) + ' min', true], [phasenTyp(p, o.sprache), false], [p.sozialform ? sozialformText(p.sozialform, o.sprache) : '', false]];
          links.filter((z) => z[0]).forEach(([z, fett]) => pdfZeilen(z, gr - .5, SPALTE - 6, fett).forEach((c) => { y -= hoehe(gr - .5); schreibe(c, L, gr - .5, fett); }));
          const linksUnten = y, seite = seiten.length; y = oben; zeit += min;
          absatz((i + 1) + '. ' + (p.titel || phasenTyp(p, o.sprache) || 'Phase'), x0, { fett: true, gr: gr + .5 });
          k.forEach((a, j) => {
            absatz((a.text || '') + (a.ebene === 2 ? tx(' (Vertiefung)', ' (extension)') : '') + (Number(a.minuten) > 0 ? ' (' + a.minuten + ' min)' : ''), x0, { vor: (j + 1) + '.', rueck: 14 });
            textListe(a.unterpunkte).forEach((u) => absatz(u, x0 + 14, { vor: '•', rueck: 9 }));
            if (isO(a.kasten)) { const pt = textListe(a.kasten.punkte).concat(isS(a.kasten.text) ? [a.kasten.text] : []); if (pt.length) absatz(pt.join(' · '), x0 + 14, { vor: (a.kasten.titel || tx('Hilfe', 'Help')) + ':', gr: gr - .5 }); }
            const eh = erwartung(a); if (o.erwartung !== false && eh.zeile) absatz(eh.lang || eh.zeile, x0 + 14, { vor: tx('Erwartung:', 'Expected:'), gr: gr - .5 });
          });
          const mat = materialListe([p]); if (mat.length) absatz(mat.join(' · '), x0, { vor: 'Material:' });
          if (isS(p.differenzierung)) absatz(p.differenzierung, x0, { vor: tx('Differenzierung:', 'Differentiation:') });
          if (isS(p.vertiefung)) absatz(p.vertiefung, x0, { vor: tx('Vertiefung:', 'Extension:') });
          if (o.notizen) { if (isS(p.gedanken)) absatz(p.gedanken, x0, { vor: tx('Gedanken:', 'Thoughts:') }); if (isS(p.notizPrivat)) absatz(p.notizPrivat, x0, { vor: tx('Notiz:', 'Note:') }); }
          if (seiten.length === seite) y = Math.min(y, linksUnten);
        });
        const ha = isO(s.hausaufgabe) && isS(s.hausaufgabe.text) ? s.hausaufgabe.text : '';
        if (ha || (o.notizen && isS(s.notizPrivat))) { if (y - 30 < UNTEN) neu(); else { y -= 7; linie(y); y -= 2; } }
        if (ha) absatz(ha, L, { vor: tx('Hausaufgabe:', 'Homework:') });
        if (o.notizen && isS(s.notizPrivat)) absatz(s.notizPrivat, L, { vor: tx('Notiz zur Stunde:', 'Notes on the lesson:') });
      };
      if (blatt) fuerSchueler(); else fuerMich();
      seiten.forEach((q, i) => { const c = pdfCodes((s.titel || '').slice(0, 70) + ' · ' + tx('Seite ', 'Page ') + (i + 1) + tx(' von ', ' of ') + seiten.length); q.push('0.3 g BT /F1 8 Tf ' + (R - pdfBreite(c, 8)).toFixed(2) + ' 30 Td ' + pdfText(c) + ' Tj ET'); });
      return seiten;
    };
    let gr = 10.5, seiten = setze(gr);
    while (seiten.length > 2 && gr > 8) { gr -= .5; seiten = setze(gr); }
    if (seiten.length > 2) { gr = 9; seiten = setze(gr); } // passt es ohnehin nicht, dann wenigstens gut lesbar
    return { daten: pdfDatei(seiten, s.titel || 'Stunde'), seiten: seiten.length, schrift: gr };
  }
  const dateiName = (t) => String(t || '').normalize('NFC').replace(/[\\/:*?"<>|\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 90).trim() || 'Datei';

  // ---- Sicherung (Paket 32) ------------------------------------------------------------
  // Alle Sammlungen der Datenbank als Baum. Was hier fehlt, landet nicht in der Sicherung. live/ gehört bewusst nicht dazu
  // (Stand der Tafel, Timer). Neue Sammlungen hier eintragen.
  const F_BLATT = { fassungen: {} };
  const SAMMLUNGEN = { kalender: {}, kalendereigen: {}, feiertage: {}, bausteine: F_BLATT, faecher: { fassungen: {}, lerngruppen: F_BLATT, kalenderentscheidungen: F_BLATT, termine: F_BLATT,
    laeufe: { fassungen: {}, stunden: F_BLATT }, reihen: { fassungen: {}, stunden: { fassungen: {}, varianten: {} } } } };
  function pfadBekannt(pfad) {
    const l = String(pfad).split('/'); if (l.length % 2 || !l.every((x) => /^[A-Za-z0-9_\-.~:@+]+$/.test(x) && x !== '.' && x !== '..')) return false;
    let k = SAMMLUNGEN;
    for (let i = 0; i < l.length; i += 2) { if (!Object.prototype.hasOwnProperty.call(k, l[i])) return false; k = k[l[i]]; }
    return true;
  }
  const SICHERUNG_ART = 'unterrichtsorganizer-sicherung';
  // Bilder (Paket 38): Die Folien tragen nur Kennungen (assetId). bildIds sammelt sie, bildIdsTauschen setzt nach dem Hochladen neue ein.
  const istBildId = (x) => isS(x) && /^[A-Za-z0-9_-]+$/.test(x);
  function bildIds(x, menge) {
    const m = menge || new Set();
    if (isA(x)) x.forEach((y) => bildIds(y, m)); else if (isO(x)) Object.entries(x).forEach(([k, y]) => { if (k === 'assetId') { if (istBildId(y)) m.add(y); } else bildIds(y, m); });
    return menge ? m : [...m].sort();
  }
  function bildIdsTauschen(x, karte) {
    if (isA(x)) return x.map((y) => bildIdsTauschen(y, karte));
    if (!isO(x)) return x;
    return Object.fromEntries(Object.entries(x).map(([k, y]) => [k, k === 'assetId' && isS(y) && Object.prototype.hasOwnProperty.call(karte, y) ? karte[y] : bildIdsTauschen(y, karte)]));
  }
  const BILD_TYP = /^image\/(png|jpeg|gif|webp|svg\+xml)$/;
  // bilder: { <assetId>: { typ, daten (Base64), weg } }. Eine Datei ohne Bilder sieht aus wie vor Paket 38.
  const baueSicherung = (dokumente, zeit, bilder) => ({ art: SICHERUNG_ART, version: 1, erstellt: (zeit || new Date()).toISOString(), dokumente, ...(bilder && Object.keys(bilder).length ? { bilder } : {}) });
  // Liest den Text einer Sicherungsdatei. Ergebnis: { fehler } oder { erstellt, dokumente, unbekannt: [Pfade], bilder }
  function leseSicherung(text) {
    let d; try { d = JSON.parse(text); } catch (e) { return { fehler: 'Das ist keine lesbare Sicherungsdatei.' }; }
    if (!isO(d) || d.art !== SICHERUNG_ART || !isO(d.dokumente)) return { fehler: 'Die Datei stammt nicht aus "Alles sichern".' };
    if (d.version !== 1) return { fehler: 'Die Sicherung hat ein neueres Format, das diese App nicht kennt.' };
    const dokumente = {}, unbekannt = [];
    Object.entries(d.dokumente).forEach(([p, x]) => { if (isO(x) && pfadBekannt(p)) dokumente[p] = x; else unbekannt.push(p); });
    const bilder = {};
    Object.entries(isO(d.bilder) ? d.bilder : {}).forEach(([id, b]) => { if (istBildId(id) && isO(b) && BILD_TYP.test(b.typ) && isS(b.daten) && b.daten.length % 4 === 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(b.daten)) bilder[id] = { typ: b.typ, daten: b.daten }; });
    return Object.keys(dokumente).length ? { erstellt: d.erstellt, dokumente, unbekannt, bilder } : { fehler: 'In der Sicherung steht kein Dokument.' };
  }
  // bilderNeu: Kennungen, deren Bild hier fehlt. Ein sonst gleiches Dokument mit so einem Bild steht unter nurBild.
  function vergleicheSicherung(da, sicherung, bilderNeu) {
    const neu = [], anders = [], nurBild = [], fehlt = new Set(bilderNeu || []); let gleiche = 0;
    Object.keys(sicherung).sort().forEach((p) => { if (!da[p]) neu.push(p); else if (!gleich(da[p], sicherung[p])) anders.push(p); else if (fehlt.size && bildIds(sicherung[p]).some((id) => fehlt.has(id))) nurBild.push(p); else gleiche += 1; });
    return { neu, anders, ...(bilderNeu ? { nurBild } : {}), gleich: gleiche, nurHier: Object.keys(da).filter((p) => !sicherung[p]).length };
  }

  // ---- Suche (Paket 33) ----------------------------------------------------------------
  const SUCH_ARTEN = [['stunde', 'Stunden'], ['auftrag', 'Aufträge'], ['folie', 'Folien'], ['material', 'Material'], ['logbuch', 'Logbuch'], ['termin', 'Termine'], ['reihe', 'Reihen']];
  const suchForm = (t) => String(t || '').toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const texteIn = (x, k) => (typeof x === 'string' ? (/^(assetId|id|typ|verteilung|art|vorlage|layout|farbe|symbol|symbole)$/.test(k || '') ? [] : [x]) : isA(x) ? x.flatMap((y) => texteIn(y, k)) : isO(x) ? Object.entries(x).flatMap(([n, y]) => texteIn(y, n)) : []);
  // o = { faecher, reihen, stunden, termine, eigen, lerngruppen, laeufe, logbuch }, wie die App sie hält. Ein Eintrag: { art, titel, ort, text, ziel }
  function suchIndex(o) {
    const spaeter = [], l = [], add = (art, titel, ort, text, ziel) => l.push({ art, titel: String(titel || '').trim(), ort, ziel, kopf: suchForm(titel), eigen: suchForm([titel].concat(text).filter(Boolean).join(' \n ')), alles: suchForm([titel, ort].concat(text).filter(Boolean).join(' \n ')) });
    Object.entries(o.reihen || {}).forEach(([f, rs]) => Object.entries(rs || {}).forEach(([rid, r]) => {
      const fn = ((o.faecher || {})[f] || {}).name || f, rt = r.titel || rid, sp = ((o.faecher || {})[f] || {}).sprache;
      add('reihe', rt, fn, (r.unterthemen || []).map((u) => utName(u)), { f, r: rid });
      // n: Platz in der Reihe, null heißt: Das Dokument gibt es, es steht aber nicht in der Reihe (Paket 42).
      const docs = (o.stunden || {})[f + '/' + rid] || {}, drin = stundenListe(r);
      const eineStunde = (sid, n) => {
        const s = docs[sid]; if (!s) return;
        const zg = (x) => Object.assign({ f, r: rid, s: sid }, x, n === null ? { archiv: true } : {}), platz = n === null ? 'Nicht in der Reihe' : null;
        const ort = fn + ' · ' + rt + ' · ' + (platz ? (s.titel || sid) + ' · ' + platz : (n + 1) + '. ' + (s.titel || sid));
        add('stunde', s.titel || sid, fn + ' · ' + rt + ' · ' + (platz || 'Stunde ' + (n + 1)), [s.tagesziel, s.frage, s.notizPrivat, (s.hausaufgabe || {}).text].concat((s.phasen || []).map((p) => p && p.titel)), zg());
        (s.phasen || []).filter(isO).forEach((p) => {
          (p.auftraege || []).filter(isO).forEach((a) => add('auftrag', a.text, ort, texteIn({ u: a.unterpunkte, k: a.kasten, e: a.erwartungshorizont, z: a.erwartungshorizontKurz }), zg({ p: p.id, a: a.id })));
          (p.folien || []).filter((x) => isO(x) && isO(x.inhalt)).forEach((x) => { const tt = texteIn(x.inhalt); if (tt.length) add('folie', txt(x.inhalt.titel) || tt[0], folienTypText(x.typ, sp) + ' · ' + ort, tt, zg({ p: p.id, fo: x.id })); });
          materialListe([p]).forEach((x) => add('material', x, ort, [], zg({ p: p.id })));
        });
      };
      drin.forEach(eineStunde);
      Object.keys(docs).filter((sid) => !drin.includes(sid)).sort().forEach((sid) => spaeter.push(() => eineStunde(sid, null)));
    }));
    spaeter.forEach((fn) => fn());
    // Logbuch (Paket 42): Notiz, Hausaufgabe und Merkzettel eines Tages, das Neueste zuerst.
    Object.entries(o.logbuch || {}).flatMap(([f, ls]) => Object.entries(ls || {}).flatMap(([lauf, tage]) => Object.entries(tage || {}).filter(([datum, e]) => isDatum(datum) && isO(e)).map(([datum, e]) => ({ f, lauf, datum, e }))))
      .sort((a, b) => b.datum.localeCompare(a.datum)).forEach(({ f, lauf, datum, e }) => {
        const l0 = ((o.laeufe || {})[f] || {})[lauf] || {}, g = ((o.lerngruppen || {})[f] || {})[l0.lerngruppeId], s = ((o.stunden || {})[f + '/' + l0.reiheId] || {})[e.stundeId];
        const ort = [datumDe(datum), ((o.faecher || {})[f] || {}).name || f, g ? kursName(g) : '', e.ausgefallen ? 'ausgefallen' : (s && s.titel) || e.stundeId].filter(Boolean).join(' · ');
        [['notiz', 'Notiz', e.notiz], ['ha', 'Hausaufgabe', (isO(e.hausaufgabe) ? e.hausaufgabe : {}).text], ['merk', 'Merkzettel', (isO(e.merkzettel) ? e.merkzettel : {}).text]]
          .forEach(([feld, name, t]) => { if (txt(t)) add('logbuch', t, name + ' · ' + ort, [], { f, lauf, datum, feld }); });
      });
    Object.entries(o.termine || {}).forEach(([f, ts]) => Object.entries(ts || {}).forEach(([id, d]) => add('termin', d.titel, (isDatum(d.datum) ? datumDe(d.datum) : 'ohne Datum') + ' · ' + (((o.faecher || {})[f] || {}).name || f), [d.typ, d.hinweis, d.notiz].filter(isS), { f, t: id })));
    Object.values(o.eigen || {}).forEach((k) => ((k || {}).ereignisse || []).forEach((e) => add('termin', e.titel, bereichDe(e), [e.hinweis].filter(isS), { uid: e.uid })));
    return l;
  }
  // Alle Wörter müssen vorkommen, mindestens eines im Eintrag selbst und nicht nur im Titel seiner Stunde. Treffer im Titel stehen vor Treffern im Text. Ergebnis: [ { art, name, treffer: [...] } ]
  function suche(index, begriff) {
    const w = suchForm(begriff).split(/\s+/).filter(Boolean);
    if (!w.length || w.join('').length < 2) return [];
    return SUCH_ARTEN.map(([art, name]) => ({ art, name, treffer: index.filter((x) => x.art === art && w.every((y) => x.alles.includes(y)) && w.some((y) => x.eigen.includes(y))).map((x, i) => [w.every((y) => x.kopf.includes(y)) ? 0 : 1, i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map((x) => x[2]) })).filter((g) => g.treffer.length);
  }

  // ---- Nachbereitung (Paket 23) --------------------------------------------------------
  // Was nach der Stunde zu entscheiden ist. log: Logbuch-Eintrag, stunde: Dokument der Stunde.
  // Ergebnis: { abweichungen: [ { i, ziel, alt, neu } ], offen: [ { key, text } ], notiz, etwas, dringend }
  function nachbereitung(log, stunde) {
    const l = log || {}, s = stunde || {};
    const abweichungen = (isA(l.abweichungen) ? l.abweichungen : []).map((x, i) => {
      if (!isO(x) || !isO(x.ziel) || typeof x.neu !== 'string' || x.entschieden) return null;
      const f = x.ziel.typ === 'auftrag' ? auftragZuKey(s, x.ziel.id) : null, alt = x.ziel.typ === 'tagesziel' ? s.tagesziel || '' : f ? f.a.text || '' : null;
      return alt === null || alt === x.neu ? null : { i, ziel: x.ziel, alt, neu: x.neu, phase: f ? f.p.titel || f.p.id : null };
    }).filter(Boolean);
    const offen = Object.entries(isO(l.auftraege) ? l.auftraege : {}).filter(([, st]) => st === 'offen').map(([key]) => { const f = auftragZuKey(s, key); return f ? { key, text: f.a.text || '' } : null; }).filter(Boolean);
    const notiz = isS(l.notiz) ? l.notiz.trim() : '', dran = l.abgeschlossen === true && l.nachbereitet !== true;
    return { abweichungen, offen, notiz, etwas: dran && (abweichungen.length + offen.length > 0 || !!notiz), dringend: dran && (abweichungen.length > 0 || !!notiz) };
  }
  // Schreibt die gewählten Abweichungen in den Plan. Geänderte Phasen werden neue Varianten, die alte Fassung bleibt.
  // o = { stunde, abweichungen (gewählte), notiz (Text oder ''), datum, docs, zeit }. Ergebnis wie variantenSchritte.
  function uebernehme(o) {
    const neu = mitAbweichungen(o.stunde, o.abweichungen);
    if (o.notiz) neu.notizPrivat = [neu.notizPrivat, datumDe(o.datum) + ': ' + o.notiz].filter(Boolean).join('\n\n');
    const wahl = {}, namen = {}; (neu.phasen || []).forEach((p) => { if (p) { wahl[p.id] = 'neu'; namen[p.id] = 'Nach der Stunde am ' + datumDe(o.datum); } });
    return variantenSchritte({ basis: bereinigeStunde(kopie(o.stunde)), neu: bereinigeStunde(neu), docs: o.docs, wahl, namen, zeit: o.zeit, quelle: 'Nachbereitung in der App' });
  }

  // ---- Verlaufsplan (Paket 16) --------------------------------------------------------
  // Legt alle Läufe einer Lerngruppe auf ihre Unterrichtstage.
  // o = { tage (aus tagGruppen, mit Ausfällen, sortiert), heute, laeufe: [ { id, status, start, ende, titel, liste, pos, geplant, logs } ] }
  //   liste: Stunden in Reihenfolge, pos: nächste Stunde (ab 0), geplant: Zahl der Stunden, falls liste leer ist, logs: { datum: Logbuch }
  // Vergangenes kommt aus dem Logbuch, sonst aus start und ende des Laufs. Ab heute rücken die Stunden der Reihe nach auf:
  // erst laufende, dann geplante Reihen nach Start. Eine geplante Reihe beginnt nicht vor ihrem Start.
  // Ergebnis: { tage: [ { ...tag, laufId, stunde, nr, log } ], laeufe: { id: { erster, letzter, tage, ohneTag, fertig, zuSpaet } } }
  function verlaufsplan(o) {
    const l = (o.laeufe || []).map((x) => Object.assign({ liste: [], logs: {} }, x)), info = {};
    l.forEach((x) => { info[x.id] = { erster: null, letzter: null, tage: 0, ohneTag: 0, fertig: null, zuSpaet: 0 }; });
    const nachStart = (a, b) => String(a.start || '9').localeCompare(String(b.start || '9'));
    const schlange = l.filter((x) => x.status === 'laufend').sort(nachStart).concat(l.filter((x) => x.status === 'geplant').sort(nachStart))
      .map((x) => ({ x, i: Math.max(0, x.pos || 0), rest: x.liste.length ? null : (x.geplant || 0) }));
    const fertig = (q, tag) => (q.x.liste.length ? q.i >= q.x.liste.length : q.x.ende ? tag > q.x.ende : q.rest <= 0);
    const tage = (o.tage || []).map((t) => {
      const mitLog = l.find((x) => x.logs[t.datum] && x.logs[t.datum].ausgefallen !== true) || l.find((x) => x.logs[t.datum]);
      const e = mitLog && mitLog.logs[t.datum];
      if (e && e.ausgefallen === true) return { ...t, status: 'ausfall', gruende: [isS(e.notiz) ? e.notiz : 'laut Logbuch ausgefallen'], laufId: null, stunde: null, nr: null, log: 'ausgefallen' };
      if (e) { const k = mitLog.liste.findIndex((s) => s.id === e.stundeId); return { ...t, laufId: mitLog.id, stunde: k >= 0 ? mitLog.liste[k] : { id: e.stundeId, titel: null }, nr: k >= 0 ? k + 1 : null, log: 'gelaufen' }; }
      if (t.status === 'ausfall') return { ...t, laufId: null, stunde: null, nr: null, log: null };
      if (t.datum < o.heute) {
        const x = l.filter((y) => y.status !== 'geplant' && y.start && y.start <= t.datum && (!y.ende || t.datum <= y.ende)).sort((a, b) => b.start.localeCompare(a.start))[0];
        return { ...t, laufId: x ? x.id : null, stunde: null, nr: null, log: null };
      }
      while (schlange.length && fertig(schlange[0], t.datum)) schlange.shift();
      const q = schlange[0];
      if (!q || (q.x.status === 'geplant' && q.x.start && q.x.start > t.datum)) return { ...t, laufId: null, stunde: null, nr: null, log: null };
      if (q.x.liste.length) { const s = q.x.liste[q.i]; q.i += 1; if (q.i === q.x.liste.length) info[q.x.id].fertig = t.datum; return { ...t, laufId: q.x.id, stunde: s, nr: q.i, log: null }; }
      q.rest -= 1; if (q.rest === 0 && !q.x.ende) info[q.x.id].fertig = t.datum;
      return { ...t, laufId: q.x.id, stunde: null, nr: null, log: null };
    });
    tage.forEach((t) => { const x = t.laufId && info[t.laufId]; if (!x) return; x.tage += 1; x.erster = x.erster || t.datum; x.letzter = t.datum; const y = l.find((z) => z.id === t.laufId); if (y.ende && t.datum > y.ende) x.zuSpaet += 1; });
    schlange.forEach((q) => { info[q.x.id].ohneTag = q.x.liste.length ? q.x.liste.length - q.i : 0; });
    return { tage, laeufe: info };
  }

  // Paket 47: Was der Plan für einen Lauf heißt. v: Ergebnis von verlaufsplan.
  // tage: { stundeId: { datum, gelaufen } }, eine Stunde über zwei Termine zeigt den nächsten. frei: Termine nach der letzten Stunde.
  function terminLage(v, id, heute) {
    const i = (v.laeufe || {})[id] || {}, tage = {}; let letzter = null;
    v.tage.filter((t) => t.laufId === id).forEach((t) => {
      if (t.datum >= heute || t.log) letzter = t.datum;
      if (t.stunde) tage[t.stunde.id] = { datum: t.datum, gelaufen: t.log === 'gelaufen' };
    });
    const erster = (v.tage.find((t) => t.laufId === id) || {}).datum || null;
    return { tage, erster, letzter, ohneTag: i.ohneTag || 0, zuSpaet: i.zuSpaet || 0, frei: letzter ? freieTage(v, letzter, heute).length : 0 };
  }
  const freieTage = (v, nach, heute) => v.tage.filter((t) => t.datum > nach && t.datum >= heute && !t.laufId && !t.log && t.status !== 'ausfall');
  // Erster freier Unterrichtstag, nachdem alles Geplante durch ist. null: in diesem Zeitraum keiner.
  function naechsterFreierTag(v, heute) {
    const letzter = v.tage.filter((t) => t.laufId).reduce((a, t) => (t.datum > a ? t.datum : a), '');
    return (freieTage(v, letzter, heute)[0] || {}).datum || null;
  }

  // ---- Hausaufgabe und Merkzettel (Paket 31) -----------------------------------------
  // Beides steht im Logbuch des Tages, an dem es festgehalten wurde:
  //   hausaufgabe: { text, bis?, besprochen? }, merkzettel: { text, erledigt? }  (Daten als YYYY-MM-DD)
  // Ohne bis gilt der nächste Unterrichtstag. Gerechnet wird immer neu, deshalb wandert beides bei Ausfall
  // oder neuem Stundenplan von selbst auf den nächsten Unterrichtstag.
  // Unterrichtstage: tage laut Stundenplan ohne Ausfall, dazu Tage mit gelaufener Stunde im Logbuch,
  // ohne Tage, die nur als ausgefallen im Logbuch stehen.
  function unterrichtstage(tage, eintraege, dazu) {
    const da = new Set((tage || []).filter((t) => t.status !== 'ausfall').map((t) => t.datum)), l = (eintraege || []).filter(isO);
    l.forEach((e) => { if (e.ausgefallen === true) da.delete(e.datum); });
    l.forEach((e) => { if (e.ausgefallen !== true && e.stundeId) da.add(e.datum); });
    if (dazu) da.add(dazu);
    return [...da].sort();
  }
  function faelligAm(datum, bis, utage) {
    const ab = isDatum(bis) && bis > datum ? bis : plusTage(datum, 1);
    return utage.find((x) => x >= ab) || null;
  }
  // Was in der Stunde am Stichtag ansteht. o = { eintraege (alle Läufe der Gruppe, je mit laufId), utage, stichtag, heute, genau }
  // Offenes bleibt stehen, bis es abgehakt ist. Heute Abgehaktes bleibt für heute sichtbar.
  // genau: nur was genau an diesem Tag fällig war, auch Abgehaktes (für vergangene Tage).
  function mitgebracht(o) {
    const out = [];
    (o.eintraege || []).filter((e) => isO(e) && isDatum(e.datum) && e.datum < o.stichtag).forEach((e) => {
      [['hausaufgabe', 'besprochen'], ['merkzettel', 'erledigt']].forEach(([art, haken]) => {
        const x = e[art]; if (!isO(x) || !isS(x.text)) return;
        const faellig = faelligAm(e.datum, art === 'hausaufgabe' ? x.bis : null, o.utage), fertig = x[haken] || null;
        if (!faellig || (o.genau ? faellig !== o.stichtag : faellig > o.stichtag || (fertig && fertig < (o.heute || o.stichtag)))) return;
        out.push({ art, haken, laufId: e.laufId, datum: e.datum, text: x.text, faellig, fertig });
      });
    });
    return out.sort((a, b) => a.art.localeCompare(b.art) || a.datum.localeCompare(b.datum));
  }
  // Setzt beide Texte in ein Logbuchdokument. Leer heißt weg, ein vorhandener Haken bleibt. Fehlt eine Angabe, bleibt das Feld.
  function setzeMitnahme(doc, o) {
    const n = kopie(doc || {});
    if (o.hausaufgabe !== undefined) {
      const t = txt((o.hausaufgabe || {}).text), bis = (o.hausaufgabe || {}).bis;
      if (!t) delete n.hausaufgabe;
      else { n.hausaufgabe = Object.assign({}, n.hausaufgabe, { text: t }); if (isDatum(bis)) n.hausaufgabe.bis = bis; else delete n.hausaufgabe.bis; }
    }
    if (o.merkzettel !== undefined) {
      const t = txt(o.merkzettel);
      if (!t) delete n.merkzettel; else n.merkzettel = Object.assign({}, n.merkzettel, { text: t });
    }
    return n;
  }

  // Anzeigename einer Lerngruppe. Oberstufe (ab Jahrgang 11): "Leistungskurs 11" oder "Grundkurs 11",
  // das Fach steht ohnehin darüber. Sonst der gespeicherte Name.
  function kursName(lg) {
    const n = String((lg && lg.name) || '');
    const jg = Number(lg && lg.jahrgang);
    if (jg >= 11) {
      if (/leistungskurs|\blk\b/i.test(n)) return 'Leistungskurs ' + jg;
      if (/grundkurs|\bgk\b/i.test(n)) return 'Grundkurs ' + jg;
    }
    return n;
  }

  // Fristen ab heute: Termine aus den Projekten und der nächste Ferienbeginn aus dem Kalender.
  // termine: [{ fach, id, d }], ereignisse: Kalenderereignisse. Ergebnis nach Datum sortiert, mit Resttagen.
  function fristen(termine, ereignisse, heute) {
    const l = [];
    (termine || []).forEach((t) => {
      if (!t.d || !isDatum(t.d.datum) || t.d.datum < heute) return;
      l.push({ art: 'termin', typ: t.d.typ, titel: t.d.titel, datum: t.d.datum, fach: t.fach, lerngruppeId: t.d.lerngruppeId, id: t.id });
    });
    const ferien = (ereignisse || []).filter((e) => e.art === 'ferien' && isDatum(e.von) && e.von > heute).sort((a, b) => a.von.localeCompare(b.von))[0];
    if (ferien) l.push({ art: 'ferien', typ: 'ferien', titel: ferien.titel, datum: ferien.von, bis: ferien.bis });
    return l.map((x) => ({ ...x, tage: tageZwischen(heute, x.datum) })).sort((a, b) => a.datum.localeCompare(b.datum));
  }

  // ---- Katalog -------------------------------------------------------------------

  const REIFEN = ['skizze', 'rahmen', 'voll'];
  const REIFE_TEXT = { skizze: 'Idee', rahmen: 'Gegliedert', voll: 'Ausgearbeitet' };

  // Gespeicherte Reife, sonst abgeleitet: ohne Unterthemen Skizze, mit Unterthemen Rahmen.
  function reifeVon(r) {
    if (r && REIFEN.includes(r.reife)) return r.reife;
    return r && isA(r.unterthemen) && r.unterthemen.length ? 'rahmen' : 'skizze';
  }

  // Wie viele der gelisteten Stunden haben ein Dokument mit mindestens einer Phase?
  function ausgearbeitet(reihe, stunden) {
    const ids = (reihe && isA(reihe.stunden)) ? reihe.stunden : [];
    const fertig = ids.filter((id) => stunden && stunden[id] && isA(stunden[id].phasen) && stunden[id].phasen.length > 0).length;
    return { gelistet: ids.length, fertig };
  }

  // Paket 47: Stunden, die nur leere Phasen haben, also noch nicht ausgearbeitet sind: kein Auftrag, keine eigene Folie.
  function nurPhasen(reihe, stunden) {
    const voll = (p) => isO(p) && ((isA(p.auftraege) && p.auftraege.some((a) => a && isS(a.text))) || (isA(p.folien) && p.folien.some((f) => f && f.typ !== 'aufgaben')));
    return (reihe && isA(reihe.stunden) ? reihe.stunden : []).filter((id) => { const p = ((stunden || {})[id] || {}).phasen; return isA(p) && p.length > 0 && !p.some(voll); }).length;
  }

  // Filtert Katalogeinträge ({ fach, jahrgang }) nach Fach und Jahrgang. null oder leer heißt alle.
  function katalogFilter(liste, f) {
    f = f || {};
    return liste.filter((x) => (!f.fach || x.fach === f.fach) && (f.jahrgang === null || f.jahrgang === undefined || f.jahrgang === '' || String(x.jahrgang) === String(f.jahrgang)));
  }

  // Jahrgänge der Einträge, aufsteigend (Zahlen vor Text).
  function jahrgaenge(liste) {
    return [...new Set(liste.map((x) => String(x.jahrgang === undefined ? '' : x.jahrgang)).filter((x) => x !== ''))]
      .sort((a, b) => (Number(a) - Number(b)) || a.localeCompare(b));
  }

  // Kurzer Dokumentname aus dem Titel: Kleinbuchstaben, Umlaute aufgelöst, nur a-z 0-9 und Bindestrich.
  // Kollidiert er mit einer vorhandenen ID, kommt -2, -3 ... dazu.
  function reiheId(titel, belegt) {
    let b = String(titel || '').toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/, '') || 'reihe';
    let id = b, n = 2;
    while (belegt && belegt.has(id)) id = b + '-' + (n++);
    return id;
  }

  const jahrgangWert = (j) => (Number.isFinite(Number(j)) && String(j).trim() !== '' ? Number(j) : String(j === undefined ? '' : j).trim());
  // Neue Reihe als Skizze, so wie die App sie anlegt (Unterthemen und Stunden kommen später aus dem Projekt oder dem Editor).
  function neueReihe(titel, jahrgang, heute) {
    return {
      schemaVersion: 2, titel: String(titel).trim(), jahrgang: jahrgangWert(jahrgang),
      ziele: [], unterthemen: [], stunden: [], reife: 'skizze', stand: heute, quelle: 'Katalog der App',
    };
  }

  function datumDe(iso) { const [y, m, d] = iso.split('-'); return d + '.' + m + '.' + y; }

  function bereichDe(e) {
    return e.von === e.bis ? datumDe(e.von) : datumDe(e.von) + ' bis ' + datumDe(e.bis);
  }

  function datumEn(iso) {
    const mon = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const [y, m, d] = iso.split('-').map(Number);
    const suffix = d % 100 >= 11 && d % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' }[d % 10] || 'th');
    return mon[m - 1] + ' ' + d + suffix + ', ' + y;
  }

  // Phasenarten für die Stundenkarten. Das Feld phasentyp setzt das Fachprojekt, die App rät nicht.
  const PHASENTYPEN = [
    { id: 'einstieg', text: 'Einstieg', en: 'Lead-in' }, { id: 'erarbeitung', text: 'Erarbeitung', en: 'Work phase' }, { id: 'diskussion', text: 'Diskussion', en: 'Discussion' }, { id: 'sicherung', text: 'Sicherung', en: 'Consolidation' },
    { id: 'vertiefung', text: 'Vertiefung', en: 'Extension' }, { id: 'transfer', text: 'Transfer', en: 'Transfer' }, { id: 'abschluss', text: 'Abschluss', en: 'Closing' },
  ];
  // Unterpunkte eines Auftrags: Zählweise je Auftrag. Ohne Angabe gilt abc.
  const STILE = [{ id: 'abc', text: 'a) b) c)' }, { id: 'num', text: '1. 2. 3.' }, { id: 'punkt', text: 'Bullet Points' }];
  function phasenTyp(p, sprache) {
    const t = PHASENTYPEN.find((x) => p && x.id === p.phasentyp);
    return t ? (sprache === 'en' ? t.en : t.text) : '';
  }
  // Erwartungshorizont in einer Zeile (Paket 13): Kurzfassung, sonst der Langtext. lang nur, wenn er mehr sagt.
  function erwartung(a) {
    const lang = isO(a) && typeof a.erwartungshorizont === 'string' ? a.erwartungshorizont.trim() : '';
    const kurz = isO(a) && typeof a.erwartungshorizontKurz === 'string' ? a.erwartungshorizontKurz.trim() : '';
    return { zeile: kurz || lang, lang: kurz && lang && lang !== kurz ? lang : '', gekuerzt: !kurz && lang.length > 0 };
  }
  // Minuten je Sozialform in der Reihenfolge des ersten Auftretens.
  function sozialSumme(phasen) {
    const m = new Map();
    (phasen || []).forEach((p) => { const k = (p && p.sozialform) || 'ohne Angabe'; m.set(k, (m.get(k) || 0) + (Number(p && p.minuten) || 0)); });
    return [...m].map(([sozialform, minuten]) => ({ sozialform, minuten }));
  }
  // Ein Material als Zeile: Text bleibt Text. Mit Feldern: Titel (Dateiname, Lizenz). ohneDatei für das Blatt der Schüler.
  function materialZeile(x, ohneDatei) {
    if (typeof x === 'string') return x.trim() ? x : '';
    if (!isO(x) || !txt(x.titel)) return '';
    const mehr = [ohneDatei ? '' : txt(x.datei), txt(x.lizenz)].filter(Boolean).join(', ');
    return txt(x.titel) + (mehr ? ' (' + mehr + ')' : '');
  }
  // Material aller Phasen, ohne Doppelte.
  function materialListe(phasen, ohneDatei) {
    const seen = new Set(), out = [];
    (phasen || []).forEach((p) => (Array.isArray(p && p.material) ? p.material : []).forEach((y) => { const x = materialZeile(y, ohneDatei); if (x && !seen.has(x)) { seen.add(x); out.push(x); } }));
    return out;
  }
  // Alte Textzeile in Felder. Steht am Ende eine Klammer mit einer Lizenz oder Quelle, kommt sie in das Feld Lizenz. Sonst bleibt der Text ganz.
  function materialAusText(s) {
    const m = /^(.*\S)\s*\(([^()]+)\)\s*$/.exec(String(s || '')), lizenz = m && /\bCC\b|©|creative commons|lizenz|licen[cs]e|gemeinfrei|public domain|urheber|copyright|pixabay|wikimedia|\bquelle\b|\bsource\b/i.test(m[2]);
    return lizenz ? { titel: m[1].trim(), lizenz: m[2].trim() } : { titel: String(s || '').trim() };
  }

  // ---- Editor (Paket 6) -----------------------------------------------------------

  const kopie = (v) => JSON.parse(JSON.stringify(v));
  // Verschiebt ein Element innerhalb einer Liste. `nach` ist der Index in der Liste ohne das Element.
  function verschiebe(liste, von, nach) {
    const l = liste.slice();
    if (von < 0 || von >= l.length) return l;
    const [x] = l.splice(von, 1);
    l.splice(Math.max(0, Math.min(nach, l.length)), 0, x);
    return l;
  }
  // Freie ID mit Präfix: p1, p2 ... oder a1, a2 ... (nie eine belegte, auch keine größere Lücke füllen).
  // Übernimmt eine führende Null, wenn die vorhandenen IDs sie haben (u01, u02 -> u03).
  function neueId(prefix, belegt) {
    let n = 0, breite = 1;
    for (const id of belegt) { const m = new RegExp('^' + prefix + '(\\d+)$').exec(id); if (m) { n = Math.max(n, Number(m[1])); if (m[1].startsWith('0')) breite = Math.max(breite, m[1].length); } }
    const mach = (k) => prefix + String(k).padStart(breite, '0');
    let id = mach(n + 1);
    while (belegt.has(id)) id = mach(++n + 1);
    return id;
  }
  // Name eines Unterthemas in der Oberfläche: die Leitfrage, sonst der Titel.
  const utName = (u) => (u && ((typeof u.leitfrage === 'string' && u.leitfrage.trim()) || u.titel || u.id)) || '';
  // Neues Unterthema mit freier ID (aktive und archivierte zählen als vergeben).
  function neuesUnterthema(reihe) {
    const belegt = new Set([...(reihe.unterthemen || []), ...(reihe.unterthemenArchiv || [])].map((u) => u && u.id).filter(Boolean));
    return { id: neueId('u', belegt), leitfrage: '', titel: '', kurzname: '', ziele: [] };
  }
  // Bereinigt die Unterthemen einer Reihe aus Formularfeldern. Leere Leitfrage oder Titel fallen weg.
  function bereinigeUnterthemen(liste) {
    return (liste || []).map((u) => {
      const n = kopie(u);
      ['leitfrage', 'titel', 'kurzname'].forEach((k) => { if (typeof n[k] === 'string') { n[k] = n[k].trim(); if (!n[k] && k !== 'kurzname') delete n[k]; } });
      return n;
    });
  }
  // ---- Advance Organizer (Paket 26, Teil C) ------------------------------------------
  // reihe.advanceOrganizer = { leitfrage?, stationen: [ "Text" | { text, unterthemaId } ], ziele[], kompetenzen?[] }
  // Station als Text: die App sucht das Unterthema über Kurzname, Titel oder Leitfrage (gleicher Text, Groß- und
  // Kleinschreibung egal). Als Objekt gilt unterthemaId, auch leer ("" heißt: bewusst keinem Unterthema zugeordnet).
  const normName = (v) => txt(v).toLowerCase();
  function aoStationen(reihe) {
    const r = isO(reihe) ? reihe : {}, ao = isO(r.advanceOrganizer) ? r.advanceOrganizer : {};
    const uts = (isA(r.unterthemen) ? r.unterthemen : []).filter((u) => isO(u) && isS(u.id));
    return (isA(ao.stationen) ? ao.stationen : []).map((x) => {
      if (typeof x === 'string') {
        const n = normName(x);
        const u = n ? uts.find((z) => [z.kurzname, z.titel, z.leitfrage].some((v) => normName(v) === n)) : null;
        return { text: txt(x), unterthemaId: u ? u.id : '', automatisch: true };
      }
      if (isO(x)) return { text: txt(x.text), unterthemaId: isS(x.unterthemaId) && uts.some((u) => u.id === x.unterthemaId) ? x.unterthemaId : '', automatisch: false };
      return null;
    }).filter((x) => x && x.text);
  }
  // Aus Formularfeldern: Leerzeichen weg, leere Stationen, Ziele und Kompetenzen fallen weg. Eine Station ohne
  // Feld unterthemaId bleibt (oder wird) Text, damit Fachprojekte die gewohnte Form lesen.
  function bereinigeAo(ao) {
    if (!isO(ao)) return ao;
    const n = kopie(ao);
    if (typeof n.leitfrage === 'string') { n.leitfrage = n.leitfrage.trim(); if (!n.leitfrage) delete n.leitfrage; }
    if (isA(n.stationen)) n.stationen = n.stationen.map((x) => {
      if (typeof x === 'string') return x.trim();
      if (!isO(x)) return x;
      const t = typeof x.text === 'string' ? x.text.trim() : x.text;
      if (!('unterthemaId' in x) && Object.keys(x).every((k) => k === 'text')) return t;
      return Object.assign({}, x, { text: t, unterthemaId: typeof x.unterthemaId === 'string' ? x.unterthemaId.trim() : '' });
    }).filter((x) => (typeof x === 'string' ? x !== '' : !isO(x) || x.text !== ''));
    ['ziele', 'kompetenzen'].forEach((k) => { if (isA(n[k])) n[k] = n[k].map((x) => (typeof x === 'string' ? x.trim() : x)).filter((x) => x !== ''); });
    if (isA(n.kompetenzen) && !n.kompetenzen.length) delete n.kompetenzen;
    return n;
  }
  // Reihe aus dem Editor: Unterthemen und Advance Organizer bereinigt (Vergleich und Speichern).
  function bereinigeReihe(d) {
    const n = Object.assign({}, d, { unterthemen: bereinigeUnterthemen(d.unterthemen) });
    if (n.advanceOrganizer !== undefined) n.advanceOrganizer = bereinigeAo(n.advanceOrganizer);
    return n;
  }
  // Neuer Advance Organizer: Leitfrage der Reihe, je Unterthema eine Station (Kurzname) mit Zuordnung.
  function aoAusUnterthemen(reihe) {
    const r = isO(reihe) ? reihe : {};
    return { leitfrage: txt(r.leitfrage), stationen: (isA(r.unterthemen) ? r.unterthemen : []).filter((u) => isO(u) && isS(u.id))
      .map((u) => ({ text: txt(u.kurzname) || utName(u), unterthemaId: u.id })), ziele: isA(r.ziele) ? r.ziele.filter(isS) : [] };
  }

  // ---- Phase holen (Paket 26, Teil B) ------------------------------------------------
  // Kopie einer Phase aus einer anderen Stunde (auch einer anderen Reihe desselben Fachs) in die Stunde s.
  // Neue IDs für Phase, Aufträge und Folien (die Aufgabenfolie behält "aufgaben"). Variante, Archiv-Spuren und
  // ein Unterthema, das es in der Zielreihe nicht gibt, fallen weg. o = { extraPhasenIds, extraAuftragIds, utIds, index, herkunft }
  // herkunft (aus herkunftVon) kommt an die Kopie. Ohne Angabe hat sie keine, auch wenn die Vorlage selbst geholt war.
  function phaseHolen(s, phase, o) {
    const opt = o || {}, n = kopie(s || {});
    n.phasen = isA(n.phasen) ? n.phasen : [];
    const p = phaseInhalt(phase); delete p.herkunft; if (isO(opt.herkunft)) p.herkunft = kopie(opt.herkunft);
    const pBelegt = phasenIds(n); (opt.extraPhasenIds || []).forEach((id) => pBelegt.add(id));
    p.id = neueId('p', pBelegt);
    const aBelegt = auftragIds(n, opt.extraAuftragIds);
    p.auftraege = (isA(p.auftraege) ? p.auftraege : []).filter(isO).map((a) => { const id = neueId('a', aBelegt); aBelegt.add(id); return Object.assign(a, { id }); });
    const fBelegt = new Set(n.phasen.flatMap((x) => (isO(x) && isA(x.folien) ? x.folien : []).map((f) => f && f.id)));
    if (isA(p.folien)) p.folien = p.folien.filter(isO).map((f) => { if (f.id === AUFGABEN_ID) return f; const id = neueId('f', fBelegt); fBelegt.add(id); return Object.assign(f, { id }); });
    if (p.unterthemaId !== undefined && !(opt.utIds || []).includes(p.unterthemaId)) delete p.unterthemaId;
    const i = isN(opt.index) && opt.index >= 0 && opt.index <= n.phasen.length ? opt.index : n.phasen.length;
    n.phasen.splice(i, 0, p);
    return { stunde: n, phaseId: p.id };
  }
  // Phasen, die sich holen lassen: alle Stunden aller Reihen des Fachs außer der Stunde selbst, Reihe für Reihe.
  // o = { reihen: { reiheId: reihe }, stunden: { reiheId: { sid: stunde } }, reiheId, sid, sprache }
  function phasenQuellen(o) {
    const out = [];
    const ids = Object.keys(o.reihen || {});
    ids.sort((a, b) => (a === o.reiheId ? -1 : b === o.reiheId ? 1 : txt((o.reihen[a] || {}).titel).localeCompare(txt((o.reihen[b] || {}).titel))));
    ids.forEach((rid) => {
      const r = o.reihen[rid] || {}, st = (o.stunden || {})[rid] || {};
      const reihenfolge = (isA(r.stunden) ? r.stunden : []).concat(Object.keys(st).filter((k) => !(r.stunden || []).includes(k)));
      const stunden = reihenfolge.map((sid, i) => {
        if (rid === o.reiheId && sid === o.sid) return null;
        const s = st[sid]; if (!isO(s)) return null;
        const phasen = (isA(s.phasen) ? s.phasen : []).filter((p) => isO(p) && isS(p.id)).map((p, k) => ({ nr: k + 1, phase: p,
          name: phasenName(p, k, o.sprache), titel: txt(p.titel), minuten: isN(p.minuten) ? p.minuten : null,
          auftraege: (isA(p.auftraege) ? p.auftraege : []).filter((a) => isO(a) && txt(a.text)).map((a) => txt(a.text)),
          folien: folienFolge(p).map((f) => folienTypText(f.typ, 'de')) }));
        return phasen.length ? { sid, nr: i + 1, titel: (txt(s.titel) || sid) + (isA(r.stunden) && r.stunden.length && !r.stunden.includes(sid) ? ' (Archiv)' : ''), phasen } : null;
      }).filter(Boolean);
      if (stunden.length) out.push({ reiheId: rid, titel: txt(r.titel) || rid, stunden });
    });
    return out;
  }

  // Aktive und archivierte Phasen zählen als vergeben, bei Aufträgen auch die aus Varianten (extra).
  const allePhasen = (s) => [...(s.phasen || []), ...(isA(s.phasenArchiv) ? s.phasenArchiv : [])];
  function phasenIds(s) { return new Set(allePhasen(s).map((p) => p && p.id).filter(Boolean)); }
  function auftragIds(s, extra) {
    const ids = new Set(allePhasen(s).flatMap((p) => ((p && p.auftraege) || []).map((a) => a && a.id)).filter(Boolean));
    (extra || []).forEach((id) => ids.add(id));
    return ids;
  }
  function neuePhase(s) {
    return { id: neueId('p', phasenIds(s)), titel: '', sozialform: '', minuten: 10, auftraege: [], folien: [] };
  }
  function neuerAuftrag(s, extra) {
    return { id: neueId('a', auftragIds(s, extra)), text: '', ebene: 1, symbole: [], erwartungshorizont: '' };
  }
  // Verschiebt einen Auftrag, auch in eine andere Phase. Gibt eine neue Stunde zurück.
  function verschiebeAuftrag(s, vonPhase, vonIdx, nachPhase, nachIdx) {
    const n = kopie(s);
    const qp = n.phasen.find((p) => p.id === vonPhase), zp = n.phasen.find((p) => p.id === nachPhase);
    if (!qp || !zp || !qp.auftraege[vonIdx]) return n;
    const [a] = qp.auftraege.splice(vonIdx, 1);
    zp.auftraege = zp.auftraege || [];
    zp.auftraege.splice(Math.max(0, Math.min(nachIdx, zp.auftraege.length)), 0, a);
    return n;
  }
  // Neue Reihenfolge der Stunden aus den Listen je Unterthema. Stunden, die keinem Unterthema
  // zugeordnet sind (Dokument fehlt, Unterthema unbekannt), behalten ihren Platz relativ zum Ende.
  function ordneStunden(reihe, listen) {
    const inListen = new Set(listen.flatMap((l) => l.ids));
    const rest = (reihe.stunden || []).filter((id) => !inListen.has(id));
    return listen.flatMap((l) => l.ids).concat(rest);
  }
  // Kennung einer gesicherten Fassung aus dem Zeitpunkt, sortierbar: 2026-12-12T10-15-30-123Z
  function fassungsId(d) { return (d || new Date()).toISOString().replace(/[:.]/g, '-'); }
  function fassung(alt, grund, d) {
    return { schemaVersion: 2, gesichert: (d || new Date()).toISOString(), grund: grund || 'Editor der App', dokument: kopie(alt) };
  }
  // Bringt Eingaben aus Formularfeldern in die Form des Datenmodells. Unbekannte Felder bleiben.
  function bereinigeStunde(s) {
    const n = kopie(s);
    const zahl = (v) => { const x = Number(String(v).replace(',', '.')); return Number.isFinite(x) ? x : v; };
    if (n.minuten !== undefined) n.minuten = zahl(n.minuten);
    ['titel', 'tagesziel', 'frage'].forEach((k) => { if (typeof n[k] === 'string') n[k] = n[k].trim(); });
    if (n.frage === '') delete n.frage;
    (n.phasen || []).forEach((p) => {
      if (p.minuten !== undefined) p.minuten = zahl(p.minuten);
      ['titel', 'sozialform'].forEach((k) => { if (typeof p[k] === 'string') p[k] = p[k].trim(); });
      if (p.phasentyp === '') delete p.phasentyp;
      if (p.sozialform === '') delete p.sozialform;
      if (p.ohneFolie !== true) delete p.ohneFolie;
      if (!SCHRITTWEISE.includes(p.schrittweise)) delete p.schrittweise;
      if (Array.isArray(p.folien)) p.folien.forEach((f) => { if (f && f.aus !== true) delete f.aus; });
      ['differenzierung', 'vertiefung', 'gedanken', 'notizPrivat'].forEach((k) => { if (typeof p[k] === 'string' && !p[k].trim()) delete p[k]; });
      if (Array.isArray(p.material)) p.material = p.material.map((x) => {
        if (typeof x === 'string') return x.trim(); if (!isO(x)) return x;
        const y = Object.assign({}, x); ['titel', 'lizenz', 'datei'].forEach((k) => { if (typeof y[k] === 'string') { y[k] = y[k].trim(); if (!y[k]) delete y[k]; } });
        return Object.keys(y).length ? y : '';
      }).filter((x) => x !== '');
      if (Array.isArray(p.folien)) p.folien.forEach((f) => {
        const i = f && f.inhalt; if (!i || typeof i !== 'object') return;
        ['titel', 'untertitel', 'text', 'mitte'].forEach((k) => { if (typeof i[k] === 'string') i[k] = i[k].trim(); });
        if (i.titel === '') delete i.titel;
        if (Array.isArray(i.punkte)) { i.punkte = i.punkte.map((x) => typeof x === 'string' ? x.trim() : x).filter((x) => x !== ''); if (!i.punkte.length) delete i.punkte; }
        if (Array.isArray(i.aeste)) i.aeste.forEach((a) => { if (a && typeof a.text === 'string') a.text = a.text.trim(); if (a && Array.isArray(a.punkte)) { a.punkte = a.punkte.map((x) => typeof x === 'string' ? x.trim() : x).filter((x) => x !== ''); if (!a.punkte.length) delete a.punkte; } });
        ['karten', 'boxen'].forEach((k) => { if (Array.isArray(i[k])) i[k].forEach((b) => { if (!b || typeof b !== 'object') return;
          ['name', 'titel', 'text'].forEach((x) => { if (typeof b[x] === 'string') b[x] = b[x].trim(); if (b[x] === '' && x !== 'text') delete b[x]; });
          if (Array.isArray(b.punkte)) { b.punkte = b.punkte.map((x) => typeof x === 'string' ? x.trim() : x).filter((x) => x !== ''); if (!b.punkte.length) delete b.punkte; } }); });
        if (f.typ === 'tps' && Array.isArray(i.schritte)) i.schritte.forEach((x) => { if (!x || typeof x !== 'object') return;
          ['name', 'text', 'sozialform'].forEach((q) => { if (typeof x[q] === 'string') x[q] = x[q].trim(); if (x[q] === '' && q !== 'text') delete x[q]; });
          if (x.minuten === '' || x.minuten === null) delete x.minuten; else if (x.minuten !== undefined) x.minuten = zahl(x.minuten); });
        if (f.typ === 'tps' && Array.isArray(i.sprachhilfen)) { i.sprachhilfen = i.sprachhilfen.map((x) => typeof x === 'string' ? x.trim() : x).filter((x) => x !== ''); if (!i.sprachhilfen.length) delete i.sprachhilfen; }
        if (Array.isArray(i.zeilen) && f.typ === 'exit') i.zeilen.forEach((z) => { if (z && typeof z.text === 'string') z.text = z.text.trim(); });
        if (Array.isArray(i.kopf)) i.kopf = i.kopf.map((x) => typeof x === 'string' ? x.trim() : x);
        if (Array.isArray(i.zeilen) && f.typ === 'tabelle') i.zeilen = i.zeilen.map((z) => Array.isArray(z) ? z.map((x) => typeof x === 'string' ? x.trim() : x) : z);
      });
      (p.auftraege || []).forEach((a) => {
        if (typeof a.text === 'string') a.text = a.text.trim();
        if (typeof a.erwartungshorizont === 'string') a.erwartungshorizont = a.erwartungshorizont.trim();
        if (typeof a.erwartungshorizontKurz === 'string') { a.erwartungshorizontKurz = a.erwartungshorizontKurz.trim(); if (!a.erwartungshorizontKurz) delete a.erwartungshorizontKurz; }
        a.ebene = Number(a.ebene) === 2 ? 2 : 1;
        if (Array.isArray(a.unterpunkte)) {
          a.unterpunkte = a.unterpunkte.map((x) => typeof x === 'string' ? x.trim() : x).filter((x) => x !== '');
          if (!a.unterpunkte.length) delete a.unterpunkte;
        }
        if (a.stil === '') delete a.stil;
        if (a.minuten === '' || a.minuten === null) delete a.minuten; else if (a.minuten !== undefined) a.minuten = zahl(a.minuten);
        if (typeof a.sozialform === 'string') { a.sozialform = a.sozialform.trim(); if (!a.sozialform) delete a.sozialform; }
        if (a.kasten && typeof a.kasten === 'object') {
          ['titel', 'text'].forEach((k) => { if (typeof a.kasten[k] === 'string') a.kasten[k] = a.kasten[k].trim(); });
          if (a.kasten.titel === '') delete a.kasten.titel;
          if (Array.isArray(a.kasten.punkte)) { a.kasten.punkte = a.kasten.punkte.map((x) => typeof x === 'string' ? x.trim() : x).filter((x) => x !== ''); if (!a.kasten.punkte.length) delete a.kasten.punkte; }
          if (!a.kasten.text && !a.kasten.punkte) delete a.kasten;
        }
      });
    });
    return bereinigePlanung(n);
  }
  // Summe der Phasenminuten.
  const phasenMinuten = (s) => (s.phasen || []).reduce((x, p) => x + (Number(p && p.minuten) || 0), 0);
  // Vergleich unabhängig von der Reihenfolge der Schlüssel (Datenbank und Entwurf können sie verschieden liefern).
  function stabil(v) {
    if (Array.isArray(v)) return '[' + v.map(stabil).join(',') + ']';
    if (v && typeof v === 'object') return '{' + Object.keys(v).sort().filter((k) => v[k] !== undefined).map((k) => JSON.stringify(k) + ':' + stabil(v[k])).join(',') + '}';
    return JSON.stringify(v === undefined ? null : v);
  }
  const gleich = (a, b) => stabil(a) === stabil(b);
  // Fehler der neuen Fassung, die es in der alten nicht (oder seltener) gab. Gezählt wird je Meldungstext.
  function neueFehler(alt, neu, ctx, pruef) {
    const pf = pruef || ((d, c) => pruefeStunde(d, c));
    const vor = pruef ? (d) => d : bereinigeStunde;
    const zaehl = new Map();
    if (alt) pf(vor(alt), ctx).filter((m) => m.level === 'fehler').forEach((m) => { const k = m.pfad + ' ' + m.text; zaehl.set(k, (zaehl.get(k) || 0) + 1); });
    return pf(neu, ctx).filter((m) => m.level === 'fehler').filter((m) => {
      const k = m.pfad + ' ' + m.text, n = zaehl.get(k) || 0;
      if (n > 0) { zaehl.set(k, n - 1); return false; }
      return true;
    });
  }
  // Meldungspfad aus pruefeStunde in Worte: phasen[1].auftraege[0].text -> Phase 2, Auftrag 1, Text
  function pfadText(pfad) {
    const namen = { titel: 'Titel', text: 'Text', minuten: 'Minuten', sozialform: 'Sozialform', erwartungshorizont: 'Erwartungshorizont', tagesziel: 'Tagesziel', unterthemaId: 'Unterthema', kurzname: 'Kurzname', leitfrage: 'Leitfrage', id: 'Kennung', ebene: 'Ebene', phasentyp: 'Phasenart', material: 'Material', inhalt: 'Inhalt', kopf: 'Kopfzeile', zeilen: 'Zeilen', aeste: 'Äste', mitte: 'Mitte', punkte: 'Punkte', varianten: 'Varianten', phasenArchiv: 'Archiv' };
    return String(pfad).split('.').map((teil) => {
      const m = /^(phasen|auftraege|unterthemen|folien)\[(\d+)\]$/.exec(teil);
      if (m) return ({ phasen: 'Phase ', auftraege: 'Auftrag ', unterthemen: 'Unterthema ', folien: 'Folie ' })[m[1]] + (Number(m[2]) + 1);
      return namen[teil] || (teil === 'phasen' ? 'Phasen' : teil);
    }).join(', ');
  }


  // ---- Baukasten: Varianten je Phase (Paket 4b) -------------------------------------
  // Ein Platz ist eine Phase der Stunde (ihre ID). Die Stunde trägt den Inhalt der aktiven Variante,
  // alle Varianten liegen als eigene Dokumente daneben. Ohne Feld variante ist die Phase v1.
  const varianteVon = (p) => (p && isS(p.variante) ? p.variante : 'v1');
  const variantenDocId = (phaseId, v) => phaseId + '-' + v;
  const vNr = (v) => Number(String(v).slice(1)) || 0;
  function phaseInhalt(p) { const n = kopie(p || {}); delete n.variante; return n; }
  function bereinigePhase(p) { return bereinigeStunde({ phasen: [phaseInhalt(p)] }).phasen[0]; }
  const gleichePhase = (a, b) => gleich(bereinigePhase(a), bereinigePhase(b));
  function variantenDoc(phase, variante, o) {
    const d = { schemaVersion: 2, phaseId: phase.id, variante, erstellt: (o.zeit || new Date()).toISOString(), quelle: o.quelle || 'Editor der App', phase: bereinigePhase(phase) };
    if (isS(o.name)) d.name = o.name.trim();
    return d;
  }
  // Varianten eines Platzes, neueste zuerst. Die aktive ist dabei, auch wenn sie noch kein Dokument hat.
  function variantenListe(phase, docs) {
    const eigene = (docs || []).filter((d) => d && d.phaseId === phase.id);
    const aktiv = varianteVon(phase);
    const liste = eigene.map((d) => ({ variante: d.variante, doc: d, aktiv: d.variante === aktiv, archiviert: d.archiviert === true,
      abweichend: d.variante === aktiv && !gleichePhase(d.phase, phase) }));
    if (!liste.some((x) => x.aktiv)) liste.push({ variante: aktiv, doc: null, aktiv: true, archiviert: false, abweichend: false });
    return liste.sort((a, b) => vNr(b.variante) - vNr(a.variante));
  }
  // Was beim Speichern einer Stunde an Variantendokumenten entsteht.
  // o = { basis, neu, docs, wahl: { <phaseId>: 'neu'|'korrigieren' }, namen?: { <phaseId>: Name der neuen Variante }, zeit, quelle }
  // Ergebnis: { stunde, schreiben: [ { id, doc } ], fragen: [ phaseId ] }. Fragen = geänderte Phasen ohne Wahl.
  function variantenSchritte(o) {
    const stunde = kopie(o.neu), docs = (o.docs || []).slice(), schreiben = [], fragen = [], wahl = o.wahl || {};
    const basisPhasen = new Map(((o.basis && o.basis.phasen) || []).filter(isO).map((p) => [p.id, p]));
    const docVon = (pid, v) => docs.find((d) => d.phaseId === pid && d.variante === v) || null;
    const naechste = (pid, aktiv) => neueId('v', new Set(['v1', aktiv].concat(docs.filter((d) => d.phaseId === pid).map((d) => d.variante))));
    const lege = (phase, v, quelle, name) => { const doc = variantenDoc(phase, v, { zeit: o.zeit, quelle, name }); docs.push(doc); schreiben.push({ id: variantenDocId(phase.id, v), doc }); return doc; };
    // Die bisher aktive Fassung bleibt als Variante erhalten.
    const sichere = (b) => {
      const vb = varianteVon(b), d = docVon(b.id, vb);
      if (!d) lege(b, vb, 'bisherige Fassung');
      else if (!gleichePhase(d.phase, b)) lege(b, naechste(b.id, vb), 'von außen geändert');
    };
    (stunde.phasen || []).forEach((p) => {
      if (!isO(p)) return;
      const b = basisPhasen.get(p.id);
      if (!b) return;                                                   // neuer Platz: wird mit dem ersten Wechsel zur Variante
      const va = varianteVon(b), vn = varianteVon(p);
      const ziel = vn === va ? b : (docVon(p.id, vn) || {}).phase || b;
      if (gleichePhase(p, ziel)) { if (vn !== va) sichere(b); return; }
      const w = wahl[p.id];
      if (!w) { fragen.push(p.id); return; }
      if (w === 'korrigieren') {
        if (vn !== va) sichere(b);
        const d = docVon(p.id, vn);
        if (d) { const neu = Object.assign(kopie(d), { phase: bereinigePhase(Object.assign(phaseInhalt(p), { id: p.id })), geaendert: (o.zeit || new Date()).toISOString() });
          schreiben.push({ id: variantenDocId(p.id, vn), doc: neu }); docs.splice(docs.indexOf(d), 1, neu); }
        return;
      }
      sichere(b);
      const v = naechste(p.id, vn);
      lege(p, v, o.quelle || 'Editor der App', (o.namen || {})[p.id]);
      p.variante = v;
    });
    return { stunde, schreiben, fragen };
  }
  // ---- Zwei Fassungen vergleichen (Paket 26 D) ----
  // Wörter, die nur links oder nur rechts stehen. Ergebnis: { a: [[Text, anders]], b: [...] }
  function wortVergleich(a, b) {
    const teile = (t) => String(t || '').split(/(\s+)/).filter((x) => x !== ''), x = teile(a), y = teile(b);
    const eins = (l) => (l.length ? [[l.join(''), true]] : []);
    if (!x.length || !y.length || x.length * y.length > 1000000) return a === b ? { a: x.length ? [[a, false]] : [], b: y.length ? [[b, false]] : [] } : { a: eins(x), b: eins(y) };
    const n = x.length, m = y.length, l = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
    for (let i = n - 1; i >= 0; i -= 1) for (let j = m - 1; j >= 0; j -= 1) l[i][j] = x[i] === y[j] ? l[i + 1][j + 1] + 1 : Math.max(l[i + 1][j], l[i][j + 1]);
    const A = [], B = [], dazu = (z, t, anders) => { const v = z[z.length - 1]; if (v && v[1] === anders) v[0] += t; else z.push([t, anders]); };
    let i = 0, j = 0;
    while (i < n || j < m) {
      if (i < n && j < m && x[i] === y[j]) { dazu(A, x[i], false); dazu(B, y[j], false); i += 1; j += 1; } else if (j >= m || (i < n && l[i + 1][j] >= l[i][j + 1])) { dazu(A, x[i], true); i += 1; } else { dazu(B, y[j], true); j += 1; }
    }
    return { a: A, b: B };
  }
  // Ein Wert als lesbarer Text. Verschachteltes wird aufgezählt, damit nichts unbemerkt fehlt.
  function wertText(v) {
    if (v === undefined || v === null || v === '') return '';
    if (v === true) return 'ja'; if (v === false) return 'nein';
    if (isA(v)) return v.map(wertText).filter(Boolean).join(v.some((x) => isA(x) || isO(x)) ? '\n' : v.every((x) => typeof x === 'string' && x.length < 25) ? ', ' : '\n');
    if (isO(v)) return Object.entries(v).filter(([k]) => k !== 'id').map(([, x]) => wertText(x)).filter(Boolean).join(' · ');
    return String(v);
  }
  const VG_PHASE = [['titel', 'Titel'], ['phasentyp', 'Art'], ['minuten', 'Minuten'], ['sozialform', 'Sozialform'], ['material', 'Material'], ['differenzierung', 'Differenzierung'], ['vertiefung', 'Vertiefung'], ['gedanken', 'Gedanken'], ['notizPrivat', 'Private Notiz']];
  const VG_AUFTRAG = [['text', ''], ['unterpunkte', 'Unterpunkte'], ['minuten', 'Minuten'], ['sozialform', 'Sozialform'], ['ebene', 'Ebene'], ['kasten', 'Kasten'], ['erwartungshorizontKurz', 'Erwartung'], ['erwartungshorizont', 'Erwartung ausführlich']];
  // Alle Zeilen einer Phase: [{ gruppe, name, a, b, anders, folieId? }]. gruppe: 'phase' | 'auftrag' | 'folie'.
  // Aufträge und Folien gehören zusammen, wenn die Kennung gleich ist, sonst bei gleichem Text. Was kein eigenes Feld hat
  // (Lage, Größe, Zählung ...), steht in einer Zeile "Gestaltung", sobald es sich unterscheidet.
  function phasenVergleich(pa, pb) {
    const A = bereinigePhase(pa), B = bereinigePhase(pb), zeilen = [];
    const zeile = (gruppe, name, a, b, mehr) => { const x = wertText(a), y = wertText(b); if (x || y) zeilen.push(Object.assign({ gruppe, name, a: x, b: y, anders: x !== y }, mehr)); };
    const rest = (gruppe, name, a, b, bekannt, mehr) => {
      const ohne = (o) => Object.fromEntries(Object.entries(o || {}).filter(([k]) => !bekannt.includes(k)));
      const x = ohne(a), y = ohne(b); if (gleich(x, y)) return;
      zeilen.push(Object.assign({ gruppe, name, a: '', b: '', anders: true, nurForm: true }, mehr));
    };
    const paare = (la, lb, text) => {
      const l = (isA(la) ? la : []).filter(isO), r = (isA(lb) ? lb : []).filter(isO), frei = new Set(r), aus = [];
      const partner = new Map(); l.forEach((x) => { const y = r.find((z) => isS(x.id) && z.id === x.id); if (y) { partner.set(x, y); frei.delete(y); } });
      l.forEach((x) => { if (!partner.has(x) && text(x)) { const y = [...frei].find((z) => text(z) === text(x)); if (y) { partner.set(x, y); frei.delete(y); } } });
      l.forEach((x) => aus.push([x, partner.get(x) || null]));
      r.forEach((y) => { if (frei.has(y)) aus.push([null, y]); });
      const folge = (liste, seite) => aus.filter((p) => p[0] && p[1]).map((p) => p[seite]).sort((x, y) => liste.indexOf(x) - liste.indexOf(y)).map((x) => aus.findIndex((p) => p[seite] === x));
      return { aus, l, r, umgestellt: !gleich(folge(l, 0), folge(r, 1)) };
    };
    const typ = (p) => phasenTyp(p) || p.phasentyp || '';
    VG_PHASE.forEach(([k, name]) => zeile('phase', name, ...[A, B].map((X) => (k === 'phasentyp' ? typ(X) : k === 'material' && isA(X.material) ? X.material.map((x) => materialZeile(x) + (isO(x) && x.assetId ? ' [Bild]' : '')) : X[k]))));
    const nr = (l, x) => (x ? l.indexOf(x) + 1 : 0), ordnung = (gruppe, name, p) => { if (p.umgestellt) zeilen.push({ gruppe, name, a: p.l.map((x) => txt(x.text) || folieName(x)).join('\n'), b: p.r.map((x) => txt(x.text) || folieName(x)).join('\n'), anders: true }); };
    const feld = (o, k) => (k === 'ebene' ? (o.ebene === 2 ? 'Vertiefung' : 'Pflicht') : o[k]);
    const auf = paare(A.auftraege, B.auftraege, (x) => txt(x.text));
    auf.aus.forEach(([x, y]) => {
      const n = 'Auftrag ' + (nr(auf.l, x) || nr(auf.r, y)); if (!x || !y) { const z = VG_AUFTRAG.filter(([k]) => k !== 'ebene' || (x || y).ebene === 2).map(([k, name]) => { const w = wertText(feld(x || y, k)); return w ? (name ? name + ': ' : '') + w : ''; }).filter(Boolean).join('\n') || 'ohne Text'; zeile('auftrag', n, x ? z : '', y ? z : ''); return; }
      VG_AUFTRAG.forEach(([k, name]) => zeile('auftrag', n + (name ? ', ' + name : ''), feld(x, k), feld(y, k)));
      rest('auftrag', n + ', Gestaltung', x, y, ['id'].concat(VG_AUFTRAG.map((z) => z[0])));
    });
    ordnung('auftrag', 'Reihenfolge der Aufträge', auf);
    const fol = paare(A.folien, B.folien, (x) => (isO(x.inhalt) ? folieName(x) + JSON.stringify(x.inhalt) : ''));
    fol.aus.forEach(([x, y]) => {
      const z = x || y, n = 'Folie ' + (nr(fol.l, x) || nr(fol.r, y)) + ', ' + folienTypText(z.typ), mehr = { folieA: x ? x.id : null, folieB: y ? y.id : null };
      const f = (o) => (o ? (o.aus ? 'ausgeblendet' : 'wird gezeigt') : ''), text = (o) => (o ? texteIn(o.inhalt || {}).filter((t) => t.trim()).join('\n') || folienTypText(o.typ) : '');
      zeile('folie', n, text(x), text(y), mehr); if (x && y && !!x.aus !== !!y.aus) zeile('folie', n + ', Anzeige', f(x), f(y), mehr);
      if (x && y && text(x) === text(y) && !gleich(Object.assign({}, x, { id: 0, aus: 0 }), Object.assign({}, y, { id: 0, aus: 0 }))) zeilen.push(Object.assign({ gruppe: 'folie', name: n + ', Gestaltung', a: '', b: '', anders: true, nurForm: true }, mehr));
    });
    ordnung('folie', 'Reihenfolge der Folien', fol);
    rest('phase', 'Weitere Einstellungen', A, B, ['id', 'variante', 'auftraege', 'folien'].concat(VG_PHASE.map((z) => z[0])));
    return zeilen;
  }
  // Name einer Phase für die Anzeige. Die Nummer ist der Platz in der Stunde, nie die Kennung (p1, p6, p7 ...).
  const phasenName = (p, i, sprache) => phasenTyp(p, sprache) || txt((p || {}).titel) || 'Phase' + (typeof i === 'number' ? ' ' + (i + 1) : '');
  // Phase im Entwurf durch eine Variante ersetzen (aktiv setzen).
  function setzeVariante(s, doc) {
    const n = kopie(s);
    const i = (n.phasen || []).findIndex((p) => p && p.id === doc.phaseId);
    if (i < 0) return n;
    n.phasen[i] = Object.assign(phaseInhalt(doc.phase), { id: doc.phaseId, variante: doc.variante });
    return n;
  }
  // Platz ins Archiv der Stunde und zurück. Die ID bleibt vergeben.
  function phaseArchivieren(s, phaseId) {
    const n = kopie(s);
    const i = (n.phasen || []).findIndex((p) => p && p.id === phaseId);
    if (i < 0) return n;
    const [p] = n.phasen.splice(i, 1);
    n.phasenArchiv = (isA(n.phasenArchiv) ? n.phasenArchiv : []).concat([p]);
    return n;
  }
  function phaseZurueck(s, phaseId) {
    const n = kopie(s);
    const i = (n.phasenArchiv || []).findIndex((p) => p && p.id === phaseId);
    if (i < 0) return n;
    const [p] = n.phasenArchiv.splice(i, 1);
    if (!n.phasenArchiv.length) delete n.phasenArchiv;
    n.phasen = (n.phasen || []).concat([p]);
    return n;
  }
  // Welche Variante jeder Phase gerade aktiv ist (für das Logbuch).
  function variantenDerStunde(s) {
    const o = {};
    ((s && s.phasen) || []).filter(isO).forEach((p) => { if (isS(p.id)) o[p.id] = varianteVon(p); });
    return o;
  }
  // Wann welche Variante eines Platzes lief. eintraege = [ { gruppe, datum, stundeId, varianten? } ].
  // Einträge ohne varianten (vor dem Baukasten) zählen als v1, wenn bis zu dem Tag keine andere Variante
  // angelegt war. Das ist eine Vermutung und wird so markiert.
  function variantenNutzung(eintraege, stundeId, phaseId, docs) {
    const aus = {};
    const spaeter = (docs || []).filter((d) => d && d.phaseId === phaseId && d.variante !== 'v1');
    (eintraege || []).forEach((e) => {
      if (!e || e.ausgefallen || e.stundeId !== stundeId || !isDatum(e.datum)) return;
      let v = isO(e.varianten) ? e.varianten[phaseId] : undefined, vermutlich = false;
      if (v === undefined) {
        if (isO(e.varianten)) return;                                    // Platz gab es an dem Tag nicht
        if (spaeter.some((d) => !isS(d.erstellt) || d.erstellt.slice(0, 10) <= e.datum)) return;
        v = 'v1'; vermutlich = true;
      }
      (aus[v] = aus[v] || []).push({ gruppe: e.gruppe, datum: e.datum, vermutlich });
    });
    Object.values(aus).forEach((l) => l.sort((a, b) => b.datum.localeCompare(a.datum)));
    return aus;
  }
  function nutzungText(liste) {
    return (liste || []).map((x) => (x.gruppe ? x.gruppe + ' am ' : '') + datumDe(x.datum) + (x.vermutlich ? ' (vermutlich)' : '')).join(', ');
  }
  // Auftrag aus einer anderen Variante oder Stunde übernehmen: Kopie mit freier ID.
  // ziel: Index des Auftrags, der ersetzt wird, oder -1 für "am Ende einfügen".
  function auftragHolen(s, phaseId, auftrag, ziel, extraIds) {
    const n = kopie(s);
    const p = (n.phasen || []).find((x) => x && x.id === phaseId);
    if (!p) return n;
    const a = Object.assign(kopie(auftrag), { id: neueId('a', auftragIds(n, extraIds)) });
    p.auftraege = isA(p.auftraege) ? p.auftraege : [];
    if (ziel >= 0 && ziel < p.auftraege.length) p.auftraege.splice(ziel, 1, a); else p.auftraege.push(a);
    return n;
  }
  // Aufträge, die sich in eine Phase holen lassen: andere Varianten desselben Platzes, dann die anderen Stunden der Reihe.
  // o = { sid, phaseId, stunde, docs, reihenfolge: [sid], stunden: { sid: stunde } }
  function auftragQuellen(o) {
    const gruppen = [];
    const aktiv = o.stunde && (o.stunde.phasen || []).find((p) => p && p.id === o.phaseId);
    const av = aktiv ? varianteVon(aktiv) : null;
    const eig = (o.docs || []).filter((d) => d && d.phaseId === o.phaseId && d.variante !== av && d.phase).sort((a, b) => vNr(b.variante) - vNr(a.variante));
    eig.forEach((d) => { const l = (d.phase.auftraege || []).filter((a) => isO(a) && isS(a.text));
      if (l.length) gruppen.push({ titel: 'Variante ' + d.variante + (d.name ? ': ' + d.name : '') + (d.archiviert ? ' (Archiv)' : ''), auftraege: l }); });
    (o.reihenfolge || []).forEach((sid, i) => {
      if (sid === o.sid) return;
      const s = (o.stunden || {})[sid]; if (!s) return;
      const l = (s.phasen || []).filter(isO).flatMap((p) => (p.auftraege || []).filter((a) => isO(a) && isS(a.text)));
      if (l.length) gruppen.push({ titel: 'Stunde ' + (i + 1) + ': ' + (s.titel || sid), auftraege: l });
    });
    return gruppen;
  }

  // ---- Tafelfolie (Paket 5) ---------------------------------------------------------

  const SOZIAL_EN = { Plenum: 'Whole class', Einzelarbeit: 'Individual work', Partnerarbeit: 'Pair work', Gruppenarbeit: 'Group work' };
  const SOZIALFORMEN = Object.keys(SOZIAL_EN);
  const sozialformText = (sf, sprache) => { const x = txt(sf); return sprache === 'en' ? (SOZIAL_EN[x] || x) : x; };
  const SOZIAL_SYMBOL = { Plenum: 'forum', Einzelarbeit: 'edit', Partnerarbeit: 'groups', Gruppenarbeit: 'groups' };
  const TAFEL_TEXTE = {
    de: { frage: 'Unsere Frage heute', ziel: 'Tagesziel', leit: 'Wir gehen der Frage nach', wo: 'Wo sind wir?', einheit: 'Einheit', thema: 'Thema heute', stunde: (n, g) => 'Stunde ' + n + ' von ' + g, start: 'Startfolie' },
    en: { frage: 'Our question today', ziel: 'Today\'s goal', leit: 'We are asking', wo: 'Where are we?', einheit: 'Unit', thema: 'Today\'s topic', stunde: (n, g) => 'Lesson ' + n + ' of ' + g, start: 'Start slide' },
  };
  const txt = (v) => (typeof v === 'string' ? v.trim() : '');
  // Stand in der Reihe für die Fußzeile, wenn die Klasse bei Stunde sid steht.
  // Ohne Lauf (Vorschau): Aufträge früherer Stunden gelten als erledigt, wie bei UO.faden.
  // fortschritt (Ring, seit Paket 13) = Stunden vor der aktuellen / Länge von reihe.stunden[].
  function tafelEinordnung(reihe, stunden, sid) {
    const weg = lernweg(reihe, stunden);
    const pos = weg.unterthemen.flatMap((u) => u.stunden.map((s) => s.id)).indexOf(sid);
    return einordnung(reihe, weg, pos >= 0 ? faden(weg, pos) : null);
  }
  // Dasselbe aus einem fertigen Lernweg und Faden (Reihenansicht mit Positionsregler).
  function einordnung(reihe, weg, fz) {
    const flach = weg.unterthemen.flatMap((u) => u.stunden);
    const alle = flach.reduce((a, s) => a + s.auftraege, 0);
    const vorher = fz ? flach.slice(0, fz.position).reduce((a, s) => a + s.auftraege, 0) : 0;
    const akt = fz ? weg.unterthemen[fz.aktuell] : null;
    // Ring nach Stunden (Leonart, 13.12.2026): Stelle der aktuellen Stunde in reihe.stunden[].
    const liste = isA(reihe.stunden) ? reihe.stunden : [];
    const sidHier = fz && flach[fz.position] ? flach[fz.position].id : null;
    const idx = sidHier ? liste.indexOf(sidHier) : -1;
    return {
      reihe: txt(reihe.titel),
      leitfrage: akt ? utName(akt) : '',
      stundeNr: idx >= 0 ? idx + 1 : null, stundenGesamt: liste.length,
      aufgabenAnteil: alle > 0 ? vorher / alle : 0,
      pillen: weg.unterthemen.map((u, i) => ({ id: u.id, name: txt(u.kurzname) || utName(u),
        zustand: !fz ? 'nach' : i < fz.aktuell ? 'vor' : i === fz.aktuell ? 'hier' : 'nach', fuell: fz && i === fz.aktuell ? fz.fuellstand : 0 })),
      fortschritt: idx >= 0 && liste.length ? idx / liste.length : 0,
      aktuell: fz ? fz.aktuell : -1,
      unterthemen: weg.unterthemen.map((u) => utName(u)),
    };
  }
  // Alles, was die Aufgabenfolie einer Phase zeigt. Nur Schülerdaten: kein Erwartungshorizont, keine Notizen.
  // o = { stunde, sid, phaseId?, reihe, stunden, sprache: 'de'|'en', heute: 'JJJJ-MM-TT' }
  function tafelDaten(o) {
    const s = o.stunde || {}, en = o.sprache === 'en', T = TAFEL_TEXTE[en ? 'en' : 'de'];
    const phasen = (s.phasen || []).filter(isO);
    const phase = phasen.find((p) => p.id === o.phaseId) || phasen.find((p) => (p.auftraege || []).length) || phasen[0] || null;
    const stunden = Object.assign({}, o.stunden || {}); if (o.sid) stunden[o.sid] = s;
    const ein = tafelEinordnung(o.reihe || {}, stunden, o.sid);
    // Im Lauf (Paket 7): Ring und Pille aus dem Abhaken statt aus der Position.
    const lf = typeof o.fertig === 'function' ? fortschrittImLauf(o.reihe || {}, stunden, o.sid, o.fertig) : null;
    const sf = phase ? txt(phase.sozialform) : '';
    const folge = phase ? folienDerPhase(s, phase.id) : [];
    const fol = folge.find((f) => f.id === o.folieId) || folge[0] || { id: AUFGABEN_ID, typ: 'aufgaben', inhalt: {} };
    const folie = Object.assign({ id: fol.id, typ: fol.typ, texte: FOLIEN_TEXTE[en ? 'en' : 'de'] }, folieInhalt(fol, { sprache: o.sprache, stunde: s, reihe: o.reihe, phase: phase || {} }));
    // Startfolie (Paket 13): Einheit, Thema, Zielvorstellung, Frage der Stunde und Verortung in der Reihe.
    if (fol.typ === START_ID) Object.assign(folie, { einheit: ein.reihe, thema: txt(s.titel), frage: txt(s.frage), tagesziel: txt(s.tagesziel),
      unterthemen: ein.unterthemen, aktuell: ein.aktuell, stunde: ein.stundeNr ? T.stunde(ein.stundeNr, ein.stundenGesamt) : '' });
    const frage = txt(s.frage);
    // Paket 24: schrittweise Folie. nr ist der aktuelle Schritt (ab 0); ohne Angabe sind alle Schritte da.
    const nSchritte = phase ? schrittZahl(phase, fol, o.sprache, o.reihe) : 0;
    const schritt = nSchritte && isN(o.schritt) ? { modus: phase.schrittweise, nr: Math.max(0, Math.min(nSchritte - 1, o.schritt)), von: nSchritte } : null;
    return {
      schritt,
      folien: folge.map((f) => ({ id: f.id, typ: f.typ, name: folieName(f, o.sprache) })), folie, folieNr: folge.indexOf(fol) + 1,
      sprache: en ? 'en' : 'de', texte: T,
      // Fußzeile (Paket 13): links Einheit und Unterthema, rechts Stundenthema oder Stundenfrage (umschaltbar) und Ring.
      einheit: ein.reihe, unterthema: ein.leitfrage,
      fuss: frage && o.fuss !== 'thema' ? 'frage' : 'thema', fussText: frage && o.fuss !== 'thema' ? frage : txt(s.titel),
      datum: o.heute ? (en ? datumEn(o.heute) : datumDe(o.heute)) : '',
      thema: txt(s.titel), frage: txt(s.frage),
      phaseId: phase ? phase.id : null,
      titel: phase ? (txt(phase.titel) || phasenTyp(phase, o.sprache)) : txt(s.titel),
      sozialform: en ? (SOZIAL_EN[sf] || sf) : sf, sozialSymbol: SOZIAL_SYMBOL[sf] || '',
      minuten: phase && Number(phase.minuten) > 0 ? Number(phase.minuten) : null,
      aufgaben: (phase && Array.isArray(phase.auftraege) ? phase.auftraege : []).filter((a) => isO(a) && txt(a.text)).map((a, i) => ({
        nr: i + 1, id: a.id, text: txt(a.text), symbole: Array.isArray(a.symbole) ? a.symbole.filter(isS) : [],
        stil: STILE.some((x) => x.id === a.stil) ? a.stil : 'abc',
        unterpunkte: Array.isArray(a.unterpunkte) ? a.unterpunkte.map(txt).filter(Boolean) : [],
        kasten: isO(a.kasten) && (txt(a.kasten.text) || textListe(a.kasten.punkte).length) ? Object.assign(kastenDaten(a.kasten, en), lageDaten(a.kasten.lage) ? { lage: lageDaten(a.kasten.lage) } : {}) : null,
        // Paket 14: nur wenn am Auftrag gesetzt. Sonst gilt, was oben bei der Phase steht.
        minuten: isN(a.minuten) && a.minuten > 0 ? a.minuten : null,
        sozialform: isS(a.sozialform) ? (en ? (SOZIAL_EN[a.sozialform.trim()] || a.sozialform.trim()) : a.sozialform.trim()) : '',
        sozialSymbol: isS(a.sozialform) ? SOZIAL_SYMBOL[a.sozialform.trim()] || '' : '',
      })),
      aufgabenLage: phase ? lageDaten(phase.aufgabenLage) : null,   // Paket 45: Lage der Aufgabenliste. Steht an der Phase, weil die Aufgabenfolie keinen eigenen Inhalt hat.
      tagesziel: txt(s.tagesziel),
      reihe: ein.reihe, leitfrage: ein.leitfrage, pillen: lf ? ein.pillen.map((x, i) => (i === lf.aktuell ? Object.assign({}, x, { fuell: lf.fuell }) : x)) : ein.pillen,
      fortschritt: ein.fortschritt, stundeNr: ein.stundeNr, stundenGesamt: ein.stundenGesamt, unterthemen: ein.unterthemen, aktuell: ein.aktuell,
    };
  }

  // ---- Feste Folien je Phase (Paket 5b) ---------------------------------------------
  // phase.folien = [ { id, typ, inhalt } ]. Reihenfolge = Listenreihenfolge. Die Aufgabenfolie ist eine
  // Folie unter anderen (typ "aufgaben", ohne inhalt). Fehlt sie in der Liste, steht sie vorn, sofern
  // die Phase Aufträge hat oder sonst keine Folie (so verhalten sich alle Stunden von vor Paket 5b).
  // inhalt je typ:
  //   titel    { titel?, untertitel? }            ohne Angabe: Titel der Stunde, darunter Titel der Reihe
  //   merk     { titel?, text, punkte?[] }
  //   tabelle  { titel?, kopf[], zeilen[[]] }      leere Zellen sind erlaubt (zum Ausfüllen)
  //   mindmap  { titel?, mitte, aeste: [ { text, punkte?[], platz? } ], verteilung?, platz? }   höchstens MINDMAP_MAX Äste. Ohne verteilung 'inhalt'
  //                                                stehen die Äste auf festen Plätzen rund um die Mitte. platz { x, y, s }: von Hand hingezogen (Paket 45)
  //   exit     { titel?, zeilen?: [ { zahl?, text } ], lage? }     ohne zeilen: 3-2-1
  //   ao       { }                                 Inhalt aus reihe.advanceOrganizer (Paket 26, Teil C: Station der Stunde hervorgehoben,
  //                                                schrittweise Station für Station)
  //   stufen   { titel?, karten: [ { name?, text, punkte?[] } ] }  drei Karten, ohne name Basis/Standard/Experte
  //   box      { titel?, boxen: [ { art, titel?, text, punkte?[] } ] }  ein bis drei Kästen, art aus BOXARTEN
  //   leer     { titel? }                          freie Fläche, Kopf und Fußzeile bleiben
  //   bild     { titel?, assetId, alt?, vollbild? } Bild aus dem Asset-Speicher der Seite (/_blob/<assetId>)
  // Kasten an einem Auftrag (Paket 5c): auftrag.kasten = { art, titel?, text, punkte?[] }, steht auf der
  // Aufgabenfolie rechts neben den Aufgaben.
  const FOLIENTYPEN = [
    { id: 'aufgaben', text: 'Aufgaben', en: 'Tasks' }, { id: 'titel', text: 'Titel', en: 'Title' }, { id: 'merk', text: 'Merkkasten', en: 'Key point' },
    { id: 'tabelle', text: 'Tabelle', en: 'Table' }, { id: 'mindmap', text: 'Mindmap', en: 'Mind map' }, { id: 'exit', text: 'Exit Ticket', en: 'Exit ticket' },
    { id: 'ao', text: 'Advance Organizer', en: 'Advance organiser' }, { id: 'stufen', text: 'Drei Stufen', en: 'Three levels' }, { id: 'box', text: 'Boxen', en: 'Boxes' },
    { id: 'leer', text: 'Leere Folie', en: 'Blank slide' }, { id: 'bild', text: 'Bild', en: 'Picture' },
    { id: 'tps', text: 'Think-Pair-Share', en: 'Think-Pair-Share' },
  ];
  // Think-Pair-Share (Paket 14): Vorgabe für neue Folien und für leere Schritte. Texte je Schritt änderbar,
  // so dient dieselbe Folie auch für "Agree on your top 2 questions".
  const TPS_MAX = 4;
  const TPS_STANDARD = {
    de: [{ name: 'Think', text: 'Denke allein nach und notiere deine Ideen.', sozialform: 'Einzelarbeit' },
      { name: 'Pair', text: 'Vergleicht eure Ideen. Einigt euch auf eure Top 2 oder 3, begründet eure Wahl und findet einen Kompromiss.', sozialform: 'Partnerarbeit' },
      { name: 'Share', text: 'Stellt euer Ergebnis der Klasse vor.', sozialform: 'Plenum' }],
    en: [{ name: 'Think', text: 'Think on your own and note down your ideas.', sozialform: 'Einzelarbeit' },
      { name: 'Pair', text: 'Compare your ideas. Agree on your top 2 or 3, give reasons and find a compromise.', sozialform: 'Partnerarbeit' },
      { name: 'Share', text: 'Present your result to the class.', sozialform: 'Plenum' }],
  };
  const tpsMinuten = (i) => (isA(i.schritte) ? i.schritte : []).reduce((n, x) => n + (isO(x) && isN(x.minuten) && x.minuten > 0 ? x.minuten : 0), 0);
  const auftragsMinuten = (p) => (isA(p.auftraege) ? p.auftraege : []).reduce((n, a) => n + (isO(a) && isN(a.minuten) && a.minuten > 0 ? a.minuten : 0), 0);
  // Startfolie: nie gespeichert, steht immer vorn in der ersten Phase der Stunde (Paket 13).
  const START_ID = 'start';
  const BOXARTEN = [{ id: 'beispiel', text: 'Beispiel' }, { id: 'hilfe', text: 'Hilfe' }, { id: 'referenz', text: 'Referenz' }, { id: 'info', text: 'Info' }, { id: 'experte', text: 'Experte' }];
  const BOX_MAX = 3;
  const MINDMAP_MAX = 8;
  const AUFGABEN_ID = 'aufgaben';
  const FOLIEN_TEXTE = {
    de: { merk: 'Merken', exit: 'Exit Ticket', ao: 'Unser Weg', aoFrage: 'Leitfrage der Reihe', aoZiele: 'Ziele', aoKompetenzen: 'Kompetenzen', aoHier: 'Hier sind wir', stufen: ['Basis', 'Standard', 'Experte'],
      box: { beispiel: 'Beispiel', hilfe: 'Hilfe', referenz: 'Referenz', info: 'Info', experte: 'Experte' }, ohneBild: 'Noch kein Bild', sprachhilfen: 'Sprachhilfen' },
    en: { merk: 'Remember', exit: 'Exit Ticket', ao: 'Our route', aoFrage: 'Our big question', aoZiele: 'Goals', aoKompetenzen: 'Skills', aoHier: 'We are here', stufen: ['Basic', 'Standard', 'Expert'],
      box: { beispiel: 'Example', hilfe: 'Help', referenz: 'Reference', info: 'Info', experte: 'Expert' }, ohneBild: 'No picture yet', sprachhilfen: 'Language help' },
  };
  const EXIT_STANDARD = {
    de: [{ zahl: 3, text: 'Dinge, die ich heute gelernt habe' }, { zahl: 2, text: 'Dinge, die ich interessant fand' }, { zahl: 1, text: 'Frage, die ich noch habe' }],
    en: [{ zahl: 3, text: 'things I learned today' }, { zahl: 2, text: 'things I found interesting' }, { zahl: 1, text: 'question I still have' }],
  };
  const folienTypText = (typ, sprache) => typ === START_ID ? TAFEL_TEXTE[sprache === 'en' ? 'en' : 'de'].start
    : ((FOLIENTYPEN.find((x) => x.id === typ) || {})[sprache === 'en' ? 'en' : 'text']) || typ;
  // Größe von Merkkasten und Tabelle (Kommentar Leonart, 30.12.2026). Ohne merk.groesse gilt die mittlere.
  const MERK_GROESSEN = ['klein', 'gross'];
  const TABELLE_MAX = { spalten: 6, zeilen: 10 };
  const tabelleSpalten = (i) => Math.max((isA(i.kopf) ? i.kopf : []).length, ...(isA(i.zeilen) ? i.zeilen : []).map((z) => (isA(z) ? z.length : 0)), 0);
  // Spalten und Zeilen am Ende dazu oder weg (ds, dz sind +1, -1 oder 0). Kopfzeile nur, wenn es schon eine gibt.
  // Mindestens eine Spalte und eine Zeile. Was in einer entfernten Spalte oder Zeile stand, ist weg.
  function tabelleGroesse(i, ds, dz) {
    const alt = tabelleSpalten(i);
    const n = Math.max(1, ds > 0 ? Math.min(Math.max(TABELLE_MAX.spalten, alt), alt + ds) : alt + (ds || 0));
    const auf = (z) => (isA(z) ? z : []).concat(Array(n).fill('')).slice(0, n);
    if (isA(i.kopf) && i.kopf.length) i.kopf = auf(i.kopf);
    const zeilen = (isA(i.zeilen) ? i.zeilen : []).map(auf);
    const m = Math.max(1, dz > 0 ? Math.min(Math.max(TABELLE_MAX.zeilen, zeilen.length), zeilen.length + dz) : zeilen.length + (dz || 0));
    while (zeilen.length < m) zeilen.push(auf([]));
    i.zeilen = zeilen.slice(0, m);
    return i;
  }
  // Anfassen auf der Folie (Leonart, 30.12.2026): Lage eines Elements, Zuschnitt und Drehung eines Bildes.
  // lage: x und y in Hundertsteln der Folienbreite, s als Faktor. Ohne Angabe steht alles an seinem Platz.
  const klemme = (v, a, b) => Math.min(b, Math.max(a, v));
  const runde = (v, n) => Math.round(v * n) / n;
  function lageDaten(l) {
    if (!isO(l)) return null;
    const x = isN(l.x) ? runde(klemme(l.x, -100, 100), 10) : 0, y = isN(l.y) ? runde(klemme(l.y, -100, 100), 10) : 0;
    const s = isN(l.s) ? runde(klemme(l.s, 0.3, 3), 100) : 1;
    return x || y || s !== 1 ? { x, y, s } : null;
  }
  // Platz von Mitte und Ästen einer Mindmap (Paket 45): Mittelpunkt in Prozent der Mindmap-Fläche, s als Faktor. Nur, was Leonart selbst hingezogen hat.
  function platzDaten(l) {
    return isO(l) && isN(l.x) && isN(l.y) ? { x: runde(klemme(l.x, 0, 100), 10), y: runde(klemme(l.y, 0, 100), 10), s: isN(l.s) ? runde(klemme(l.s, 0.3, 3), 100) : 1 } : null;
  }
  // Größe eines Kastens der Mindmap in Hundertsteln der Folienbreite, geschätzt aus der Zahl der Zeichen und eher zu groß.
  function mindmapMass(text, punkte, mitte) {
    const teile = [[txt(text), mitte ? 2.6 * 0.47 : 2 * 0.53, mitte ? 3.12 : 2.4]].concat(textListe(punkte).map((x) => [x, 1.8 * 0.49, 2.16])), rand = mitte ? 4.7 : 2.7;
    const zeichen = teile.reduce((n, x) => n + x[0].length, 0), max = mitte ? 24 : zeichen <= 40 ? 20 : zeichen <= 90 ? 25 : 31;
    const wort = Math.max(...teile.map(([t, b]) => Math.max(...t.split(/\s+/).map((w) => w.length)) * b)), lang = Math.max(...teile.map(([t, b]) => t.length * b));
    const w = Math.max(Math.min(max, lang + rand + 0.3), Math.min(34, wort + rand + 0.3)), innen = w - rand;
    const zeilen = (t, b) => { let n = 1, voll = 0; t.split(/\s+/).forEach((x) => { const l = x.length * b; if (voll && voll + b + l > innen) { n += 1; voll = l; } else voll += (voll ? b : 0) + l; n += Math.max(0, Math.ceil(l / innen) - 1); }); return n; };
    return { w: runde(w, 100), h: runde(teile.reduce((n, [t, b, h]) => n + zeilen(t, b) * h, 0) + (mitte ? 2.7 : 1.5) + (teile.length > 1 ? 0.3 : 0), 100), eine: lang + rand <= w };
  }
  // Verteilt die Äste einer Mindmap nach Zahl und Inhalt: Wer mehr Text hat, bekommt mehr vom Rund, und alles wird so groß, wie es ohne
  // Überlappung passt. Selbst hingezogene Äste und eine hingezogene Mitte bleiben stehen, die übrigen weichen aus. Gleicher Inhalt, gleiches Bild.
  // f wie aus folieInhalt. Ergebnis in Prozent der Fläche: { mitte: {x,y,s}, aeste: [{x,y,s,b}], neu: {x,y}, passt }. b = Breite vor dem Vergrößern, eine = keine Zeile muss umbrechen.
  const MINDMAP_FLAECHE = { b: 88, h: 33.5 };
  function mindmapPlaetze(f) {
    const B = MINDMAP_FLAECHE.b, H = MINDMAP_FLAECHE.h, ab = 1.4, aeste = f.aeste || [], n = aeste.length;
    const mass = aeste.map((a) => mindmapMass(a.text, a.punkte)), mm = mindmapMass(f.mitte || 'Mitte', [], true), mp = platzDaten(f.platz);
    const lege = (g) => {
      const mitte = { fest: true, x: mp ? mp.x * B / 100 : B / 2, y: mp ? mp.y * H / 100 : H / 2, s: mp ? mp.s : Math.min(1.3, g) }; mitte.w = mm.w * mitte.s; mitte.h = mm.h * mitte.s;
      const k = aeste.map((a, i) => { const p = platzDaten(a.platz), s = p ? p.s : g; return { fest: !!p, s, w: mass[i].w * s, h: mass[i].h * s, x: p ? p.x * B / 100 : 0, y: p ? p.y * H / 100 : 0 }; });
      const frei = k.filter((x) => !x.fest), last = frei.map((x) => x.w + 2 * x.h), summe = last.reduce((a, b) => a + b, 0) || 1;
      const klemmeRein = (x) => { x.x = x.w >= B ? B / 2 : klemme(x.x, x.w / 2, B - x.w / 2); x.y = x.h >= H ? H / 2 : klemme(x.y, x.h / 2, H - x.h / 2); };
      let bis = -90; const hoch = (v) => Math.sign(v) * Math.pow(Math.abs(v), 0.7);
      frei.forEach((x, i) => { const teil = 360 * (0.5 / frei.length + 0.5 * last[i] / summe), w = (bis + teil / 2) * Math.PI / 180; bis += teil; x.x = B / 2 + (B - x.w) / 2 * hoch(Math.cos(w)); x.y = H / 2 + (H - x.h) / 2 * hoch(Math.sin(w)); klemmeRein(x); });
      const alle = [mitte].concat(k), ueber = (a, b) => [(a.w + b.w) / 2 + ab - Math.abs(a.x - b.x), (a.h + b.h) / 2 + ab - Math.abs(a.y - b.y)];
      for (let r = 0; r < 400; r += 1) {
        let ruhig = true;
        for (let i = 0; i < alle.length; i += 1) for (let j = i + 1; j < alle.length; j += 1) {
          const a = alle[i], b = alle[j]; if (a.fest && b.fest) continue;
          const [ox, oy] = ueber(a, b); if (ox <= 0.01 || oy <= 0.01) continue;
          ruhig = false; const quer = ox < oy * 1.6, v = (quer ? ox : oy) * (a.fest || b.fest ? 1 : 0.5) + 0.01, d = quer ? 'x' : 'y', ri = a[d] === b[d] ? (i % 2 ? 1 : -1) : Math.sign(a[d] - b[d]);
          if (!a.fest) { a[d] += ri * v; klemmeRein(a); } if (!b.fest) { b[d] -= ri * v; klemmeRein(b); }
        }
        if (ruhig) break;
      }
      let rest = 0; alle.forEach((a, i) => alle.slice(i + 1).forEach((b) => { if (a.fest && b.fest) return; const [ox, oy] = ueber(a, b); if (ox > 0.05 && oy > 0.05) rest += Math.min(ox, oy); }));
      frei.forEach((x) => { rest += Math.max(0, x.w - B) + Math.max(0, x.h - H); });
      return { mitte, k, alle, rest };
    };
    let best = null; for (let g = 1.5; g > 0.56; g -= 0.1) { const v = lege(Math.round(g * 10) / 10); if (!best || v.rest < best.rest - 0.01) best = v; if (v.rest === 0) break; }
    const raus = (x) => ({ x: runde(x.x / B * 100, 100), y: runde(x.y / H * 100, 100), s: runde(x.s, 100) });
    // Freier Platz für den nächsten Ast, den der Editor anbietet. Die anderen rücken dafür nicht.
    let neu = null; for (let i = 0; i <= 24; i += 1) for (let j = 0; j <= 12; j += 1) {
      const p = { w: 14, h: 4.4 }; p.x = 7 + (B - 14) * i / 24; p.y = 2.2 + (H - 4.4) * j / 12;
      const zu = best.alle.reduce((s, a) => { const ox = (a.w + p.w) / 2 + 0.6 - Math.abs(a.x - p.x), oy = (a.h + p.h) / 2 + 0.6 - Math.abs(a.y - p.y); return s + (ox > 0 && oy > 0 ? ox * oy : 0); }, 0);
      const weit = Math.hypot(p.x - B / 2, (p.y - H / 2) * 2); if (!neu || zu < neu.zu - 0.01 || (zu < neu.zu + 0.01 && weit < neu.weit - 0.01)) neu = { x: p.x, y: p.y, zu, weit };
    }
    return { mitte: raus(best.mitte), aeste: best.k.map((x, i) => Object.assign(raus(x), { b: mass[i].w }, mass[i].eine ? { eine: true } : {})), neu: { x: runde(neu.x / B * 100, 100), y: runde(neu.y / H * 100, 100) }, passt: best.rest === 0 };
  }
  // Zuschnitt: Anteil, der links, oben, rechts und unten wegfällt, in der gezeigten Richtung. Ein Zwanzigstel bleibt immer.
  const BILD_REST = 0.05;
  function zuschnittDaten(z) {
    if (!isO(z)) return null;
    const w = (v, max) => runde(klemme(isN(v) ? v : 0, 0, max), 10000);
    const l = w(z.l, 1 - BILD_REST), t = w(z.t, 1 - BILD_REST), r = w(z.r, 1 - BILD_REST - l), b = w(z.b, 1 - BILD_REST - t);
    return l || t || r || b ? { l, t, r, b } : null;
  }
  // Alles, was an einem Bild verstellt ist. Das hochgeladene Bild bleibt unangetastet. seite = Breite durch Höhe.
  function bildAussehen(i) {
    const o = {}, z = zuschnittDaten(i.zuschnitt), lage = lageDaten(i.lage);
    if (z) o.zuschnitt = z;
    if ([1, 2, 3].includes(i.dreh)) o.dreh = i.dreh;
    if (i.spiegel === true) o.spiegel = true;
    ['hell', 'kontrast'].forEach((k) => { if (isN(i[k]) && i[k]) o[k] = klemme(Math.round(i[k]), -50, 50); });
    if (isN(i.seite) && i.seite > 0) o.seite = i.seite;
    if (lage) o.lage = lage;
    return o;
  }
  // Vierteldrehung (d = 1 im Uhrzeigersinn, -1 dagegen). Der Zuschnitt dreht mit.
  function bildDrehen(i, d) {
    const dreh = (((i.dreh || 0) + (i.spiegel ? -d : d)) % 4 + 4) % 4, z = zuschnittDaten(i.zuschnitt);
    if (dreh) i.dreh = dreh; else delete i.dreh;
    if (z) i.zuschnitt = d > 0 ? { l: z.b, t: z.l, r: z.t, b: z.r } : { l: z.t, t: z.r, r: z.b, b: z.l };
    return i;
  }
  function bildSpiegeln(i) {
    const z = zuschnittDaten(i.zuschnitt);
    if (i.spiegel) delete i.spiegel; else i.spiegel = true;
    if (z) i.zuschnitt = { l: z.r, t: z.t, r: z.l, b: z.b };
    return i;
  }
  // Folien einer Phase in der Reihenfolge, in der sie gezeigt werden.
  // Paket 24: folien[].aus = true blendet eine Folie aus (bleibt gespeichert), phase.ohneFolie = true heißt
  // "für diese Phase keine Folie". Mit { alle: true } kommen beide trotzdem zurück (für den Editor), markiert mit aus.
  function folienFolge(phase, opt) {
    const p = isO(phase) ? phase : {}, alle = !!(opt && opt.alle);
    if (p.ohneFolie === true && !alle) return [];
    const liste = []; let aufg = false, roh = 0;
    (isA(p.folien) ? p.folien : []).forEach((f) => {
      if (!isO(f) || !isS(f.id) || f.id === START_ID || !FOLIENTYPEN.some((x) => x.id === f.typ)) return;
      if (f.typ === 'aufgaben') { if (aufg) return; aufg = true; }
      roh++;
      if (f.aus === true && !alle) return;
      const n = { id: f.id, typ: f.typ, inhalt: isO(f.inhalt) ? f.inhalt : {}, gespeichert: true };
      if (f.aus === true) n.aus = true;
      liste.push(n);
    });
    const hatAuf = (isA(p.auftraege) ? p.auftraege : []).some((a) => isO(a) && txt(a.text));
    if (!aufg && (hatAuf || !roh)) liste.unshift({ id: AUFGABEN_ID, typ: 'aufgaben', inhalt: {}, gespeichert: false });
    return liste;
  }
  // Schritte einer Phase (Paket 24): phase.schrittweise = 'aufdecken' (Schritt für Schritt zeigen) oder
  // 'hervorheben' (alle sichtbar, der aktuelle markiert). Gilt für die Aufgabenfolie und Think-Pair-Share.
  const SCHRITTWEISE = ['aufdecken', 'hervorheben'];
  function schrittZahl(phase, folie, sprache, reihe) {
    const p = isO(phase) ? phase : {};
    if (!SCHRITTWEISE.includes(p.schrittweise) || !isO(folie)) return 0;
    if (folie.typ === 'aufgaben') return (isA(p.auftraege) ? p.auftraege : []).filter((a) => isO(a) && txt(a.text)).length;
    if (folie.typ === 'tps') return folieInhalt(folie, { sprache, phase: p }).schritte.length;
    if (folie.typ === 'ao') return aoStationen(reihe).length;   // Paket 26, Teil C: Station für Station
    return 0;
  }
  // Folien einer Phase, wie die Tafel sie zeigt: in der ersten Phase vorn die Startfolie.
  function folienDerPhase(stunde, phaseId) {
    const phasen = ((stunde || {}).phasen || []).filter((p) => isO(p) && isS(p.id));
    const p = phasen.find((x) => x.id === phaseId);
    if (!p) return [];
    const l = folienFolge(p);
    if (p === phasen[0]) l.unshift({ id: START_ID, typ: START_ID, inhalt: {}, gespeichert: false });
    return l;
  }
  // Kurzer Name einer Folie für Listen und Knöpfe.
  function folieName(f, sprache) {
    const t = f && isO(f.inhalt) ? txt(f.inhalt.titel) || (f.typ === 'mindmap' ? txt(f.inhalt.mitte) : '') : '';
    return folienTypText(f && f.typ, sprache) + (t ? ': ' + t : '');
  }
  const textListe = (v) => (isA(v) ? v.filter((x) => typeof x === 'string').map((x) => x.trim()).filter(Boolean) : []);
  // Inhalt einer Folie mit allen Vorgaben, so wie der Renderer ihn braucht. Nur Schülerdaten.
  function folieInhalt(f, o) {
    const en = o.sprache === 'en', i = isO(f.inhalt) ? f.inhalt : {}, s = o.stunde || {}, r = o.reihe || {}, ph = o.phase || {};
    const phTitel = txt(ph.titel) || phasenTyp(ph, o.sprache) || txt(s.titel);
    if (f.typ === 'titel') return { titel: txt(i.titel) || txt(s.titel), untertitel: i.untertitel !== undefined ? txt(i.untertitel) : txt(r.titel) };
    if (f.typ === 'merk') return Object.assign({ titel: txt(i.titel) || phTitel, text: txt(i.text), punkte: textListe(i.punkte) }, MERK_GROESSEN.includes(i.groesse) ? { groesse: i.groesse } : {}, lageDaten(i.lage) ? { lage: lageDaten(i.lage) } : {});
    if (f.typ === 'tabelle') {
      const zelle = (c) => (typeof c === 'string' ? c.trim() : '');
      const kopf = isA(i.kopf) ? i.kopf.map(zelle) : [];
      const zeilen = isA(i.zeilen) ? i.zeilen.filter(isA).map((z) => z.map(zelle)) : [];
      const n = Math.max(kopf.length, ...zeilen.map((z) => z.length), 0);
      const auf = (z) => z.concat(Array(Math.max(0, n - z.length)).fill(''));
      return Object.assign({ titel: txt(i.titel) || phTitel, kopf: kopf.length ? auf(kopf) : [], zeilen: zeilen.map(auf), spalten: n }, lageDaten(i.lage) ? { lage: lageDaten(i.lage) } : {});
    }
    if (f.typ === 'mindmap') {
      const aeste = (isA(i.aeste) ? i.aeste : []).filter((a) => isO(a) && txt(a.text)).slice(0, MINDMAP_MAX).map((a) => Object.assign({ text: txt(a.text), punkte: textListe(a.punkte) }, platzDaten(a.platz) ? { platz: platzDaten(a.platz) } : {}));
      return Object.assign({ titel: txt(i.titel) || phTitel, mitte: txt(i.mitte), aeste }, i.verteilung === 'inhalt' ? { verteilung: 'inhalt' } : {}, platzDaten(i.platz) ? { platz: platzDaten(i.platz) } : {});
    }
    if (f.typ === 'exit') {
      const eig = (isA(i.zeilen) ? i.zeilen : []).filter((z) => isO(z) && txt(z.text)).map((z) => ({ zahl: isN(z.zahl) ? z.zahl : null, text: txt(z.text) }));
      return Object.assign({ titel: txt(i.titel) || FOLIEN_TEXTE[en ? 'en' : 'de'].exit, zeilen: eig.length ? eig : EXIT_STANDARD[en ? 'en' : 'de'].map((z) => Object.assign({}, z)) }, lageDaten(i.lage) ? { lage: lageDaten(i.lage) } : {});
    }
    if (f.typ === 'ao') {
      const ao = isO(r.advanceOrganizer) ? r.advanceOrganizer : {};
      // Paket 26, Teil C: die Station der aktuellen Stunde (über ihr Unterthema) ist "hier", die davor "vor".
      const st = aoStationen(r), ut = txt(s.unterthemaId);
      const hier = ut ? st.findIndex((x) => x.unterthemaId === ut) : -1;
      return { titel: txt(i.titel) || txt(r.titel), leitfrage: txt(ao.leitfrage) || txt(r.leitfrage),
        stationen: st.map((x, k) => ({ text: x.text, hier: k === hier, vor: hier >= 0 && k < hier })), hier,
        ziele: textListe(ao.ziele), kompetenzen: textListe(ao.kompetenzen) };
    }
    if (f.typ === 'stufen') {
      const k = isA(i.karten) ? i.karten : [];
      const namen = FOLIEN_TEXTE[en ? 'en' : 'de'].stufen;
      return { titel: txt(i.titel) || phTitel, karten: [0, 1, 2].map((n) => { const x = isO(k[n]) ? k[n] : {}; return { name: txt(x.name) || namen[n], text: txt(x.text), punkte: textListe(x.punkte) }; }) };
    }
    if (f.typ === 'box') return { titel: txt(i.titel) || phTitel, boxen: (isA(i.boxen) ? i.boxen : []).map((b, nr) => [b, nr]).filter(([b]) => isO(b) && (txt(b.text) || textListe(b.punkte).length)).slice(0, BOX_MAX)
      .map(([b, nr]) => Object.assign(kastenDaten(b, en), { nr }, lageDaten(b.lage) ? { lage: lageDaten(b.lage) } : {})) };
    if (f.typ === 'tps') {
      const std = TPS_STANDARD[en ? 'en' : 'de'];
      const roh = isA(i.schritte) ? i.schritte.filter(isO).slice(0, TPS_MAX) : std;
      const schritte = roh.map((x, n) => {
        const v = std[n] || {}, sf = txt(x.sozialform);
        return { name: txt(x.name) || v.name || String(n + 1), text: txt(x.text) || v.text || '', minuten: isN(x.minuten) && x.minuten > 0 ? x.minuten : null,
          sozialform: sf ? (en ? (SOZIAL_EN[sf] || sf) : sf) : '', sozialSymbol: SOZIAL_SYMBOL[sf] || '' };
      });
      return { titel: txt(i.titel) || phTitel, schritte, sprachhilfen: textListe(i.sprachhilfen) };
    }
    if (f.typ === 'leer') return { titel: txt(i.titel) || phTitel };
    if (f.typ === 'bild') return { titel: txt(i.titel) || phTitel, assetId: isS(i.assetId) && /^[A-Za-z0-9_-]+$/.test(i.assetId) ? i.assetId : '', alt: txt(i.alt), vollbild: i.vollbild === true, ...bildAussehen(i) };
    return {};
  }
  // Kasten (Box) mit Art, Beschriftung und Inhalt. Unbekannte Art gilt als info.
  function kastenDaten(b, en) {
    const art = BOXARTEN.some((x) => x.id === b.art) ? b.art : 'info';
    return { art, name: FOLIEN_TEXTE[en ? 'en' : 'de'].box[art], titel: txt(b.titel), text: txt(b.text), punkte: textListe(b.punkte) };
  }
  // Nächste oder vorige Folie über Phasengrenzen hinweg. Liefert { phaseId, folieId } oder null.
  // Alle Halte einer Stunde der Reihe nach: je Folie einer, bei schrittweisen Folien je Schritt einer,
  // eine Phase ohne Folie hat einen Halt ohne Folie (folieId null, die Tafel zeigt dann weiter, was sie zeigte).
  function halte(stunde, sprache, reihe) {
    const phasen = ((stunde || {}).phasen || []).filter((p) => isO(p) && isS(p.id));
    return phasen.flatMap((p) => {
      const fl = folienDerPhase(stunde, p.id);
      if (!fl.length) return [{ phaseId: p.id, folieId: null }];
      return fl.flatMap((f) => {
        const n = schrittZahl(p, f, sprache, reihe);
        return n ? Array.from({ length: n }, (_, k) => ({ phaseId: p.id, folieId: f.id, schritt: k })) : [{ phaseId: p.id, folieId: f.id }];
      });
    });
  }
  // Weiter und zurück. Ohne schritt (oder bei Folien ohne Schritte) wie bisher von Folie zu Folie.
  function folienSchritt(stunde, phaseId, folieId, richtung, schritt, sprache, reihe) {
    const flach = halte(stunde, sprache, reihe);
    const gleich = (x) => x.phaseId === phaseId && x.folieId === (folieId || null) && (x.schritt === undefined || !isN(schritt) || x.schritt === schritt);
    let i = flach.findIndex(gleich);
    if (i < 0) i = flach.findIndex((x) => x.phaseId === phaseId);
    const z = flach[i + (richtung < 0 ? -1 : 1)];
    if (!(i >= 0 && z)) return null;
    // Rückwärts auf eine schrittweise Folie: auf ihren letzten Schritt (so liegt er in der Liste).
    return z;
  }
  // Exit Ticket irgendwo in der Stunde? (Die App erinnert, wenn es fehlt.)
  const hatExitTicket = (s) => ((s || {}).phasen || []).some((p) => isO(p) && isA(p.folien) && p.folien.some((f) => isO(f) && f.typ === 'exit'));
  // Neue Folie mit sinnvollem Anfangsinhalt. Die ID ist in der ganzen Stunde frei.
  function neueFolie(stunde, typ, sprache) {
    const belegt = new Set(((stunde || {}).phasen || []).flatMap((p) => (isO(p) && isA(p.folien) ? p.folien : []).map((f) => f && f.id)));
    const id = neueId('f', belegt);
    const en = sprache === 'en';
    const start = {
      titel: {}, ao: {}, aufgaben: undefined,
      merk: { text: '' },
      tabelle: { kopf: ['', ''], zeilen: [['', ''], ['', '']] },
      mindmap: { mitte: '', aeste: [], verteilung: 'inhalt' },
      exit: { zeilen: EXIT_STANDARD[en ? 'en' : 'de'].map((z) => Object.assign({}, z)) },
      stufen: { karten: [{ text: '' }, { text: '' }, { text: '' }] },
      box: { boxen: [{ art: 'beispiel', text: '' }] },
      leer: {}, bild: {},
      tps: { schritte: TPS_STANDARD[en ? 'en' : 'de'].map((x) => Object.assign({}, x)) },
    }[typ];
    const f = { id, typ };
    if (start !== undefined) f.inhalt = start;
    return f;
  }
  // Schreibt die gezeigte Folge in phase.folien zurück (die Aufgabenfolie wird dabei ein fester Eintrag).
  function setzeFolienFolge(phase, folge) {
    phase.folien = folge.filter((f) => f.id !== START_ID).map((f) => { const n = { id: f.id, typ: f.typ }; if (f.typ !== 'aufgaben') n.inhalt = kopie(f.inhalt || {}); if (f.aus === true) n.aus = true; return n; });
    return phase;
  }

  // ---- Unterrichten (Paket 7) ----------------------------------------------------
  // Stand eines Auftrags im Lauf. Ohne Eintrag ist ein Auftrag "nicht markiert".
  const AUFTRAG_STATI = ['erledigt', 'offen', 'ausgelassen'];
  const STATUS_TEXT = { erledigt: 'erledigt', offen: 'offen', ausgelassen: 'ausgelassen' };
  const schluessel = (sid, aid) => sid + '/' + aid;
  // Schlüssel eines Auftrags im Logbuch: seine ID, solange sie in der Stunde eindeutig ist.
  // Sonst "<phaseId>:<auftragId>" (Befund Religion s01 bis s03: a1 in jeder Phase, bis Paket 12).
  function auftragKey(stunde, phaseId, aid) {
    let n = 0;
    ((stunde || {}).phasen || []).forEach((p) => ((p && p.auftraege) || []).forEach((a) => { if (a && a.id === aid) n++; }));
    return n > 1 ? phaseId + ':' + aid : aid;
  }
  // Umkehrung: Auftrag und Phase zu einem Schlüssel.
  function auftragZuKey(stunde, key) {
    const k = String(key || ''), i = k.indexOf(':');
    const pid = i >= 0 ? k.slice(0, i) : null, aid = i >= 0 ? k.slice(i + 1) : k;
    for (const p of ((stunde || {}).phasen || [])) {
      if (!p || (pid && p.id !== pid)) continue;
      for (const a of (p.auftraege || [])) if (a && a.id === aid) return { a, p };
    }
    return null;
  }
  const nachDatum = (eintraege) => (eintraege || []).filter((e) => isO(e) && isDatum(e.datum)).slice().sort((a, b) => a.datum.localeCompare(b.datum));

  // Offene Aufträge aus früheren Tagen eines Laufs, noch nicht nachgeholt.
  // eintraege: Logbuch-Dokumente { datum, stundeId, auftraege: { aid: status }, nachgeholt: { sid: { aid: status } } }.
  // Berücksichtigt werden Tage vor bisDatum. Ein späterer Eintrag mit erledigt oder ausgelassen schließt einen Auftrag.
  function offeneAuftraege(eintraege, bisDatum) {
    const offen = new Map();
    const setze = (sid, aid, st, datum) => {
      const k = schluessel(sid, aid);
      if (st === 'offen') { if (!offen.has(k)) offen.set(k, { stundeId: sid, auftragId: aid, seit: datum }); }
      else if (AUFTRAG_STATI.includes(st)) offen.delete(k);
    };
    nachDatum(eintraege).filter((e) => !bisDatum || e.datum < bisDatum).forEach((e) => {
      if (isO(e.nachgeholt)) Object.entries(e.nachgeholt).forEach(([sid, m]) => { if (isO(m)) Object.entries(m).forEach(([aid, st]) => setze(sid, aid, st, e.datum)); });
      if (isS(e.stundeId) && isO(e.auftraege)) Object.entries(e.auftraege).forEach(([aid, st]) => setze(e.stundeId, aid, st, e.datum));
    });
    return [...offen.values()];
  }

  // Stand aller Aufträge der Reihe aus dem Logbuch, der spätere Eintrag gewinnt. Ergebnis: Map 'sid/aid' -> status.
  function auftragsStand(eintraege) {
    const m = new Map();
    nachDatum(eintraege).forEach((e) => {
      if (isS(e.stundeId) && isO(e.auftraege)) Object.entries(e.auftraege).forEach(([aid, st]) => { if (AUFTRAG_STATI.includes(st)) m.set(schluessel(e.stundeId, aid), st); });
      if (isO(e.nachgeholt)) Object.entries(e.nachgeholt).forEach(([sid, x]) => { if (isO(x)) Object.entries(x).forEach(([aid, st]) => { if (AUFTRAG_STATI.includes(st)) m.set(schluessel(sid, aid), st); }); });
    });
    return m;
  }

  // Wann gilt ein Auftrag für Ring und Pille als fertig? Erledigt oder ausgelassen laut Logbuch.
  // Stunden ohne jede Angabe im Logbuch: fertig, wenn sie vor der aktuellen Stunde liegen (wie bisher ohne Lauf).
  // o = { reihe, stunden, sid, eintraege }. Liefert fertig(stundeId, auftragId) -> bool.
  function fertigImLauf(o) {
    const stand = auftragsStand(o.eintraege);
    const mitAngabe = new Set([...stand.keys()].map((k) => k.split('/')[0]));
    const weg = lernweg(o.reihe || {}, o.stunden || {});
    const ids = weg.unterthemen.flatMap((u) => u.stunden.map((s) => s.id));
    const pos = ids.indexOf(o.sid);
    return (sid, aid) => {
      const st = stand.get(schluessel(sid, aid));
      if (st) return st === 'erledigt' || st === 'ausgelassen';
      if (mitAngabe.has(sid)) return false;
      const i = ids.indexOf(sid);
      return pos >= 0 && i >= 0 && i < pos;
    };
  }

  // Ring und Füllstand der Pille aus einem fertig-Prädikat (Lauf statt Vorschau).
  function fortschrittImLauf(reihe, stunden, sid, fertig) {
    const weg = lernweg(reihe || {}, stunden || {});
    let alle = 0, fertigAlle = 0;
    const je = weg.unterthemen.map((u) => {
      let n = 0, f = 0;
      u.stunden.forEach((s) => {
        const doc = (stunden || {})[s.id] || {};
        (doc.phasen || []).forEach((p) => ((p && p.auftraege) || []).forEach((a) => { if (!a) return; n++; if (fertig(s.id, auftragKey(doc, p.id, a.id))) f++; }));
      });
      alle += n; fertigAlle += f;
      return n > 0 ? f / n : 0;
    });
    const aktuell = weg.unterthemen.findIndex((u) => u.stunden.some((s) => s.id === sid));
    return { fortschritt: alle > 0 ? fertigAlle / alle : 0, fuell: aktuell >= 0 ? je[aktuell] : 0, aktuell };
  }

  // Abweichungen gelten nur heute: [{ ziel: { typ: 'auftrag', id }, neu: 'Text' }] oder { typ: 'tagesziel' }.
  // Liefert eine Kopie der Stunde mit den geänderten Texten. Der Plan bleibt unberührt.
  function mitAbweichungen(stunde, abweichungen) {
    const s = JSON.parse(JSON.stringify(stunde || {}));
    (abweichungen || []).forEach((x) => {
      if (!isO(x) || !isO(x.ziel) || typeof x.neu !== 'string') return;
      if (x.ziel.typ === 'tagesziel') s.tagesziel = x.neu;
      if (x.ziel.typ === 'auftrag') { const f = auftragZuKey(s, x.ziel.id); if (f) f.a.text = x.neu; }
    });
    return s;
  }
  // Setzt oder entfernt (neu === null) eine Abweichung, eine je Ziel.
  function setzeAbweichung(liste, ziel, neu) {
    const l = (liste || []).filter((x) => !(isO(x) && isO(x.ziel) && x.ziel.typ === ziel.typ && x.ziel.id === ziel.id));
    if (typeof neu === 'string') l.push({ ziel: { typ: ziel.typ, id: ziel.id }, neu });
    return l;
  }

  // Vorschlag zum Stundenende. o = { stunde, sid, phaseId (zuletzt gezeigt), status: { aid: st }, liste: [stundeId ...], stunden }
  // Eine Phase gilt als erreicht, wenn einer ihrer Aufträge markiert ist oder sie nicht nach der zuletzt gezeigten liegt.
  // Gibt es danach noch unerreichte Phasen mit Aufträgen, geht es nächstes Mal in dieser Stunde dort weiter.
  // Sonst in der nächsten Stunde der Reihe. Unmarkierte Aufträge erreichter Phasen werden "offen".
  function abschlussVorschlag(o) {
    const phasen = ((o.stunde || {}).phasen || []).filter(isO);
    const status = Object.assign({}, o.status || {});
    const akt = Math.max(0, phasen.findIndex((p) => p.id === o.phaseId));
    const key = (p, a) => auftragKey(o.stunde, p.id, a.id);
    const erreicht = phasen.map((p, i) => i <= akt || (p.auftraege || []).some((a) => a && status[key(p, a)]));
    const offenNeu = [];
    phasen.forEach((p, i) => { if (erreicht[i]) (p.auftraege || []).forEach((a) => { if (a && !status[key(p, a)]) { status[key(p, a)] = 'offen'; offenNeu.push(key(p, a)); } }); });
    const unerreicht = phasen.findIndex((p, i) => !erreicht[i] && (p.auftraege || []).length);
    const offen = Object.keys(status).filter((k) => status[k] === 'offen');
    const naechsteStunde = () => {
      const i = (o.liste || []).indexOf(o.sid);
      const nid = i >= 0 ? (o.liste || [])[i + 1] : null;
      if (!nid) return null;
      const ns = (o.stunden || {})[nid] || {};
      const np = (ns.phasen || []).find(isO);
      return { stundeId: nid, phaseId: np ? np.id : null };
    };
    const gleich = unerreicht >= 0 ? { stundeId: o.sid, phaseId: phasen[unerreicht].id } : null;
    const naechste = naechsteStunde();
    return { status, offenNeu, offen, gleich, naechste, weiter: gleich ? 'gleich' : naechste ? 'naechste' : 'ende', position: gleich || naechste || null };
  }

  // Kennung eines neuen Laufs: <lerngruppeId>-<reiheId>, gekürzt auf 60 Zeichen, bei Kollision -2, -3 ...
  function laufId(lgId, reiheId, belegt) {
    const b = belegt instanceof Set ? belegt : new Set(belegt || []);
    const basis = (lgId + '-' + reiheId).replace(/[^A-Za-z0-9_-]/g, '-').slice(0, 56);
    let id = basis, n = 2;
    while (b.has(id)) id = basis + '-' + n++;
    return id;
  }

  // Zufallsgruppen (Paket 26 E): nur Nummern, nie Namen. groesse 2: bei ungerader Zahl eine Dreiergruppe.
  // groesse 3: Bleibt eine Person übrig, wird eine Gruppe zu viert, bleiben zwei übrig, gibt es ein Paar.
  const GRUPPEN_MIN = 2, GRUPPEN_MAX = 35;
  function zufallsgruppen(anzahl, groesse, zufall) {
    const n = Number(anzahl), g = groesse === 3 ? 3 : 2, z = zufall || Math.random;
    if (!Number.isInteger(n) || n < GRUPPEN_MIN || n > GRUPPEN_MAX) return null;
    const l = Array.from({ length: n }, (_, i) => i + 1);
    for (let i = n - 1; i > 0; i -= 1) { const j = Math.floor(z() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
    const aus = []; while (l.length) aus.push(l.splice(0, g));
    const letzte = aus[aus.length - 1]; if (letzte.length === 1 && aus.length > 1) { aus.pop(); aus[aus.length - 1].push(letzte[0]); }
    return aus.map((x) => x.sort((a, b) => a - b));
  }
  // Restzeit eines Timers in Sekunden. t = { ende (ms), rest (ms, wenn angehalten) } oder null.
  function timerRest(t, jetzt) {
    if (!isO(t)) return null;
    if (isN(t.rest)) return Math.max(0, Math.ceil(t.rest / 1000));
    if (isN(t.ende)) return Math.max(0, Math.ceil((t.ende - jetzt) / 1000));
    return null;
  }
  // Paket 48: Stand der Uhr. Rückwärts wie bisher, dazu vorwärts mit { seit (ms) } oder angehalten { lief (ms) }.
  // Liefert { sek, hoch, halt } oder null, wenn keine Uhr läuft.
  function uhrStand(t, jetzt) {
    if (!isO(t)) return null;
    if (isN(t.lief)) return { sek: Math.floor(t.lief / 1000), hoch: true, halt: true };
    if (isN(t.seit)) return { sek: Math.max(0, Math.floor((jetzt - t.seit) / 1000)), hoch: true, halt: false };
    const sek = t.ende || t.rest ? timerRest(t, jetzt) : null;
    return sek === null ? null : { sek, hoch: false, halt: !!t.rest };
  }
  const timerText = (sek) => (sek === null || sek === undefined) ? '' : Math.floor(sek / 60) + ':' + String(sek % 60).padStart(2, '0');

  // ---- Paket 15: Leistungen, Fristen, Vorbereitung, Abhängigkeiten, Historie --------

  // Leonart, 18.12.2026: große Noten sind Klausuren, Klassenarbeiten, komplexe Leistungen, Hausarbeiten;
  // kleine Noten sind Tests, kleine Abfragen, Präsentationen, Vorträge, Plakate, Stundenleistung. Ein Projekt kann beides sein.
  const LEISTUNGSARTEN = [
    { id: 'klausur', text: 'Klausur oder Klassenarbeit', en: 'Exam', gewicht: 'gross' },
    { id: 'grosseNote', text: 'Andere große Note (komplexe Leistung, Hausarbeit, Projekt)', en: 'Major grade', gewicht: 'gross' },
    { id: 'kleineNote', text: 'Kleine Note (Test, Vortrag, Plakat, Projekt, Stundenleistung)', en: 'Minor grade', gewicht: 'klein' },
  ];
  const KORREKTUR_TAGE = 14;   // Entscheidung Leonart 18.12.2026: zwei Wochen, Ferientage zählen nicht mit
  const NOTEN_TAGE = 7;        // Entscheidung Leonart 18.12.2026: Noten eintragen eine Woche nach der Rückgabe
  const AUFBAU_VORLAGEN = [
    { id: 'reihen', text: 'Reihen', en: 'Rows' },
    { id: 'u-form', text: 'U-Form', en: 'U-shape' },
    { id: 'gruppen4', text: 'Gruppentische (4er)', en: 'Group tables (4)' },
    { id: 'gruppen6', text: 'Gruppentische (6er)', en: 'Group tables (6)' },
    { id: 'kreis', text: 'Stuhlkreis', en: 'Circle' },
    { id: 'fishbowl', text: 'Innen- und Außenkreis', en: 'Inner and outer circle' },
    { id: 'stationen', text: 'Stationen', en: 'Stations' },
  ];

  // Leistungsart eines Termins: gespeichert, sonst aus dem Typ (Klausur). Sonst keine.
  function leistungsart(t) {
    if (!isO(t)) return null;
    if (LEISTUNGSARTEN.some((x) => x.id === t.leistungsart)) return t.leistungsart;
    return t.typ === 'klausur' ? 'klausur' : null;
  }
  const leistungsartText = (id, sprache) => { const x = LEISTUNGSARTEN.find((l) => l.id === id); return x ? (sprache === 'en' ? x.en : x.text) : ''; };

  // Grenze des ersten Halbjahrs: Notenschluss für den Jahrgang aus dem Schulkalender (der früheste im Schuljahr).
  // Ohne passenden Eintrag: der 31. Januar des Schuljahrs.
  function halbjahrGrenze(schuljahr, ereignisse, jahrgang) {
    const j0 = Number(String(schuljahr || '').slice(0, 4));
    const passt = (e) => isO(e) && isDatum(e.von) && /notenschluss/i.test(e.titel || '') && schuljahrVon(e.von) === schuljahr
      && (!isA(e.jahrgaenge) || !e.jahrgaenge.length || jahrgang === undefined || e.jahrgaenge.includes(Number(jahrgang)));
    const l = (ereignisse || []).filter(passt).map((e) => e.von).sort();
    return l[0] || (j0 ? (j0 + 1) + '-01-31' : null);
  }
  function halbjahrVon(t, ereignisse, jahrgang) {
    if (isO(t) && (t.halbjahr === 1 || t.halbjahr === 2)) return t.halbjahr;
    const d = isO(t) ? t.datum : t;
    if (!isDatum(d)) return null;
    const g = halbjahrGrenze(schuljahrVon(d), ereignisse, jahrgang);
    return g && d <= g ? 1 : 2;
  }

  // Tage dazuzählen, Ferientage nicht mitgezählt. ereignisse: Kalenderereignisse (art ferien zählt).
  function plusSchultage(datum, n, ereignisse) {
    const ferien = (ereignisse || []).filter((e) => isO(e) && e.art === 'ferien' && isDatum(e.von) && isDatum(e.bis));
    const inFerien = (d) => ferien.some((e) => d >= e.von && d <= e.bis);
    let d = datum, z = 0, schutz = 0;
    while (z < n && schutz++ < 400) { d = plusTage(d, 1); if (!inFerien(d)) z++; }
    return d;
  }

  // Fristen zu einer Leistung. Korrektur zurück: zwei Wochen nach dem letzten Tag (bis oder datum), Ferien zählen nicht.
  // Noten eintragen: eine Woche nach der Rückgabe (zurueckgegeben, sonst nach der Korrekturfrist).
  function leistungsFristen(t, ereignisse) {
    if (!leistungsart(t) || !isDatum(t.datum)) return null;
    const basis = isDatum(t.bis) && t.bis >= t.datum ? t.bis : t.datum;
    const korrektur = isDatum(t.rueckgabeBis) ? t.rueckgabeBis : plusSchultage(basis, KORREKTUR_TAGE, ereignisse);
    const zurueck = isDatum(t.zurueckgegeben) ? t.zurueckgegeben : null;
    const noten = plusTage(zurueck || korrektur, NOTEN_TAGE);
    return { basis, korrektur, zurueck, noten, notenErledigt: t.notenEingetragen === true };
  }

  // Offene Fristen aus Leistungen ab dem Tag nach der Leistung, auch überfällige (tage < 0).
  // termine: [{ fach, id, d }]. Ergebnis: { art: 'korrektur'|'noten', titel, datum, tage, fach, lerngruppeId, id }.
  function leistungsFristListe(termine, ereignisse, heute) {
    const l = [];
    (termine || []).forEach((x) => {
      const t = x.d, fr = leistungsFristen(t, ereignisse);
      if (!fr || fr.basis >= heute) return;
      const basis = { fach: x.fach, lerngruppeId: t.lerngruppeId, id: x.id, bezug: t.titel };
      if (!fr.zurueck) l.push(Object.assign({ art: 'korrektur', titel: 'Korrektur zurück: ' + t.titel, datum: fr.korrektur }, basis));
      if (!fr.notenErledigt) l.push(Object.assign({ art: 'noten', titel: 'Noten eintragen: ' + t.titel, datum: fr.noten }, basis));
    });
    return l.map((x) => ({ ...x, tage: tageZwischen(heute, x.datum) })).sort((a, b) => a.datum.localeCompare(b.datum));
  }

  // Gewicht einer Leistung: 'gross', 'klein' oder null.
  const notenGewicht = (t) => { const x = LEISTUNGSARTEN.find((l) => l.id === leistungsart(t)); return x ? x.gewicht : null; };
  // Stand der Leistungen einer Lerngruppe im Halbjahr (geplant und gelaufen) gegen das Soll aus der Lerngruppe.
  // Ergebnis: { gross: { ist, soll, termine }, klein: { ist, soll, termine } }. soll ist null, wenn nicht eingetragen.
  function notenStand(termine, lerngruppeId, lerngruppe, halbjahr, ereignisse, schuljahr) {
    const jg = lerngruppe && lerngruppe.jahrgang;
    const imHj = (termine || []).map((x) => x.d || x).filter((t) => isO(t) && t.lerngruppeId === lerngruppeId && notenGewicht(t)
      && isDatum(t.datum) && (!schuljahr || schuljahrVon(t.datum) === schuljahr) && halbjahrVon(t, ereignisse, jg) === halbjahr);
    const teil = (g, k) => { const l = imHj.filter((t) => notenGewicht(t) === g); return { ist: l.length, soll: lerngruppe && Number.isInteger(lerngruppe[k]) ? lerngruppe[k] : null, termine: l }; };
    return { gross: teil('gross', 'grosseNotenSoll'), klein: teil('klein', 'kleineNotenSoll') };
  }
  // Kurztext für Karte und Dialog: "Große Noten 1 von 2 · Kleine Noten 1 von 3". Leer, wenn es nichts zu sagen gibt.
  function notenStandText(st) {
    const t = (name, x) => (x.soll !== null ? name + ' ' + x.ist + ' von ' + x.soll : x.ist ? name + ' ' + x.ist : '');
    return [t('Große Noten', st.gross), t('Kleine Noten', st.klein)].filter(Boolean).join(' · ');
  }
  const notenFehlen = (st) => Math.max(0, (st.gross.soll || 0) - st.gross.ist) + Math.max(0, (st.klein.soll || 0) - st.klein.ist);

  // Nächster Notenschluss je Jahrgang der Lerngruppen (aus dem Schulkalender), als Frist.
  // gruppen: [{ fach, id, jahrgang }]. Ein Eintrag je Kalenderereignis, mit den betroffenen Lerngruppen.
  function notenschlussFristen(ereignisse, gruppen, heute) {
    const out = [];
    (ereignisse || []).filter((e) => isO(e) && isDatum(e.von) && e.von >= heute && /notenschluss/i.test(e.titel || '')).sort((a, b) => a.von.localeCompare(b.von)).forEach((e) => {
      const betr = (gruppen || []).filter((g) => !isA(e.jahrgaenge) || !e.jahrgaenge.length || e.jahrgaenge.includes(Number(g.jahrgang)));
      if (!betr.length) return;
      // nur der jeweils nächste Notenschluss einer Gruppe
      const neu = betr.filter((g) => !out.some((o) => o.gruppen.some((x) => x.fach === g.fach && x.id === g.id)));
      if (neu.length) out.push({ art: 'notenschluss', typ: 'notenschluss', titel: e.titel, datum: e.von, gruppen: neu });
    });
    return out.sort((a, b) => a.datum.localeCompare(b.datum)).map((x) => ({ ...x, tage: tageZwischen(heute, x.datum) }));
  }

  // Abhängigkeiten zwischen Stunden: stunde.braucht = [{ stundeId, text }].
  // Liefert je Stunde, was sie braucht (mit Warnung, wenn die Quelle nicht vorher liegt) und wofür sie gebraucht wird.
  function abhaengigkeiten(reihe, stunden, sid) {
    const ids = (reihe && isA(reihe.stunden)) ? reihe.stunden : [];
    const pos = (id) => ids.indexOf(id);
    const st = stunden || {};
    const braucht = ((st[sid] && isA(st[sid].braucht)) ? st[sid].braucht : []).filter((b) => isO(b) && isS(b.stundeId)).map((b) => ({
      stundeId: b.stundeId, text: b.text || '', titel: (st[b.stundeId] && st[b.stundeId].titel) || b.stundeId,
      problem: !st[b.stundeId] ? 'fehlt' : (pos(b.stundeId) < 0 || pos(sid) < 0) ? 'nicht in der Reihe' : pos(b.stundeId) >= pos(sid) ? 'liegt nicht davor' : null,
    }));
    const fuer = [];
    Object.entries(st).forEach(([id, s]) => {
      if (!isO(s) || !isA(s.braucht)) return;
      s.braucht.forEach((b) => { if (isO(b) && b.stundeId === sid) fuer.push({ stundeId: id, text: b.text || '', titel: s.titel || id }); });
    });
    fuer.sort((a, b) => pos(a.stundeId) - pos(b.stundeId));
    return { braucht, fuer };
  }

  // Zeilen aus einem Textfeld zu Einträgen mit stabiler ID. Bestehende IDs bleiben nach Position erhalten.
  function zeilenZuEintraegen(text, alt, praefix) {
    const vorher = isA(alt) ? alt : [];
    const zeilen = String(text || '').split('\n').map((z) => z.trim()).filter(Boolean);
    const belegt = new Set(vorher.map((x) => x && x.id));
    let n = 0;
    const frei = () => { let id; do { n++; id = praefix + n; } while (belegt.has(id)); belegt.add(id); return id; };
    return zeilen.map((z, i) => {
      const gleicherText = vorher.find((x) => x && x.text === z);
      const id = gleicherText ? gleicherText.id : (vorher[i] && isS(vorher[i].id) && !zeilen.slice(0, i).some((y) => (vorher.find((x) => x && x.text === y) || {}).id === vorher[i].id) ? vorher[i].id : frei());
      return { id, text: z };
    }).filter((x, i, a) => a.findIndex((y) => y.id === x.id) === i);
  }

  // Vorbereitung im Lauf: lauf.vorbereitet = { <stundeId>: [vorbereitungsId, ...] }.
  function vorbereitungStand(stunde, lauf, sid) {
    const liste = (stunde && isA(stunde.vorbereitung)) ? stunde.vorbereitung.filter((x) => isO(x) && isS(x.id)) : [];
    const erledigt = new Set(lauf && isO(lauf.vorbereitet) && isA(lauf.vorbereitet[sid]) ? lauf.vorbereitet[sid] : []);
    return { liste: liste.map((x) => ({ id: x.id, text: x.text || '', erledigt: erledigt.has(x.id) })), fertig: liste.filter((x) => erledigt.has(x.id)).length, gesamt: liste.length };
  }
  function setzeVorbereitet(lauf, sid, vid, an) {
    const n = kopie(lauf || {});
    n.vorbereitet = isO(n.vorbereitet) ? n.vorbereitet : {};
    const l = new Set(isA(n.vorbereitet[sid]) ? n.vorbereitet[sid] : []);
    if (an) l.add(vid); else l.delete(vid);
    if (l.size) n.vorbereitet[sid] = [...l]; else delete n.vorbereitet[sid];
    if (!Object.keys(n.vorbereitet).length) delete n.vorbereitet;
    return n;
  }

  // Änderungen zwischen zwei Fassungen einer Stunde, in Worten. Für die Historie.
  function stundenUnterschied(alt, neu) {
    const a = alt || {}, b = neu || {}, out = [];
    const felder = [['titel', 'Titel'], ['tagesziel', 'Tagesziel'], ['frage', 'Frage der Stunde'], ['minuten', 'Minuten'], ['unterthemaId', 'Unterthema'],
      ['vorbereitung', 'Vorbereitung'], ['aufbau', 'Aufbau'], ['braucht', 'Abhängigkeiten'], ['hausaufgabe', 'Hausaufgabe']];
    felder.forEach(([k, t]) => { if (!gleich(a[k], b[k])) out.push(t + (a[k] === undefined ? ' neu' : b[k] === undefined ? ' entfernt' : ' geändert')); });
    const pa = isA(a.phasen) ? a.phasen : [], pb = isA(b.phasen) ? b.phasen : [];
    const name = (p) => txt(p.titel) || phasenName(p, pb.indexOf(p) >= 0 ? pb.indexOf(p) : pa.indexOf(p));
    pb.forEach((p) => {
      const q = pa.find((x) => x && p && x.id === p.id);
      if (!q) { out.push('Phase "' + name(p) + '" neu'); return; }
      if (gleich(q, p)) return;
      const teile = [];
      if (!gleich(q.titel, p.titel) || !gleich(q.phasentyp, p.phasentyp)) teile.push('Titel');
      if (!gleich(q.minuten, p.minuten)) teile.push('Minuten ' + (q.minuten || 0) + ' → ' + (p.minuten || 0));
      if (!gleich(q.sozialform, p.sozialform)) teile.push('Sozialform');
      if (!gleich(q.variante, p.variante)) teile.push('Variante ' + (q.variante || 'v1') + ' → ' + (p.variante || 'v1'));
      const aa = q.auftraege || [], ab = p.auftraege || [];
      const neuA = ab.filter((x) => !aa.some((y) => y.id === x.id)).length, wegA = aa.filter((x) => !ab.some((y) => y.id === x.id)).length;
      const geA = ab.filter((x) => { const y = aa.find((z) => z.id === x.id); return y && !gleich(y, x); }).length;
      if (neuA) teile.push(neuA + (neuA > 1 ? ' Aufträge' : ' Auftrag') + ' neu');
      if (wegA) teile.push(wegA + (wegA > 1 ? ' Aufträge' : ' Auftrag') + ' entfernt');
      if (geA) teile.push(geA + (geA > 1 ? ' Aufträge' : ' Auftrag') + ' geändert');
      const gemeinsam = (x, y) => x.map((z) => z.id).filter((id) => y.some((w) => w.id === id));
      if (!gleich(gemeinsam(aa, ab), gemeinsam(ab, aa))) teile.push('Aufträge umgestellt');
      if (!gleich(q.folien, p.folien)) teile.push('Folien');
      if (!gleich(q.material, p.material)) teile.push('Material');
      if (!teile.length) teile.push('Notizen');
      out.push('Phase "' + name(p) + '": ' + teile.join(', '));
    });
    pa.forEach((p) => { if (p && !pb.some((x) => x && x.id === p.id)) out.push('Phase "' + name(p) + '" entfernt'); });
    const gem = (x, y) => x.map((p) => p && p.id).filter((id) => y.some((q) => q && q.id === id));
    if (!gleich(gem(pa, pb), gem(pb, pa))) out.push('Phasen umgestellt');
    return out;
  }
  // Historie: Fassungen (ältere zuerst gesichert) plus aktueller Stand. Je Eintrag, was danach anders wurde.
  // fassungen: [{ id, gesichert, grund, dokument }]. Ergebnis neueste zuerst: { wann, grund, aenderungen[] }.
  function stundenHistorie(fassungen, aktuell) {
    const l = (fassungen || []).filter((f) => isO(f) && isO(f.dokument)).slice().sort((a, b) => String(a.gesichert || a.id).localeCompare(String(b.gesichert || b.id)));
    return l.map((f, i) => {
      const danach = i + 1 < l.length ? l[i + 1].dokument : aktuell;
      return { id: f.id, wann: f.gesichert || null, grund: f.grund || '', aenderungen: stundenUnterschied(f.dokument, danach) };
    }).reverse();
  }

  function pruefeStundePlanung(d, m, ctx) {
    if (d.vorbereitung !== undefined) {
      if (!isA(d.vorbereitung)) m.f('vorbereitung', 'muss eine Liste sein');
      else { d.vorbereitung.forEach((x, i) => { if (!isO(x) || !isS(x.id) || !isS(x.text)) m.f('vorbereitung[' + i + ']', 'braucht id und text'); }); eindeutig(d.vorbereitung.map((x) => x && x.id).filter(isS), 'vorbereitung', m, 'Vorbereitungs-ID'); }
    }
    if (d.aufbau !== undefined) {
      if (!isO(d.aufbau)) m.f('aufbau', 'muss ein Objekt { vorlage, text } sein');
      else {
        if (d.aufbau.vorlage !== undefined && !AUFBAU_VORLAGEN.some((x) => x.id === d.aufbau.vorlage)) m.w('aufbau.vorlage', '"' + d.aufbau.vorlage + '" ist unbekannt, erlaubt: ' + AUFBAU_VORLAGEN.map((x) => x.id).join(', '));
        if (d.aufbau.text !== undefined && typeof d.aufbau.text !== 'string') m.f('aufbau.text', 'muss ein Text sein');
      }
    }
    if (d.hausaufgabe !== undefined && (!isO(d.hausaufgabe) || !isS(d.hausaufgabe.text))) m.f('hausaufgabe', 'muss ein Objekt { text } sein');
    if (d.braucht !== undefined) {
      if (!isA(d.braucht)) m.f('braucht', 'muss eine Liste sein');
      else d.braucht.forEach((b, i) => {
        if (!isO(b) || !isS(b.stundeId)) { m.f('braucht[' + i + ']', 'braucht stundeId'); return; }
        if (b.text !== undefined && typeof b.text !== 'string') m.f('braucht[' + i + '].text', 'muss ein Text sein');
        if (ctx && ctx.reihe && isA(ctx.reihe.stunden) && !ctx.reihe.stunden.includes(b.stundeId)) m.w('braucht[' + i + ']', 'Stunde "' + b.stundeId + '" steht nicht in der Reihe');
        if (ctx && ctx.id && b.stundeId === ctx.id) m.f('braucht[' + i + ']', 'zeigt auf die Stunde selbst');
      });
    }
  }
  function bereinigePlanung(n) {
    if (isA(n.vorbereitung)) { n.vorbereitung = n.vorbereitung.filter((x) => isO(x) && isS(x.text)).map((x) => ({ ...x, text: x.text.trim() })); if (!n.vorbereitung.length) delete n.vorbereitung; }
    if (n.hausaufgabe !== undefined) { const h = isO(n.hausaufgabe) ? txt(n.hausaufgabe.text) : ''; if (h) n.hausaufgabe.text = h; else delete n.hausaufgabe; }
    if (isO(n.aufbau)) {
      if (typeof n.aufbau.text === 'string') n.aufbau.text = n.aufbau.text.trim();
      if (!n.aufbau.text) delete n.aufbau.text;
      if (!n.aufbau.vorlage) delete n.aufbau.vorlage;
      if (!Object.keys(n.aufbau).length) delete n.aufbau;
    }
    if (isA(n.braucht)) { n.braucht = n.braucht.filter((b) => isO(b) && isS(b.stundeId)).map((b) => { const x = { ...b, text: String(b.text || '').trim() }; if (!x.text) delete x.text; return x; }); if (!n.braucht.length) delete n.braucht; }
    return n;
  }


  // ---- Stunden anlegen, kopieren, archivieren (Paket 29) -----------------------------
  // Archivierte Stunden stehen in reihe.stundenArchiv als { id, nach, archiviert, laeufe? }. Ihr Dokument bleibt liegen,
  // das Logbuch zeigt weiter darauf, ihre ID bleibt vergeben.
  const stundenListe = (r) => (r && isA(r.stunden) ? r.stunden : []);
  const stundenArchivIds = (r) => (r && isA(r.stundenArchiv) ? r.stundenArchiv : []).map((x) => x && x.id).filter(isS);
  // docIds: alle vorhandenen Stunden-Dokumente der Reihe, auch solche, die nirgends gelistet sind.
  function neueStundenId(reihe, docIds) {
    const belegt = new Set([...stundenListe(reihe), ...stundenArchivIds(reihe), ...(docIds || [])]);
    return belegt.size ? neueId('s', belegt) : 's01';
  }
  // Der häufigste Wert, bei Gleichstand der größere. paare: [[wert, gewicht]]
  function haeufigster(paare) {
    const m = new Map();
    paare.forEach(([v, g]) => { if (isN(v) && v > 0) m.set(v, (m.get(v) || 0) + g); });
    return [...m].sort((a, b) => b[1] - a[1] || b[0] - a[0]).map((x) => x[0])[0] || null;
  }
  // Wie lang ist eine Stunde dieser Gruppe? Einträge desselben Wochentags zählen zusammen (3. und 4. Stunde = ein Block),
  // A- und B-Woche je halb. Ohne Minuten im Raster: die übliche Länge in der Reihe, dann Stundenzahl mal Schulstunde.
  // Wo der Plan keine Minuten nennt, gilt die Blocklänge der Schule (schulstunde). heute wählt den Plan, der gerade gilt.
  // o = { gruppe, gruppen (alle, für die Länge einer Schulstunde), stunden (Dokumente der Reihe), heute }
  function standardMinuten(o) {
    const raster = (g) => {
      const l = planListe(g), p = (o.heute && l.filter((x) => !x.ab || x.ab <= o.heute).pop()) || l[0];
      return p ? p.raster.map((e) => Object.assign({}, e, { minuten: blockMinuten(e) || undefined })) : [];
    };
    const jeSchulstunde = haeufigster((o.gruppen || []).flatMap(raster).filter((b) => b.stunde !== undefined).map((b) => [b.minuten, 1]));
    const tage = new Map();
    raster(o.gruppe).forEach((b) => { const k = b.wochentag + '|' + (b.turnus || 'jede'); if (!tage.has(k)) tage.set(k, { bs: [], gewicht: b.turnus === 'A' || b.turnus === 'B' ? 0.5 : 1 }); tage.get(k).bs.push(b); });
    const l = [...tage.values()];
    return haeufigster(l.map((t) => [t.bs.every((b) => isN(b.minuten)) ? t.bs.reduce((x, b) => x + b.minuten, 0) : null, t.gewicht]))
      || haeufigster((o.stunden || []).filter(isO).map((s) => [s.minuten, 1]))
      || (jeSchulstunde ? haeufigster(l.map((t) => [t.bs.length * jeSchulstunde, t.gewicht])) : null) || 45;
  }
  // Einstieg, Erarbeitung, Abschluss als Vorschlag: außen je rund ein Achtel in 5er-Schritten, der Rest in der Mitte.
  function grundPhasen(minuten, sprache) {
    const m = isN(minuten) && minuten > 0 ? minuten : 45;
    const rand = m >= 15 ? Math.max(5, Math.round(m / 8 / 5) * 5) : Math.max(1, Math.floor(m / 3));
    return [['einstieg', rand], ['erarbeitung', Math.max(1, m - 2 * rand)], ['abschluss', rand]].map(([typ, min], i) => ({
      id: 'p' + (i + 1), titel: phasenTyp({ phasentyp: typ }, sprache), phasentyp: typ, minuten: min, auftraege: [], folien: [] }));
  }
  function neueStunde(titel, unterthemaId, minuten, phasen) {
    return { schemaVersion: 2, titel: txt(titel), unterthemaId, tagesziel: '', minuten, phasen: phasen || [] };
  }
  // Eine Zeile je Stunde. Leere Zeilen und Aufzählungsstriche fallen weg, Zahlen bleiben ("1. Weltkrieg" ist ein Titel).
  const stundenTitel = (text) => String(text || '').split('\n').map((z) => z.replace(/^\s*[-*•]\s+/, '').trim()).filter(Boolean);
  // Paket 47: Eine ganze Reihe in einem Feld. Eine Zeile mit # davor oder Doppelpunkt am Ende ist ein Unterthema,
  // alle anderen Zeilen sind Stunden darunter. Stunden vor dem ersten Unterthema stehen in einer Gruppe ohne Namen.
  function gliederung(text) {
    const g = [];
    String(text || '').split('\n').forEach((roh) => {
      const z = roh.trim(), h = z.match(/^#+\s*(.*)$/), d = !h && !/^[-*•]\s/.test(z) && z.match(/^(.*\S)\s*:$/);
      if (h || d) { const name = (h ? h[1] : d[1]).replace(/\s*:$/, '').trim(); if (name) g.push({ name, titel: [] }); return; }
      const t = stundenTitel(z)[0]; if (!t) return;
      if (!g.length) g.push({ name: null, titel: [] });
      g[g.length - 1].titel.push(t);
    });
    return { gruppen: g, unterthemen: g.filter((x) => x.name).length, stunden: g.reduce((n, x) => n + x.titel.length, 0) };
  }
  // Vorschlag für den Roten Faden: ganze Wörter, höchstens 22 Zeichen.
  function kurzAus(name) {
    const w = txt(name).replace(/[?!.:]+$/, '').split(/\s+/); let k = w[0] || '';
    for (let i = 1; i < w.length && (k + ' ' + w[i]).length <= 22; i += 1) k += ' ' + w[i];
    return k.replace(/[,;]+$/, '');
  }
  // Ein Name mit Fragezeichen ist eine Leitfrage, sonst ein Titel. Vorhandene Felder bleiben, geändert wird das sichtbare.
  function unterthemaBenennen(u, name, kurz) {
    const n = Object.assign({}, u), t = txt(name);
    if (isS(n.leitfrage) || /\?$/.test(t)) n.leitfrage = t; else n.titel = t;
    n.kurzname = txt(kurz) || kurzAus(t);
    return n;
  }
  // Sorgt dafür, dass es zu jeder Gruppe ein Unterthema gibt. Gleicher Name wie ein vorhandenes: kein zweites.
  // ziele[i] ist das Unterthema der Gruppe i. utId: wohin Stunden ohne Unterthema kommen.
  function gruppenEinordnen(reihe, gruppen, utId) {
    let r = kopie(reihe); if (!isA(r.unterthemen)) r.unterthemen = [];
    const ziele = gruppen.map((g) => {
      if (!g.name) { r = mitUnterthema(r); return r.unterthemen.some((u) => u.id === utId) ? utId : r.unterthemen[r.unterthemen.length - 1].id; }
      const da = r.unterthemen.find((u) => [u.leitfrage, u.titel, u.kurzname].some((x) => normName(x) === normName(g.name)));
      if (da) return da.id;
      const neu = unterthemaBenennen(neuesUnterthema(r), g.name); r.unterthemen = r.unterthemen.concat([neu]); return neu.id;
    });
    return { reihe: r, ziele };
  }
  // Unabhängige Kopie einer Reihe samt Stunden. Die Kennungen der Stunden bleiben, sie gelten nur innerhalb der Reihe.
  // Varianten, Archiv und Änderungsliste bleiben beim Original.
  function reiheKopieren(reihe, stunden, o) {
    const r = kopie(reihe), st = {}, utIds = (isA(r.unterthemen) ? r.unterthemen : []).map((u) => u.id);
    ['id', 'unterthemenArchiv', 'stundenArchiv', 'aenderungen', 'archiviert'].forEach((k) => { delete r[k]; });
    const alt = txt(r.titel);
    Object.assign(r, { schemaVersion: 2, titel: txt(o.titel), jahrgang: jahrgangWert(o.jahrgang), stand: o.heute, quelle: 'Kopie von "' + alt + '"' });
    r.stunden = stundenListe(r).filter((id) => isO((stunden || {})[id]));
    r.stunden.forEach((id) => { st[id] = stundeKopieren(stunden[id], { unterthemaId: stunden[id].unterthemaId, utIds, gleicheReihe: true }); });
    return { reihe: r, stunden: st };
  }
  // Ohne Unterthema hängt eine Stunde in der Luft (Roter Faden, Tafel). Gibt es keines, entsteht eines mit dem Titel der Reihe.
  function mitUnterthema(reihe) {
    const r = kopie(reihe);
    if (!isA(r.unterthemen) || !r.unterthemen.length) r.unterthemen = [Object.assign(neuesUnterthema(r), { titel: txt(r.titel) || 'Unterthema 1', kurzname: txt(r.titel) || 'Unterthema 1' })];
    return r;
  }
  // Fügt Stunden-IDs ein: nach einer bestimmten Stunde, sonst ans Ende ihres Unterthemas. stunden: Dokumente der Reihe.
  function stundenEinfuegen(reihe, stunden, ids, o) {
    const r = kopie(reihe), l = stundenListe(r).filter((id) => !ids.includes(id));
    const uts = (r.unterthemen || []).map((u) => u.id), ziel = uts.indexOf(o.unterthemaId);
    let i = o.nach ? l.indexOf(o.nach) + 1 : 0;
    if (!i) l.forEach((id, k) => { const u = uts.indexOf(((stunden || {})[id] || {}).unterthemaId); if (u >= 0 && u <= ziel) i = k + 1; });
    l.splice(i, 0, ...ids);
    r.stunden = l;
    if (r.reife === 'skizze') r.reife = 'rahmen';
    return r;
  }
  // Unabhängige Kopie. o = { titel?, unterthemaId, utIds (der Zielreihe), gleicheReihe }
  // Varianten und archivierte Phasen bleiben beim Original, Verweise auf andere Stunden gelten nur in derselben Reihe.
  function stundeKopieren(s, o) {
    const n = kopie(s);
    delete n.id; delete n.phasenArchiv;
    n.schemaVersion = 2; n.unterthemaId = o.unterthemaId;
    if (isS(o.titel)) n.titel = o.titel;
    if (!o.gleicheReihe) delete n.braucht;
    n.phasen = (isA(n.phasen) ? n.phasen : []).filter(isO).map((p) => { const q = phaseInhalt(p); if (q.unterthemaId !== undefined && !(o.utIds || []).includes(q.unterthemaId)) delete q.unterthemaId; return q; });
    return n;
  }
  function stundeArchivieren(reihe, sid, datum) {
    const r = kopie(reihe), l = stundenListe(r), i = l.indexOf(sid);
    if (i < 0) return r;
    r.stunden = l.filter((x) => x !== sid);
    r.stundenArchiv = (isA(r.stundenArchiv) ? r.stundenArchiv : []).filter((x) => x && x.id !== sid).concat([{ id: sid, nach: i ? l[i - 1] : null, archiviert: datum }]);
    return r;
  }
  // Zurück an die alte Stelle, wenn die Stunde davor noch da ist, sonst ans Ende des Unterthemas.
  // Liegt das Unterthema selbst im Archiv, kommt es mit zurück. Gibt { reihe, unterthemaId } zurück.
  function stundeZurueck(reihe, stunden, sid) {
    let r = kopie(reihe);
    const e = (isA(r.stundenArchiv) ? r.stundenArchiv : []).find((x) => x && x.id === sid) || {};
    r.stundenArchiv = (isA(r.stundenArchiv) ? r.stundenArchiv : []).filter((x) => x && x.id !== sid);
    if (!r.stundenArchiv.length) delete r.stundenArchiv;
    let ut = ((stunden || {})[sid] || {}).unterthemaId;
    const da = () => (r.unterthemen || []).some((u) => u.id === ut);
    if (!da() && isA(r.unterthemenArchiv)) {
      const u = r.unterthemenArchiv.find((x) => x && x.id === ut);
      if (u) { r.unterthemen = (r.unterthemen || []).concat([u]); r.unterthemenArchiv = r.unterthemenArchiv.filter((x) => x !== u); if (!r.unterthemenArchiv.length) delete r.unterthemenArchiv; }
    }
    if (!da()) { r = mitUnterthema(r); ut = r.unterthemen[r.unterthemen.length - 1].id; }
    const l = stundenListe(r), gleichesUt = (id) => ((stunden || {})[id] || {}).unterthemaId === ut;
    if (e.nach === null && l.length && gleichesUt(l[0])) { r.stunden = [sid].concat(l); return { reihe: r, unterthemaId: ut }; }
    // Nach der alten Vorgängerin nur, wenn das Unterthema dort beginnt oder weitergeht, sonst risse es auseinander.
    const k = l.indexOf(e.nach), passt = k >= 0 && (gleichesUt(l[k]) || (k + 1 < l.length && gleichesUt(l[k + 1])));
    return { reihe: stundenEinfuegen(r, stunden, [sid], { unterthemaId: ut, nach: passt ? e.nach : null }), unterthemaId: ut };
  }
  // Wohin rückt ein Lauf, wenn die Stunde an seiner Position ins Archiv geht? Zur nächsten der Reihe, sonst zur vorigen, sonst keine.
  function ersatzPosition(reihe, stunden, sid) {
    const l = stundenListe(reihe), i = l.indexOf(sid), da = (id) => id && isO((stunden || {})[id]);
    const n = l.slice(i + 1).find(da) || l.slice(0, Math.max(0, i)).reverse().find(da);
    if (!n) return null;
    const p = (stunden[n].phasen || []).find((x) => isO(x) && isS(x.id));
    return p ? { stundeId: n, phaseId: p.id } : { stundeId: n };
  }

  // ---- Bausteine und fertige Verläufe (Paket 19) ---------------------------------------
  // Gelten für alle Fächer, der Text kommt in der Sprache des Fachs. Die mitgelieferten stehen hier im Code und bleiben,
  // wie sie sind. Eigene liegen in der Datenbank: bausteine/<id> { schemaVersion, name, phase: { de?, en? }, archiviert? }.
  // Zu einem mitgelieferten gibt es dort höchstens { archiviert }, wenn Leonart ihn weggelegt hat.
  const auf = (text, erwartungshorizont, symbol, extra) => Object.assign({ text, ebene: 1, symbole: symbol ? [symbol] : [], erwartungshorizont }, extra || {});
  const tpsBaustein = (sp, eh) => ({ titel: 'Think-Pair-Share', phasentyp: 'erarbeitung', sozialform: 'Partnerarbeit', minuten: 15, schrittweise: 'aufdecken', folien: [],
    auftraege: TPS_STANDARD[sp].map((x, i) => auf(x.name.toUpperCase() + ': ' + x.text, eh[i], '', { sozialform: x.sozialform })) });
  const exitBaustein = (sp) => ({ titel: FOLIEN_TEXTE[sp].exit, phasentyp: 'abschluss', sozialform: 'Einzelarbeit', minuten: 5, auftraege: [], folien: [{ id: 'f1', typ: 'exit', inhalt: { zeilen: kopie(EXIT_STANDARD[sp]) } }] });
  const BAUSTEINE = [
    { id: 'tps', name: 'Think-Pair-Share', kurz: 'Drei Aufträge, an der Tafel nacheinander aufgedeckt', phase: {
      de: tpsBaustein('de', ['Eigene Ideen in Stichpunkten.', 'Eine gemeinsame Auswahl mit Begründung.', 'Das Ergebnis und ein Grund dafür.']),
      en: tpsBaustein('en', ['Own ideas in note form.', 'A shared choice with reasons.', 'The result and one reason for it.']) } },
    { id: 'sprachhilfe', name: 'Sprachhilfe-Tabelle', kurz: 'Folie mit Satzanfängen, die du anpasst', phase: {
      de: { titel: 'Sprachhilfen', phasentyp: 'erarbeitung', sozialform: 'Plenum', minuten: 5, auftraege: [], folien: [{ id: 'f1', typ: 'tabelle', inhalt: { titel: 'Sprachhilfen', kopf: ['Das will ich tun', 'So kann ich es sagen'],
        zeilen: [['meine Meinung sagen', 'Ich finde, dass ...'], ['begründen', 'Das sieht man daran, dass ...'], ['zustimmen', 'Das sehe ich auch so, weil ...'], ['widersprechen', 'Das sehe ich anders, denn ...'], ['nachfragen', 'Was meinst du genau mit ...?']] } }] },
      en: { titel: 'Language help', phasentyp: 'erarbeitung', sozialform: 'Plenum', minuten: 5, auftraege: [], folien: [{ id: 'f1', typ: 'tabelle', inhalt: { titel: 'Language help', kopf: ['What I want to do', 'How I can say it'],
        zeilen: [['give my opinion', 'In my opinion, ...'], ['give a reason', 'You can see this because ...'], ['agree', 'I agree with you because ...'], ['disagree', 'I see it differently because ...'], ['ask back', 'What exactly do you mean by ...?']] } }] } } },
    { id: 'exit', name: 'Exit Ticket 3-2-1', kurz: 'Folie für die letzten Minuten', phase: { de: exitBaustein('de'), en: exitBaustein('en') } },
    { id: 'merk', name: 'Merkkasten', kurz: 'Leere Folie für den Merksatz', phase: {
      de: { titel: 'Sicherung', phasentyp: 'sicherung', sozialform: 'Plenum', minuten: 10, auftraege: [], folien: [{ id: 'f1', typ: 'merk', inhalt: { titel: 'Merken', text: '' } }] },
      en: { titel: 'Consolidation', phasentyp: 'sicherung', sozialform: 'Plenum', minuten: 10, auftraege: [], folien: [{ id: 'f1', typ: 'merk', inhalt: { titel: 'Remember', text: '' } }] } } },
  ];
  // Fertige Stundenverläufe, gerechnet für 80 Minuten. entwurf: von Claude geschrieben, von Leonart noch nicht geprüft.
  const vPhase = (titel, phasentyp, sozialform, minuten, auftraege, extra) => Object.assign({ titel, phasentyp, sozialform, minuten, auftraege: auftraege || [], folien: [] }, extra || {});
  const VERLAEUFE = [
    { id: 'text', name: 'Text erschließen', kurz: 'Vermuten, allein lesen, zu zweit vergleichen, sichern, übertragen', entwurf: true, phasen: {
      de: [vPhase('Einstieg', 'einstieg', 'Plenum', 10, [auf('Lies nur die Überschrift. Worum könnte es im Text gehen?', 'Vermutungen mit Bezug zur Überschrift, noch ohne Bewertung.', 'psychology')]),
        vPhase('Lesen', 'erarbeitung', 'Einzelarbeit', 20, [auf('Lies den Text und markiere höchstens fünf Schlüsselstellen.', 'Fünf Stellen oder weniger, verteilt über den ganzen Text.', 'menu_book'), auf('Fasse jeden Abschnitt in einem Satz zusammen.', 'Je Abschnitt ein Satz in eigenen Worten.', 'edit'),
          auf('Notiere eine Frage, die der Text offen lässt.', 'Eine Frage, die sich mit dem Text allein nicht beantworten lässt.', 'edit', { ebene: 2 })], { material: ['Text'] }),
        vPhase('Vergleichen', 'erarbeitung', 'Partnerarbeit', 15, [auf('Vergleicht eure Schlüsselstellen. Einigt euch auf die drei wichtigsten und begründet eure Wahl.', 'Drei Stellen, zu jeder ein Grund.', 'groups')]),
        vPhase('Sicherung', 'sicherung', 'Plenum', 15, [auf('Stellt eine Schlüsselstelle vor und erklärt, warum sie wichtig ist.', 'Stelle mit Zeile oder Vers, dazu der Grund.', 'forum'), auf('Halte die Kernaussage des Textes in zwei Sätzen fest.', 'Kernaussage in eigenen Worten, gestützt auf die vorgestellten Stellen.', 'edit')]),
        vPhase('Übertragen', 'transfer', 'Partnerarbeit', 15, [auf('Wo begegnet euch das Thema heute? Findet ein Beispiel und erklärt den Zusammenhang mit dem Text.', 'Ein konkretes Beispiel mit erkennbarem Bezug zum Text.', 'groups')]),
        exitBaustein('de')],
      en: [vPhase('Warm-up', 'einstieg', 'Plenum', 10, [auf('Read the title only. What could the text be about?', 'Guesses that refer to the title, not judged yet.', 'psychology')]),
        vPhase('Reading', 'erarbeitung', 'Einzelarbeit', 20, [auf('Read the text and highlight up to five key passages.', 'Five passages or fewer, spread over the whole text.', 'menu_book'), auf('Sum up each paragraph in one sentence.', 'One sentence per paragraph in their own words.', 'edit'),
          auf('Write down one question the text leaves open.', 'A question that cannot be answered with the text alone.', 'edit', { ebene: 2 })], { material: ['Text'] }),
        vPhase('Comparing', 'erarbeitung', 'Partnerarbeit', 15, [auf('Compare your key passages. Agree on the three most important ones and give reasons.', 'Three passages, one reason for each.', 'groups')]),
        vPhase('Results', 'sicherung', 'Plenum', 15, [auf('Present one key passage and explain why it matters.', 'Passage with line number and a reason.', 'forum'), auf('Write down the main message of the text in two sentences.', 'Main message in their own words, based on the passages presented.', 'edit')]),
        vPhase('Transfer', 'transfer', 'Partnerarbeit', 15, [auf('Where do you come across this topic today? Find an example and explain how it relates to the text.', 'A concrete example with a clear link to the text.', 'groups')]),
        exitBaustein('en')] } },
    { id: 'diskussion', name: 'Diskussion vorbereiten und führen', kurz: 'Position beziehen, Argumente sammeln, diskutieren, auswerten', entwurf: true, phasen: {
      de: [vPhase('Einstieg', 'einstieg', 'Plenum', 10, [auf('Lies die These. Stimmst du ihr zu? Nenne einen Grund.', 'Klare Position mit einem Grund, beides darf sich später ändern.', 'psychology')], { material: ['These'] }),
        vPhase('Argumente sammeln', 'erarbeitung', 'Einzelarbeit', 15, [auf('Sammle zwei Argumente für die These und zwei dagegen.', 'Vier Argumente, beide Seiten vertreten.', 'edit'), auf('Notiere zu einem Argument auf jeder Seite ein Beispiel oder eine Textstelle.', 'Zwei Belege, die zum Argument passen.', 'edit')]),
        vPhase('Vorbereitung in der Gruppe', 'erarbeitung', 'Gruppenarbeit', 15, [auf('Vergleicht eure Argumente. Wählt die drei überzeugendsten aus.', 'Drei Argumente, über die sich die Gruppe einig ist.', 'groups'), auf('Überlegt euch eine Antwort auf das beste Gegenargument.', 'Eine Antwort, die auf das Gegenargument eingeht.', 'groups')]),
        vPhase('Diskussion', 'diskussion', 'Plenum', 25, [auf('Diskutiert die These. Geht auf das ein, was vorher gesagt wurde.', 'Beiträge beziehen sich aufeinander und sind begründet.', 'forum', { kasten: { art: 'hilfe', text: '', punkte: ['Ich stimme dir zu, weil ...', 'Das sehe ich anders, denn ...', 'Kannst du ein Beispiel nennen?'] } })]),
        vPhase('Auswertung', 'sicherung', 'Einzelarbeit', 10, [auf('Welches Argument hat dich am meisten überzeugt? Begründe in zwei Sätzen.', 'Ein Argument aus der Diskussion mit eigener Begründung.', 'edit')]),
        exitBaustein('de')],
      en: [vPhase('Warm-up', 'einstieg', 'Plenum', 10, [auf('Read the statement. Do you agree? Give one reason.', 'A clear position with one reason, both may change later.', 'psychology')], { material: ['Statement'] }),
        vPhase('Collecting arguments', 'erarbeitung', 'Einzelarbeit', 15, [auf('Collect two arguments for the statement and two against it.', 'Four arguments, both sides covered.', 'edit'), auf('Add an example or a quote to one argument on each side.', 'Two pieces of evidence that fit the argument.', 'edit')]),
        vPhase('Preparing in groups', 'erarbeitung', 'Gruppenarbeit', 15, [auf('Compare your arguments. Choose the three most convincing ones.', 'Three arguments the group agrees on.', 'groups'), auf('Think of a reply to the best counter-argument.', 'A reply that responds to the counter-argument.', 'groups')]),
        vPhase('Discussion', 'diskussion', 'Plenum', 25, [auf('Discuss the statement. Respond to what others have said before you.', 'Contributions refer to each other and give reasons.', 'forum', { kasten: { art: 'hilfe', text: '', punkte: ['I agree with you because ...', 'I see it differently because ...', 'Could you give an example?'] } })]),
        vPhase('Looking back', 'sicherung', 'Einzelarbeit', 10, [auf('Which argument convinced you most? Explain in two sentences.', 'One argument from the discussion with a reason of their own.', 'edit')]),
        exitBaustein('en')] } },
    { id: 'gruppenpuzzle', name: 'Gruppenpuzzle', kurz: 'Expertengruppen, Stammgruppen, gemeinsame Antwort', entwurf: true, phasen: {
      de: [vPhase('Einstieg', 'einstieg', 'Plenum', 5, [auf('Lies die Frage der Stunde. Was weißt du schon darüber?', 'Vorwissen in Stichworten.', 'psychology')]),
        vPhase('Expertengruppen', 'erarbeitung', 'Gruppenarbeit', 25, [auf('Lest euren Text und klärt unbekannte Wörter.', 'Alle in der Gruppe können den Text mit eigenen Worten wiedergeben.', 'menu_book'), auf('Haltet die drei wichtigsten Punkte so fest, dass ihr sie erklären könnt.', 'Drei Punkte in Stichworten, bei allen in der Gruppe gleich.', 'edit')], { material: ['Ein Text je Expertengruppe'] }),
        vPhase('Stammgruppen', 'erarbeitung', 'Gruppenarbeit', 25, [auf('Erklärt euch nacheinander eure Themen. Wer zuhört, macht Notizen.', 'Notizen zu jedem Thema.', 'groups'), auf('Fragt nach, bis jeder von euch alle Themen erklären kann.', 'Rückfragen, danach eine kurze Erklärung ohne Notizen.', 'groups')]),
        vPhase('Sicherung', 'sicherung', 'Plenum', 20, [auf('Beantwortet die Frage der Stunde mit Punkten aus allen Themen.', 'Antwort, in der jedes Thema vorkommt.', 'forum')]),
        exitBaustein('de')],
      en: [vPhase('Warm-up', 'einstieg', 'Plenum', 5, [auf("Read today's question. What do you already know about it?", 'Prior knowledge in key words.', 'psychology')]),
        vPhase('Expert groups', 'erarbeitung', 'Gruppenarbeit', 25, [auf('Read your text and clear up new words.', 'Everyone in the group can retell the text in their own words.', 'menu_book'), auf('Note down the three most important points so that you can explain them.', 'Three points in key words, the same for everyone in the group.', 'edit')], { material: ['One text per expert group'] }),
        vPhase('Home groups', 'erarbeitung', 'Gruppenarbeit', 25, [auf('Take turns explaining your topics. Listeners take notes.', 'Notes on every topic.', 'groups'), auf('Ask questions until each of you can explain all the topics.', 'Questions, then a short explanation without notes.', 'groups')]),
        vPhase('Results', 'sicherung', 'Plenum', 20, [auf("Answer today's question using points from all the topics.", 'An answer that includes every topic.', 'forum')]),
        exitBaustein('en')] } },
    { id: 'schreiben', name: 'Schreiben und überarbeiten', kurz: 'Beispiel ansehen, Kriterien finden, schreiben, Rückmeldung geben', entwurf: true, phasen: {
      de: [vPhase('Einstieg', 'einstieg', 'Plenum', 10, [auf('Lies den Beispieltext. Was ist gut gelungen?', 'Zwei oder drei gelungene Stellen, am Text gezeigt.', 'menu_book')], { material: ['Beispieltext'] }),
        vPhase('Kriterien', 'erarbeitung', 'Partnerarbeit', 10, [auf('Leitet aus dem Beispiel drei Kriterien für einen guten Text ab.', 'Drei Kriterien, die sich am eigenen Text überprüfen lassen.', 'groups')]),
        vPhase('Schreiben', 'erarbeitung', 'Einzelarbeit', 30, [auf('Plane deinen Text in Stichpunkten.', 'Stichpunkte in sinnvoller Reihenfolge.', 'edit'), auf('Schreibe deinen Text. Achte auf die drei Kriterien.', 'Vollständiger Entwurf, die Kriterien sind erkennbar.', 'edit')]),
        vPhase('Rückmeldung', 'vertiefung', 'Partnerarbeit', 15, [auf('Tauscht eure Texte. Nennt eine gelungene Stelle und gebt einen Tipp zu einem Kriterium.', 'Je Text ein Lob mit Textstelle und ein Tipp, der sich umsetzen lässt.', 'groups'), auf('Überarbeite deinen Text mit dem Tipp.', 'Mindestens eine sichtbare Verbesserung.', 'edit', { sozialform: 'Einzelarbeit' })]),
        vPhase('Sicherung', 'sicherung', 'Plenum', 10, [auf('Lies einen Satz vor, den du verbessert hast. Was ist jetzt besser?', 'Satz vorher und nachher, mit Bezug auf ein Kriterium.', 'forum')]),
        exitBaustein('de')],
      en: [vPhase('Warm-up', 'einstieg', 'Plenum', 10, [auf('Read the model text. What works well?', 'Two or three good passages, shown in the text.', 'menu_book')], { material: ['Model text'] }),
        vPhase('Criteria', 'erarbeitung', 'Partnerarbeit', 10, [auf('Use the model to work out three criteria for a good text.', 'Three criteria they can check in their own text.', 'groups')]),
        vPhase('Writing', 'erarbeitung', 'Einzelarbeit', 30, [auf('Plan your text in note form.', 'Notes in a sensible order.', 'edit'), auf('Write your text. Keep the three criteria in mind.', 'A complete draft that shows the criteria.', 'edit')]),
        vPhase('Feedback', 'vertiefung', 'Partnerarbeit', 15, [auf('Swap texts. Point out one good passage and give one tip on a criterion.', 'For each text, praise with a passage and a tip that can be put into practice.', 'groups'), auf('Improve your text using the tip.', 'At least one visible improvement.', 'edit', { sozialform: 'Einzelarbeit' })]),
        vPhase('Results', 'sicherung', 'Plenum', 10, [auf('Read out one sentence you improved. What is better now?', 'The sentence before and after, linked to a criterion.', 'forum')]),
        exitBaustein('en')] } },
  ];
  const sprachId = (sprache) => (sprache === 'en' ? 'en' : 'de');
  // Verteilt die Minuten im Verhältnis der Vorlage: in 5er-Schritten, jede Phase bekommt mindestens einen.
  // Was nicht in 5er-Schritte passt, geht in die längste Phase. Reicht die Zeit dafür nicht, wird auf Minuten gerundet.
  function verteileMinuten(teile, minuten) {
    const m = isN(minuten) && minuten > 0 ? Math.round(minuten) : 45, n = teile.length; if (!n) return [];
    const schritt = m >= n * 5 ? 5 : 1, felder = Math.max(n, Math.floor(m / schritt)), summe = teile.reduce((a, b) => a + b, 0);
    const soll = teile.map((t) => (t / summe) * felder), hat = soll.map((x) => Math.max(1, Math.floor(x)));
    let rest = felder - hat.reduce((a, b) => a + b, 0);
    while (rest > 0) { const i = soll.reduce((b, x, k) => (x - hat[k] > soll[b] - hat[b] + 1e-9 ? k : b), 0); hat[i] += 1; rest -= 1; }
    while (rest < 0) { const i = hat.reduce((b, x, k) => (x > 1 && (hat[b] <= 1 || x - soll[k] > hat[b] - soll[b] + 1e-9) ? k : b), 0); if (hat[i] <= 1) break; hat[i] -= 1; rest += 1; }
    const aus = hat.map((x) => x * schritt), lang = aus.indexOf(Math.max(...aus)), uebrig = m - aus.reduce((a, b) => a + b, 0);
    if (uebrig > 0) aus[lang] += uebrig;
    return aus;
  }
  // Phasen eines fertigen Verlaufs für eine Stunde dieser Länge, mit eigenen IDs. Unbekannter Verlauf: null.
  function verlaufPhasen(id, minuten, sprache) {
    const v = VERLAEUFE.find((x) => x.id === id); if (!v) return null;
    const l = v.phasen[sprachId(sprache)], min = verteileMinuten(l.map((p) => p.minuten), minuten);
    return l.reduce((s, p, i) => phaseHolen(s, Object.assign({}, p, { minuten: min[i] })).stunde, { phasen: [] }).phasen;
  }
  // Mitgelieferte und eigene Bausteine in einer Liste. docs: { id: Dokument } aus bausteine/.
  // Ergebnis: [ { id, name, kurz, phase: { de?, en? }, eigen, archiviert } ], mitgelieferte zuerst, eigene nach Namen.
  function bausteinListe(docs) {
    const d = docs || {}, fest = new Set(BAUSTEINE.map((b) => b.id));
    return BAUSTEINE.map((b) => ({ id: b.id, name: b.name, kurz: b.kurz, phase: b.phase, eigen: false, archiviert: (d[b.id] || {}).archiviert === true }))
      .concat(Object.keys(d).filter((id) => !fest.has(id) && isO(d[id]) && isO(d[id].phase) && (isO(d[id].phase.de) || isO(d[id].phase.en)))
        .map((id) => ({ id, name: txt(d[id].name) || id, kurz: '', phase: d[id].phase, eigen: true, archiviert: d[id].archiviert === true })).sort((a, b) => a.name.localeCompare(b.name, 'de')));
  }
  // Die Phase in der Sprache des Fachs. Gibt es sie nur in der anderen, kommt diese, und fremd ist wahr.
  function bausteinPhase(b, sprache) {
    const sp = sprachId(sprache), p = (b && b.phase) || {}, da = isO(p[sp]) ? sp : sp === 'en' ? 'de' : 'en';
    return isO(p[da]) ? { phase: kopie(p[da]), sprache: da, fremd: da !== sp } : null;
  }
  // Baustein aus einer Phase. alt: vorhandenes Dokument, das ersetzt wird (die andere Sprache bleibt stehen).
  // Was nur zu dieser Stunde gehört, kommt nicht mit: Variante, Unterthema, Herkunft und die private Notiz.
  function bausteinAusPhase(phase, o) {
    const p = bereinigePhase(phase); ['unterthemaId', 'herkunft', 'notizPrivat'].forEach((k) => delete p[k]);
    const zeit = (o.zeit || new Date()).toISOString(), alt = isO(o.alt) ? kopie(o.alt) : { schemaVersion: 2, erstellt: zeit };
    return Object.assign(alt, { name: txt(o.name), phase: Object.assign({}, alt.phase, { [sprachId(o.sprache)]: p }), geaendert: zeit });
  }
  const bausteinId = (name, belegt) => reiheId(name, new Set((belegt || []).concat(BAUSTEINE.map((x) => x.id))));
  // Setzt den Inhalt einer Phase in eine vorhandene Phase ein: Aufträge und Folien ans Ende, mit neuen IDs. o wie bei phaseHolen.
  // Titel, Art, Sozialform und Minuten der vorhandenen Phase bleiben. Ergebnis: { stunde, folieId (erste neue Folie oder null) }
  function phaseErgaenzen(s, phaseId, phase, o) {
    const n = phaseHolen(s, phase, Object.assign({}, o, { index: undefined })).stunde, q = n.phasen.pop(), p = n.phasen.find((x) => isO(x) && x.id === phaseId);
    if (!p) return { stunde: s, folieId: null };
    const neu = folienFolge(q, { alle: true }).filter((f) => f.typ !== 'aufgaben');
    if (neu.length) {
      let l = folienFolge(p, { alle: true });
      if (!(isA(p.auftraege) ? p.auftraege : []).concat(q.auftraege).some((a) => isO(a) && txt(a.text))) l = l.filter((f) => f.gespeichert || f.typ !== 'aufgaben');
      setzeFolienFolge(p, l.concat(neu));
    }
    p.auftraege = (isA(p.auftraege) ? p.auftraege : []).concat(q.auftraege);
    if (q.schrittweise && !p.schrittweise) p.schrittweise = q.schrittweise;
    if (isA(q.material) && q.material.length) p.material = (isA(p.material) ? p.material : []).concat(q.material);
    ['differenzierung', 'vertiefung', 'gedanken'].forEach((k) => { if (isS(q[k])) p[k] = [p[k], q[k]].filter(isS).join('\n\n'); });
    return { stunde: n, folieId: neu.length ? neu[0].id : null };
  }
  // Woher eine geholte Phase kommt: phase.herkunft { reiheId, stundeId, phaseId, stunde (Titel beim Holen) }, reine Auskunft für Leonart.
  const herkunftVon = (reihe, stundeId, stunde, phase) => ({ reiheId: reihe, stundeId, phaseId: phase.id, stunde: txt((stunde || {}).titel) || stundeId });

  root.UO = {
    STILE, TAFEL_TEXTE, tafelDaten, tafelEinordnung, einordnung,
    START_ID, folienDerPhase, erwartung, sozialformText,
    FOLIENTYPEN, TPS_STANDARD, TPS_MAX, tpsMinuten, auftragsMinuten, SOZIALFORMEN, BOXARTEN, BOX_MAX, kastenDaten, MINDMAP_MAX, AUFGABEN_ID, FOLIEN_TEXTE, EXIT_STANDARD, folienTypText, folienFolge, folieName, folieInhalt, folienSchritt, halte, schrittZahl, SCHRITTWEISE, hatExitTicket, neueFolie, setzeFolienFolge, lageDaten, zuschnittDaten, bildDrehen, bildSpiegeln, MERK_GROESSEN, TABELLE_MAX, tabelleSpalten, tabelleGroesse,
    PHASENTYPEN, phasenTyp, sozialSumme, materialListe, materialZeile, materialAusText,
    ARTEN, WOCHENTAGE,
    pruefeFach, pruefeLerngruppe, pruefeReihe, pruefeStunde, pruefeLauf, pruefeTermin, pruefeLogbuch, pruefeEntscheidungen, pruefeKalender, pruefeFeiertage, schuljahrVon, STATI, TERMINTYPEN, WIRKUNGEN, bloecke, bewerte, zaehle, betroffeneEreignisse,
    lernweg, faden, anzahlAuftraege, unsicherText, tageZwischen, datumDe, datumEn, bereichDe,
    stundenplaene, planAm, planListe, planSetzen, hatRaster, ankerFehlt, ankerAus, wochenTyp, rasterText, schulstunde, blockMinuten, naechstesSchuljahr, gruppeWeiter, WOCHENTAGE,
    heuteIso, plusTage, wocheVon, kw, tagGruppen, naechsterTag, stundenText, standImLauf, zuordnen, kursName, fristen,
    utName, neuesUnterthema, bereinigeUnterthemen, aoStationen, bereinigeAo, bereinigeReihe, aoAusUnterthemen, phaseHolen, phasenQuellen,
    verschiebe, neueId, neuePhase, neuerAuftrag, verschiebeAuftrag, ordneStunden, fassungsId, fassung, bereinigeStunde, phasenMinuten, gleich, stabil, pfadText, neueFehler,
    pruefeVariante, varianteVon, variantenDocId, phaseInhalt, gleichePhase, variantenDoc, variantenListe, variantenSchritte, setzeVariante,
    phaseArchivieren, phaseZurueck, variantenDerStunde, variantenNutzung, nutzungText, auftragHolen, auftragQuellen,
    AUFTRAG_STATI, STATUS_TEXT, auftragKey, auftragZuKey, offeneAuftraege, auftragsStand, fertigImLauf, fortschrittImLauf, mitAbweichungen, setzeAbweichung, abschlussVorschlag, laufId, timerRest, uhrStand, timerText,
    LEISTUNGSARTEN, KORREKTUR_TAGE, NOTEN_TAGE, AUFBAU_VORLAGEN, leistungsart, leistungsartText, notenGewicht, halbjahrGrenze, halbjahrVon, plusSchultage, leistungsFristen, leistungsFristListe, notenStand, notenStandText, notenFehlen, notenschlussFristen,
    stundenPdf, schuelerBlatt, dateiName, SAMMLUNGEN, pfadBekannt, baueSicherung, leseSicherung, vergleicheSicherung, bildIds, bildIdsTauschen, mindmapPlaetze, mindmapMass, platzDaten, MINDMAP_FLAECHE, phasenVergleich, wortVergleich, phasenName, zufallsgruppen, GRUPPEN_MIN, GRUPPEN_MAX, suchIndex, suche, nachbereitung, uebernehme,
    verlaufsplan, pruefeEigenKalender, EIGENE_ARTEN,
    unterrichtstage, faelligAm, mitgebracht, setzeMitnahme,
    abhaengigkeiten, zeilenZuEintraegen, vorbereitungStand, setzeVorbereitet, stundenUnterschied, stundenHistorie,
    stundenArchivIds, neueStundenId, standardMinuten, grundPhasen, neueStunde, stundenTitel, mitUnterthema, stundenEinfuegen, stundeKopieren, stundeArchivieren, stundeZurueck, ersatzPosition,
    gliederung, kurzAus, unterthemaBenennen, gruppenEinordnen, reiheKopieren, jahrgangWert, terminLage, naechsterFreierTag,
    BAUSTEINE, VERLAEUFE, verteileMinuten, verlaufPhasen, bausteinListe, bausteinPhase, bausteinAusPhase, bausteinId, phaseErgaenzen, herkunftVon,
    REIFEN, REIFE_TEXT, reifeVon, ausgearbeitet, nurPhasen, katalogFilter, jahrgaenge, reiheId, neueReihe,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.UO;
})(typeof window !== 'undefined' ? window : globalThis);
