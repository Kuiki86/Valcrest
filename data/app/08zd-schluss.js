/* ============ Das Ende der Hauptgeschichte (Entscheidung 247) ============
 * Tempo: Wendepunkte zählen nur der Reihe nach; in Akt 3 liegt eine Nacht dazwischen, das Finale hat Bedingungen.
 * Abschluss: Schlusskapitel des Erzählers, Buchseite „Ende des dritten Akts“, Friede in der Stadt, Titel, halbe Stufe EP.
 * Spielstand: S.schluss=[{art:'haupt'|'portal', titel, tag, lv, stadt, leute, bosse, zahlen, kap}], STY().arc.tag = Tag des letzten Wendepunkts. */
/* Der erste Band umfasst Akt 1 bis 4 und heißt „Chronicles of Time“; ein zweiter, „Chronicles of Unity“, kommt vielleicht später (Autor 31.12.2026).
 * Der Titel verrät etwas: Er steht erst auf der letzten Seite, und der Erzähler nennt ihn nicht. */
const BAND={t:'Chronicles of Time'},SCHLUSS_NAME={haupt:'Ende des dritten Akts',portal:'Ende des ersten Bandes'};
const SCHLUSS_TAFEL=3,SCHLUSS_STADT=2;
const hauptFertig=()=>{try{const a=STY().arc;return(a.n||0)>0||arcNow().a.id!=='portal'&&!arcNow().act}catch(e){return false}};
const portalFertig=()=>{try{return arcNow().a.id==='portal'&&!arcNow().act}catch(e){return false}};
const schlussVon=art=>(S.schluss||[]).find(x=>x.art===art);
const bossBesiegt=(k,rx=BOSSDEF[k].rx)=>(HOME().troph||[]).some(n=>rx.test(n));
/* Das Oberhaupt des Hauses, das den Helden verraten hat, nicht irgendeines. */
const schlussOberhaupt=()=>HOUSES[court().traitor][2].split(';')[0];

/* ---- Tempo: Was fehlt noch, bevor dieser Wendepunkt zählt? Leer = frei. [Text für den Erzähler, Text für den Spieler] ---- */
function beatFehlt(b){const {a,act,next,st}=arcNow();if(!act||!next)return[];const f=[];
 if(next[0]!==b)f.push(['Er ist noch nicht an der Reihe.','']);
 if(a.id!=='portal'&&st.act>=2&&act.beats.some(x=>st.done.includes(x[0]))&&st.tag===S.day)f.push(['Seit dem letzten Wendepunkt muss mindestens eine Nacht vergehen. Heute gibt es Folgen, Ruhe und Gespräche.','Erst nach einer Nacht geht es weiter.']);
 if(b==='p2a'&&!S.trupp)f.push(['Vor dem Gang durch das Portal wählt der Spieler in der Szene „Wer kommt mit?“, wer ihn begleitet.','Entscheiden, wer mitkommt: „Wer kommt mit?“']);
 if(b==='n3d'){const m=myst();if(m.tafel<SCHLUSS_TAFEL)f.push([`Die Tafel ist erst zu ${m.tafel}/5 entschlüsselt, nötig sind ${SCHLUSS_TAFEL}. Biete dafür Gelegenheiten an ("tafel":1).`,`Tafel entschlüsseln: ${m.tafel} von ${SCHLUSS_TAFEL}`]);
  if(m.stadt<SCHLUSS_STADT)f.push([`Der Stadtschutz steht erst bei ${m.stadt}/5, nötig sind ${SCHLUSS_STADT}. Biete dafür Gelegenheiten an ("stadtschutz":1).`,`Die Stadt schützen: ${m.stadt} von ${SCHLUSS_STADT}`])}
 if(b==='g3b'&&!bossBesiegt('ratten'))f.push(['Der Rattenkönig ist noch nicht überwunden. Führe den Helden zu ihm und starte den Kampf über "combat" (name "Der Rattenkönig", tier "boss"). Er kann im Kampf auch friedlich enden; erzähle den Ausgang nie ohne Kampf.','Den Rattenkönig überwinden']);
 if(b==='k3c'){const n=schlussOberhaupt(),rx=new RegExp(n.split(' ').slice(1).join(' '),'i');if(!bossBesiegt('haus',rx))f.push([`Das Duell gegen ${n} steht noch aus. Führe den Helden dorthin und starte den Kampf über "combat" (name "${n}", tier "boss"). Erzähle den Ausgang nie ohne Kampf.`,'Das Duell gegen das Oberhaupt des verschwörenden Hauses'])}
 return f}
const beatErlaubt=b=>(!BEAT_FERN[b]||S.loc==='fern')&&!beatFehlt(b).length;
/* Wendepunkte, die aus einem Bosskampf bestehen: Der Sieg selbst zählt sie, denn nach einem Kampf darf der Erzähler nichts mehr eintragen. */
const BEAT_KAMPF={p2c:()=>['besiegt','verbannt'].includes(S.flags.portal),g3b:()=>bossBesiegt('ratten'),k3c:()=>bossBesiegt('haus',new RegExp(schlussOberhaupt().split(' ').slice(1).join(' '),'i'))};
const beatGewonnen=id=>!!BEAT_KAMPF[id]?.();
function beatNach(ch,nur){const {act,next}=arcNow(),id=next?.[0];if(!act||!id||nur&&nur!==id||H().level<act.lvl||!beatGewonnen(id)||!beatErlaubt(id))return;beatZaehlt(id,ch)}
const beatName=b=>b[0]==='p2c'&&beatGewonnen('p2c')?(S.flags.portal==='verbannt'?'Das Ritual der ewigen Verbannung':'Der Kampf gegen das Gefäß der göttlichen Macht'):b[1];
function beatWarten(next){const f=next?beatFehlt(next[0]):[],g=next&&beatGewonnen(next[0])?` DER KAMPF DAFÜR IST SCHON GEWONNEN: Starte ihn nicht noch einmal.${f.length?'':' Erzähle die Folgen und setze den Wendepunkt.'}`:'';return g+(f.length?` NOCH NICHT MÖGLICH: ${f.map(x=>x[0]).join(' ')} Setze bis dahin kein "wendepunkt" und tu nicht so, als wäre er erreicht.`:'')}
function beatOffenHtml(){const {act,next}=arcNow();if(!act||!next||H().level<act.lvl)return'';const l=beatFehlt(next[0]).map(x=>x[1]).filter(Boolean);return l.length?`<div class="sl-fehlt"><b>Bevor es weitergeht</b><ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}

/* ---- Der Abschluss ---- */
const schlussW=()=>H().gender==='w';
function schlussTitel(art){const w=schlussW(),o=H().origin;
 if(art==='portal')return S.flags.portal==='verbannt'?(w?'Hüterin des Siegels':'Hüter des Siegels'):S.flags.portal==='besiegt'?(w?'Trägerin des Splitters':'Träger des Splitters'):(w?'Wanderin zwischen den Welten':'Wanderer zwischen den Welten');
 if(o==='novize'){const m=myst();return m.tafel>=5&&m.stadt>=5?(w?'Bewahrerin von Valcrest':'Bewahrer von Valcrest'):m.tafel>=5?(w?'Leserin der Tafel':'Leser der Tafel'):m.stadt>=5?(w?'Beschützerin der Stadt':'Beschützer der Stadt'):(w?'Heimgekehrte des Arkanums':'Heimgekehrter des Arkanums')}
 if(o==='gosse')return S.gasse?.kopf||(typeof GA==='function'&&GA().kopf)?'Krone der Gosse':'Stimme der Barrikaden';
 const c=court(),f=c.finale||{};if(f.koenig&&f.stadt&&f.liebe)return w?'Retterin von Valcrest':'Retter von Valcrest';if(c.framed&&!c.cleared)return w?'Die Geächtete':'Der Geächtete';return f.koenig?'Schild der Krone':f.stadt?'Schild der Stadt':f.liebe?'Treues Herz':'Klinge des Schwurs'}
function schlussStadt(art){const l=[],p=S.flags.portal;
 if(art==='portal'){l.push(p==='verbannt'?'Der Dreizehnte ist für immer verbannt. Unter der Stadt ist es still.':p==='besiegt'?(S.flags.gefaessMensch?'Der Mensch im Gefäß hat losgelassen und lebt. Was in ihm war, ist durch das Tor zurückgestürzt. Ein Splitter davon ist geblieben.':'Das Gefäß des Dreizehnten ist gefallen. Ein Splitter seiner Macht ist geblieben.'):'Das Portal unter der Stadt ist geschlossen.');l.push('Die Risse in den Straßen heilen. Wo sie waren, wächst helles Moos.');return l}
 l.push(S.flags.stadtbrand?'Der Bürgerkrieg ist vorbei. Ganze Straßenzüge liegen in Asche, und zwischen den Mauern wird schon wieder gehämmert.':'Der Bürgerkrieg ist vorbei. Die Barrikaden werden abgetragen, und die Brücken sind wieder offen.');
 if(H().origin==='novize'){const m=myst();l.push(m.stadt>=4?'Viele Häuser stehen noch, weil jemand sie geschützt hat.':'Nicht jedes Viertel hatte jemanden, der es schützte.');l.push(m.tafel>=5?'Die Tafel ist vollständig entschlüsselt. Du kennst ihre ganze Warnung.':'Die Tafel hat gewarnt, aber nicht alles verraten.')}
 else if(H().origin==='knappe'){const f=court().finale;if(f){l.push(f.koenig?'Die Königsfamilie lebt.':'Auf dem Kronhügel hängen schwarze Fahnen.');l.push(f.liebe?'Wer dir am Herzen liegt, ist noch da.':'Ein Platz an deiner Seite ist leer geblieben.')}}
 else l.push(GA().kopf?'Die Gosse hat jemanden, auf den sie hört: dich.':'Die Gosse hat gelernt, dass man sie hören muss.');
 return l}
/* Wer nahesteht oder verfeindet ist, höchstens acht. Sind es weniger als fünf, rücken die Bekanntesten nach. */
const schlussNah=v=>Math.abs(v.rel||0)>=20||v.rom||v.rival;
const schlussLeute=()=>{const l=Object.entries(S.npcs||{}).filter(([,v])=>v&&(schlussNah(v)||Math.abs(v.rel||0)>=5)).sort((x,y)=>!!schlussNah(y[1])-!!schlussNah(x[1])||Math.abs(y[1].rel||0)-Math.abs(x[1].rel||0)),n=l.filter(x=>schlussNah(x[1])).length;return l.slice(0,clamp(n,5,8)).map(([n,v])=>[n,String(v.role||'').slice(0,60),stageOf(v)])};
/* Legt den Abschluss genau einmal an: Lohn, Friede, Titel. Das Kapitel schreibt der Erzähler danach. */
function schlussAnlegen(art,ch){if(schlussVon(art))return null;const st=STY(),sq=Object.values(S.sq?.q||{}).filter(x=>x?.ph==='ende').length;
 const r={art,titel:schlussTitel(art),bogen:art==='portal'?PORTAL_ARC.t:ARCS[H().origin].t,tag:S.day,lv:H().level,stadt:schlussStadt(art),leute:schlussLeute(),bosse:[...new Set(HOME().troph||[])].slice(-12),zahlen:[['Tage in Valcrest',S.day],['Stufe',H().level],['Neben\u00adgeschichten',sq],['Seelenechos',new Set([...(H().echoes||[]),...(H().echoBook||[])]).size],['Neues Wissen',(S.wissen||[]).length]].filter(x=>x[1])};
 (S.schluss||(S.schluss=[])).push(r);
 if(art==='haupt')for(const[k,v]of[['gilden',1],['senat',2]])st.fronts[k]=Math.min(st.fronts[k]||0,v);
 st.news=(st.news||[]).filter(x=>!CWNEWS.includes(x));st.news.push(r.stadt[0]);
 S.memory.push(`Tag ${S.day}: „${r.bogen}“ ist zu Ende. Man nennt ${H().name} jetzt „${r.titel}“.`);
 gainXP(Math.round(epTeil(.5)),ch);r.lv=H().level;const lz=r.zahlen.find(x=>x[0]==='Stufe');if(lz)lz[1]=r.lv;ch&&ch.push(['Titel: '+r.titel,1]);return r}
/* Was als Nächstes offen ist: das Kapitel zu einem fertigen Bogen, auch in alten Spielständen ohne Eintrag. */
const schlussOffen=()=>inPrologue()?null:['haupt','portal'].find(k=>(k==='haupt'?hauptFertig():portalFertig())&&!schlussVon(k)?.kap)||null;
function schlussOffers(){const k=schlussOffen();if(!k||S.combat||S.talk||S.pending)return[];return[`<button class="opt sl-karte" data-a="schluss" data-v="kapitel" ${U.busy?'disabled':''}><span><b>★ ${k==='portal'?'Das letzte Kapitel':'Das Schlusskapitel'}</b><br><span class="small mute">${esc(k==='portal'?PORTAL_ARC.t:ARCS[H().origin].t)} endet hier. Danach lebst du frei weiter.</span></span></button>`]}
/* ---- Was der Erzähler über das ganze Buch weiß. Die Erinnerungen reichen nur wenige Tage zurück, deshalb kommt alles aus dem Spielstand. ---- */
const schlussNeben=()=>Object.entries(S.sq?.q||{}).filter(([id,x])=>x?.ph==='ende'&&SQ[id]).sort((a,b)=>(a[1].td||0)-(b[1].td||0)).slice(-10);
const schlussDinge=()=>(S.dinge||[]).filter(x=>x.art!=='stein'&&!x.ab).map(x=>x.n);
function schlussVerlauf(art){const L=[],a=art==='portal'?PORTAL_ARC:ARCS[H().origin],reise=[...new Set((S.dinge||[]).filter(x=>x.art==='stein'&&x.st==='benutzt').map(x=>x.ziel))],boss=[...new Set(HOME().troph||[])].slice(-12),d=schlussDinge().slice(-8);
 L.push('Wendepunkte, der Reihe nach: '+(art==='portal'?[...ARCS[H().origin].acts,...a.acts]:a.acts).map(x=>`${x.n}: ${x.beats.map(beatName).join('; ')}`).join(' | '));
 const q=schlussNeben().map(([id,x])=>`„${SQ[id].n}“ (${[(SQ[id].en||[]).find(e=>e.k===x.end)?.n,...(x.log||[]).slice(-3)].filter(Boolean).map(t=>String(t).replace(/[.\s]+$/,'').slice(0,90)).join('; ')})`);if(q.length)L.push('Beendete Nebengeschichten: '+q.join(' | '));
 if(reise.length)L.push('Reisen: '+reise.join(', '));if(boss.length)L.push('Überwunden: '+boss.join(', '));if(d.length)L.push('Andenken: '+d.join(', '));return L.join('\n')}
const schlussMensch=([n,rolle,stufe])=>{const v=S.npcs?.[n]||{},m=(v.mem||[]).at(-1)||(v.notes||[]).at(-1)||'';return`${n} (${[rolle||'?',stufe,m&&'weiß noch: '+String(m).slice(0,110)].filter(Boolean).join(', ')})`};

/* ---- Satzgerüst: Das Spiel gibt Sätze vor, der Erzähler füllt nur die ⟨Lücken⟩. Je Stelle mehrere Fassungen, für einen Spielstand immer dieselbe. ---- */
const SCHLUSS_SAETZE={
 stille:['Auf der Treppe liegt ⟨ein verlorenes Kleidungsstück⟩, und zum ersten Mal seit Tagen hörst du ⟨ein leises Geräusch der Stadt⟩.','Niemand ruft. Du merkst es erst, als ⟨ein alltägliches Geräusch⟩ wieder zu hören ist.','Der Morgen riecht nach ⟨etwas Alltägliches⟩ und nach kaltem Rauch.'],
 stadt:['Wo gestern die Barrikade stand, ziehen zwei frühere Gegner an ⟨demselben Gegenstand⟩ und streiten über ⟨eine Kleinigkeit⟩.','Die Brücke ist wieder offen. Als Erstes kommt ⟨jemand Unerwartetes⟩ herüber.','Zwei Straßen weiter fehlt ⟨etwas, das immer da war⟩. Niemand streitet dort um irgendetwas.'],
 neben:['In den Schenken erzählt man sich schon von ⟨dem Kern von {neben} in wenigen Worten⟩. Das meiste davon ist falsch, nur ⟨eine Einzelheit⟩ stimmt.','Ein Brief ist gekommen, von ⟨jemandem aus {neben}⟩. Darin steht nur: „⟨ein einziger Satz⟩“','Kinder spielen ⟨den Kern von {neben}⟩ nach. Keines will ⟨eine Rolle daraus⟩ sein.'],
 ding:['Etwas liegt noch auf dem Fensterbrett: {ding}. Daneben hat jemand ⟨etwas Kleines⟩ gelegt.','⟨Jemand⟩ entdeckt bei deinen Sachen etwas, das außer dir keiner versteht: {ding}. „⟨ein kurzer Satz dazu⟩“'],
 mensch:['{name} hat auf dich gewartet und tut, als wäre es Zufall. „⟨ein Satz, den nur dieser Mensch so sagt⟩“','„{titel}“, sagt {name} zum ersten Mal und ⟨macht eine kleine Geste⟩.'],
 rivale:['{name} lehnt am Tor. „⟨eine Spitze⟩“ Dann, leiser: „⟨etwas beinahe Freundliches⟩“','{name} schickt ⟨etwas Nützliches⟩ und lässt ausrichten, es liege kein Brief dabei. Es liegt einer dabei: „⟨ein kurzer Satz⟩“'],
 spur:['Der Raum von {draht} ist aufgeräumt. Nur ⟨eine Spur, die schon früher zu sehen war⟩ ist geblieben, und jetzt passt sie. Das Fach für das Buch ist leer.','⟨Eine Gewohnheit oder ein Gegenstand⟩: In all den Wochen kanntest du das nur von {draht}. Das verbotene Buch ist fort, und ⟨ein Weg nach unten⟩ steht offen.'],
 verlust:['Am Abend liest jemand Namen vor. Es dauert länger, als es müsste. Bei einem ⟨geschieht etwas Kleines⟩.','Ein Platz bleibt leer. ⟨Etwas, das dort liegt,⟩ räumt niemand weg.','Für jeden Namen hat jemand ⟨etwas Kleines⟩ hingelegt. Eines davon ist ⟨anders als die anderen⟩.'],
 bild:['Nachts klopft es unter dem Boden. ⟨Wie oft, und was dann geschieht⟩.','Unten in der Stadt geht ein Licht an, dann noch eins. Nur ⟨ein Ort⟩ bleibt dunkel.','Das Letzte, was du siehst, bevor das Licht ausgeht, ist ⟨ein stilles Bild⟩.'],
 stille2:['Unter der Stadt ist es still. Es ist die Stille von ⟨einem Vergleich⟩.','Niemand spricht auf dem Weg nach oben. Erst ⟨ein alltägliches Geräusch⟩ bricht es.'],
 stadt2:['Wo der Riss war, wächst helles Moos. Ein Kind ⟨tut etwas damit⟩.','⟨Ein Handwerker⟩ klopft das Pflaster fest und legt danach das Ohr darauf.'],
 /* antwortet auf das letzte Bild des ersten Schlusskapitels, in derselben Reihenfolge */
 bild2:['Nachts klopft es nicht mehr. ⟨Jemand⟩ klopft trotzdem einmal gegen den Boden, ⟨aus einem kleinen Grund⟩.','Unten in der Stadt geht ein Licht an, dann noch eins. Diesmal bleibt keines dunkel, nicht einmal ⟨ein Ort⟩.','Unten in der Stadt geht ein Licht an, dann noch eins. Es bleibt keines dunkel, nicht einmal ⟨ein Ort⟩.']};
/* Auswahl fest je Held, Band und Tag. Das letzte Kapitel (Akt 4) wiederholt keinen Satz, keine Nebengeschichte und kein Andenken des Schlusskapitels nach Akt 3. */
const schlussLos=(art,k,n)=>[...(H().name+art+(schlussVon(art)?.tag||S.day)+k)].reduce((a,c)=>Math.imul(a^c.charCodeAt(0),16777619)>>>0,2166136261)%9973%n;
function schlussSaetze(art){const r=schlussVon(art),p=art==='portal',eins=p?schlussVon('haupt'):null,los=(k,n)=>schlussLos(art,k,n),
  satz=(l,o={})=>l.replace(/\{(\w+)\}/g,(_,x)=>o[x]??''),
  w=(k,o)=>{const l=SCHLUSS_SAETZE[k],f=eins?l.filter((_,i)=>i!==schlussLos('haupt',k,l.length)):l;return satz(f[los(k,f.length)],o)},
  neu=(l,alt,nm=x=>x)=>{const f=l.filter(x=>nm(x)!==alt);return f.length?f:l};
 const leute=r?.leute||[],riv=leute.find(x=>x[2]==='Rivale'),nah=leute.find(x=>x!==riv&&!((S.npcs[x[0]]?.rel||0)<0)),neben=neu(schlussNeben(),eins?.wahl?.[0],x=>x[0]),q=neben[los('q',neben.length||1)],dl=neu(schlussDinge(),eins?.wahl?.[1]),d=dl[los('d',dl.length||1)],draht=H().origin==='novize'&&!p?myst().drahtzieher:'';
 if(r)r.wahl=[q?.[0]||'',d||''];
 return[w(p?'stille2':'stille'),w(p?'stadt2':'stadt'),q&&w('neben',{neben:'„'+SQ[q[0]].n+'“'}),d&&w('ding',{ding:d}),nah&&w('mensch',{name:nah[0],titel:r.titel}),riv&&w('rivale',{name:riv[0]}),draht&&w('spur',{draht}),w('verlust'),p?satz(SCHLUSS_SAETZE.bild2[eins?schlussLos('haupt','bild',3):2]):w('bild')].filter(Boolean)}
/* Bleibt doch eine Lücke stehen, verschwinden wenigstens die Klammern; die Beschreibung darin ist selbst lesbar. */
const schlussGlatt=t=>String(t).replace(/[⟨⟩]/g,'');
function schlussDM(art){const r=schlussVon(art),w=schlussW();const d=H().origin==='novize'&&art==='haupt'?myst().drahtzieher:'';
 return`SCHLUSSKAPITEL von „${r.bogen}“. ${art==='portal'?'Schreibe das Ende des ganzen Buches: Alles, was in vier Akten begann, findet hier seinen Schluss. Kein neues Abenteuer.':'Schreibe das Ende dieses Abschnitts, kein neues Abenteuer.'} LÄNGE (verbindlich, nur für diese Szene): 350 bis 500 Wörter in 5 bis 8 Absätzen statt der üblichen Länge.
AUFBAU: 1. Die Stunde danach, ein stiller, genauer Moment. 2. Was aus der Stadt geworden ist. 3. Zwei oder drei der Menschen, die ${w?'der Heldin':'dem Helden'} wichtig sind, mit eigener Stimme. 4. Was verloren ging, ohne Trost von außen. 5. Ein letztes Bild, das nachklingt.${d?`
ENTHÜLLUNG (verbindlich): Zwischen Punkt 2 und 4 wird klar, wer der Drahtzieher ist: ${d}. Zeige es an einer Spur, die schon da war, nicht durch ein Geständnis. ${d} hat das verbotene Buch und flieht damit in die Tiefe unter der Stadt; niemand kann folgen, es kommt zu keinem Kampf. Weiß ${w?'die Heldin':'der Held'} es schon, greife das auf, statt es neu zu enthüllen. Das ist das offene Ende dieses Akts; Akt 4 kommt noch.`:''}
FESTE TATSACHEN: ${r.stadt.join(' ')} Man nennt ${w?'sie':'ihn'} jetzt „${r.titel}“. Tag ${S.day}, Stufe ${H().level}.
DAS GANZE BUCH (nichts davon aufzählen, nur zwei oder drei Einzelheiten aufgreifen, auch aus dem Anfang):
${schlussVerlauf(art)}
MENSCHEN: ${r.leute.map(schlussMensch).join('; ')||'kaum jemand steht nahe'}.
SATZGERÜST (verbindlich): Diese Sätze stehen in deinem Kapitel, in dieser Reihenfolge und auf die Absätze verteilt. Fülle nur die ⟨Lücken⟩ mit genauen Einzelheiten aus diesem Buch, passe Fall und Geschlecht an und schreibe dazwischen frei weiter. Die Zeichen ⟨ und ⟩ kommen im Text nicht vor.
${schlussSaetze(art).map((x,i)=>`${i+1}. ${x}`).join('\n')}
Erfinde keine neuen Tode, Ämter, Schätze oder Zauber. Entscheide und fühle nicht für den Spieler. Schreibe nicht „Ende“ und nenne keine Spielbegriffe. "options": drei ruhige Handlungen für den Tag danach, ohne Proben.`}
function schlussFertig(){const k=schlussOffen(),r=k&&schlussVon(k);if(!r)return;const e=S.log.filter(x=>x.who==='dm'&&x.text).pop();if(!e||e.err||e.live||e.interrupted||e===U.slVor)return;
 e.text=schlussGlatt(e.text);r.kap=e.text.slice(0,9000);if(r.art==='haupt'&&H().origin==='novize')myst().enttarnt=1;save();render();setTimeout(()=>schlussZeig(r.art),60)}
function schlussAct(v){if(v==='kapitel'){const k=schlussOffen();if(!k||U.busy||S.combat||S.talk||S.pending)return;const ch=[];if(schlussAnlegen(k,ch)){S.log.push({who:'sys',text:'Die Geschichte ist zu Ende erzählt.',chips:ch})}U.slVor=S.log.filter(x=>x.who==='dm'&&x.text).pop();U.slPortal=k==='portal';ambient();return dm({kind:'schluss',art:k})}
 if(v==='haupt'||v==='portal')schlussZeig(v)}
{const vorher=dm;dm=async function(a){const r=await vorher(a);if(a?.kind==='schluss'){schlussFertig();U.slPortal=false}return r}}

/* ---- Die Seite ---- */
function schlussZeig(art){const r=schlussVon(art);if(!r)return;U.slArt=art;panOpen(schlussModal(r),'tutD');const b=document.querySelector('#mbox .tut-body');if(b)b.scrollTop=0;ambient()}
function schlussModal(r){const p=r.art==='portal',weiter=!p&&H().level<15&&!inPortalAkt();
 return`<div class="tut-top"><span class="tut-prog">${SCHLUSS_NAME[r.art]}</span><button class="tut-x" data-a="close" aria-label="Schließen"><img src="assets/ui_v2/close.webp" alt=""></button></div>
 <div class="tut-body sl"><h2 class="tut-h" id="tutH">${esc(p?BAND.t:r.bogen)}</h2><div class="tut-tr vc-modular-divider" aria-hidden="true"></div>
 <p class="sl-name" id="tutD">${esc(H().name)}<br><b>${esc(r.titel)}</b></p>
 ${r.kap?`<div class="sl-kap">${fmt(r.kap)}</div>`:''}
 <h3 class="rc-sub">Die Stadt danach</h3>${r.stadt.map(x=>`<p class="tut-p">${esc(x)}</p>`).join('')}
 ${r.leute.length?`<h3 class="rc-sub">Weggefährten und Feinde</h3><ul class="sl-leute">${r.leute.map(([n,x,s])=>`<li><b>${esc(n)}</b><span>${esc([x,s].filter(Boolean).join(' · '))}</span></li>`).join('')}</ul>`:''}
 ${r.bosse.length?`<h3 class="rc-sub">Überwunden</h3><p class="tut-p">${r.bosse.map(esc).join(' · ')}</p>`:''}
 <dl class="sl-zahlen">${r.zahlen.map(([n,v])=>`<div><dt>${esc(n)}</dt><dd>${v}</dd></div>`).join('')}</dl>
 ${weiter?'<p class="tut-p sl-spur">Unter der Stadt regt sich etwas. Ab Stufe 15 führt eine erste Spur hinab.</p>':''}</div>
 <div class="tut-act"><button class="tut-b gold" data-a="close">Weiterleben in Valcrest</button></div>`}
const inPortalAkt=()=>{const x=arcNow();return x.a.id==='portal'&&x.act&&H().level>=x.act.lvl};
const schlussChronik=()=>(S.schluss||[]).filter(r=>r.kap).map(r=>`<button class="sm" data-a="schluss" data-v="${r.art}">${SCHLUSS_NAME[r.art]} lesen</button>`).join(' ');

/* ---- Die Welt nach dem Krieg ---- */
const FRIEDEN=['Am Fluss werden die letzten Barrikaden zu Brennholz gesägt.','Im Steinbezirk teilen sich zwei frühere Feinde eine Leiter und ein Dach.','Am Hafen legen wieder Handelsschiffe an.','Jemand hat Kerzen auf die Stufen der Brücke gestellt, für jeden Namen eine.','Auf dem Markt wird zum ersten Mal seit Langem wieder gefeilscht statt gehamstert.','Kinder spielen Barrikade. Eine Mutter schaut lange zu und sagt nichts.'];
function friedenPrompt(){const r=schlussVon('haupt'),p=schlussVon('portal')||r,m=H().origin==='novize'?myst():null;
 return`\nDER BÜRGERKRIEG IST VORBEI (nie widersprechen, nicht wieder aufflammen lassen): ${(r?.stadt||schlussStadt('haupt')).join(' ')} Wiederaufbau, Trauer, alte Rechnungen und neue Nachbarn prägen den Alltag.${p?` Man nennt den Helden „${p.titel}“; manche sprechen ihn darauf an, dankbar, neugierig oder bitter.`:''}${m?.enttarnt?` DRAHTZIEHER ENTTARNT: ${m.drahtzieher} ${portalFertig()?'hat mit dem verbotenen Buch das Portal unter der Stadt geöffnet. Was danach geschah, steht in den Erinnerungen; widersprich dem nicht.':'ist mit dem verbotenen Buch in die Tiefe unter der Stadt geflohen und seither verschwunden. Er taucht erst im Bogen „Das Portal unter Valcrest“ wieder auf.'}`:''}`}
