/* ============ Das Ende der Hauptgeschichte (Entscheidung 247) ============
 * Tempo: Wendepunkte zählen nur der Reihe nach; in Akt 3 liegt eine Nacht dazwischen, das Finale hat Bedingungen.
 * Abschluss: Schlusskapitel des Erzählers, Buchseite „Ende des ersten Bandes“, Friede in der Stadt, Titel, halbe Stufe EP.
 * Spielstand: S.schluss=[{art:'haupt'|'portal', titel, tag, lv, stadt, leute, bosse, zahlen, kap}], STY().arc.tag = Tag des letzten Wendepunkts. */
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
 if(b==='n3d'){const m=myst();if(m.tafel<SCHLUSS_TAFEL)f.push([`Die Tafel ist erst zu ${m.tafel}/5 entschlüsselt, nötig sind ${SCHLUSS_TAFEL}. Biete dafür Gelegenheiten an ("tafel":1).`,`Tafel entschlüsseln: ${m.tafel} von ${SCHLUSS_TAFEL}`]);
  if(m.stadt<SCHLUSS_STADT)f.push([`Der Stadtschutz steht erst bei ${m.stadt}/5, nötig sind ${SCHLUSS_STADT}. Biete dafür Gelegenheiten an ("stadtschutz":1).`,`Die Stadt schützen: ${m.stadt} von ${SCHLUSS_STADT}`])}
 if(b==='g3b'&&!bossBesiegt('ratten'))f.push(['Der Rattenkönig ist noch nicht überwunden. Führe den Helden zu ihm und starte den Kampf über "combat" (name "Der Rattenkönig", tier "boss"). Er kann im Kampf auch friedlich enden; erzähle den Ausgang nie ohne Kampf.','Den Rattenkönig überwinden']);
 if(b==='k3c'){const n=schlussOberhaupt(),rx=new RegExp(n.split(' ').slice(1).join(' '),'i');if(!bossBesiegt('haus',rx))f.push([`Das Duell gegen ${n} steht noch aus. Führe den Helden dorthin und starte den Kampf über "combat" (name "${n}", tier "boss"). Erzähle den Ausgang nie ohne Kampf.`,'Das Duell gegen das Oberhaupt des verschwörenden Hauses'])}
 return f}
const beatErlaubt=b=>(!BEAT_FERN[b]||S.loc==='fern')&&!beatFehlt(b).length;
function beatWarten(next){const f=next?beatFehlt(next[0]):[];return f.length?` NOCH NICHT MÖGLICH: ${f.map(x=>x[0]).join(' ')} Setze bis dahin kein "wendepunkt" und tu nicht so, als wäre er erreicht.`:''}
function beatOffenHtml(){const {act,next}=arcNow();if(!act||!next||H().level<act.lvl)return'';const l=beatFehlt(next[0]).map(x=>x[1]).filter(Boolean);return l.length?`<div class="sl-fehlt"><b>Bevor es weitergeht</b><ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}

/* ---- Der Abschluss ---- */
const schlussW=()=>H().gender==='w';
function schlussTitel(art){const w=schlussW(),o=H().origin;
 if(art==='portal')return S.flags.portal==='verbannt'?(w?'Hüterin des Siegels':'Hüter des Siegels'):S.flags.portal==='besiegt'?(w?'Trägerin des Splitters':'Träger des Splitters'):(w?'Wanderin zwischen den Welten':'Wanderer zwischen den Welten');
 if(o==='novize'){const m=myst();return m.tafel>=5&&m.stadt>=5?(w?'Bewahrerin von Valcrest':'Bewahrer von Valcrest'):m.tafel>=5?(w?'Leserin der Tafel':'Leser der Tafel'):m.stadt>=5?(w?'Beschützerin der Stadt':'Beschützer der Stadt'):(w?'Heimgekehrte des Arkanums':'Heimgekehrter des Arkanums')}
 if(o==='gosse')return S.gasse?.kopf||(typeof GA==='function'&&GA().kopf)?'Krone der Gosse':'Stimme der Barrikaden';
 const c=court(),f=c.finale||{};if(f.koenig&&f.stadt&&f.liebe)return w?'Retterin von Valcrest':'Retter von Valcrest';if(c.framed&&!c.cleared)return w?'Die Geächtete':'Der Geächtete';return f.koenig?'Schild der Krone':f.stadt?'Schild der Stadt':f.liebe?'Treues Herz':'Klinge des Schwurs'}
function schlussStadt(art){const l=[],p=S.flags.portal;
 if(art==='portal'){l.push(p==='verbannt'?'Der Dreizehnte ist für immer verbannt. Unter der Stadt ist es still.':p==='besiegt'?'Das Gefäß des Dreizehnten ist gefallen. Ein Splitter seiner Macht ist geblieben.':'Das Portal unter der Stadt ist geschlossen.');l.push('Die Risse in den Straßen heilen. Wo sie waren, wächst helles Moos.');return l}
 l.push(S.flags.stadtbrand?'Der Bürgerkrieg ist vorbei. Ganze Straßenzüge liegen in Asche, und zwischen den Mauern wird schon wieder gehämmert.':'Der Bürgerkrieg ist vorbei. Die Barrikaden werden abgetragen, und die Brücken sind wieder offen.');
 if(H().origin==='novize'){const m=myst();l.push(m.stadt>=4?'Viele Häuser stehen noch, weil jemand sie geschützt hat.':'Nicht jedes Viertel hatte jemanden, der es schützte.');l.push(m.tafel>=5?'Die Tafel ist vollständig entschlüsselt. Du kennst ihre ganze Warnung.':'Die Tafel hat gewarnt, aber nicht alles verraten.')}
 else if(H().origin==='knappe'){const f=court().finale;if(f){l.push(f.koenig?'Die Königsfamilie lebt.':'Auf dem Kronhügel hängen schwarze Fahnen.');l.push(f.liebe?'Wer dir am Herzen liegt, ist noch da.':'Ein Platz an deiner Seite ist leer geblieben.')}}
 else l.push(GA().kopf?'Die Gosse hat jemanden, auf den sie hört: dich.':'Die Gosse hat gelernt, dass man sie hören muss.');
 return l}
const schlussLeute=()=>Object.entries(S.npcs||{}).filter(([,v])=>v&&(Math.abs(v.rel||0)>=20||v.rom||v.rival)).sort((x,y)=>Math.abs(y[1].rel||0)-Math.abs(x[1].rel||0)).slice(0,8).map(([n,v])=>[n,String(v.role||'').slice(0,60),stageOf(v)]);
/* Legt den Abschluss genau einmal an: Lohn, Friede, Titel. Das Kapitel schreibt der Erzähler danach. */
function schlussAnlegen(art,ch){if(schlussVon(art))return null;const st=STY(),sq=Object.values(S.sq?.q||{}).filter(x=>x?.ph==='ende').length;
 const r={art,titel:schlussTitel(art),bogen:art==='portal'?PORTAL_ARC.t:ARCS[H().origin].t,tag:S.day,lv:H().level,stadt:schlussStadt(art),leute:schlussLeute(),bosse:[...new Set(HOME().troph||[])].slice(-12),zahlen:[['Tage in Valcrest',S.day],['Stufe',H().level],['Nebengeschichten',sq],['Seelenechos',new Set([...(H().echoes||[]),...(H().echoBook||[])]).size],['Neues Wissen',(S.wissen||[]).length]].filter(x=>x[1])};
 (S.schluss||(S.schluss=[])).push(r);
 if(art==='haupt')for(const[k,v]of[['gilden',1],['senat',2]])st.fronts[k]=Math.min(st.fronts[k]||0,v);
 st.news=(st.news||[]).filter(x=>!CWNEWS.includes(x));st.news.push(r.stadt[0]);
 S.memory.push(`Tag ${S.day}: „${r.bogen}“ ist zu Ende. Man nennt ${H().name} jetzt „${r.titel}“.`);
 gainXP(Math.round(epTeil(.5)),ch);ch&&ch.push(['Titel: '+r.titel,1]);return r}
/* Was als Nächstes offen ist: das Kapitel zu einem fertigen Bogen, auch in alten Spielständen ohne Eintrag. */
const schlussOffen=()=>inPrologue()?null:['haupt','portal'].find(k=>(k==='haupt'?hauptFertig():portalFertig())&&!schlussVon(k)?.kap)||null;
function schlussOffers(){const k=schlussOffen();if(!k||S.combat||S.talk||S.pending)return[];return[`<button class="opt sl-karte" data-a="schluss" data-v="kapitel" ${U.busy?'disabled':''}><span><b>★ ${k==='portal'?'Das letzte Kapitel':'Das Schlusskapitel'}</b><br><span class="small mute">${esc(k==='portal'?PORTAL_ARC.t:ARCS[H().origin].t)} endet hier. Danach lebst du frei weiter.</span></span></button>`]}
function schlussDM(art){const r=schlussVon(art),w=schlussW(),wp=(S.memory||[]).filter(x=>/Wendepunkt der Haupthandlung|Finale:|Nebengeschichte|verbannt|besiegt/.test(x)).slice(-10);const d=H().origin==='novize'&&art==='haupt'?myst().drahtzieher:'';
 return`SCHLUSSKAPITEL von „${r.bogen}“. Schreibe das Ende dieses Buches, kein neues Abenteuer. LÄNGE (verbindlich, nur für diese Szene): 350 bis 500 Wörter in 5 bis 8 Absätzen statt der üblichen Länge.
AUFBAU: 1. Die Stunde danach, ein stiller, genauer Moment. 2. Was aus der Stadt geworden ist. 3. Zwei oder drei der Menschen, die ${w?'der Heldin':'dem Helden'} wichtig sind, mit eigener Stimme. 4. Was verloren ging, ohne Trost von außen. 5. Ein letztes Bild, das nachklingt.${d?`
ENTHÜLLUNG (verbindlich): Zwischen Punkt 2 und 4 wird klar, wer der Drahtzieher ist: ${d}. Zeige es an einer Spur, die schon da war, nicht durch ein Geständnis. ${d} hat das verbotene Buch und flieht damit in die Tiefe unter der Stadt; niemand holt ihn ein, es kommt zu keinem Kampf. Kennt ${w?'die Heldin':'der Held'} ihn schon, greife das auf, statt es neu zu enthüllen. Das ist das offene Ende dieses Bandes.`:''}
FESTE TATSACHEN: ${r.stadt.join(' ')} Man nennt ${w?'sie':'ihn'} jetzt „${r.titel}“. Tag ${S.day}, Stufe ${H().level}.
VERLAUF: ${wp.join(' | ')||'siehe Erinnerungen'}
MENSCHEN: ${r.leute.map(x=>`${x[0]} (${x[1]||'?'}, ${x[2]})`).join('; ')||'kaum jemand steht nahe'}.
Erfinde keine neuen Tode, Ämter, Schätze oder Zauber. Entscheide und fühle nicht für den Spieler. Schreibe nicht „Ende“ und nenne keine Spielbegriffe. "options": drei ruhige Handlungen für den Tag danach, ohne Proben.`}
function schlussFertig(){const k=schlussOffen(),r=k&&schlussVon(k);if(!r)return;const e=S.log.filter(x=>x.who==='dm'&&x.text).pop();if(!e||e.err||e.live||e.interrupted||e===U.slVor)return;
 r.kap=e.text.slice(0,9000);if(r.art==='haupt'&&H().origin==='novize')myst().enttarnt=1;save();render();setTimeout(()=>schlussZeig(r.art),60)}
function schlussAct(v){if(v==='kapitel'){const k=schlussOffen();if(!k||U.busy||S.combat||S.talk||S.pending)return;const ch=[];if(schlussAnlegen(k,ch)){S.log.push({who:'sys',text:'Die Geschichte ist zu Ende erzählt.',chips:ch})}U.slVor=S.log.filter(x=>x.who==='dm'&&x.text).pop();return dm({kind:'schluss',art:k})}
 if(v==='haupt'||v==='portal')schlussZeig(v)}
{const vorher=dm;dm=async function(a){const r=await vorher(a);if(a?.kind==='schluss')schlussFertig();return r}}

/* ---- Die Seite ---- */
function schlussZeig(art){const r=schlussVon(art);if(!r)return;panOpen(schlussModal(r),'tutD');const b=document.querySelector('#mbox .tut-body');if(b)b.scrollTop=0}
function schlussModal(r){const p=r.art==='portal',weiter=!p&&H().level<15&&!inPortalAkt();
 return`<div class="tut-top"><span class="tut-prog">${p?'Ende des zweiten Bandes':'Ende des ersten Bandes'}</span><button class="tut-x" data-a="close" aria-label="Schließen"><img src="assets/ui_v2/close.webp" alt=""></button></div>
 <div class="tut-body sl"><h2 class="tut-h" id="tutH">${esc(r.bogen)}</h2><div class="tut-tr vc-modular-divider" aria-hidden="true"></div>
 <p class="sl-name" id="tutD">${esc(H().name)}<br><b>${esc(r.titel)}</b></p>
 ${r.kap?`<div class="sl-kap">${fmt(r.kap)}</div>`:''}
 <h3 class="rc-sub">Die Stadt danach</h3>${r.stadt.map(x=>`<p class="tut-p">${esc(x)}</p>`).join('')}
 ${r.leute.length?`<h3 class="rc-sub">Weggefährten und Feinde</h3><ul class="sl-leute">${r.leute.map(([n,x,s])=>`<li><b>${esc(n)}</b><span>${esc([x,s].filter(Boolean).join(' · '))}</span></li>`).join('')}</ul>`:''}
 ${r.bosse.length?`<h3 class="rc-sub">Überwunden</h3><p class="tut-p">${r.bosse.map(esc).join(' · ')}</p>`:''}
 <dl class="sl-zahlen">${r.zahlen.map(([n,v])=>`<div><dt>${esc(n)}</dt><dd>${v}</dd></div>`).join('')}</dl>
 ${weiter?'<p class="tut-p sl-spur">Unter der Stadt regt sich etwas. Ab Stufe 15 führt eine erste Spur hinab.</p>':''}</div>
 <div class="tut-act"><button class="tut-b gold" data-a="close">Weiterleben in Valcrest</button></div>`}
const inPortalAkt=()=>{const x=arcNow();return x.a.id==='portal'&&x.act&&H().level>=x.act.lvl};
const schlussChronik=()=>(S.schluss||[]).filter(r=>r.kap).map(r=>`<button class="sm" data-a="schluss" data-v="${r.art}">${r.art==='portal'?'Ende des zweiten Bandes':'Ende des ersten Bandes'} lesen</button>`).join(' ');

/* ---- Die Welt nach dem Krieg ---- */
const FRIEDEN=['Am Fluss werden die letzten Barrikaden zu Brennholz gesägt.','Im Steinbezirk teilen sich zwei frühere Feinde eine Leiter und ein Dach.','Am Hafen legen wieder Handelsschiffe an.','Jemand hat Kerzen auf die Stufen der Brücke gestellt, für jeden Namen eine.','Auf dem Markt wird zum ersten Mal seit Langem wieder gefeilscht statt gehamstert.','Kinder spielen Barrikade. Eine Mutter schaut lange zu und sagt nichts.'];
function friedenPrompt(){const r=schlussVon('haupt'),p=schlussVon('portal')||r,m=H().origin==='novize'?myst():null;
 return`\nDER BÜRGERKRIEG IST VORBEI (nie widersprechen, nicht wieder aufflammen lassen): ${(r?.stadt||schlussStadt('haupt')).join(' ')} Wiederaufbau, Trauer, alte Rechnungen und neue Nachbarn prägen den Alltag.${p?` Man nennt den Helden „${p.titel}“; manche sprechen ihn darauf an, dankbar, neugierig oder bitter.`:''}${m?.enttarnt?` DRAHTZIEHER ENTTARNT: ${m.drahtzieher} ist mit dem verbotenen Buch in die Tiefe unter der Stadt geflohen und seither verschwunden.${portalFertig()?'':' Er taucht erst im Bogen „Das Portal unter Valcrest“ wieder auf.'}`:''}`}
