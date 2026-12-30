/* ============ Schlösser und Siegel (Lock & Seal Engine, Schritt 1, Entscheidung 147) ============
 * Regeln in data/schloss/schloss.mjs, Ansicht in data/schloss/schloss-ansicht.mjs. Hier steht nur, wer wo ein Schloss
 * öffnen darf und wie das Ergebnis gebucht wird. Der Spielleiter entscheidet nie über ein Schloss. */
const SCHLOSS_RAENGE=Object.freeze({'A23-MES-026-01':{mech:0,magie:2},'A23-ARK-029-01':{mech:0,magie:3}});
const SCHLOSS_JOST=['„Zwei, drei Stifte. Hör auf die Feder, nicht auf dein Herz.“','„Vier Stifte, und keiner benimmt sich wie der andere.“','„Meine alte Freundin. Eine Kerbe darin lügt dich an.“'];
const schlossHilfe=sk=>Math.max(0,Math.min(1,permSk(sk)/12));
const SCHLOSS_TON={herz:()=>TASCHE_TON.herz(),klick:()=>noise(.03,.12,3200),fest:()=>{noise(.05,.3,2400);tone(1180,.09,'triangle',.12)},daneben:()=>{noise(.09,.25,700);tone(150,.12,'square',.05,0,.6)},kerbe:()=>noise(.05,.22,1300),koppel:()=>tone(620,.22,'sine',.07,0,1.35),sprung:()=>tone(420,.3,'sine',.08,0,2.1),farbe:()=>{tone(880,.16,'triangle',.1);tone(1320,.22,'sine',.06,.07)},zeit:()=>{tone(300,.7,'sine',.1,0,.5);tone(1200,.5,'triangle',.05,.05,.4)},kreis:()=>[523,784,1047].forEach((f,i)=>tone(f,.45,'sine',.09,i*.08)),offen:()=>{noise(.12,.35,500);[392,523,659,784].forEach((f,i)=>tone(f,.4,'triangle',.1,.06+i*.1))}};
const schlossTon=n=>{try{SCHLOSS_TON[n]?.()}catch(e){}};
const schlossTeil=id=>{const t=S?.schloss?.teil;return t&&Object.hasOwn(t,id)?t[id]:null};
const SCHLOSS_ROEM=['–','I','II','III','IV','V'];
let schlossSpiel=null;
const SCHLOSS_EP=2;// for every real lock the player opens by hand; the lock itself never holds loot

/* Was der Held mitbringt (Entscheidung 152). Fingerfertigkeit und Arkanes Wissen weiten die Zeitfenster (schlossHilfe), Talente
 * zeigen mehr, der Runenschreiber senkt den Rang eines Siegels, die Zeitschleife dehnt die Zeit. Regeln eines Schlosses ändern sich nie. */
const SCHLOSS_ZEIT=Object.freeze({mana:4,dauer:6});
const schlossRunenBonus=()=>{const l=profLv('Runenschreiber'),m=H().masters?.Runenschreiber;return l<4?0:l>=6&&m!=null&&MASTERS.Runenschreiber?.[m]?.[0]==='Siegelmeister'?2:1};
const schlossLeichter=r=>r.magie?{...r,magie:Math.max(1,r.magie-schlossRunenBonus())}:{...r};
function schlossMittel(){return{gespuer:talRank('schlossgespuer'),lesen:talRank('runenlesen'),
 zeit:H().cores?.includes('zeitschleife')?{name:'Zeitschleife ('+SCHLOSS_ZEIT.mana+' Mana)',dauer:SCHLOSS_ZEIT.dauer,los:()=>{const h=H();if(h.mana<SCHLOSS_ZEIT.mana){toast('Nicht genug Mana für die Zeitschleife.');return false}h.mana-=SCHLOSS_ZEIT.mana;save();return true}}:null}}
async function schlossOeffne(titel,mache){
 if(U.busy||S.combat)return;const owner=S,slot=U.slot||1;schlossSpiel?.dispose();schlossSpiel=null;
 modal('<h2>'+esc(titel)+'</h2><div data-schloss><p>Wird geladen …</p></div><div class="row"><button data-a="close">Schließen</button></div>');
 const root=$('#mbox').querySelector('[data-schloss]'),da=()=>owner===S&&slot===(U.slot||1)&&root.isConnected&&$('#modal').classList.contains('on');
 try{
  const [rules,view]=await Promise.all(['schloss.mjs','schloss-ansicht.mjs'].map(n=>import(new URL('data/schloss/'+n,document.baseURI).href)));if(!da())return;
  $('#mbox').querySelector('.row [data-a="close"]')?.closest('.row').remove();
  schlossSpiel=view.mountSchloss(root,{titel,ton:schlossTon,aktiv:da,onBack:()=>closeModal(),...schlossMittel(),...mache(rules,{owner,slot,da})});
 }catch(e){if(root.isConnected)root.textContent='Das Schloss ist derzeit nicht verfügbar.';}
}
const schlossGesperrt=q=>q.owner!==S||q.slot!==(U.slot||1)||S.combat?'Der Spielstand hat sich geändert. Das zählt nicht.':vcSaveFork(lkey(q.slot))||saveGuard(lkey(q.slot))?'Spielstandkonflikt. Bitte neu laden.':'';
// the round must belong to exactly this lock, and every safety must be solved
const schlossEcht=(rules,g,id,raenge)=>g?.status==='offen'&&JSON.stringify(g.p)===JSON.stringify(rules.profil(id,raenge));

/* Zinken-Jost: Eine Lektion „Schlossknacker“ zählt auch, wenn der Held das Übungsschloss öffnet. Zeit, Grenze (ein Trick am
 * Tag), Fortschritt und EP sind genau die der gewürfelten Lektion. Danach darf er ohne Belohnung weiterüben. */
const schlossLektionOffen=()=>gosseL()&&S.loc==='gosse'&&!S.combat&&!S.flags.gaSchule&&!GA().tricks.schloss;
const schlossStufe=()=>Math.max(1,Math.min(3,(GA().prog.schloss||0)+1));
function schlossSchule(){if(!gosseL()||S.loc!=='gosse')return'';const roem=['I','II','III'];
 if(GA().tricks.schloss)return`<h3>Josts Übungsschlösser</h3><p class="small mute">Zum Üben, ohne Belohnung.</p><div class="row">${roem.map((r,i)=>`<button class="ghost" data-a="schlossUeben" data-v="${i+1}">Schloss ${r}</button>`).join('')}</div>`;
 return schlossLektionOffen()?`<h3>Josts Übungsschloss</h3><div class="opts"><button class="opt" data-a="schlossLektion"><span><b>Schloss ${roem[schlossStufe()-1]} öffnen</b><br><span class="small mute">Lektion „Schlossknacker“ mit Geschick statt Würfeln · gelingt sie, zählt sie als Lektion</span></span></button></div>`:''}
const schlossJostId=n=>'jost:'+(S.persist?.run_id||'')+':'+n;
function schlossLektion(){
 if(!schlossLektionOffen())return;const n=schlossStufe(),id=schlossJostId(n),raenge={mech:n,magie:0};let fertig=null;
 schlossOeffne('Josts Übungsschloss',(rules,q)=>({p:rules.profil(id,raenge),spruch:'Zinken-Jost: '+SCHLOSS_JOST[n-1],hilfe:schlossHilfe('Fingerfertigkeit'),grenze:4,onNochmal:schlossLektion,
  zweiterWeg:{name:'Lieber würfeln',los:()=>{if(schlossLektionOffen())gaAct('lekt:schloss')}},
  onOffen:g=>{const nein=schlossGesperrt(q);if(nein)return nein;if(!schlossLektionOffen()||schlossStufe()!==n||!schlossEcht(rules,g,id,raenge))return'Diese Lektion zählt nicht mehr.';
   const ch=[],r=tx('schloss-lektion:'+S.day+':'+n,{n},()=>{const G=GA();S.flags.gaSchule=1;G.prog.schloss=(G.prog.schloss||0)+1;if(G.prog.schloss>=3){G.tricks.schloss=1;gainXP(40,ch);ch.push(['Neuer Trick: '+TRICKS.schloss[0],1])}return{n}},{rev:S.persist.revision});
   if(r.status!=='ok')return'Die Lektion konnte nicht gespeichert werden.';
   advMin(90);U.mc=null;save();fertig={trick:!!GA().tricks.schloss,lektion:GA().prog.schloss};return'Jost nickt: Lektion '+fertig.lektion+' von 3 geschafft.'+(ch.length?' '+ch.map(c=>c[0]).join(' · '):'')},
  onBack:()=>{closeModal();render();if(!fertig||q.owner!==S)return;const t=TRICKS.schloss;
   dm({kind:'visit',say:`Lektion bei ${t[1]}: ${t[0]}.`,text:`Gassenschule in der Gosse: ${t[1]} bringt dem Helden „${t[0]}“ bei (Lektion ${fertig.lektion} von 3). Vom Spiel bestätigt: Der Held hat Josts Übungsschloss mit eigener Hand geöffnet, keine Probe nötig. Erzähle kurz Josts Reaktion und den Moment, in dem das Schloss aufspringt.${fertig.trick?` Der Held MEISTERT heute den Trick „${t[0]}“ – ein stolzer Moment.`:''}`})}}));
}
function schlossUeben(v){const n=Number(v);if(![1,2,3].includes(n)||!gosseL()||S.loc!=='gosse'||!GA().tricks.schloss)return;
 schlossOeffne('Josts Übungsschloss',rules=>({p:rules.profil(schlossJostId(n),{mech:n}),spruch:'Zinken-Jost: '+SCHLOSS_JOST[n-1],hilfe:schlossHilfe('Fingerfertigkeit'),grenze:4,onNochmal:()=>schlossUeben(v),onOffen:()=>'Offen. Jost lässt es wieder zuschnappen.',onBack:()=>modal(gaSchoolModal())}))}

/* Resonanzverschlüsse: Der Resonanzschlüssel gibt weiterhin den Zugang. Statt der Probe kann der Held die Runenkreise lösen. */
const SCHLOSS_KREISE=['','ein Runenkreis','zwei Runenkreise','drei Runenkreise','vier Runenkreise','fünf Runenkreise'];
function schlossSiegelText(id){const r=SCHLOSS_RAENGE[id];if(!r?.magie)return'';const l=schlossLeichter(r).magie;return SCHLOSS_KREISE[r.magie]+(l<r.magie?', für dich als Runenschreiber nur '+SCHLOSS_KREISE[l].split(' ')[0]:'')}
// circles solved with another craft rank belong to another seal and do not count
const schlossFort=(id,raenge)=>{const t=schlossTeil(id);return t&&(t.r??SCHLOSS_RAENGE[id].magie)===raenge.magie?t:null};
const schlossTeilSetze=(id,raenge,f)=>{((S.schloss??={v:1}).teil??={})[id]={kreise:f.kreise,stifte:f.stifte,...(raenge.magie!==SCHLOSS_RAENGE[id].magie?{r:raenge.magie}:{})}};
const schlossSiegelDM=(name,wie)=>dm({kind:'option',text:'Resonanzschlüssel: '+name+'. Verbindliches Engine-Ergebnis: Schloss geöffnet, '+wie+' Nur dieses Ergebnis erzählen; keine weiteren Zugänge oder Questfreigaben.'});
function schlossSiegelBuche(id,lock){const x=globalThis.VC_RC11.resonanceLockCommit(S.inv.items,rc11ResonanceRecords(),S.rc11Locks,{inCombat:false},{lockId:id,dc:lock.dc,ok:true});if(!x?.result.success)throw Error('SCHLOSS');S.rc11Locks=x.state;if(S.schloss?.teil)delete S.schloss.teil[id]}
function schlossSiegel(id){
 const option=rc11ResonanceOptions().find(o=>o.id===id);if(!option||!SCHLOSS_RAENGE[id])return;const raenge=schlossLeichter(SCHLOSS_RAENGE[id]);let fertig=false;
 schlossOeffne(option.name,(rules,q)=>({p:rules.profil(id,raenge),hilfe:schlossHilfe('Arkanes Wissen'),fort:schlossFort(id,raenge),zweiterWeg:{name:'Lieber würfeln',los:()=>modal(rc11ResonanceModal())},
  // solved circles stay solved, also after loading
  onTeil:f=>{if(schlossGesperrt(q)||f.kreise>=raenge.magie&&!raenge.mech)return;const r=tx('schloss-teil:'+id+':'+raenge.magie+':'+f.kreise+':'+f.stifte.join('-'),{id},()=>{schlossTeilSetze(id,raenge,f);return{id}},{rev:S.persist.revision});if(r.status==='ok')save()},
  onOffen:g=>{const nein=schlossGesperrt(q);if(nein)return nein;const lock=rc11ResonanceOptions().find(o=>o.id===id);if(!lock||!schlossEcht(rules,g,id,raenge))return'Dieses Schloss ist nicht mehr erreichbar.';
   const ch=[],r=tx('schloss-offen:'+id,{id},()=>{schlossSiegelBuche(id,lock);gainXP(SCHLOSS_EP,ch);return{id}},{rev:S.persist.revision});
   if(r.status!=='ok')return'Das Ergebnis konnte nicht gespeichert werden.';save();fertig=true;return'Das Siegel bricht auf. '+option.name+' ist offen. '+ch.map(c=>c[0]).join(' · ')},
  onBack:()=>{closeModal();render();if(fertig&&q.owner===S)schlossSiegelDM(option.name,'der Held hat die Runenkreise selbst gelöst.')}}));
}

/* Siegelbrecher: Reicht der Rang des Zaubers, bricht das Siegel sofort. Liegt er darunter, brechen so viele äußere Kreise wie
 * der Zauber Ränge hat, den Rest löst der Held selbst. */
function schlossBrecherZauber(){const r=spellcraftStorySpells().find(([,e])=>e?.family==='structureFusion'&&e.effectId==='pair:004:015');if(!r)return null;const e={...r[1],rank:spellcraftPersonalRank(r[1])};return{name:e.name,rang:e.rank,kosten:spellcraftPersonalCost(e)}}
function schlossBrecherKnopf(id){const b=schlossBrecherZauber(),r=SCHLOSS_RAENGE[id];if(!b||!r?.magie)return'';const l=schlossLeichter(r),da=schlossFort(id,l)?.kreise||0;if(da>=b.rang)return'';
 return`<button class="opt" data-a="schlossBrecher" data-v="${esc(id)}"${H().mana<b.kosten?' disabled':''}><span><b>Siegelbrecher wirken</b> · ${b.kosten} Mana<br><span class="small mute">Rang ${SCHLOSS_ROEM[b.rang]}: ${b.rang>=l.magie?'bricht das Siegel sofort':'bricht '+(b.rang===1?'den äußersten Kreis':'die äußeren '+b.rang+' Kreise')+', den Rest löst du selbst'}</span></span></button>`}
function schlossBrecher(id){const b=schlossBrecherZauber(),lock=rc11ResonanceOptions().find(o=>o.id===id);if(!b||!lock||!SCHLOSS_RAENGE[id]?.magie||S.combat||U.busy)return;if(H().mana<b.kosten){toast('Nicht genug Mana für den Siegelbrecher.');return}
 const raenge=schlossLeichter(SCHLOSS_RAENGE[id]),ganz=b.rang>=raenge.magie;if((schlossFort(id,raenge)?.kreise||0)>=b.rang)return;
 const r=tx('schloss-brecher:'+id+':'+S.persist.revision,{id},()=>{H().mana-=b.kosten;if(ganz)schlossSiegelBuche(id,lock);else schlossTeilSetze(id,raenge,{kreise:b.rang,stifte:[]});return{id}},{rev:S.persist.revision});
 if(r.status!=='ok'){toast('Das Ergebnis konnte nicht gespeichert werden.');return}save();if(ganz){closeModal();render();schlossSiegelDM(lock.name,'der Siegelbrecher des Helden hat das Siegel zerbrochen, '+b.kosten+' Mana sind bereits bezahlt.')}else schlossSiegel(id)}

/* Fremde Zaubersiegel in der Geschichte: Das Spiel legt je Ort die Stärke fest (1 bis 5, wächst mit der Stufe des Helden) und merkt sie sich. */
const schlossZahl=t=>{let h=2166136261;for(const c of t){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0};
const schlossFremdOrt=()=>S.loc+'|'+(S.scene?.loc===S.loc&&S.scene.ort||'');
function schlossFremdSiegel(){const k=schlossFremdOrt(),F=((S.schloss??={v:1}).fremd??={});let x=Object.hasOwn(F,k)?F[k]:null;
 if(!x?.st){const n=x?.n||0;x={n,st:Math.max(1,Math.min(5,1+Math.floor((H().level||1)/4)+schlossZahl((S.persist?.run_id||'')+k+n)%3-1)),kreise:0};const alt=Object.keys(F);if(alt.length>=40&&!Object.hasOwn(F,k))delete F[alt[0]];F[k]=x}return{k,x}}
const schlossFremdText=(how,name,rang,st,cost,ende)=>`${how||'Ich wirke '+name+'.'} [Vom Spiel bestätigt: Der Held wirkt „${name}“ (Rang ${SCHLOSS_ROEM[rang]}) gegen ein gewöhnliches Zaubersiegel in der Szene. Das Spiel hat dessen Stärke bestimmt: ${st} von 5. ${ende} VERBINDLICH: Mechanische Schlösser sowie Siegel, Bannkreise und Prüfungen der Haupthandlung bleiben unberührt. Ist kein Zaubersiegel da, verpufft der Zauber. Kosten bereits bezahlt: ${cost} Mana. Ziehe kein weiteres Mana ab.]`;
// called by the spell itself, the mana is already paid
function schlossFremdWirken(e,how,cost){const{k,x}=schlossFremdSiegel(),st=x.st,magie=schlossLeichter({magie:st}).magie,basis={kind:'free',_sbr:{kind:'cast',resource:'mana',cost},say:how||`Ich wirke ${e.name}.`};
 if(e.rank>=magie){S.schloss.fremd[k]={n:x.n+1};return{...basis,text:schlossFremdText(how,e.name,e.rank,st,cost,'Es zerbricht sofort.')}}
 return{...basis,kind:'schlossSiegel',ort:k,name:e.name,how,rang:e.rank,cost,st,magie}}
function schlossFremdesSiegel(r){const x=S.schloss?.fremd?.[r.ort];if(!x?.st)return;const id='fremd:'+(S.persist?.run_id||'')+':'+r.ort+':'+x.n,raenge={mech:0,magie:r.magie},start=Math.max(r.rang,x.m===r.magie?x.kreise||0:0);let fertig=false;
 schlossOeffne('Fremdes Siegel',(rules,q)=>({p:rules.profil(id,raenge),hilfe:schlossHilfe('Arkanes Wissen'),fort:{kreise:start,stifte:[]},
  spruch:`Stärke ${SCHLOSS_ROEM[r.st]}, dein Siegelbrecher hat Rang ${SCHLOSS_ROEM[r.rang]}. ${start===1?'Der äußerste Kreis ist':'Die äußeren '+start+' Kreise sind'} gebrochen, den Rest löst du selbst.`,
  onTeil:f=>{if(schlossGesperrt(q)||f.kreise>=raenge.magie)return;const y=S.schloss?.fremd?.[r.ort];if(y&&y.n===x.n){y.kreise=f.kreise;y.m=r.magie;save()}},
  onOffen:g=>{const nein=schlossGesperrt(q);if(nein)return nein;const y=S.schloss?.fremd?.[r.ort];if(!y||y.n!==x.n||!schlossEcht(rules,g,id,raenge))return'Dieses Siegel ist nicht mehr da.';const ch=[],b=tx('schloss-fremd:'+id,{id},()=>{S.schloss.fremd[r.ort]={n:x.n+1};gainXP(SCHLOSS_EP,ch);return{id}},{rev:S.persist.revision});if(b.status!=='ok')return'Das Ergebnis konnte nicht gespeichert werden.';save();fertig=true;return'Das Siegel zerspringt. '+ch.map(c=>c[0]).join(' · ')},
  onBack:()=>{closeModal();render();if(q.owner!==S||S.combat)return;dm({kind:'free',_sbr:r._sbr,say:r.say,text:schlossFremdText(r.how,r.name,r.rang,r.st,r.cost,fertig?'Der Zauber brach die äußeren Kreise, die inneren hat der Held selbst gelöst: Es zerbricht.':'Der Zauber war zu schwach und der Held hat die inneren Kreise nicht gelöst: Das Siegel hält.')})}}))}

/* Schlösser an festen Orten der Stadt (Entscheidung 155). Orte stehen im Ortsverzeichnis (data/locations). Das Spiel kennt Rang und
 * Zustand, der Spielleiter erzählt nur. Was hinter dem Schloss liegt, regelt weiter der Vertrag für Truhen und Türen.
 * [Kennung, Bezirk, Ort, Eigenschaft ohne Endung, Art, mechanischer Rang, magischer Rang, gehört jemandem] */
const SCHLOSS_WELT=Object.freeze([
 ['gosse-1','gosse','Verlassene Färberei','eisern','truhe',1,0,0],['gosse-2','gosse','Haus der verlorenen Dinge','wurmstichig','schrank',1,0,1],['gosse-3','gosse','Haus der ausgestoßenen Magier','versiegelt','truhe',0,2,1],
 ['hafen-1','hafen','Leuchtturmwärterhaus','verriegelt','tür',1,0,1],['hafen-2','hafen','Frachtlager','eisenbeschlagen','truhe',2,0,1],['hafen-3','hafen','Schiffsfriedhof','verkrustet','truhe',3,0,0],
 ['stein-1','steinbezirk','Alter Wintergarten','verwachsen','truhe',0,1,0],['stein-2','steinbezirk','Großer Kornspeicher','schwer','tür',2,0,1],
 ['gilde-1','gildenring','Halle der verlorenen Waren','herrenlos','truhe',2,0,0],['gilde-2','gildenring','Alter Zollhof','plombiert','schrank',2,0,1],['gilde-3','gildenring','Bank der drei Schlüssel','gepanzert','tür',4,3,1],
 ['messing-1','messing','Schrottkathedrale','verrostet','truhe',1,0,0],['messing-2','messing','Verlassene Waffenfabrik','stählern','tür',3,0,0],['messing-3','messing','Halle der gescheiterten Erfindungen','tickend','truhe',4,0,1],
 ['kron-1','kronhuegel','Königlicher Weinkeller','eichen','tür',3,0,1],['kron-2','kronhuegel','Haus der Genealogie','wappenverziert','schrank',3,1,1],['kron-3','kronhuegel','Königliche Münzprägerei','gepanzert','truhe',5,0,1],
 ['ark-1','arkanum','Magisches Kuriositätenkabinett','gläsern','schrank',2,2,1],['ark-2','arkanum','Halle der kleinen Welten','schimmernd','truhe',0,3,1],['ark-3','arkanum','Kammer der Antimagie','stumm','tür',0,4,1],['ark-4','arkanum','Turm der verlorenen Zeit','stillstehend','tür',0,5,0],
 ['tempel-1','tempel','Beinhaus','knöchern','tür',0,2,1],['tempel-2','tempel','Reliquienkammer','silbern','truhe',3,3,1],
 ['hain-1','hain','Alter Jagdpavillon','moosig','truhe',1,0,0],['hain-2','hain','Versteinerter Wald','steinern','truhe',0,3,0],
 ['tiefe-1','tiefe','Alte Straßen unter der Stadt','vermauert','tür',3,0,0],['tiefe-2','tiefe','Halle der schlafenden Maschinen','kupfern','truhe',4,2,0]
].map(([id,loc,ort,adj,art,mech,magie,besitz])=>Object.freeze({id,loc,ort,art,mech,magie,besitz,name:adj+(art==='schrank'?'er':'e')+' '+art,
 titel:adj[0].toUpperCase()+adj.slice(1)+(art==='schrank'?'er Schrank':'e '+(art==='truhe'?'Truhe':'Tür')),wen:art==='schrank'?'den '+adj+'en Schrank':'die '+adj+'e '+(art==='truhe'?'Truhe':'Tür')})));
const SCHLOSS_LAERM=3,SCHLOSS_BRUCH=[0,.12,.16,.2,.25,.3];
const schlossWeltStand=id=>{const w=S?.schloss?.welt;return w&&Object.hasOwn(w,id)?w[id]:null};
const schlossWeltMerke=(id,x)=>{((S.schloss??={v:1}).welt??={})[id]={...(schlossWeltStand(id)||{}),...x}};
function schlossWeltHier(){if(!S||S.combat||inPrologue())return[];const ort=vcPlace().normalize('NFC');return ort?SCHLOSS_WELT.filter(l=>l.loc===S.loc&&ort.includes(l.ort.toLowerCase().normalize('NFC'))):[]}
const schlossWeltZu=ziel=>!!ziel&&schlossWeltHier().some(l=>l.name===ziel.name&&!schlossWeltStand(l.id)?.o);
const schlossWeltRang=(mech,magie)=>[mech&&'mechanisch '+SCHLOSS_ROEM[mech],magie&&'magisch '+SCHLOSS_ROEM[magie]].filter(Boolean).join(', ');
const schlossDietriche=()=>S.inv.items.filter(i=>i.def==='dietrich').sort((a,b)=>(a.rar||0)-(b.rar||0));
const schlossGrenze=()=>SCHLOSS_LAERM+(GA().tricks?.schloss?1:0);
// a better pick and a surer hand break less often
const schlossBruch=(mech,d)=>(SCHLOSS_BRUCH[mech]||0)*(1-.5*schlossHilfe('Fingerfertigkeit'))*(1-.2*Math.min(4,d?.rar||0));
// a turned cylinder stays turned: whoever comes back only has to deal with the seal
const SCHLOSS_ALLE=[0,1,2,3,4],schlossWeltMech=l=>!l.mech||!!schlossWeltStand(l.id)?.m;
const schlossWeltFort=(l,raenge)=>{const x=schlossWeltStand(l.id);return x?.k&&x.r===raenge.magie?Math.min(x.k,raenge.magie):0};
function schlossWeltDM(){const l=schlossWeltHier();return l.length?'\nVERBINDLICHE SCHLÖSSER (Host): '+l.map(x=>x.titel+': '+(schlossWeltStand(x.id)?.o?'aufgeschlossen':'verschlossen ('+schlossWeltRang(x.mech,x.magie)+')')).join('; ')+'. Nur diese Zustände erzählen. Verschlossenes bleibt zu, bis das Spiel die Öffnung meldet: keine Probe zum Öffnen anbieten, keinen Schlüssel erfinden, Inhalt nicht zeigen.':''}
function schlossWeltPanel(){if(U.busy||S.talk||S.pending)return'';const zu=schlossWeltHier().filter(l=>!schlossWeltStand(l.id)?.o);if(!zu.length)return'';const n=schlossDietriche().length;
 return`<div class="card" data-schloss-welt><h3>Verschlossen</h3><div class="opts">${zu.map(l=>{const r=schlossLeichter(l),laut=schlossWeltStand(l.id)?.t===S.day,kein=!schlossWeltMech(l)&&!n,da=schlossWeltFort(l,r),b=l.magie?schlossBrecherZauber():null;
  return(typeof schluesselKnopf==='function'?schluesselKnopf(l):'')+`<button class="opt" data-a="schlossWelt" data-v="${l.id}"${laut||kein?' disabled':''}><span><b>${esc(l.titel)} öffnen</b> · ${schlossWeltRang(r.mech,r.magie)}<br><span class="small mute">${laut?'Heute hört hier jemand zu genau hin. Morgen wieder.':kein?'Dafür brauchst du einen Dietrich.':[!l.mech?'':schlossWeltMech(l)?'Das Schloss ist geknackt, nur das Siegel hält noch':(n===1?'1 Dietrich':n+' Dietriche')+' dabei'+(l.magie?' · erst das Schloss, dann das Siegel':''),da?da+' von '+r.magie+' Kreisen schon gelöst':'','Fehler machen Lärm'].filter(Boolean).join(' · ')}</span></span></button>`+
  (b&&!laut&&b.rang>da?`<button class="opt" data-a="schlossWeltBrecher" data-v="${l.id}"${H().mana<b.kosten?' disabled':''}><span><b>Siegelbrecher auf ${esc(l.wen)}</b> · ${b.kosten} Mana<br><span class="small mute">Rang ${SCHLOSS_ROEM[b.rang]}: ${b.rang>=r.magie?'bricht das Siegel sofort'+(schlossWeltMech(l)?'':', das Schloss bleibt'):'bricht '+(b.rang===1?'den äußersten Kreis':'die äußeren '+b.rang+' Kreise')}</span></span></button>`:'')}).join('')}</div></div>`}
function schlossWeltBuche(l){schlossWeltMerke(l.id,{o:1});const x=S.schloss.welt[l.id];delete x.k;delete x.r;delete x.t;delete x.m;
 if(l.art==='tür'){const id=JSON.stringify([S.loc,S.scene.ort.trim().normalize('NFC').toLocaleLowerCase('de'),l.name]);if(!Array.isArray(S.worldDoors))S.worldDoors=[];const d=S.worldDoors.find(x=>x?.id===id);if(d)d.status='offen';else S.worldDoors.push({id,status:'offen'})}}
/* Bericht an den Spielleiter: Öffnung, Lärm und Bruch stehen fest. Ob ein magisches Siegel eine Falle trug, entscheidet er. */
function schlossWeltMeldung(l,offen,z,wie=''){const grenze=z.grenze,laut=z.fehler>=grenze;
 const t=[offen?`Das Schloss ist offen: Der Held hat ${l.wen} ${wie||'mit eigener Hand geöffnet'}, keine Probe nötig.`:`${l.titel} bleibt verschlossen.${l.mech&&l.magie&&schlossWeltMech(l)?' Das mechanische Schloss hat der Held geknackt, aber das magische Siegel hält noch.':''}`,
  laut?`Es war zu laut (Lärm ${z.fehler} von ${grenze}): Jemand in der Nähe hat es gehört und kommt nachsehen. Das steht fest; wer es ist, folgt aus der Szene.`:z.fehler?`Lärm ${z.fehler} von ${grenze}: Entscheide nach der Szene, ob jemand aufmerksam wird.`:'Es blieb leise, niemand hat etwas gehört.',
  z.bruch?`Dabei ${z.bruch===1?'ist ein Dietrich':'sind '+z.bruch+' Dietriche'} gebrochen (bereits abgezogen).`:'',
  l.magie?(z.siegel?`Das Siegel hat den Helden ${z.siegel===1?'einmal':z.siegel+'-mal'} zurückgeworfen. Du entscheidest, ob es eine Falle trug und ob sie dabei ausgelöst hat; Folgen maßvoll und nur über die üblichen Felder.${talRank('schlossgespuer')>2?' Schlossgespür III: Der Held bemerkt eine Falle, bevor sie auslöst.':''}`:'Trägt das Siegel eine Falle, hat der Held sie nicht ausgelöst.'):'',
  offen?'Das Schloss selbst bringt keine Beute.':'',l.besitz?'Es gehört jemandem: Der Zugriff ist ein Einbruch, "verbrechen" nur bei Zeugen mit gesehen:true.':'Es ist herrenlos, kein Verbrechen.'].filter(Boolean).join(' ');
 dm({kind:'free',say:offen?`Ich öffne ${l.wen}.`:`Ich lasse von ${l.art==='schrank'?'dem Schrank':'der '+(l.art==='truhe'?'Truhe':'Tür')} ab.`,text:`${offen?`Ich öffne ${l.wen}.`:'Ich lasse das Schloss sein.'} [Vom Spiel bestätigt: ${t}]`})}
function schlossWelt(id){const l=schlossWeltHier().find(x=>x.id===id),stand=schlossWeltStand(id);if(!l||stand?.o||stand?.t===S.day||S.talk||S.pending)return;if(!schlossWeltMech(l)&&!schlossDietriche().length){toast('Dafür brauchst du einen Dietrich.');return}
 const raenge={mech:l.mech,magie:schlossLeichter(l).magie},pid='welt:'+(S.persist?.run_id||'')+':'+id,z={fehler:0,siegel:0,bruch:0,grenze:schlossGrenze(),mech:false},da=schlossWeltFort(l,raenge),dreht=l.mech&&schlossWeltMech(l);let fertig=false;
 const hilfe=l.mech&&l.magie?(schlossHilfe('Fingerfertigkeit')+schlossHilfe('Arkanes Wissen'))/2:schlossHilfe(l.mech?'Fingerfertigkeit':'Arkanes Wissen');
 schlossOeffne(l.titel,(rules,q)=>({p:rules.profil(pid,raenge),hilfe,fort:da||dreht?{kreise:da,stifte:dreht?SCHLOSS_ALLE:[]}:null,grenze:z.grenze,fehlerName:'Lärm',verlorenText:'Hier ist für heute Schluss.',
  spruch:l.mech&&!dreht?'Jeder Fehler macht Lärm, und ein Dietrich kann dabei brechen.'+(l.magie?' Hinter den Stiften wartet ein Siegel.':''):'Jeder Fehler macht Lärm. Manche Siegel tragen eine Falle.',
  onFehler:(art,g)=>{if(schlossGesperrt(q))return{text:'Der Spielstand hat sich geändert.',ende:true};z.fehler=g.fehler;if(z.fehler>=z.grenze){schlossWeltMerke(id,{t:S.day});save()}if(art!=='daneben'){z.siegel++;return null}
   const d=schlossDietriche()[0];if(!d)return{text:'Du hast keinen Dietrich mehr.',ende:true};if(Math.random()>=schlossBruch(l.mech,d))return null;
   S.inv.items=S.inv.items.filter(i=>i.uid!==d.uid);U.mc=null;z.bruch++;save();const n=schlossDietriche().length;return n?{text:'Der Dietrich ist gebrochen. '+(n===1?'Einen hast':n+' hast')+' du noch.'}:{text:'Dein letzter Dietrich ist gebrochen.',ende:true}},
  onTeil:(f,ganz)=>{if(schlossGesperrt(q))return;const neu={...(f.kreise?{k:f.kreise,r:raenge.magie}:{}),...(l.mech&&l.magie&&ganz&&!schlossWeltMech(l)?{m:1}:{})};if(!Object.keys(neu).length)return;if(neu.m)z.mech=true;schlossWeltMerke(id,neu);save()},
  onOffen:g=>{const nein=schlossGesperrt(q);if(nein)return nein;if(!schlossWeltHier().includes(l)||schlossWeltStand(id)?.o||!schlossEcht(rules,g,pid,raenge))return'Dieses Schloss ist nicht mehr erreichbar.';
   const ch=[],r=tx('schloss-welt:'+id,{id},()=>{schlossWeltBuche(l);gainXP(SCHLOSS_EP,ch);return{id}},{rev:S.persist.revision});if(r.status!=='ok')return'Das Ergebnis konnte nicht gespeichert werden.';save();z.fehler=g.fehler;fertig=true;return'Offen. '+ch.map(c=>c[0]).join(' · ')},
  onBack:()=>{closeModal();if(q.owner!==S||S.combat){render();return}if(fertig||z.fehler||z.mech){advMin(10);save()}render();if(fertig||z.fehler||z.mech)schlossWeltMeldung(l,fertig,z)}}))}
function schlossWeltBrecher(id){const l=schlossWeltHier().find(x=>x.id===id),b=schlossBrecherZauber(),stand=schlossWeltStand(id);if(!l?.magie||!b||stand?.o||stand?.t===S.day||U.busy||S.talk||S.pending)return;if(H().mana<b.kosten){toast('Nicht genug Mana für den Siegelbrecher.');return}
 const raenge=schlossLeichter(l),kreise=Math.min(b.rang,raenge.magie),ganz=kreise>=raenge.magie&&schlossWeltMech(l);if(schlossWeltFort(l,raenge)>=kreise)return;
 const r=tx('schloss-welt-brecher:'+id+':'+S.persist.revision,{id},()=>{H().mana-=b.kosten;if(ganz)schlossWeltBuche(l);else schlossWeltMerke(id,{k:kreise,r:raenge.magie});return{id}},{rev:S.persist.revision});
 if(r.status!=='ok'){toast('Das Ergebnis konnte nicht gespeichert werden.');return}save();render();if(ganz)schlossWeltMeldung(l,true,{fehler:0,siegel:0,bruch:0,grenze:schlossGrenze()},'mit dem Siegelbrecher geöffnet ('+b.kosten+' Mana bereits bezahlt)');else if(schlossWeltMech(l)||schlossDietriche().length)schlossWelt(id)}

/* Testfeld, nur für admin_dev: jede Kombination, dazu jeder Kreis der hohen Ränge einzeln. Nichts wird gespeichert. */
const SCHLOSS_KREISPROBE=[['50','Sphärensprung mit Farbwechsel'],['51','Wächterbahn mit Lauerern'],['52','Spiegel oder Gegenpol, drei Farben'],['53','Gleichlauf, drei Farben'],['54','Labyrinth']];
function schlossTestModal(){return devIsHero()?`<h2>Schlösser · admin_dev</h2><p class="small mute">Jede Kombination aus mechanischem (links) und magischem Rang (rechts). Nichts davon wird gespeichert.</p><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px">${SCHLOSS_ROEM.map((x,a)=>SCHLOSS_ROEM.map((y,b)=>a||b?`<button class="ghost" style="padding:8px 0;margin:0;min-width:0;min-height:44px;font-size:.82em" data-a="schlossTest" data-v="${a}${b}">${x}/${y}</button>`:'<span></span>').join('')).join('')}</div><h3>Kreise von Rang V einzeln</h3><button class="ghost" data-a="schlossTest" data-v="h" aria-pressed="${!!U.schlossHilfen}">Alle Talente und Zeitschleife: ${U.schlossHilfen?'an':'aus'}</button>${SCHLOSS_KREISPROBE.map(([v,n])=>`<button class="ghost" data-a="schlossTest" data-v="k${v}">${n}</button>`).join('')}<button class="ghost" data-a="close">Schließen</button>`:''}
function schlossTest(v){if(!devIsHero()||S.combat)return;if(v==='h'){U.schlossHilfen=!U.schlossHilfen;modal(schlossTestModal());return}const k=/^k([45])([0-4])$/.exec(v||'');if(!k&&(!/^[0-5][0-5]$/.test(v||'')||v==='00')){modal(schlossTestModal());return}const id='test:'+Math.floor(Math.random()*1e9);
 schlossOeffne('Testschloss',rules=>{const p=rules.profil(id,k?{magie:+k[1]}:{mech:+v[0],magie:+v[1]});if(k)p.kreise=p.kreise.slice(0,+k[2]+1);return{p,...(U.schlossHilfen?{gespuer:3,lesen:3,zeit:{name:'Zeitschleife',dauer:SCHLOSS_ZEIT.dauer,los:()=>true}}:{gespuer:0,lesen:0,zeit:null}),fort:k?{kreise:+k[2],stifte:[]}:null,onOffen:()=>'Offen. Nichts wurde gespeichert.',onBack:()=>modal(schlossTestModal())}})}
