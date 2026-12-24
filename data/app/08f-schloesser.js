/* ============ Schlösser und Siegel (Lock & Seal Engine, Schritt 1, Entscheidung 147) ============
 * Regeln in data/schloss/schloss.mjs, Ansicht in data/schloss/schloss-ansicht.mjs. Hier steht nur, wer wo ein Schloss
 * öffnen darf und wie das Ergebnis gebucht wird. Der Spielleiter entscheidet nie über ein Schloss. */
const SCHLOSS_RAENGE=Object.freeze({'A23-MES-026-01':{mech:0,magie:2},'A23-ARK-029-01':{mech:0,magie:3}});
const SCHLOSS_JOST=['„Zwei, drei Stifte. Hör auf die Feder, nicht auf dein Herz.“','„Vier Stifte, und keiner benimmt sich wie der andere.“','„Meine alte Freundin. Eine Kerbe darin lügt dich an.“'];
const schlossHilfe=sk=>Math.max(0,Math.min(1,permSk(sk)/12));
const SCHLOSS_TON={klick:()=>noise(.03,.12,3200),fest:()=>{noise(.05,.3,2400);tone(1180,.09,'triangle',.12)},daneben:()=>{noise(.09,.25,700);tone(150,.12,'square',.05,0,.6)},kerbe:()=>noise(.05,.22,1300),koppel:()=>tone(620,.22,'sine',.07,0,1.35),sprung:()=>tone(420,.3,'sine',.08,0,2.1),farbe:()=>{tone(880,.16,'triangle',.1);tone(1320,.22,'sine',.06,.07)},kreis:()=>[523,784,1047].forEach((f,i)=>tone(f,.45,'sine',.09,i*.08)),offen:()=>{noise(.12,.35,500);[392,523,659,784].forEach((f,i)=>tone(f,.4,'triangle',.1,.06+i*.1))}};
const schlossTon=n=>{try{SCHLOSS_TON[n]?.()}catch(e){}};
const schlossTeil=id=>{const t=S?.schloss?.teil;return t&&Object.hasOwn(t,id)?t[id]:null};
let schlossSpiel=null;
async function schlossOeffne(titel,mache){
 if(U.busy||S.combat)return;const owner=S,slot=U.slot||1;schlossSpiel?.dispose();schlossSpiel=null;
 modal('<h2>'+esc(titel)+'</h2><div data-schloss><p>Wird geladen …</p></div><div class="row"><button data-a="close">Schließen</button></div>');
 const root=$('#mbox').querySelector('[data-schloss]'),da=()=>owner===S&&slot===(U.slot||1)&&root.isConnected&&$('#modal').classList.contains('on');
 try{
  const [rules,view]=await Promise.all(['schloss.mjs','schloss-ansicht.mjs'].map(n=>import(new URL('data/schloss/'+n,document.baseURI).href)));if(!da())return;
  $('#mbox').querySelector('.row [data-a="close"]')?.closest('.row').remove();
  schlossSpiel=view.mountSchloss(root,{titel,ton:schlossTon,aktiv:da,onBack:()=>closeModal(),...mache(rules,{owner,slot,da})});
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
function schlossSiegelText(id){const r=SCHLOSS_RAENGE[id];return r?.magie?['','ein Runenkreis','zwei Runenkreise','drei Runenkreise','vier Runenkreise','fünf Runenkreise'][r.magie]:''}
function schlossSiegel(id){
 const option=rc11ResonanceOptions().find(o=>o.id===id),raenge=SCHLOSS_RAENGE[id];if(!option||!raenge)return;let fertig=false;
 schlossOeffne(option.name,(rules,q)=>({p:rules.profil(id,raenge),hilfe:schlossHilfe('Arkanes Wissen'),fort:schlossTeil(id),zweiterWeg:{name:'Lieber würfeln',los:()=>modal(rc11ResonanceModal())},
  // solved circles stay solved, also after loading
  onTeil:f=>{if(schlossGesperrt(q)||f.kreise>=raenge.magie&&!raenge.mech)return;const r=tx('schloss-teil:'+id+':'+f.kreise+':'+f.stifte.join('-'),{id},()=>{((S.schloss??={v:1}).teil??={})[id]={kreise:f.kreise,stifte:f.stifte};return{id}},{rev:S.persist.revision});if(r.status==='ok')save()},
  onOffen:g=>{const nein=schlossGesperrt(q);if(nein)return nein;const lock=rc11ResonanceOptions().find(o=>o.id===id);if(!lock||!schlossEcht(rules,g,id,raenge))return'Dieses Schloss ist nicht mehr erreichbar.';
   const r=tx('schloss-offen:'+id,{id},()=>{const x=globalThis.VC_RC11.resonanceLockCommit(S.inv.items,rc11ResonanceRecords(),S.rc11Locks,{inCombat:false},{lockId:id,dc:lock.dc,ok:true});if(!x?.result.success)throw Error('SCHLOSS');S.rc11Locks=x.state;if(S.schloss?.teil)delete S.schloss.teil[id];return{id}},{rev:S.persist.revision});
   if(r.status!=='ok')return'Das Ergebnis konnte nicht gespeichert werden.';save();fertig=true;return'Das Siegel bricht auf. '+option.name+' ist offen.'},
  onBack:()=>{closeModal();render();if(fertig&&q.owner===S)dm({kind:'option',text:'Resonanzschlüssel: '+option.name+'. Verbindliches Engine-Ergebnis: Schloss geöffnet, der Held hat die Runenkreise selbst gelöst. Nur dieses Ergebnis erzählen; keine weiteren Zugänge oder Questfreigaben.'})}}));
}

/* Testfeld, nur für admin_dev: jede Kombination, dazu jeder Kreis der hohen Ränge einzeln. Nichts wird gespeichert. */
const SCHLOSS_ROEM=['–','I','II','III','IV','V'];
const SCHLOSS_KREISPROBE=[['50','Sphärensprung mit Farbwechsel'],['51','Wächterbahn mit Lauerern'],['52','Spiegel oder Gegenpol, drei Farben'],['53','Gleichlauf, drei Farben'],['54','Labyrinth']];
function schlossTestModal(){return devIsHero()?`<h2>Schlösser · admin_dev</h2><p class="small mute">Jede Kombination aus mechanischem (links) und magischem Rang (rechts). Nichts davon wird gespeichert.</p><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:4px">${SCHLOSS_ROEM.map((x,a)=>SCHLOSS_ROEM.map((y,b)=>a||b?`<button class="ghost" style="padding:8px 0;margin:0;min-width:0;min-height:44px;font-size:.82em" data-a="schlossTest" data-v="${a}${b}">${x}/${y}</button>`:'<span></span>').join('')).join('')}</div><h3>Kreise von Rang V einzeln</h3>${SCHLOSS_KREISPROBE.map(([v,n])=>`<button class="ghost" data-a="schlossTest" data-v="k${v}">${n}</button>`).join('')}<button class="ghost" data-a="close">Schließen</button>`:''}
function schlossTest(v){if(!devIsHero()||S.combat)return;const k=/^k([45])([0-4])$/.exec(v||'');if(!k&&(!/^[0-5][0-5]$/.test(v||'')||v==='00')){modal(schlossTestModal());return}const id='test:'+Math.floor(Math.random()*1e9);
 schlossOeffne('Testschloss',rules=>{const p=rules.profil(id,k?{magie:+k[1]}:{mech:+v[0],magie:+v[1]});if(k)p.kreise=p.kreise.slice(0,+k[2]+1);return{p,fort:k?{kreise:+k[2],stifte:[]}:null,onOffen:()=>'Offen. Nichts wurde gespeichert.',onBack:()=>modal(schlossTestModal())}})}
