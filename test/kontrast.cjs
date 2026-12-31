// Kontrastprüfung (WCAG 2.x) aller sichtbaren Texte in Dashboard, Dialog, Reihen, Editor, Kalender und Prüfung.
// Aufruf nach node tools/build.mjs: node test/kontrast.cjs <store.json>  (store.json: Pfad -> Dokument, z. B. aus .daten/)
// Meldet Texte unter 4,5:1 (große Schrift 3:1) und zwischen 4,5 und 7:1. Endet mit Code 1, wenn etwas unter AA liegt.
// Klicks mit ? davor sind wahlfrei (nur, wenn der Knopf da ist).
// Misst den Kontrast jedes sichtbaren Textes gegen seinen tatsächlichen Hintergrund (WCAG 2.x).
const {chromium}=require('playwright');const fs=require('fs');
const store=JSON.parse(fs.readFileSync(process.argv[2]));
const faelle=[['heute-karten','heute',null],['heute-woche','heute','#dash-woche'],['heute-woche-vor','heute','#dash-woche|#dash-vor'],['heute-tag','heute','#dash-tag'],['heute-tag-fr','heute','#dash-tag|#dash-vor'],['heute-tag-weiter','heute','#dash-tag|#dash-vor|#dash-vor'],['dialog','heute',process.env.DIALOG||'#std-religion-gk11-2026-27-2026-12-11'],['katalog','katalog',null],['katalog-filter','katalog','#kf-'+(process.env.KFACH||'test')],['katalog-neu','katalog','#kat-neu'],['logbuch','heute','.zuletzt button.std'],['reihen','reihen',null],['kalender','kalender',null],['pruefung','pruefung',null],['prompts','prompts',null],['editor','editor',null],['editor-entwurf','editor','.ed-plus|#ed-speichern'],['editor-extra','editor','.ed-extra summary|#ed-fassungen summary'],['editor-unterthemen','editor','#ed-uts'],['editor-ut-neu','editor','#ed-uts|#ed-ut-plus|#ed-speichern'],['editor-tafel-gross','editor','#ed-gross'],['editor-tafel-phase2','editor','#ed-fol-'+(process.env.KPHASE||'p2')+'|#ed-gross'],['editor-varianten','editor','#ed-var-'+(process.env.KPHASE||'p2')+' > summary|#ed-'+(process.env.KPHASE||'p2')+'-holen'],['editor-varwahl','editor','#ed-'+(process.env.KPHASE||'p2')+'-holen|#ed-holen-0-0|#ed-speichern'],['unterricht-wahl','unterricht',null],['unterricht',process.env.KUNT_HASH||'unterricht',(process.env.KUNT||'#un-start-test-g1|?#un-los|#un-a-a1-erledigt')+'|#un-timer-3|'+(process.env.KOFFEN||'#un-a-a1-offen')],['unterricht-abschluss','unterricht',(process.env.KUNT||'#un-start-test-g1|?#un-los|#un-a-a1-erledigt')+'|#un-abschluss'],['tafel','unterricht',(process.env.KUNT||'#un-start-test-g1|?#un-los|#un-a-a1-erledigt')+'|#un-timer-3|=tafel'],['tafel-menue','unterricht',(process.env.KUNT||'#un-start-test-g1|?#un-los')+'|=tafel|.tf-menue summary']];
// Paket 24, Teil 2: Editor mit zugeklappten Phasen
faelle.push(['editor-zu','editor',null]);
// 26.12.2026: Tafel eingefroren
faelle.push(['unterricht-eis','unterricht',(process.env.KUNT||'#un-start-test-g1|?#un-los')+'|#un-eis']);
// Paket 27: Lehreransicht mit eingeklappten Tafel-Werkzeugen, Prüfung mit allen Dokumenten
faelle.push(['unterricht-zu','unterricht',(process.env.KUNT||'#un-start-test-g1|?#un-los')],['pruefung-alle','pruefung','#pr-alle']);
// Paket 26, Teil B und C: Folienkacheln, Phase holen, Vorschau an der Phase, Advance Organizer im Editor und groß.
faelle.push(['editor-kacheln','editor','#ed-'+(process.env.KPHASE||'p1')+'-fo-plus'],['editor-phholen','editor','#ed-phase-holen'],['editor-ao','editor','#ed-ao'],['editor-ao-gross','editor','#ed-ao|#ed-ao-gross']);
// Paket 28: so, wie Leonart die App sieht (eine Phase offen, speichert von selbst): Mehr aufgeklappt, Hinweis "Noch nicht gespeichert", Lehreransicht gestartet
faelle.push(['editor-mehr-zu','editor','.ed-phase-mehr > summary|#ed-stunde-mehr > summary|#ed-reihe-mehr > summary'],['editor-leer-zu','editor','.ed-folie [data-f$=".text"]|=~Enter|=~Warten'],['unterricht-wechsel-zu','unterricht',(process.env.KUNT||'#un-start-test-g1|?#un-los')+'|#un-wechsel > summary']);
// Kommentar 30.12.2026: Eigenschaften der Folie rechts neben ihr (Tabelle, Merkkasten), Phase KPHASE
const eig='#ed-fol-'+(process.env.KPHASE||'p2')+'|#ed-'+(process.env.KPHASE||'p2')+'-fo-plus|#ed-'+(process.env.KPHASE||'p2')+'-fo-neu-';
faelle.push(['editor-eigen-tabelle-zu','editor',eig+'tabelle'],['editor-eigen-merk-zu','editor',eig+'merk|#ed-'+(process.env.KPHASE||'p2')+'-eig-g-gross'],['editor-eigen-mindmap-zu','editor',eig+'mindmap|#ed-karten .ed-folie .tf-mm-mitte'],['editor-eigen-exit-zu','editor',eig+'exit|#ed-karten .ed-folie .tf-exit-zahl']);
// Paket 15: Termine, Termin bearbeiten, Stundendialog mit Planung (KTERMINE: Lerngruppe als fach-id, KTERMIN: Termin-ID)
// Paket 29: Stunden anlegen, kopieren, archivieren. KLEER: Kennung einer Reihe ohne Stunden, zum Beispiel englisch-the-kite-runner
faelle.push(['editor-stunde-neu','editor','#ed-stunde-neu|#ed-neu-ok'],['editor-stunden-neu','editor','#ed-stunden-neu'],['editor-archiviert','editor','#ed-stunde-archiv|=~Warten|#ed-starchiv > summary']);
// Paket 19: fertiger Verlauf beim Anlegen, Bausteine als neue Phase und in einer Phase, sichern
const kp='#ed-'+(process.env.KPHASE||'p2');
faelle.push(['editor-verlauf-zu','editor','#ed-stunde-neu|#ed-neu-verlauf:=text|#ed-neu-verlauf-mehr > summary'],['editor-bausteine-zu','editor','#ed-phase-neu|#ed-phase-baustein|#ed-bs-merk-aendern|=~Warten|.ed-bs-weg > summary'],['editor-baustein-phase-zu','editor','#ed-fol-'+kp.slice(4)+'|'+kp+'-mehr > summary|'+kp+'-baustein'],['editor-baustein-sichern-zu','editor','#ed-fol-'+kp.slice(4)+'|'+kp+'-mehr > summary|'+kp+'-bssichern']);
// Paket 46: Wegweiser und zugeklappte Karten
faelle.push(['hilfe','hilfe',''],['heute-zu','heute',''],['klassen-zu','klassen',''],['unterricht-heute-zu','unterricht','']);
// Paket 26 D: Varianten vergleichen, auch das Gleiche und am Handy. KVAR: Phase mit mehreren Varianten
if(process.env.KVAR)faelle.push(['editor-vergleich','editor','#ed-fol-'+process.env.KVAR+'|#ed-var-'+process.env.KVAR+' > summary|#ed-var-'+process.env.KVAR+'-vergleich|#vg-alles']);
// Paket 42: Suche mit Logbuch
faelle.push(['suche-logbuch','heute','#such-knopf|#su-feld:=e 2026']);
// Paket 44: Blatt für Fehlende
faelle.push(['editor-pdf-schueler','editor','#ed-pdf|#pdf-fuer:=schueler']);
// Paket 30: Klassen und Stundenplan. KKLASSE: Lerngruppe als fach-id
faelle.push(['klassen','klassen','']);if(process.env.KKLASSE){const l=process.env.KKLASSE,i=l.indexOf('-'),g='faecher/'+l.slice(0,i)+'/lerngruppen/'+l.slice(i+1);store[g+'/fassungen/2026-12-01T00-00-00']={schemaVersion:2,gesichert:'2026-12-01T00:00:00.000Z',grund:'x',dokument:{...store[g],name:'Früher'}};
faelle.push(['klassen-fassungen','klassen','#kl-fassungen-'+l+'|#fa-0'],['klassen-plan','klassen','#kl-plan-'+process.env.KKLASSE],['klassen-aendern','klassen','#kl-aendern-'+process.env.KKLASSE],['klassen-weiter','klassen','#kl-weiter-'+process.env.KKLASSE],['klassen-verlauf','klassen','#kl-verlauf-'+process.env.KKLASSE+' > summary'],['klassen-fach','klassen','#kl-fach-neu']);}
// Paket 31: Hausaufgabe und Merkzettel. KMIT: Lerngruppe als fach-id mit Unterricht am 11.12.2026, offener Hausaufgabe und Merkzettel davor
if(process.env.KMIT){const u='#unt-'+process.env.KMIT;faelle.push(['mit-heute','heute',''],['mit-dialog','heute','#std-'+process.env.KMIT+'-2026-12-11'],['mit-unterricht','heute',u+'|?#un-los'],['mit-unterricht-zu','heute',u+'|?#un-los|#un-ha-nehmen|#un-ha-tafel|#un-mit input'],['mit-abschluss','heute',u+'|?#un-los|#un-abschluss']);}
// Pakete 16, 32, 33, 23: KNEU=1 mit den echten Daten prüft Kalender, Dialoge, Sicherung, Suche und Nachbereitung (Zusätze nur im Speicher)
if(process.env.KNEU){const L='faecher/englisch/laeufe/lk11-2026-27-individual-and-society/stunden/2026-12-10',s8=store['faecher/englisch/reihen/individual-and-society/stunden/s08'];
store[L]={schemaVersion:2,datum:'2026-12-10',stundeId:'s08',abgeschlossen:true,nachbereitet:false,notiz:'Bild zu dunkel',auftraege:{[s8.phasen[0].auftraege[1].id]:'offen'},abweichungen:[{ziel:{typ:'auftrag',id:s8.phasen[0].auftraege[0].id},neu:'Kürzer'}]};
store['faecher/englisch/laeufe/lk11-2026-27-individual-and-society'].ende='2026-12-15';
store['kalendereigen/2026-27']={schemaVersion:2,schuljahr:'2026-27',ereignisse:[{uid:'k1',von:'2026-12-17',bis:'2026-12-17',titel:'Exkursion',art:'frei',hinweis:'Aufgaben bereitstellen'},{uid:'k2',von:'2026-12-16',bis:'2026-12-16',titel:'Kurzstunden',art:'verkuerzt',minuten:30}]};
faelle.push(['neu-kalender','kalender',''],['neu-termin','kalender','#ke-neu|#ke-art:=verkuerzt'],['neu-tag','kalender','#lgwahl:=englisch|lk11-2026-27'.replace('|','%7C')+'|#kv-2026-12-17'],['neu-ferien','kalender','#jahrwahl:=2027-28|#kf-neu'],['neu-sichern','sichern',''],['neu-suche','heute','#such-knopf|#su-feld:=Socratic'],['neu-pdf','editor','?#ed-pdf'],['neu-nach','heute','#nach-0'],['neu-heute','heute','']);}
if(process.env.KLEER)faelle.push(['editor-leere-reihe','katalog','#kat-'+process.env.KLEER]);
if(process.env.KTERMINE){faelle.push(['termine','heute','#termine-'+process.env.KTERMINE]);faelle.push(['termin','heute','#termine-'+process.env.KTERMINE+'|#tl-'+process.env.KTERMIN]);faelle.push(['dialog-planung','heute',(process.env.DIALOG||'button.std.haupt')+'|#pl-historie > summary|#pl-position > summary']);faelle.push(['editor-planung','editor','#ed-planung > summary']);faelle.push(['unterricht-planung','unterricht',(process.env.KUNT||'#un-start-test-g1').split('|')[0]]);}
// Paket 5b: mit KFOLIEN=1 auch die festen Folien (die Stunde im Editor braucht in Phase p1 die Folien f1 bis f9, siehe handoff.md, Paket 5c).
if(process.env.KFOLIEN)['aufgaben','f1','f2','f3','f4','f5','f6','f7','f8','f9'].forEach(f=>faelle.push(['editor-folie-'+f,'editor','#ed-folf-'+f+'|#ed-gross']));
// Paket 14: KTPS = Klickfolgen nach KUNT, mit ; getrennt (zum Beispiel '#un-ph-p1|#un-fo-f20;#un-ph-p7|#un-fo-f15').
if(process.env.KTPS)process.env.KTPS.split(';').forEach((k,i)=>faelle.push(['unterricht-tps-'+i,'unterricht',(process.env.KUNT||'#un-start-test-g1|?#un-los')+'|'+k]));
if(process.env.KFOLIEN)faelle.push(['unterricht-folien','unterricht',(process.env.KUNT||'#un-start-test-g1|?#un-los')+'|#un-fo-f1']);
// Paket 47: eigene Einheit planen. Dazu eine weggelegte Reihe, nur im Speicher
{const frei=Object.keys(store).filter(k=>/^faecher\/[^/]+\/reihen\/[^/]+$/.test(k)).map(k=>k.split('/')).find(([,f,,r])=>!Object.entries(store).some(([k,l])=>k.startsWith('faecher/'+f+'/laeufe/')&&k.split('/').length===4&&l.reiheId===r)),f0=Object.keys(store).find(k=>/^faecher\/[^/]+$/.test(k));
store[f0+'/reihen/weggelegt-x']={schemaVersion:2,titel:'Weggelegt',jahrgang:9,ziele:[],unterthemen:[],stunden:[],reife:'skizze',archiviert:'2026-12-01'};
faelle.push(['plan-weg-zu','katalog','#k-weg > summary'],['plan-termin-zu','editor','#ed-termin-aendern|#kz-ende:=2026-12-01'],['plan-unterthema-zu','editor','.ed-ut-kopf .link >> nth=0'],['plan-mehrere-zu','editor','#ed-stunden-neu|#ed-neu-text:=# Thema'],['plan-reihe-zu','editor','#ed-reihe-mehr > summary|#ed-reihe-aendern'],['plan-gesperrt-zu','editor','#ed-reihe-mehr > summary|#ed-reihe-weg']);
if(frei)faelle.push(['plan-leer-zu','katalog','#kat-'+frei[1]+'-'+frei[3]],['plan-zuweisen-zu','katalog','#kat-'+frei[1]+'-'+frei[3]+'|#ed-zuweisen']);}
// Paket 26 E: Zufallsgruppen und große Uhr
{const u=process.env.KUNT||'#un-start-test-g1|?#un-los';faelle.push(['unterricht-gruppen','unterricht',u+'|#un-gr-zahl:=23|#un-gr-2|#un-timer-5'],['unterricht-uhr','unterricht',u+'|#un-timer-5|#un-timer-gross'],['unterricht-stoppuhr-zu','unterricht',u+'|#un-uhrknopf|#un-stoppuhr|#un-uhrknopf|#un-timer-pause']);}
// Paket 36: Stunde vom Hinweis aus schließen, letzte Phase ohne Exit Ticket (vierter Wert: eigener Speicher für diesen Fall)
{const u=process.env.KUNT||'#un-start-test-g1|?#un-los',ohne=JSON.parse(JSON.stringify(store));Object.values(ohne).forEach(s=>(s&&Array.isArray(s.phasen)?s.phasen:[]).forEach(p=>{if(p&&Array.isArray(p.folien))p.folien=p.folien.filter(f=>f&&f.typ!=='exit');}));
// Eine Stunde läuft in einem anderen Fenster und steht im Logbuch
const zu=JSON.parse(JSON.stringify(store)),lk=Object.keys(zu).find(k=>/^faecher\/[^/]+\/laeufe\/[^/]+$/.test(k)&&zu[k].status==='laufend'&&Object.keys(zu).some(s=>s.startsWith(k.split('/laeufe/')[0]+'/reihen/'+zu[k].reiheId+'/stunden/'))),f=lk.split('/')[1],sk=Object.keys(zu).find(s=>s.startsWith('faecher/'+f+'/reihen/'+zu[lk].reiheId+'/stunden/')&&s.split('/').length===6),ph=zu[sk].phasen[0].id,sid=sk.split('/')[5];
zu[lk+'/stunden/2026-12-11']={schemaVersion:2,datum:'2026-12-11',stundeId:sid,auftraege:{},phaseId:ph};zu['live/tafel']={aktiv:true,von:'anderes',t:Date.now(),fach:f,laufId:lk.split('/')[3],reiheId:zu[lk].reiheId,sid,phaseId:ph,datum:'2026-12-11'};
faelle.push(['unterricht-schliessen-zu','heute','#stunde-schliessen|#ab-notiz:=Notiz',zu],['unterricht-exit-zu','unterricht',u+'|.un-ph >> nth=-1|#un-exit-fehlt',ohne]);}
// Paket 14: Material mit Feldern
faelle.push(['editor-material-zu','editor','.ed-phase-mehr > summary >> nth=0|[id$="-mat-neu"] >> nth=0|.ed-mat-kopf input >> nth=-1:=Text (CC BY 4.0)|.ed-mat-kopf .link >> nth=-1']);
(async()=>{const b=await chromium.launch();let schlecht=0;const ausfall=[];
// NUR=Muster prüft nur passende Fälle, zum Beispiel NUR='editor-(stunde|archiv)'
const rest=faelle.filter(f=>!process.env.NUR||new RegExp(process.env.NUR).test(f[0]));
// Jeder Fall hat seine eigene Seite, deshalb laufen vier gleichzeitig.
await Promise.all([1,2,3,4].map(async()=>{while(rest.length){const [name,hash,klick,eigen]=rest.shift();
const p=await b.newPage({viewport:{width:1280,height:900}});p.setDefaultTimeout(6000);
await p.addInitScript(([d,h,zu])=>{window.__UO_HEUTE=h;window.__UO_ALLE_AUF=!zu;const store=d;
const kinder=c=>Object.keys(store).filter(x=>x.startsWith(c+'/')&&!x.slice(c.length+1).includes('/'));
window.claude={use:async n=>n!=='db'?null:{collection:c=>({onSnapshot:cb=>{setTimeout(()=>cb({docs:kinder(c).map(x=>({id:x.split('/').pop(),data:()=>store[x]}))}),5);return()=>{}},limit:n=>({get:async()=>({docs:kinder(c).slice(0,n).map(x=>({id:x.split('/').pop(),data:()=>store[x]}))})})}),doc:x=>({get:async()=>({exists:x in store,data:()=>store[x]}),set:async v=>{store[x]=v}})}};},[eigen||store,'2026-12-11',name.endsWith('-zu')]);
await p.goto('file://'+process.cwd()+'/dist/index.html#'+hash);await p.waitForTimeout(600);
// Fehlt ein Klickziel, läuft der Rest weiter. Der Ausfall steht am Ende da und lässt den Lauf scheitern.
let beiKlick=null;try{if(klick)for(const k of klick.split('|')){beiKlick=k;if(k==='=~Enter')await p.keyboard.press('Enter');else if(k==='=~Warten')await p.waitForTimeout(1600);else if(k.startsWith('='))await p.evaluate(h=>{location.hash=h},k.slice(1));else if(k.includes(':=')){const [q,v]=k.replace('%7C','|').split(':=');if(await p.locator(q).evaluate(n=>n.tagName)==='SELECT')await p.selectOption(q,v);else await p.fill(q,v);}else if(k.startsWith('?')){const n=p.locator(k.slice(1));if(await n.count())await n.first().click();}else await p.click(k);await p.waitForTimeout(250);}}catch(e){ausfall.push(name);console.log(`\n== ${name}: NICHT GEPRÜFT, Klickziel ${beiKlick}: ${String(e.message).split('\n')[0]}`);await p.close();continue;}
await p.emulateMedia({reducedMotion:'reduce'});await p.waitForTimeout(100);
const r=await p.evaluate(()=>{
 const parse=s=>{const c=s.match(/color\(srgb ([^)]+)\)/);if(c){const v=c[1].split(/[ \/]+/).filter(Boolean).map(Number);return [v[0]*255,v[1]*255,v[2]*255,v.length>3?v[3]:1]}const m=s.match(/rgba?\(([^)]+)\)/);if(!m)return [0,0,0,0];const v=m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);return [v[0],v[1],v[2],v.length>3?v[3]:1]};
 const mix=(f,b)=>[0,1,2].map(i=>f[i]*f[3]+b[i]*(1-f[3])).concat(1);
 const lum=c=>{const a=c.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*a[0]+.7152*a[1]+.0722*a[2]};
 const bgOf=el=>{const st=[];let n=el;while(n&&n.nodeType===1){const cs=getComputedStyle(n);const c=parse(cs.backgroundColor);if(c&&c[3]>0)st.push(c);if(c&&c[3]===1)break;n=n.parentElement;}let bg=[255,255,255,1];for(let i=st.length-1;i>=0;i--)bg=mix(st[i],bg);return bg};
 const opac=el=>{let o=1,n=el;while(n&&n.nodeType===1){o*=Number(getComputedStyle(n).opacity);n=n.parentElement}return o};
 const out=[];const seen=new Set();
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let t;
 while(t=w.nextNode()){const s=t.textContent.trim();if(!s)continue;const el=t.parentElement;if(seen.has(el))continue;seen.add(el);
  const rc=el.getBoundingClientRect();if(!rc.width||!rc.height)continue;const cs=getComputedStyle(el);if(cs.visibility==='hidden')continue;
  if(el.closest('dialog:not([open])'))continue;
  const bg=bgOf(el);let fg=parse(cs.color);fg=mix([fg[0],fg[1],fg[2],fg[3]*opac(el)],bg);
  const L1=lum(fg),L2=lum(bg);const k=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);
  const px=parseFloat(cs.fontSize),fw=Number(cs.fontWeight);const gross=px>=24||(px>=18.66&&fw>=700);
  out.push({s:s.slice(0,40),k:Math.round(k*100)/100,px,soll:gross?3:4.5});}
 return out});
const low=r.filter(x=>x.k<x.soll);const knapp=r.filter(x=>x.k>=x.soll&&x.k<7);
schlecht+=low.length;
console.log(`\n== ${name}: ${r.length} Texte, ${low.length} unter WCAG AA, ${knapp.length} zwischen AA und 7:1, kleinste Schrift ${Math.min(...r.map(x=>x.px))}px`);
[...new Map(knapp.concat(low).map(x=>[x.s+x.k,x])).values()].slice(0,25).forEach(x=>console.log('  ',x.k,'/',x.soll,`${x.px}px`,JSON.stringify(x.s)));
await p.close();}}));
await b.close();console.log("\nSUMME unter AA:",schlecht);if(ausfall.length)console.log("NICHT GEPRÜFT ("+ausfall.length+"): "+ausfall.join(", "));process.exit(schlecht||ausfall.length?1:0);})();
