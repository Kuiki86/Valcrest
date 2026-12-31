/* ============ Fortschritt ============ */
/* EP als Anteil der Stufe (Entscheidung 228): Kämpfe, Aufträge und Ereignisse zählen auf jeder Stufe gleich viel; die alten festen Werte bleiben die Untergrenze. */
const EPW={gegner:.05,duell:.03,quest:.12,neben:.25,ereignis:.2,auftrag:.1,wende:.1,turnier:.15,etappe:.02};
/* Fester Lohn für eine Probe, die der Dungeonmaster verlangt, gleich ob sie gelingt (Autor 31.12.2026). */
const EP_PROBE=35;
const epTeil=(p,L=H().level)=>Math.round(xpNeed(Math.max(1,L))*p);
const epGegner=e=>Math.round(Math.max(15+e.L*5,epTeil(EPW.gegner,Math.min(e.L,H().level+2)))*({normal:1,elite:4,boss:7}[e.tier]||1));
/* Gerufene Ratten und Spinnlinge: je 1 EP, wenn der Held sie erschlägt, nie Beute (Entscheidung 253). */
const epGerufen=c=>(c?.en||[]).filter(e=>e.summon&&e.epEins&&e.hp<=0&&!e.fled).length;
const epDuell=(win,sieg=20,sonst=8)=>win?Math.max(sieg,epTeil(EPW.duell)):Math.max(sonst,epTeil(EPW.duell/3));
const RX_EV_OHNE=/^(zu_spaet|gescheitert|verpasst|geflohen|abgelehnt|entkommen|durchbruch|abgebrochen)$/;
function gainXP(n,ch,quiet=false){const h=H();n=Math.round(n*(1+M().xpPct/100));h.xp+=n;ch&&ch.push(['+'+n+' EP',1]);while(h.xp>=xpNeed(h.level)){h.xp-=xpNeed(h.level);h.level++;const L=h.level;pendSync(h);if(L%5===0)h.pend.attr++;if(L%2===0)h.pend.tal++;if(L%4===0)h.pend.core++;if(L===2)h.pend.path=1;if(L===5)h.pend.sub=1;h.hp=maxHp();h.mana=maxMana();ch&&ch.push(['Stufe '+L+'!',1]);if(!quiet){toast('Stufenaufstieg: Stufe '+L);sfx('level')}}}
// Synchronous native staging for the trusted research workshop. No iframe,
// extra save slot, localStorage, transaction, timer, or alternate XP formula.
// Only the existing resource writers are exposed. A throw always restores S.
function spellcraftOpenWorkshopDraft(base){
 const p=globalThis.ValcrestSpellcraftNativePrimitives,live=S,slot=U.slot;
 if(!p)throw Error('WORKSHOP_NATIVE_PRIMITIVES');
 const {ok,same}=p;
 const current=()=>ok(S===live&&U.slot===slot&&persistValid(live)&&same(live,base)&&
  !live.combat&&!live.suspendedCombat&&!live.persistPending&&!U.busy&&!U.play&&!U.saveConflict&&!U.inR,'STALE_NATIVE_SAVE');
 current();const draft=structuredClone(base);
 // The adapter runs synchronous native writers only. Do not expose a caller-
 // supplied callback or let asynchronous work outlive the isolated checkpoint.
 function run(fn){
  current();const oldMC=U.mc,hadMC=Object.hasOwn(U,'mc');
  S=draft;
  try{return fn();}
  finally{S=live;if(hadMC)U.mc=oldMC;else delete U.mc;}
 }
 return Object.freeze({S:()=>draft,persistValid,MATS:Object.freeze({...MATS}),
  payCost:st=>run(()=>{ok(st&&Object.keys(st).join(',')==='mana'&&p.int(st.mana),'WORKSHOP_NATIVE_COST');return payCost(st,null);}),
  hasMats:cost=>run(()=>hasMats(cost)),
  addMat:(key,n)=>run(()=>{ok(Object.hasOwn(MATS,key)&&p.int(-n,1),'WORKSHOP_NATIVE_MATERIAL');return addMat(key,n);}),
  releaseMat:(key,n)=>run(()=>{ok(Object.hasOwn(MATS,key)&&p.int(n,1)&&p.int((H().mats[key]||0)+n),'WORKSHOP_NATIVE_RELEASE');return addMat(key,n);}),
  gainXP:(n,ch)=>run(()=>{ok(p.int(n),'WORKSHOP_NATIVE_XP');return gainXP(n,ch,true);}),
  nexusLearnFusion:(record,roles,checks)=>run(()=>{
   ok(spellcraftNexusCanGrantFusion(record,roles,checks),'NEXUS_NATIVE_FUSION_REQUIREMENTS');
   S.spellcraft??={revision:0};(S.spellcraft.personal??={})['nexus-'+record.effectId]=structuredClone(record);
   S.spellcraft.revision=(S.spellcraft.revision??0)+1;return true;
  }),
  nexusLearnPersonalCore:id=>run(()=>{ok(spellcraftNexusPublicPersonalEligible(id),'NEXUS_NATIVE_PERSONAL_REQUIREMENTS');return spellcraftLearnPublicPersonalCore(id);}),
  nexusLearnChronoCore:id=>run(()=>{ok(spellcraftNexusChronoCanComplete(id),'NEXUS_NATIVE_CHRONO_REQUIREMENTS');S.flags.lessons=(S.flags.lessons||0)+1;lessonReward('chrono');return H().cores.includes(id);}),
  nexusLearnKraftCore:id=>run(()=>{ok(spellcraftNexusKraftCanComplete(id),'NEXUS_NATIVE_KRAFT_REQUIREMENTS');if(spellcraftNexusKraftPersonalProfile(id)){ok(spellcraftLearnKraftPersonalCore(id),'NEXUS_NATIVE_KRAFT_GRANT');}else H().cores.push(id);H().cu-=KRAFTPREIS;S.flags.kraftL=1;return true;}),
  nexusLearnClassicCore:id=>run(()=>{const q=spellcraftNexusClassicQuote(id);ok(q?.canComplete,'NEXUS_NATIVE_CLASSIC_REQUIREMENTS');
   for(const [k,n] of Object.entries(q.materials))addMat(k,-n);H().cu-=q.copper;H().cores.push(id);
   if(q.forbidden)addKorr(3,true);return true;
  })});
}
// Native ports for an explicitly installed private host. No registration or
// permission is inferred from this function or from the current save alone.
function spellcraftNativeWorkshopPorts(){
 return Object.freeze({game:Object.freeze({S:()=>S,U:()=>U,persistValid,tx,save,SUBJ,KRAFTSCHULE,MATS:Object.freeze({...MATS}),
  vcWorkshopHere,chronoOpen,kraftOpen,canKraft,advanceWorkshopTime:minutes=>{if(!Number.isSafeInteger(minutes)||minutes<=0||minutes>1440)throw Error('RESEARCH_TIME_RULE');advMin(minutes);}}),openIsolated:spellcraftOpenWorkshopDraft});
}
// Nexus uses the same native character, mastery and save/ledger writers.
// Existing traditional teaching and Spellcraft purchases are untouched.
// Decision 101: the Nexus is the way of the mages. Everyone else learns from the masters;
// an order that is already running may still be finished.
function spellcraftNexusMage(){return H().origin==='novize'||(H().multi??[]).some(m=>m?.o==='novize');}
function spellcraftNexusOpenOrder(){const o=S?.spellcraft?.nexus?.order;return !!o&&o.stage!=='closed';}
function spellcraftNexusHere(){
 return U.screen==='game'&&['story','spells'].includes(U.view)&&[1,2,3].includes(U.slot)&&
  (spellcraftNexusMage()||spellcraftNexusOpenOrder())&&S.loc==='arkanum'&&vcWorkshopHere()&&(/zauberwerkstatt|werkstatt der magier/.test(vcPlace())||vcPlace()===spellcraftWorkshopName(S.loc).toLowerCase())&&
  !S.combat&&!S.suspendedCombat&&!S.persistPending&&!U.busy&&!U.play&&!U.saveConflict&&!U.hausWahl&&!S.rc11Narrative?.vision;
}
function spellcraftNexusPublicPersonalEligible(id){
 const def=PROF_SPELLCRAFT[id];
 return Object.hasOwn(PROF_SPELLCRAFT,id)&&!!def&&!def.secret&&!profKnows(id)&&Number.isSafeInteger(spellcraftCoreMana(id))&&spellcraftCoreReady(id);
}
// The ordinary secret lesson remains Novice-only, uses the original archive
// access and core sequence, and shares the normal two lessons per day.
function spellcraftNexusChronoEligible(id){
 return H().origin==='novize'&&chronoOpen()&&SUBJ.chrono[2].cores.find(k=>!H().cores.includes(k))===id&&SUBJ.chrono[2].cores.includes(id);
}
function spellcraftNexusChronoCanComplete(id){return spellcraftNexusChronoEligible(id)&&canLesson();}
function spellcraftNexusKraftPersonalProfile(id){return ['006','G-034'].includes(id)&&PROF_SPELLCRAFT[id]?.secret===true&&!!spellcraftCoreInfo(id);}
function spellcraftNexusKraftEligible(id){
 const next=KRAFTSCHULE[2].cores.find(k=>!H().cores.includes(k));
 if(spellcraftNexusKraftPersonalProfile(id))return kraftOpen()&&(id==='G-034'||!next)&&!profKnows(id)&&spellcraftCoreReady(id);
 return kraftOpen()&&KRAFTSCHULE[2].cores.includes(id)&&next===id&&(id!=='implosion'||H().level>=6);
}
function spellcraftNexusKraftCanComplete(id){
 return spellcraftNexusKraftEligible(id)&&canKraft()&&H().cu>=KRAFTPREIS;
}
// Derived from precisely the existing classical fusion registry and native
// checks. Materials need not be owned until completion, just as at Wispel;
// the Nexus never rolls a second random success chance after research.
function spellcraftNexusClassicQuote(id){
 if(!Object.hasOwn(FUSION,id)||!Object.hasOwn(CORES,id))return null;
 const [a,b]=FUSION[id],materials={['ess_'+a]:2,['ess_'+b]:2,splitter:1};
 const eligible=canFuse(id)&&mgAcademy()&&fusChance(id).ok;
 return {id,elements:[a,b],materials,copper:FUSPRICE,forbidden:FORB.includes(CORES[id].sc),eligible,
  canComplete:eligible&&['arkanum','tiefe'].includes(S.loc)&&hasMats(materials)&&H().cu>=FUSPRICE};
}
// Canonical pair requirements are projected by the existing Fusion Engine.
// Native ownership and ranks are checked here, using the same personal
// registry, mastery curve and combat-family validator as the rest of the game.
function spellcraftNexusFusionRank(id){
 const mastery=S.spellcraft?.progress?.fusionMastery?.[id]??0;
 return Math.min(4,Math.max(1,Number.isSafeInteger(mastery)?mastery:0));
}
function spellcraftNexusCanGrantFusion(record,roles,checks){
 const E=spellcraftCombatEngines(),personal=Object.values(S.spellcraft?.personal??{});
 if(!record||record.source!=='nexus'||record.experimental!==false||record.schemaVersion!==1||
  record.rank!==spellcraftNexusFusionRank(record.effectId)||!(spellcraftPersonalFamilyOk(record,E)||spellcraftStoryInsightEligible(record,E)||spellcraftStoryCommandEligible(record,E))||
  personal.some(e=>e?.effectId===record.effectId)||Object.hasOwn(S.spellcraft?.personal??{},'nexus-'+record.effectId)||
  !Array.isArray(roles)||roles.length!==2||new Set(roles).size!==2||!Array.isArray(checks))return false;
 const pairKey='pair:'+roles.slice().sort().join(':');
 if(typeof record.effectId!=='string'||record.effectId!==pairKey&&!record.effectId.startsWith(pairKey+':ALT-')||roles.some(id=>!checks.some(c=>c.code==='CORE_MASTERY'&&c.id===id)))return false;
 const known=id=>Object.hasOwn(CORES,id)&&H().cores.includes(id)||spellcraftPersonalKnown().some(([,e])=>e.effectId===id&&SPELLCRAFT_CORE_FAMILIES.includes(e.family));
 if(!roles.every(known))return false;
 return checks.every(c=>{
  if(c.code==='CORE_MASTERY')return roles.includes(c.id)&&Number.isSafeInteger(c.required)&&Math.max(1,coreRank(c.id))>=c.required;
  if(c.code==='FUSION_PREREQUISITE')return spellcraftPersonalKnown().some(([,e])=>e.effectId===c.id&&e.rank>=1);
  return false;
 });
}
function spellcraftNativeNexusPorts(){
 const ports=spellcraftNativeWorkshopPorts();
 return Object.freeze({...ports,game:Object.freeze({...ports.game,
  nexusHere:spellcraftNexusHere,
  nexusCoreXpCandidates:()=>{
   const ids=new Set((H().cores??[]).filter(k=>Object.hasOwn(CORES,k)));
   for(const [,e] of spellcraftPersonalKnown())if(SPELLCRAFT_CORE_FAMILIES.includes(e.family))ids.add(e.effectId);
   return [...ids].sort().map(id=>({id,xp:coreXP(id),max:MGCURVE.find(([,l])=>l===coreCap(id))[0]}));
  },
  // Generic native plain-core route only. Approved catalogue controls which
  // particular profiles can reach it; special routes need their own real proof.
  nexusCoreEligible:id=>Object.hasOwn(CORES,id)&&plainCore(id)&&!PROF_SPELLCRAFT[id]&&!profKnows(id),
  nexusPersonalEligible:spellcraftNexusPublicPersonalEligible,
  nexusChronoProfile:id=>SUBJ.chrono[2].cores.includes(id),nexusChronoEligible:spellcraftNexusChronoEligible,nexusChronoCanComplete:spellcraftNexusChronoCanComplete,
  nexusKraftProfile:id=>KRAFTSCHULE[2].cores.includes(id)||spellcraftNexusKraftPersonalProfile(id),nexusKraftPersonalProfile:spellcraftNexusKraftPersonalProfile,nexusKraftEligible:spellcraftNexusKraftEligible,nexusKraftCanComplete:spellcraftNexusKraftCanComplete,nexusKraftPrice:KRAFTPREIS,
  nexusClassicQuote:spellcraftNexusClassicQuote,
  nexusFusionRank:spellcraftNexusFusionRank,nexusFusionCanGrant:spellcraftNexusCanGrantFusion
 })});
}
let spellcraftNexusRuntimePromise=null;
async function spellcraftNexusHost(){
 const run=S.persist.run_id,slot=U.slot;
 if(!spellcraftNexusRuntimePromise)spellcraftNexusRuntimePromise=import(new URL('data/spellcraft-workshop-runtime.mjs',document.baseURI).href).catch(e=>{spellcraftNexusRuntimePromise=null;throw e;});
 const m=await spellcraftNexusRuntimePromise;
 if(S.persist.run_id!==run||U.slot!==slot||typeof m.createNativeNexusHost!=='function')throw Error('NEXUS_NATIVE_CONTEXT');
 return m.createNativeNexusHost({enabled:true,...spellcraftNativeNexusPorts()});
}
function spellcraftNexusOrder(){return S?.spellcraft?.nexus?.order??null}
function spellcraftNexusRequest(view,extra={}){
 return {requestId:crypto.randomUUID(),expectedRunId:view.runId,expectedSaveRevision:view.revision,orderId:view.order?.id,...extra};
}
async function spellcraftCompleteKraftResearch(){
 const order=spellcraftNexusOrder();if(order?.stage!=='development'||!spellcraftNexusKraftCanComplete(order.target?.id))return;
 const owner=S,slot=U.slot;
 try{
  const host=await spellcraftNexusHost();if(S!==owner||U.slot!==slot||!spellcraftNexusKraftCanComplete(order.target.id))return;
  const view=host.read(false);
  if(!view.canComplete){toast('Mutter Wispel verlangt zuerst deine bestandenen Forschungsaufgaben.');return;}
  const result=host.development(spellcraftNexusRequest(view));if(result.order?.reason==='developed'){toast('Mutter Wispel bestätigt deine Forschung: '+(CORES[order.target.id]?.n??PROF_SPELLCRAFT[order.target.id]?.name));render();}
 }catch(e){toast('Forschungsabschluss derzeit nicht möglich. Dein Auftrag bleibt gespeichert.');}
}
async function spellcraftCompleteChronoResearch(){
 const order=spellcraftNexusOrder();if(order?.stage!=='development'||!spellcraftNexusChronoCanComplete(order.target?.id))return;
 const owner=S,slot=U.slot;
 try{
  const host=await spellcraftNexusHost();if(S!==owner||U.slot!==slot||spellcraftNexusOrder()?.id!==order.id||!spellcraftNexusChronoCanComplete(order.target.id))return;
  const view=host.read(false);
  if(!view.canComplete||view.completionAt!=='chrono'||view.order?.target!==order.target.id){toast('Die Hüterin der Uhr verlangt zuerst deine bestandenen Forschungsaufgaben.');return;}
  const result=host.development(spellcraftNexusRequest(view));if(result.order?.reason==='developed'){closeModal();toast('Die Hüterin der Uhr bestätigt deine Forschung: '+CORES[order.target.id].n);render();}
 }catch(e){toast('Forschungsabschluss derzeit nicht möglich. Dein Auftrag bleibt gespeichert.');}
}
// Owner requires a matching completed Nexus order for every classical fusion.
// Both original fusion locations are still supported; no independent chance.
async function spellcraftCompleteClassicResearch(id){
 const order=spellcraftNexusOrder();
 if(order?.stage!=='development'||order.target?.id!==id){toast('Ein passender Nexus-Entwicklungsauftrag ist erforderlich. Besuche die Zauberwerkstatt im Arkanum.');return;}
 if(!spellcraftNexusClassicQuote(id)?.canComplete){toast('Die ursprünglichen Fusionsvoraussetzungen oder Materialien fehlen.');return;}
 const owner=S,slot=U.slot;
 try{
  const host=await spellcraftNexusHost();
  if(S!==owner||U.slot!==slot||spellcraftNexusOrder()?.id!==order.id||!spellcraftNexusClassicQuote(id)?.canComplete)return;
  const view=host.read(false);
  if(!view.canComplete||view.completionAt!=='classic'||view.order?.target!==id){toast('Schließe zuerst die erforderlichen Forschungslehren ab.');return;}
  const result=host.development(spellcraftNexusRequest(view));if(result.order?.reason==='developed'){toast('Fusionskern durch Forschung gewoben: '+CORES[id].n);render();}
 }catch(e){toast('Forschungsabschluss derzeit nicht möglich. Dein Auftrag bleibt gespeichert.');}
}
let spellcraftNexusOpening=false;
async function spellcraftOpenNexus(){
 if(spellcraftNexusOpening||!spellcraftNexusHere()||$('#modal').classList.contains('on'))return;
 const owner=S,slot=U.slot,run=S.persist.run_id;
 const current=()=>S===owner&&U.slot===slot&&S.persist.run_id===run&&spellcraftNexusHere();
 spellcraftNexusOpening=true;
 try{
  const host=await spellcraftNexusHost();if(!current()||$('#modal').classList.contains('on'))return;
  modal('<h2>Arcane Nexus</h2><div id="vc-native-nexus"></div>');$('#modal').classList.add('nexus');
  const root=document.getElementById('vc-native-nexus'),shell=$('#modal'),box=$('#mbox');
  const active=()=>current()&&shell.classList.contains('on')&&box.contains(root);
  let mounted=null,view=host.read();
  const dispose=()=>{mounted?.dispose?.();mounted=null;};
  const close=()=>{dispose();if(active()){closeModal();render();}};
  const btn=(text,fn,cls='pri')=>{const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text;b.addEventListener('click',()=>{if(!active())return;try{fn()}catch(e){status('Spielstand geändert oder Aktion nicht verfügbar. Bitte erneut öffnen.')}});root.append(b);return b;};
  const status=text=>{const p=root.querySelector('[data-nexus-status]');if(p)p.textContent=text;};
  const paragraph=text=>{let p=document.createElement('p');p.textContent=text;root.append(p);return p;};
  const refresh=v=>{if(!active())return;view=v;paint();};
  const invoke=(method,extra={})=>host[method](spellcraftNexusRequest(view,extra));
  const openLiber=async()=>{
   const orderId=view.order?.id;
   // The existing save writer can refresh the in-memory save object while
   // the spellbook loads. Bind the handoff to persisted run, slot and order,
   // not to the temporary object identity of the old modal.
   const linked=()=>S?.persist?.run_id===run&&U.slot===slot&&spellcraftNexusOrder()?.id===orderId&&spellcraftNexusOrder()?.stage==='discovery'&&U.screen==='game'&&!S.combat&&!U.busy&&!U.saveConflict;
   // Open the existing Liber modal from the actual workshop, not via a
   // synthetic spellbook navigation and a second asynchronous render.
   if(!linked())return;dispose();closeModal();
   spellcraftLocalDiscoveryProbe();await spellcraftDiscoveryProbe;
   if(!linked()||$('#modal').classList.contains('on'))return;
   await discoveryOpenFromSpellbook({nexusOrderId:orderId});
  };
  function paint(){
   dispose();root.replaceChildren();let msg=paragraph('');msg.dataset.nexusStatus='';msg.setAttribute('role','status');
   const order=view.order;
   if(!order||order.stage==='closed'){
    if(order?.reason==='core-xp')paragraph('Erkenntnis: '+(CORES[order.reward.coreId]?.n??PROF_SPELLCRAFT[order.reward.coreId]?.name??order.reward.coreId)+' · +'+order.reward.coreXp+' Kern-EP.');
    else if(order?.reason==='fallback')paragraph('Forschungsauftrag abgeschlossen · 50 Basis-Charakter-EP.');
    else if(order?.reason==='developed')paragraph('Neuer Zauberkern erlernt: '+(CORES[order.reward.coreId]?.n??PROF_SPELLCRAFT[order.reward.coreId]?.name??order.reward.coreId)+'.');
    else if(order?.reason==='declined')paragraph('Heute kein Forschungsimpuls.');
    else if(order?.reason==='discovery-researched'){paragraph('Deine Forschungsarbeit ist abgeschlossen und gespeichert.');if(spellcraftCircleCandidates().length)btn('Dem Lehrmeister davon berichten',()=>{close();spellcraftCircleAsk().then(shown=>{if(!shown)toast('Dein Lehrmeister erkennt darin einen bekannten Zauber. Sieh im Liber Inventorum nach.')});});}
    if(!order){paragraph('Das Nexus antwortet dir einmal am Tag. Womit, weiß es erst, wenn du fragst.').className='nexus-voice';paragraph('Es kann dich zu einem neuen Zauber führen, einen bekannten stärken oder dich zu einer eigenen Entdeckung anstoßen. Runentafeln kosten Arkanstaub.');}
    if(view.drawStatus==='available')btn('Nexus befragen',()=>refresh(invoke('draw')));
    else paragraph('Am nächsten Spieltag wieder benutzbar.');
   }else if(order.stage==='opportunity'){
    paragraph('Das Nexus zeigt heute keinen vorgegebenen Forschungsimpuls. Möchtest du eine eigene Entdeckung erforschen?');
    btn('Eigene Forschungsarbeit beginnen',()=>{const r=invoke('beginDiscovery');if(r.status==='choose-existing'){root.replaceChildren();paragraph('Wähle eine bereits offene Forschungsarbeit:');for(const item of r.records)btn(item.title,()=>{const t=invoke('beginDiscovery',{discoveryId:item.id});refresh(t.view)});}else refresh(r.view);});
    btn('Heute nichts',()=>refresh(invoke('decline')),'ghost');
   }else if(order.stage==='discovery'){
    paragraph(view.discovery.created?'Führe deine bestehende Entdeckung im Liber Inventorum weiter.':'Formuliere deine eigene Entdeckung im Liber Inventorum. Die Forschungsarbeit ist im Nexus vorgemerkt.');
    btn('Liber Inventorum öffnen',()=>{openLiber().catch(e=>{console.warn('Nexus Liber Inventorum:',String(e?.message??e).slice(0,200));toast('Liber Inventorum derzeit nicht verfügbar.')});
    });
    if(view.discovery.created)btn('Abgeschlossene Forschung bestätigen',()=>refresh(invoke('finishDiscovery')),'ghost');
   }else if(order.stage==='development'){
    paragraph('Entwicklungsauftrag: '+(order.targetName??CORES[order.target]?.n??PROF_SPELLCRAFT[order.target]?.name??order.target)+'. Diese Lehren müssen bestanden sein: '+view.lessonRows.map(r=>'„'+r.name+'“ ('+r.id+(r.passed?', bestanden)':')')).join(', ')+'.');
    if(view.completionAt==='kraft'){paragraph('Abschluss bei Mutter Wispel in der Hängenden Werkstatt (Gosse, nachts): '+fm(KRAFTPREIS)+' · zwei Spielstunden.');if(!view.lessonsPassed)btn('Zur Forschungswerkstatt',()=>{close();if(spellcraftResearchEntryAvailable())spellcraftOpenResearchWorkshop();});}
    else if(view.completionAt==='chrono'){paragraph('Abschluss bei der Hüterin der Uhr im geheimen Archiv: normale Unterrichtszeit und Tagesgrenze, zwei Spielstunden, kostenlos.');if(!view.lessonsPassed)btn('Zur Forschungswerkstatt',()=>{close();if(spellcraftResearchEntryAvailable())spellcraftOpenResearchWorkshop();});else btn('Zum Unterricht der Hüterin der Uhr',close);}
    else if(view.completionAt==='classic'){
     paragraph('Klassische Fusion · '+fm(view.classicCost.copper)+' · '+matsTxt(view.classicCost.materials)+'. Nach abgeschlossener Forschung gelingt die Fusion garantiert.');
     if(view.canComplete)btn('Fusionskern vollenden',()=>refresh(invoke('development')));
     else if(!view.lessonsPassed)btn('Zur Forschungswerkstatt',()=>{close();if(spellcraftResearchEntryAvailable())spellcraftOpenResearchWorkshop();});
     else paragraph('Akademieausbildung, Kernlevel, Ort, Material und Kupfer erneut prüfen.');
    }
    else if(view.canComplete)btn('Zauberkern erlernen',()=>refresh(invoke('development')));
    else btn('Zur Forschungswerkstatt',()=>{close();if(spellcraftResearchEntryAvailable())spellcraftOpenResearchWorkshop();else toast('Suche den zuständigen Lehrmeister für deine Forschungsaufgaben.');});
   }else if(order.stage==='puzzles'){
    if(order.target)paragraph(order.targetName??CORES[order.target]?.n??PROF_SPELLCRAFT[order.target]?.name??order.target).className='nexus-target';
    const frame=document.createElement('iframe');frame.title='Arcane Nexus – Forschungsprüfung';frame.className='nexus-frame';frame.setAttribute('sandbox','allow-scripts allow-same-origin');
    frame.addEventListener('load',()=>{if(!active()||!root.contains(frame))return;try{
      const mount=frame.contentWindow?.mountValcrestNativeNexus;if(typeof mount!=='function')throw Error('NEXUS_VIEW');
      mounted=mount(view,{place:change=>{if(!active())throw Error('NEXUS_VIEW');const r=invoke('placement',{taskIndex:view.puzzle.index,change});view=r.view;return r;},
       check:()=>{if(!active())throw Error('NEXUS_VIEW');const r=invoke('check',{taskIndex:view.puzzle.index});view=r.view;return r;},
       finish:v=>refresh(v)});
     }catch(e){status('Die Nexus-Prüfung konnte nicht geladen werden. Dein Auftrag bleibt gespeichert.');}});
    frame.src=new URL('integration/arcane-research/core/index.html',document.baseURI).href;root.append(frame);
   }
   if(order&&['puzzles','development','discovery'].includes(order.stage))btn('Forschungsauftrag abbrechen',()=>{if(confirm('Forschungsauftrag abbrechen? Verbrauchtes Material bleibt verloren.'))refresh(invoke('abort'));},'nexus-abort');
   btn('Schließen',close,'nexus-close');root.classList.toggle('nexus-playing',order?.stage==='puzzles');
  }
  paint();
  const observer=new MutationObserver(()=>{if(!active()){observer.disconnect();dispose();}});
  observer.observe(shell,{attributes:true,attributeFilter:['class']});observer.observe(box,{childList:true});
 }catch(e){if(current())toast('Arcane Nexus derzeit nicht verfügbar. Bitte erneut öffnen.');}
 finally{spellcraftNexusOpening=false;}
}
// Explicit local-only installation. The deployment supplies verified assignment and
// identity ports; nothing is installed merely because this source is loaded.
async function spellcraftInstallWorkshopHost(config){
 if(config?.enabled!==true)return Object.freeze({enabled:false});
 const {createBrowserWorkshop,createNativeBrowserWorkshop}=await import(new URL('data/spellcraft-workshop-runtime.mjs',document.baseURI).href);
 if(config.mode==='native-reference')return createNativeBrowserWorkshop({enabled:true,...spellcraftNativeWorkshopPorts()});
 if(config.mode==='native-research'){const m=await import(new URL('data/spellcraft-workshop-runtime.mjs',document.baseURI).href);
  if(typeof m.createNativeResearchWorkshop!=='function')throw Error('WORKSHOP_RESEARCH_RUNTIME');
  return m.createNativeResearchWorkshop({enabled:true,...spellcraftNativeWorkshopPorts()});}
 return createBrowserWorkshop({...config,...spellcraftNativeWorkshopPorts()});
}
// Decision 57 part 2: local Discovery host for Liber Inventorum. Installed
// only where the research runtime is deployed (lazy probe on the spellbook);
// an explicitly installed host is never replaced. All checks and every write
// run in the host against the existing save; this is only the native port.
function spellcraftOpenLedgerSandbox(base){
 const live=S,slot=U.slot,draft=structuredClone(base);
 const run=fn=>{if(S!==live||U.slot!==slot)throw Error('STALE_NATIVE_SAVE');S=draft;try{return fn();}finally{S=live;}};
 return Object.freeze({S:()=>draft,persistValid:x=>run(()=>persistValid(x)),tx:(...a)=>run(()=>tx(...a))});
}
// Decision 59: spells from a Discovery rediscovery are experimental.
function spellcraftExperimentalSpell(sp){return Object.values(S?.spellcraft?.rediscoveries??{}).some(x=>x&&(x.spellId===sp?.id||x.core===sp?.core));}
let spellcraftDiscoveryProbe=null;
function spellcraftLocalDiscoveryProbe(){
 if(spellcraftDiscoveryProbe||typeof window==='undefined'||window.ValcrestDiscoveryHost)return;
 let url;try{url=new URL('data/spellcraft-workshop-runtime.mjs',document.baseURI).href;}catch(_){spellcraftDiscoveryProbe=Promise.resolve();return;}
 spellcraftDiscoveryProbe=import(url).then(m=>{
  if(typeof m.createNativeDiscoveryHost!=='function'||window.ValcrestDiscoveryHost)return;
  let cached=null;
  const host=()=>{const key=S.persist.run_id+':'+U.slot;
   if(cached?.key!==key)cached={key,h:m.createNativeDiscoveryHost({enabled:true,...spellcraftNativeWorkshopPorts(),openLedgerSandbox:spellcraftOpenLedgerSandbox})};
   return cached.h;};
  const fresh=async fn=>{try{return await fn(host());}catch(e){cached=null;throw e;}};
  window.ValcrestDiscoveryHost=Object.freeze({enabled:true,researchMode:'native',
   readScreen:async()=>{const v=await fresh(h=>h.readScreen());for(const r of v.records){const x=S.circle?.[r.id];if(x?.revision===r.revision)r.circle=x.status}return {...v,issueTransport:'pending-server'}},execute:q=>fresh(h=>h.execute(q)),newId:()=>crypto.randomUUID()});
  if(U.screen==='game'&&U.view==='spells'&&!$('#modal').classList.contains('on'))render();
 }).catch(()=>{});
}
// Research workshop entry: the saved approved assignment is only a visibility
// hint. The native host independently verifies all access and every mutation.
function spellcraftResearchEntryAvailable(){
 return U.screen==='game'&&['story','spells'].includes(U.view)&&[1,2,3].includes(U.slot)&&!!S?.persist?.run_id&&
  !S.combat&&!S.suspendedCombat&&!S.persistPending&&!U.busy&&!U.play&&!U.saveConflict&&!U.hausWahl&&
  !S.rc11Narrative?.vision&&vcWorkshopHere()&&(S.discovery===undefined||S.discovery?.runId===S.persist.run_id&&Array.isArray(S.discovery.records))&&
  ((S.discovery?.records??[]).some(r=>r.stage==='researching'&&r.researchAssignment?.schemaVersion===1)||
  Object.values(S.spellcraft?.workshop?.attempts??{}).some(t=>t.status==='open'&&t.resourceReservation?.status==='reserved')||
  spellcraftStudyMentorHere());
}
// Decision 57 (variant B): free study with a present lesson mentor of the
// original curriculum. Only the entry is shown here; the workshop host checks
// scene, mentor, order, costs and save again.
function spellcraftStudyMentorHere(){
 if(!S.scene||S.scene.loc!==S.loc||!Array.isArray(S.present))return false;
 const names=['bann','geist','elementar','natur','verboten'].map(k=>SUBJ[k]?.[1]).filter(Boolean);
 if(typeof kraftOpen==='function'&&kraftOpen()&&KRAFTSCHULE?.[1])names.push(KRAFTSCHULE[1]);
 return S.present.some(p=>names.some(n=>p===n||p===n.slice(0,40)||p===n.replace(/^die /,'').split(',')[0]));
}
// Original #163 laboratory for a structured attempt, same-origin frame. The
// seed and model revision come from the saved attempt, never from the view;
// the presenter only forwards the player's answer and help requests to the
// native host, which re-checks everything against the save.
function spellcraftMountHostedArcane(root,launch,{submitAnswer,requestHelp,newId,onClose}){
 const t=S.spellcraft?.workshop?.attempts?.[launch?.attemptId];
 const scalar={weigh:'MEC-001',mirror:'OPT-001',nodeRead:'ELE-006'}[t?.trial];
 if(!t||t.status!=='open'||(scalar?scalar!==t.taskId||![0,1,2].includes(t.stage):t.trial!=='arcane-structured-v1'||t.structured?.seed!==t.seed||typeof t.structured.modelRevision!=='string'))throw Error('WORKSHOP_STRUCTURED_ATTEMPT');
 const doc=root.ownerDocument,frame=doc.createElement('iframe');let mounted=null,closed=false;
 frame.title='Forschungslabor';frame.setAttribute('sandbox','allow-scripts allow-same-origin');frame.className='lehre-frame';
 const status=doc.createElement('p');status.setAttribute('role','status');status.textContent='Das Labor wird vorbereitet …';
 root.replaceChildren(status,frame);
 function dispose(){if(closed)return;closed=true;try{mounted?.dispose();}catch(_){}frame.remove();status.remove();onClose();}
 frame.addEventListener('load',()=>{
  if(closed)return;
  const w=frame.contentWindow,d=frame.contentDocument,script=d.createElement('script');
  script.src=new URL('integration/spellcraft/ports/hosted-arcane-presenter.js',document.baseURI).href;
  script.onload=()=>{
   if(closed)return;
   try{
    mounted=w.ValcrestHostedArcanePresenter.mount({launch:{attemptId:t.attemptId,taskId:t.taskId,seed:t.seed,modelRevision:t.structured?.modelRevision,helpLevel:t.helpLevel,...(scalar?{scalar:t.trial,stage:t.stage,prompt:launch.prompt}:{})},
     submitAnswer,requestHelp,newId,onClose:()=>{mounted=null;dispose();}});
    status.textContent='';
   }catch(_){status.textContent='Labor nicht verfügbar. Bitte Werkstatt neu öffnen.';}
  };
  script.onerror=()=>{if(!closed)status.textContent='Labor nicht verfügbar. Bitte Werkstatt neu öffnen.';};
  d.head.append(script);
 },{once:true});
 frame.src=new URL('integration/arcane-research/core/index.html',document.baseURI).href;
 return Object.freeze({dispose});
}
// Read-only instruction uses the original pinned lab. No native start,
 // reservation or reward is created until the player explicitly enters the exam.
// Eine neue Lehre beginnt mit der Vorlesung, danach immer mit der Übung (Entscheidung 144). Nur eine Anzeigehilfe je Gerät, kein Spielstand.
function lehreGelesen(id,merke){const k='valcrest.lehren.'+(S?.persist?.run_id||'');let l=[];try{l=JSON.parse(localStorage.getItem(k)||'[]');if(!Array.isArray(l))l=[]}catch{}if(!merke)return l.includes(id);if(!l.includes(id))try{localStorage.setItem(k,JSON.stringify([...l,id].slice(-200)))}catch{}return true}
/* Gespräch mit dem Lehrmeister: nur im Speicher, bis eine andere Lektion aufgeschlagen wird. */
let lehrGespraech={id:null};const lehrMerk=id=>lehrGespraech.id===id&&lehrGespraech.s===S?lehrGespraech:(lehrGespraech={id,s:S});
function spellcraftMountResearchLesson(root,row,{onClose,onExam}){
 const frame=root.ownerDocument.createElement('iframe');frame.title='Unterricht · '+row.name;frame.setAttribute('sandbox','allow-scripts allow-same-origin');frame.className='lehre-frame';
 let closed=false;
 const close=()=>{if(closed)return;closed=true;frame.remove();onClose();};
 frame.addEventListener('load',()=>{
  if(closed)return;
  const d=frame.contentDocument,w=frame.contentWindow,script=d.createElement('script');script.src=new URL('integration/spellcraft/ports/hosted-arcane-presenter.js',document.baseURI).href;
  script.onload=()=>{if(!closed)try{w.ValcrestHostedArcanePresenter.mountLesson({taskId:row.taskId,mentorName:row.mentorName,lecture:!lehreGelesen(row.taskId),onRead:()=>lehreGelesen(row.taskId,true),onFragen:(ort,stoff)=>typeof lehrFeld==='function'&&lehrFeld(ort,{id:row.taskId,titel:row.name,lehrer:row.mentorName,stoff},lehrMerk(row.taskId)),onClose:close,onExam:()=>{if(closed)return;closed=true;frame.remove();onExam();}});}catch(e){close();}};
  script.onerror=close;d.head.append(script);
 },{once:true});
 frame.src=new URL('integration/arcane-research/core/index.html',document.baseURI).href;root.replaceChildren(frame);return {dispose:close};
}
let spellcraftResearchOpening=false;
// Admin test shortcut, not an alternative research host or grant path.
// Decision 46 approved mentors (use existing native names and workshop).
const DEV_LEHRE=Object.freeze({
 ARC:Object.freeze(['Arcana','bann']),MEC:Object.freeze(['Mechanica','bann']),
 ELE:Object.freeze(['Electrica','elementar']),OPT:Object.freeze(['Optica','geist']),
 ALC:Object.freeze(['Alchemica','bann']),THE:Object.freeze(['Thermica','elementar']),
 MAT:Object.freeze(['Materia','bann']),VIT:Object.freeze(['Vitalis','natur'])
});
const DEV_LEHRE_MENTORS=Object.freeze({
 'npc_magister-corvin-hale':'bann','npc_magistra-ilvane-sorrel':'elementar',
 'npc_meisterin-liora-vane':'geist','npc_alt-druide-hesper-moos':'natur',
 'npc_magister-varek-dunmoor':'verboten','npc_mutter-wispel':'kraft'
});
let devLehreOpening=false;
function devLehreAllowed(){
 return devManuscriptAllowed()&&U.view==='story'&&!S.flags?.hauswahl&&!U.hausWahl&&!S.heist?.on&&!spellcraftResearchOpening&&!devLehreOpening;
}
function devLehreMenu(){
 if(!devLehreAllowed()||$('#modal').classList.contains('on'))return;
 const buttons=Object.entries(DEV_LEHRE).map(([id,[label]])=>'<button class="opt" data-a="devLehrePick" data-v="'+id+'"><span><b>'+esc(label)+'</b><br><span class="small mute">Forschungswerkstatt öffnen</span></span></button>').join('');
 modal('<h2>Lehre · admin_dev</h2><div id="vc-admin-lab-picker"></div><p class="small">Testzugang: Wechsel zur Zauberwerkstatt im Arkanum mit einem zuständigen Lehrmeister. Die Szene wird im Spielstand gespeichert. Lehrreihenfolge, Kosten und Forschungs-EP bleiben unverändert.</p><div class="opts" data-dev-lehre-menu>'+buttons+'</div><button data-a="close">Schließen</button>');
 devLehreMountPicker();
}
// Independent, read-only admin acceptance. The entire catalog is loaded from
// the same original curriculum as the native workshop, never from progress.
function devLehreMountPicker(){
 const root=document.getElementById('vc-admin-lab-picker');
 if(!root||!devLehreAllowed()||!$('#mbox').contains(root))return;
 const owner=S,slot=U.slot,run=S.persist.run_id,rev=S.persist.revision;
 const active=()=>root.isConnected&&$('#modal').classList.contains('on')&&devLehreAllowed()&&S===owner&&U.slot===slot&&S.persist.run_id===run&&S.persist.revision===rev;
 const frame=document.createElement('iframe');frame.title='Minispiel-Abnahme';frame.setAttribute('sandbox','allow-scripts allow-same-origin');
 frame.style.cssText='display:block;width:100%;height:min(68dvh,740px);border:0;border-radius:8px;background:#181613';
 const status=document.createElement('p');status.textContent='Minispielkatalog wird geladen …';root.append(status,frame);
 frame.addEventListener('load',()=>{
  if(!active())return;
  const d=frame.contentDocument,w=frame.contentWindow,script=d.createElement('script');script.src=new URL('integration/spellcraft/ports/hosted-arcane-presenter.js',document.baseURI).href;
  script.onload=()=>{if(!active())return;try{w.ValcrestHostedArcanePresenter.mountAdminPicker({active});status.remove();}catch(e){status.textContent='Minispielkatalog nicht verfügbar.';}};
  script.onerror=()=>{status.textContent='Minispielkatalog nicht verfügbar.';};d.head.append(script);
 },{once:true});
 frame.src=new URL('integration/arcane-research/core/index.html',document.baseURI).href;
}
async function devLehrePick(id){
 if(!devLehreAllowed()||!Object.hasOwn(DEV_LEHRE,id)||!$('#modal').classList.contains('on')||!$('#mbox').querySelector('[data-dev-lehre-menu]'))return;
 const owner=S,slot=U.slot,run=S.persist.run_id,rev=S.persist.revision;
 if(vcSaveFork(lkey(slot))||saveGuard(lkey(slot)))return;
 // Resume under the mentor bound to an existing study attempt.
 const pending=Object.values(S.spellcraft?.workshop?.attempts??{}).find(t=>t.status==='open'&&t.runId===run&&t.taskId?.startsWith(id+'-')&&t.discoveryId?.startsWith('study.'));
 const bound=pending?.discoveryId.split('.')[1],key=bound?DEV_LEHRE_MENTORS[bound]:DEV_LEHRE[id][1];
 const mentor=key==='kraft'?(kraftOpen()&&KRAFTSCHULE?.[1]):SUBJ[key]?.[1];
 if(!mentor){toast('Dieser Versuch benötigt seinen ursprünglichen Lehrmeister.');return}
 devLehreOpening=true;
 try{
  const result=tx('admin-lehre:'+crypto.randomUUID(),{discipline:id,mentor:key},()=>{
   npcChangeDistrict('arkanum');S.safe=false;S.veil=null;S.talk=null;S.opts=[];
   S.scene={loc:S.loc,ort:'Zauberwerkstatt'};S.present=[mentor];
   if(!vcWorkshopHere()||!spellcraftStudyMentorHere())throw Error('ADMIN_LEHRE_SCENE');
   S.log.push({who:'sys',text:'Admin-Testzugang Lehre: '+DEV_LEHRE[id][0]+' in der Zauberwerkstatt.'});
   return {discipline:id};
  },{rev});
  if(result.status!=='ok'){toast('Testzugang nicht bestätigt.');return}
  closeModal();save();render();await flush();
  if(S!==owner||U.slot!==slot||S.persist.run_id!==run||!devManuscriptAllowed()||U.view!=='story'||vcSaveFork(lkey(slot))||saveGuard(lkey(slot)))return;
  await spellcraftOpenResearchWorkshop(id);
 }finally{devLehreOpening=false}
}

// Decision 97: the mentor asks whether a finished discovery that led to no existing spell goes to
// the Magischer Zirkel (the developer). The letter is a prefilled public GitHub
// form: no token, no request by the game. S.circle remembers the answer only.
const CIRCLE_ISSUES='https://github.com/Kuiki86/Valcrest/issues/new',CIRCLE_STAGES=['balancing','simulated','review_ready'];
const CIRCLE_KINDS={fusion:'Fusion',core:'Zauberkern',variant:'Variante',tactic:'Kampftaktik','special-attack':'Spezialattacke','item-synergy':'Itemsynergie',alchemy:'Alchemie',environment:'Umwelt',craft:'Handwerk',summon:'Beschwörung'};
function spellcraftCircleCandidates(){
 return (Array.isArray(S?.discovery?.records)&&S.discovery.runId===S.persist?.run_id?S.discovery.records:[]).filter(d=>{const x=S.circle?.[d.id];
  return CIRCLE_STAGES.includes(d.stage)&&d.researchEvidence?.length>0&&!(x?.revision===d.revision&&(x.status==='sent'||x.day===S.day));});
}
function spellcraftCircleMentor(r){
 const names=['bann','geist','elementar','natur','verboten'].map(k=>SUBJ[k]?.[1]);if(kraftOpen())names.push(KRAFTSCHULE?.[1]);
 const here=names.filter(Boolean).find(n=>(S.present??[]).some(p=>p===n||p===n.slice(0,40)||p===n.replace(/^die /,'').split(',')[0]));
 return here?.replace(/^die /,'').split(',')[0]??r?.mentorNames?.[0]??'Dein Lehrmeister';
}
// Only what the player wrote and chose about the spell; no hero, story or save data.
function spellcraftCircleLetter(d,r){
 const plain=(x,n)=>String(x??'').replace(/[\u0000-\u001f]+/g,' ').replace(/@/g,'＠').replace(/[\\`*_{}\[\]()#+!|<>]/g,c=>'\\'+c).trim().slice(0,n);
 const cores=[...new Set([...(d.draft.coreRoles??[]),d.draft.sourceAbilityId].filter(Boolean))].map(k=>CORES[k]?.n??PROF_SPELLCRAFT[k]?.name??k);
 const title='Magischer Zirkel: '+String(d.draft.title).replace(/[\u0000-\u001f@]+/g,' ').trim().slice(0,120);
 const lines=n=>['**Entdeckung:** '+plain(d.draft.title,240),'**Art:** '+(CIRCLE_KINDS[d.draft.kind]??plain(d.draft.kind,60)),'**Schule:** '+plain(r.schoolName??'offen',120),...(cores.length?['**Kerne:** '+cores.map(x=>plain(x,80)).join(', ')]:[]),'','**Wirkungsidee**','',plain(d.draft.intent,n),'','_Im Spiel erforscht und vom Spieler zur Prüfung vorgelegt. Noch nicht spielbar._'].join('\n');
 const link=n=>CIRCLE_ISSUES+'?'+new URLSearchParams({title,body:lines(n)});
 let n=4000;while(link(n).length>7000&&n>100)n=Math.floor(n*.8);
 return {title,body:lines(n),url:link(n),rows:[['Name',d.draft.title],['Art',CIRCLE_KINDS[d.draft.kind]??d.draft.kind],['Schule',r.schoolName??'offen'],...(cores.length?[['Kerne',cores.join(', ')]]:[]),['Wirkungsidee',d.draft.intent]]};
}
function spellcraftCircleRemember(d,status){
 const q={id:d.id,revision:d.revision,status,day:S.day};
 const r=tx('circle:'+crypto.randomUUID(),q,()=>{(S.circle??={})[d.id]={revision:d.revision,status,day:S.day};return {status};},{rev:S.persist.revision});
 if(r.status!=='ok')throw Error('CIRCLE_SAVE');save();
}
// Resolves true once a question was shown and answered; false if there is nothing to ask.
async function spellcraftCircleAsk(){
 const first=spellcraftCircleCandidates();if(!first.length||$('#modal').classList.contains('on'))return false;
 const slot=U.slot,run=S.persist.run_id;let screen=null;
 try{spellcraftLocalDiscoveryProbe();await spellcraftDiscoveryProbe;screen=await window.ValcrestDiscoveryHost?.readScreen();}catch(_){return false;}
 const current=()=>U.slot===slot&&S?.persist?.run_id===run&&U.screen==='game'&&!S.combat;
 if(!current()||screen?.runId!==run||$('#modal').classList.contains('on'))return false;
 const d=spellcraftCircleCandidates().find(x=>screen.records.some(r=>r.id===x.id&&r.revision===x.revision&&r.rediscovery?.status==='none'));if(!d)return false;
 const r=screen.records.find(x=>x.id===d.id),letter=spellcraftCircleLetter(d,r),mentor=spellcraftCircleMentor(r);
 return new Promise(done=>{
  modal('<h2>Der Magische Zirkel</h2><div id="vc-circle"></div>');
  const root=document.getElementById('vc-circle'),shell=$('#modal');
  let over=false;const end=()=>{if(over)return;over=true;watch.disconnect();if(root.isConnected&&shell.classList.contains('on'))closeModal();if(current())render();done(true);};
  const watch=new MutationObserver(()=>{if(!root.isConnected||!shell.classList.contains('on'))end();});
  watch.observe(shell,{attributes:true,attributeFilter:['class']});watch.observe($('#mbox'),{childList:true});
  const p=(t,c)=>{const e=document.createElement('p');e.textContent=t;if(c)e.className=c;root.append(e);return e;};
  const answer=status=>{if(!current())return end();try{spellcraftCircleRemember(d,status);toast(status==='sent'?'Der Magische Zirkel prüft deine Entdeckung.':'Dein Lehrmeister fragt dich ein andermal wieder.');}catch(_){toast('Antwort nicht gespeichert. Bitte erneut versuchen.');}end();};
  const btn=(t,f,c)=>{const b=document.createElement('button');b.type='button';b.className=c;b.textContent=t;b.addEventListener('click',f);root.append(b);};
  p(mentor+' blättert lange in deinen Aufzeichnungen. „Deine Arbeit über ‚'+d.draft.title+'‘ geht über meinen Unterricht hinaus. Soll ich sie dem Magischen Zirkel zur Prüfung schicken?“');
  const box=document.createElement('details'),head=document.createElement('summary');head.textContent='Den Brief lesen';box.append(head);
  for(const [k,v] of letter.rows){const e=document.createElement('p'),b=document.createElement('b');b.textContent=k+': ';e.append(b,String(v));box.append(e);}root.append(box);
  p('Der Zirkel ist die Entwicklung von Valcrest. „Ja“ öffnet den fertigen Brief auf GitHub. Dort sendest du ihn mit deinem GitHub-Konto ab; er ist öffentlich lesbar. Name und Spielstand deines Helden stehen nicht darin.','small mute');
  btn('Ja, an den Zirkel schicken',()=>{window.open(letter.url,'_blank','noopener,noreferrer');root.replaceChildren();
   p('„Der Brief liegt bereit“, sagt '+mentor+'. „Hast du ihn abgeschickt?“');
   // Fallback for a blocked new tab: the same letter as an ordinary link.
   const a=document.createElement('a');a.href=letter.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Brief noch einmal öffnen';p('').append(a);
   btn('Ja, abgeschickt',()=>answer('sent'),'pri');btn('Noch nicht',()=>answer('later'),'ghost');},'pri');
  btn('Noch nicht',()=>answer('later'),'ghost');
 });
}
async function spellcraftOpenResearchWorkshop(discipline=null){
 if(discipline!==null&&(!devIsHero()||!Object.hasOwn(DEV_LEHRE,discipline)))return;
 if(spellcraftResearchOpening||!spellcraftResearchEntryAvailable()||$('#modal').classList.contains('on'))return;
 if(discipline===null&&spellcraftCircleCandidates().length&&await spellcraftCircleAsk())if(spellcraftResearchOpening||!spellcraftResearchEntryAvailable()||$('#modal').classList.contains('on'))return;
 if(discipline===null){
  const n=spellcraftNexusOrder(),daily=S.spellcraft?.nexus,dayEvaluated=daily?.lastDrawDay===S.day||daily?.closedDay===S.day,discoveryOpen=(S.discovery?.records??[]).some(r=>r.stage==='researching'&&r.researchAssignment?.schemaVersion===1),attemptOpen=Object.values(S.spellcraft?.workshop?.attempts??{}).some(r=>r.status==='open');
  if(spellcraftNexusMage()&&!dayEvaluated&&!discoveryOpen&&!attemptOpen&&n?.stage!=='development'){
   if(spellcraftNexusHere())return spellcraftOpenNexus();
   modal('<h2>Forschungswerkstatt</h2><p>Der Lehrmeister verweist dich zunächst an das Arcane Nexus in der Zauberwerkstatt des Arkanums. Dort erhältst du deinen Forschungsauftrag.</p><button class="ghost" data-a="close">Schließen</button>');return;
  }
 }
 const slot=U.slot,run=S.persist.run_id,scene=S.scene,loc=S.loc,view=U.view,owner=S;
 const current=()=>spellcraftResearchEntryAvailable()&&(discipline===null||devIsHero())&&S===owner&&U.slot===slot&&S.persist.run_id===run&&S.loc===loc&&S.scene===scene&&U.view===view;
 spellcraftResearchOpening=true;
 try{
  const runtime=await import(new URL('data/spellcraft-workshop-runtime.mjs',document.baseURI).href);
  const host=await spellcraftInstallWorkshopHost({enabled:true,mode:typeof runtime.createNativeResearchWorkshop==='function'?'native-research':'native-reference'});
  // Only filter the existing read projection. The original host validates
  // every start, answer, help, resource transaction and persisted result.
  const activeNexus=discipline===null&&spellcraftNexusOrder()?.stage==='development';
  const nexusLessons=activeNexus?(await spellcraftNexusHost()).read(false).lessons??[]:[];
  const filters=discipline!==null?[discipline]:activeNexus?[...new Set(nexusLessons.map(id=>id.split('-')[0]))]:null;
  const api=filters===null?host:Object.freeze({...host,listResearch:()=>{const v=host.listResearch();return {...v,rows:v.rows.filter(r=>filters.some(f=>r.taskId.startsWith(f+'-'))||activeNexus&&!r.study)}}});
  const {mountWorkshopSelection}=await import(new URL('integration/spellcraft/ports/views.mjs',document.baseURI).href);
  if(!current()||$('#modal').classList.contains('on'))return;
  const initial=api.listResearch();
  if(initial.runId!==run||initial.saveRevision!==S.persist.revision)throw Error('WORKSHOP_CONTEXT');
  modal('<h2>Forschungswerkstatt'+(discipline===null?'':' · '+esc(DEV_LEHRE[discipline][0]))+'</h2><div id="vc-native-research-workshop"></div>');$('#modal').classList.add('nexus');
  const root=document.getElementById('vc-native-research-workshop'),shell=$('#modal'),box=$('#mbox');
  if(!root||!shell.classList.contains('on')||!box.contains(root))throw Error('WORKSHOP_MODAL');
  let observer,panel,disposed=false;
  const active=()=>!disposed&&current()&&shell.classList.contains('on')&&box.contains(root);
  const close=()=>{if(disposed)return;disposed=true;observer?.disconnect();panel?.dispose();if(shell.classList.contains('on')&&box.contains(root)){closeModal();render();}};
  panel=mountWorkshopSelection(root,{api,initial,active,newId:()=>crypto.randomUUID(),onClose:close,mountStructured:spellcraftMountHostedArcane,mountLesson:spellcraftMountResearchLesson,
   revision:()=>{if(!active())throw Error('WORKSHOP_CONTEXT');return S.persist.revision;}});
  observer=new MutationObserver(()=>{if(!active()){observer.disconnect();panel.dispose();disposed=true;}});
  observer.observe(shell,{attributes:true,attributeFilter:['class']});observer.observe(box,{childList:true});
 }catch(e){if(current()){const code=String(e?.message||'');console.warn('Forschungswerkstatt: '+(/^[A-Z][A-Z0-9_]{2,80}$/.test(code)?code:'RUNTIME_LOAD_OR_VIEW'));const root=document.getElementById('vc-native-research-workshop');if(root&&$('#modal').classList.contains('on'))closeModal();toast('Forschungswerkstatt derzeit nicht verfügbar. Bitte erneut öffnen.');}}
 finally{spellcraftResearchOpening=false;}
}
const PH=hr=>hr>=6&&hr<11?0:hr>=11&&hr<17?1:hr>=17&&hr<22?2:3;
const clock=()=>{const m=Math.round(S.min??420)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const DPOS={hain:[102,92],kronhuegel:[316,95],arkanum:[541,100],gildenring:[313,240],messing:[534,245],hafen:[527,372],gosse:[120,368],tiefe:[320,372],steinbezirk:[118,228],tempel:[428,168]};
const travelMin=(a,b)=>{if(a===b)return 0;const p=DPOS[a],q=DPOS[b];if(!p||!q)return 30;const f=1-(S?M().travel:0)/100;return Math.max(5,Math.round((10+Math.hypot(p[0]-q[0],p[1]-q[1])*.18)*f/5)*5)};
// Production advances only via authoritative elapsed game minutes.
// Shared production adapter: state and material balances commit in the existing host ledger.
function vcMaterialProduction(uid,action,definition,outputId){
 if(!S?.hero||!S.inv||S.combat||U.busy||!definition||!globalThis.VC_PRODUCTION)return {status:'blocked'};
 const it=S.inv.items.find(i=>i.uid===uid&&i.placed&&i.def===definition.def);
 if(!it||!MATS[definition.recipe.inputId]||(action==='collect'&&!MATS[outputId]))return {status:'blocked'};
 const pv=txPreview('material-production',{uid,action,outputId:outputId??null},null);
 const res=txCommit(pv,()=>{
  const plan=VC_PRODUCTION.planMaterialProduction({state:it[definition.stateKey]||{},action,recipe:definition.recipe,materials:H().mats,outputId});
  if(!plan.ok)return plan;
  H().mats=plan.materials;
  it[definition.stateKey]=plan.state;
  return {ok:true};
 });
 if(res.status==='ok'){save();render();}
 return res;
}
const VC_GARDEN_PRODUCTION=Object.freeze({def:'IX-D04',stateKey:'rc11Garden',recipe:Object.freeze({inputId:'saatgut',inputQty:1,outputIds:Object.freeze(['kraeuter','glutkraut','blutkraut','nachtkraut','giftkraut','daemmerbluete'])})});
function rc11GardenAction(uid,action,outputId){
 return vcMaterialProduction(uid,action,VC_GARDEN_PRODUCTION,action==='collect'?outputId:undefined);
}
function rc11GardenSupplyFor(uid){
 const items=S.inv.items.filter(i=>i.placed&&IT[i.def]).map(vcRC11InventoryItem);
 return globalThis.VC_RC11?.gardenSupply(items,uid);
}
function rc11GardenPanel(it){
 if(it.def!=='IX-D04')return '';
 const st=it.rc11Garden||{},ready=st.stored>0,supply=rc11GardenSupplyFor(it.uid),seeds=H().mats.saatgut||0;
 const pct=ready?100:Math.max(0,Math.min(100,Math.floor((st.progress||0)/1440*100)));
 const locked=!it.placed||S.combat||U.busy;
 const active=!locked&&supply?.enabled&&st.seedReserved&&!ready;
 const remaining=Math.ceil((1440-(st.progress||0))*100/(supply?.speed||100));
 const label=ready?'Ernte bereit':!it.placed?'Nicht platziert':S.combat?'Im Kampf pausiert':!st.seedReserved?'Saatgut erforderlich':!supply?.enabled?'Natur-Rune fehlt':U.busy?'Aktion läuft':'Wachstum aktiv';
 const outputs=Object.entries(st.harvestSupply?.outputs||{}).filter(([id,n])=>VC_GARDEN_PRODUCTION.recipe.outputIds.includes(id)&&Number.isSafeInteger(n)&&n>0);
 return `<section class="card" style="margin:8px 0"><h4>Produktion</h4><p class="small">${esc(label)} · ${pct}%</p><progress max="100" value="${pct}" style="width:100%;accent-color:var(--gold)" aria-label="Wachstumsfortschritt"></progress>
 ${active?`<p class="small">Verbleibend: ${Math.floor(remaining/60)} h ${remaining%60} min Spielzeit</p>`:''}
 <p class="small mute">Natur: ${supply?.enabled?'aktiv':'fehlt'} · Wachstum: ${supply?.speed||100}% · Ertrag: ${ready?st.harvestSupply?.yieldPct||100:supply?.yieldPct||100}%</p>
 ${ready?'<p class="small">Eine Ernte auswählen:</p>'+outputs.map(([id,n])=>`<button class="sm" data-a="gardenCollect" data-u="${esc(it.uid)}" data-v="${esc(id)}" ${locked?'disabled':''} style="display:inline-flex;align-items:center;gap:8px">${ico(id,matCol(id),26)}<span>${n} × ${esc(MATS[id])} ernten</span></button>`).join(''):st.seedReserved?'':`<button class="sm" data-a="gardenReserve" data-u="${esc(it.uid)}" ${locked||seeds<1?'disabled':''} style="display:inline-flex;align-items:center;gap:8px">${ico('saatgut',matCol('saatgut'),26)}<span>Aussäen · 1 Saatgut (${seeds} vorhanden)</span></button>`}</section>`;
}
function rc11GardenTick(mins){
 const rc=globalThis.VC_RC11;if(!rc?.gardenGrowth||!S?.inv||S.combat)return;
 const items=S.inv.items.filter(i=>i.placed&&IT[i.def]).map(vcRC11InventoryItem);
 for(const it of S.inv.items){
  if(it.def!=='IX-D04'||!it.placed||!it.rc11Garden?.seedReserved)continue;
  const supply=rc.gardenSupply(items,it.uid),old=it.rc11Garden;
  if(!supply)continue;
  const next=rc.gardenGrowth(old,{minutes:mins,supply,seedReserved:true});if(!next)continue;
  it.rc11Garden={...old,stored:next.stored,progress:next.progress,...(next.produced?{harvestSupply:rc.gardenHarvest(supply)}:{})};
 }
}
function advMin(mins){const h=H();mins=Math.max(0,Math.round(mins));if(!mins)return;spellcraftAdvancePreflight();const mm=maxMana();const rc=globalThis.VC_RC11;const star=!S.combat&&rc?.activeArmor(S.inv.items,'C03');const night=star?rc.c03NightMana(S.min??420,mins,S.rc11C03NightCarry):{gain:0,carry:0};S.rc11C03NightCarry=night.carry;rc11GardenTick(mins);
 S.min=(S.min??420)+mins;while(S.min>=1440){S.min-=1440;S.day++;S.wanted=Math.max(0,(S.wanted||0)-3-(S.hero?M().wantedDecay:0));rollShops();S.boni=(S.boni||[]).filter(b=>b.d!=='tag')}S.time=PH(Math.floor(S.min/60));
 S.awake=(S.awake||0)+mins/60;talTick(mins);h.exh=S.awake>18?clamp(Math.floor((S.awake-18)/4)+1,0,6):0;
 if(h.mana<mm){S.manaAcc=(S.manaAcc||0)+mins*mm/720;const g=Math.floor(S.manaAcc);if(g){S.manaAcc-=g;h.mana=Math.min(mm,h.mana+g)}}else S.manaAcc=0;if(night.gain)h.mana=Math.min(mm,h.mana+night.gain);if(S.rc11Narrative)rc11TimeTick()}

const vcPlace=()=>S.scene?.loc===S.loc?String(S.scene.ort||'').toLowerCase():'';
const vcHomeHere=()=>S.loc===homeLoc()&&(!vcPlace()?S.safe===true:/\b(eigene[snr]?|deine[snr]?|mein[e]?|gemietet[e]?|schlafkammer|unterkunft|verschlag)\b/.test(vcPlace())&&/zimmer|kammer|haus|anwesen|unterkunft|verschlag/.test(vcPlace()));
/* Der eigene Schlafsaal ist immer ein Schlafplatz, auch ohne "safe" vom Erzähler; der Saal eines anderen Hauses nicht. */
const vcSaalHier=()=>S.loc===O()?.home,vcFremdesHaus=t=>S.hero?.origin==='novize'&&Object.entries(AHOUSES).some(([k,x])=>k!==ACAD()?.house&&t.includes(x[0].replace('Haus ','').toLowerCase()));
const vcEigenerSaal=()=>vcSaalHier()&&/schlafsaal|novizenturm/.test(vcPlace())&&!/\b(vor|flur|gang|treppe)\b/.test(vcPlace())&&!vcFremdesHaus(vcPlace());
const vcSleepPlace=()=>vcHomeHere()?'home':vcEigenerSaal()?'provided':S.safe&&/zimmer|kammer|camp|lagerplatz|hängematte|kajüte|koje|kabine|zelt|nachtlager|schlafstelle|schlafplatz|bett|liege|verschlag|schlafsaal/.test(vcPlace())?'provided':null;
/* „Ich gehe zum Schlafsaal und lege mich schlafen“: Es zählt das Ziel, nicht der Ort, an dem der Held gerade steht. Aus einem anderen Bezirk, wenn er sein Zuhause oder den Bezirk nennt; der Heimweg zählt als Reise. Nicht aus einer Zelle. */
function vcSchlafZiel(text){if(S.loc==='fern')return'';const t=String(text||'').toLowerCase();if(S.combat||S.heist?.on||/kerker|verlies|gefängnis|zelle|arrest/.test(vcPlace())||vcFremdesHaus(t))return'';
 const saal=/schlafsaal|novizenturm/.test(t),h=O()?.home,z=homeLoc(),da=k=>S.loc===k||t.includes(DIST[k].n.toLowerCase());
 // „Bett“ und „mein Zimmer“ können auswärts eine Herberge meinen: nur im eigenen Bezirk zählen sie als Zuhause.
 const heim=S.hero?.origin==='gosse'&&/(^|[^\p{L}])mein\p{L}* verschlag(?!\p{L})/u.test(t)||/\b(nach hause|heim)\b|(^|[^\p{L}])(mein|unser)\p{L}* (haus|anwesen)(?!\p{L})/u.test(t)||(S.loc===h||S.loc===z)&&(/(^|[^\p{L}])(mein|unser)\p{L}* (zimmer|kammer|bett|quartier|unterkunft|verschlag)(?!\p{L})/u.test(t)||/\b(ins|zu) bett\b/.test(t));
 if(saal&&(da(h)||z===h)||z===h&&S.hero?.origin==='novize'&&(heim||S.loc!==h&&da(h)))return[h,S.hero?.origin==='novize'&&AHOUSES[ACAD()?.house]?'Schlafsaal des Hauses '+AHOUSES[ACAD().house][0].replace('Haus ',''):'Schlafsaal'];
 if(heim||S.loc!==z&&da(z))return[z,HOME().lv?HOMES[HOME().lv][1]:O().homeN.replace(/^d/,'D')];return''}
const canSleep=()=>!S.combat&&!S.heist?.on&&!!vcSleepPlace();
const vcHeistHere=()=>!S.combat&&!S.heist?.on&&(vcHomeHere()||/kneipe|taverne|schankraum|wirtshaus|gasthaus|steinkrug/.test(vcPlace())&&!/vor |straße|strasse|platz|gasse/.test(vcPlace()));
// The existing district workshop registry is the authority for proper place
// names. The parenthesized school scope is UI metadata, not part of a room.
function spellcraftWorkshopName(loc){return String(WSN[loc]||'').replace(/\s+\([^)]*\)$/,'').trim();}
const vcWorkshopHere=()=>{
 const place=vcPlace().normalize('NFC').trim().replace(/\s+/g,' ');
 if(S.combat||!WORKSHOP[S.loc]||!place||/verlassen|geschlossen|zerstört/.test(place)||/^(?:vor|vorplatz|außerhalb|neben|gegenüber|auf dem weg|auf der straße|in der nähe|vor der tür|vor dem eingang|hof vor|platz vor)\b/.test(place))return false;
 // A specific registered facility belongs to its actual district; generic
 // historical room descriptions remain accepted as before.
 const registered=Object.keys(WSN).find(loc=>[WSN[loc],spellcraftWorkshopName(loc)].some(name=>name.toLowerCase()===place));
 if(registered)return registered===S.loc;
 return /zauberwerkstatt|magierwerkstatt|magielabor|arkan(?:es|e)? labor|hextech[ -]?labor|werkstatt der magier|runenaltar|weihewerkstatt|steinkreis|schattenzirkel/.test(place);
};
// A normal narrative request, not a second travel/teaching authority. No
// location, mentor, time, entitlement, or inventory is set by this action.
function spellcraftWorkshopVisitAvailable(){
 return U.screen==='game'&&U.view==='story'&&[1,2,3].includes(U.slot)&&!!S?.persist?.run_id&&!!WORKSHOP[S.loc]&&!!spellcraftWorkshopName(S.loc)&&
  !S.combat&&!S.suspendedCombat&&!S.persistPending&&!S.pending&&!S.talk&&!U.busy&&!U.play&&!U.saveConflict&&!U.hausWahl&&!S.flags?.hauswahl&&
  !S.heist?.on&&!S.rc11Narrative?.vision&&!spellcraftReviewPaused()&&!spellcraftResearchEntryAvailable();
}
function spellcraftRequestWorkshopVisit(){
 if(!spellcraftWorkshopVisitAvailable()||!spellcraftWorldActionAllowed()||$('#modal').classList.contains('on'))return false;
 const place=spellcraftWorkshopName(S.loc),inside=vcWorkshopHere();
 const say=inside?'Ich frage hier nach einem verfügbaren Lehrmeister für die Forschungswerkstatt.':'Ich suche '+place+' auf und frage nach einem verfügbaren Lehrmeister.';
 dm({kind:'free',text:say,say});return true;
}
/*M5A*/IT.decke={n:'Trockene Wolldecke',ab:'Dk',k:'werkzeug',sh:[[0,0],[1,0]],tags:['Decke'],v:1,pd:'Eine zusätzliche, trockene Decke für kalte Nächte. Wird nicht verbraucht.'};
const restPlace=()=>S.loc+(S.safe?':sicher':'');
const restOk=()=>!S.combat&&!S.heist?.on&&(!!vcSleepPlace()||S.safe||vcHeistHere());
const hasBlanket=()=>S.inv.items.some(i=>i.def==='decke'&&!i.curse);
function shortRest(){if(!restOk())return{status:'place'};if(S.shortUsed)return{status:'used'};const h=H(),mh=maxHp(),mm=maxMana(),m0=h.mana;advMin(30);const pm=h.mana-m0;const want=mm>0?Math.max(1,Math.floor(mm*.2)):0;h.mana=Math.min(mm,m0+Math.max(pm,want));h.hp=Math.min(mh,h.hp+(mh>0?Math.max(1,Math.floor(mh*.2)):0));S.shortUsed=1;if(S.cold)S.cold=null;S.log.push({who:'sys',text:'Du ruhst eine halbe Stunde.'});return{status:'ok'}}
function coldBlocks(){return!!(S.cold&&S.cold.place===restPlace()&&S.inv.items.some(i=>i.uid===S.cold.uid)&&!hasBlanket())}
function coldMark(){const it=S.inv.items.find(i=>i.curse&&i.curse.id===10);if(!it||!expOn())return;if(curseTrig(it.uid))S.cold={place:restPlace(),uid:it.uid,d:S.day}}
function coldModal(){return`<h2>Reif am Fußende</h2><p class="small">Auf der Decke liegt ein feiner Reif, genau dort, wo du zuletzt geschlafen hast. Hier wirst du nicht warm.</p><p class="small mute">Eine zusätzliche trockene Decke oder ein anderer Schlafplatz erlauben normalen Schlaf.</p>${S.shortUsed?'':'<button data-a="shortRest">Kurzer Ruheabschnitt (30 Min.)</button>'}<button data-a="close">Abbrechen</button>`}

/* ============ Beute ============ */
function rollRar(tier){const r=Math.random()*100*(1-(S?M().lootLuck:0)/100)*(tier==='boss'?.35:tier==='elite'?.6:1);return r<.5?4:r<4?3:r<15?2:r<40?1:0}
function rc11AcquisitionPick(ctx){return globalThis.VC_RC11?.acquisitionPick({...ctx,registered:Object.keys(IT).filter(k=>IT[k].rc11)},()=>Math.random())||null;}
function rollLoot(type,tier){const rr=rollRar(tier);const special=rc11AcquisitionPick({channel:'loot',type,tier,rarity:rr});const it=makeItem(special||(type==='ruestung'&&Math.random()<.75?pickArmor(rr):pick(POOLS[type])),rr);curseRoll(it);S.inv.items.push(it);if(Math.random()<.0025)grantRelic();return it}
function grantMat(tier,ch){const r=Math.random();if(r<.22)addMat('staub',1+rnd(3),ch);else if(r<.42)addMat(pick(['erz','leder','stoff','holz','kraeuter','edelstein','teile']),1+rnd(2)+(tier!=='normal'?1:0),ch);else if(r<.7)addMat('ess_'+pick(['feuer','frost','blitz','erde','wind','natur','licht','schatten','blut','leere','arkan']),1+(tier!=='normal'?1:0),ch);else if(r<.92)addMat('tinte',1,ch);else addMat('splitter',1,ch)}
function grantRelic(){const free=Object.keys(RELICS).filter(r=>!H().relics.includes(r));if(!free.length||H().relics.length>=3)return null;const r=pick(free);H().relics.push(r);S.log.push({who:'sys',text:'Ein Relikt offenbart sich: '+RELICS[r][0]+'. '+RELICS[r][1],relic:1,rk:r});toast('Relikt gefunden: '+RELICS[r][0]);return r}


/* ============ Talent-Kabinett ============ */
const TALENTS={
 praek:{n:'Präkognition',o:'novize',sk:[],v:'Ein Kribbeln im Nacken verrät dir, wie es ausgehen könnte.',d:'Zeigt vor Proben die Erfolgsaussicht – je Rang genauer.',r3:'Spürt kurz vor einer Gefahr eine Vorahnung.'},
 manasicht:{n:'Manasicht',o:'novize',sk:['Arkanes Wissen'],v:'Du siehst Mana fließen wie Licht im Wasser.',d:'Sieht Magie, Zauberspuren und verzauberte Dinge.',r3:'Erkennt jede aktive Magie in Sichtweite und wer sie gewirkt hat.'},
 runenlesen:{n:'Runenlesen',o:'novize',sk:['Geschichte','Nachforschung'],v:'Die Zeichen ordnen sich zu Bedeutung.',d:'Liest alte Schrift, Siegel und Fallenrunen. An Siegeln zeigt es je Rang mehr: alle Kreise, frühere Warnungen, die nächste Farbe.',r3:'Kann jede Schrift und jedes Siegel entziffern, auch tote Sprachen.'},
 elementsinn:{n:'Elementsinn',o:'novize',sk:['Natur'],v:'Die Luft schmeckt nach Feuer, nach Frost, nach Sturm.',d:'Spürt Elemente, Wetter und elementare Wesen.',r3:'Erkennt vor einem Kampf das Element jedes Gegners.'},
 zaubergedaechtnis:{n:'Zaubergedächtnis',o:'novize',sk:['Arkanes Wissen'],fx:{xpPct:3},v:'Die Formel liegt dir auf der Zunge, bevor du sie brauchst.',d:'Merkt sich Formeln, Lektionen und Gesehenes. +3 % Erfahrung je Rang.',r3:'Erinnert sich an jedes Detail, das er je gelesen oder gehört hat.'},
 leerenhorchen:{n:'Leerenhorchen',o:'novize',sk:['Religion'],v:'Hinter der Wirklichkeit flüstert etwas – du hörst hin, ohne zu fallen.',d:'Spürt Verschleierungen, Geister und Fremdes.',r3:'Hört die Stimmen der Leere: Geister und Dämonen beantworten eine Frage.'},
 schlossgespuer:{n:'Schlossgespür',o:'gosse',sk:['Fingerfertigkeit'],v:'Der dritte Stift sitzt locker. Da ist die Schwäche.',d:'Schlösser, Fallen, Taschen. An Schlössern zeigt es je Rang mehr: Federart, falsche Kerbe, Hilfsklammern.',r3:'Bemerkt jede Falle, bevor sie auslöst.'},
 gassenkarte:{n:'Gassenkarte',o:'gosse',sk:['Gassenwissen','Heimlichkeit'],fx:{travel:5},v:'Links, durch den Hinterhof, über die Mauer – schneller als jede Straße.',d:'Kennt jeden Schleichweg: kürzere Wege, leichteres Entkommen.',r3:'Findet immer einen Fluchtweg; Verfolger verlieren seine Spur.'},
 strassenzunge:{n:'Straßenzunge',o:'gosse',sk:['Täuschung'],fx:{trade:2},v:'Er glaubt dir, wenn du jetzt lächelst.',d:'Lügen, Feilschen, Ausreden. Bessere Preise.',r3:'Eine gut erzählte Lüge wird fast immer geglaubt.'},
 schattenschritt:{n:'Schattenschritt',o:'gosse',sk:['Heimlichkeit','Akrobatik'],v:'Der Schatten links ist tief genug für dich.',d:'Bewegt sich ungesehen.',r3:'Kann in jedem Schatten unbemerkt verschwinden.'},
 messerhand:{n:'Messerhand',o:'gosse',sk:['Fingerfertigkeit','Einschüchtern'],v:'Zwischen die Rippen, nicht dagegen.',d:'Liest Schwachstellen in Rüstung und Haltung, droht glaubhaft.',r3:'Erkennt in jedem Gegner eine verwundbare Stelle (der Dungeonmaster nennt sie).'},
 ratteninstinkt:{n:'Ratteninstinkt',o:'gosse',sk:['Wahrnehmung'],v:'Irgendetwas stimmt hier nicht. Lauf – oder schlag zuerst.',d:'Spürt Hinterhalte und Verrat.',r3:'Wird nie überrascht: Hinterhalte werden immer bemerkt.'},
 schlachtinstinkt:{n:'Schlachtinstinkt',o:'knappe',sk:['Wahrnehmung'],v:'Der Große links hebt die Schulter. Er schlägt gleich zu.',d:'Liest Gegner, Formationen und Schlachtfelder.',r3:'Erkennt vor jedem Kampf den Anführer und seine Schwäche.'},
 eiserner_wille:{n:'Eiserner Wille',o:'knappe',sk:['Einschüchtern'],v:'Steh. Steh einfach.',d:'Lässt sich nicht einschüchtern, bestechen oder bezaubern.',r3:'Magische Beeinflussung des Geistes scheitert an ihm.'},
 kampfrausch:{n:'Kampfrausch',o:'knappe',sk:['Athletik'],v:'Das Blut singt. Jetzt erst recht.',d:'Kraftakte, Durchbrechen, Standhalten.',r3:'Kann einmal pro Szene etwas Unmögliches mit roher Kraft schaffen.'},
 ritterehre:{n:'Ritterehre',o:'knappe',sk:['Überzeugen','Etikette'],v:'Ein gegebenes Wort wiegt schwerer als Stahl.',d:'Edle, Wachen und Gerichte hören dir zu.',r3:'Sein Ehrenwort öffnet Türen bei Adel und Krone.'},
 schildgefuehl:{n:'Schildgefühl',o:'knappe',sk:['Athletik','Wahrnehmung'],v:'Der Hieb kommt von oben – Schild hoch.',d:'Schützt andere instinktiv.',r3:'Kann einen Verbündeten in letzter Sekunde vor einem tödlichen Schlag bewahren.'},
 pferdeherz:{n:'Pferdeherz',o:'knappe',sk:['Tierkunde'],v:'Das Tier hat Angst, nicht Wut.',d:'Tiere vertrauen dir.',r3:'Wilde Tiere greifen ihn nicht an, wenn er es nicht will.'},
 menschenkenner:{n:'Menschenkenner',o:'*',sk:['Einblick'],v:'Sie lügt. Die Hände verraten sie.',d:'Erkennt Lügen und Absichten.',r3:'Der Dungeonmaster sagt ihm, wenn jemand lügt.'},
 feldscher:{n:'Feldscher',o:'*',sk:['Medizin'],fx:{potionPct:10},v:'Druck auf die Wunde, dann abbinden.',d:'Versorgt Wunden. +10 % Trankwirkung je Rang.',r3:'Kann Sterbende stabilisieren und Gifte bestimmen.'},
 naturkind:{n:'Naturkind',o:'*',sk:['Überleben','Natur'],fx:{gatherBonus:1},v:'Das Moos wächst auf der Nordseite – und dort ist Wasser.',d:'Fährten, Kräuter, Wetter. Mehr Sammelausbeute.',r3:'Verirrt sich nie und findet überall Nahrung und Unterschlupf.'},
 glueckskind:{n:'Glückskind',o:'*',sk:[],fx:{lootLuck:6},v:'Heute ist dein Tag. Vielleicht.',d:'Bessere Beute je Rang.',r3:'Einmal pro Tag wendet sich ein Missgeschick zum Guten.'},
 nachtauge:{n:'Nachtauge',o:'*',sk:['Wahrnehmung'],v:'Dort, im Dunkeln, bewegt sich etwas.',d:'Sieht im Dunkeln, bemerkt Verborgenes.',r3:'Sieht in völliger Dunkelheit wie am Tag.'},
 buehnenblut:{n:'Bühnenblut',o:'*',sk:['Auftreten'],fx:{goldPct:4},v:'Alle Blicke auf dich. Genieß es.',d:'Auftreten, Reden, Ablenken. +4 % Gold je Rang.',r3:'Kann jede Menge für kurze Zeit fesseln oder aufwiegeln.'},
 gelehrtengeist:{n:'Gelehrtengeist',o:'*',sk:['Geschichte'],fx:{xpPct:4},v:'Das hast du schon einmal gelesen – im dritten Band.',d:'+4 % Erfahrung je Rang.',r3:'Kennt zu jedem Ort und jeder Legende ein nützliches Detail.'},
 zechfest:{n:'Zechfest',o:'*',sk:['Einschüchtern'],fx:{mealPct:10},v:'Noch einen. Du hältst mehr aus als die.',d:'Verträgt Alkohol und schlechtes Essen; Mahlzeiten wirken stärker.',r3:'Gewinnt jedes Trinkgelage und hört dabei alle Geheimnisse.'},
 kletteraffe:{n:'Kletteraffe',o:'*',sk:['Akrobatik','Athletik'],v:'Der Sims hält. Zwei Schritte, dann das Fenster.',d:'Dächer, Mauern, Fassaden.',r3:'Erreicht kletternd jeden Ort, den man irgendwie erreichen kann.'},
 hextechsinn:{n:'Hextech-Sinn',o:'*',sk:['Nachforschung'],fx:{sockBonus:1},v:'Die Messingspule summt falsch – ein loses Kristallgewinde.',d:'Versteht Hextech und Mechanik. Sockel wirken stärker.',r3:'Kann jede Maschine in Gang setzen, stilllegen oder sabotieren.'},
 vorsehung:{n:'Vorsehung der Zwölf',o:'*',sk:['Religion'],v:'Ein Gott sieht hin. Nur kurz.',d:'Selten: Zeichen der Götter.',r3:'Einmal pro Kapitel greift ein Gott sichtbar ein.'}
};
const TALSKIP=['praek'];
function talFx(id,r){const t=TALENTS[id];if(!t||!r)return null;const fx={check:{}};for(const sk of t.sk)fx.check[sk]=r;for(const k in(t.fx||{})){const v=t.fx[k];if(typeof v==='number')fx[k]=v*r;else{fx[k]={};for(const x in v)fx[k][x]=v[x]*r}}if(r>=3&&t.m3)for(const k in t.m3)fx[k]=(fx[k]||0)+t.m3[k];return fx}
const talSlots=()=>Math.min(4,1+Math.floor(H().level/5));
const talHours=r=>6*(r+1);
function talRank(id){return(H().talents||{})[id]||0}
function discoverTalent(id,why){const h=H();h.tDisc=h.tDisc||[];/*G2*/if(TALENTS[id]&&!TALENTS[id].lehrer&&why){h.tProv=h.tProv||{};const L=h.tProv[id]||(h.tProv[id]=[]);const m=String(why).slice(0,80);if(!L.some(x=>x.m===m))L.push({m,d:S.day,sc:S.srt&&S.srt.cur||null})}if(h.tLost&&h.tLost[id])return false;if(!TALENTS[id]||TALENTS[id].lehrer||h.tDisc.includes(id)||talRank(id)>=3&&id!=='praek')return false;if(talRank(id)>=3)return false;h.tDisc.push(id);S.log.push({who:'sys',text:`Ein neuer Gedanke regt sich: ${TALENTS[id].n}${why?' ('+why+')':''}. Du kannst ihn im Talent-Kabinett erforschen.`});toast('Talent entdeckt: '+TALENTS[id].n);return true}
function talPool(skill){const h=H();return Object.keys(TALENTS).filter(k=>(TALENTS[k].o==='*'||TALENTS[k].o===h.origin)&&talRank(k)<3&&!(h.tDisc||[]).includes(k)&&!(h.tRes||[]).some(x=>x.id===k)&&(!skill||TALENTS[k].sk.includes(skill)))}
function talTick(mins){const h=H();if(!h||!h.tRes||!h.tRes.length)return;for(const x of h.tRes)x.left-=mins/60;const done=h.tRes.filter(x=>x.left<=0);h.tRes=h.tRes.filter(x=>x.left>0);for(const x of done){h.talents[x.id]=Math.min(3,talRank(x.id)+1);S.log.push({who:'sys',text:`Du hast den Gedanken verinnerlicht: ${TALENTS[x.id].n} Rang ${h.talents[x.id]}. ${TALENTS[x.id].d}`});toast(`${TALENTS[x.id].n} Rang ${h.talents[x.id]}`)}}
const WISSK=['Arkanes Wissen','Geschichte','Nachforschung','Natur','Religion'];
const wissbegierOn=()=>typeof e2On==='function'&&e2On()&&(H().echoes||[]).includes('wissbegier')&&!!E2.wissbegier;
function wissTick(skill){const h=H();if(!wissbegierOn()||!WISSK.includes(skill)||!(h.tRes||[]).length)return false;const now=gameMin();if(h.wissT!=null&&now-h.wissT<30)return false;h.wissT=now;h.tRes[0].left=Math.max(0,h.tRes[0].left-5/60);return true}
function talResearch(id){const h=H();h.tRes=h.tRes||[];h.tDisc=h.tDisc||[];if(TALENTS[id]?.lehrer||h.tRes.length>=talSlots()||h.tRes.some(x=>x.id===id)||talRank(id)>=3)return;if(!h.tDisc.includes(id)&&!talRank(id))return;h.tDisc=h.tDisc.filter(x=>x!==id);/*C1*/{const hr=talHours(talRank(id))*(wissbegierOn()?.8:1);h.tRes.push({id,left:hr,tot:hr})}toast('Du grübelst über '+TALENTS[id].n+' nach.')}
function talStop(id){const h=H();const x=(h.tRes||[]).find(x=>x.id===id);if(!x)return;h.tRes=h.tRes.filter(y=>y!==x);if(!talRank(id))h.tDisc.push(id)}
function talVoice(skill){if(!skill)return null;const h=H();const ts=Object.keys(h.talents||{}).filter(k=>TALENTS[k]&&h.talents[k]&&TALENTS[k].sk.includes(skill));return ts.length?ts.map(k=>TALENTS[k].n+' '+h.talents[k]).join(', '):null}
function talentCard(){const h=H();const res=h.tRes||[],disc=h.tDisc||[],kn=Object.entries(h.talents||{}).filter(([k,v])=>v&&TALENTS[k]);const free=talSlots()-res.length;
 return`<div class="card"><h3>Talent-Kabinett</h3>${mehrDazu('Talente stärken Fertigkeiten. Gedanken entstehen in Gesprächen, bei kritischen Erfolgen und Entdeckungen. Alle 5 Stufen kommt ein Platz dazu, höchstens 4.')}<p class="small mute" data-kurz style="margin:0 0 8px">Talente: Rang 2 öffnet Optionen, Rang 3 gibt eine feste Fähigkeit. Gedanken findest du im Spiel und erforschst sie hier (${talSlots()} ${talSlots()===1?'Platz':'Plätze'}).</p><p class="small mute" style="margin:0 0 8px">Beim Grübeln ist die zugehörige Fertigkeit um 1 gesenkt.</p>
 ${res.map(x=>{const t=TALENTS[x.id],pc=Math.round(100*(1-x.left/x.tot));return`<div class="tal res"><b>${t.n}</b> → Rang ${talRank(x.id)+1}<div class="tbar"><i style="width:${pc}%"></i></div><span class="small mute">noch ${Math.ceil(x.left)} Std. · „${t.v}“</span> <button class="sm ghost" data-a="talStop" data-v="${x.id}">abbrechen</button></div>`}).join('')}
 ${Array.from({length:Math.max(0,free)},()=>'<div class="tal empty small mute">freier Platz</div>').join('')}
 ${kn.length?`<p class="small" style="margin:8px 0 4px"><b>Verinnerlicht</b></p>`+kn.map(([k,v])=>`<div class="tal"><b>${TALENTS[k].n}</b> ${'◆'.repeat(v)}${'◇'.repeat(3-v)}<br><span class="small mute">${TALENTS[k].d}${TALENTS[k].sk.length?' · '+TALENTS[k].sk.join(', ')+' +'+v:''}${TALENTS[k].r3?`<br>${v>=3?'◆':'◇'} Rang 3: ${TALENTS[k].r3}`:''}${TALENTS[k].lehrer?'<br>'+rolleChanceText()+(v<3?' · den nächsten Rang lehrt nur '+(H().origin==='gosse'?'Krähe Lin in der Gosse':'Kira Falkenaug am Kronhügel'):''):v>=2?'<br>✦ Ab Rang 2 bietet der Dungeonmaster Talent-Optionen an.':''}</span>${v<3&&free>0&&k!=='praek'&&!TALENTS[k].lehrer?` <button class="sm" data-a="talRes" data-v="${k}">vertiefen (${talHours(v)} Std.)</button>`:''}</div>`).join(''):''}
 ${disc.length?`<p class="small" style="margin:8px 0 4px"><b>Unerforschte Gedanken</b></p>`+disc.map(k=>`<div class="tal"><b>${TALENTS[k].n}</b><br><span class="small mute">„${TALENTS[k].v}“</span> <button class="sm" data-a="talRes" data-v="${k}" ${free>0?'':'disabled'}>erforschen (${talHours(0)} Std.)</button></div>`).join(''):''}</div>`}

/* ============ Proben ============ */
const RC11_CONTEXT_ITEMS=[["A22","magic-investigation","magische Untersuchung"],["C14","magic-investigation","magische Untersuchung"],["C13","illusion-investigation","Illusionsuntersuchung"],["C13","empathy","Menschenkenntnis"],["C12","investigation","Ermittlung"],["C15","acoustic","akustische Wahrnehmung"],["C15","eavesdrop","Lauschen"],["C26","orientation","Orientierung"],["C27","magic-traces","Magiespuren"],["C28","magic-door","magische Tür"],["C29","empathy","Empathie"],["B17","creature-investigation","Kreaturenuntersuchung"],["H01","negotiation","Verhandlung"],["H03","tracking","Spurensuche"],["H04","orientation","Orientierung"]];
function rc11ProbeContext(value){return ['trap','balance','knockback','smith-tool',...RC11_CONTEXT_ITEMS.map(r=>r[1])].includes(value)?value:undefined;}
function rc11ContextDM(){const rc=globalThis.VC_RC11;if(!rc||S.combat)return '';const entries=[...new Set(RC11_CONTEXT_ITEMS.filter(([id])=>rc.activeArmor(S.inv.items,id)).map(([,ctx,label])=>ctx+' ('+label+')'))];return entries.length?'\nBei tatsächlich passender Probe darf check.context zusätzlich sein: '+entries.join(', ')+'. Keine Boni selbst vergeben.':'';}
function chkBonus(skill,stat,consume,context){return skill==='Überzeugen'&&betBonus(skill,stat,consume,context)||chkKern(skill,stat,consume,context)}
function chkKern(skill,stat,consume,context){
 if(context==='recorded-return'&&(S.combat||!rc11RouteEligible()))context=undefined;
 const h=H(),m=M();stat=stat||SK[skill];let bonus=md(rc11EffectiveStat(h,stat))+(skill&&(h.skills.includes(skill)||skill==='Betören'&&betHerkunft())?prof():0)+(skill?(m.checks[skill]||0):0)-h.exh-(skill&&PHYSK.includes(skill)?Math.min(5,h.disease||0):0)+(skill==='Etikette'?garMod(U.garCtx):skill==='Betören'?betKleid():0);bonus+=(m.statChk[stat]||0)+(globalThis.VC_RC11?.toolCheckBonus(S.inv.items,skill,context)||0)+(globalThis.VC_RC11?.situationalInventoryBonus(m.rc11Flags,skill,context)||0);if(m.rc11C24?.category==='werkzeug'&&skill){for(const it of S.inv.items.filter(i=>i.placed&&m.rc11C24.uids.includes(i.uid))){const d=IT[it.def];if([d.fx,m.posOk?.[it.uid]?d.pfx:null,it.prop?PROPS[it.prop][1]:null,...(it.aff||[]).map(a=>a.fx),it.qfx,it.ench!=null?ENCH[it.ench][1]:null].some(fx=>Number(fx?.check?.[skill])>0)||globalThis.VC_RC11?.toolCheckBonus([it],skill,context)>0)bonus+=1;}}if(S.heist&&S.heist.on){bonus+=S.heist.intel+S.heist.friends.length;for(const sp of S.heist.specs)bonus+=(SPECS[sp][1][skill]||0)}if(skill&&PSK[skill]&&h.profs[PSK[skill]])bonus+=prof()+Math.floor(profLv(PSK[skill])/2);
 const bs=(S.boni||[]).filter(b=>b.k===skill||b.k===stat);
 if(skill==='Einblick'&&S.rc11Narrative?.keepsakes&&rc11KeepsakeBonus(skill))bs.push({k:'Andenken',v:1});
 {const fb=typeof spellcraftStoryFormBonus==='function'?spellcraftStoryFormBonus(skill):null;if(fb)bs.push(fb);}
 {const v=typeof vertragBonus==='function'?vertragBonus(skill,consume):null;if(v)bs.push(v)}
 if(context==='rc11-route-flee'&&skill==='Akrobatik'&&S.combat&&!S.combat.duel&&rc11RouteEligible()&&S.rc11Narrative.routeFleeDay!==S.day){
  bs.push({k:'Heimwegfaden',v:2});
  if(consume)S.rc11Narrative.routeFleeDay=S.day;
 }
 for(const b of bs)bonus+=b.v;if(consume&&bs.length&&S.boni)S.boni=S.boni.filter(b=>!(bs.includes(b)&&b.d==='probe'));return{bonus,stat,used:bs,...(skill==='Betören'?{kleid:betKleid()}:{})}}
/*K1*/const PRAEK=['Keine Vorahnung: Proben bleiben verborgen.','Rang 1: du erkennst, ob eine Probe leicht, mittel oder schwer ist.','Rang 2: zusätzlich dein eigener Bonus auf die Probe.','Rang 3: Bonus, genaue Schwierigkeit (SG) und Erfolgschance.'];
function praekLvl(dc){const h=H(),t=((h.talents||{}).praek||0)+M().praek+(h.skills.includes('Einblick')?1:0);return clamp(t-(dc>=20?1:0),0,3)}
const dcWord=dc=>dc<=10?'leicht':dc<=15?'mittel':dc<=20?'schwer':'heroisch';
function probeTag(skill,stat,dc,rot,context){if(praekLvl(dc)<=0)return rot?'<span class="probe rot"><span class="rt">Rote Probe · einmalig</span></span>':'';return probeTag0(skill,stat,dc,context).replace('<span class="probe">',`<span class="probe${rot?' rot':''}">${rot?'<span class="rt">Rote Probe · einmalig</span>':''}`).replace(/<\/span>$/,(()=>{const v=talVoice(skill);return v?`<span class="tv" title="Innere Stimme">✦ ${esc(v)}</span></span>`:'</span>'})())}
function probeTag0(skill,stat,dc,context){const b=chkBonus(skill,stat,false,context).bonus,ch=clamp(21-(dc-b),1,19)*5,lv=praekLvl(dc),nm=esc(skill||STL[stat||SK[skill]]);
 if(lv<=0)return'';
 if(lv===1)return`<span class="probe"><span class="p">Probe: ${nm}</span><span title="Präkognition">${dcWord(dc)}</span></span>`;
 if(lv===2)return`<span class="probe"><span class="p">Probe: ${nm} ${sg(b)}</span><span title="Präkognition">${dcWord(dc)}</span></span>`;
 return`<span class="probe"><span class="p">Probe: ${nm} ${sg(b)}</span><span>SG ${dc}</span><span title="Präkognition">${ch} %</span></span>`}
function check(skill,stat,dc,context){sfx('dice');const h=H();const cb=chkBonus(skill,stat,true,context);stat=cb.stat;let bonus=cb.bonus;let note=cb.betoeren?' (mit Betören)':'';if(cb.kleid)note+=` (Kleidung ${sg(cb.kleid)})`;if(S.deja){bonus+=2;note=' (Déjà-vu +2)';S.deja=null}if(cb.used.length)note+=' (Bonus: '+cb.used.map(b=>b.k+' '+sg(b.v)).join(', ')+')';
 let n=1+rnd(20),tot=n+bonus,ok=n===20||(n!==1&&tot>=dc);const heistFail=()=>{if(S.heist&&S.heist.on&&!ok){S.heist.alarm++;note+=` · Alarm ${S.heist.alarm}/3`}};
 if(!ok&&hasRelic('auge')&&!S.flags.auge){S.flags.auge=1;const n2=1+rnd(20);note+=` · Auge der Chronistin: ${n} → ${n2}`;n=n2;tot=n+bonus;ok=n===20||(n!==1&&tot>=dc)}
 if(!ok&&typeof vertragProbe==='function'){const v=vertragProbe(n);if(v){note+=v.note;n=v.n;tot=n+bonus;ok=n===20||(n!==1&&tot>=dc)}}
 heistFail();if(n===20&&skill&&Math.random()<.35){const pool=talPool(skill);if(pool.length)discoverTalent(pick(pool),'kritischer Erfolg in '+skill)}if(ok&&skill&&wissTick(skill))note+=' · Wissbegier: Forschung −5 min';const lbl=(skill||STL[stat]);const res=n===20?'Kritischer Erfolg':n===1?'Patzer':ok?'Erfolg':'Misserfolg';
 if(ok&&skill&&typeof vermProbe==='function')vermProbe(skill);
 return{ok,txt:`${lbl}${praekLvl(dc)>=3?' SG '+dc:''}: W20 ${n} ${sg(bonus)} = ${tot} → ${res}${note}`,dmTxt:`${lbl} SG ${dc}: W20 ${n} ${sg(bonus)} = ${tot} → ${res}${note}`,n,tot}}

/* ============ Vertiefung: Kampf ============ */
const ROLES={heiler:['Heiler','heilt Verbündete'],beschwoerer:['Beschwörer','ruft Hilfe herbei'],flieher:['Feigling','flieht, wenn es eng wird'],waechter:['Wächter','schützt Verbündete: +2 RK']};
function autoRole(n,tier){if(tier==='boss')return null;const s=String(n).toLowerCase();if(/heiler|priester|schaman|sanitä|druid|mönch|nonne|feldscher/.test(s))return'heiler';if(/beschwör|nekromant|hexe|rufer|kultist|ritualist|totenbeschw/.test(s))return'beschwoerer';if(/dieb|bandit|taschen|ratte|späher|kobold|schmuggler|straßenjunge|halunke/.test(s))return'flieher';if(/wächter|wache|schild|ritter|paladin|leibwächter|gardist/.test(s))return'waechter';return null}
function wardTick(){const c=C();if(!c)return;for(const e of c.en){const rost=e.scCorr?.level||0;if(e.ac0==null)e.ac0=e.ac+rost;e.ac=e.ac0-rost+(c.en.some(x=>x!==e&&x.hp>0&&x.role==='waechter')?2:0)}}
function roleAct(e){const c=C();
 if(e.tier==='normal'&&!e.summon&&e.hp<e.max*.3&&(c.en.some(x=>x.tier!=='normal'&&x.hp<=0&&!x.fled)||alive().length===1)&&Math.random()<.3){e.yielded=1;e.hp=0;gCombat2EnemyHighlight(c,e,'surrender',null,e.el,'Kapitulation',e.name);clog(`🏳 ${e.name} wirft die Waffe weg und ergibt sich.`);return true}
 if(!e.role)return false;e.rc=(e.rc||0)+1;
 if(e.role==='heiler'&&e.rc%2===1){const hurt=alive().filter(x=>x.hp<x.max*.5).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(hurt){if(rc11EnemySpellBlocked(e,'role-heal'))return true;const n=dice(1,8)+e.L;hurt.hp=Math.min(hurt.max,hurt.hp+n);gCombat2EnemyHighlight(c,e,'enemyHeal','power','licht','Heilzauber',hurt.name);clog(`✚ ${e.name} heilt ${hurt===e?'sich selbst':hurt.name} um ${n} LP.`);return true}}
 if(e.role==='beschwoerer'&&e.rc%3===0&&(e.sum||0)<2&&c.en.length<6){if(rc11EnemySpellBlocked(e,'role-summon'))return true;e.sum=(e.sum||0)+1;const sm=mkEnemy({name:pick(['Beschworener Schatten','Knochendiener','Irrlicht','Geisterhund']),tier:'normal',element:e.el,level:Math.max(1,e.L-2)});sm.max=sm.hp=Math.ceil(sm.max*.6);sm.summon=1;sm.role=null;c.en.push(sm);gCombat2EnemyHighlight(c,e,'reinforce','power',e.el,'Beschwörung',sm.name);clog(`✦ ${e.name} ruft ${sm.name} herbei!`);return true}
 if(e.role==='flieher'&&e.hp<e.max*.35&&Math.random()<.5){e.fled=1;e.hp=0;gCombat2EnemyHighlight(c,e,'escape',null,e.el,'Flucht',e.name);clog(`💨 ${e.name} ergreift die Flucht und verschwindet!`);return true}
 return false}
const ENVD={hafen:[['Fässer mit Lampenöl','feuer',[2,6],'burning',1],['Ladenetz','phys',[1,4],'slowed',0]],gosse:[['Morsches Gerüst','erde',[2,6],'stunned',1],['Fauliges Abwasser','natur',[1,6],'poisoned',0]],tiefe:[['Instabile Decke','erde',[3,6],'stunned',1],['Leuchtpilzsporen','natur',[1,6],'blinded',1]],hain:[['Dornengestrüpp','natur',[1,6],'bleeding',0],['Morscher Ast','phys',[2,6],'stunned',0]],gildenring:[['Marktstand','phys',[1,6],'slowed',1],['Gewürzsäcke','wind',[1,4],'blinded',1]],messing:[['Dampfventil','feuer',[2,6],'burning',0],['Kettenzug','phys',[2,8],'stunned',0]],arkanum:[['Instabiler Runenkreis','arkan',[2,8],null,1],['Bücherregal','phys',[1,8],'stunned',0]],tempel:[['Kerzenleuchter','feuer',[1,6],'burning',0],['Glockenseil','phys',[1,6],'stunned',0]],kronhuegel:[['Kronleuchter','phys',[2,8],'stunned',0],['Springbrunnen','frost',[1,4],'wet',1]],steinbezirk:[['Wasserfass','frost',[1,4],'wet',1],['Lose Pflastersteine','erde',[1,6],'slowed',0]]};
function envFor(hint){const g=s=>/öl|fackel|kerze|feuer|lampe|glut|ofen|pulver/.test(s)?['feuer','burning']:/wasser|brunnen|pfütze|regen|eis/.test(s)?['frost','wet']:/sand|staub|mehl|asche|rauch|gewürz/.test(s)?['wind','blinded']:/gift|abwasser|sumpf|sporen/.test(s)?['natur','poisoned']:/netz|seil|kette|schlamm|teppich/.test(s)?['phys','slowed']:['phys','stunned'];
 if(Array.isArray(hint)&&hint.length)return hint.slice(0,3).map(x=>{const n=String((x&&x.name)||x||'').slice(0,40),l=n.toLowerCase();const[el,cond]=g(l);return{n,el,cond,d:[2,6],all:/fass|fässer|leuchter|decke|öl|rauch|staub|mehl|gerüst|regal/.test(l)?1:0}}).filter(x=>x.n);
 return(ENVD[S.loc]||[]).map(([n,el,d,cond,all])=>({n,el,d,cond,all}))}
function useEnv(i){const c=C(),x=(c.env||[])[i];if(!x||x.used)return false;x.used=1;const t=target();const r=check(x.all?'Athletik':'Akrobatik',x.all?'STR':'GES',12+Math.floor(H().level/4));clog(`Umgebung – ${x.n}: ${r.txt}`);
 if(r.ok){const tg=x.all?alive():[t].filter(Boolean);for(const e of tg)hitEnemy(e,(dice(x.d[0],x.d[1])+Math.floor(H().level/2))*(x.all?.75:1)*(r.n===20?2:1),x.el,{src:x.n,cond:x.cond||undefined})}else clog('Es misslingt – der Moment ist vorbei.');return true}
function gCombat2Context(){const c=C(),b=globalThis.ValcrestInteractionBridge;if(!c?.g?.combat2||!b||c.charging)return null;return b.context(c.g.combat2,c.g,c.en,0);}
function gCombat2Action(action){const c=C(),b=globalThis.ValcrestInteractionBridge,ctx=gCombat2Context();if(!ctx||!b)return false;const r=b.execute(ctx,action);if(!r.ok){clog(gCombat2Reason(r.reason));return false;}const prior=c.g.combat2.objects;c.g.combat2=r.state;c.g.t=r.state.terrain;gCombat2Log(r.events);if(typeof spellcraftWardInteract==='function')spellcraftWardInteract(c,'friendly',r.events,prior);return true;}
function gCombat2Reason(reason){return ({outOfReach:'Das Objekt ist nicht erreichbar.',missingTarget:'Kein passendes Objekt vorhanden.',noReachableTarget:'Kein passendes Objekt erreichbar.',requiresWater:'Du benötigst Wasser.',blockedDestination:'Das Zielfeld ist blockiert.',blockedRoute:'Der Weg darf nicht versperrt werden.',insufficientActions:'Keine Aktion verfügbar.',noOil:'Das Fass enthält kein verfügbares Öl.'})[reason]||'Diese Aktion ist derzeit nicht möglich.';}
function gCombat2Buttons(options){return options.map(o=>'<button class="bt-item" data-a="combat2Act" data-v="'+esc(o.action.type)+'" data-id="'+esc(o.action.targetId)+'"><span>'+esc(o.objectName||o.name)+' ('+(o.x+1)+'/'+(o.y+1)+') – '+esc(o.label||globalThis.ValcrestInteractionBridge.labels[o.action.type])+'</span><span class="bt-cost">1 Aktion</span></button>').join('');}
function envRow(){const c=C();const ctx=gCombat2Context();if(ctx){const options=globalThis.ValcrestInteractionBridge.options(ctx);return '<div class="small mute" style="margin:10px 0 6px">Umgebung nutzen</div><div class="bt-list">'+(options.length?gCombat2Buttons(options):'<span class="small mute">Keine erreichbare Objektaktion.</span>')+'</div>';}const l=(c.env||[]).map((x,i)=>[x,i]).filter(([x])=>!x.used);if(!l.length)return'';return`<div class="small mute" style="margin:10px 0 6px">Umgebung nutzen</div><div class="row">${l.map(([x,i])=>`<button class="sm" data-a="envUse" data-i="${i}">${esc(x.n)} <span class="small mute">${x.all?'alle':'Ziel'}${x.cond?' · '+COND[x.cond]:''}</span></button>`).join('')}</div>`}
function parley(){const c=C();if(c.parleyR&&c.parleyR>=c.round){clog('Sie hören dir gerade nicht zu. Versuch es in der nächsten Runde.');return false}c.parleyR=c.round+1;const al=alive();const top=Math.max(...al.map(e=>({normal:0,elite:4,boss:10}[e.tier])));const hpR=al.reduce((a,e)=>a+e.hp/e.max,0)/al.length;const dc=Math.round(9+top+hpR*6-(c.en.length-al.length)*2);const h=H(),intim=md(rc11EffectiveStat(h,'STR'))>md(h.st.CHA);const r=check(intim?'Einschüchtern':'Überzeugen','CHA',dc);clog(`${intim?'Drohung':'Verhandlung'}: ${r.txt}`);
 if(r.ok){const names=al.map(e=>e.name).join(', ');const xp=Math.round(al.reduce((a,e)=>a+epGegner(e),0)*.5);gCombat2Remember(S.combat);krEnd(S.combat);shEnd(S.combat);S.combat=null;S.log.push({who:'sys',text:'Kampf durch Worte beendet: '+names+'.',chips:[]});gainXP(xp,S.log[S.log.length-1].chips);save();dm({kind:'parley',combatFinale:gCombat2Finale(c),text:names+(intim?' (eingeschüchtert, sie ziehen ab)':' (man einigt sich)')});return 'fled'}return true}
function surrender(){const c=C(),h=H();if(!c||U.busy)return;if(c.duel){duelEnd(false);return}if(nurWachen(c)){festnahme(false);return}const lost=Math.floor(h.cu*.3);h.cu-=lost;const names=alive().map(e=>e.name).join(', ');gCombat2Remember(S.combat);krEnd(S.combat);shEnd(S.combat);S.combat=null;{const ch=[];rivalKampf(c,false,ch);S.log.push({who:'sys',text:`Du ergibst dich. ${fm(lost)} verloren.`,chips:ch})}save();dm({kind:'surrender',combatFinale:gCombat2Finale(c),text:`${names}; abgenommen: ${fm(lost)}`})}
const INJ={rippe:['Gebrochene Rippe',{ac:-1,check:{Athletik:-2}},4],arm:['Verstauchter Arm',{wdmg:-1,check:{Fingerfertigkeit:-2}},3],kopf:['Gehirnerschütterung',{init:-2,check:{Wahrnehmung:-2,'Arkanes Wissen':-1}},3],bein:['Verletztes Bein',{init:-1,check:{Akrobatik:-2,Heimlichkeit:-1}},4],schnitt:['Tiefe Schnittwunde',{hp:-4},2],brand:['Verbrennungen',{hp:-3,check:{Auftreten:-1}},3]};
const SCARS=['Narbe über der Braue','Gezackte Narbe am Unterarm','Brandmal an der Schulter','Narbe quer über der Wange','Zerfurchte Narbe an der Seite','Fehlender Fingerknöchel','Bissnarbe am Handgelenk'];
function maybeInjure(p){const h=H();if(U.sim||Math.random()>p)return;h.inj=h.inj||[];const free=Object.keys(INJ).filter(k=>!h.inj.some(x=>x.k===k));if(!free.length)return;const k=pick(free);spellcraftInjuryAdd({k,d:INJ[k][2]});const t=`Verletzung: ${INJ[k][0]} (etwa ${INJ[k][2]} Tage; heilt beim Schlafen, im Kirchenbezirk sofort)`;if(S.combat)clog('⚕ '+t);else S.log.push({who:'sys',text:t});toast(INJ[k][0])}
function injTick(){const h=H();if(!h.inj||!h.inj.length)return;spellcraftAdvancePreflight();const keep=[];const med=1+rnd(20)+md(h.st.WEI)+(M().checks.Medizin||0)>=13,days=med?2:1;
 const meta=spellcraftArenaInstalled()&&S.spellcraft.worldHealth!==undefined?spellcraftWorldHealthStage('injury-tick',{inj:h.inj.map(x=>({...x,d:x.d-days})).filter(x=>x.d>0)},{days}):undefined;
 for(const x of h.inj){x.d-=days;if(x.d>0){keep.push(x);continue}let t=INJ[x.k][0]+' ist verheilt.';if(Math.random()<.35){h.scars=h.scars||[];const sc=pick(SCARS.filter(z=>!h.scars.includes(z)))||SCARS[0];h.scars.push(sc);t+=' Zurück bleibt: '+sc+' (Einschüchtern +1).'}S.log.push({who:'sys',text:t})}h.inj=keep;spellcraftWorldHealthCommit(meta)}
const TREAT=()=>200*(H().inj||[]).length*(1+Math.floor(H().level/5));

/* ============ Vertiefung: Wirtschaft ============ */
const MERCH={kronhuegel:['Madame Orsolya','hochnäsig',16,'schätzt gute Manieren'],arkanum:['Magister Fenwick','zerstreut',12,'liebt Fachsimpelei'],gildenring:['Händlerin Brisa','gerissen',15,'respektiert harte Verhandler'],hafen:['Käpt’n Rorik','launisch',13,'mag Seemannsgarn'],messing:['Werkmeisterin Tilde','nüchtern',14,'zählt nur Zahlen'],gosse:['Hehler Nix','misstrauisch',14,'stellt keine Fragen'],tempel:['Bruder Anselm','gütig',10,'gibt Gläubigen Nachlass'],steinbezirk:['Krämer Holm','freundlich',11,'plaudert gern'],hain:['Kräuterfrau Ysolde','eigen',12,'tauscht lieber als zu verkaufen'],tiefe:['Der Blinde Mott','unheimlich',15,'will Geheimnisse statt Münzen']};
const hag=d=>{const x=(S.haggle||{})[d];return x&&x.day===S.day?x:null};
const DMOD={kronhuegel:[1.2,'Kronhügel-Aufschlag'],gosse:[.85,'Gossenpreise'],tiefe:[1.15,'Tiefenaufschlag'],steinbezirk:[.95,'Bürgerpreise']};
function mktF(it){const d=IT[it.def],f=(S.story&&S.story.fronts)||{};let x=1;const dm=DMOD[S.loc];if(dm)x*=dm[0];
 if(S.loc==='hafen'&&(d.k==='trank'||d.k==='munition'))x*=.85;if(S.loc==='messing'&&d.k==='munition')x*=.85;
 if((d.tags.includes('Feuerwaffe')||/^kugel_|zahnrad/.test(it.def)||d.k==='juwel')&&(f.messing||0)>=1)x*=1+.08*f.messing;
 if(d.k==='waffe'&&(f.gilden||0)>=3)x*=1+.06*f.gilden;if((d.k==='foliant'||d.k==='fokus')&&(f.senat||0)>=1)x*=1+.05*f.senat;if(d.k==='trank'&&(f.kult||0)>=3)x*=1+.07*f.kult;return x}
function mktNotes(){const f=(S.story&&S.story.fronts)||{};const n=[];const dm=DMOD[S.loc];if(dm)n.push(dm[1]+' '+(dm[0]>1?'+':'−')+Math.round(Math.abs(dm[0]-1)*100)+' %');if(S.loc==='hafen')n.push('Tränke und Munition −15 %');if(S.loc==='messing')n.push('Munition −15 %');if((f.messing||0)>=1)n.push(`Hextech-Fieber: Kristallware +${8*f.messing} %`);if((f.gilden||0)>=3)n.push(`Gildenkrieg: Waffen +${6*f.gilden} %`);if((f.senat||0)>=1)n.push(`Magiesteuer: Folianten und Foki +${5*f.senat} %`);if((f.kult||0)>=3)n.push(`Angst vor dem Kult: Tränke +${7*f.kult} %`);if(floorF()>1)n.push(`Mindestpreise +${Math.round((floorF()-1)*100)} % durch Ereignisse`);return n.join(' · ')}
function merchLine(d){const mc=MERCH[d];if(!mc)return'';const hg=hag(d),mk=mktNotes();return`<div class="card" style="margin:0 0 10px"><div class="row" style="flex-wrap:nowrap;gap:10px">${avatar(mc[0],40)}<div style="flex:1"><b>${mc[0]}</b> <span class="small mute">· ${mc[1]} · ${mc[3]}</span>${hg?`<div class="small" style="color:${hg.pct<0?'var(--hex)':'var(--blood)'}">Heute für dich: Preise ${hg.pct>0?'+':'−'}${Math.abs(hg.pct)} %</div>`:''}${mk&&unl('handel')?`<div class="small mute">Marktlage: ${mk}</div>`:''}</div>${hg||!unl('handel')?'':'<button class="sm" data-a="haggle">Feilschen</button>'}</div></div>`}
function haggle(){const d=S.loc,mc=MERCH[d];if(!mc||hag(d))return;S.haggle=S.haggle||{};let dc=mc[2];if(mc[1]==='launisch')dc+=rnd(7)-3;if(mc[1]==='gütig'&&(S.rep['Kirche der Zwölf']||0)>=10)dc-=3;const sk=mc[1]==='hochnäsig'?'Etikette':(mc[1]==='misstrauisch'||mc[1]==='unheimlich')?'Einschüchtern':mc[1]==='zerstreut'?'Arkanes Wissen':'Überzeugen';const r=check(sk,SK[sk],dc-profLv('Händler'));const pct=r.n===20?-25:r.ok?-10-Math.min(10,Math.floor((r.tot-dc)/2)*2):r.n===1?20:10;S.haggle[d]={day:S.day,pct};advMin(15);S.log.push({who:'roll',text:`Feilschen bei ${mc[0]}: ${r.txt} → Preise ${pct>0?'+':'−'}${Math.abs(pct)} % für heute`,ok:r.ok});toast(`Feilschen: Preise ${pct>0?'+':'−'}${Math.abs(pct)} %`)}
const RCPX=[
 ['Schmied',3,'langschwert',{erz:2,ess_feuer:2},'Glutstahl-Klinge',{el:'feuer',rf:2}],['Schmied',4,'hammer',{erz:3,ess_blitz:2},'Donnerhammer',{el:'blitz',rf:2}],['Schmied',5,'kettenhemd',{erz:4,ess_frost:2,splitter:1},'Reifpanzer',{rf:2,ench:1}],
 ['Alchemist',2,'grheiltrank',{kraeuter:2,ess_licht:1},'Sonnentau-Elixier',{n:2}],['Alchemist',3,'feuerbombe',{kraeuter:1,ess_feuer:2},'Drachenatem-Phiole',{n:3}],['Alchemist',4,'giftphiole',{kraeuter:2,ess_schatten:1,ess_natur:1},'Witwenkuss',{n:3}],
 ['Koch',2,'feuersuppe',{kraeuter:2,ess_wind:1},'Sturmbrühe',{n:2}],['Juwelier',4,'ring',{edelstein:2,ess_arkan:1},'Sternring',{rf:3}],
 ['Hextech-Feinmechaniker',3,'kugel_blitz',{teile:1,ess_blitz:1,ess_feuer:1},'Plasmakugeln',{n:3}],['Hextech-Feinmechaniker',6,'revolver',{teile:5,splitter:1,ess_blitz:2},'Sturmrevolver',{el:'blitz',rf:3}],
 ['Schneider',3,'umhang',{stoff:2,ess_schatten:2},'Nachtschattenmantel',{rf:2,ench:1}],['Schneider',2,'guerteltasche',{leder:2,stoff:2,staub:1},'Gürteltaschen nähen',{}],['Runenschreiber',3,'runenstein',{edelstein:1,tinte:2,ess_arkan:1},'Resonanzstein',{rf:2}],['Kräuterkundiger',2,'heiltrank',{kraeuter:3},'Waldmeister-Trank',{n:3}]
].map(([p,l,out,mats,nm,x],i)=>({id:'x'+i,p,l,out,mats,nm,x,hid:1}));
function expModal(){const h=H(),ps=Object.keys(h.profs).filter(profHere);if(!ps.length)return '<h2>Experimentieren</h2><p>Kein passender Werkplatz.</p><button data-a="close">Schließen</button>';if(!ps.includes(U.expP))U.expP=ps[0];const sel=U.expM||(U.expM=[]),mats=Object.entries(h.mats).filter(([k,n])=>n>0&&MATS[k]),known=RCPX.filter(r=>r.p===U.expP&&(h.rcpx||[]).includes(r.id)).length,all=RCPX.filter(r=>r.p===U.expP).length;return `<h2>Experimentieren</h2><p class="small mute">Wähle 2–3 verschiedene Materialien. Je eines wird verbraucht; Dauer: 60 Minuten.</p><div class="vc-shop-filters">${ps.map(p=>`<button aria-pressed="${p===U.expP}" data-a="expProf" data-v="${esc(p)}">${esc(p)}</button>`).join('')}</div><p>${esc(U.expP)} · ${known}/${all} Geheimrezepte entdeckt</p><div class="vc-material-bar"><i style="width:${all?known/all*100:0}%"></i></div><h3>Mischung (${sel.length}/3)</h3><div class="grid2">${Array.from({length:3},(_,i)=>`<div class="card small">${sel[i]?esc(MATS[sel[i]])+' ×1':'Freier Materialplatz'}</div>`).join('')}</div><h3>Materialvorrat</h3><div class="vc-material-grid">${mats.map(([k,n])=>`<button class="opt" aria-pressed="${sel.includes(k)}" data-a="expMat" data-v="${esc(k)}" ${sel.length>=3&&!sel.includes(k)?'disabled':''}>${ico(k,matCol(k),24)} <span>${esc(MATS[k])} ×${n}${sel.includes(k)?' · ausgewählt':''}</span></button>`).join('')||'<p class="mute">Keine Materialien.</p>'}</div><div class="row"><button class="pri" data-a="expTry" ${sel.length>=2&&sel.length<=3&&sel.every(k=>h.mats[k]>0)?'':'disabled'}>Experiment starten</button><button data-a="close">Abbrechen</button></div>`}
function expTry(){const h=H(),p=U.expP,sel=U.expM||[];if(!p||!h.profs[p]||!PROF[p]||!profHere(p)||S.combat||U.busy||sel.length<2||sel.length>3||new Set(sel).size!==sel.length||!sel.every(k=>Object.hasOwn(MATS,k)))return;if(!sel.every(k=>(h.mats[k]||0)>0)){toast('Dir fehlen Materialien.');return}
 for(const k of sel)h.mats[k]--;advMin(60);const ch=[];h.rcpx=h.rcpx||[];
 if(['Runenschreiber','Juwelier'].includes(p)){const sk=Object.keys(SENCH).find(k=>!(h.sench||[]).includes(k)&&Object.keys(SENCH[k][3]).length===sel.length&&sel.every(x=>SENCH[k][3][x]));if(sk&&profLv(p)>=3){senchLearn(sk,'Experiment');profXP(p,25,ch);U.craftLog={ok:true,t:`Die Materialien verschmelzen zu einer Formel: geheime Verzauberung „${SENCH[sk][0]}“!`+(ch.length?' '+ch.map(x=>x[0]).join(' · '):'')};U.expM=[];closeModal();save();render();return}if(sk){U.craftLog={ok:false,t:`Die Mischung flackert seltsam auf – hier steckt eine geheime Verzauberung, doch dir fehlt noch Übung (${p} Stufe 3).`};profXP(p,4,ch);U.expM=[];closeModal();save();render();return}}
 const hit=RCPX.find(r=>r.p===p&&!h.rcpx.includes(r.id)&&Object.keys(r.mats).length===sel.length&&sel.every(k=>r.mats[k]));let t;const discovered=!!hit&&profLv(p)>=hit.l-1;
 if(hit&&profLv(p)>=hit.l-1){h.rcpx.push(hit.id);profXP(p,20,ch);t=`Entdeckung! Du hast das Geheimrezept „${hit.nm}“ gefunden.`}
 else if(hit){t=`Fast … doch für diese Mischung fehlt dir noch Erfahrung (${p} Stufe ${hit.l-1}).`;profXP(p,4,ch)}
 else{profXP(p,4,ch);t='Nichts Brauchbares entsteht.';const near=RCPX.filter(r=>r.p===p&&!h.rcpx.includes(r.id));if(near.length&&Math.random()<.45){const r=pick(near);t+=` Aber du ahnst: ${MATS[pick(Object.keys(r.mats))]} könnte der Schlüssel zu etwas Besonderem sein.`}}
 U.craftLog={ok:discovered,t:t+(ch.length?' '+ch.map(x=>x[0]).join(' · '):'')};U.expM=[];closeModal();save();render()}
function rcpFragment(ch){const h=H();h.rcpx=h.rcpx||[];const pool=RCPX.filter(r=>h.profs[r.p]&&!h.rcpx.includes(r.id));if(!pool.length)return;const r=pick(pool);h.rcpx.push(r.id);ch.push(['Rezeptfragment: '+r.nm,1])}
function nameModal(){const it=S.inv.items.find(i=>i.uid===U.namePend);if(!it)return'';return`<h2>Ein Meisterstück!</h2><p>Unter deinen Händen ist etwas Außergewöhnliches entstanden: ${esc(IT[it.def].n)} von höchster Güte${it.ench!=null?', mit der Verzauberung „'+ENCH[it.ench][0]+'“':''}. Gib ihm einen Namen, unter dem man es in Valcrest kennen wird.</p><input id="mname" maxlength="30" placeholder="z. B. Morgenröte" style="width:100%"><div class="row" style="margin-top:10px"><button class="pri" data-a="nameMaster">Benennen</button></div>`}
const ORDN=['Witwe Harlan','Leutnant Kessel','Bäcker Ombrecht','Magistra Lune','Kapitänin Dray','die Zwillinge Fenn','Gräfin Vell','Bruder Tamas','Wirt Gorm'];
function ordersDay(){const h=H();S.orders=(S.orders||[]).filter(o=>{if(S.day>o.due){S.log.push({who:'sys',text:`${o.who} hat vergeblich auf ${o.n}× ${IT[o.def].n} gewartet.`});S.rep['Bürgerschaft']=clamp((S.rep['Bürgerschaft']||0)-1,-100,100);return false}return true});
 for(const p of Object.keys(h.profs)){if(!(S.unl||{}).werkstatt||S.orders.length>=3||S.orders.some(o=>o.p===p)||Math.random()>.45)continue;const pool=RCP.filter(r=>r.p===p&&!r.hid&&IT[r.out]&&r.l<=profLv(p));if(!pool.length)continue;const r=pick(pool),n=['munition','trank'].includes(IT[r.out].k)?2:1;S.orders.push({id:uid(),p,def:r.out,n,due:S.day+4+rnd(3),cu:nice(IT[r.out].v*50*n*1.8+profLv(p)*100),who:pick(ORDN)})}}
function ordersCard(){const os=Array.isArray(S.orders)?S.orders:[];const valid=os.filter(o=>o&&IT[o.def]&&Number.isInteger(o.n)&&o.n>0&&Number.isFinite(o.cu)&&o.cu>=0);return `<h3 style="margin-top:16px">Kundenaufträge (${valid.length})</h3><div class="grid2 vc-craft-grid">${valid.map(o=>{const items=S.inv.items.filter(i=>i.def===o.def).sort((a,b)=>(a.placed?1:0)-(b.placed?1:0)),have=items.length,ready=have>=o.n,missing=Math.max(0,o.n-have),days=o.due-S.day,recipe=RCP.find(r=>r.out===o.def&&r.p===o.p&&vcRecipeKnown(r)),master=ready&&items.slice(0,o.n).some(i=>i.master);return `<div class="card vc-recipe"><div class="row" style="flex-wrap:nowrap">${ico(o.def,'var(--hex)',36)}<div><b>${esc(IT[o.def].n)} ×${o.n}</b><div class="small mute">Auftraggeber: ${esc(o.who)} · ${esc(o.p)}</div></div></div><div class="small">Frist: Tag ${o.due} · ${days<0?'Frist überschritten':days===0?'heute fällig':'noch '+days+' Tage'}</div><div class="vc-material-bar"><i style="width:${Math.min(100,have/o.n*100)}%"></i></div><div class="small">${Math.min(have,o.n)}/${o.n} vorhanden · ${missing?'fehlen '+missing:'lieferbereit'}</div><div class="row"><span class="chip">Grundlohn: ${fm(o.cu)}</span>${master?`<span class="chip">Mit Meisterstück: ${fm(Math.round(o.cu*1.5))}</span>`:''}</div><div class="small mute">+15 Berufs-EP · Ruf bei der Bürgerschaft</div><div class="row">${recipe?`<button data-a="vcRecipe" data-r="${esc(recipe.id)}">Rezept ansehen</button>`:''}<button class="sm ${ready?'pri':''}" data-a="orderDo" data-id="${esc(o.id)}" ${ready?'':'disabled'}>Liefern</button></div></div>`}).join('')||'<p class="small mute">Keine offenen Kundenaufträge.</p>'}</div>`}

/* ============ Vertiefung: Fraktionen und Beziehungen ============ */
const RANKS=[10,30,60,85];
const rankOf=f=>{const v=(S.rep||{})[f]||0;return RANKS.filter(t=>v>=t).length};
const RTITLE={Krone:['Bittsteller','Höfling','Kronvertrauter','Hofrat'],Akademie:['Hörer','Adept','Magister','Erzmagister'],'Silberne Lanze':['Knappe','Lanzenträger','Ritter','Banneret'],Schattenhand:['Laufbursche','Finger','Schatten','Meisterdieb'],'Händlerbund':['Kunde','Partner','Teilhaber','Handelsherr'],Messinggilde:['Lehrling','Geselle','Meister','Großmeister'],Druidenkreis:['Gast','Hüter','Eichensprecher','Erzdruide'],'Kult der Tiefe':['Lauscher','Eingeweihter','Träumer','Stimme des Schläfers'],'Kirche der Zwölf':['Gläubiger','Laienbruder','Diakon','Prälat'],'Bürgerschaft':['Nachbar','Bürger','Ratsmann','Volksheld'],Senat:['Antragsteller','Klient','Vertrauter','Senator ehrenhalber']};
const RPERK={Krone:[[{check:{Etikette:1}},'Etikette +1'],[{check:{'Überzeugen':1}},'Überzeugen +1'],[{goldPct:10},'+10 % Gold'],[{xpPct:5},'+5 % Erfahrung']],Akademie:[[{check:{'Arkanes Wissen':1}},'Arkanes Wissen +1'],[{mana:3},'+3 max. Mana'],[{spellDmg:1},'+1 Zauberschaden'],[{runeSlot:1},'+1 Runenplatz']],'Silberne Lanze':[[{check:{Athletik:1}},'Athletik +1'],[{ac:1},'+1 RK'],[{hp:5},'+5 max. LP'],[{wdmg:1},'+1 Waffenschaden']],Schattenhand:[[{check:{Gassenwissen:1}},'Gassenwissen +1'],[{check:{Fingerfertigkeit:2}},'Fingerfertigkeit +2'],[{wantedDecay:2},'Fahndung sinkt schneller'],[{lootLuck:10},'+10 % Beute']],'Händlerbund':[[{check:{'Überzeugen':1}},'Überzeugen +1'],[{trade:5},'Handel +5 %'],[{trade:5},'Handel +5 %'],[{goldPct:10},'+10 % Gold']],Messinggilde:[[{check:{Nachforschung:1}},'Nachforschung +1'],[{throwPct:10},'Wurfwaffen +10 %'],[{init:1},'+1 Initiative'],[{elPct:{blitz:15}},'+15 % Blitzschaden']],Druidenkreis:[[{check:{Natur:1}},'Natur +1'],[{gatherBonus:1},'Mehr beim Sammeln'],[{regen:1},'Regeneration 1'],[{elPct:{natur:20}},'+20 % Naturschaden']],'Kult der Tiefe':[[{check:{Einblick:1}},'Einblick +1'],[{elPct:{leere:10}},'+10 % Leereschaden'],[{echoPow:.1},'Echo-Zauber stärker'],[{elPct:{leere:25}},'+25 % Leereschaden']],'Kirche der Zwölf':[[{check:{Religion:1}},'Religion +1'],[{heal:1},'+1 Heilung'],[{save:1},'+1 Rettungswürfe'],[{elPct:{licht:20}},'+20 % Lichtschaden']],'Bürgerschaft':[[{check:{Gassenwissen:1}},'Gassenwissen +1'],[{workPct:10},'+10 % Lohn'],[{check:{Auftreten:1}},'Auftreten +1'],[{hp:5},'+5 max. LP']],Senat:[[{check:{Etikette:1}},'Etikette +1'],[{wantedDecay:2},'Fahndung sinkt schneller'],[{check:{'Überzeugen':2}},'Überzeugen +2'],[{goldPct:10},'+10 % Gold']]};
function rankTick(){S.ranks=S.ranks||{};for(const f of FACTIONS){const r=rankOf(f),o=S.ranks[f]||0;if(r===o)continue;S.ranks[f]=r;if(r>o){const t=`Aufstieg: Du bist jetzt ${RTITLE[f][r-1]} – ${f}. Vorteil: ${RPERK[f][r-1][1]}.`;S.log.push({who:'sys',text:t,relic:1});toast(RTITLE[f][r-1]);S.memory.push(t);if(r===3&&['Akademie','Schattenhand','Messinggilde'].includes(f))senchLearn(null,'Geheimwissen der '+f)}else S.log.push({who:'sys',text:`Dein Ansehen bei ${f} sinkt: ${r?RTITLE[f][r-1]:'kein Rang mehr'}.`})}}
function ranksCard(){const ls=FACTIONS.filter(f=>(S.rep[f]||0)>0);if(!ls.length)return'';return`<div class="card"><h3>Ränge</h3><p class="small mute" data-kurz style="margin:0 0 8px">Aufstieg bei Ruf 10, 30, 60 und 85, jedes Mal mit dauerhaftem Vorteil.</p>${ls.map(f=>{const r=rankOf(f),nx=RANKS[r];return`<div class="small" style="margin-bottom:6px"><b>${f}</b>: ${r?RTITLE[f][r-1]:'noch kein Rang'}${r?' <span class="mute">('+RPERK[f].slice(0,r).map(x=>x[1]).join(', ')+')</span>':''}${nx?`<br><span class="mute">Nächster Rang „${RTITLE[f][r]}“ ab ${nx}: ${RPERK[f][r][1]}</span>`:''}</div>`}).join('')}</div>`}
const GIFTK={waffe:'Waffen',ruestung:'Rüstzeug',trank:'Tränke',juwel:'Juwelen',foliant:'Bücher',werkzeug:'Werkzeug und Kram',fokus:'Magisches',munition:'Munition'};
const hashS=s=>{let x=7;for(const ch of String(s))x=(x*31+ch.charCodeAt(0))>>>0;return x};
const UST={leinen:'schlichtes Leinen',seide:'edle Seide',spitze:'zarte Spitze',leder:'verwegene Bänder und Leder',samt:'dunkler Samt und Gothic-Spitze'};
Object.assign(IT,{unter_leinen:{n:'Leinenunterkleid',ab:'Lei',k:'unter',st:'leinen',sh:[[0,0]],tags:['Untergewand'],v:4},unter_seide:{n:'Seidenunterkleid',ab:'Sei',k:'unter',st:'seide',sh:[[0,0]],tags:['Untergewand'],v:60},unter_spitze:{n:'Spitzenmieder',ab:'Spi',k:'unter',st:'spitze',sh:[[0,0]],tags:['Untergewand'],v:45},unter_leder:{n:'Lederkorsage',ab:'Lkr',k:'unter',st:'leder',sh:[[0,0]],tags:['Untergewand'],v:30},unter_samt:{n:'Samtunterkleid',ab:'Sam',k:'unter',st:'samt',sh:[[0,0]],tags:['Untergewand'],v:50}});
const UWX=[['lavendel','Lavendel-Rüschenmieder','spitze',40],['gothic_schwarz','Schwarzes Spitzenset','samt',45],['nachtblau','Nachtblaues Rüschenmieder','spitze',40],['schwarz_gold','Schwarz-goldenes Seidenkleid','seide',80],['weinrot','Weinrotes Bänderset','leder',35],['elfenbein_gold','Elfenbein-Goldgewand','seide',90],['schwarzer_neckholder','Schwarzer Neckholder mit Strümpfen','leder',40]];
UWX.push(['weisse_rueschen','Weißes Rüschenset','spitze',45],['standard_schwarz_gold','Schwarz-goldenes Schleiergewand','seide',85],['rotes_samtherz','Rotes Samtherz','samt',55],['marineblau_blumenborte','Marineblaues Set mit Blumenborte','leinen',30],['indigo_schnuerung','Indigo-Schnürset','leder',40],['weisse_pfotenversion','Weißes Pfotenset mit Strümpfen','spitze',50],['schwarzer_katzen_cutout','Schwarzes Katzenset mit Strümpfen','leder',50],['riemchen','Schwarzes Riemchenset','leder',45],['standard','Hemdchen und Höschen','leinen',6,'char_unterwaesche',1],['crop','Schwarzes Bustier mit Shorts','leinen',12,'char_basis',1]);
for(const r of UWX)if(r[4]===undefined&&r.length<7)r[6]='w';
UWX.push(['schwarze_spitze','Schwarzes Spitzen-Neckholderset','spitze',50,undefined,0,'w'],['silber_riemen','Silberner Riemenslip','leder',40,undefined,0,'m'],['roter_damast','Roter Damastslip','seide',50,undefined,0,'m'],['schwarz_doppelbund','Schwarzer Doppelbund-Slip','leinen',15,undefined,0,'m'],['netzhemd','Schwarzes Netzhemd mit Shorts','spitze',45,undefined,0,'m'],['gladiator','Gladiatoren-Lederschurz','leder',60,undefined,0,'m'],['schwarzer_lendenschurz','Schwarzer Lendenschurz','samt',30,undefined,0,'m']);
UWX.push(['elfenbein_satin','Elfenbeinfarbenes Satinset','seide',60,undefined,0,'w'],['saphir_schwarz_silber','Schwarz-silbernes Saphirgewand','seide',85,undefined,0,'w'],['amethyst_violett_gold','Violett-goldenes Amethystgewand','seide',90,undefined,0,'w'],['elfenbein_rueschenkorsage','Elfenbeinfarbene Rüschenkorsage','spitze',55,undefined,0,'w'],['schnallengewand_schwarz','Schwarzes Schnallengewand','leder',50,undefined,0,'w'],['elfenbein_gold_mondsichel','Elfenbein-Gold mit Mondsicheln','seide',90,undefined,0,'w']);
for(const[k,n,st,v,uwk,jf,g]of UWX)IT['uw_'+k]={n,ab:n.slice(0,3),k:'unter',st,uw:k,uwk,jf,g,sh:[[0,0]],tags:['Untergewand'],v};IT.unter_leinen.uwk='char_unterwaesche';IT.unter_leinen.jf=1;IT.uw_standard.uwk='char_uw_standard';IT.uw_crop.uwk='char_uw_crop';Object.assign(IT.unter_seide,{uwk:'char_uw_schwarz_gold'});Object.assign(IT.unter_spitze,{uwk:'char_uw_weisse_rueschen'});Object.assign(IT.unter_leder,{uwk:'char_uw_riemchen'});Object.assign(IT.unter_samt,{uwk:'char_uw_rotes_samtherz'});/*UWDUP*/for(const k of['unter_seide','unter_spitze','unter_leder','unter_samt'])IT[k].g='m';
const UNTERLOC={kronhuegel:['uw_schwarze_spitze','uw_roter_damast','uw_netzhemd','uw_standard_schwarz_gold','uw_rotes_samtherz','uw_schwarz_gold','uw_elfenbein_gold'],gildenring:['uw_schwarze_spitze','uw_netzhemd','uw_schwarz_doppelbund','uw_weisse_rueschen','uw_weisse_pfotenversion','uw_marineblau_blumenborte','uw_lavendel','uw_nachtblau','uw_gothic_schwarz'],hafen:['uw_gladiator','uw_silber_riemen','uw_indigo_schnuerung','uw_marineblau_blumenborte','uw_weinrot','uw_schwarzer_neckholder'],gosse:['uw_schwarzer_lendenschurz','uw_silber_riemen','uw_schwarzer_katzen_cutout','uw_riemchen','uw_schwarzer_neckholder','uw_gothic_schwarz'],steinbezirk:['uw_schwarz_doppelbund','uw_gladiator','uw_lavendel','uw_weinrot','uw_crop']};
const isUnter=i=>IT[i.def]&&IT[i.def].k==='unter';const isClothing=i=>!!IT[i.def]&&['unter','fest'].includes(IT[i.def].k);const vcShopKind=i=>isClothing(i)?'kleidung':IT[i.def].k;const uwLook=d=>{const l=lookOf();return l<2||!d.uw||bodyG()!=='w'||!!uwFigurePair(d,'w').front};const uwFits=i=>!IT[i.def].g||IT[i.def].g===bodyG();/*UWS*/// Kaufbar: nur uw_-Typen mit eigenem Bild, passend zum Körper; für weibliche Körper entfällt uw_standard (gleich dem Grund-Leinenunterkleid).
const uwShopable=k=>{const d=IT[k];if(!d||d.k!=='unter')return true;if(!k.startsWith('uw_'))return false;let g='';try{g=bodyG()}catch(_){}if(g==='w'&&k==='uw_standard')return false;try{if(!uwLook(d))return false}catch(_){}return!d.g||!g||d.g===g};/*U1*//*U2*/const UW_GONE={uw_dunkler_wickelrock:['Dunkles Wickelgewand',55]};const UW_MERGE={unter_seide:'uw_schwarz_gold',unter_spitze:'uw_weisse_rueschen',unter_leder:'uw_riemchen',unter_samt:'uw_rotes_samtherz'};function uwMerge(){if(!S||!S.inv||!S.hero)return;let w;try{w=bodyG()==='w'}catch(e){return}if(!w)return;const fix=a=>{const out=[];for(const i of a){if(i.def==='uw_standard'){if(S.uwSel===i.uid)S.uwSel=null;continue}if(UW_MERGE[i.def])i.def=UW_MERGE[i.def];out.push(i)}return out};S.inv.items=fix(S.inv.items);for(const d of Object.keys(S.shops||{}))if(Array.isArray(S.shops[d]))S.shops[d]=fix(S.shops[d])}
function uwPurge(){if(!S||!S.inv)return 0;ornatUmwandeln();try{uwMerge()}catch(e){}let n=0;const keep=[];for(const i of S.inv.items){const g=UW_GONE[i.def];if(g){n+=Math.round(g[1]*50*.4*[1,2,4,8,16][i.rar||0]);if(S.uwSel===i.uid)S.uwSel=null}else keep.push(i)}
 /*UWD*/// Doppelte Unterwäsche (z. B. nach der Zusammenlegung alter Typen) auf ein Stück je Typ reduzieren; getragenes oder seltenstes bleibt, Kaufpreis-Anteil zurück.
 const seen=new Map(),keep2=[];for(const i of keep){if(!(IT[i.def]&&IT[i.def].k==='unter')){keep2.push(i);continue}const o=seen.get(i.def);if(!o){seen.set(i.def,i);keep2.push(i);continue}
  const better=o.uid!==S.uwSel&&(i.uid===S.uwSel||(i.rar||0)>(o.rar||0)||(!o.base&&i.base)),drop=better?o:i;if(better){keep2[keep2.indexOf(o)]=i;seen.set(i.def,i)}if(!drop.dev)n+=Math.round((IT[drop.def].v||0)*50*.4*[1,2,4,8,16][drop.rar||0]);if(S.uwSel===drop.uid)S.uwSel=null}
 keep.length=0;keep.push(...keep2);
 if(keep.length!==S.inv.items.length){S.inv.items=keep;if(S.hero)S.hero.cu=(S.hero.cu||0)+n;(S.uwRefund=S.uwRefund||[]).push(n)}for(const d of Object.keys(S.shops||{}))if(Array.isArray(S.shops[d]))S.shops[d]=S.shops[d].filter(i=>!UW_GONE[i.def]);return n}
function uwBase(){if(!S||!S.inv)return null;uwPurge();let b=S.inv.items.find(i=>i.def==='unter_leinen'&&i.base)||S.inv.items.find(i=>i.def==='unter_leinen');if(!b){b=makeItem('unter_leinen',0);b.placed=false;b.curseRolled=1;S.inv.items.push(b)}b.base=1;return b}
const wornUnter=()=>{if(!S||!S.inv)return null;const w=S.uwSel&&S.uwSel!=='std'&&S.inv.items.find(i=>i.uid===S.uwSel&&isUnter(i)&&uwFits(i));if(w)return w;const b=uwBase();S.uwSel=b.uid;return b};
function npcUnterTaste(n){const k=Object.keys(UST),x=hashS(n+'#u');const a=k[x%k.length];let b=k[(x>>5)%k.length];if(b===a)b=k[(k.indexOf(a)+2)%k.length];return[a,b]}
/*C8*/function intimMod(n){const o=S.npcs[n];if(!S.mature||!o||o.minor)return{d:0,t:'keine Wirkung'};const u=wornUnter(),t=npcUnterTaste(n);if(!u)return{d:0,t:'ohne Untergewand'};if(!garVisible())return{d:0,t:'Untergewand nicht wahrnehmbar'};const st=IT[u.def].st;return st===t[0]?{d:-1,t:'Untergewand trifft den Geschmack'}:st===t[1]?{d:1,t:'Untergewand missfällt'}:{d:0,t:'Untergewand neutral'}}
function npcTaste(n){const k=Object.keys(GIFTK),x=hashS(n);const a=k[x%k.length];let b=k[(x>>4)%k.length];if(b===a)b=k[(k.indexOf(a)+3)%k.length];return[a,b]}
const giftKind=it=>{const k=IT[it.def].k;return k==='schild'?'ruestung':GIFTK[k]?k:'werkzeug'};
function giftModal(){const n=S.talk&&S.talk.n,v=n&&S.npcs[n];if(!v)return'';const tg=npcTaste(n);const its=S.inv.items.filter(i=>!(IT[i.def].curse&&!i.pure));const done=v.gday===S.day;
 return`<h2>Geschenk für ${esc(n)}</h2><p class="small mute">${v.knowT?'Mag: '+GIFTK[tg[0]]+' · mag nicht: '+GIFTK[tg[1]]+'.':'Was '+esc(n.split(' ')[0])+' mag, findest du durch Schenken heraus.'}${done?' Heute hast du schon etwas geschenkt.':''}</p><div class="opts">${its.map(i=>`<button class="opt" data-a="giftGive" data-u="${i.uid}" ${done?'disabled':''}><span class="row" style="flex-wrap:nowrap">${ico(i.def,itemColor(i),24)}<span style="color:${RAR[i.rar][1]}">${esc(itemName(i))}<br><span class="small mute">${GIFTK[giftKind(i)]}</span></span></span></button>`).join('')||'<p class="mute">Du hast nichts zum Verschenken.</p>'}<button class="ghost" data-a="close">Abbrechen</button></div>`}
function memAdd(n,t){const v=S.npcs[n];if(!v)return;v.mem=v.mem||[];if(v.mem.some(x=>x.replace(/ \(Tag \d+\)$/,'')===t))return;v.mem.push(t+' (Tag '+S.day+')');if(v.mem.length>8)v.mem.shift()}
function jealCheck(n){const v=S.npcs[n];if(!v||v.rel<30)return;for(const[k,o]of Object.entries(S.npcs)){if(k===n||o.jeal||(S.comp&&S.comp.n===n&&!o.rom))continue;const cares=o.rom||(o.rel>=60&&hashS(k)%3===0);if(cares&&Math.random()<(o.rom?.5:.25)){o.jeal={of:n,d:S.day};S.log.push({who:'sys',text:`${k} hat bemerkt, wie nah du ${n} stehst – und schweigt auffällig.`})}}}
function jealDay(){for(const[k,o]of Object.entries(S.npcs||{}))if(o.jeal){o.rel=clamp(o.rel-1,-100,100);if(S.day-o.jeal.d>7)delete o.jeal}}
const tkN=()=>S.talk&&S.talk.n;
function npcPick(){
 const witnesses=npcKnowledgeWitnesses();
 const keep=new Set([...(S.recentNpcs||[]).slice(0,5),tkN(),S.comp&&S.comp.n,S.rival&&S.rival.name].filter(Boolean));
 const all=Object.entries(S.npcs);
 for(const [name,npc] of all)if(npc.rom||npc.jeal)keep.add(name);
 const known=new Map(all);
 const picked=[...witnesses].filter(name=>known.has(name)).map(name=>[name,known.get(name)]);
 picked.push(...all.filter(([name])=>!witnesses.has(name)&&keep.has(name)));
 for(const entry of all.slice().reverse()){
  if(picked.length>=6)break;
  if(!witnesses.has(entry[0])&&!keep.has(entry[0]))picked.push(entry);
 }
 return picked.slice(0,9)
}
const npcExtra=(n,v,full)=>{const t=npcTaste(n),ut=npcUnterTaste(n);return`${full||v.rom?`; Geschmack: mag ${GIFTK[t[0]]}, mag nicht ${GIFTK[t[1]]}${S.mature&&(v.rom||v.rel>=40)?`; heimliche Vorliebe beim Untergewand: ${UST[ut[0]]}, nicht ${UST[ut[1]]} (nur andeuten)`:''}`:''}${npcKnowledgeWitnesses().has(n)&&Array.isArray(v.mem)&&v.mem.length?'; gemeinsam erlebt: '+v.mem.slice(full?-2:-1).join(' / '):''}${v.jeal?'; EIFERSÜCHTIG auf '+v.jeal.of+' (zeigt es, spricht es irgendwann an)':''}`};

/* ============ Vertiefung: Magie ============ */
const SPM=[[0,''],[10,'Geübt'],[30,'Vertraut'],[75,'Meisterhaft'],[150,'Vollendet'],[255,'Gemeistert']];
const spellRank=sp=>sp&&sp.core&&S&&S.hero?coreRank(sp.core):0;
function spellUse(sp){const o=S.spells.find(x=>x.id===sp.id)||sp;const a=spellRank(o);o.uses=(o.uses||0)+1;const b=spellRank(o);if(b>a){const t=`${o.name}: Meisterschaft „${SPM[b][1]}“`;if(S.combat)clog('✦ '+t);toast(t)}}
const spellMastTxt=sp=>{const r=spellRank(sp),u=coreXP(sp.core),nx=r===4&&!coreIsCore(sp.core)?null:SPM[r+1];return`Kernlevel ${coreLv(sp.core)}/${coreCap(sp.core)} · ${r?'<b style="color:var(--gold)">'+SPM[r][1]+'</b> ':''}${!nx?'höchste Meisterschaft':u>=nx[0]?'bereit für die Meisterprüfung (Rang V)':`${u}/${nx[0]} Kern-XP bis ${r===4?'zur Meisterprüfung':`„${nx[1]}“`}`}. Je Rang +5 % Wirkung; ab Vertraut −1 Mana, ab Meisterhaft +1 Würfel, Vollendet −1 Mana, Gemeistert +1 Würfel.`};
const echoLv=e=>{const x=((H().echoXp)||{})[e]||0;return x>=40?3:x>=12?2:1};
const echoProg=e=>{const x=((H().echoXp)||{})[e]||0,l=echoLv(e);return l>=3?'voll erwacht':`${x}/${l===1?12:40} Siege bis Stufe ${l===1?'II':'III'}`};
const SEAS=[['Frühling',{natur:10,wind:5}],['Sommer',{feuer:10,licht:5}],['Herbst',{schatten:10,blut:5}],['Winter',{frost:15,feuer:-5}]];
const WX={klar:['Klar','☀️',{licht:10}],bewoelkt:['Bewölkt','☁️',{}],regen:['Regen','🌧️',{blitz:20,feuer:-15}],gewitter:['Gewitter','⛈️',{blitz:35,wind:10}],nebel:['Nebel','🌫️',{schatten:20,licht:-10}],schnee:['Schnee','❄️',{frost:25,feuer:-10}],hitze:['Hitze','🔥',{feuer:25,frost:-20}],sturm:['Sturm','🌪️',{wind:30}]};
/* Drawn weather signs in the gold of the frames; a clear sky shows the moon from 20 to 6 o'clock. */
const WXB={klar:'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',mond:'<path d="M19.5 14.6A8.2 8.2 0 0 1 9.4 4.5a8.2 8.2 0 1 0 10.1 10.1z"/><path d="M16.5 4.2v3.4M14.8 5.9h3.4"/>',
 bewoelkt:'<path d="M7 18.5a4 4 0 0 1-.4-8 5.6 5.6 0 0 1 10.8-.9 4.5 4.5 0 0 1-.4 8.9z"/>',regen:'<path d="M7 14.5a4 4 0 0 1-.4-8A5.6 5.6 0 0 1 17.400 5.600a4.500 4.500 0 0 1-.4 8.900zM8.500 17.500l-1 3M12.500 17.500l-1 3M16.500 17.500l-1 3"/>',gewitter:'<path d="M7 14.500a4 4 0 0 1-.4-8A5.600 5.600 0 0 1 17.400 5.600a4.500 4.500 0 0 1-.4 8.900M12.800 11l-3 5h4l-2.500 5"/>',
 nebel:'<path d="M4 8h11M18 8h2M3 12h3M9 12h12M5 16h10M18 16h1"/>',schnee:'<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9.500 4.500L12 7l2.500-2.500M9.500 19.500L12 17l2.500 2.500"/>',hitze:'<path d="M12 21a6 6 0 0 1-6-6c0-4 3.500-5.500 4-11 3 1.500 4.500 4 4.500 6.500 1-.5 1.500-1.500 1.500-2.500 1.500 2 2 4 2 7a6 6 0 0 1-6 6z"/>',sturm:'<path d="M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2.300 2.300 0 1 1-2.300 2.300"/>',tiefe:'<path d="M3 20c0-9 4-15 9-15s9 6 9 15zM8.500 20c0-5 1.500-8 3.500-8s3.500 3 3.500 8"/>'};
function wxBild(){const h=Math.floor(S.min/60)%24,k=S.loc==='tiefe'?'tiefe':WX[S.wx]?S.wx:'klar';return`<svg class="vc-wx" viewBox="0 0 24 24" aria-hidden="true">${WXB[k==='klar'&&(h<6||h>=20)?'mond':k]}</svg>`}
const WXP=[{klar:3,regen:4,bewoelkt:3,nebel:2,gewitter:2,sturm:1},{klar:5,hitze:4,gewitter:2,bewoelkt:2},{regen:4,nebel:4,sturm:3,bewoelkt:3,klar:1},{schnee:5,nebel:2,sturm:2,klar:2,bewoelkt:2}];
const season=()=>Math.floor((Math.floor((S.day-1)/30)%12)/3);
function wxRoll(){const w=WXP[season()];let t=Object.values(w).reduce((a,b)=>a+b,0)*Math.random();for(const k in w){t-=w[k];if(t<=0)return k}return'klar'}
function wxPct(){const o={};if(!S||S.loc==='tiefe')return o;const add=x=>{for(const k in x)o[k]=(o[k]||0)+x[k]};add(SEAS[season()][1]);const exposure=S.combat?.g?.combat2?.weather;if(!exposure||exposure.exposed)add((WX[exposure?.weather||S.wx]||WX.klar)[2]);return o}
const wxMul=el=>1+((wxPct()[el]||0)/200);
const wxTxt=()=>S.loc==='tiefe'?'unter der Erde spürt man kein Wetter':`${(WX[S.wx]||WX.klar)[0]}, ${SEAS[season()][0]}`;
const wxEff=()=>Object.entries(wxPct()).filter(([,v])=>v).map(([k,v])=>`${EL[k][0]} ${v>0?'+':''}${v} %`).join(', ');
function wxCard(){return`<div class="card"><h3>${wxBild()} Wetter und Jahreszeit</h3><p class="small" style="margin:0">${esc(wxTxt())}.${wxEff()?' Elementschaden (für dich, Gegner halb so stark): '+wxEff()+'.':''}</p></div>`}

/* ============ Geheime Verzauberungen ============ */
const SENCH={
 raumfalte:['Raumfalte','Faltet Raum in den Stoff: Rucksack +1 Zeile.',{bag:{r:1}},{splitter:1,ess_leere:1,tinte:2},'Raum'],
 taschenwelt:['Taschenwelt','Eine kleine Welt im Futter: Rucksack +1 Spalte.',{bag:{c:1}},{splitter:2,ess_leere:2,edelstein:1},'Raum'],
 glutbund:['Glutbund','Brennen verursacht doppelten Schaden; Wind auf brennende Gegner +50 % Schaden.',{dot:{burning:100},combo:{windfeuer:50}},{ess_feuer:2,ess_wind:1,tinte:1},'Kombination'],
 splitterkuss:['Splitterkuss','Zerschmettern (Erde oder Wucht auf Gefrorene) +100 % Schaden.',{combo:{shatter:100}},{ess_frost:2,ess_erde:1,tinte:1},'Kombination'],
 sturmruf:['Sturmruf','Nass + Blitz +75 % Schaden.',{combo:{nassblitz:75}},{ess_blitz:2,ess_frost:1,tinte:1},'Kombination'],
 aderlass:['Aderlass','Bluten doppelt so stark; Fluch + Blut heilt doppelt.',{dot:{bleeding:100},combo:{blutfluch:100}},{ess_blut:2,ess_schatten:1,tinte:1},'Kombination'],
 witwenhauch:['Witwenhauch','Gift verursacht doppelten Schaden und hält 1 Runde länger.',{dot:{poisoned:100},condDur:1},{ess_natur:2,ess_schatten:1,kraeuter:2},'Effekt'],
 zwielicht:['Zwielicht','Licht- und Schattenschaden +25 %.',{elPct:{licht:25,schatten:25}},{ess_licht:2,ess_schatten:2},'Effekt'],
 kettenresonanz:['Kettenresonanz','+10 % Elementschaden auf alles für jedes aktive Element-Set (ab 2 Teilen).',{setRes:10},{splitter:1,edelstein:1,ess_arkan:2},'Kombination'],
 fusionsherz:['Fusionsherz','Fusionskerne +30 % Wirkung, Echo-Zauber stärker.',{fusPct:30,echoPow:.15},{ess_arkan:2,splitter:1,ess_blitz:1},'Kombination'],
 seelenhunger:['Seelenhunger','Jeder Kill: +2 Mana und 2 LP.',{killMana:2,soul:1},{ess_leere:1,ess_blut:1,splitter:1},'Effekt'],
 gluecksfaden:['Glücksfaden','+15 % Beute, +10 % Gold, Echos fallen häufiger.',{lootLuck:15,goldPct:10,echo:1.25},{edelstein:2,stoff:1,ess_licht:1},'Effekt']};
const senchHere=()=>S.loc==='arkanum'||(S.loc===homeLoc()&&!!(S.home&&S.home.upg.werkbank))||(!!H().profs.Runenschreiber&&profHere('Runenschreiber'));
const senchCost=it=>500*(1+it.rar);
function senchLearn(k,src){const h=H();h.sench=h.sench||[];if(!k){const free=Object.keys(SENCH).filter(x=>!h.sench.includes(x));if(!free.length)return null;k=pick(free)}if(h.sench.includes(k))return null;h.sench.push(k);const t=`Geheime Verzauberung entschlüsselt: „${SENCH[k][0]}“ – ${SENCH[k][1]}${src?' ('+src+')':''}`;S.log.push({who:'sys',text:t,relic:1});toast('✦ '+SENCH[k][0]);return k}
function senchFx(m){m.combo=m.combo||{};m.dot=m.dot||{};let br=0,bc=0,setRes=0;for(const it of S.inv.items){if(!it.placed||!it.sench||!SENCH[it.sench])continue;const fx=SENCH[it.sench][2];if(fx.combo)for(const k in fx.combo)m.combo[k]=(m.combo[k]||0)+fx.combo[k];if(fx.dot)for(const k in fx.dot)m.dot[k]=(m.dot[k]||0)+fx.dot[k];if(fx.bag){br+=fx.bag.r||0;bc+=fx.bag.c||0}if(fx.setRes)setRes+=fx.setRes;addFx(m,fx,SENCH[it.sench][0])}
 if(setRes){const n=Object.values(m.sets||{}).filter(v=>v>=2).length;if(n)for(const e of EL11)m.elPct[e]=(m.elPct[e]||0)+setRes*n}m.sBag=[Math.min(2,br),Math.min(2,bc)]}
function senchModal(){const h=H(),it=S.inv.items.find(i=>i.uid===U.sel),k=h.sench||[],here=senchHere();
 return`<h2>✦ Geheime Verzauberungen</h2>${mehrDazu('Formeln findest du bei Elite- und Bossgegnern, durch Experimente als Runenschreiber oder Juwelier (passende Materialien), mit hohen Rängen in Akademie und Schattenhand oder in der Geschichte.')}<p class="small mute" data-kurz>Höchstens eine je Gegenstand, sie wirkt im Rucksack. Anbringen: Arkanum, eigene Werkbank oder als Runenschreiber am Werkplatz.</p><p class="small">${k.length}/${Object.keys(SENCH).length} bekannt${it?' · Ziel: <b>'+esc(itemName(it))+'</b>':' · wähle im Rucksack zuerst einen Gegenstand'}</p><div class="opts">${Object.entries(SENCH).map(([id,e])=>{const kn=k.includes(id);if(!kn)return`<div class="card small mute" style="opacity:.6">??? · ${e[4]} · Experiment-Hinweis: ${Object.keys(e[3]).length} Materialien</div>`;const ok=here&&it&&!S.combat&&!U.busy&&hasMats(e[3])&&h.cu>=senchCost(it);const missing=Object.entries(e[3]).filter(([k,n])=>(h.mats[k]||0)<n).map(([k,n])=>esc(MATS[k])+' ×'+(n-(h.mats[k]||0)));return`<button class="opt" data-a="senchApply" data-v="${id}" ${ok?'':'disabled'}><span><b style="color:#ffd28a">${e[0]}</b> <span class="small mute">· ${e[4]}</span><br><span class="small">${e[1]}</span><br><span class="small mute">${matsTxt(e[3])}${it?' · '+fm(senchCost(it)):''}</span><span class="small mute" style="display:block">${[!here?'Werkplatz fehlt':'',!it?'Kein Ziel gewählt':'',missing.length?'Fehlen: '+missing.join(', '):'',it&&h.cu<senchCost(it)?'Nicht genug Kupfer':'',it&&it.sench?'Ersetzt vorhandene Verzauberung':''].filter(Boolean).join(' · ')||'Voraussetzungen erfüllt'}</span></span></button>`}).join('')}</div><div class="row" style="margin-top:10px"><button class="ghost" data-a="close">Schließen</button></div>`}
const senchLine=it=>it.sench&&SENCH[it.sench]?`<p class="small" style="color:#ffd28a;margin:0 0 8px">✦ Geheim: <b>${SENCH[it.sench][0]}</b> – ${SENCH[it.sench][1]}</p>`:'';

/* ============ Charakteransicht ============ */
const CHARK={basis:'Unterkleidung',leder:'Leder',jaeger:'Jägerleder',schatten:'Schattenleder',kette:'Kettenrüstung',platte:'Plattenrüstung',heilig:'Heiliger Wappenrock',mantel:'Klingenmantel',robe_n:'Novizenrobe',robe_a:'Adeptenrobe',robe_m:'Meisterrobe',kampfmagier:'Kampfmagier-Harnisch',erzmagier:'Erzmagier-Ornat',silberornat:'Schwarzes Silberornat'};
function armorKey(d){if(/^IX-B\d{2}$/.test(d))return 'rc11_'+d.slice(3).toLowerCase();if(/^robe_.*_([nam])$/.test(d))return'robe_'+d.slice(-1);if(d==='robe'||d==='novizengewand')return'robe_n';if(d==='silberornat')return d;if(d.startsWith('kampfmagier'))return'kampfmagier';if(d.startsWith('erzmagier'))return'erzmagier';return{flickenwams:'leder',lederwams:'leder',gambeson:'leder',jaegerleder:'jaeger',schattenleder:'schatten',kettenhemd:'kette',brigantine:'kette',schuppenpanzer:'platte',plattenpanzer:'platte',wappenrock:'heilig',priesterornat:'heilig',klingenmantel:'mantel'}[d]||'leder'}
// Visual selection only; combat armor calculation remains unchanged.
function visualArmor(items){return (items||[]).filter(i=>i.placed&&IT[i.def]?.k==='ruestung').sort((a,b)=>{const ar=Number(!!IT[a.def].rc11),br=Number(!!IT[b.def].rc11);return br-ar||(ar&&br?(b.rar||0)-(a.rar||0):0)||((IT[b.def].ac||0)+(b.bonus?.ac||0))-((IT[a.def].ac||0)+(a.bonus?.ac||0))||String(a.uid).localeCompare(String(b.uid));})[0];}
const wornArmor=()=>visualArmor(S.inv.items);
function armorLabel(key){return CHARK[key]||(/^rc11_b\d{2}$/.test(key)?IT['IX-'+key.slice(5).toUpperCase()]?.n:null)||key;}
function armorImageKey(a,g,look=1,back=false,reif=!!S?.mature){const key=a?armorKey(a.def):'basis',suffix=look>1?String(look):'';const school=a&&/^robe_[a-z]+_[nam]$/.test(a.def)?a.def:null;const resolve=k=>{const front='char_'+k+'_'+g+suffix,exact='char_'+k+(back?'_back':'')+'_'+g+suffix;return IMGS.has(exact)&&(!back||IMGS.has(front))?exact:null};if(a?.schnitt===1&&reif&&typeof schnittBild==='function'){const s=schnittBild(a.def,g+suffix);if(s)return resolve(s)}if(school&&IMGS.has('char_'+school+'_'+g+suffix))return resolve(school);return resolve(key);}
function armorImage(a,g,back=false){const k=armorImageKey(a,g,lookOf(),back);return k?imgPath(k):null;}
const bodyG=()=>{const s=S.settings||{};return s.body||(H().gender==='w'?'w':'m')};
function figSlots(){const pl=S.inv.items.filter(i=>i.placed),k=i=>IT[i.def].k,t=i=>IT[i.def].tags||[];return[['Rüstung',[wornArmor()].filter(Boolean)],['Waffen',weaponsInBag().slice(0,2)],['Schild',pl.filter(i=>k(i)==='schild').slice(0,1)],['Umhang',pl.filter(i=>t(i).includes('Umhang')).slice(0,1)],['Fokus',pl.filter(i=>k(i)==='fokus').slice(0,2)],['Schmuck',pl.filter(i=>/ring|amulett|talisman|eulenfeder/.test(i.def)).slice(0,3)]]}
function figSvg(key,col){const robe=/robe|erzmagier/.test(key);return`<svg viewBox="0 0 200 300" style="width:100%;height:100%"><circle cx="100" cy="48" r="26" fill="#c9b49a"/><rect x="88" y="70" width="24" height="14" fill="#c9b49a"/><path d="M60 88 Q100 76 140 88 L150 170 L50 170 Z" fill="${key==='basis'?'#d8cbb4':col}"/><rect x="34" y="92" width="18" height="86" rx="9" fill="${key==='basis'?'#c9b49a':col}"/><rect x="148" y="92" width="18" height="86" rx="9" fill="${key==='basis'?'#c9b49a':col}"/>${robe?`<path d="M52 168 L148 168 L160 290 L40 290 Z" fill="${col}"/>`:`<rect x="62" y="168" width="34" height="118" rx="10" fill="${key==='basis'?'#c9b49a':'#3a3226'}"/><rect x="104" y="168" width="34" height="118" rx="10" fill="${key==='basis'?'#c9b49a':'#3a3226'}"/><rect x="58" y="160" width="84" height="${key==='basis'?22:30}" rx="6" fill="${key==='basis'?'#d8cbb4':col}"/>`}</svg>`}
/*A1*/const imgExact=k=>{const l=lookOf();const kk=l>1?k+l:k;return IMGS.has(kk)?imgPath(kk):null};
function figBackFail(k){U.figBack=false;U.figBackBad=k;render()}
function uwFigurePair(wd,g){const keys=wd?[wd.uwk,wd.uw&&'char_uw_'+wd.uw,'char_unter_'+wd.st]:['char_unterwaesche'];for(const k of keys){if(!k)continue;const front=imgExact(k+'_'+g);if(front)return{front,back:imgExact(k+'_back_'+g)}}return{front:null,back:null}}
function uwBackUrl(wd,g){return uwFigurePair(wd,g).back}
/*F1*/const GARCTXN={court:'Hof',harbour:'Hafen',academy:'Akademie',temple:'Tempel',guild:'Gilde',funeral:'Trauer',folk:'Volksfest'};
const figGarOwn=()=>S.inv.items.filter(i=>IT[i.def]&&IT[i.def].gar);
const figGarWorn=()=>{const u=(H().gard||{}).outer;return u?S.inv.items.find(i=>i.uid===u&&IT[i.def].gar):null};
const garNo=it=>String(IT[it.def].gar).slice(-2);
function figFestHtml(g){const own=figGarOwn(),w=figGarWorn(),cur=w||own.find(i=>i.uid===U.garPick)||own[0];if(!cur)return'';const key='char_gar_'+garNo(cur)+'_'+g, suffix=lookOf()>1?String(lookOf()):'',front=IMGS.has(key+suffix)?imgPath(key+suffix):null,bkey='char_gar_'+garNo(cur)+'_back_'+g+suffix,back=front&&IMGS.has(bkey)&&U.figBackBad!==imgPath(bkey)?imgPath(bkey):null,img=U.figBack&&back?back:front,mod=GAR[IT[cur.def].gar].mod;
 return`<div class="figstage" style="${imgUrl('bezirk_'+S.loc)?`background-image:linear-gradient(#0008,#000c),url('${imgUrl('bezirk_'+S.loc)}')`:''}">${back?`<button class="figturn${U.figBack?' on':''}" data-a="figBack" aria-pressed="${!!U.figBack}" aria-label="${U.figBack?'Vorderansicht':'Rückansicht'}">↻</button>`:''}${img?`<img src="${esc(img)}" alt="${esc(IT[cur.def].n)}"${U.figBack&&back?` onerror="figBackFail(this.getAttribute('src'))"`:''}>`:`<div class="figsvg">${figSvg('basis',w?'#c9a54a':'#555')}</div><div class="small mute" style="position:absolute;bottom:6px;left:0;right:0;text-align:center">Bild folgt: ${key+suffix}</div>`}</div>
 <div class="row" style="flex-wrap:nowrap;gap:6px;margin:8px 0;align-items:center">${own.length>1?'<button class="sm ghost" data-a="garCyc" data-v="-1" aria-label="Vorheriges Festgewand">◀</button>':''}<span class="small" style="flex:1;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(IT[cur.def].n)} <span class="mute">(${own.indexOf(cur)+1}/${own.length})</span></span>${own.length>1?'<button class="sm ghost" data-a="garCyc" data-v="1" aria-label="Nächstes Festgewand">▶</button>':''}</div>
 <div class="row" style="justify-content:center;margin-bottom:6px"><button class="sm ${w?'':'pri'}" data-a="garPut" data-u="${cur.uid}" ${S.combat?'disabled':''}>${w?'Ablegen':'Anziehen'}</button></div>
 <div class="small" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:4px" aria-label="Wirkung nach Anlass">${Object.entries(mod).map(([c,v])=>`<span class="chip${v>0?' good':v<0?' bad':''}">${GARCTXN[c]} ${v>0?'+'+v:v}</span>`).join('')}</div>`}
function figurView(){const h=H(),g=bodyG(),bare=U.figBare;const a=wornArmor();const key=bare||!a?'basis':armorKey(a.def);const wu=wornUnter();const wd=wu&&IT[wu.def];const uwAllowed=wd&&(g==='m'||S.mature||wd.jf),uwPair=uwFigurePair(uwAllowed?wd:null,g),uwImg=uwPair.front;const uw0=imgExact('char_unterwaesche_'+g);const uwOwn=S.inv.items.filter(i=>isUnter(i)&&uwFits(i));let back=bare?uwPair.back:(a?armorImage(a,g,true):null);if(back&&U.figBackBad===back)back=null;/* without a back image the front is shown, but the chosen view is kept for the next piece */const img=bare?(U.figBack&&back?back:(uwImg||uw0)):a?(U.figBack&&back?back:armorImage(a,g)):(uwImg||imgExact('char_basis_'+g)||uw0);const bg=imgUrl('bezirk_'+S.loc);
 return`<div class="card"><div class="row" style="justify-content:space-between"><h3 style="margin:0">${esc(h.name)}</h3><div class="row"><button class="sm ${bare||U.figFest?'':'on'}" data-a="figBare" data-v="0">Ausgerüstet</button><button class="sm ${bare&&!U.figFest?'on':''}" data-a="figBare" data-v="1">Unterkleidung</button>${figGarOwn().length?`<button class="sm ${U.figFest?'on':''}" data-a="figFest">Festkleidung</button>`:''}</div></div>
 <div class="figwrap"><div class="vc-figure-preview">${U.figFest&&figGarOwn().length?figFestHtml(g):`<div class="figstage" style="${bg?`background-image:linear-gradient(#0008,#000c),url('${bg}')`:''}">${back?`<button class="figturn${U.figBack?' on':''}" data-a="figBack" aria-pressed="${U.figBack?'true':'false'}" title="${U.figBack?'Vorderansicht':'Rückansicht'}"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 15c14-8 34-8 42 3 7 10 1 25-15 27l-14 .5"/><path class="hd" d="M27 35.5 13 45.7l14 10.2z"/></svg><span class="srt">${U.figBack?'Vorderansicht':'Rückansicht'}</span></button>`:''}${img?`<img src="${img}" alt="${esc(armorLabel(key))}"${U.figBack&&back&&img===back?` onerror="figBackFail(this.getAttribute('src'))"`:''}>`:`<div class="figsvg">${figSvg(key,a&&!bare?itemColor(a):'#888')}</div><div class="small mute" style="position:absolute;bottom:6px;left:0;right:0;text-align:center">Bild folgt: char_${key}_${g}</div>`}</div>
 ${uwOwn.length?`<div class="row vc-uw-cycle" style="flex-wrap:nowrap;gap:6px;margin:8px 0;align-items:center"><button class="sm ghost" data-a="uwCyc" data-v="-1" aria-label="Vorheriges Untergewand">◀</button><span class="small" style="flex:1;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${wu?esc(IT[wu.def].n):''} <span class="mute">(${wu?uwOwn.indexOf(wu)+1:1}/${uwOwn.length})</span></span><button class="sm ghost" data-a="uwCyc" data-v="1" aria-label="Nächstes Untergewand">▶</button></div>`:''}`}</div><div class="figslots">${figSlots().map(([n,its])=>`<div class="fslot${its.length?'':' vc-empty-equip'}"><div class="small mute">${n}</div>${its.length?its.map(i=>`<div class="row" style="flex-wrap:nowrap;gap:6px">${ico(i.def,itemColor(i),22)}<span class="small" style="color:${RAR[i.rar][1]}">${esc(itemName(i))}</span></div>`).join(''):'<span class="small mute">—</span>'}</div>`).join('')}</div></div>
 <p class="small mute" style="margin:8px 0 0">${U.figFest&&figGarOwn().length?'Festkleidung':bare?'Unterkleidung':esc(armorLabel(key))+(typeof schnittAn==='function'&&schnittAn(a)?' · Schleier-Schnitt':'')}${(h.inj||[]).length?' · Verletzt: '+h.inj.map(x=>INJ[x.k][0]).join(', '):''}${(h.scars||[]).length?' · Narben: '+h.scars.join(', '):''}. Ausgerüstet ist, was im Rucksack liegt.</p></div>`}

/* ============ Nebenhandlungen und Begegnungen ============ */
/* Akt der Welt: Die Hauptgeschichte öffnet ihn; wer ihr weit voraus ist, bekommt ihn wie bisher über die Stufe. */
const actNo=()=>{const a=STY().arc,L=H().level,k=Math.min(2,a.act||0),lvl=ARCS[H().origin]?.acts?.[k]?.lvl||1;/* Ist der nächste Akt noch gesperrt, bleibt die Welt im alten: Die Nebengeschichten sollen genau dann spielbar sein. */return Math.max(L>=10?3:L>=8?2:1,(a.n||0)>0||(a.act||0)>2?3:k&&L<lvl?k:k+1)};
const realHalloween=()=>{const d=new Date();return(d.getMonth()===9&&d.getDate()===31)||(d.getMonth()===10&&d.getDate()===1)};
const nightHour=(a,b)=>{const m=Math.round(S.min??420)%1440;return m>=a*60&&m<b*60};
const crimeWord=()=>S.mature?'Vergewaltiger':'Männer, die sich an Schutzlosen schwer vergangen haben';
function addRep(f,v){S.rep[f]=clamp((S.rep[f]||0)+v,-100,100)}
function conseqAdd(t,tage){const st=STY();st.conseq.push({id:'c'+(++st.cid),t,due:S.day+tage})}
const EVQ={

 /* ---- Dark Romance (nur 18+-Modus) ---- */
 maskenball:{n:'Der Maskenball der Nachtrosen',cond:()=>drOk(3)&&S.loc==='kronhuegel'&&nightHour(20,24)&&Math.random()<.2,
  goal:'Das Geheimnis der maskierten Gestalt lüften und entscheiden, was aus ihr wird',
  intro:()=>`${DRX} Auf dem Maskenball des Hauses Drakemoor tanzt eine maskierte Gestalt (erwachsen, Geschlecht passend zu bisherigen Romanzen des Helden, sonst frei; gib ihr einen Namen) ungewöhnlich nah mit dem Helden: Samt, Kerzenwachs, ein Messer im Strumpfband. Sie ist eine bezahlte Klinge und soll heute Nacht einen Gast töten – und sie wählt den Helden als Ablenkung, Komplizen oder Versuchung. Knisternde Gefahr, Wortgefechte, ein Kuss auf dem dunklen Balkon. Ablauf: (1) Tanz und Anziehung, (2) der Held bemerkt die Klinge, (3) Entscheidung vor Mitternacht.`,
  ends:{verschont:['Die Klinge verschont das Ziel – aus Liebe zum Helden',ch=>{addRep('Krone',3);S.flags.nachtrose=1;ch.push(['Eine heimliche Geliebte, ein heimlicher Geliebter mit Klingen',1]);conseqAdd('Die Auftraggeber der maskierten Klinge wollen wissen, warum der Mord ausblieb.',6)}],
   verraten:['Der Wache übergeben',ch=>{addRep('Krone',10);H().cu+=800;ch.push(['+'+fm(800),1]);conseqAdd('Aus dem Kerker kommt ein Brief mit Wachssiegel: „Ich vergesse nicht.“',8)}],
   komplize:['Gemeinsam getötet, gemeinsam geflohen',ch=>{addRep('Krone',-10);addRep('Schattenhand',10);addKorr(3);S.wanted=(S.wanted||0)+10;ch.push(['Fahndung +10',0])}]}},
 nachtfuerst:{n:'Der Kuss des Nachtfürsten',cond:()=>drOk(4)&&['steinbezirk','kronhuegel','tempel'].includes(S.loc)&&(nightHour(22,24)||nightHour(0,4))&&Math.random()<.15,
  goal:'Der Einladung der uralten Vampirgestalt folgen – oder ihr widerstehen',
  intro:()=>`${DRX} Eine Einladung mit schwarzem Siegel führt in einen Salon voller Spiegel ohne Spiegelbilder. Dort wartet eine uralte Vampirgestalt (Graf oder Gräfin, Jahrhunderte alt, kultiviert, traurig und gefährlich; passend zu bisherigen Romanzen des Helden). Sie bietet einen Blutbund an: Nächte voller Macht, Musik und Verlangen – und eine Sehnsucht, die nie ganz vergeht. Spannung zwischen Hingabe und Selbstbehauptung. Der Held entscheidet frei; nichts geschieht gegen seinen Willen. Verknüpfe es mit der Vampir-Nebenhandlung, falls bekannt.`,
  ends:{blutbund:['Der Blutbund wurde geschlossen',ch=>{addKorr(6);S.flags.blutbund=1;addMat('ess_blut',3,ch);ch.push(['Blutbund: nachts stärker, Sonne brennt',0])}],
   widerstanden:['Der Versuchung widerstanden',ch=>{gainXP(80,ch);S.flags.nachtfuerst='respekt';ch.push(['Der Nachtfürst respektiert dich',1])}],
   gepfaehlt:['Den Nachtfürsten vernichtet',ch=>{addRep('Kirche der Zwölf',10);const it=makeItem('juwel',3);S.inv.items.push(it);autoPlace(it);ch.push(['Blutjuwel: '+itemName(it),1]);conseqAdd('Die Brut des Nachtfürsten sucht den Mörder ihres Herrn.',7)}]}},
 sturmkraehe:{n:'Eine Nacht auf der Sturmkrähe',cond:()=>drOk(3)&&S.loc==='hafen'&&(nightHour(18,24)||nightHour(0,2))&&Math.random()<.18,
  goal:'Eine Nacht mit der Schmugglerkapitänin – und was danach kommt',
  intro:()=>`${DRX} Am Kai liegt die Sturmkrähe, ein schnelles Schmugglerschiff. Ihr Kapitän oder ihre Kapitänin (erwachsen, verwegen, gesucht von der Krone, mit Narben und Humor; passend zu bisherigen Romanzen des Helden) lädt den Helden auf ein Glas Rum in die Kajüte ein. Laternenlicht, Seemannsgarn, Herausforderungen beim Messerwerfen und Würfeln, Nähe. Am Morgen will die Hafenwache das Schiff stürmen – der Held weiß es vorher.`,
  ends:{gewarnt:['Gewarnt und mitgesegelt bis zur Hafenmündung',ch=>{addRep('Krone',-5);const it=makeItem(pick(['dolch','juwel']),2);S.inv.items.push(it);autoPlace(it);ch.push(['Abschiedsgeschenk: '+itemName(it),1]);S.flags.sturmkraehe='liebe'}],
   ausgeliefert:['An die Hafenwache verraten',ch=>{addRep('Krone',8);const g=1200+H().level*100;H().cu+=g;ch.push(['+'+fm(g),1]);conseqAdd('Eine Flaschenpost: „Wir sehen uns auf See wieder.“',10)}],
   abschied:['Ein Kuss, ein Abschied',()=>{S.flags.sturmkraehe='abschied'}]}},
 klingenregen:{n:'Klingen im Regen',cond:()=>drOk(5)&&S.rival&&rivAdult()&&!S.flags.klingenregen&&['regen','gewitter','sturm'].includes(S.wx)&&Math.random()<.25,
  goal:'Mit dem Rivalen abrechnen – mit Klingen oder anders',
  intro:()=>`${DRX} Im strömenden Regen stellt ${S.rival.name} (${S.rival.role}) den Helden in einer leeren Gasse. Ein Kampf aus Stolz – doch zwischen Hieben, Atemzügen und nassen Haaren kippt der Hass in etwas anderes. Feinde zu Liebenden: nur wenn beide erwachsen sind und der Held es will; sonst bleibt es ein ehrlicher, harter Zweikampf ohne Romantik. Kein Kampf über das Kampfsystem, erzähle ihn.`,
  ends:{liebende:['Aus Feinden wurden Liebende',ch=>{const r=S.rival.name;const o=S.npcs[r];if(o&&rivAdult()){o.rel=Math.max(o.rel,45);o.rom=1;delete o.rival}S.rival=null;S.flags.klingenregen=1;ch.push(['Romanze mit '+r,1])}],
   unversoehnlich:['Feinde bis zum Ende',ch=>{S.flags.klingenregen=1;gainXP(50,ch)}]}},
 spiegelfluestern:{n:'Das Flüstern hinter dem Spiegel',cond:()=>drOk(5)&&(S.loc==='tiefe'||S.loc===O().home)&&nightHour(0,5)&&Math.random()<.12,
  goal:'Der verführerischen Stimme aus der Leere widerstehen oder einen Pakt schließen',
  intro:()=>`${DRX} Im Spiegel oder in Träumen erscheint ein Wesen aus der Leere – schön, wechselnd in Gestalt, warm wie Fieber. Es kennt die geheimsten Wünsche des Helden und bietet sie an: Macht, Nähe, Vergessen. Es ist ein Diener des Schläfers (des verbannten 13. Gottes), was es nicht verrät. Unheimliche Verführung, Ringen mit sich selbst; abblenden, wenn es zu nah wird. Der Held kann es bannen (Religion, Arkanes Wissen), überlisten oder einen Pakt eingehen.`,
  ends:{pakt:['Ein Pakt mit der Leere',ch=>{addKorr(10);addMat('ess_leere',3,ch);addMat('splitter',1,ch);S.flags.leerenpakt=1;conseqAdd('Die Stimme fordert ihren Preis.',6)}],
   gebannt:['Die Stimme gebannt',ch=>{addRep('Kirche der Zwölf',5);gainXP(80,ch)}],
   ueberlistet:['Die Stimme überlistet',ch=>{gainXP(120,ch);S.flags.leerenname=1;ch.push(['Du kennst nun einen wahren Namen aus der Leere',1])}]}},
 kerzenwachs:{n:'Der Brief im Kerzenwachs',cond:()=>drOk(3)&&['gildenring','kronhuegel'].includes(S.loc)&&nightHour(17,23)&&Math.random()<.15,
  goal:'Die heimliche Liebschaft einer verheirateten Person aus dem Adel oder der Gilde – Liebe, Erpressung oder Abstand',
  intro:()=>`${DRX} Ein parfümierter Brief, versiegelt mit rotem Kerzenwachs: Eine verheiratete, mächtige Person aus Adel oder Gilde (erwachsen, einsam, klug; passend zu bisherigen Romanzen des Helden) bittet um ein heimliches Treffen im Gewächshaus. Leidenschaft, Heimlichkeit, verbotene Briefe – und ein eifersüchtiger Ehepartner, der Spione hat. Wer die Affäre kennt, hat Macht über beide.`,
  ends:{affaere:['Eine heimliche Affäre',ch=>{H().cu+=600;ch.push(['+'+fm(600)+' (Geschenke)',1]);conseqAdd('Ein Spion des betrogenen Ehepartners hat euch gesehen.',5)}],
   erpresst:['Die Liebschaft als Druckmittel benutzt',ch=>{const g=2000+H().level*150;H().cu+=g;ch.push(['+'+fm(g),1]);addRep('Bürgerschaft',-5);addKorr(2)}],
   abgelehnt:['Höflich abgelehnt',()=>{}]}},
 meer:{n:'Gesang im Morgennebel',rep:30,cond:()=>S.loc==='hafen'&&S.wx==='nebel'&&nightHour(5,8),
  goal:'Den Meerjungfrauen im Hafennebel begegnen',
  intro:()=>`Bei Sonnenaufgang liegt dichter Nebel über dem Hafen. Zwischen den Pfählen eines alten Stegs singen Meerjungfrauen – silbrige Haut, Augen wie Perlmutt, Stimmen, die nach Salz und Erinnerung klingen. Sie sind neugierig, scheu und gefährlich, wenn man sie bedroht. Sie wissen etwas über die Fische ohne Augen und das Gewitter unter dem Hafenbecken. Fischer wollen sie fangen, weil ihre Tränen als Perlen verkauft werden.`,
  ends:{freundschaft:['Freundschaft mit dem Meervolk',ch=>{addMat('ess_frost',2,ch);const it=makeItem('juwel',2);S.inv.items.push(it);autoPlace(it);ch.push(['Meerperle: '+itemName(it),1]);addRep('Druidenkreis',3)}],
   gefangen:['Eine Meerjungfrau gefangen und verkauft',ch=>{H().cu+=2000+H().level*200;ch.push(['+'+fm(2000+H().level*200),1]);addKorr(5);S.flags.meerfluch=1;conseqAdd('Das Meervolk rächt sich: Netze reißen, Boote kentern, ein Fischer sucht den Helden.',4)}],
   verpasst:['Der Nebel lichtet sich',()=>{}]}},
 kopflos:{n:'Der Kopflose Reiter',cond:()=>realHalloween()&&['gosse','steinbezirk'].includes(S.loc)&&nightHour(0,3),
  goal:'Herausfinden, wer der Kopflose Reiter ist, und über sein Schicksal entscheiden',
  intro:()=>`Um ein Uhr nachts donnern Hufe durch ${DIST[S.loc].n}: Ein kopfloser Reiter auf einem schwarzen Ross mit glühenden Nüstern jagt durch die Gassen und richtet vor Zeugen einen stadtbekannten Mörder hin. Er verschont Unschuldige. Ablauf über mehrere Szenen: (1) Der Held sieht die Hinrichtung. (2) Die Kirche der Zwölf (ein Prälat) bittet ihn bald darauf eindringlich, den „Dämon“ zu vernichten, gegen hohe Belohnung. (3) Recherche mit Proben, Zeugen, Archiven, Gräbern: Alle Opfer waren Mörder und Gewalttäter. Die nächsten Ziele des Reiters sind drei Priester der Kirche – ${crimeWord()}, die Kardinälin Margit Seyr deckt. Der Reiter war einst Ser Edric Valt, ein Ritter, der diese Taten aufdecken wollte und deshalb von der Kirche hingerichtet wurde; sein Kopf liegt versiegelt in der Krypta. (4) Der Held entscheidet. Nichts davon explizit beschreiben; Andeutungen und Folgen genügen.`,
  ends:{kirche:['Der Reiter vernichtet, die Priester geschützt',ch=>{addRep('Kirche der Zwölf',15);addRep('Bürgerschaft',-10);addRep('Schattenhand',-5);const g=3000+H().level*300;H().cu+=g;ch.push(['+'+fm(g),1]);S.flags.kopflos='kirche';conseqAdd('In der Gosse flüstert man, die Kirche habe ihre Schänder mit dem Schwert des Helden geschützt. Ein Opfer sucht ihn auf.',5)}],
   wahrheit:['Die Wahrheit enthüllt, der Reiter findet Ruhe',ch=>{addRep('Kirche der Zwölf',-15);addRep('Bürgerschaft',15);addRep('Krone',5);gainXP(150,ch);addMat('splitter',2,ch);S.flags.kopflos='wahrheit';conseqAdd('Die Kirche schickt einen Inquisitor, der den Helden befragen will. Gleichzeitig danken ihm Menschen auf der Straße.',4)}],
   pakt:['Den Reiter gewähren lassen',ch=>{addRep('Kirche der Zwölf',-20);addRep('Schattenhand',10);addRep('Bürgerschaft',5);addKorr(8);S.wanted=clamp((S.wanted||0)+20,0,100);S.flags.kopflos='pakt';conseqAdd('Die Inquisition erfährt, dass der Held den Reiter gedeckt hat.',6)}],
   gescheitert:['Der Reiter verschwindet bis zum nächsten Jahr',()=>{addRep('Kirche der Zwölf',-5)}]}},
 floete:{n:'Die Flöte des Gauklers',cond:()=>actNo()>=2&&isFair()&&S.loc==='steinbezirk',
  goal:'Dem Gaukler Tamberlin die echte Windflöte bringen',
  intro:()=>`Auf dem Jahrmarkt spricht dich der Gaukler Tamberlin an, ein hagerer Mann mit Schellenkappe und zu wachen Augen. Er braucht die „Flöte des Windes“, um ein altes Versprechen einzulösen. Es gibt zwei Flöten, die so beschrieben werden: die echte Windflöte aus Weidenholz, die der Druidenkreis an der Hainmauer hütet, und eine Knochenflöte, die der Hehler Nix in der Gosse als „die echte“ verkauft. Die Knochenflöte ist das Gefängnis eines Dämons. Lass den Helden recherchieren; Hinweise auf die Falschheit sind möglich (kalter Hauch, Rattengeraschel, Kinderlieder). Der Held entscheidet, welche er übergibt.`,
  ends:{richtig:['Die echte Windflöte übergeben',ch=>{const g=2000+H().level*150;H().cu+=g;ch.push(['+'+fm(g),1]);addRep('Bürgerschaft',5);addRep('Druidenkreis',5);const it=rollLoot('beliebig','elite');ch.push(['Geschenk des Gauklers: '+itemName(it),1])}],
   falsch:['Die Knochenflöte übergeben – der Fluch erwacht',ch=>{S.flags.ratte=S.day;ch.push(['Der Rattenfänger ist erwacht',0])}],
   abgelehnt:['Den Auftrag abgelehnt',()=>{}]}},
 ratte:{n:'Der Fluch des Rattenfängers',cond:()=>!!S.flags.ratte,
  goal:'Den Rattenfänger bannen, bevor er alle Kinder holt (7 Tage)',
  intro:()=>`Tamberlin spielt die Knochenflöte – und aus ihm fährt ein Dämon: der Rattenfänger, hager, in buntem Flickenmantel, mit Ratten als Gefolge. Jede Nacht folgt ein Kind aus der Gosse oder dem Steinbezirk seinem Lied und verschwindet; er sammelt ihre Seelen in der Knochenflöte. Spuren führen in die Tiefe. Der Held hat etwa 7 Tage. Kinder sind Opfer, nie Ziel von Gewalt in der Erzählung. Bannen gelingt nur im Kampf gegen den Rattenfänger (Boss, Element Leere) oder durch die echte Windflöte. Gelingt es, kehren die Seelen zurück.`,
  ends:{gebannt:['Der Rattenfänger ist gebannt, die Kinder kehren heim',ch=>{addRep('Bürgerschaft',15);addRep('Kirche der Zwölf',5);addMat('splitter',3,ch);gainXP(250,ch);if(Math.random()<.25)grantRelic();delete S.flags.ratte}],
   zu_spaet:['Zu spät – die Kinder bleiben verschwunden',()=>{addRep('Bürgerschaft',-15);S.flags.rattenwunde=1;delete S.flags.ratte}]}},
 klinge1:{n:'Kesh und die Stille Klinge',cond:()=>H().origin==='gosse'&&actNo()===1&&S.day>=3&&H().level>=2,
  goal:'Entscheiden, ob du Kesh Rabenfeder zur Macht in der Meuchlergilde verhilfst',
  intro:()=>`Kesh Rabenfeder, dein ältester Freund aus der Gosse – ihr habt euch früher Brot und Decken geteilt –, ist in der Stillen Klinge aufgestiegen. Er will Erste Klinge werden und bittet dich um Hilfe gegen seine Rivalin, die alte Meisterin Sorrow. Hilfst du ihm, verschiebt sich das Gleichgewicht der Unterwelt: Die Schattenhand wird das nicht hinnehmen. Zeige Keshs Charme und seinen wachsenden Hunger nach Macht.`,
  ends:{geholfen:['Kesh ist Erste Klinge',()=>{addRep('Schattenhand',-10);STY().fronts.gilden=Math.min(6,(STY().fronts.gilden||0)+2);S.flags.kesh='macht';conseqAdd('Bandenkrieg: Die Schattenhand rächt sich an der Stillen Klinge; Messerkämpfe in der Gosse.',3)}],
   abgelehnt:['Kesh allein gelassen',()=>{S.flags.kesh='allein'}],
   verraten:['Kesh verraten',()=>{addRep('Schattenhand',5);addRep('Krone',5);S.flags.kesh='verraten';conseqAdd('Die Stille Klinge hat erfahren, wer Kesh verraten hat.',5)}]}},
 klinge2:{n:'Die Rebellion gärt',cond:()=>S.flags.kesh==='macht'&&actNo()>=2,
  goal:'Entscheiden, wie die Rebellion der Gosse geführt wird',
  intro:()=>`Der Bandenkrieg wächst zur Rebellion: Kesh sammelt die Gosse gegen Steinbezirk und Krone, und plötzlich hat die Stille Klinge Gold, Waffen und Hextech-Pulver – von einem Gönner, über den Kesh nicht spricht${civilPatronDM()}. Die Bürgerwehr des Steinbezirks rüstet mit Fackeln. Kesh will, dass der Held an seiner Seite blutig durchgreift („Wir nehmen uns, was uns gehört“). Der andere Weg ist schwer und moralisch richtig: Frieden aushandeln, Kesh aufhalten, Schuldige der Wache übergeben. Mach beide Wege verlockend und folgenschwer.`,
  ends:{blut:['Der blutige Pfad',()=>{addRep('Bürgerschaft',-25);addRep('Krone',-15);addRep('Schattenhand',-10);STY().fronts.gilden=6;S.flags.kesh='blut';conseqAdd('Der Steinbezirk trauert, die Krone sucht Schuldige. Kesh nennt dich Bruder.',3)}],
   recht:['Der moralisch richtige Weg',()=>{addRep('Bürgerschaft',15);addRep('Krone',10);S.flags.kesh='recht';if(!S.rival)S.rival={name:'Kesh Rabenfeder',role:'Erste Klinge der Stillen Klinge, einst dein Freund',w:0,l:0,notes:[]};conseqAdd('Kesh schwört Rache für den Verrat seines Freundes.',4)}]}},
 klinge3:{n:'Der Sturz der Krone',cond:()=>S.flags.kesh==='blut'&&actNo()>=3,
  goal:'Den Fall des Königs und die brennende Stadt überstehen',
  intro:()=>`Die Saat des Bürgerkriegs geht auf: Kesh und seine Verbündeten stürzen den König. In einer Nacht brennt halb Valcrest – Kronhügel und Steinbezirk stehen in Flammen, die Silberne Lanze ist zerschlagen, Plünderer ziehen durch die Straßen. Der Held gilt vielen als Mitschuldiger. Zeige das Ausmaß, Verluste vertrauter Orte und Figuren; der Held kann retten, was zu retten ist, aber nicht alles.`,
  ends:{ueberlebt:['Die Stadt brennt, die Krone ist gefallen',()=>{S.flags.stadtbrand=1;addRep('Krone',-30);addRep('Silberne Lanze',-20);addRep('Bürgerschaft',-10)}],
   wiederaufbau:['Gerettet, was zu retten war',()=>{S.flags.stadtbrand=1;addRep('Krone',-20);addRep('Bürgerschaft',10)}]}},
 klinge3r:{n:'Die letzte Klinge',cond:()=>S.flags.kesh==='recht'&&actNo()>=3,
  goal:'Keshs Anschlag auf den König vereiteln',
  intro:()=>`Kesh Rabenfeder plant seinen letzten Schlag: ein Attentat auf den König während einer Prozession. Der Held erfährt davon. Er kann den alten Freund aufhalten, retten oder töten – das Ende soll wehtun.`,
  ends:{gerettet:['Der König lebt',ch=>{addRep('Krone',20);addRep('Silberne Lanze',10);S.flags.koenigstreu=1;gainXP(200,ch)}],
   gescheitert:['Das Attentat gelingt',()=>{addRep('Krone',-10);S.flags.koenigtot=1}]}}};
const EVS=()=>S.ev||(S.ev={});
function evStart(id){const e=EVQ[id];EVS()[id]={st:'aktiv',day:S.day,notes:[]};const qid='ev_'+id;if(!S.quests.some(q=>q.id===qid))S.quests.push({id:qid,title:e.n,goal:e.goal,giver:'',reward:'',notes:[],done:false});S.log.push({who:'sys',text:'✦ Nebenhandlung: '+e.n,relic:1})}
const DRX='DARK ROMANCE (18+): sinnlich, gefährlich, moralisch grau – aber immer einvernehmlich unter Erwachsenen; nichts Explizites, abblenden (Fade to Black) und Folgen erzählen; der Held kann jederzeit ablehnen.';
const rivAdult=()=>S.rival&&!/kind|jung|schüler|knapp|noviz|lehrling|waise|bursch|mädchen|\b1[0-7]\b/i.test((S.rival.role||'')+' '+((S.npcs[S.rival.name]||{}).role||''));
const drOk=lv=>S.mature&&H().level>=lv&&!Object.entries(EVS()).some(([id,x])=>x.st==='aktiv'&&['maskenball','nachtfuerst','sturmkraehe','klingenregen','spiegelfluestern','kerzenwachs'].includes(id));
function evDue(a){if(!S.hero||S.combat||!['travel','option','free','roll','wake','visit','work'].includes(a.kind))return'';if(Object.values(EVS()).some(x=>x.st==='aktiv'&&x.day===S.day))return'';
 for(const id in EVQ){const e=EVQ[id],x=EVS()[id];if(x&&(x.st==='aktiv'||!e.rep||S.day-x.day<e.rep))continue;let ok=false;try{ok=e.cond()}catch(er){}if(ok){evStart(id);return`\nNEUE NEBENHANDLUNG [${id}] „${e.n}“ – baue sie JETZT in diese Szene ein: ${e.intro()}`}}return''}
function evPrompt(){const act=Object.entries(EVS()).filter(([id,x])=>x.st==='aktiv'&&EVQ[id]);if(!act.length)return'';return'\nLAUFENDE NEBENHANDLUNGEN (über mehrere Szenen; wenn der Held entscheidet oder es endet, setze "ereignis":{"id":"…","ende":"…"}; Zwischenstände als "ereignis":{"id":"…","note":"kurz"}):\n'+act.map(([id,x])=>`- [${id}] ${EVQ[id].n} (seit Tag ${x.day}): ${EVQ[id].intro()}${x.notes.length?' Stand: '+x.notes.slice(-2).join(' / '):''} Mögliche Enden: ${Object.entries(EVQ[id].ends).map(([k,v])=>k+' = '+v[0]).join('; ')}.`).join('\n')}
function evApply(j,ch){if(!j||!j.id||!EVQ[j.id])return;const x=EVS()[j.id];if(!x||x.st!=='aktiv')return;if(j.note){x.notes.push(String(j.note).slice(0,120));if(x.notes.length>5)x.notes.shift()}
 const en=EVQ[j.id].ends[j.ende];if(!en)return;x.st='ende';x.end=j.ende;x.day=S.day;if(!RX_EV_OHNE.test(j.ende))gainXP(epTeil(EPW.ereignis),ch);try{en[1](ch)}catch(e){}ch.push([EVQ[j.id].n+': '+en[0],1]);S.memory.push(`Nebenhandlung „${EVQ[j.id].n}“: ${en[0]}.`);const q=S.quests.find(q=>q.id==='ev_'+j.id);if(q)q.done=true}
function evDay(){const x=EVS().ratte;if(x&&x.st==='aktiv'){STY().news.push('Wieder ist ein Kind dem Lied einer Flöte gefolgt und verschwunden.');if(S.day-x.day>=7)evApply({id:'ratte',ende:'zu_spaet'},[])}}
function floorF(){const f=(S.story&&S.story.fronts)||{};let x=1;x+=.08*Object.values(f).filter(v=>v>=5).length;if(S.flags.stadtbrand)x+=.5;if(S.flags.ratte)x+=.1;return x}
const floorPrice=it=>nice((1+.25*((it.aff||[]).length+(it.ench!=null?2:0)))*(it.q?it.q/100:1)*IT[it.def].v*50*[1,2,4,8,16][it.rar]*.75*floorF());
const BURNT=['kronhuegel','steinbezirk'];
/* ============ Handbuch ============ */
const HB=[[null,'Proben','W20 + Attribut + Fertigkeit gegen einen Schwierigkeitsgrad. Eine 20 gelingt immer besonders, eine 1 geht schief.'],[null,'Zeit und Tage','Jede Handlung kostet Spielzeit. Mana kehrt mit der Zeit zurück, Läden schließen nachts, und Schlafen heilt und beginnt einen neuen Tag.'],[null,'Rucksack','Ausgerüstet ist, was im Rucksack liegt. Sterne zeigen Synergien. Platz wächst mit Stärke, Konstitution, Rucksäcken und Gürteltaschen.'],[null,'Kampf','Ziel antippen, dann Waffe oder Zauber wählen. Elementschwächen und Kombos wie Nass + Blitz oder Gefroren + Erde richten viel mehr Schaden an.'],[null,'Ruf','Jede Fraktion merkt sich, was du tust. Guter Ruf senkt Preise und öffnet Türen, schlechter verschließt sie.'],[null,'Verletzungen','Sehr harte Treffer können Verletzungen hinterlassen. Sie heilen beim Schlafen oder sofort im Kirchenbezirk; manchmal bleibt eine Narbe.'],
 ['echo','Seelenechos','Besiegte Gegner hinterlassen manchmal ihre Kraft. Ausgerüstete Echos entwickeln sich mit Siegen zu Stufe II und III.'],['talente','Talente','Innere Stimmen, die du durch Nachdenken erforschst. Ab Rang 2 erleichtern sie passende Proben, Rang 3 lässt sie gelingen.'],['sockel','Sockel','Juwelen in Waffen und Rüstungen wirken je nach Gegenstand anders. Drei gleiche lassen sich beim Juwelier vereinen.'],['ketten','Stabketten','Ein Stab speichert mehrere Zauber als Kette, einmal pro Kampf mit vollem Mana.'],['stadt','Lage der Stadt','Fronten rücken jeden Tag vor; die Chronik zeigt, wie nahe Krisen sind. Sie beeinflussen auch Preise.'],['handel','Feilschen und Marktlage','Einmal pro Tag und Händler kannst du feilschen. Preise schwanken nach Bezirk und Ereignissen, fallen aber nie unter einen Mindestpreis.'],['raenge','Ränge','Ab Ruf 10, 30, 60 und 85 steigst du in einer Fraktion auf; jeder Rang bringt einen dauerhaften Vorteil.'],['wetter','Wetter','Wetter und Jahreszeit verstärken oder schwächen Elemente, für dich voll, für Gegner halb. In der Tiefe gibt es kein Wetter.'],['taktik','Taktik','Im Kampf kannst du Dinge in der Umgebung nutzen, verhandeln oder dich ergeben. Gegner haben Rollen wie Heiler oder Wächter.'],['werkstatt','Experimente und Aufträge','Mit 2–3 Materialien entdeckst du Geheimrezepte. Kunden bestellen Waren; kritische Würfe ergeben benannte Meisterstücke.'],['geschenke','Geschenke','Im Gespräch kannst du schenken. Jede Figur hat einen eigenen Geschmack; Romanzen und enge Freunde können eifersüchtig werden.'],
 [()=>(H().sench||[]).length,'Geheime Verzauberungen','Verborgene Formeln aus Bossbeute, Experimenten und hohen Rängen. Eine pro Gegenstand; anbringen im Arkanum oder an der Werkbank.'],[()=>Object.keys(S.ev||{}).length,'Nebenhandlungen','Besondere Ereignisse hängen von Ort, Zeit, Wetter, Akt und deinen Entscheidungen ab; ihre Folgen reichen weit.']];
const hbBody=()=>HB.filter(([k])=>k===null||(typeof k==='function'?(()=>{try{return k()}catch(e){return false}})():(S.unl||{})[k])).map(([,t,x])=>`<div class="tal"><b>${t}</b><br><span class="small">${x}</span></div>`).join('')+'<p class="small mute">Weitere Einträge erscheinen, sobald du die Systeme entdeckst.</p>';
/* ============ Prompt verschlanken ============ */
function slimPrompt(t,a){const h=H(),sp=S.spells.length>0;
 if(!(h.origin==='gosse'||S.loc==='gosse'||kraftOpen()))t=t.replace(/ ?Geheim: In der Gosse lehrt die Diebesgilde Schattenhand[^]*?keinen Zugang hat\./,'');
 if(!['gildenring','gosse'].includes(S.loc)&&!(PERM().casino))t=t.replace(/ ?Unter dem Gildenring betreibt[^]*?verboten\)\./,'');
 if(S.loc!=='tempel'&&!feast())t=t.replace(/ ?Die Zwölf sind:[^\n.]*\)\./,'');
 const opt=['quest','questding','siegelstein','loot','unter',...(inPrologue()?['tutorial']:['haupt']),'combat','lore','kapitel','wendepunkt','faeden','folge','werte','front','hinweis','talent','begleiter','auftrag','verbrechen','ereignis','spannung'];if(S.heist&&S.heist.on)opt.push('heist');if(S.rival)opt.push('rivale');if(Object.keys(h.profs).length<MAXPROF)opt.push('learn');opt.push('veil','wissen','kanon','enthuellt');if(h.level>=3)opt.push('geheimformel');if(unl('echo'))opt.push('echoSlot');if(knappe())opt.push('haus','beweis','finale','ehre','gunst','ritterschlag');if(gosseL())opt.push('gassenruf','bandenkopf');if(novize())opt.push('hauspunkte','tafel','stadtschutz');if(inPortal())opt.push('portal');
 t=t.replace(/\n"quest":null,[^\n]*\n/,'\nWeitere Felder NUR bei Bedarf: '+opt.join(', ')+'.\n');
 t=t.replace('"check":null,\n','');
 t=t.replace('ANTWORTFORMAT (JSON)','ANTWORTFORMAT (JSON) – lass jedes Feld weg, das null, leer, 0 oder false wäre (spart Zeit); narration und options sind Pflicht.');const drop=[['- Talente sind innere Stimmen',!unl('talente')],['- Verbotene Schulen',!(h.korr>0||h.level>=5)],['- Chronomantie ist geheim',!(S.loc==='arkanum'||h.origin==='novize')],['- Gegensätze (',!sp],['- Nur Zauber aus dem Zauberbuch',!sp],['- "echoSlot": true nur',!unl('echo')],['BEGLEITER-REGEL',!!S.comp||!Object.values(S.npcs).some(v=>v.rel>=10)],['ZUHAUSE:',S.loc!==homeLoc()&&!['wake','start'].includes(a.kind)],['Berufsfertigkeiten',!Object.keys(h.profs).length],['heist:',!(S.heist&&S.heist.on)],['rivale:',!S.rival],['geheimformel:',h.level<3],['learn:',Object.keys(h.profs).length>=MAXPROF],['WETTER:',!['travel','wake','start'].includes(a.kind)],['Melde Veränderungen im Ansehen bei den Häusern',!knappe()],['BEZIEHUNGEN:',!Object.keys(S.npcs).length]];
 return t.split('\n').filter(l=>!drop.some(([p,c])=>c&&l.startsWith(p))).join('\n')}

/* ============ Adelshäuser (Knappe) ============ */
const HOUSES={valcrest:['Haus Valcrest','Königshaus, Krone und Löwe','König Theoderan III., Königin Isolde, Prinz Cassian (22), Prinzessin Elowen (21)'],
 morvaine:['Haus Morvaine','Schwarzer Rabe; Senat, Geheimnisse, kalte Klugheit','Herzog Corvus Morvaine; Erben Lysander (23) und Seraphine (21)'],
 ashgrove:['Haus Ashgrove','Silberner Hirsch; Silberne Lanze, Ehre, alte Fehden','Markgräfin Hedda Ashgrove; Erben Rowan (22) und Maren (20)'],
 drakemoor:['Haus Drakemoor','Goldener Drache; Hafen, Händlerbund, Gold','Fürst Balthas Drakemoor; Erben Darian (24) und Ysabel (22)'],
 vell:['Haus Vell','Silberne Lilie; Kirche, Kunst, Spione','Gräfin Odilia Vell; Erben Aurelian (21) und Celestine (23)']};
const knappe=()=>H().origin==='knappe';
function court(){const st=STY();if(!st.court)st.court={houses:{valcrest:0,morvaine:0,ashgrove:0,drakemoor:0,vell:0},traitor:pick(['morvaine','ashgrove','drakemoor','vell']),beweise:0,framed:false,cleared:false,finale:null};return st.court}
function dmRevealStoryFact(id,value,state){
 if(typeof value!=='string'||!value)return '';
 const gates={
  courtTraitor:()=>state.court?.traitorRevealed===true||(Array.isArray(state.arc?.done)&&state.arc.done.includes('k3a')),
  academyInstigator:()=>Number.isInteger(state.arc?.act)&&state.arc.act>=2,
  portalLore:()=>state.portal===true
 };
 if(!Object.prototype.hasOwnProperty.call(gates,id)||!gates[id]())return '';
 return value
}
function courtTraitorNameDM(c,arc){
 return dmRevealStoryFact('courtTraitor',HOUSES[c.traitor]?.[0],{court:c,arc})
}
function civilPatronDM(){
 const name=courtTraitorNameDM(court(),STY().arc);
 return name?' (bekannter Geldgeber: '+name+')':''
}
function courtTraitorDM(c,arc){
 const house=courtTraitorNameDM(c,arc);
 return house?'Die öffentliche Erhebung hat die Täterschaft offengelegt: '+house+'.':
  'Die Täterschaft bleibt offen. Beschreibe belegte Spuren, ohne ein Haus als Drahtzieher festzulegen.'
}
function courtPrompt(){if(inPrologue())return'';if(!knappe())return'';const c=court(),act=STY().arc.act;
 return`\nADELSHÄUSER (Spiel der Throne bei Hofe, Intrigen, wechselnde Bündnisse; alle Erben sind erwachsen): ${Object.entries(HOUSES).map(([k,v])=>`${v[0]} (${v[1]}; ${v[2]}) – Ansehen ${sg(c.houses[k]||0)}`).join(' | ')}.
${courtTraitorDM(c,STY().arc)}${act>=1?`\nBEWEISE für die Unschuld des Helden: ${c.beweise}/5. Melde neue Beweise mit "beweis":1.`:''}${c.framed&&!c.cleared?`\nDER HELD WIRD GESUCHT: Man hält ihn für den Mörder im Königshaus. Sein Ausbilder ${H().mentor?MENTORS[H().mentor][0]:''} versteckt ihn. Wachen und Lanzenträger jagen ihn; er muss sich verkleiden, bei Nacht reisen und Verbündete heimlich treffen.`:''}${act>=2&&!hauptFertig()?`\nFINALE: Der Held kann aus eigener Kraft ${finaleCap()} von drei Dingen retten (Königsfamilie, Stadt, Liebe). Er entscheidet, was ihm am wichtigsten ist; der Rest kostet etwas Echtes. Melde das Ergebnis am Ende mit "finale":{"koenig":true|false,"stadt":true|false,"liebe":true|false}.`:''}
Melde Veränderungen im Ansehen bei den Häusern als "haus":{"morvaine":-5} (−10 bis +10).`}
function finaleCap(){const c=court();let n=1;if(c.beweise>=3)n++;if(c.beweise>=5)n++;if(Object.entries(c.houses).filter(([k,v])=>k!==c.traitor&&v>=40).length>=2)n++;if(c.cleared)n++;return Math.min(3,n)}
function courtApply(j,ch){if(!knappe())return;const c=court();
 if(j.haus&&typeof j.haus==='object')for(const k in j.haus)if(HOUSES[k]){const v=clamp(Math.round(num(j.haus[k])),-10,10);if(v){c.houses[k]=clamp((c.houses[k]||0)+v,-100,100);ch.push([HOUSES[k][0]+' '+sg(v),v>0])}}
 if(j.beweis&&c.beweise<5){c.beweise=Math.min(5,c.beweise+1);ch.push(['Beweis gefunden ('+c.beweise+'/5)',1])}
 if(j.finale&&typeof j.finale==='object'&&!c.finale){c.finale={koenig:!!j.finale.koenig,stadt:!!j.finale.stadt,liebe:!!j.finale.liebe};const t=`Finale: Königsfamilie ${c.finale.koenig?'gerettet':'verloren'}, Stadt ${c.finale.stadt?'gerettet':'verloren'}, Liebe ${c.finale.liebe?'gerettet':'verloren'}.`;S.memory.push(t);S.log.push({who:'sys',text:t,relic:1});if(!c.finale.stadt)S.flags.stadtbrand=1;if(c.finale.koenig){addRep('Krone',25);S.flags.koenigstreu=1}}}
function arcHook(id,ch){if(!knappe())return;const c=court();
 if(id==='k2c'){c.framed=true;S.wanted=Math.max(S.wanted||0,70);addRep('Krone',-30);addRep('Silberne Lanze',-15);ch.push(['Du wirst des Mordes beschuldigt',0])}
 if(id==='k3b'){if(c.beweise>=3){c.cleared=true;S.wanted=0;addRep('Krone',30);addRep('Silberne Lanze',20);ch.push(['Deine Unschuld ist bewiesen',1])}else ch.push(['Zu wenig Beweise – du bleibst geächtet',0])}
 if(id==='k3a'){c.traitorRevealed=true;STY().fronts.senat=Math.max(STY().fronts.senat||0,5);STY().news.push(HOUSES[c.traitor][0]+' greift nach der Krone; Bürgerwehren kämpfen in den Straßen.')}}
function courtDay(){if(!knappe())return;const c=court();if(c.framed&&!c.cleared)S.wanted=Math.max(S.wanted||0,60)}
function courtCard(){if(!knappe()||H().level<2&&!STY().court)return'';const c=court();return`<div class="card"><h3>Adelshäuser</h3>${Object.entries(HOUSES).map(([k,v])=>{const x=c.houses[k]||0;return`<div class="small" style="display:grid;grid-template-columns:8em 1fr 2.5em;gap:8px;align-items:center;margin-bottom:4px"><span>${v[0]}<br><span class="mute" style="font-size:.85em">${v[1].split(';')[0]}</span></span><div class="bar"><i style="margin-left:${x<0?50+x/2:50}%;width:${Math.abs(x)/2}%;background:${x<0?'var(--blood)':'var(--hex)'}"></i></div><span style="text-align:right">${sg(x)}</span></div>`}).join('')}${STY().arc.act>=1?`<p class="small" style="margin:8px 0 0">Beweise für deine Unschuld: <b>${c.beweise}/5</b>${c.framed?(c.cleared?' · <span style="color:var(--hex)">rehabilitiert</span>':' · <span style="color:var(--blood)">gesucht</span>'):''}</p>`:''}${c.finale?`<p class="small" style="margin:6px 0 0">Finale: Königsfamilie ${c.finale.koenig?'✓':'✗'} · Stadt ${c.finale.stadt?'✓':'✗'} · Liebe ${c.finale.liebe?'✓':'✗'}</p>`:''}</div>`}

/* ============ Magier-Handlung und geheimer Akt 4 ============ */
function meta(){let m={};try{m=JSON.parse(localStorage.getItem('valcrest_meta')||'{}')}catch(e){}if(S&&S.meta4){m.akt4=1;if(S.meta4.tafel)m.tafel=1}return m}
function metaSet(o){let m={};try{m=JSON.parse(localStorage.getItem('valcrest_meta')||'{}')}catch(e){}Object.assign(m,o);try{localStorage.setItem('valcrest_meta',JSON.stringify(m))}catch(e){}S.meta4=Object.assign(S.meta4||{},o)}
const SCI=['Hebelgesetz','Auftrieb und Dichte (Archimedes)','Lichtbrechung und Prisma','Spektralfarben','Reflexion am Hohlspiegel','Pendelgesetz','Schallgeschwindigkeit und Echo','Resonanz','Ohmsches Gesetz','Elektromagnetismus und Kompass','Wärmeausdehnung','Aggregatzustände und Siedepunkt','Kristallgitter','Säuren und Basen','Verbrennung braucht Sauerstoff','Flaschenzug','Druck und Fläche','Satz des Pythagoras','Primzahlen','Fibonacci-Folge und Goldener Schnitt','Binärzahlen','Wahrscheinlichkeit beim Würfeln','Mondphasen und Gezeiten','Sternbilder und Navigation','Photosynthese','Schwerkraft und freier Fall'];
const novize=()=>H().origin==='novize';
function myst(){const st=STY();if(!st.myst)st.myst={tafel:0,stadt:0,drahtzieher:pick(Object.values(SUBJ).map(x=>x[1]).filter(n=>!/Corvin Hale/.test(n)).concat(['Prorektor Aurelius Fenn','Bibliothekar Thaddeus Grau'])),done:false};if(st.myst.drahtzieher==='Rektor Aurelius Fenn')st.myst.drahtzieher='Prorektor Aurelius Fenn';return st.myst}
// Schulleitung und Forschungsmeisterin (Autor 24.12.2026); Fenn ist seither Prorektor, ältere Spielstände ziehen nach.
const REKTORIN='Rektorin Maelis Sternwart',rektorinPrompt=()=>S.loc==='arkanum'?'\nLEITUNG DER AKADEMIE: '+REKTORIN+', zugleich Forschungsmeisterin; vertrauenswürdig.':'';
const studyDone=()=>studyB();
function novizePrompt(){if(inPrologue())return'';if(!novize())return'';const m=myst(),arc=STY().arc,act=kriegAkt();const instigator=dmRevealStoryFact('academyInstigator',m.drahtzieher,{arc});
 return`\nMAGIER-HANDLUNG: Eine unbekannte Macht kontrolliert Menschen an der Akademie und anderswo (glasiger Blick, Gedächtnislücken, Runenmal hinter dem Ohr). Gegenspieler: die Gilde der Macht (ehrgeizige Magiergilde, will Wissen und Einfluss monopolisieren) und die Grauen Kapuzen (Graumäntel, ein verborgener Orden der Kirche, beobachten den Helden aus dem Verborgenen; siehe Kirche).
${m.enttarnt?'Der Drahtzieher ist enttarnt und geflohen, siehe unten.':instigator?'Drahtzieher nach Freigabe: '+instigator+'. Enthülle ihn über belegte Spuren.':'Der Drahtzieher bleibt unbekannt. Verwende belegte Spuren, ohne eine Identität festzulegen.'}
RÄTSEL MIT ECHTEM WISSEN: Baue Rätsel, Fallen und Hextech-Mechanismen auf echten Naturgesetzen und Mathematik auf, sachlich korrekt und in die Magie verwoben, z. B. ${SCI.slice().sort(()=>Math.random()-.5).slice(0,4).join(', ')}. Der Held soll durch Nachdenken lösen können; erkläre das Prinzip nach der Lösung in 1–2 Sätzen in der Welt (z. B. ein Magister erklärt es). Melde es als "wissen":{"thema":"…","fakt":"ein korrekter Satz"}.${act>=2&&!hauptFertig()?`
DREI PFLICHTEN (Akt 3): Stadtschutz ${m.stadt}/5 (melde "stadtschutz":1), Ausbildung ${studyDone()}/${Object.keys(SUBJ).length} Fächer abgeschlossen (Unterricht regelt das Spiel), Tafel ${m.tafel}/5 entschlüsselt (melde "tafel":1). Die Gilde der Macht und die Grauen Kapuzen stören die Entschlüsselung. Wer alles schafft, ist selten; Zeit ist knapp, jede Szene kostet Fortschritt an anderer Stelle.`:''}`}
function novizeApply(j,ch){if(j.portal&&inPortal()){const v=String(j.portal);const h=H();if(v==='verbannt'&&!S.flags.portal){S.flags.portal='verbannt';addRep('Kirche der Zwölf',20);h.korr=Math.max(0,(h.korr||0)-20);gainXP(500,ch);ch.push(['Der Dreizehnte ist für immer verbannt',1]);S.memory.push('Der Held hat den dreizehnten Gott für immer und ewig in die Leere verbannt.');metaSet({ende:'verbannt'})}else if(v==='kanalisiert'&&!S.flags.portal){S.flags.portal='kanalisiert';ch.push(['Die Macht des Dreizehnten wird kanalisiert',0])}else if(v==='besiegt'&&S.flags.portal==='kanalisiert'){S.flags.portal='besiegt';S.flags.goettersplitter=1;addKorr(15);gainXP(800,ch);ch.push(['Splitter des Dreizehnten: +20 % Leere, +10 max. LP',1]);S.memory.push('Der Held hat das Gefäß der göttlichen Macht besiegt und trägt einen Splitter des Dreizehnten in sich.');metaSet({ende:'besiegt'})}}if(j.wissen&&j.wissen.thema&&j.wissen.fakt){S.wissen=S.wissen||[];S.wissen.push({t:String(j.wissen.thema).slice(0,60),x:String(j.wissen.fakt).slice(0,300),d:S.day});S.wissen=S.wissen.slice(-60);ch.push(['Wissen: '+String(j.wissen.thema).slice(0,40),1]);gainXP(5,ch)}
 if(!novize())return;const m=myst();if(j.tafel&&m.tafel<5){m.tafel++;ch.push(['Tafel entschlüsselt: '+m.tafel+'/5',1])}if(j.stadtschutz&&m.stadt<5){m.stadt++;ch.push(['Stadtschutz: '+m.stadt+'/5',1])}}
function akt4Unlock(ch){const bonus=novize()&&myst().tafel>=5;metaSet(bonus?{akt4:1,tafel:1}:{akt4:1});S.log.push({who:'sys',text:'✦ Geheimer Akt freigeschaltet: „Das Portal unter Valcrest“ – für alle Helden, sobald sie ihre eigene Geschichte beendet haben.'+(bonus?' Dank der rechtzeitig entschlüsselten Tafel beginnen sie mit Tafelwissen.':''),relic:1});ch&&ch.push(['Geheimer Akt 4 freigeschaltet',1])}
function arcHook2(id,ch){if(id==='k3d'&&knappeL()){const L=LZ();if(!L.ritter&&L.ehre>=40){L.ritter=true;L.ehre=Math.max(L.ehre,90);ch.push(['Ritterschlag!',1])}}if(id==='n3d'||((id==='k3d'||id==='g3c')&&!meta().akt4))akt4Unlock(ch)}
const inPortal=()=>{try{return arcNow().a.id==='portal'}catch(e){return false}};
function portalPrompt(){if(!inPortal())return'';return`\nGEHEIMER AKT – DAS PORTAL: Das verbotene Buch öffnet unter Valcrest ein Tor in die Leere – die fremde Welt, in die der dreizehnte Gott verbannt wurde (fremde Physik, fremde Farben, Wesen ohne Namen; der Schläfer regt sich). ${meta().tafel?'TAFELWISSEN: Der Held kennt die Warnung der Tafel und die Schwachstelle des Portals; er erkennt Risse früher und hat beim Schließen einen echten Vorteil.':'Der Held weiß wenig über das Portal; jede Erkenntnis muss er sich erkämpfen.'}
DIE ENTSCHEIDUNG AM HERZ DES PORTALS liegt allein beim Spieler: Biete sie als klare Optionen an und triff sie nie für ihn. (1) KANALISIEREN: Die gottgleiche Macht des Dreizehnten wird in ein Gefäß gelenkt – es kommt zum Kampf gegen den, der sie aufnimmt (starte einen Bosskampf gegen das „Gefäß des Dreizehnten“, Element Leere). Setze "portal":"kanalisiert", nach dem Sieg "portal":"besiegt". (2) VERBANNEN: Ein Ritual verbannt den Dreizehnten für immer und ewig und versiegelt das Portal; es verlangt einen echten Preis (Proben, Opfer, ein Verlust). Setze "portal":"verbannt". Malachais Rolle in diesem Moment bleibt doppeldeutig.${S.flags.portal?' Bereits entschieden: '+S.flags.portal+'.':''}${typeof gefPrompt==='function'?gefPrompt():''}`}
function mystCard(){if(!novize()||kriegAkt()<2||hauptFertig())return'';const m=myst();return`<div class="card"><h3>Drei Pflichten</h3><p class="small" style="margin:0">Stadtschutz <b>${m.stadt}/5</b> · Ausbildung <b>${studyDone()}/${Object.keys(SUBJ).length}</b> Fächer · Tafel <b>${m.tafel}/5</b></p><p class="small mute" style="margin:6px 0 0">Gelingt die Entschlüsselung rechtzeitig, beginnt der geheime Akt 4 mit Tafelwissen.</p></div>`}

/* ============ Der eine Bürgerkrieg ============ */
const CWNEWS=['Barrikaden im Steinbezirk, die Bürgerwehr patrouilliert mit Fackeln.','In der Gosse brennt ein Lagerhaus der Krone.','Die Wache verhaftet Rebellen auf offener Straße.','Flüchtlinge aus der Unterstadt drängen zum Hafen.','Nachts hallen Kampfschreie über den Fluss.','Ein Adelshaus stellt eigene Söldner auf.'];
function cwLeader(){const k=S.flags.kesh;return k==='verraten'?'Meisterin Sorrow, Erste Klinge der Stillen Klinge':'Kesh Rabenfeder, Erste Klinge der Stillen Klinge'}
/* Der Krieg folgt dem Akt, der wirklich begonnen hat: Ist der nächste noch bis zu seiner Stufe gesperrt, bleibt es bei den Vorzeichen. */
const kriegAkt=()=>{const a=STY().arc.act||0;return a&&H().level<(ARCS[H().origin]?.acts?.[a]?.lvl||1)?a-1:a};
function civilPrompt(){if(inPrologue())return'';if(typeof hauptFertig==='function'&&hauptFertig())return friedenPrompt();const arc=STY().arc,a=kriegAkt(),o=H().origin,house=courtTraitorNameDM(court(),arc);if(a<1||arcNow().a.id==='portal')return'';
 const persp={gosse:'PERSPEKTIVE GOSSENKIND: Der Held erlebt den Krieg hautnah aus der Rebellion heraus – Nachbarn, Freunde, Kinder der Gosse kämpfen und sterben; Hunger, Barrikaden, Loyalität gegen Gewissen.',knappe:`PERSPEKTIVE KNAPPE: Der Held kennt (oder entdeckt) die Fäden: ${house||'Ein Adelshaus'} finanziert die Meuchler der Stillen Klinge, treibt die Gosse in die Rebellion und zieht dann selbst in den Krieg, um nach der Krone zu greifen. Er sieht die Politik hinter dem Blut.`,novize:'PERSPEKTIVE NOVIZE: Der Held wird überrumpelt. '+(a<2?'Während er fort ist (Ausgrabungen, Seereise), erreichen ihn nur Briefe und Gerüchte über Unruhen daheim, die er nicht einordnen kann.':'Bei seiner Heimkehr ist Valcrest ein anderes: Barrikaden, Brände, Freunde auf verschiedenen Seiten. Er versteht die Fronten erst nach und nach.')}[o]||'';
 if(a===1)return`\nVORZEICHEN DES BÜRGERKRIEGS (derselbe Krieg in jeder Geschichte): Der Bandenkrieg in der Gosse wird zur Rebellion; die Stille Klinge unter ${cwLeader()} bekommt heimlich Gold und Waffen${house?' von '+house:''}. Hunger, neue Steuern und Razzien schüren die Wut. ${persp}`;
 return`\nDER BÜRGERKRIEG TOBT (derselbe Krieg in jeder Geschichte, nie widersprechen): Die Gosse erhebt sich unter ${cwLeader()} gegen die Bürgerwehren des Steinbezirks und die Krone. Heimlich finanziert und bewaffnet von ${house||'einem ungenannten Adelshaus'}, das selbst nach der Krone greift. Barrikaden an den Brücken, Brände, überforderte Wache, Flüchtlinge am Hafen, Händler verrammeln ihre Läden. ${persp}${S.flags.stadtbrand?' Die Stadt brennt bereits.':''}`}
function civilDay(){if(hauptFertig()){if(Math.random()<.35)STY().news.push(pick(FRIEDEN));return}const a=kriegAkt();if(a>=2&&Math.random()<.5)STY().news.push(pick(CWNEWS));if(a>=2){const f=STY().fronts;f.gilden=Math.max(f.gilden||0,4)}}

/* ============ Kirche, Graue Kapuzen und der Dreizehnte ============ */
function churchPrompt(){const arc=STY().arc,a=arc.act,port=arcNow().a.id==='portal';if(a<1&&!port)return`\nKIRCHE: Pontifex Severin III. führt die Kirche der Zwölf, sein Stellvertreter ist der warmherzige Kardinal-Vikar Malachai Thorne. Graue Kapuzen (Graumäntel) tauchen höchstens am Rand auf. Mehr nicht verraten.`;
 return`\nKIRCHE DER ZWÖLF – HIERARCHIE: Oberhaupt ist Pontifex Severin III. (alt, streng, misstrauisch). Sein Stellvertreter ist Kardinal-Vikar Malachai Thorne (warm, gebildet, scheinbar selbstlos). Kardinäle mit Leichen im Keller: Kardinälin Margit Seyr (deckt Priester, die schwere Verbrechen begangen haben), Kardinal Ottavio Brenn (Spielschulden in der „Goldenen Ratte“, erpressbar), Kardinal Lucan Vey (heimliche Briefe an ${courtTraitorNameDM(court(),arc)||'ein Adelshaus'}).
${dmRevealStoryFact('portalLore','GEHEIMES WELTWISSEN (nur schrittweise enthüllen, nie auf einmal): Die Grauen Kapuzen (Graumäntel) sind ein verborgener Orden innerhalb der Kirche der Zwölf. Nur sie wissen, dass es einst einen dreizehnten Gott gab, der in die Leere verbannt wurde; sein Name ist aus allen Schriften getilgt. Der „Schläfer“, von dem der Kult der Tiefe flüstert, ist dieser Dreizehnte. Das Portal unter der Stadt führt in die Leere – zu ihm. Großmeister der Grauen Kapuzen ist Kardinal-Vikar Malachai Thorne; das weiß fast niemand.',{portal:port})}
MALACHAI THORNE UND DER HELD: Malachai unterstützt den Helden in jeder Hinsicht – Informationen, sichere Unterkünfte, Geld, Fürsprache, Rettung in letzter Minute – und wirkt wie ein wahrer Gönner. Gleichzeitig lenkt er jeden Verdacht geschickt auf den Pontifex selbst oder auf Kardinäle, die tatsächlich etwas zu verbergen haben, sodass seine Hinweise stimmen und trotzdem in die Irre führen. Seine wahren Absichten sind ein festes Geheimnis: Erfinde kein Motiv und enthülle nie, was er wirklich will – auch nicht auf direkte Nachfrage. Zeige nur Widersprüche, die ein aufmerksamer Held bemerken kann.
${port?'Im geheimen Akt darf die Wahrheit über den Dreizehnten und die Grauen Kapuzen ans Licht kommen, auch dass Malachai ihr Großmeister ist. Seine wahren Absichten bleiben aber auch hier geheim und zweideutig: Erfinde kein endgültiges Motiv, zeige nur Taten, die sich so oder so deuten lassen.':a>=2?'Akt 3: Malachai drängt den Helden immer deutlicher, gegen den Pontifex oder einen Kardinal vorzugehen. Erste Andeutungen über den Dreizehnten dürfen fallen (eine leere Nische mit dreizehn Sockeln, ein getilgter Name).':a>=1?'Akt 2: Die Grauen Kapuzen beobachten den Helden; Malachai tritt als Gönner auf. Der Dreizehnte bleibt ein Gerücht.':'Akt 1: Die Grauen Kapuzen tauchen höchstens am Rand auf; Malachai ist ein freundlicher, hilfsbereiter Würdenträger.'}`}

/* ============ Bosse und Abgrundfrüchte ============ */
const FRUITS={
 sturm:['Sturmfrucht','blitz',{elPct:{blitz:25,wind:15},init:2},'Donnersprung','3W8 + Stufe Blitzschaden auf alle Gegner; nasse Gegner werden betäubt'],
 glut:['Glutfrucht','feuer',{elPct:{feuer:30}},'Flammenfaust','4W8 + Stufe Feuer auf das Ziel, alle Gegner brennen'],
 eis:['Eisfrucht','frost',{elPct:{frost:25},ac:1},'Eiszeit','Alle Gegner gefrieren (Bosse zu 50 %)'],
 schatten:['Schattenfrucht','schatten',{elPct:{schatten:25},dodge:10},'Schattenschritt','Die nächsten zwei Angriffe gegen dich gehen ins Leere'],
 schleim:['Schleimfrucht','natur',{regen:1,thorns:2,elPct:{natur:20}},'Ätzflut','3W6 Natur auf alle Gegner, vergiftet und verlangsamt'],
 eisen:['Zahnradfrucht','blitz',{ac:2,elPct:{blitz:10}},'Stahlleib','Schild aus 6W6 + Stufe'],
 blut:['Blutfrucht','blut',{hp:10,wdmg:1},'Kriegsschrei','+4 Schaden für 3 Runden, gewöhnliche Gegner geraten in Angst']};
for(const k in FRUITS)IT['frucht_'+k]={n:FRUITS[k][0],ab:'Fru',k:'trank',sh:[[0,0]],tags:['Abgrundfrucht'],el:FRUITS[k][1],use:{fruit:k},v:400,ico:'feldration'};
const BOSSDEF={
 klinge:{n:'Meister der Stillen Klinge',rx:/erste klinge|meisterin? der stillen klinge|sorrow|kesh/i,needBoss:1,fruit:'schatten',el:'schatten'},
 pirat:{n:'Käpt’n Eisenbart Vorn',rx:/eisenbart|piratenkapit|piratenchef/i,fruit:'sturm',el:'blitz',ev:'piraten'},
 blob:{n:'Der Blob',rx:/\bblob\b|schlund der kanal/i,fruit:'schleim',el:'natur',ev:'blob'},
 mech:{n:'Professor Kurbelkopf im Hextech-Mech',rx:/kurbelkopf|hextech-mech/i,fruit:'eisen',el:'blitz',ev:'mech'},
 orc:{n:'Kriegshäuptling Gorrak Schädelspalter',rx:/gorrak|kriegshäuptling|warchief/i,fruit:'blut',el:'phys',ev:'belagerung'}};
const GTYPES=[['kopfloser-reiter',/kopflos|edric valt/i],['rattenfaenger',/rattenfänger/i],['nachtfuerst',/nachtfürst|vampirfürst|vampirgraf|vampirgräfin/i],['avatar-des-schlaefers',/schläfer|avatar|dreizehnte|13\. gott/i],['der-vollendete',/vollendete/i],['baronin-ysmeralda-nachtweih',/ysmeralda|nachtweih/i],
 ['typ_vampir',/vampir|blutsauger|nachtbrut/i],['hextech-psycho',/psycho|kristallwahn/i],['typ_kultist',/kultist|messingseel|sektier|fanatik/i],['typ_konstrukt',/golem|konstrukt|automat|mech|uhrwerk/i],['typ_leere',/leere|leeren|riss|schattenwesen/i],['typ_daemon',/dämon|teufel|imp\b/i],['typ_untoter',/skelett|untot|ghul|zombie|wiedergänger|mumie/i],['typ_geist',/geist|spuk|gespenst|banshee|irrlicht/i],
 ['typ_meervolk',/meerjung|nixe|sirene|krake|tiefsee|fischmensch/i],['typ_ork',/\bork|orc|goblin|oger/i],['typ_ratte',/ratte/i],['typ_schleim',/schleim|schlick|blobling/i],['typ_spinne',/spinne/i],['typ_wolf',/wolf|wölf|warg|hund/i],['typ_bestie',/bär|eber|bestie|troll|kanalkrokodil|krokodil/i],
 ['typ_meuchler',/meuchl|assassin|attentäter|klinge/i],['typ_pirat',/pirat|freibeuter|seeräuber|schmuggler|matrose/i],['typ_wache',/wache|wächter|büttel|garde|patrouille|inquisit/i],['typ_soeldner',/söldner|ritter|waffenknecht|knecht|krieger|soldat/i],['typ_magier',/magier|zauber|hexe|hexer|beschwörer|nekromant/i],['typ_dieb',/dieb|taschen|beutelschneider|einbrecher/i],['typ_schlaeger',/schläger|raufbold|bandit|halsabschneider|räuber|krähe|eisenzahn|nebelkind|grubenk|kämpfer/i]];
// NPC Encounter Gruppe A: exakte Profilnamen, keine mehrdeutigen Varianten.
GTYPES.splice(6,0,["typ_schlaeger", /^(?:Schläger|Faustschläger|Knüppelschläger|Gassenstecher|Improvisationskämpfer)$/i],["typ_bandit", /^(?:Bandit|Wegelagerer|Straßenräuber|Banditenspeer|Banditenschütze)$/i],["typ_dieb", /^(?:Dieb|Taschendieb|Gassenläufer|Straßendieb)$/i],["typ_wache", /^(?:Stadtwache|Stadtstreife|Torwache|Wachschütze)$/i],["typ_soeldner", /^(?:Söldner|Vertragsklinge|Schwerer Söldner|Söldnerspeer|Söldnerschütze)$/i],["typ_ritter", /^(?:Ritter|Schildritter|Schwerer Ritter|Lanzenritter|Duellritter)$/i],["typ_meuchler", /^(?:Meuchler|Klingenmeuchler|Giftmeuchler|Fernkampfmeuchler|Schleicher)$/i],["typ_berserker", /^(?:Berserker|Axtberserker|Hammerberserker|Blutberserker)$/i],["typ_pirat", /^(?:Pirat|Enterpirat|Piratenschütze|Deckschläger|Seeschurke)$/i],["typ_paladin", /^(?:Paladin|Lichtstreiter|Tempelwächter|Exorzist|Heiliger Hüter)$/i],["typ_speerkaempfer", /^(?:Speerkämpfer|Schildspeerkämpfer|Pikenträger|Hellebardier)$/i],["typ_duellant", /^(?:Duellant|Fechtmeister|Schwertmeister|Klingentänzer|Doppelklingenfechter)$/i]);
// Gegner mit mehreren Bildern: [für Frauen, für Männer] als Bildnummern. In einer Gruppe wechseln sie sich ab; womit ein Kampf beginnt, hängt am ersten Gegner.
const FOEFRAU=/(er|at|it|eb|st)in\b|hexe\b|frau\b|vampirin\b/i,FOEWAHL={typ_dieb:[[1],[2]],typ_wache:[[1],[1,2]],typ_soeldner:[[2,5],[1,3,4]],typ_magier:[[2],[1,3]],typ_schlaeger:[[1],[1,2]],typ_meuchler:[[1],[1,2,3,4]],typ_vampir:[[1],[1,2]],typ_untoter:[[2,3,4],[2,3,4]]};
function foeGesicht(k,n,e){const w=FOEWAHL[k],b='gegner_'+k;if(!w||/skelett/i.test(n))return imgUrl(b);const l=w[FOEFRAU.test(n)?0:1],en=(S.combat?.en||[]).filter(x=>x.name===e.name),h=[...String(e.ez?.feind?.n||(en[0]?.id??''))].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,0),z=l[(h+Math.max(0,en.indexOf(e)))%l.length];return z>1&&imgUrl(b+'_'+z)||imgUrl(b)}
/* Bekannte Menschen zeigen im Kampf ihr Porträt statt des Elementwesens. */
/* Tiere tragen weder Geld noch Ausrüstung. Banden wie die Kupferratten, Werwölfe und bekannte Figuren sind keine Tiere. */
const RX_TIER=/(ratten?|wolf|wölfe|warge?|hunde?|köter|spinnen?|bär|bären|eber|keiler|luchs|luchse|schlangen?|vipern?|krokodile?|fledermaus|fledermäuse|käfer|skorpione?|raubkatzen?|raubtiere?|wildkatzen?|bestien?)(?!\p{L})/iu,RX_TIER_NICHT=/kupferratte|werwolf|werwölf|bande|fänger|könig|königin|reiter|treiber|führer|zähmer|jäger|bändiger|mensch/i;
const foeTier=e=>{const n=String(e?.name||'');return RX_TIER.test(n)&&!RX_TIER_NICHT.test(n)&&e.tier!=='boss'&&!e.npcProfile&&!e.npcZ&&!Object.hasOwn(S.npcs||{},n)};
function foeMensch(e){const n=cmName(String(e?.name||''));return n&&!e.summon&&!e.undead&&!e.construct&&(mitschueler(n)||S?.rival?.name===n)?portraitUrl(n):null}
function foeImg(e){const n=String(e.ez?.feind?.art||e.name||''),neu=typeof npcBild==='function'&&npcBild(e);if(neu)return neu;if(e.krampus&&IMGS.has('exp_com_001'))return imgUrl('exp_com_001');if(e.sh&&IMGS.has('exp_com_002'))return imgUrl(/werwolf/i.test(n)||(S.exp&&S.exp.sh&&S.exp.sh.form==='werwolf')?'exp_com_003':'exp_com_002');if(npcRang(e)&&!e.boss&&e.npcProfile?.familyId==='NPC-031'&&typeof npcV==='function'){
 const v=npcV(e),p=e.npcZ?.portrait;
 if(v&&v.k===e.npcProfile.variante&&['m1','m2','w1','w2'].includes(p))return 'img/npc/031/'+v.k.toLowerCase()+'_'+p+'.webp';
 }if(npcRang(e)&&!e.boss&&e.npcProfile?.familyId==='NPC-030'&&typeof npcV==='function'){
 const v=npcV(e),z=e.npcZ;
 if(v&&v.k===e.npcProfile.variante&&['m1','m2','w1','w2'].includes(z?.portrait)){
  const art=v.k==='GIFTMISCHER'&&z.infiziert?'infiziert':v.k==='BOMBENMEISTER'&&z.fanatisch?'fanatisch':v.k.toLowerCase();
  return 'img/npc/030/'+art+'_'+z.portrait+'.webp';
 }
 }if(npcRang(e)&&!e.boss&&e.npcProfile?.familyId==='NPC-029'&&typeof npcV==='function'){
 const v=npcV(e),slot=e.npcZ?.portrait;
 if(v&&v.k===e.npcProfile.variante&&['m1','m2','w1','w2'].includes(slot))return 'img/npc/029/'+v.k.toLowerCase()+'_'+slot+'.webp';
 }return imgUrl('gegner_'+slug(n))||(e.boss&&BOSSDEF[e.boss]&&imgUrl('gegner_'+slug(BOSSDEF[e.boss].n)))||(()=>{for(const m of[n,npcF(e)?.n])if(m)for(const[k,rx]of GTYPES)if(rx.test(m)){const u=foeGesicht(k,n,e);if(u)return u}return null})()/* sagt der Name nichts, hilft die Familie */||foeMensch(e)||imgUrl('gegner_'+e.el)||imgUrl('gegner_phys')}
function bossKey(e,tier){const n=String(e.name||'');for(const k in BOSSDEF){const B=BOSSDEF[k];if(B.rx.test(n)&&(!B.needBoss||tier==='boss'))return k}return null}
function bossSummon(e,name,lvl,frac){const c=C();if(c.en.length>=7)return;const s=mkEnemy({name,tier:'normal',element:e.el,level:lvl});s.max=s.hp=Math.ceil(s.max*(frac||1));s.summon=1;s.role=null;s.boss=null;c.en.push(s);gCombat2EnemyHighlight(c,e,'reinforce','power',e.el,'Verstärkung',s.name);clog(`✦ ${name} stürzt sich in den Kampf!`);return s}
// NPC Encounter Gruppe B: exakte Profilnamen, keine mehrdeutigen Varianten.
GTYPES.splice(6,0,["typ_bogenschuetze", /^(?:Bogenschütze|Milizbogenschütze|Späher|Kriegsbogenschütze|Heckenschütze)$/i],["typ_armbrustschuetze", /^(?:Armbrustschütze|Wacharmbrustschütze|Söldnerarmbrustschütze|Hinterhaltschütze|Schwerer Armbrustschütze)$/i],["typ_jaeger", /^(?:Jäger|Waldjäger|Großwildjäger|Wilderer|Tierführer)$/i],["typ_hextech-schuetze", /^(?:Hextech-Schütze|Pyroschütze|Kryoschütze|Voltaischer Schütze|Schattenschütze)$/i],["typ_fallensteller", /^(?:Fallensteller|Wildnisfallensteller|Saboteur|Giftfallensteller|Mechanischer Fallensteller)$/i],["typ_wurfwaffenkaempfer", /^(?:Wurfwaffenkämpfer|Axtwerfer|Kampfalchemist)$/i]);
function bossAct(e){const B=BOSSDEF[e.boss];if(!B)return false;const c=C(),L=e.L;if(bossNeu(e))return bossNeuZug(c,e);e.bc=(e.bc||0)+1;
 switch(e.boss){
  case'klinge':if(e.ambush){e.ambush=0;const got=hurtHero(Math.round((dice(e.dmg[0],e.dmg[1])+e.db)*2),'schatten',e);gCombat2EnemyHighlight(c,e,got>0?'hit':'blocked','power','schatten','Schattenstich');clog(`🗡 ${e.name} bricht aus den Schatten hervor: ${got} Schaden!`);if(heroCond('poisoned',3,e))gCombat2EnemyHighlight(c,e,'poison','power','schatten','Giftstich');return true}if(e.bc%3===1){e.ambush=1;gCombat2EnemyHighlight(c,e,'ambush','power','schatten','Schattenvorbereitung');clog(`⚠ ${e.name} verschmilzt mit den Schatten. Nächste Runde kommt ein vernichtender Stich – schütze dich oder betäube ihn!`);return true}return false;
  case'pirat':if(e.bc%4===2){if(rolleWeicht(c,e,'Sturmfrucht'))return true;const got=hurtHero(dice(3,8)+L,'blitz',e);gCombat2EnemyHighlight(c,e,got>0?'hit':'blocked','power','blitz','Sturmfrucht');clog(`⚡ ${e.name} entfesselt die Kraft der Sturmfrucht: ${got} Blitzschaden!`);return true}if(e.bc%3===0&&(e.sum||0)<3){e.sum=(e.sum||0)+1;bossSummon(e,'Enterpirat',Math.max(1,L-2),.7);return true}return false;
  case'blob':return blobZug(c,e);
  case'mech':if(!e.eject&&e.hp<e.max/2){e.eject=1;const pilot=bossSummon(e,'Professor Ignaz Kurbelkopf',L,.6);if(pilot){pilot.ranged=true;gCombat2EnemyHighlight(c,e,'eject','power',e.el,'Mech-Ausstieg',pilot.name);}clog('Die Kuppel des Mechs zerspringt – der Professor springt fluchend heraus und feuert mit einer Hextech-Pistole!')}if(e.bc%3===0){if(rolleWeicht(c,e,'Kanonensalve'))return true;const got=hurtHero(dice(2,10)+L,'feuer',e);gCombat2EnemyHighlight(c,e,got>0?'hit':'blocked','power','feuer','Kanonensalve');clog(`💥 Kanonensalve des Mechs: ${got} Feuerschaden!`);return true}return false;
  case'orc':if((e.rage||0)<6){e.rage=(e.rage||0)+1;e.db++;gCombat2EnemyHighlight(c,e,'rage','power',e.el,'Raserei',e.name);clog(`${e.name} gerät tiefer in Raserei (Schaden +${e.rage}).`)}if(!e.w1&&e.hp<e.max*.6){e.w1=1;bossSummon(e,'Ork-Krieger',Math.max(1,L-2));bossSummon(e,'Ork-Krieger',Math.max(1,L-2));return true}if(!e.w2&&e.hp<e.max*.3){e.w2=1;bossSummon(e,'Ork-Schamane',Math.max(1,L-2));return true}return false}
 return false}
function fruitBtn(){const h=H(),c=C();if(!h.fruit||!FRUITS[h.fruit])return'';const F=FRUITS[h.fruit];return`<button class="sm" style="border-color:#ffd28a" data-a="fruitUse" ${c.fruitUsed?'disabled':''} title="${esc(F[4])}">✦ ${F[3]}${c.fruitUsed?' (genutzt)':''}</button>`}
function fruitUse(){const h=H(),c=C(),k=h.fruit,F=FRUITS[k];if(!F||c.fruitUsed)return false;c.fruitUsed=1;const t=target(),L=h.level,src=F[3];clog(`✦ ${src}! Die Kraft der ${F[0]} bricht aus dir hervor.`);
 if(k==='sturm')for(const e of alive())hitEnemy(e,dice(3,8)+L,'blitz',{src});
 if(k==='glut'){if(t)hitEnemy(t,dice(4,8)+L,'feuer',{src});for(const e of alive())spellcraftEnemyWrite(e,"burning",'max',2)}
 if(k==='eis')for(const e of alive())if(e.tier!=='boss'||Math.random()<.5){if(enemyApplyControlAware(e,'frozen',1))clog(e.name+' gefriert.');else clog(e.name+': Kontrollschutz')}
 if(k==='schatten'){c.decoy=(c.decoy||0)+2;clog('Zwei Schattenbilder von dir flackern auf.')}
 if(k==='schleim')for(const e of alive()){hitEnemy(e,dice(3,6)+Math.floor(L/2),'natur',{src,cond:'poisoned'});if(e.hp>0)spellcraftEnemyWrite(e,"slowed",'set',2)}
 if(k==='eisen'){const n=dice(6,6)+L;spellcraftShieldAdd(c,n);clog(`Stahl überzieht deine Haut: Schild ${n}.`)}
 if(k==='blut'){c.buff={dmg:4,ac:0,r:3};for(const e of alive())if(e.tier==='normal')spellcraftEnemyWrite(e,"feared",'set',3)}
 return true}
function fruitModal(){const it=S.inv.items.find(i=>i.uid===U.fruitPend);if(!it)return'';const k=IT[it.def].use.fruit,F=FRUITS[k],h=H();
 return`<h2>${F[0]}</h2><p>Eine Abgrundfrucht. Sie wächst nur, wo die Leere die Welt berührt, und schmeckt nach Asche und Sternen. Wer sie isst, bekommt eine Kraft – und, so heißt es, der Schläfer kennt danach seinen Namen.</p><p class="small"><b>Kraft:</b> ${esc(F[3])} – ${esc(F[4])} (einmal pro Kampf)<br><b>Dauerhaft:</b> ${Object.entries(F[2]).map(([a,b])=>a==='elPct'?Object.entries(b).map(([e,v])=>EL[e][0]+' +'+v+' %').join(', '):{init:'Initiative',ac:'RK',dodge:'Ausweichen %',regen:'Regeneration',thorns:'Dornen',hp:'max. LP',wdmg:'Waffenschaden'}[a]+' +'+b).join(', ')}<br><b>Preis:</b> Korruption +5. Man kann im ganzen Leben nur eine einzige Abgrundfrucht essen.</p>${h.fruit?`<p class="small" style="color:var(--blood)">Du hast bereits die ${FRUITS[h.fruit][0]} gegessen. Eine zweite würde dich zerreißen.</p><button class="ghost" data-a="close">Schließen</button>`:`<div class="row"><button class="pri" data-a="fruitEat">Essen</button><button class="ghost" data-a="close">Lieber nicht</button></div>`}`}
function fruitCard(){const h=H();if(!h.fruit)return'';const F=FRUITS[h.fruit];return`<div class="card" style="border-color:#ffd28a"><h3>✦ ${F[0]}</h3><p class="small" style="margin:0">Fruchtecho: <b>${esc(F[3])}</b> – ${esc(F[4])} (einmal pro Kampf). Dazu dauerhafte Kräfte deiner Frucht.</p></div>`}
function bossPrompt(){return bossFinaleDM()+bossEreignisDM()+bossEndeDM()+bossPromptOrt()+elitePrompt()}
function bossPromptOrt(){const a=STY().arc.act,h=H();const ls=[],L=S.loc;
 if(['gosse','tiefe'].includes(L)&&h.level>=4)ls.push('Der Blob (in der Kanalisation unter Gosse und Tiefe; der Obdachlose „Alter Wim“, der aus Hunger eine Abgrundfrucht aß, verschmolzen mit einem alten Schleimwesen der Kanäle; tötet Obdachlose mit ätzendem Schleim)');
 if(a>=1||h.level>=8){if(L==='hafen'||(novize()&&a===1))ls.push('Käpt’n Eisenbart Vorn (Piratenchef, Sturmfrucht; Hafen, Seereisen)');if(L==='messing')ls.push('Professor Kurbelkopf im Hextech-Mech (durchgedrehter Erfinder, Messingviertel; sein Reaktor brennt mit einer Abgrundfrucht)');if(['hain','kronhuegel','steinbezirk'].includes(L))ls.push('Kriegshäuptling Gorrak Schädelspalter (Ork-Horde, Belagerung von Hainmauer oder Stadtmauer; Blutfrucht)')}
 if(a>=1&&['gosse','gildenring','steinbezirk'].includes(L))ls.push('Meister der Stillen Klinge (Oberhaupt der Meuchler; je nach Geschichte Meisterin Sorrow oder Kesh Rabenfeder; Schattenfrucht)');
 if(!ls.length&&!h.fruit)return'';if(!ls.length)return`\nDer Held hat die ${FRUITS[h.fruit][0]} gegessen; seine Kraft „${FRUITS[h.fruit][3]}“ ist sichtbar und spürbar.`;
 return`\nBOSSE (benutze genau diese Namen und "tier":"boss", wenn es zum Kampf kommt; nicht alle auf einmal): ${ls.join('; ')}.
ABGRUNDFRÜCHTE: Seltene Früchte, die wachsen, wo die Leere die Welt berührt; wer eine isst, erhält eine übernatürliche Kraft. Manche Bosse tragen ihre Kraft durch eine solche Frucht. Man kann nur eine im Leben essen.${h.fruit?' Der Held hat die '+FRUITS[h.fruit][0]+' gegessen; seine Kraft „'+FRUITS[h.fruit][3]+'“ ist sichtbar und spürbar.':''}${novize()&&a===1?' Auf der Seereise des Novizen ist Käpt’n Eisenbart Vorn der Piratenchef.':''}`}
EVQ.blob={n:'Tod in der Kanalisation',cond:()=>H().level>=4&&['gosse','tiefe'].includes(S.loc),goal:'Herausfinden, was die Obdachlosen in der Kanalisation tötet',
 intro:()=>`In der Gosse werden Obdachlose tot aufgefunden, die Haut bis auf die Knochen zerfressen. Die Wache zuckt mit den Schultern. Spuren führen in die Kanalisation: Schleimspuren, die Stein auflösen, ein süßlich-saurer Gestank. Dort haust der Blob. In den Kanälen lebte schon lange ein kleines, scheues Schleimwesen, das sich von Abfall und Magieresten nährte. Dann aß der Obdachlose „Alter Wim“ aus Hunger eine seltsame Frucht aus der Tiefe und wurde selbst zu Schleim. Beide fanden sich und verschmolzen; seitdem ist ihr Hunger so groß, dass Menschen sterben. Wim plant nichts Böses, er steckt darin fest. Ein tragisches, unheimliches Monster. Am Ende ein Bosskampf gegen „Der Blob“.`,
 ends:{besiegt:['Der Blob ist vernichtet',()=>{addRep('Bürgerschaft',10)}],erloest:['Der alte Wim ist erlöst',()=>{addRep('Bürgerschaft',10)}],entkommen:['Der Blob ist in die Tiefe entkommen',()=>{}]}};
EVQ.mech={n:'Der durchgedrehte Erfinder',cond:()=>H().level>=9&&S.loc==='messing',goal:'Professor Kurbelkopf und seinen Hextech-Mech aufhalten',
 intro:()=>`Ein Beben erschüttert das Messingviertel: Professor Ignaz Kurbelkopf, ein verkanntes Genie, das die Messinggilde ausgelacht hat, stapft in einem haushohen Hextech-Mech durch die Werkstätten. Sein Reaktor glüht in einem unnatürlichen Licht – angetrieben von einer Abgrundfrucht. Er will der Gilde „die Zukunft zeigen“. Zivilisten in Gefahr, Rätsel um Abschaltmechanismen (echte Technik: Hebel, Druck, Stromkreise), am Ende Bosskampf gegen „Professor Kurbelkopf im Hextech-Mech“.`,
 ends:{besiegt:['Der Mech ist zerstört',()=>{addRep('Messinggilde',10)}],ueberredet:['Kurbelkopf aufgegeben, der Mech gerettet',()=>{addRep('Messinggilde',5);S.flags.kurbelkopf=1}]}};
EVQ.piraten={n:'Die Sturmflagge',cond:()=>H().level>=9&&S.loc==='hafen'&&!novize(),goal:'Käpt’n Eisenbart Vorn und seine Piraten stellen',
 intro:()=>`Die „Sturmflagge“ liegt im Hafen von Valcrest – getarnt als Handelsschiff. Käpt’n Eisenbart Vorn, ein Piratenchef mit der Kraft der Sturmfrucht, entführt Händler und plündert Lagerhäuser. Eine Jagd über Docks, Takelage und Schmugglertunnel; am Ende ein Bosskampf gegen „Käpt’n Eisenbart Vorn“ an Deck.`,
 ends:{besiegt:['Eisenbart ist besiegt',()=>{addRep('Händlerbund',10);addRep('Krone',5)}],festgenommen:['Eisenbart hat sich ergeben und ist festgenommen',()=>{addRep('Händlerbund',10);addRep('Krone',5)}],entkommen:['Die Sturmflagge ist entkommen',()=>{}]}};
EVQ.belagerung={n:'Die Ork-Belagerung',cond:()=>H().level>=11&&['hain','kronhuegel','steinbezirk'].includes(S.loc),goal:'Die Belagerung durch die Ork-Horde brechen',
 intro:()=>`Kriegshörner vor den Mauern: Eine Ork-Horde unter Kriegshäuptling Gorrak Schädelspalter belagert die Hainmauer. Die Stadt ist geschwächt, Bürger und Wache müssen zusammenstehen. Mehrere Szenen: Mauern verteidigen, Ausfälle, eine Bresche, Verbündete gewinnen. Am Ende ein Bosskampf gegen „Kriegshäuptling Gorrak Schädelspalter“ inmitten der Schlacht.`,
 ends:{zurueckgeschlagen:['Die Horde ist zurückgeschlagen',()=>{addRep('Krone',10);addRep('Silberne Lanze',10);addRep('Druidenkreis',10)}],durchbruch:['Die Orks brechen durch',()=>{addRep('Druidenkreis',-10);STY().news.push('Die Orks haben den Hain verwüstet.')}]}};

/* ============ Intrige im Arkanum gegen Hextech ============ */
function haleState(){return(EVS().hale||{}).end||null}
function halePrompt(){if(inPrologue())return'';const a=STY().arc.act,nov=novize(),e=haleState();if(!['arkanum','messing'].includes(S.loc))return'';
 return`\nINTRIGE IM ARKANUM: Magister Corvin Hale (Lehrer für Bann- und Schutzmagie) hält Hextech für Entweihung der Magie („Magie ist Kunst, keine Maschine“). Im Unterricht ist er charismatisch und fair, heimlich intrigiert er, um Hextech zurückzudrängen: Er lobbyiert im Senat (Verhaftungen von Hextech-Tüftlern, Kristallsteuern), lässt Werkstätten im Messingviertel sabotieren, streut Gerüchte über Kristallfieber, sucht Nähe zur Gilde der Macht und wirbt begabte Schüler für seinen „Zirkel der reinen Kunst“ an. Er ist nicht der Drahtzieher des verbotenen Buchs, aber seine Intrigen verwischen dessen Spuren.${nov?' Den Novizen will er für den Zirkel gewinnen.':''}${e?' Stand: '+({beigetreten:'Der Held gehört zum Zirkel.',entlarvt:'Hale ist entlarvt und hasst den Helden.',doppelspiel:'Der Held spielt im Zirkel ein doppeltes Spiel.'}[e]||''):''}`}
EVQ.hale={n:'Der Zirkel der reinen Kunst',cond:()=>novize()&&H().level>=3&&S.loc==='arkanum',goal:'Entscheiden, wie du zu Magister Hales Intrige gegen Hextech stehst',
 intro:()=>`Magister Corvin Hale lädt den Novizen nach dem Unterricht zu Tee und Gebäck ein. Er lobt sein Talent und deutet an, dass es einen Zirkel gibt, der „die Magie vor den Maschinen schützt“. Es folgen kleine Gefälligkeiten: einen Brief in den Senat bringen, in einer Werkstatt „etwas nachsehen“, einen Hextech-Schüler beobachten. Nach und nach wird klar: Sabotage, Verleumdung, Verhaftungen. Der Held kann beitreten, Hale entlarven oder ein doppeltes Spiel treiben.`,
 ends:{beigetreten:['Dem Zirkel beigetreten',()=>{addRep('Akademie',5);addRep('Messinggilde',-15);STY().fronts.messing=Math.max(0,(STY().fronts.messing||0)-1);STY().fronts.senat=Math.min(6,(STY().fronts.senat||0)+1)}],
  entlarvt:['Hale entlarvt',()=>{addRep('Messinggilde',15);addRep('Akademie',-5);if(!S.rival)S.rival={name:'Magister Corvin Hale',role:'Lehrer und Kopf des Zirkels der reinen Kunst',w:0,l:0,notes:[]};conseqAdd('Magister Hale rächt sich: Prüfungen werden schwerer, Gerüchte über den Helden machen die Runde.',4)}],
  doppelspiel:['Doppeltes Spiel im Zirkel',()=>{addRep('Messinggilde',5);S.flags.haleSpion=1}]}};

/* ============ Vampire, Messingseelen, Hextech-Psychos ============ */
EVQ.vampire={n:'Blut im Kronhügel',cond:()=>H().level>=6&&['kronhuegel','tempel','steinbezirk'].includes(S.loc)&&(nightHour(20,24)||nightHour(0,4)),goal:'Den blutleeren Toten auf den Grund gehen',
 intro:()=>`Bei Nacht findet man Tote ohne einen Tropfen Blut, zwei feine Male am Hals. Die Spur führt in die feine Gesellschaft: In einem Salon auf dem Kronhügel, dem „Haus der Nachtrosen“, empfängt die Baronin Ysmeralda Nachtweih nur nach Sonnenuntergang. Vampire – alt, kultiviert, gefährlich, mit Dienern in der Wache und Gläubigern im Senat. Ermittlung über mehrere Szenen: Zeugen, Spiegel, Knoblauchhändler, Grabregister, eine Einladung zum Ball. Am Ende Konfrontation, Bosskampf gegen „Baronin Ysmeralda Nachtweih“ möglich – oder ein Handel.`,
 ends:{ausgeloescht:['Die Vampire sind vernichtet',()=>{addRep('Kirche der Zwölf',10);addRep('Bürgerschaft',5)}],pakt:['Ein Pakt mit der Baronin',ch=>{addKorr(10);addRep('Krone',5);S.flags.vampirpakt=1;H().cu+=3000;ch.push(['+'+fm(3000),1]);conseqAdd('Die Baronin bittet um einen Gefallen – nachts, ohne Fragen.',6)}],erloest:['Die Baronin erlöst, die Blutlinie gebrochen',ch=>{addRep('Kirche der Zwölf',5);gainXP(200,ch)}]}};
EVQ.sekte={n:'Die Messingseelen',cond:()=>H().level>=7&&['messing','gosse'].includes(S.loc),goal:'Die Sekte der Messingseelen durchschauen',
 intro:()=>`Im Messingviertel verschwinden Arbeiter und tauchen verändert wieder auf: Arme aus Messing, Augen aus Kristall, Herzen, die im Takt von Zahnrädern schlagen. Die Sekte der „Messingseelen“ predigt, das Fleisch sei schwach und Hextech die Erlösung. Ihr Anführer, „Der Vollendete“, besteht fast nur noch aus Maschine. Viele Mitglieder wurden aus Armut angelockt; manche bereuen. Die Sekte kann dem Helden ein Implantat anbieten. Mögliche Enden: zerschlagen (Bosskampf gegen „Der Vollendete“), verbündet (Implantat annehmen) oder die Reuigen befreien.`,
 ends:{zerschlagen:['Die Messingseelen sind zerschlagen',()=>{addRep('Messinggilde',10);addRep('Bürgerschaft',5)}],verbuendet:['Ein Hextech-Implantat angenommen',ch=>{S.flags.implantat=1;addRep('Kirche der Zwölf',-10);ch.push(['Hextech-Implantat: +1 RK, +2 Initiative, Blitz +10 %',1])}],befreit:['Die Reuigen befreit',()=>{addRep('Bürgerschaft',10);addRep('Messinggilde',5)}]}};
EVQ.psycho={n:'Hextech-Psychos',rep:6,cond:()=>H().level>=3&&['messing','gosse','hafen'].includes(S.loc)&&(nightHour(20,24)||nightHour(0,4))&&((STY().fronts.messing||0)>=1||Math.random()<.3),goal:'Die durchgedrehten Kristallsüchtigen überstehen',
 intro:()=>`Aus einer Gasse taumeln ein bis drei Hextech-Psychos: Menschen, deren Adern von Magiekristallen blau glühen, die zucken, lachen und schreien – wahnsinnig geworden durch Kristallstaub und billige Implantate. Sie sind gefährlich, aber Opfer. Kampf mit Gegnern namens „Hextech-Psycho“ (Element Blitz, Stufe nahe Heldenstufe) – oder sie mit Arkanem Wissen oder Medizin beruhigen und den Kristall entfernen.`,
 ends:{besiegt:['Die Psychos sind niedergestreckt',()=>{}],geheilt:['Einen Psycho gerettet',ch=>{addRep('Bürgerschaft',3);gainXP(40,ch)}],geflohen:['Den Psychos ausgewichen',()=>{}]}};

/* ============ Internat: Häuser, Duelle, Turniere ============ */
const AHOUSES={glut:['Haus Glutfeder','feuer','Mut und Leidenschaft','#d9542b','Magistra Ilvane Sorrel'],quell:['Haus Tiefenquell','frost','Weisheit und Geduld','#3d8fd1','Archivarin Mirela Quast'],sturm:['Haus Sturmkrone','blitz','Ehrgeiz und Tempo','#9b7be0','Magister Odo Brask'],wurzel:['Haus Wurzelstein','natur','Treue und Fleiß','#5f9e4a','Alt-Druide Hesper Moos'],nacht:['Haus Nachtspiegel','schatten','List und Geheimnisse','#8a8fa8','Meisterin Liora Vane']};
const CLASSM={glut:['Tamsin Feuerlock (hitzköpfig, loyal)','Bram Ascher (Großmaul mit gutem Herz)','Ilka Rotdorn (ehrgeizige Duellantin)'],quell:['Odile Wintermoor (stille Bücherwürmin)','Fenn Tauber (zerstreuter Tüftler)','Mira Lunwasser (scharfzüngige Klassenbeste)'],sturm:['Cassius Blitzhain (arrogant und brillant)','Vela Donnerkiel (Wettkampftier)','Joran Funke (Spaßvogel)'],wurzel:['Hanne Moosgrund (gutmütig und stark)','Pip Erlenhof (schüchternes Pflanzengenie)','Tobin Eichhart (Dickkopf)'],nacht:['Selene Graumark (undurchschaubar)','Rook Schattenfeld (Gerüchteschmied)','Liesel Nebelweg (Illusionistin und Streichespielerin)']};
function ACAD(){if(!S.acad){const st=H().st,b=[['glut',Math.max(st.STR,st.KON)],['quell',st.INT],['sturm',st.CHA],['wurzel',st.WEI],['nacht',st.GES]].sort((a,b)=>b[1]-a[1])[0][0];S.acad={house:b,pts:{glut:0,quell:0,sturm:0,wurzel:0,nacht:0},cups:0,month:Math.floor((S.day-1)/30)}}return S.acad}
const cmName=x=>x.split(' (')[0];
/* Mitschüler ohne eigenes Bild: menschliches Gesicht aus der Magiergruppe. Duellgegner heißen „Name (Haus)“. */
const CLASSW=new Set(['Tamsin Feuerlock','Ilka Rotdorn','Odile Wintermoor','Mira Lunwasser','Vela Donnerkiel','Hanne Moosgrund','Selene Graumark','Liesel Nebelweg']);
function mitschueler(n){const x=cmName(String(n||''));return Object.values(CLASSM).flat().some(y=>cmName(y)===x)?{n:x,g:CLASSW.has(x)?'w':'m'}:null}
function acadPts(k,n,ch){const a=ACAD();a.pts[k]=Math.max(0,(a.pts[k]||0)+n);if(ch&&k===a.house&&n)ch.push([AHOUSES[k][0]+' '+sg(n)+' Punkte',n>0])}
function acadDay(){if(!novize())return;const a=ACAD();for(const k in a.pts)if(k!==a.house)a.pts[k]+=rnd(12);const mo=Math.floor((S.day-1)/30);if(mo!==a.month){a.month=mo;const win=Object.entries(a.pts).sort((x,y)=>y[1]-x[1])[0][0];const t=`Hauspokal des Monats: ${AHOUSES[win][0]} gewinnt mit ${a.pts[win]} Punkten.`;if(win===a.house){a.cups++;addRep('Akademie',5);gainXP(100);S.log.push({who:'sys',text:t+' Dein Haus feiert im Großen Saal!',relic:1})}else S.log.push({who:'sys',text:t});STY().news.push(t);for(const k in a.pts)a.pts[k]=0}}
const tournDay=()=>dom()%10===0;
function acadPrompt(){if(!novize())return rektorinPrompt();const a=ACAD(),H5=AHOUSES[a.house];if(S.loc!=='arkanum')return`\nDer Held gehört im Arkanum zu ${H5[0]} (Mitschüler: ${CLASSM[a.house].map(cmName).join(', ')}).`;
 return`\nINTERNATSLEBEN IM ARKANUM: Die Akademie ist ein Internat. Tagesablauf: Weckglocke, Frühstück im Großen Saal an den Haustischen, Unterricht, Mittagessen, Lernstunden in der Bibliothek, Abendessen, Gemeinschaftsraum, Sperrstunde um 22 Uhr (wer erwischt wird, kostet sein Haus Punkte). Schlafsäle nach Häusern, Hauslehrer, Vertrauensschüler, Briefe von daheim, Streiche, Freundschaften, erste Verliebtheiten, Prüfungsangst. Lass Mitschüler in fast jeder Akademieszene vorkommen.
FÜNF HÄUSER: ${Object.entries(AHOUSES).map(([k,v])=>`${v[0]} (${v[1]==='feuer'?'Feuer':v[1]==='frost'?'Frost':v[1]==='blitz'?'Blitz':v[1]==='natur'?'Natur':'Schatten'}; ${v[2]}; Hauslehrer ${v[4]}; Punkte ${a.pts[k]})`).join(' | ')}.
DER HELD gehört zu ${H5[0]} (${a.wahl==='selbst'?'selbst gewählt, vom „Prisma der Wahl“ bestätigt':'vom „Prisma der Wahl“ zugeteilt'}). Mitschüler im eigenen Haus: ${CLASSM[a.house].join(', ')}. Aus anderen Häusern: ${Object.entries(CLASSM).filter(([k])=>k!==a.house).map(([k,v])=>AHOUSES[k][0].replace('Haus ','')+': '+v.map(cmName).join(', ')).join('; ')}.
HAUSPUNKTE: Gute Leistungen, Mut und Hilfsbereitschaft bringen dem Haus des Helden Punkte, Regelbrüche kosten welche. Melde sie als "hauspunkte": −20 bis +20.${tournDay()?' HEUTE ist das Turnier der fünf Häuser im Duellsaal.':''}${rektorinPrompt()}`}
function duelStart(kind){const a=ACAD(),h=H();if(S.combat||U.busy)return;closeModal();
 let opp,tier='normal',lv=h.level;if(kind==='training'){if(S.flags.duelDay===S.day)return;S.flags.duelDay=S.day;const k=pick(Object.keys(CLASSM));opp=[k,cmName(pick(CLASSM[k]))]}
 else{const t=S.turnier&&S.turnier.day===S.day?S.turnier:(S.turnier={day:S.day,round:1});const others=Object.keys(AHOUSES).filter(k=>k!==a.house);const k=t.round===3?Object.entries(a.pts).filter(([x])=>x!==a.house).sort((x,y)=>y[1]-x[1])[0][0]:pick(others);opp=[k,cmName(pick(CLASSM[k]))];tier=t.round>=2?'elite':'normal';lv=h.level+(t.round===3?1:0)}
 advMin(30);startCombat([{name:opp[1]+' ('+AHOUSES[opp[0]][0].replace('Haus ','')+')',tier,element:AHOUSES[opp[0]][1],level:lv,fernkampf:true}]);if(S.combat){S.combat.duel={kind,house:opp[0],name:opp[1]};clog(kind==='training'?'Übungsduell im Duellsaal: Schutzrunen leuchten auf, niemand stirbt hier – wer fällt, verliert.':`Turnier der fünf Häuser – Runde ${S.turnier.round} von 3! Die Ränge jubeln.`)}save();render()}
function duelEnd(win){if(C().duel.kind.startsWith('d_'))return dmDuellEnde(win);if(C().duel.kind.startsWith('k_'))return kDuelEnd(win);if(C().duel.kind.startsWith('g_'))return gDuelEnd(win);if(C().duel.kind.startsWith('t_'))return techDuelEnd(win);if(C().duel.kind.startsWith('a_'))return arenaEnde(win);const c=C(),d=c.duel,h=H(),ch=[];S.combat=null;h.hp=Math.max(Math.ceil(maxHp()/2),h.hp);const a=ACAD();let txt;
 if(d.kind==='training'){acadPts(a.house,win?5:1,ch);gainXP(epDuell(win),ch);txt=`Übungsduell gegen ${d.name}: ${win?'gewonnen':'verloren'}.`}
 else{const t=S.turnier;if(win&&t.round<3){acadPts(a.house,10,ch);t.round++;txt=`Turnier, Runde ${t.round-1} gegen ${d.name} gewonnen. Runde ${t.round} wartet.`}
  else if(win){acadPts(a.house,50,ch);gainXP(Math.max(150,epTeil(EPW.turnier)),ch);addRep('Akademie',5);const it=makeItem(pick(['fokus','zauberstab','gefaess']),2);S.inv.items.push(it);autoPlace(it);ch.push(['Turnierpreis: '+itemName(it),1]);S.turnier=null;S.memory.push('Der Held hat das Turnier der fünf Häuser gewonnen.');txt=`Turnier gewonnen! Finale gegen ${d.name}.`}
  else{acadPts(a.house,3*(t.round-1),ch);S.turnier=null;txt=`Im Turnier in Runde ${t.round} gegen ${d.name} ausgeschieden.`}}
 S.log.push({who:'sys',text:txt,chips:ch});save();render();dm({kind:'duel',text:txt,combatFinale:gCombat2Finale(c)})}
function acadOffers(){if(!novize()||S.loc!=='arkanum'||S.combat)return[];const o=[],m=S.min??420,a=ACAD();
 if(m>=420&&m<1320&&S.flags.duelDay!==S.day)o.push(`<button class="opt" data-a="duel" data-v="training"><span><b>Übungsduell im Duellsaal</b><br><span class="small mute">Gegen Mitschüler, ohne Lebensgefahr · Hauspunkte und EP</span></span></button>`);
 if(tournDay()&&m>=780&&m<1200&&(!S.turnier||S.turnier.day!==S.day||S.turnier.round<=3))o.push(`<button class="opt" data-a="duel" data-v="turnier" style="border-color:${AHOUSES[a.house][3]}"><span><b>Turnier der fünf Häuser</b><br><span class="small mute">${S.turnier&&S.turnier.day===S.day?'Runde '+S.turnier.round+' von 3':'Drei Runden, Preis für den Sieger'} · für ${AHOUSES[a.house][0]}</span></span></button>`);
 return o}
function acadCard(){if(!novize())return'';const a=ACAD(),mx=Math.max(1,...Object.values(a.pts));return`<div class="card" style="border-color:${AHOUSES[a.house][3]}">${tutImg('haus_'+a.house,'hc-crest','')}<h3>${AHOUSES[a.house][0]}</h3><p class="small mute" style="margin:0 0 8px">${AHOUSES[a.house][2]} · Hauslehrer ${AHOUSES[a.house][4]} · Pokale: ${a.cups}</p>${Object.entries(AHOUSES).map(([k,v])=>`<div class="small" style="display:grid;grid-template-columns:8.5em 1fr 2.5em;gap:8px;align-items:center;margin-bottom:4px"><span style="${k===a.house?'font-weight:600':''}">${v[0].replace('Haus ','')}</span><div class="bar"><i style="width:${a.pts[k]/mx*100}%;background:${v[3]}"></i></div><span style="text-align:right">${a.pts[k]}</span></div>`).join('')}<p class="small mute" style="margin:6px 0 0">Meiste Punkte am Monatsende: Hauspokal. Turniere am 10., 20. und 30.</p></div>`}
function hausModal(){const sel=U.hsel,E={feuer:'Feuer',frost:'Frost',blitz:'Blitz',natur:'Natur',schatten:'Schatten'};
 return`<div class="tut-top"><svg class="tut-ico hw-prisma" viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="M2 27l13-3" stroke="#f3ead6" stroke-width="2"/><path d="M30 20l16-10" stroke="#ff8a4d" stroke-width="2"/><path d="M31 22l15-5" stroke="#6fc3ff" stroke-width="2"/><path d="M32 24l14 0" stroke="#b58cff" stroke-width="2"/><path d="M33 26l13 5" stroke="#8fd36b" stroke-width="2"/><path d="M34 28l12 10" stroke="#8f9bd6" stroke-width="2"/><path d="M23 6L6 39h34z" fill="#12343c" stroke="#d9b878" stroke-width="2"/><path d="M23 6l4 33" stroke="#d9b87880" stroke-width="1.4"/></svg><span class="tut-prog">Erster Abend</span></div>
 <div class="tut-body"><h2 class="tut-h" id="tutH">Das Prisma der Wahl</h2><div class="tut-tr vc-modular-divider" aria-hidden="true"></div><p class="tut-p" id="tutD">Fünf Banner über den Haustischen. Tippe dein Haus an – oder überlass die Wahl dem Prisma.</p>
 <div class="hw-row" role="radiogroup" aria-label="Die fünf Häuser">${Object.entries(AHOUSES).map(([k,v])=>`<button class="hw-ban${sel===k?' on':''}${imgUrl('haus_'+k)?' cr':''}" role="radio" aria-checked="${sel===k}" aria-label="${v[0]}: ${E[v[1]]}, ${v[2]}" data-a="hwSel" data-v="${k}" style="--hc:${v[3]}">${imgUrl('haus_'+k)?tutImg('haus_'+k,'hw-crest',''):tutImg('fx_'+v[1],'hw-ico','')}<span class="hw-n">${v[0].replace('Haus ','')}</span></button>`).join('')}</div>
 ${sel?`<p class="tut-p hw-info"><b>${AHOUSES[sel][0]}</b> · ${E[AHOUSES[sel][1]]} · ${AHOUSES[sel][2]}<br><span class="small">Hauslehrer: ${AHOUSES[sel][4]}<br>Mitschüler: ${CLASSM[sel].map(cmName).join(', ')}</span></p>`:'<p class="tut-p tut-more">Das Haus bestimmt Schlafsaal, Haustisch, Hauslehrer und Mitschüler – nicht deine Magierichtung.</p>'}</div>
 <div class="tut-act"><button class="tut-b gold" data-a="hwGo"${sel?'':' disabled'}>${sel?'Beitreten':'Banner wählen'}</button><button class="tut-b dark" data-a="hwRnd">Das Prisma entscheidet</button></div>`}
function hausOpen(){if(!S||!S.flags||!S.flags.hauswahl)return;U.hausWahl=1;panOpen(hausModal(),'tutD');if(U.hsel){const bd=$('#mbox .tut-body');if(bd)bd.scrollTop=bd.scrollHeight}}
function hausSet(k,how){if(!AHOUSES[k])return;S.acad={house:k,pts:{glut:0,quell:0,sturm:0,wurzel:0,nacht:0},cups:0,month:Math.floor((S.day-1)/30),wahl:how};delete S.flags.hauswahl;U.hausWahl=0;U.hsel=null;closeModal();
 S.memory.push(`Tag ${S.day}, erster Abend: ${H().name} kam ${how==='prisma'?'vom Prisma der Wahl zugeteilt':'nach eigener Wahl'} in ${AHOUSES[k][0]}.`);if(how==='prisma')toast('Das Prisma leuchtet auf: '+AHOUSES[k][0]);
 save();render();dm({kind:'start'});U.tourI=0;setTimeout(()=>tutOpen(),300)}
const studyB=()=>Object.values(S.studyB||{}).filter(v=>v>=2).length;

/* ============ Kaserne der Silbernen Lanze ============ */
const KAMERADEN={klinge:['Edda Silberklinge','Jasper Hohenfels'],stange:['Rurik Speerhand','Wenna Lanzfeld'],wucht:['Gunnar Hammerfaust','Brida Kesselbach'],fern:['Lio Pfeilsang','Tessa Wildfang'],schild:['Matthis Wallbrecht','Nora Eisentor'],feuer:['Kai Rußflint','Zora Funkenschlag']};
const LRIV={klinge:'stange',stange:'klinge',wucht:'feuer',feuer:'wucht',fern:'schild',schild:'fern'};
const KNIGHTS=[['Ser Hadrian Ashgrove','ashgrove','ehrenhaft und streng'],['Ser Gerwin Morvaine','morvaine','kühl und ehrgeizig'],['Dame Lysette Drakemoor','drakemoor','reich und spöttisch'],['Ser Aurel Vell','vell','fromm und verschwiegen']];
const LRANKS=[['Knappe',0,0,{}],['Waffenträger',30,5,{ac:1}],['Ritteranwärter',60,10,{wdmg:1,init:2}],['Ritter',90,15,{hp:5,save:1}]];
const SURV=['Feuer mit Feuerstein, Stahl und Zunderschwamm','Wasser finden, abkochen und filtern','Laubhütte als Unterschlupf','den Polarstern über den Großen Wagen finden','Schattenstab und Sonnenstand als Kompass','essbare Pflanzen (Brennnessel, Sauerampfer) erkennen und giftige (Fingerhut, Tollkirsche) meiden','Spuren lesen (Trittsiegel von Wolf, Hirsch, Wildschwein)','Knoten: Palstek und Mastwurf','Erste Hilfe: Druckverband und Unterkühlung','Wetterzeichen an Wolken und Wind'];
const knappeL=()=>H().origin==='knappe';
function LZ(){if(!S.lanze)S.lanze={ehre:0,rank:0,pts:{klinge:0,stange:0,wucht:0,fern:0,schild:0,feuer:0},month:Math.floor((S.day-1)/30),horse:{n:pick(['Sturmwind','Asche','Morgenrot','Eisenhuf','Distel','Graufell']),bond:10},knight:pick(KNIGHTS),feld:null,lastFeld:-99,gunst:null,ritter:false,wins:0};return S.lanze}
const mySchool=()=>H().mentor?MENTORS[H().mentor][2]:null;
const schoolName=k=>({klinge:'Schwertschule',stange:'Lanzenschule',wucht:'Wuchtschule',fern:'Schützenschule',schild:'Schildschule',feuer:'Hextech-Schule'})[k];
function lzPts(k,n,ch){if(!k)return;const L=LZ();L.pts[k]=Math.max(0,(L.pts[k]||0)+n);if(ch&&k===mySchool()&&n)ch.push([schoolName(k)+' '+sg(n),n>0])}
function lzEhre(n,ch){const L=LZ();L.ehre=clamp(L.ehre+n,-100,100);if(ch&&n)ch.push(['Ehre '+sg(n),n>0])}
function lanzeTick(){if(!knappeL())return;const L=LZ(),h=H();let r=0;for(let i=1;i<LRANKS.length;i++){const[n,e,lv]=LRANKS[i];if(L.ehre>=e&&h.level>=lv&&(i<3||L.ritter))r=i}if(r>L.rank){L.rank=r;const t=`Beförderung: Du bist jetzt ${LRANKS[r][0]} der Silbernen Lanze.`;S.log.push({who:'sys',text:t,relic:1});S.memory.push(t);toast(LRANKS[r][0]);addRep('Silberne Lanze',5)}}
function lanzeDay(){if(!knappeL())return;const L=LZ();for(const k in L.pts)if(k!==mySchool())L.pts[k]+=rnd(10);const mo=Math.floor((S.day-1)/30);if(mo!==L.month){L.month=mo;const win=Object.entries(L.pts).sort((a,b)=>b[1]-a[1])[0][0];const t=`Waffenschau der Lanze: Die ${schoolName(win)} holt den Monatswimpel.`;if(win===mySchool()){addRep('Silberne Lanze',5);gainXP(100);S.log.push({who:'sys',text:t+' Deine Schule feiert!',relic:1})}else S.log.push({who:'sys',text:t});STY().news.push(t);for(const k in L.pts)L.pts[k]=0}}
const lTournDay=()=>dom()%10===5;
function lanzePrompt(){if(!knappeL())return'';return lanzeLage()+tierPrompt()+tugendPrompt()+eidPrompt()+lichtPrompt()+jagdPrompt()}
function lanzeLage(){const L=LZ(),ms=mySchool(),h=H();if(S.loc!=='kronhuegel'&&!L.feld)return`\nKNAPPE DER SILBERNEN LANZE: Rang ${LRANKS[L.rank][0]}, Ehre ${L.ehre} (melde "ehre" −10..10), ${ms?schoolName(ms):'noch keine Waffenschule'}, Dienstherr ${L.knight[0]}, Pferd ${L.horse.n}.`;
 return`\nKASERNE DER SILBERNEN LANZE: Tagesablauf mit Weckhorn, Morgenappell, Exerzieren, Stalldienst, Waffenpflege, Wachdienst, Abendmesse und Zapfenstreich; Stuben mit Kameraden, Spott und Zusammenhalt, Sold, Strafdienste, Briefe von daheim. Lass Kameraden in fast jeder Kasernenszene vorkommen.
WAFFENSCHULEN IN RIVALITÄT (statt Häusern): ${Object.entries(MENTORS).map(([k,m])=>`${schoolName(m[2])} unter ${m[0]} (Kameraden: ${KAMERADEN[m[2]].join(', ')}; Ruhm ${L.pts[m[2]]})`).join(' | ')}. Erzrivalen: Schwert gegen Lanze, Wucht gegen Hextech (die alten Schulen verachten die Hextech-Waffen als Spielzeug), Schützen gegen Schild. ${ms?'Der Held gehört zur '+schoolName(ms)+'; Erzrivale ist die '+schoolName(LRIV[ms])+'.':'Der Held hat sich noch keiner Schule angeschlossen.'}
RANG: ${LRANKS[L.rank][0]} (Ränge: Knappe, Waffenträger, Ritteranwärter, Ritter). EHRE ${L.ehre} (Ehrenkodex: Wort halten, Schwache schützen, Mut, Treue). Melde Ehre als "ehre": −10 bis +10. Den Ritterschlag (nur als großer Höhepunkt, frühestens Akt 3) meldest du mit "ritterschlag": true.
DIENSTHERR: ${L.knight[0]} (${HOUSES[L.knight[1]][0]}, ${L.knight[2]}); der Held dient ihm als Knappe bei Hofe.
PFERD: ${L.horse.n}, Bindung ${L.horse.bond}/100.${L.gunst?' Der Held trägt die Gunst (Halstuch) von '+HOUSES[L.gunst][0]+'.':' Bei Turnieren kann eine Adlige oder ein Adliger dem Helden eine Gunst schenken; melde das als "gunst":"morvaine|ashgrove|drakemoor|vell|valcrest".'}${lTournDay()?' HEUTE ist Lanzenturnier auf dem Kronhügel.':''}${L.feld?' FELDÜBUNG läuft (Tag '+L.feld.stage+'/3).':''}`}
function lzOffers(){if(!knappeL()||S.combat)return[];const L=LZ(),o=[...eidOffers(),...lichtOffers(),...weihOffer(),...tierOffer(),...jagdOffers()],m=S.min??420,f=S.flags;
 if(L.feld)return[`<button class="opt" data-a="lz" data-v="feld"><span><b>Feldübung fortsetzen</b><br><span class="small mute">Tag ${L.feld.stage} von 3 im Wald vor der Hainmauer</span></span></button>`];
 if(S.loc!=='kronhuegel')return o;
 if(squirePracticeAllowed())o.push(`<button class="opt" data-a="lz" data-v="disciplinae:open"><span><b>Liber Disciplinae – Prüfungswerkstatt</b><br><span class="small mute">Unterricht, Waffengang mit den Meistern und die Prüfungen der Jäger</span></span></button>`);
 if(m>=420&&m<1260&&f.lzUeb!==S.day)o.push(`<button class="opt" data-a="lz" data-v="uebung"><span><b>Übungskampf auf dem Exerzierplatz</b><br><span class="small mute">Gegen einen Kameraden ${mySchool()?'der '+schoolName(LRIV[mySchool()]):''} · Ruhm und EP</span></span></button>`);
 if(f.lzStall!==S.day)o.push(`<button class="opt" data-a="lz" data-v="stall"><span><b>Stalldienst bei ${esc(L.horse.n)}</b><br><span class="small mute">Bindung ${L.horse.bond}/100 · 30 Minuten</span></span></button>`);
 if(m>=480&&m<1200&&f.lzWache!==S.day)o.push(`<button class="opt" data-a="lz" data-v="wache"><span><b>Wachdienst und Patrouille</b><br><span class="small mute">Mit einem Kameraden durch die Stadt · 3 Stunden</span></span></button>`);
 if(m>=480&&m<1260&&f.lzDienst!==S.day)o.push(`<button class="opt" data-a="lz" data-v="dienst"><span><b>Dienst bei ${esc(L.knight[0])}</b><br><span class="small mute">Rüstung, Botengänge, Hof · 3 Stunden</span></span></button>`);
 if(lTournDay()&&m>=600&&m<1140&&!(S.lturn&&S.lturn.day===S.day&&S.lturn.done))o.push(`<button class="opt" data-a="lz" data-v="turnier" style="border-color:var(--gold)"><span><b>Lanzenturnier</b><br><span class="small mute">Tjost, dann Schwertkampf im Finale · ${S.lturn&&S.lturn.day===S.day?'Finale wartet':'drei Lanzengänge'}</span></span></button>`);
 if(H().level>=2&&S.day-L.lastFeld>=7)o.push(`<button class="opt" data-a="lz" data-v="feldStart"><span><b>Feldübung: drei Tage im Wald</b><br><span class="small mute">Survival vor der Hainmauer · Bewertung durch den Ausbilder</span></span></button>`);
 return o}
function lzAct(v){if(typeof v==='string'&&v.startsWith('disciplinae:')){squirePracticeAction(v);return;}if(v==='weihe'){weihAct();return}if(typeof v==='string'&&v.startsWith('tugend:')){tugendAct(v);return}if(typeof v==='string'&&v.startsWith('licht:')){lichtAct(v);return}if(typeof v==='string'&&v.startsWith('jagd:')){jagdAct(v);return}const L=LZ(),h=H(),f=S.flags,ms=mySchool();if(U.busy||S.combat)return;
 if(v==='stall'){f.lzStall=S.day;advMin(30);L.horse.bond=Math.min(100,L.horse.bond+5+rnd(4));toast(L.horse.n+': Bindung '+L.horse.bond);save();render();return}
 if(v==='uebung'){f.lzUeb=S.day;const k=ms?LRIV[ms]:pick(Object.keys(KAMERADEN));const n=pick(KAMERADEN[k]);advMin(30);startCombat([{name:n+' ('+schoolName(k)+')',tier:'normal',element:'phys',level:h.level}]);if(S.combat){S.combat.duel={kind:'k_uebung',school:k,name:n};clog('Übungskampf mit stumpfen Waffen: Wer fällt, verliert – niemand stirbt.')}save();render();return}
 if(v==='wache'){f.lzWache=S.day;advMin(180);const k=pick(Object.keys(KAMERADEN));const d=pick(['steinbezirk','hafen','gildenring','gosse','tempel']);npcChangeDistrict(d);dm({kind:'visit',say:'Ich trete zum Wachdienst an.',text:`Wachdienst der Silbernen Lanze mit Kamerad ${pick(KAMERADEN[k])} in ${DIST[d].n}. Baue eine glaubwürdige Situation mit moralischer Wahl ein (Bestechung, ein Dieb aus Hunger, eine Schlägerei, ein Adliger, der sich über das Gesetz stellt). Je nach Entscheidung "ehre" vergeben.`});return}
 if(v==='dienst'){f.lzDienst=S.day;advMin(180);dm({kind:'visit',say:`Ich melde mich zum Dienst bei ${L.knight[0]}.`,text:`Knappendienst bei ${L.knight[0]} (${HOUSES[L.knight[1]][0]}, ${L.knight[2]}): Rüstung anlegen, Pferd satteln, Botengänge, Aufwartung bei Hofe. Verknüpfe es mit den Intrigen der Adelshäuser; manchmal erfährt der Held dabei etwas, das er nicht wissen sollte.`});return}
 if(v==='turnier'){const t=S.lturn&&S.lturn.day===S.day?S.lturn:(S.lturn={day:S.day,stage:1});if(t.stage===1){advMin(60);const bon=Math.floor(L.horse.bond/20)+(L.gunst?1:0);let hits=0;const lines=[];for(let i=1;i<=3;i++){const sk=(SK.Tierkunde&&md(h.st.WEI)>md(rc11EffectiveStat(h,'STR')))?'Tierkunde':'Athletik';const r=check(sk,SK[sk],11+i*2-bon);if(r.ok)hits++;lines.push(`Gang ${i}: ${r.txt}`)}S.log.push({who:'roll',text:'Tjost: '+lines.join(' · ')+(bon?` (Pferd und Gunst +${bon})`:''),ok:hits>=2});
   if(hits>=2){t.stage=2;lzPts(ms,10,null);S.log.push({who:'sys',text:`Tjost gewonnen (${hits}/3 Treffer)! Im Finale wartet der Schwertkampf.`});save();render();dm({kind:'visit',say:'Ich reite zur Tjost an.',text:`Lanzenturnier auf dem Kronhügel: Der Held gewinnt die Tjost mit ${hits} von 3 Treffern auf ${L.horse.n}. Beschreibe Tribüne, Adelshäuser, Jubel, vielleicht eine Gunstbezeugung. Kündige das Finale im Schwertkampf an, starte aber keinen Kampf.`})}
   else{t.done=1;lzPts(ms,3,null);save();render();dm({kind:'visit',say:'Ich reite zur Tjost an.',text:`Lanzenturnier: Der Held verliert die Tjost (${hits}/3 Treffer) und landet im Sand. Erzähle Spott, Trost, Lehren.`})}return}
  const k=Object.entries(L.pts).filter(([x])=>x!==ms).sort((a,b)=>b[1]-a[1])[0][0];const n=pick(KAMERADEN[k]);startCombat([{name:n+' ('+schoolName(k)+')',tier:'elite',element:'phys',level:h.level+1}]);if(S.combat){S.combat.duel={kind:'k_turnier',school:k,name:n};clog('Finale des Lanzenturniers! Schwertkampf mit Turnierwaffen vor der ganzen Stadt.')}save();render();return}
 if(v==='feldStart'){L.feld={stage:1,succ:0};npcChangeDistrict('hain');v='feld'}
 if(v==='feld'){const F=L.feld,top=pick(SURV);const r=check('Überleben','WEI',11+F.stage*2);if(r.ok)F.succ++;advMin(480);const st=F.stage;let tail='';if(st>=3){const g=F.succ>=3?['ausgezeichnet',10,15]:F.succ===2?['bestanden',5,8]:['durchgefallen',-3,2];lzEhre(g[1],null);lzPts(ms,g[2],null);gainXP(30+F.succ*20);L.feld=null;L.lastFeld=S.day;tail=` Ende der Übung, Bewertung des Ausbilders: ${g[0]}.`}else F.stage++;
  dm({kind:'visit',say:`Feldübung, Tag ${st}.`,rollTxt:r.txt,rollOk:r.ok,text:`Survival-Feldübung der Knappen im Wald vor der Hainmauer, Tag ${st} von 3, mit Kameraden und Ausbilder. Thema heute: ${top}. Probe Überleben: ${r.txt}. Erkläre das Survival-Wissen sachlich korrekt und praktisch nachvollziehbar (bei Pflanzen und Erster Hilfe vorsichtig und richtig) und melde es als "wissen". Gefahren sind möglich (Wölfe, Wilderer, Unwetter).${tail}`});return}}
function kDuelEnd(win){const c=C(),d=c.duel,h=H(),ch=[],L=LZ(),ms=mySchool();S.combat=null;h.hp=Math.max(Math.ceil(maxHp()/2),h.hp);let txt;
 if(d.kind==='k_uebung'){lzPts(ms,win?5:1,ch);if(!win)lzPts(d.school,3,null);gainXP(epDuell(win),ch);txt=`Übungskampf gegen ${d.name} (${schoolName(d.school)}): ${win?'gewonnen':'verloren'}.`}
 else{S.lturn.done=1;if(win){L.wins++;lzPts(ms,40,ch);lzEhre(5,ch);gainXP(Math.max(150,epTeil(EPW.turnier)),ch);addRep('Silberne Lanze',5);const it=makeItem(pick(['langschwert','turmschild','speer','kettenhemd']),2);S.inv.items.push(it);autoPlace(it);ch.push(['Turnierpreis: '+itemName(it),1]);S.memory.push('Der Held hat das Lanzenturnier gewonnen.');txt=`Lanzenturnier gewonnen! Finale gegen ${d.name}.`}else{lzPts(ms,5,ch);txt=`Im Finale des Lanzenturniers gegen ${d.name} unterlegen.`}}
 S.log.push({who:'sys',text:txt,chips:ch});save();render();dm({kind:'duel',text:txt,combatFinale:gCombat2Finale(c)})}
function lanzeApply(j,ch){if(!knappeL())return;const L=LZ();if(j.ehre){const v=clamp(Math.round(num(j.ehre)),-10,10);if(v){lzEhre(v,ch);if(v>0)lzPts(mySchool(),v,null)}}if(j.gunst&&HOUSES[j.gunst]&&!L.gunst){L.gunst=j.gunst;court().houses[j.gunst]=(court().houses[j.gunst]||0)+5;ch.push(['Gunst von '+HOUSES[j.gunst][0],1])}if(j.ritterschlag===true&&!L.ritter&&STY().arc.act>=2){L.ritter=true;L.ehre=Math.max(L.ehre,90);ch.push(['Ritterschlag!',1])}}
// Dauerboni aus den Übungen der Lanze: jede bestandene Übung zählt, je Fertigkeit aber höchstens +2 (Entscheidung 144).
const UEBUNG_MAX=2,UEBUNG_SK=[['wildnis',{lager:'Überleben',gefaehrte:'Tierkunde',pfeile:'Wahrnehmung'}],['kirche',{siegel:'Arkanes Wissen',reliquie:'Nachforschung',gericht:'Einblick'}],['jagd',{feuer:'Überleben',faehrte:'Tierkunde',korb:'Natur',lauf:'Athletik'}],['proben',{exorzismus:'Religion',fenster:'Einblick',wasser:'Medizin',hand:'Überzeugen',zeugen:'Nachforschung',eskorte:'Einschüchtern',befehle:'Tierkunde',himmel:'Überleben',bestie:'Natur',schulen:'Athletik',echo:'Einblick',aura:'Medizin',weihe:'Religion',schrift:'Geschichte',beute:'Überleben',widerspruch:'Überzeugen',leerehand:'Akrobatik',feld:'Überleben'}]];
function lanzeUebung(L=S.lanze){const n={},p=(k,ok)=>{if(ok)n[k]=(n[k]||0)+1};p('Wahrnehmung',L?.oculus?.[3]);p('Überleben',L?.oculus?.[3]);for(const [f,l] of UEBUNG_SK)for(const [k,sk] of Object.entries(l))p(sk,L?.[f]?.[k]?.[3]);p('Gassenwissen',L?.boten?.[4]);p('Tierkunde',L?.tjost?.[3]);p('Religion',L?.wache?.[3]);return n}
// Meldung nach Prüfung III: ehrlich sagen, wenn die Grenze schon erreicht ist
const uebungText=t=>{const voll=Object.entries(lanzeUebung()).filter(([k,n])=>n>UEBUNG_MAX&&t.includes(k)&&/dauerhaft/.test(t)).map(([k])=>k);return voll.length?t+' ('+voll.join(' und ')+': mehr als +'+UEBUNG_MAX+' geben die Übungen nicht.)':t};
function lanzeFx(m){if(!knappeL()||!S.lanze)return;const L=S.lanze;{const p=wegHaltung();if(p)addFx(m,{wdmg:p})}wegFx(m);lichtFx(m);tierFx(m);{const p=heiligPct();if(p)m.elPct.licht=(m.elPct.licht||0)+p}for(let i=1;i<=L.rank;i++)addFx(m,LRANKS[i][3]);if(L.horse.bond>=30)m.init+=1;if(L.horse.bond>=60)m.init+=1;for(const [sk,n] of Object.entries(lanzeUebung(L)))m.checks[sk]=(m.checks[sk]||0)+Math.min(UEBUNG_MAX,n);if(L.proben?.anker?.[3])m.save=(m.save||0)+1;if(L.jagd?.schuss?.[3])m.init+=1}
/* ---- Gelebte Tugend (decision 134). The rules module knows deeds and numbers; the host binds them to one committed turn. ---- */
let TUG=null,EID=null,WEG=null,PAK=null;
async function tugendEnsure(){void weihEnsure();if(S?.hero&&knappeL()){void tierLaden();void lichtLaden();if(istJaeger())void jagdLaden()}if(TUG||!S?.hero||!knappeL())return;try{const [t,e,w,k]=await Promise.all([import(new URL('integration/squire/virtue-deeds.mjs',document.baseURI).href),import(new URL('integration/squire/oath-crisis.mjs',document.baseURI).href),import(new URL('integration/squire/scheideweg.mjs',document.baseURI).href),import(new URL('integration/squire/daemonenpakt.mjs',document.baseURI).href)]);EID=e;WEG=w;PAK=k;TUG=t}catch(e){dmGuardLog('tugend','Regeln der gelebten Tugend nicht geladen')}}
// The crisis of the oath (decision 135) concerns active paladins only.
const eidPaladin=()=>!!EID&&!!S?.hero&&wmWeg()==='paladin',eidPhase=()=>eidPaladin()?EID.lage(S.lanze?.krise).phase:0;
// Percent on holy magic: the mean of the virtues strengthens it, a fading oath weakens it instead.
const heiligPct=()=>TUG&&S?.hero&&knappeL()?EID.schwaeche(eidPhase())||TUG.heilig(S.lanze?.tugend)+lichtPct():0,heiligHeilung=n=>n>0?Math.max(1,Math.round(n*(1+heiligPct()/100))):n;
const tugendSzene=()=>S.day+'|'+S.loc+'|'+String(S.scene?.ort||'').slice(0,60);
function tugendWerten(tat,id,szene,ch,text=''){const L=LZ(),r=TUG.werte(L.tugend,{id,tat,tag:S.day,szene}),lt=TUG.TATEN[tat],licht=()=>lt?.wert>0&&eidPaladin()&&lichtTat({id,tat,tugend:lt.tugend,gross:lt.wert===6,tag:S.day},ch);if(!r.ok){if(r.grund==='tag')licht();return r}L.tugend=r.next;ch.push([TUG.TUGENDEN[r.tugend]+' '+sg(r.d)+' · '+r.name,r.d>0]);if(eidPaladin())eidTat({id,tat,tugend:r.tugend,tag:S.day,text,gross:r.gross},r.d,ch);licht();return r}
// An option may carry a deed. What lowers a virtue is marked before the player taps it.
const tugendOption=o=>TUG&&knappeL()&&o&&o.tat===WEG.EIGEN?{tat:o.tat}:TUG&&knappeL()&&o&&TUG.kennt(o.tat)?{tat:o.tat,...(TUG.senkt(o.tat)?{eid:TUG.TUGENDEN[TUG.TATEN[o.tat].tugend]}:{})}:{};
function tugendApply(j,ch,a){
 if(!TUG||!knappeL())return;const L=LZ();if(L.tugend?.frage)delete L.tugend.frage;if(!['option','free','roll'].includes(a?.kind)||!a._eid)return;
 wegTat(a.kind==='option'&&a.tat?a.tat:j.tat,a,ch);if(eidPaladin()){const n=WEG.leere(L.weg,TUG.stand(L.tugend).stand.living,S.day),o=WEG.stand(L.weg);if(n.leer!==o.leer||n.tiefTag!==o.tiefTag)L.weg=n;paktTakt(ch)}if(j.tat!=null&&j.tat!==WEG.EIGEN&&!TUG.kennt(j.tat))dmGuardLog('tugend','Unbekannte Tat verworfen');const szene=a._tszene||tugendSzene(),verloren=a.rollOk===false;
 if(a.kind==='option'&&a.tat){if(TUG.kennt(a.tat)&&!(verloren&&TUG.senkt(a.tat)))tugendWerten(a.tat,a._eid,szene,ch,a.say||a.text);return}
 if(TUG.hebt(j.tat)){tugendWerten(j.tat,a._eid,szene,ch,a.say||a.text);return}
 if(!TUG.senkt(j.tat))return;
 // An unmarked option never lowers a virtue; after free text the player decides whether it was meant that way.
 if(a.kind==='option'||verloren){dmGuardLog('tugend','Tat ohne Vorwarnung nicht gewertet: '+j.tat);return}
 L.tugend={...TUG.stand(L.tugend),frage:{tat:j.tat,id:a._eid,szene,text:String(a.say||a.text||'').slice(0,140)}}}
function tugendAntwort(ja){
 const q=S.lanze?.tugend?.frage;if(!TUG||!q||U.busy||S.combat)return;const ch=[];
 const r=txUI('tugend',{id:q.id,ja},()=>{delete S.lanze.tugend.frage;if(ja){tugendWerten(q.tat,q.id,q.szene,ch,q.text);paktTat(q.tat,ch)}return ja});
 if(r.status==='ok'){const e=[...S.log].reverse().find(x=>x.who==='dm');if(e&&ch.length)e.chips=[...(e.chips||[]),...ch];toast(ja?(ch[0]?.[0]||'Heute zählt das nicht weiter.'):'Nicht gewertet.')}save();render()}
function tugendFrage(){const q=S.lanze?.tugend?.frage;if(!TUG||!q||!knappeL()||!TUG.kennt(q.tat))return'';const t=TUG.TATEN[q.tat];
 return`<div class="card tg-frage"><p style="margin:0 0 4px"><b>${tugendWarnung(q.tat)}</b></p><p class="small" style="margin:0 0 10px">„${esc(q.text)}“<br>${t.name}. War das eine bewusste Entscheidung?</p><div class="row"><button data-a="lz" data-v="tugend:ja">Ja, so war es gemeint</button><button class="pri" data-a="lz" data-v="tugend:nein">Nein</button></div></div>`}
/* ---- Die Krise des Paladins (decision 135) ---- */
const EID_LOG=['','In der Nacht träumst du von deinem Eid, und die Worte sind falsch.','Beim Appell sieht dich keiner an. Dann fragt dich einer: „Stimmt es, was man erzählt?“','Du sprichst das Gebet wie immer, und es wird nicht warm.','Das Licht in deinen Händen flackert wie eine Kerze im Zug.'];
// The voice of the fourth vigil remembers what was taken from it.
function eidStimme(){const w=S.lanze?.wache?.[4];if(!w)return'„Wir kennen uns noch nicht. Aber ich habe dein Licht flackern sehen.“';if(!w.gaben)return'„Du hast mich damals fortgeschickt. Ich trage es dir nicht nach.“';const n=['','einmal','zweimal','dreimal'][w.gaben]||w.gaben+'-mal';return(w.wahl||[]).includes('morgen:behalten')?`„Du hast ${n} genommen und es behalten. Warum tust du jetzt so überrascht?“`:`„Du hast ${n} genommen und es dann von dir geworfen. Ich habe es für dich aufgehoben.“`}
function eidTat(t,d,ch){
 const L=LZ(),vor=EID.lage(L.krise).phase;let r;
 if(d<0)r=EID.bruch(L.krise,t,TUG.tiefste(L.tugend)),wegBruch(ch);else{if(!vor)return;r=EID.tat(L.krise,t);if(r.schritt&&!r.fertig){const s=EID.suehne(r.next);ch.push([`${EID.PHASEN[vor].weg}: ${s.tage.length} von ${s.noetig}`,1])}}
 L.krise=r.next;const p=r.next.phase;if(p===vor)return;
 const text=p>vor?EID_LOG[p]+(p===4?' Und aus dem Dunkel neben dir: '+eidStimme():''):p?`${EID.PHASEN[vor].weg}: Du hast dafür eingestanden. Es wird leichter, aber es ist noch nicht vorbei.`:'Du hast dafür eingestanden. In dieser Nacht träumst du nichts, und am Morgen ist das Licht warm.';
 S.log.push({who:'sys',text:'Dein Eid'+(p>vor?' – '+EID.PHASEN[p].name:'')+': '+text,relic:p<vor?1:0});S.memory.push(`Tag ${S.day}: Der Eid des Paladins – ${EID.PHASEN[p].name}.`);ch.push(['Dein Eid: '+EID.PHASEN[p].name,p<vor]);
 const run=S;setTimeout(()=>{if(S===run&&!S.combat&&!U.busy&&U.screen==='game'&&!$('#modal').classList.contains('on'))modal(eidSzeneModal(p,vor,text))},700)}
const EID_RISSE=['M32 9l3 9-5 7 4 6','M50 24l-9 5 1 8-7 4','M15 27l10 4-2 8 7 5','M33 58l-3-9 5-6-3-8'];
const eidZeichen=(p,neu=0)=>`<svg class="eid-zeichen eid-${p}" viewBox="0 0 64 68" aria-hidden="true"><path class="schild" d="M32 3C41 9 51 11 59 11C60 36 52 55 32 65C12 55 4 36 5 11C13 11 23 9 32 3Z"/><g class="sonne"><circle cx="32" cy="32" r="8"/>${Array.from({length:12},(_,i)=>`<path d="M32 ${i%2?19:16}V22" transform="rotate(${i*30} 32 32)"/>`).join('')}</g>${EID_RISSE.slice(0,p).map((d,i)=>`<path class="riss${neu&&i===p-1?' neu':''}" d="${d}"/>`).join('')}</svg>`;
function eidSzeneModal(p,vor,text){return`<div class="eid-szene">${eidZeichen(p,p>vor)}<h2>${esc(EID.PHASEN[p].name)}</h2><p>${esc(text)}</p>${p?`<p class="small mute">${EID.PHASEN[p].kurz}</p>`:''}<div class="row" style="justify-content:center">${p?'<button class="pri" data-a="lz" data-v="tugend:weg">Was kann ich tun?</button>':''}<button data-a="close">Weiter</button></div></div>`}
function eidTeil(){const p=eidPhase();if(!p)return'';if(p===5)return wegTeil();const q=EID.PHASEN[p],s=EID.suehne(S.lanze.krise);
 return`<div class="eid-teil">${eidZeichen(p)}<div><b>${q.name}</b><p class="small" style="margin:2px 0 8px">${q.kurz}</p>${s?`<p class="small" style="margin:0 0 8px"><b>${q.weg}</b> · ${s.tage.length} von ${s.noetig}<br><span class="mute">für: ${esc(TUG.TATEN[s.bruch.tat]?.name||'')} (Tag ${s.bruch.tag})</span></p>`:''}<button class="sm" data-a="lz" data-v="tugend:weg">${s?'Wiedergutmachung ansehen':'Was kann ich tun?'}</button></div></div>`}
const eidGross=k=>Object.entries(TUG.TATEN).find(([,t])=>t.tugend===k&&t.wert===6);
function eidWegModal(){const p=eidPhase();if(!p)return'<h2>Dein Eid</h2><p>Dein Eid hält.</p><button data-a="close">Schließen</button>';const q=EID.PHASEN[p],l=EID.lage(S.lanze.krise),s=EID.suehne(l);
 return`<h2>${q.weg}</h2><p>${q.auftrag}</p><p class="small mute">Wähle, wofür du einstehst. Dann zählt eine große Tat derselben Tugend${q.schritte>1?`, und zwar an zwei verschiedenen Tagen`:''}. Gelingt es, wird die Krise um eine Phase leichter.</p>${p===4?'<button class="opt" data-a="lz" data-v="tugend:scheideweg" style="margin-bottom:12px"><span><b>Oder den Eid niederlegen</b><br><span class="small mute">Eine Entscheidung, die nur du treffen kannst</span></span></button>':''}<div class="opts">${l.brueche.slice().reverse().slice(0,12).map(b=>{const an=s?.bruch.id===b.id;return`<button class="opt${an?' on':''}" data-a="lz" data-v="tugend:suehne:${esc(b.id)}" ${an?'disabled':''}><span><b>${TUG.TATEN[b.tat]?.name||'Ein Bruch'}</b> · Tag ${b.tag}${b.text?`<br><span class="small mute">„${esc(b.text)}“</span>`:''}<br><span class="small">${an?'✓ Dafür stehst du gerade ein. ':''}Nötig: ${eidGross(b.tugend)?.[1].name||''}</span></span></button>`}).join('')}</div><button data-a="close">Schließen</button>`}
function eidOffers(){const p=eidPhase();if(!p||S.combat)return[];if(p===5)return wegOffers();const s=EID.suehne(S.lanze.krise),q=EID.PHASEN[p];
 if(!s)return[`<button class="opt" data-a="lz" data-v="tugend:weg"><span><b>Dein Eid: ${q.name}</b><br><span class="small mute">Entscheide, wofür du einstehen willst</span></span></button>`];
 return S.flags.eidWeg===S.day||s.tage.includes(S.day)?[]:[`<button class="opt" data-a="lz" data-v="tugend:gang"><span><b>${q.weg}</b><br><span class="small mute">Für „${esc(TUG.TATEN[s.bruch.tat]?.name||'')}“ einstehen · ${s.tage.length} von ${s.noetig}</span></span></button>`]}
const eidAuftrag=s=>`Der Held will für eine eigene Tat einstehen: ${TUG.TATEN[s.bruch.tat]?.name||'ein Eidbruch'} (Tag ${s.bruch.tag})${s.bruch.text?', damals: „'+s.bruch.text+'“':''}.`;
function eidPrompt(){const p=eidPhase();if(!p)return'';if(p===5)return wegPrompt();const s=EID.suehne(S.lanze.krise),g=s&&eidGross(s.bruch.tugend);
 return`\nEID DES PALADINS – ${EID.PHASEN[p].name}: ${['','schlechte Träume, Zögern bei Gebet und Eid; andere merken noch nichts','Kameraden und Geistliche sprechen ihn auf sein Handeln an, besorgt oder scharf','sein heiliges Licht ist sichtbar schwächer; wer es sieht, erschrickt','sein Licht flackert nur noch; eine Stimme aus dem Dunkel redet ihm gelegentlich freundlich zu, ohne etwas zu erzwingen'][p]}. Nur einfließen lassen, nicht jede Szene. Die Phase ändert allein das Spiel; er fällt nicht, verliert keine Zauber und bekommt keine neue Macht.${s?` ${eidAuftrag(s)} Eine echte Wiedergutmachung ist nur "tat":"${g?.[0]}" (${g?.[1].text}), und sie kostet ihn etwas; schenke sie nicht.`:''}`}
function tugendPrompt(){if(!TUG)return'';const {hoch,tief}=TUG.auffaellig(S.lanze?.tugend),l=f=>Object.entries(TUG.TATEN).filter(([k])=>f(k)).map(([k,t])=>k+' ('+t.text+')').join(', ');
 return`\nGELEBTE TUGEND: Passt eine Option eindeutig zu einer dieser Taten, gib ihr "tat":"id" mit, z. B. {"text":"…","check":null,"tat":"versorgt"}. Hat der Held es bei Freitext gerade wirklich getan, melde "tat":"id" oben im JSON. Höchstens eine, nie Zahlen, im Zweifel weglassen. Nie bei erlittenem Schaden, verlorener Probe, Rückzug, Versehen oder einer bloß unfreundlichen Antwort. Hebt: ${l(TUG.hebt)}. Senkt (nur als echte Versuchung der Szene): ${l(TUG.senkt)}. Wertfrei: ${WEG.EIGEN} (${WEG.EIGENTEXT}).${hoch.length?' Bekannt für '+hoch.join(', ')+': Figuren begegnen ihm spürbar respektvoller.':''}${tief.length?' Zweifelhafter Ruf bei '+tief.join(', ')+': Figuren sind misstrauisch.':''}`}
function tugendCard(){if(!knappeL())return'';if(!TUG){void tugendEnsure().then(()=>{if(TUG&&U.view==='hero')render()});return''}
 const s=TUG.stand(S.lanze?.tugend),p=heiligPct(),l=s.taten.slice(-3).reverse();
 return`<div class="card tg-card"><div class="row" style="align-items:center;gap:2px;flex-wrap:nowrap"><h3 style="margin:0">Gelebte Tugend</h3>${iBtn('tugendInfo',false,'Erklärung zur gelebten Tugend')}</div>${Object.entries(TUG.TUGENDEN).map(([k,n])=>{const v=s.stand.living[k];return`<div class="tg-zeile small"><span>${n}</span><div class="bar" role="img" aria-label="${n} ${v} von 100"><i style="width:${v}%;background:${v>=TUG.HOCH?'var(--gold)':v<=TUG.TIEF?'var(--blood)':'var(--hex)'}"></i></div><b>${v}</b></div>`}).join('')}<p class="small" style="margin:8px 0 0">${S.lanze?.pakt?'Heilige Magie: verstummt':p?`Heilige Magie <b style="color:var(--${p>0?'gold':'blood'})">${p>0?'+':'−'}${Math.abs(p)} %</b>`:'Heilige Magie: noch kein Bonus'}</p>${eidTeil()}${lichtTeil()}${l.length?`<p class="small mute" style="margin:6px 0 0">${l.map(x=>`Tag ${x.tag}: ${TUG.TATEN[x.tat].name} (${sg(x.d)})`).join('<br>')}</p>`:''}${devIsHero()?'<button class="sm" data-a="lz" data-v="tugend:dev" style="margin-top:8px">admin_dev · Werte setzen</button>':''}</div>`}
const tugendInfoModal=()=>`<h2>Gelebte Tugend</h2><p>Sechs Tugenden von 0 bis 100. Nur Taten in der Geschichte zählen, Übungen nicht.</p><p>Was sie senkt, ist vorher gekennzeichnet: <b>Das widerspricht deinem Eid</b>. Bei freiem Text fragt das Spiel nach. Verlorene Proben, Rückzug und Versehen zählen nie.</p><p>Ab 75 begegnen dir Figuren mit mehr Achtung, bis 25 mit Misstrauen.</p><p>Ihr Durchschnitt stärkt <b>Lichtschaden und Lichtheilung</b>: ab 60 +5 %, ab 70 +10 %, ab 80 +15 %.</p>${eidPhase()>0&&eidPhase()<5?`<p>Dein <b>Eid</b> leidet nur, wenn du ihn in ${EID.FENSTER} Tagen mehrmals bewusst brichst. Einstehen mildert die Krise um eine Phase. Zauber und Wissen bleiben.</p>`:''}<p class="small mute">Je Szene zählt eine gute Tat, je Tugend und Tag höchstens 6 Punkte.</p><button data-a="close">Schließen</button>`;
function tugendDevModal(){const l=TUG.stand(S.lanze?.tugend).stand.living;return`<h2>Tugend setzen</h2><p class="small mute">Nur admin_dev.</p>${Object.entries(TUG.TUGENDEN).map(([k,n])=>`<label class="tg-zeile"><span>${n}</span><input type="number" inputmode="numeric" min="0" max="100" data-tugend="${k}" value="${l[k]}" style="min-height:44px"></label>`).join('')}${eidPaladin()?`<label class="tg-zeile"><span>Phase der Krise (0–4)</span><input type="number" inputmode="numeric" min="0" max="4" id="eidPhase" value="${eidPhase()}" style="min-height:44px"></label>${lichtStand()?.eid?`<label class="tg-zeile"><span>Weg des Lichts, Stufe (1–4)</span><input type="number" inputmode="numeric" min="1" max="4" id="lichtDev" value="${lichtStand().stufe}" style="min-height:44px"></label>`:''}<label class="tg-zeile"><span>Einmal gegen einen Befehl gehandelt</span><input type="checkbox" id="eidEigen" ${WEG.stand(S.lanze?.weg).eigen.length?'checked':''} style="min-height:28px;justify-self:end;width:28px"></label>${[['schatten','Der Stimme zweimal etwas genommen'],['blut','Mit eigenem Blut andere gerettet'],['leer','Alle Tugenden tief und weitergegangen']].map(([k,t])=>`<label class="tg-zeile"><span>${t}</span><input type="checkbox" data-wegmal="${k}" ${wegStand()[k]?'checked':''} style="min-height:28px;justify-self:end;width:28px"></label>`).join('')}${wegDunkel()&&S.lanze.weg.route!=='void'?`<label class="tg-zeile"><span>${WEG.DUNKEL[S.lanze.weg.route].mass}</span><input type="number" inputmode="numeric" min="0" max="9999" id="wegMass" value="${S.lanze.weg.mass|0}" style="min-height:44px"></label>`:''}${wegDunkel()?`<label class="tg-zeile"><span>Korruption</span><input type="number" inputmode="numeric" min="0" max="100" id="wegKorrDev" value="${H().korr|0}" style="min-height:44px"></label>`:''}`:''}<div class="row"><button class="pri" data-a="lz" data-v="tugend:setz">Übernehmen</button><button data-a="close">Schließen</button></div>`}
function tugendAct(v){
 if(v==='tugend:ja'||v==='tugend:nein'){tugendAntwort(v==='tugend:ja');return}
 if(v==='tugend:scheideweg'||v.startsWith('tugend:w:')){wegAct(v);return}
 if(v==='tugend:weg'){if(eidPaladin())modal(eidPhase()===5?wegModal():eidWegModal());return}
 if(v.startsWith('tugend:suehne:')){if(!eidPhase()||eidPhase()===5||U.busy||S.combat)return;const n=EID.beginne(S.lanze.krise,v.slice(14),S.day);if(!n)return;S.lanze.krise=n;delete S.flags.eidWeg;closeModal();toast(EID.PHASEN[n.phase].weg+' beginnt.');save();render();return}
 if(v==='tugend:gang'){const s=eidPhase()&&eidPhase()<5?EID.suehne(S.lanze.krise):null;if(!s||U.busy||S.combat||S.flags.eidWeg===S.day)return;const q=EID.PHASEN[eidPhase()],g=eidGross(s.bruch.tugend);S.flags.eidWeg=S.day;advMin(60);dm({kind:'visit',say:'Ich stehe für das ein, was ich getan habe.',text:`${eidAuftrag(s)} ${q.auftrag} Führe ihn zu Menschen, die es getroffen hat oder denen er es schuldet. Sie müssen ihm nicht verzeihen. Biete Optionen an, darunter eine echte Gelegenheit für "tat":"${g?.[0]}" (${g?.[1].text}), die ihn spürbar etwas kostet, und bequemere Wege ohne "tat".`});return}
 if(!TUG||!devIsHero())return;
 if(v==='tugend:dev')modal(tugendDevModal());
 if(v==='tugend:setz'){const w=Object.fromEntries([...$('#mbox').querySelectorAll('[data-tugend]')].map(e=>[e.dataset.tugend,e.value.trim()===''?NaN:Number(e.value)]));LZ().tugend=TUG.setze(S.lanze.tugend,w);const ep=$('#eidPhase');if(ep&&eidPaladin()&&Number(ep.value)!==eidPhase()){S.lanze.krise=EID.setze(S.lanze.krise,Number(ep.value),S.day);if(eidPhase()<5){paktLoese();if(S.lanze.weg)S.lanze.weg=WEG.stand({eigen:S.lanze.weg.eigen})}}if($('#eidEigen')?.checked&&eidPaladin())S.lanze.weg=WEG.merke(S.lanze.weg,{id:'probe',tag:S.day,text:'Testeintrag'});if(eidPaladin()){const l=[...$('#mbox').querySelectorAll('[data-wegmal]')].filter(e=>e.checked);if(l.length)S.lanze.weg={...WEG.stand(S.lanze.weg),...Object.fromEntries(l.map(e=>[e.dataset.wegmal,true]))};const g=$('#wegMass');if(g&&wegDunkel()){S.lanze.weg.mass=Math.max(0,Math.min(9999,Number(g.value)|0));wegLernen()}const kd=$('#wegKorrDev');if(kd&&wegDunkel()&&!paktAktiv())H().korr=Math.max(0,Math.min(100,Number(kd.value)|0))}const lv=$('#lichtDev');if(lv&&lichtStand()?.eid){LZ().licht=LIC.setze(S.lanze.licht,Number(lv.value));if(LZ().licht.stufe>=2&&!LZ().licht.waffe)LZ().licht.waffe=weaponsInBag()[0]?.uid??null}U.mc=null;closeModal();save();render()}}
/* ---- Der Scheideweg (decision 136). Only the player's confirmed choice leads here, and only lived ways are shown. ---- */
const wegStand=()=>WEG.erlebt(S.lanze?.weg,{gaben:S.lanze?.wache?.[4]?.gaben}),wegHaltung=()=>WEG&&eidPhase()===5?WEG.haltung(S.lanze.weg,TUG.stand(S.lanze?.tugend)):0;
const wegName=()=>{if(eidPhase()!==5)return'';const r=wegStand().route;return r?WEG.WEGE[r].name+(paktAktiv()?' im Pakt':''):'ohne Eid'};
function tugendWarnung(tat){const k=TUG.TATEN[tat]?.tugend,n=TUG.TUGENDEN[k]||'';if(!knappeL()||eidPhase()!==5)return'Das widerspricht deinem Eid · '+n;const s=wegStand();return s.grundsaetze.some(g=>g.tugend===k)?'Das widerspricht deinem Grundsatz · '+n:s.route==='penitent'?'Das wirft dich in der Buße zurück · '+n:'Das senkt '+n}
/* The three dark ways (decision 140): existing cores, one element, one price. */
const wegDunkel=()=>WEG&&eidPhase()===5?WEG.DUNKEL[S.lanze?.weg?.route]||null:null,wegStufe=()=>wegDunkel()?WEG.stufe(S.lanze.weg):0;
function wegFx(m){const d=wegDunkel(),n=wegStufe();if(!d||!n)return;m.elPct[d.el]=(m.elPct[d.el]||0)+wegMacht(S.lanze.weg);if(S.combat?.wegGestalt&&PAK)addFx(m,PAK.GESTALT[S.combat.wegGestalt.route].fx);if(S.lanze.weg.route==='shadow'){m.checks['Überzeugen']=(m.checks['Überzeugen']||0)-n;m.checks['Einschüchtern']=(m.checks['Einschüchtern']||0)+n}}
// The blood knight pays his blood spells with his own life, exactly like the rune Blutzoll.
const wegBlutpreis=el=>el==='blut'&&S.lanze?.weg?.route==='blood'&&!!wegDunkel();
const wegZeugen=c=>!!S.comp||(S.scene?.anw||[]).some(x=>x?.wer&&x.wer!==H().name&&!c.en.some(e=>e.name.includes(x.wer)||x.wer.includes(e.name)));
function wegLernen(){const h=H(),d=wegDunkel(),neu=[];if(d)for(const c of d.kerne.slice(0,wegStufe()))if(c&&!h.cores.includes(c)){h.cores.push(c);teachSpell(c);neu.push(CORES[c].n)}U.mc=null;return neu}
function wegTiefer(n,ch){const neu=wegLernen(),w=WEG.WEGE[S.lanze.weg.route].name;wegLog(`${w}, Stufe ${'I'.repeat(n)}. ${EL[wegDunkel().el][0]} +${n*5} %.${neu.length?' Du weißt plötzlich, wie es geht: '+neu.join(', ')+'.':''}`,1,'Der Held ist tiefer auf seinem Weg: '+w+' Stufe '+n+'.');ch?.push([w+' '+'I'.repeat(n),1])}
/** Called once by victory(): what this fight has cost, and for whom. */
function wegSieg(c,ch){if(!TUG||!eidPaladin())return;const L=LZ(),paid=c.wegBlut|0;
 if(paid>=Math.ceil(maxHp()*.2)&&!WEG.stand(L.weg).blut&&wegZeugen(c))L.weg=WEG.erlebt(L.weg,{blut:true});
 const d=wegDunkel();if(!d)return;const n=L.weg.route==='blood'?paid:L.weg.route==='shadow'?c.en.filter(e=>!e.fled&&!e.yielded&&!e.summon&&e.hp<=0&&e.cond?.cursed>0).length:0,r=WEG.zuwachs(L.weg,n);if(!n)return;L.weg=r.next;if(r.neu)wegTiefer(r.neu,ch)}
/* ---- Der Tierbegleiter des Waldläufers (decision 147): rules in tierbegleiter.mjs, state in S.lanze.tier. ---- */
let TIE=null;
async function tierLaden(){if(TIE||typeof document==='undefined')return;try{TIE=await import(new URL('integration/squire/tierbegleiter.mjs',document.baseURI).href);U.mc=null}catch(e){dmGuardLog('tier','Regeln des Tierbegleiters nicht geladen')}}
const istWald=()=>knappeL()&&subName()==='Waldläufer';
const tier=()=>TIE&&S?.hero&&istWald()?TIE.stand(S.lanze?.tier):null,tierDa=()=>S.flags?.tierWund?null:tier();
const tierBild=(art,cls='tier-bild')=>`<img class="${cls}" src="assets/begleiter/${art}.webp" alt="${esc(TIE.ARTEN[art].name)}" width="384" height="384">`;
const tierFrei=()=>!!TIE&&TIE.bereit({waldlaeufer:istWald(),stufen:wildPassed('gefaehrte').length,tier:S.lanze?.tier,frei:S.lanze?.tierFrei,tag:S.day});
const tierNahe=(c,a)=>!!a&&!!c?.g&&cheb(a.x,a.y,...c.g.h)<=1,tierUnit=c=>c?allyAll(c).find(a=>a.kind==='tier')??null:null;
function tierFx(m){const s=tierDa();if(!s)return;const h=TIE.hilfe(s);if(h)m.checks[h.sk]=(m.checks[h.sk]||0)+h.n;const c=S.combat;if(c&&TIE.schutz(s)&&tierNahe(c,tierUnit(c)))m.ac+=TIE.schutz(s)}
/** The animal comes along into every real fight; duels, visions and simulations are the hero's alone. */
function tierKommt(c){if(!c?.g)return;if(c.duel||c.rc11Vision){const a=tierUnit(c);if(a){allyRemove(c,a);U.mc=null}return}if(c.tierDa)return;const s=tierDa();if(!s||U.sim)return;const z=spellcraftConstructCell(c);if(!z)return;c.tierDa=1;
 const o=s.art==='falke'?{...TIE.FALKE,ac:13,atk:2+Math.floor(H().level/3)}:spellcraftSummonOriginal(s.art==='baer'?'bear':'wolf'),p=TIE.prozent(s)/100,hp=Math.max(1,Math.round(o.hp*p));
 allyAdd(c,{kind:'tier',art:'tier:'+s.art,name:s.name,x:z[0],y:z[1],hp,max:hp,ac:o.ac,atk:o.atk+(s.art==='wolf'&&TIE.rang(s)>=3?2:0),movement:o.movement});U.mc=null}
// Shortest way round crates and figures; if the target is walled in, as near as possible.
function tierSchritt(c,a,t,n){if(a.scRooted>0||a.npcTrapProne||a.npcTrapStoodRound===c.round||a.hp<=0||spellcraftAdj(a,t))return;const d=(x,y)=>Math.max(Math.abs(x-t.x),Math.abs(y-t.y)),nah=(x,y)=>d(x,y)<=Math.max(1,t.sz||1)&&spellcraftAdj({x,y},t),von=new Map([[gk(a.x,a.y),null]]),q=[[a.x,a.y]];let ziel=null,best=[a.x,a.y];
 for(let i=0;i<q.length&&!ziel;i++){const [x,y]=q[i];if(i&&nah(x,y)){ziel=q[i];break}if(d(x,y)<d(...best))best=q[i];for(const z of gNb(x,y).sort((p,r)=>d(...p)-d(...r)))if(!von.has(gk(...z))&&gFree(...z)){von.set(gk(...z),q[i]);q.push(z)}}
 const weg=[];for(let z=ziel||best;z&&(z[0]!==a.x||z[1]!==a.y);z=von.get(gk(...z)))weg.unshift(z);
 for(const z of weg.slice(0,n)){if(a.scRooted>0||a.npcTrapProne||a.hp<=0||npcGearTrapBeforeStep(c,a,z))break;const alt=[a.x,a.y];[a.x,a.y]=z;if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'friendly',alt,z,a.sz||1,a);npcGearTrapOnAllyStep(c,a)}}
function tierBiss(c,a,t,s,st){const r0=1+rnd(20),r=st.blind?Math.min(r0,1+rnd(20)):r0,rg=TIE.rang(s);if(!attackTargetCheck(t,r,r+a.atk).hit){clog(`${a.name} verfehlt ${t.name}.`);return}
 const w=s.art==='wolf'?[2,6]:s.art==='baer'?TIE.BAER_WURF:TIE.FALKE.dice;hitEnemy(t,Math.max(1,Math.round((dice(w[0],w[1])+Math.floor(H().level/5))*TIE.prozent(s)/100)),'phys',{src:a.name});if(t.hp<=0)return;
 if(s.art==='wolf'&&rg>=4){spellcraftEnemyWrite(t,'bleeding','max',2);clog(`${t.name} blutet.`)}
 if(s.art==='falke'&&rg>=4&&Math.random()<.4){spellcraftEnemyWrite(t,'blinded','max',1);clog(`${a.name} fährt ${t.name} in die Augen.`)}
 if(s.art==='baer'&&rg>=3){const q=spellcraftPlagueResists(t,Math.min(4,rg));if(!q.resisted&&enemyApplyControlAware(t,'stunned',1,null,'set'))clog(`${a.name} wirft ${t.name} um (${q.txt}).`)}}
function tierHandelt(c,a,st={}){const s=tier();if(!s||!c.g)return;const held={x:c.g.h[0],y:c.g.h[1]},mv=st.slow?Math.max(1,Math.floor(a.movement/2)):a.movement,cmd=s.befehl;U.mc=null;let t=null;
 if(cmd==='follow'||cmd==='protect')tierSchritt(c,a,held,mv);
 if(cmd==='attack'){t=target()&&target().hp>0?target():alive()[0];if(t)tierSchritt(c,a,t,mv);if(t&&!spellcraftAdj(a,t))t=alive().find(e=>spellcraftAdj(a,e))}else if(cmd==='protect')t=alive().find(e=>dHero(e)<=1&&spellcraftAdj(a,e));else if(cmd==='hold')t=alive().find(e=>spellcraftAdj(a,e));
 if(s.art==='falke'){for(const e of alive())if(e.veil&&!e.scInsight?.veil){(e.scInsight??={}).veil=true;clog(`${a.name} kreist über ${e.name}: ${spellcraftVeilText(e)}.`)}const z=target()&&target().hp>0?target():alive()[0];if(z&&TIE.markiert(s,c.round)){spellcraftEnemyWrite(z,'marked','max',2);clog(`${a.name} zeigt dir die Schwachstelle von ${z.name}: markiert.`)}}
 if(t&&spellcraftAdj(a,t))tierBiss(c,a,t,s,st)}
function tierSieg(c,ch){const s=tier();if(!s||!tierUnit(c)||S.flags.tierKampf===S.day)return;S.flags.tierKampf=S.day;S.lanze.tier=TIE.naeher(s,TIE.KAMPF);ch.push([`+${TIE.KAMPF} Bindung ${s.name}`,1])}
function tierBefehl(b){const c=C(),s=tier(),a=tierUnit(c);if(!c||!s||!a||U.busy||U.play)return;const n=TIE.befiehl(s,b,target()?.id);closeModal();if(!n){render();return}S.lanze.tier=n;clog(`Zeichen an ${s.name}: ${TIE.BEFEHLE[b]}.`);save();render()}
function tierBefehlModal(){const s=tier();if(!s)return'';return`<h2>Zeichen an ${esc(s.name)}</h2><p class="small mute">Das kostet keine Aktion.</p><div class="opts">${Object.entries(TIE.BEFEHLE).map(([k,n])=>`<button class="opt" data-a="tier" data-v="befehl:${k}" ${s.befehl===k?'disabled':''}><span><b>${n}</b><br><span class="small mute">${{attack:'Greift an, was du angreifst',protect:'Bleibt bei dir und hält Gegner neben dir auf',follow:'Bleibt bei dir und greift nicht an',hold:'Bleibt stehen und wehrt sich'}[k]}</span></span></button>`).join('')}</div><button data-a="close">Schließen</button>`}
const tierKampfKnopf=c=>{const s=tier();return s&&tierUnit(c)?`<button class="bt-item" data-a="tier" data-v="zeichen"><span>Zeichen an ${esc(s.name)} (jetzt: ${TIE.BEFEHLE[s.befehl]})</span><span class="bt-cost">Freie Aktion</span></button>`:''};
function tierOffer(){if(!TIE||!istWald())return[];const k=(v,t,u)=>`<button class="opt" data-a="tier" data-v="${v}"><span><b>${t}</b><br><span class="small mute">${u}</span></span></button>`;
 if(tierFrei())return[k('wahl','Etwas folgt dir','Seit der Lichtung bist du nicht mehr allein unterwegs')];const s=tier();if(!s)return[];const n=esc(s.name);
 if(S.flags.tierWund)return(H().mats?.kraeuter||0)>0?[k('wunde',n+' versorgen','1 Kräuter · 30 Minuten')]:[];return S.flags.tierPflege===S.day?[]:[k('pflege','Zeit mit '+n,`Bindung ${s.bindung}/100 · 30 Minuten`)]}
function tierCard(){const s=tier();if(!s)return'';const A1=TIE.ARTEN[s.art],r=TIE.rang(s);
 return`<div class="card tier-karte"><h3>${esc(s.name)}</h3><div class="tier-zeile">${tierBild(s.art)}<div><p class="small" style="margin:0 0 6px"><b>${A1.name}</b>, ${A1.rolle}${S.flags.tierWund?'<br><b style="color:var(--blood)">Verletzt bis zum nächsten Schlaf</b>':''}</p><div class="bar" role="img" aria-label="Bindung ${s.bindung} von 100"><i style="width:${s.bindung}%;background:var(--gold)"></i></div><p class="small mute" style="margin:4px 0 0">Bindung ${s.bindung}/100</p></div></div><ul class="tier-stufen small">${A1.stufen.map((t,i)=>`<li class="${r>i?'da':''}">${t}${r>i?'':` <span class="mute">· ab Bindung ${i*25}</span>`}</li>`).join('')}</ul><details><summary class="small">Ziehen lassen</summary><p class="small mute">${esc(s.name)} kehrt in den Wald zurück. Erst nach ${TIE.RUHE} Tagen schließt sich dir wieder ein Tier an.</p><button class="sm" data-a="tier" data-v="abschied">${U.tierFrage==='abschied'?'Wirklich ziehen lassen':'Abschied nehmen'}</button></details></div>`}
function tierWahlModal(){return`<h2>Etwas folgt dir</h2><p>Drei Schatten zwischen den Stämmen. Keiner läuft weg. Wem streckst du die Hand hin?</p><div class="tier-wahl">${Object.entries(TIE.ARTEN).map(([k,a])=>`<button class="opt" data-a="tier" data-v="art:${k}">${tierBild(k)}<span><b>${a.name}</b><br><span class="small">${a.text}</span></span></button>`).join('')}</div><button data-a="close">Noch nicht</button>`}
function tierNameModal(art){const a=TIE.ARTEN[art];return`<h2>${a.name}</h2><div class="tier-name">${tierBild(art)}<label class="small mute">Wie rufst du ihn?<input id="tierName" maxlength="20" value="${a.vorschlag}"></label></div><ul class="tier-stufen small">${a.stufen.map((t,i)=>`<li class="${i?'':'da'}">${t}${i?` <span class="mute">· ab Bindung ${i*25}</span>`:''}</li>`).join('')}</ul><div class="row"><button class="pri" data-a="tier" data-v="bund:${art}">Diesen Namen rufen</button><button data-a="tier" data-v="wahl">Zurück</button></div>`}
function tierAct(v){if(!TIE||!istWald()||U.busy)return;const [was,wert]=v.split(':'),L=LZ(),s=tier(),h=H();
 if(was==='zeichen'){if(S.combat&&!U.play)modal(tierBefehlModal());return}if(was==='befehl'){tierBefehl(wert);return}if(S.combat)return;
 const buche=(id,fn)=>{const r=tx(id,{v},fn);if(r.status!=='ok')return false;U.mc=null;return true};
 if(was==='wahl'){if(tierFrei())modal(tierWahlModal());return}if(was==='art'){if(tierFrei()&&TIE.ARTEN[wert])modal(tierNameModal(wert));return}
 if(was==='bund'){const id='tier:'+rid(),n=TIE.binde({id,waldlaeufer:true,stufen:wildPassed('gefaehrte').length,tier:L.tier,frei:L.tierFrei,tag:S.day,art:wert,name:$('#tierName')?.value,bestaetigt:true});if(!n){toast('Gib ihm einen Namen aus mindestens zwei Buchstaben.');return}
  if(!buche(id,()=>{L.tier=n;S.log.push({who:'sys',text:`Du rufst „${n.name}“, und er kommt. Von heute an geht ein ${TIE.ARTEN[n.art].name} neben dir.`,relic:1});S.memory.push(`Tag ${S.day}: ${n.name}, ein ${TIE.ARTEN[n.art].name}, hat sich dem Helden angeschlossen.`);return n.art}))return;closeModal();save();render();return}
 if(!s)return;
 if(was==='pflege'){if(S.flags.tierPflege===S.day||S.flags.tierWund)return;const n=TIE.PFLEGE[0]+rnd(TIE.PFLEGE[1]);if(!buche('tier-pflege:'+S.day,()=>{S.flags.tierPflege=S.day;L.tier=TIE.naeher(s,n);return n}))return;advMin(30);toast(s.name+': Bindung '+S.lanze.tier.bindung);save();render();return}
 if(was==='wunde'){if(!S.flags.tierWund||!(h.mats?.kraeuter>0))return;if(!buche('tier-wunde:'+rid(),()=>{h.mats.kraeuter--;delete S.flags.tierWund;return 1}))return;advMin(30);toast(s.name+' ist wieder auf den Beinen');save();render();return}
 if(was==='abschied'){if(U.tierFrage!=='abschied'){U.tierFrage='abschied';render();return}U.tierFrage=null;if(!TIE.gehLassen(s,true)||!buche('tier-abschied:'+rid(),()=>{delete L.tier;delete S.flags.tierWund;L.tierFrei=S.day;S.log.push({who:'sys',text:`${s.name} sieht sich noch einmal um. Dann schließt sich der Wald.`});S.memory.push(`Tag ${S.day}: Der Held hat ${s.name} ziehen lassen.`);return 1}))return;save();render()}}
function tierPrompt(){const s=tier();if(!s)return'';const a=TIE.ARTEN[s.art].name;return`\nTIERBEGLEITER: ${s.name}, ein ${a}, gehört zum Helden (Bindung ${s.bindung}/100).${S.flags.tierWund?` ${s.name} ist verletzt und ruht heute.`:` Lass ${s.name} gelegentlich mit einer kleinen Geste auftauchen und Fremde darauf reagieren; in vornehmen Häusern wartet er draußen.`} Er ist ein Tier: Er spricht nicht und löst keine Rätsel. Er stirbt nie, wird nicht entführt und verlässt den Helden nicht; das entscheidet allein das Spiel.`}
/* ---- Weihwasser (decision 146): rules in holy-water.mjs, for every origin; the consecration belongs to the squires. ---- */
let WEIH=null;
async function weihEnsure(){if(WEIH||typeof document==='undefined')return;try{WEIH=await import(new URL('integration/squire/holy-water.mjs',document.baseURI).href)}catch(e){dmGuardLog('weihwasser','Regeln des Weihwassers nicht geladen')}}
const weihStumm=()=>!!S.lanze?.pakt&&knappeL();
const weihLage=()=>({stufen:trialPassed('weihe').length,glas:H().mats?.glas||0,mana:H().mana,tag:S.day,letzter:S.flags.weihe,verstummt:weihStumm()});
function weihOffer(){if(!trialPassed('weihe').length)return[];if(!WEIH){void weihEnsure();return[]}const w=WEIH.weihe(weihLage());if(!w.ok&&w.grund!=='mana')return[];
 return[`<button class="opt" data-a="lz" data-v="weihe" ${w.ok?'':'disabled'}><span><b>Wasser weihen</b><br><span class="small mute">${w.ok?`${w.n===1?'Eine Phiole':w.n+' Phiolen'} · ${w.mana} Mana, ${w.glas} Glas, ${w.minuten} Minuten`:'Dafür fehlt dir Mana'}</span></span></button>`]}
function weihAct(){if(!WEIH||U.busy||S.combat)return;const w=WEIH.weihe(weihLage());if(!w.ok)return;
 const r=tx('weihe:'+S.day,{n:w.n},()=>{const h=H();h.mana-=w.mana;h.mats.glas-=w.glas;S.flags.weihe=S.day;for(let i=0;i<w.n;i++){const it=makeItem('weihwasser');S.inv.items.push(it);autoPlace(it)}S.log.push({who:'sys',text:`Du sprichst die Worte über dem Wasser, bis es für einen Atemzug von selbst leuchtet. ${w.n===1?'Eine Phiole':w.n+' Phiolen'} Weihwasser.`,relic:1});return w.n});
 if(r.status!=='ok')return;U.mc=null;advMin(w.minuten);toast('+'+w.n+' Weihwasser');save();render()}
const weihHeiss=()=>{const t='Das Glas wird glühend heiß in deiner Hand. Solange das Licht dir nicht antwortet, kannst du es nicht benutzen.';S.combat?clog(t):toast(t)};
function weihWurf(it,d){const c=C(),t=target(),h=H();if(!WEIH){void weihEnsure();clog('Du nestelst am Verschluss. Versuch es gleich noch einmal.');return false}if(!t)return false;if(weihStumm()){weihHeiss();return false}
 const tot=isUndead(t),daemon=!tot&&(!!t.npcDaemon||!!t.demon||!t.npcProfile&&WEIH.DAEMON.test(t.name));fxOpen('w:weihwasser',{ids:[t.id],el:'licht',tot:tot||daemon?1:0});
 if(!tot&&!daemon){spellcraftEnemyWrite(t,'wet','max',2);clog(`Weihwasser: Auf ${t.name} ist es nur Wasser. ${t.name} ist nass.`);return true}
 const p=tot?WEIH.createHolyWaterPlanner(WEIH.REGEL).plan({verified:true,consumed:false,eventId:'weih-'+c.round+'-'+it.uid,itemUid:it.uid,targetId:t.id,consecrated:true,impactConfirmed:true,itemUseConfirmed:true,undead:true,defenseId:t.id,...WEIH.abwehr(t.res)}):null,w=d.use.throw.d;
 hitEnemy(t,Math.round(heiligHeilung(dice(w[0],w[1])+Math.floor(h.level/2))*(1+M().throwPct/100)),'licht',{src:d.n});if(t.hp<=0)return true;
 for(const x of p?.ok?p.effects:[{kind:'status',ref:'burning',rounds:WEIH.REGEL.burnRounds}]){
  if(x.kind==='status'){spellcraftEnemyWrite(t,x.ref,'max',x.rounds);clog(`${t.name} brennt, wo das Wasser trifft.`)}
  else if(x.target==='armor'){let l=0;for(let i=0;i<x.reduction;i++)l=spellcraftCorrosionApply(t);clog(`${t.name}: Die Rüstung zerfällt (Stufe ${l}: RK und Waffenschaden −${l}, ${x.rounds} Runden).`)}
  else{weihResZurueck(t);const n=Math.min(t.res[x.resistanceId],x.reductionPP/100);t.res[x.resistanceId]-=n;t.wwRes={el:x.resistanceId,n,remaining:x.rounds};clog(`${t.name}: Widerstand gegen ${EL[x.resistanceId]?.[0]||x.resistanceId} −${Math.round(n*100)} % (${x.rounds} Runden).`)}}
 return true}
function weihResZurueck(t){if(!t.wwRes)return;t.res[t.wwRes.el]+=t.wwRes.n;delete t.wwRes}
function weihTick(c){for(const t of c?.en??[])if(t.wwRes&&--t.wwRes.remaining<=0)weihResZurueck(t)}
function weihModal(uid){return`<h2>Weihwasser</h2><p class="small mute">Eine Phiole. Danach ist sie leer.</p><label class="small mute">Worauf oder wie? (optional)<input id="weihHow" maxlength="160" placeholder="z. B. auf die Schwelle der Gruft"></label><div class="opts" style="margin-top:10px"><button class="opt" data-a="weihOut" data-u="${esc(uid)}" data-v="segnen"><span><b>Einen Ort oder ein Grab segnen</b><br><span class="small mute">Rastlose Tote meiden ihn eine Nacht lang</span></span></button><button class="opt" data-a="weihOut" data-u="${esc(uid)}" data-v="pruefen"><span><b>Jemanden damit prüfen</b><br><span class="small mute">Untote und Besessene spüren es</span></span></button></div><button data-a="close">Schließen</button>`}
function weihOut(uid,art){const it=S.inv.items.find(i=>i.uid===uid&&i.def==='weihwasser');if(!it||S.combat||U.busy||!spellcraftWorldActionAllowed())return;if(weihStumm()){closeModal();weihHeiss();return}
 const how=String($('#weihHow')?.value||'').replace(/\s+/g,' ').trim().slice(0,160),say=(art==='pruefen'?'Ich prüfe jemanden mit Weihwasser':'Ich segne mit Weihwasser')+(how?': '+how:'.');
 S.inv.items=S.inv.items.filter(i=>i!==it);if(U.sel===uid)U.sel=null;U.mc=null;closeModal();
 dm({kind:'free',say,text:`${say} [Vom Spiel bestätigt: Der Held verbraucht eine Phiole Weihwasser. ${art==='pruefen'?'Es schadet Lebenden nicht. Wer nach der bisherigen Geschichte untot oder besessen ist, zeigt eine deutliche Reaktion; bei allen anderen geschieht nichts. Mache niemanden nachträglich dazu. Würde eine Reaktion ein noch nicht enthülltes Geheimnis der Haupthandlung verraten, bleibt sie mehrdeutig.':'Der Ort oder das Grab ist gesegnet: Rastlose Tote meiden ihn eine Nacht lang. Es ist kein Schutz gegen Lebende und löst keine Siegel der Haupthandlung.'} Nenne keine Spielwerte.]`})}
/* ---- Der Pakt (decision 143): the complete fall. Rules in daemonenpakt.mjs, state in S.lanze.pakt. ---- */
const pakt=()=>PAK?PAK.stand(S?.lanze?.pakt):null;
function paktAktiv(){return !!PAK&&!!S?.lanze?.pakt&&knappeL()&&PAK.aktiv(S.lanze.pakt)}
const wegMacht=s=>paktAktiv()?PAK.MACHT:WEG.macht(s);
// Magic of the own way eats faster; once the pact is signed there is nothing left to eat.
function wegKorr(co){const d=wegDunkel();return d&&co.el===d.el?2:1}
const paktHeilig=c=>CORES[c]?.el==='licht'||CORES[c]?.sc==='Lichtmagie';
// Holy Spellcraft stays in the save, but does not answer until the oath is spoken again.
function paktVersiegelt(e){return !!S?.lanze?.pakt&&knappeL()&&/(^|:)(segensklinge|heiligeslicht|heiligfeuer|019)(:|$)/.test(String(e?.effectId))}
function paktSiegel(){const L=LZ(),h=H(),k=h.cores.filter(paktHeilig),z=S.spells.filter(s=>paktHeilig(s.core)||s.el2==='licht');if(!L.pakt||!k.length&&!z.length)return;L.pakt=PAK.behalte(L.pakt,k,z);h.cores=h.cores.filter(c=>!k.includes(c));S.spells=S.spells.filter(s=>!z.includes(s));for(const it of S.inv.items)if(it.chain)it.chain=it.chain.filter(id=>!z.some(s=>s.id===id));U.mc=null}
function paktLoese(){const p=pakt(),h=H();if(!p)return;for(const c of p.kerne)if(CORES[c]&&!h.cores.includes(c))h.cores.push(c);for(const s of p.zauber)if(CORES[s.core]&&!S.spells.some(x=>x.id===s.id))S.spells.push(s);delete S.lanze.pakt;U.mc=null}
function paktLehrt(kerne){const h=H(),neu=[];for(const c of kerne)if(!h.cores.includes(c)){h.cores.push(c);neu.push(CORES[c].n)}for(const c of kerne)teachSpell(c);return neu}
function paktNimmt(was,ch){const L=LZ(),h=H();let w=was,text='';
 if(w==='erinnerung'){const e=wegErinnerungen(wegStand())[0];if(e){L.pakt={...PAK.stand(L.pakt)};L.pakt.genommen=[...L.pakt.genommen,e.k];text='Du suchst nach etwas, das gerade noch da war. „'+e.k+'“ Es sagt dir nichts.'}else w='leben'}
 if(w==='gunst'){const [n,v]=Object.entries(S.npcs||{}).filter(([,v])=>v&&v.rel>=5).sort((a,b)=>b[1].rel-a[1].rel)[0]||[];if(v){v.rel=clamp(v.rel-15,-100,100);text=n+' sieht dich an wie einen Fremden. Du weißt, wer das war.'}else w='leben'}
 if(w==='leben'){const n=Math.min(h.hp-1,Math.ceil(maxHp()*.25));h.hp-=Math.max(0,n);text='Etwas greift durch deine Rippen und nimmt sich '+Math.max(0,n)+' LP.'}
 wegLog('Du hast abgelehnt. '+text,0,'Der Held hat der Stimme einen Dienst verweigert, und sie hat sich etwas genommen.');ch?.push(['Der Preis ist bezahlt',0])}
function paktTakt(ch){const L=LZ();if(!PAK||!L.pakt)return;paktSiegel();if(!paktAktiv())return;const r=PAK.takt(L.pakt,S.day);L.pakt=r.next;if(r.neu)wegLog('Die Stimme, ganz nah: „'+PAK.DIENSTE[r.next.dienst.nr].text+'“',0,'Die Stimme hat den Helden um einen Dienst gebeten.');if(r.nimmt)paktNimmt(r.nimmt,ch)}
function paktTat(tat,ch){const L=LZ();if(!paktAktiv())return;const r=PAK.tat(L.pakt,{tat,tag:S.day});L.pakt=r.next;
 if(r.getan){const neu=r.treue?paktLehrt([PAK.TREUEKERN]):[];wegLog('„Siehst du“, sagt die Stimme. „Es war gar nicht schwer.“'+(neu.length?' Sie legt dir etwas in die Hand: '+neu.join(', ')+'.':''),0,'Der Held hat der Stimme einen Dienst erwiesen.');ch?.push(['Dienst erwiesen',0])}
 if(r.zeuge)wegLog(['','Ein Mensch, der sie auch gehört hat. Du hast eine erste Silbe.','Noch einer. Die Stimme ist heute sehr still.','Drei Zeugen, und du weißt jetzt genug. Sie hört zu.'][r.next.zeugen.length],1,'Der Held sucht den wahren Namen der Stimme ('+r.next.zeugen.length+' von 3 Zeugen).')}
function wegKampfButtons(c){const n=wegStufe();if(!n)return'';const r=S.lanze.weg.route,q=WEG_AUREN[r],k=n+(paktAktiv()?1:0),blut=wegBlutpreis(q.el),an=c.scAura?.effectId==='weg:'+r,g=paktAktiv()?PAK.GESTALT[r]:null;
 return`${g?`<button class="bt-item" data-a="wegKampf" data-v="gestalt" ${c.wegGestaltWar?'disabled':''} style="border-color:${EL[q.el][1]}"><span>${g.name}${c.wegGestaltWar?' (genutzt)':''}<br><small>${PAK.RUNDEN} Runden: ${g.text}</small></span><span class="bt-cost">Freie Aktion</span></button>`:''}<button class="bt-item" data-a="wegKampf" data-v="aura" ${(blut?H().hp<=2*WEG_AURA_MANA:H().mana<WEG_AURA_MANA)?'disabled':''} style="border-color:${EL[q.el][1]}"><span>${q.name}${an?` (noch ${c.scAura.remaining} R.)`:''}<br><small>Radius ${k+1} · ${q.text(k)}</small></span><span class="bt-cost">${blut?2*WEG_AURA_MANA+' LP':WEG_AURA_MANA+' Mana'}</span></button>`}
function wegKampfAct(v){if(v.startsWith('licht:'))return lichtKampfAct(v);if(v.startsWith('pfeil:'))return jagdPfeilWahl(v.slice(6));const c=C(),n=wegStufe();if(!c||!n||U.busy||U.play)return;const r=S.lanze.weg.route;
 if(v==='aura')return heroAct(()=>wegAuraCast(r,n+(paktAktiv()?1:0)));
 if(v==='gestalt'&&paktAktiv()&&!c.wegGestaltWar){c.wegGestaltWar=1;c.wegGestalt={route:r,r:PAK.RUNDEN};U.mc=null;sfx('spell');clog(PAK.GESTALT[r].name+': Für '+PAK.RUNDEN+' Runden trägst du sein Gesicht.');save();render()}}
const paktBereit=()=>!!PAK&&PAK.bereit(S.lanze?.pakt,wegStufe(),H().korr||0);
function paktBlatt(zeigen){const kundig=trialPassed('exorzismus').length>0;return`<ol class="pakt-blatt">${PAK.KLAUSELN.map(k=>`<li>${k.text}${kundig&&k.falle&&zeigen?`<br><span class="pakt-falle">${k.falle}</span>`:''}</li>`).join('')}</ol>`}
function paktModal(){const s=wegStand(),p=pakt(),d=PAK&&p?.dienst?PAK.DIENSTE[p.dienst.nr]:null;
 if(!p)return`<div class="weg-szene">${wegZeichen(s.route)}<h2>Ein Blatt Papier</h2><p>Die Stimme redet nicht mehr im Traum. Sie sitzt am Tisch, wenn du aufwachst, und schiebt dir ein Blatt herüber.</p>${trialPassed('exorzismus').length?'<p class="small mute">Du hast gelernt, solche Sätze zu lesen.</p>':''}${paktBlatt(true)}<p class="small mute">Du bekommst: ${EL[WEG.DUNKEL[s.route].el][0]} +${PAK.MACHT} %, ${PAK.KERNE.filter(c=>!H().cores.includes(c)).map(c=>CORES[c].n).join(' und ')} und einmal je Kampf die ${PAK.GESTALT[s.route].name}. Deine Korruption steigt auf 100. Deine heiligen Zauber verlierst du, bis du deinen Eid neu sprichst.</p><div class="opts">${wegKnopf('pakt:unterschreiben','Mit deinem Namen unterschreiben','Das ist deine Entscheidung')}</div><button class="pri" data-a="lz" data-v="tugend:w:pakt:nein">Das Blatt liegen lassen</button></div>`;
 return`<div class="weg-szene">${wegZeichen(s.route)}<h2>Der Pakt</h2></div>${paktBlatt(true)}${d?`<p><b>Er bittet dich um einen Dienst:</b> ${d.text}</p><p class="small mute">Noch ${Math.max(0,PAK.FRIST-(S.day-p.dienst.seit))} Tage. Schweigst du, gilt es als Nein.</p><div class="opts">${wegKnopf('pakt:dienst','Der Bitte nachgehen','Du siehst zuerst, was sie bedeutet')}${wegKnopf('pakt:ablehnen','Ablehnen','Er nimmt sich, was ihm gleichwertig scheint')}</div>`:`<p class="small mute">Gerade will er nichts von dir.</p>`}<p class="small">Dienste: ${p.getan} erwiesen, ${p.verweigert} verweigert${p.getan<PAK.TREUE?` · nach ${PAK.TREUE} Diensten lehrt er dich mehr`:''}.</p><h3>Den Pakt brechen</h3><p class="small">${PAK.rufbar(p)?'Du hast genug gehört. Setze seinen wahren Namen zusammen und sprich ihn aus.':`Finde drei Menschen, die die Stimme auch gehört haben. ${p.zeugen.length} von ${PAK.ZEUGEN}.`}</p><div class="opts">${PAK.rufbar(p)?wegKnopf('pakt:rufen','Seinen wahren Namen rufen','Die Prüfung „Der Namenlose“'):wegKnopf('pakt:zeuge','Nach dem Namen fragen',PAK.sucht(p,S.day)?'Eine Stunde, einmal am Tag':'Heute nicht mehr',PAK.sucht(p,S.day)?'':'disabled')}</div><button data-a="lz" data-v="tugend:weg">Zurück</button>`}
const paktVerloren=()=>[...wegStand().verblasst.map(x=>x.text),...(pakt()?.genommen||[])];
function paktPrompt(){const p=pakt();if(!p)return'';const d=p.dienst&&PAK.DIENSTE[p.dienst.nr],g=p.genommen.length?' Auch daran erinnert er sich nicht mehr: '+p.genommen.map(x=>'„'+x+'“').join(' '):'';
 if(!paktAktiv())return' Er hatte einen Pakt mit einer Stimme aus der Tiefe und hat ihn gebrochen. Sein heiliges Licht antwortet noch nicht.'+g;
 return` PAKT: Er hat sich einer namenlosen Stimme aus der Tiefe verschrieben. Man sieht es ihm an: dunkle Adern, ${({shadow:'ein Schatten, der sich zu spät bewegt',blood:'rote Augen und kalte Hände',void:'Pupillen ohne Rand'})[S.lanze.weg.route]}. Menschen erschrecken, Geistliche werden abweisend oder wollen helfen. Sein heiliges Licht ist verstummt. Die Stimme spricht höflich und kurz, nur zu ihm. Sie zwingt ihn nie, handelt nie an seiner Stelle und verrät ihren Namen nicht; erfinde keinen Namen, keine Herkunft und keine weiteren Gaben.${d?` Sie bittet gerade um einen Dienst ("tat":"${d.tat}"): ${d.text}`:''}${g}`}
async function paktRufen(){const run=S;modal('<h2>Der Namenlose</h2><div data-pakt-name><p>Wird geladen …</p></div><div class="row"><button data-a="close">Schließen</button></div>');const root=$('#mbox').querySelector('[data-pakt-name]');
 try{const view=await import(new URL('integration/squire/glaubensproben-ansicht.mjs',document.baseURI).href);if(S!==run||!root.isConnected||!PAK.rufbar(S.lanze?.pakt))return;
  view.mountTrials(root,{only:['exorzismus'],nur:3,mentor:'Die Stimme',spruch:'„Das würde ich an deiner Stelle lassen.“',base:document.baseURI,passed:()=>[],seed:()=>crypto.getRandomValues(new Uint32Array(1))[0],
   onPassed:(k,n,round)=>{if(S!==run)return'Der Spielstand hat sich geändert.';const next=PAK.brich(S.lanze.pakt,round,S.day);if(!next)return'Der Name wirkt hier nicht.';const r=tx('pakt-bruch:'+S.day+':'+S.persist.revision,{n},()=>{S.lanze.pakt=next;H().korr=Math.min(H().korr||0,PAK.AB);wegLog('Du rufst ihn bei seinem Namen. Es wird so still, dass du deinen eigenen Atem hörst. Auf dem Blatt steht nichts mehr.',1,'Der Held hat den wahren Namen der Stimme gerufen und den Pakt gebrochen.');return n});if(r.status!=='ok')return'Das konnte nicht gespeichert werden.';U.mc=null;save();return'Der Pakt ist gebrochen. Von hier führt ein Bekenntnis zurück auf den Weg des Büßers.'},onBack:()=>modal(wegModal())})}
 catch(e){if(root.isConnected)root.textContent='Das ist gerade nicht möglich.'}}
const wegLog=(text,gut,erinnerung)=>{S.log.push({who:'sys',text,relic:gut?1:0});S.memory.push('Tag '+S.day+': '+erinnerung)};
function wegTat(tat,a,ch){
 const L=LZ(),text=a.say||a.text||'';if(tat===WEG.EIGEN){if(a.rollOk===false)return;L.weg=WEG.merke(L.weg,{id:a._eid,tag:S.day,text});ch.push(['Nach eigener Überzeugung gehandelt',1]);return}
 if(eidPhase()!==5||!tat)return;if(a.kind==='option'?TUG.hebt(tat)||a.tat===tat&&a.rollOk!==false:TUG.hebt(tat))paktTat(tat,ch);if(paktAktiv())return;const r=WEG.tat(L.weg,{tat,tag:S.day,id:a._eid});if(!r.schritt)return;const vor=wegStand();L.weg=r.next;
 if(r.gewechselt){wegLog('Du hast es ausgesprochen. Zum ersten Mal seit Langem willst du zurück.',1,'Der Held kehrt um und lebt jetzt als Büßer.');ch.push(['Der Büßer: Bekenntnis',1]);return}
 ch.push([vor.station===0?'Bekenntnis abgelegt':`Dienst ohne Abzeichen: ${r.next.dienst.length} von ${WEG.DIENSTTAGE}`,1]);if(r.next.station!==vor.station)wegLog(vor.station===0?'Du hast es zugegeben, ohne Ausrede. Es ist nicht verziehen, aber es ist wahr.':'Sieben Tage hast du geholfen, und keiner kennt deinen Namen. In der Kapelle brennt noch Licht.',1,'Buße des Helden: '+WEG.STATIONEN[vor.station].name+' ist getan.')}
function wegBruch(ch){if(eidPhase()!==5)return;const n=WEG.rueckschlag(S.lanze.weg);if(n){S.lanze.weg=n;ch.push([`Dienst ohne Abzeichen: zurück auf ${n.dienst.length} von ${WEG.DIENSTTAGE}`,0])}}
function wegWeihe(stage,round){if(!WEG||eidPhase()!==5)return'';const n=WEG.weihe(S.lanze.weg,stage,round.taken|0);if(!n)return'';const r=tx('scheideweg-weihe:'+S.day+':'+S.persist.revision,{stage},()=>{S.lanze.weg=n;wegLog('Der Morgen graut. Du hast gewacht und nichts genommen.',1,'Der Held hat die Nachtwache der erneuten Weihe gehalten.');return stage});if(r.status!=='ok')return'';U.mc=null;save();return'Die erneute Weihe ist vollbracht. Du darfst deinen Eid noch einmal sprechen.'}
function wegPrompt(){const s=wegStand(),st=WEG.STATIONEN[s.station],b=EID.lage(S.lanze.krise).brueche.find(x=>x.id===s.bruch),k='\nOHNE EID: Der Held hat seinen Paladineid selbst niedergelegt. Er ist deshalb nicht böse, behält alle Zauber und bekommt durch die Erzählung keine neue Macht. Andere erfahren es nach und nach. Erfinde keine weiteren Wege und keine neuen Kräfte.';
 if(!s.route)return k;
 if(s.route==='penitent')return k+` Er lebt als BÜSSER ohne Rang und Abzeichen. Station: ${st.name}. ${st.text}${s.station===0&&b?' '+eidAuftrag({bruch:b})+' Das Bekenntnis ist "tat":"'+WEG.BEKENNTNIS+'".':s.station===1?' Als Dienst zählt nur echte Hilfe: '+WEG.DIENST.map(x=>'"'+x+'"').join(', ')+'.':''}`;
 const um=s.umkehr&&b?' Er denkt an Umkehr. '+eidAuftrag({bruch:b})+' Das Bekenntnis ist "tat":"'+WEG.BEKENNTNIS+'".':'';
 if(s.route==='shadow')return k+` Er ist der SCHATTENPALADIN: Flüche gehorchen ihm. Figuren fürchten ihn unwillkürlich, weichen zurück oder reden zu leise, auch wenn er freundlich ist; wer ihn gut kennt, überwindet sich.${paktPrompt()}${um}`;
 if(s.route==='blood')return k+` Er ist der BLUTRITTER: Seine Blutzauber kosten ihn sein eigenes Leben. Man sieht es ihm an, an Narben, Blässe und zitternden Händen. LP zieht nur das Spiel ab.${paktPrompt()}${um}`;
 if(s.route==='void')return k+` Er ist der RITTER DER LEERE: Gefühle verblassen, seine Stimme ist ruhig und leer. Er handelt trotzdem, wie der Spieler es will.${s.verblasst.length?' Daran erinnert er sich nicht mehr und empfindet nichts dabei: '+s.verblasst.map(x=>'„'+x.text+'“').join(' ')+' Andere wissen es noch, und es darf ihnen wehtun. Erzähle es ihm nie als eigene Erinnerung.':''}${paktPrompt()}${um}`;
 return k+` Er ist EIDLOS und folgt drei eigenen Grundsätzen: ${s.grundsaetze.map(g=>'„'+g.text+'“').join(' ')||'noch nicht gefasst'}. Stelle sie gelegentlich ehrlich auf die Probe.${um}`}
const wegBild=()=>{const l=WEG.entdeckt(wegStand()),o=l.includes('oathless'),d=l.some(r=>WEG.DUNKEL[r]);return`<img class="weg-bild" src="assets/scheideweg/${o?d?'offen-dunkel':'offen':d?'dunkel':'nebel'}.webp" alt="Ein Scheideweg im Moor kurz vor Tagesanbruch">`};
const wegKnopf=(v,t,s,o='')=>`<button class="opt" data-a="lz" data-v="tugend:w:${v}" ${o}><span><b>${t}</b>${s?`<br><span class="small mute">${s}</span>`:''}</span></button>`;
function wegFallModal(){return`<div class="weg-szene">${wegBild()}<h2>Den Eid niederlegen?</h2><p>Vier Risse hat das Schild. Du kannst weiter für deine Brüche einstehen. Oder du sagst laut, was längst wahr ist.</p><p class="small mute">Du bist dann kein Paladin mehr, bis du den Eid noch einmal sprichst. Deine Zauber und dein Wissen bleiben, die heilige Magie bleibt um 30 % geschwächt. Niemand zwingt dich.</p><div class="opts">${wegKnopf('fallen','Ich lege meinen Eid nieder','Das ist meine Entscheidung')}</div><button class="pri" data-a="lz" data-v="tugend:weg">Nein, noch nicht</button></div>`}
function wegModal(){
 const s=wegStand(),l=EID.lage(S.lanze.krise),brueche=v=>l.brueche.slice().reverse().slice(0,12).map(b=>wegKnopf(v+':'+esc(b.id),(TUG.TATEN[b.tat]?.name||'Ein Bruch')+' · Tag '+b.tag,b.text?'„'+esc(b.text)+'“':'',s.bruch===b.id?'disabled':'')).join('');
 if(!s.route)return`<div class="weg-szene">${wegBild()}<h2>Der Scheideweg</h2><p>Das Schild lehnt am Pfosten. Auf den Wegweisern steht nichts.</p><div class="opts">${WEG.sichtbar(s,5).map(r=>wegKnopf('waehle:'+r,WEG.WEGE[r].name,WEG.WEGE[r].kurz)).join('')}</div><p class="small mute">Mehr siehst du von hier aus nicht.</p><button data-a="close">Hier noch eine Weile stehen</button></div>`;
 if(s.route==='penitent'){const st=WEG.STATIONEN[s.station];return`<h2>Der Büßer</h2><ol class="weg-stationen">${WEG.STATIONEN.map((x,i)=>`<li class="${i<s.station?'fertig':i===s.station?'jetzt':''}"><b>${x.name}</b>${i===s.station?`<br><span class="small">${x.text}</span>`:''}${i===1&&s.station===1?`<br><span class="small mute">${s.dienst.length} von ${WEG.DIENSTTAGE} Tagen</span>`:''}</li>`).join('')}</ol>${s.station===0?`<p class="small mute">Wem willst du es bekennen? Wähle, worum es geht.</p><div class="opts">${brueche('bekenne')}</div>`:s.station===2?'<p class="small mute">Die Nachtwache findest du auf dem Kronhügel im Liber Disciplinae unter Kirchliches Grundwissen.</p>':s.station===3?`<div class="opts">${wegKnopf('schwur','Den Eid noch einmal sprechen','Danach bist du wieder Paladin, und dein Eid ist noch nicht heil')}</div>`:''}${s.eigenerweg?`<div class="opts">${wegKnopf('eigener','Den eigenen Weg gehen','Du hast wieder nach eigener Überzeugung gehandelt')}</div>`:''}<button data-a="close">Schließen</button>`}
 if(WEG.DUNKEL[s.route])return wegDunkelModal(s,brueche);
 if(!s.grundsaetze.length)return`<h2>Drei Sätze</h2><p>Kein Orden gibt sie dir vor. Wähle drei und schreibe sie so, wie du sie sagen würdest.</p><div class="weg-saetze">${Object.entries(TUG.TUGENDEN).map(([k,n])=>`<div><label><input type="checkbox" data-satz="${k}"> <b>${n}</b></label><textarea rows="2" maxlength="90" data-satztext="${k}" aria-label="Grundsatz zu ${n}">${WEG.VORSCHLAG[k]}</textarea></div>`).join('')}</div><button class="pri" data-a="lz" data-v="tugend:w:saetze">Daran will ich mich halten</button> <button data-a="close">Später</button>`;
 const h=wegHaltung(),m=TUG.stand(S.lanze.tugend).stand.living;return`<h2>Der Eidlose</h2><ul class="weg-liste">${s.grundsaetze.map(g=>`<li>„${esc(g.text)}“<br><span class="small mute">${TUG.TUGENDEN[g.tugend]} ${m[g.tugend]}</span></li>`).join('')}</ul><p class="small" data-kurz>Gehaltene Grundsätze geben Waffenschaden: im Schnitt ab 60 <b>+2</b>, ab 70 <b>+4</b>, ab 80 <b>+6</b>. Jetzt: <b>+${h}</b>.</p><details><summary class="small weg-um">Umkehren</summary><p class="small mute">Du kannst den Weg des Büßers gehen. Er beginnt mit einem Bekenntnis.</p><div class="opts">${brueche('bekenne')}</div></details><button data-a="close">Schließen</button>`}
const WEG_ZEICHEN={shadow:'<circle cx="32" cy="32" r="12.5"/><circle class="loch" cx="36.5" cy="29.5" r="11"/>',blood:'<path d="M32 14C38 24 44 30 44 38a12 12 0 0 1-24 0C20 30 26 24 32 14Z"/><path class="loch" d="M26 38a6 6 0 0 0 5 6"/>',void:'<circle class="ring" cx="32" cy="32" r="13"/><circle class="loch" cx="32" cy="32" r="8"/>'};
const wegZeichen=r=>WEG_ZEICHEN[r]?`<svg class="eid-zeichen weg-${r}${paktAktiv()?' im-pakt':''}" viewBox="0 0 64 68" aria-hidden="true">${paktAktiv()?'<path class="horn" d="M7 13C0 8-1 0 3-6C5 3 10 7 18 9ZM57 13C64 8 65 0 61-6C59 3 54 7 46 9Z"/>':''}<path class="schild" d="M32 3C41 9 51 11 59 11C60 36 52 55 32 65C12 55 4 36 5 11C13 11 23 9 32 3Z"/><g class="zeichen">${WEG_ZEICHEN[r]}</g></svg>`:eidZeichen(4);
const wegErinnerungen=(s,weg=paktVerloren())=>[...new Set((S.memory||[]).filter(x=>!/Eid|Der Held (ist tiefer|geht den Weg|hat seinen Paladineid)/.test(x)))].map(x=>({x,k:WEG.kurz(x)})).filter(e=>e.k.length>=4&&!weg.includes(e.k)&&!/Stimme/.test(e.k)).slice(-8).reverse();
function wegDunkelModal(s,brueche){const d=WEG.DUNKEL[s.route],n=WEG.stufe(s),hat=s.route==='void'?s.verblasst.length:s.mass,next=d.schwellen[n],frei=s.route==='void'&&WEG.darfVergessen(s,S.day),l=frei?wegErinnerungen(s):[];
 return`<div class="weg-szene">${wegZeichen(s.route)}<h2>${WEG.WEGE[s.route].name}</h2></div><p>${n?`Stufe <b>${'I'.repeat(n)}</b> · ${EL[d.el][0]} <b>+${wegMacht(s)} %</b>`:'Noch hast du nichts gegeben.'}</p><div class="bar" role="img" aria-label="${hat} von ${next??d.schwellen[2]} ${d.mass}"><i style="width:${Math.min(100,100*hat/(next??d.schwellen[2]))}%;background:${EL[d.el][1]}"></i></div><p class="small mute" style="margin:6px 0 12px">${next==null?'Tiefer geht dieser Weg nicht.':`${hat} von ${next} · ${d.mass} bis Stufe ${'I'.repeat(n+1)}`}</p>${n?`<p class="small"><b>Gelernt:</b> ${[...new Set([...d.kerne.slice(0,n).filter(Boolean),...(pakt()?[...PAK.KERNE,PAK.TREUEKERN].filter(c=>H().cores.includes(c)):[])])].map(c=>CORES[c].n).join(', ')}</p><p class="small"><b>${WEG_AUREN[s.route].name}</b> (${WEG_AUREN[s.route].school}): ${WEG_AUREN[s.route].text(n+(paktAktiv()?1:0))}. Du findest sie im Kampf unter Zauber.</p>`:''}<p class="small"><b>Der Preis:</b> ${d.preis}</p>${s.verblasst.length?`<p class="small mute">Das weißt du nicht mehr:</p><ul class="weg-liste weg-blass">${s.verblasst.map(v=>`<li>${esc(v.text)}</li>`).join('')}</ul>`:''}${frei?`<p class="small">Welche Erinnerung gibst du her?</p><div class="opts">${l.map(e=>wegKnopf('vergiss:'+esc(e.k),esc(e.k),'')).join('')||'<p class="small mute">Du hast noch nichts erlebt, was der Leere etwas wert wäre.</p>'}</div>`:''}${paktBereit()?`<div class="opts">${wegKnopf('pakt','Ein Blatt Papier','Die Stimme hat etwas für dich aufgeschrieben')}</div>`:paktAktiv()?`<div class="opts">${wegKnopf('pakt','Der Pakt',pakt().dienst?'Er bittet dich um einen Dienst':'Vertrag, Dienste und der wahre Name')}</div><p class="small mute">Solange der Pakt gilt, führt kein Bekenntnis zurück.</p>`:''}${paktAktiv()?'':`<details><summary class="small weg-um">Umkehren</summary><p class="small mute">Von hier führt ein Bekenntnis auf den Weg des Büßers. Was du gelernt hast, bleibt dir. Bonus und Preis enden.</p><div class="opts">${brueche('bekenne')}</div></details>`}<button data-a="close">Schließen</button>`}
function wegTeil(){const s=wegStand(),r=s.route,dk=WEG.DUNKEL[r],t=!r?'Du stehst am Scheideweg.':r==='penitent'?WEG.STATIONEN[s.station].name+(s.station===1?` · ${s.dienst.length} von ${WEG.DIENSTTAGE}`:'')+'. '+WEG.STATIONEN[s.station].text:dk?(wegStufe()?`Stufe ${'I'.repeat(wegStufe())} · ${EL[dk.el][0]} +${wegMacht(s)} %<br>`:'')+dk.preis:s.grundsaetze.length?s.grundsaetze.map(g=>'„'+esc(g.text)+'“').join('<br>')+(wegHaltung()?`<br><b>+${wegHaltung()} Waffenschaden</b>`:''):'Deine drei Sätze fehlen noch.';
 return`<div class="eid-teil">${wegZeichen(r)}<div><b>${r?WEG.WEGE[r].name:'Ohne Eid'}</b><p class="small" style="margin:2px 0 8px">${t}</p><button class="sm" data-a="lz" data-v="tugend:weg">${r?'Deinen Weg ansehen':'Zum Scheideweg'}</button></div></div>`}
function wegOffers(){const s=wegStand(),k=(v,t,u)=>`<button class="opt" data-a="lz" data-v="${v}"><span><b>${t}</b><br><span class="small mute">${u}</span></span></button>`;
 if(!s.route)return[k('tugend:weg','Der Scheideweg','Wer bist du ohne deinen Eid?')];
 if(s.route==='oathless'&&!s.grundsaetze.length)return[k('tugend:weg','Drei Sätze','Gib dir deine eigenen Grundsätze')];
 if(s.route==='penitent'&&(s.station===0&&!s.bruch||s.station===3))return[k('tugend:weg',WEG.STATIONEN[s.station].name,WEG.STATIONEN[s.station].text)];
 {const p=pakt(),d=p?.dienst&&PAK.DIENSTE[p.dienst.nr];if(paktBereit()&&!(S.flags.paktNein&&S.day-S.flags.paktNein<PAK.PAUSE))return[k('tugend:w:pakt','Ein Blatt Papier','Die Stimme hat etwas für dich aufgeschrieben')];
  if(paktAktiv()){const l=[];if(d)l.push(k('tugend:w:pakt','Die Stimme: '+d.name,d.text));if(PAK.rufbar(p))l.push(k('tugend:w:pakt:rufen','Seinen wahren Namen rufen','Du weißt jetzt genug'));else if(p.zeugen.length&&PAK.sucht(p,S.day))l.push(k('tugend:w:pakt:zeuge','Nach dem Namen fragen',p.zeugen.length+' von '+PAK.ZEUGEN+' Zeugen'));return l}}
 if(s.route==='void'&&!s.verblasst.length&&!s.umkehr)return[k('tugend:weg','Die Leere wartet','Sie will etwas, woran du dich erinnerst')];
 return WEG.sucht(s,S.day)?[k('tugend:w:gang',s.umkehr?'Umkehren':WEG.STATIONEN[s.station].name,s.station===1?`${s.dienst.length} von ${WEG.DIENSTTAGE} Tagen · 3 Stunden`:'Dorthin gehen, wo man dich nicht sehen will')]:[]}
function wegAct(v){
 if(!TUG||!eidPaladin()||U.busy||S.combat)return;const p=eidPhase(),L=LZ(),id='weg:'+rid(),[,,was,...rest]=v.split(':'),wert=rest.join(':');
 // Every step is one committed, replay-safe change of the save.
 const buche=(neu,text,erinnerung,gut=1)=>{if(!neu)return false;const r=tx(id,{v},()=>{if(neu.krise)S.lanze.krise=neu.krise;if(neu.weg)S.lanze.weg=neu.weg;if(neu.nach)neu.nach();if(text)wegLog(text,gut,erinnerung);return was});if(r.status!=='ok')return false;U.mc=null;save();render();return true};
 if(v==='tugend:scheideweg'){if(p===4)modal(wegFallModal());return}
 if(was==='fallen'){if(p!==4)return;const k=WEG.falle(L.krise,id,true);if(buche(k&&{krise:k,nach:()=>{if(LIC&&L.licht)L.licht=LIC.falle(L.licht);delete L.lichtRit}},'Du legst dein Schild an den Wegpfosten. Es ist sehr still. '+eidStimme(),'Der Held hat seinen Paladineid selbst niedergelegt.',0))modal(wegModal());return}
 if(p!==5)return;const s=wegStand();
 if(was==='waehle'){const w=WEG.WEGE[wert];if(!w||s.route)return;if(U.wegFrage!==wert){U.wegFrage=wert;modal(`<div class="weg-szene">${wegBild()}<h2>${w.name}</h2><p>${w.lang}</p><div class="row" style="justify-content:center"><button class="pri" data-a="lz" data-v="tugend:w:waehle:${wert}">Diesen Weg gehen</button><button data-a="lz" data-v="tugend:w:zurueck">Zurück</button></div></div>`);return}
  U.wegFrage=null;if(buche({weg:WEG.waehle(s,5,wert,{id,tag:S.day}),nach:()=>wegLernen()},w.name+'. '+(wert==='penitent'?'Du nimmst den Weg zur Kapelle. Das Schild lässt du liegen.':WEG.DUNKEL[wert]?'Du gehst zwischen die Bäume. Nach ein paar Schritten hörst du das Moor nicht mehr.':'Du gehst dem Morgen entgegen. Hinter dir ruft niemand.'),'Der Held geht den Weg: '+w.name+'.'))modal(wegModal());return}
 if(was==='zurueck'){U.wegFrage=null;modal(wegModal());return}
 if(was==='pakt'){
  if(!wegStufe()||!PAK)return;const q=pakt(),aktiv=paktAktiv();
  if(!wert){if(paktBereit()||aktiv)modal(paktModal());return}
  if(wert==='nein'){S.flags.paktNein=S.day;closeModal();toast('Das Blatt liegt am nächsten Morgen wieder da.');save();render();return}
  if(wert==='unterschreiben'){if(!paktBereit())return;if(U.wegFrage!=='pakt'){U.wegFrage='pakt';modal(`<div class="weg-szene">${wegZeichen(s.route)}<h2>${esc(H().name)}</h2><p>Die Feder ist schon nass. Es ist keine Tinte.</p><p class="small mute">Deine heiligen Zauber verstummen, bis du deinen Eid neu sprichst.</p><div class="row" style="justify-content:center"><button data-a="lz" data-v="tugend:w:pakt:unterschreiben">Unterschreiben</button><button class="pri" data-a="lz" data-v="tugend:w:pakt">Die Feder weglegen</button></div></div>`);return}
   U.wegFrage=null;const n=PAK.schliesse(q,{stufe:wegStufe(),korruption:H().korr||0,tag:S.day,bestaetigt:true});if(n&&buche({nach:()=>{L.pakt=n;paktSiegel();addKorr(100,true);paktLehrt(PAK.KERNE)}},'Du schreibst deinen Namen. Er liest ihn laut vor, so wie ihn noch nie jemand gesagt hat. Irgendwo in dir geht ein Licht aus.','Der Held hat einen Pakt mit der namenlosen Stimme geschlossen. Seine heiligen Zauber sind verstummt.',0))modal(wegModal());return}
  if(!aktiv)return;
  if(wert==='ablehnen'){const r=PAK.lehneAb(q,S.day);if(r.nimmt&&buche({nach:()=>{L.pakt=r.next;paktNimmt(r.nimmt)}}))modal(paktModal());return}
  if(wert==='rufen'){if(PAK.rufbar(q))void paktRufen();return}
  if(wert==='dienst'){const d=q.dienst&&PAK.DIENSTE[q.dienst.nr];if(!d)return;closeModal();advMin(60);dm({kind:'visit',say:'Ich höre mir an, was die Stimme will.',text:`Die Stimme bittet den Helden um einen Dienst: ${d.text} Zeige in ${DIST[S.loc].n} eine konkrete Lage und die Menschen, die es treffen würde. Noch ist nichts geschehen. Biete Optionen an, darunter genau eine, die den Dienst erfüllt, mit "tat":"${d.tat}", und ehrliche Auswege ohne "tat". Niemand zwingt ihn.`});return}
  if(wert==='zeuge'){const n=PAK.gehe(q,S.day);if(!n||!buche({nach:()=>{L.pakt=n}}))return;closeModal();advMin(60);dm({kind:'visit',say:'Ich suche jemanden, der die Stimme auch gehört hat.',text:`Der Held sucht in ${DIST[S.loc].n} einen Menschen, der dieselbe namenlose Stimme gehört hat (${q.zeugen.length} von ${PAK.ZEUGEN} Zeugen gefunden). Dieser Mensch hat Angst, darüber zu sprechen. Biete Optionen an, darunter eine, mit der der Held geduldig nachfragt, mit "tat":"${PAK.FRAGE}", und ungeduldige ohne "tat". Verrate den Namen nicht; der Zeuge kennt nur einen Klang davon.`});return}
  return}
 if(was==='bekenne'){if(paktAktiv())return;const n=WEG.bekenne(s,L.krise,wert);if(buche(n&&{weg:n})){closeModal();toast('Geh hin und sag es.')}return}
 if(was==='vergiss'){const e=wegErinnerungen(s).find(x=>x.k===wert),n=e&&WEG.vergiss(s,e.k,S.day);if(!n)return;if(U.wegFrage!=='v:'+wert){U.wegFrage='v:'+wert;modal(`<div class="weg-szene">${wegZeichen('void')}<h2>Hergeben?</h2><p>„${esc(wert)}“</p><p class="small mute">Du wirst es nicht mehr wissen. Die anderen schon. Zurück kommt es erst mit einem neuen Eid.</p><div class="row" style="justify-content:center"><button data-a="lz" data-v="tugend:w:vergiss:${esc(wert)}">Hergeben</button><button class="pri" data-a="lz" data-v="tugend:w:zurueck">Behalten</button></div></div>`);return}
  U.wegFrage=null;if(buche({weg:n,nach:()=>wegTiefer(WEG.stufe(n))}))modal(wegModal());return}
 if(was==='saetze'){const l=[...$('#mbox').querySelectorAll('[data-satz]')].filter(e=>e.checked).map(e=>({tugend:e.dataset.satz,text:$('#mbox').querySelector('[data-satztext="'+e.dataset.satz+'"]').value})),n=WEG.grundsaetze(s,l);if(!n){toast(l.length===3?'Schreibe jeden Satz aus.':'Wähle genau drei Sätze.');return}if(buche({weg:n},'Drei Sätze, und keiner hat sie dir vorgesagt: '+n.grundsaetze.map(g=>'„'+g.text+'“').join(' '),'Grundsätze des eidlosen Helden: '+n.grundsaetze.map(g=>g.text).join(' ')))modal(wegModal());return}
 if(was==='eigener'){const n=WEG.zumEidlosen(s,id);if(buche(n&&{weg:n},'Der Eidlose. Du hast lange gekniet. Jetzt stehst du auf und gehst weiter.','Der Held geht den Weg: Der Eidlose.'))modal(wegModal());return}
 if(was==='schwur'){const n=WEG.schwoere(s,L.krise,id,S.day,true);if(n)n.nach=()=>{paktLoese();if(LIC)L.licht=LIC.kehre(L.licht)};if(buche(n,'Du hebst das Schild auf und sprichst den Eid noch einmal, laut und mit zitternden Händen. Das Licht flackert, aber es ist deins.','Der Held hat seinen Paladineid erneut gesprochen; der Eid ist noch nicht geheilt.'))modal(`<div class="eid-szene">${eidZeichen(4)}<h2>Wieder Paladin</h2><p>Die Risse sind noch da. Aber du hältst das Schild wieder in der Hand.</p><button class="pri" data-a="close">Weiter</button></div>`);return}
 if(was==='gang'){const n=WEG.gehe(s,S.day);if(!n)return;const b=EID.lage(L.krise).brueche.find(x=>x.id===s.bruch),dienst=s.route==='penitent'&&s.station===1;if(!buche({weg:n}))return;advMin(dienst?180:60);
  dm({kind:'visit',say:dienst?'Ich helfe, wo es nötig ist, und sage nicht, wer ich war.':'Ich gehe zu dem Menschen, dem ich geschadet habe.',text:dienst?`Buße: ein Tag Dienst ohne Rang und Abzeichen in ${DIST[S.loc].n}. Zeige einfache, mühsame Hilfe bei Menschen, die den Helden nicht kennen. Biete Optionen an, darunter eine echte Hilfe mit einer dieser Taten: ${WEG.DIENST.map(x=>'"tat":"'+x+'"').join(', ')}, und bequemere Wege ohne "tat".`:`${b?eidAuftrag({bruch:b}):''} Er steht jetzt vor jemandem, dem er damit geschadet hat. Dieser Mensch muss ihm nicht verzeihen. Biete Optionen an, darunter ein Bekenntnis ohne Ausrede mit "tat":"${WEG.BEKENNTNIS}", und Ausflüchte ohne "tat".`})}}
function lanzeCard(){if(!knappeL())return'';const L=LZ(),ms=mySchool(),mx=Math.max(1,...Object.values(L.pts));const nx=LRANKS[L.rank+1];
 return`<div class="card"><h3>Silberne Lanze</h3><p class="small" style="margin:0 0 6px">Rang <b>${LRANKS[L.rank][0]}</b> · Ehre <b>${L.ehre}</b>${nx?` · nächster Rang ${nx[0]}: Ehre ${nx[1]}, Stufe ${nx[2]}${L.rank+1===3?', Ritterschlag':''}`:''}<br>Dienstherr: ${esc(L.knight[0])} · Pferd: ${esc(L.horse.n)} (Bindung ${L.horse.bond})${trialPassed('weihe').length?`<br>Wasserweihe: ${trialPassed('weihe').length} je Tag · Glas ${H().mats?.glas||0}`:''}${L.gunst?' · Gunst: '+HOUSES[L.gunst][0]:''} · Turniersiege: ${L.wins}</p>${Object.entries(L.pts).map(([k,v])=>`<div class="small" style="display:grid;grid-template-columns:8.5em 1fr 2.5em;gap:8px;align-items:center;margin-bottom:4px"><span style="${k===ms?'font-weight:600':''}">${schoolName(k)}</span><div class="bar"><i style="width:${v/mx*100}%;background:${k===ms?'var(--gold)':k===LRIV[ms]?'var(--blood)':'var(--hex)'}"></i></div><span style="text-align:right">${v}</span></div>`).join('')}<p class="small mute" style="margin:6px 0 0">Am Monatsende holt die stärkste Schule den Wimpel. Lanzenturniere am 5., 15. und 25.</p></div>`+tierCard()}

/* ============ UI-Bilder ============ */
const TBI={chronik:'chronik',codex:'kodex',board:'auftraege',home:'zuhause',talk:'reden',sleep:'schlafen',shop:'laden','tab:craft':'handwerk',castPickOut:'zauber'};
const VC_ACTION_ICONS=Object.freeze({
 revealPick:'<g stroke-linecap="round" stroke-linejoin="round"><path d="M4 24Q24 4 44 24Q24 44 4 24Z" fill="#153d46" stroke="#e5c181" stroke-width="2.7"/><circle cx="24" cy="24" r="9" fill="#50d9df" stroke="#f4d899" stroke-width="2"/><path d="M24 18L28 24L24 30L20 24Z" fill="#09242c"/><path d="M24 3V9M24 39V45M6 9L10 13M38 13L42 9" stroke="#80e7ec" stroke-width="2"/></g>',
 'tab:spells':'<g stroke-linecap="round" stroke-linejoin="round"><path d="M7 39H41M11 39V33H37V39M14 33L17 27H31L34 33" fill="#24434b" stroke="#e5c181" stroke-width="2.6"/><path d="M24 3L34 16L24 29L14 16Z" fill="#369eae" stroke="#e5c181" stroke-width="2.5"/><path d="M24 3V29M14 16H34" stroke="#a8f4ef" stroke-width="1.6"/><path d="M5 18L8 13L11 18L8 23ZM37 18L40 13L43 18L40 23Z" fill="#80e7ec"/><path d="M5 43H43" stroke="#92713f" stroke-width="2"/></g>'
});
const VC_QA3_BASE='assets/ui_v2/imported/qa3/';
const VC_QA3_ACTIONS=Object.freeze({chronik:'chronik',codex:'codex',home:'home',talk:'talk',sleep:'sleep',shortRest:'short_rest',shop:'shop',castPickOut:'cast',revealPick:'reveal','tab:spells':'workshop'});
const tbIco=(a,i)=>{const art=VC_QA3_ACTIONS[a];if(art)return '<img class="vc-action-icon vc-qa3-icon" src="'+VC_QA3_BASE+'action_'+art+'.webp" alt="" aria-hidden="true">';const custom=VC_ACTION_ICONS[a];if(custom)return `<svg class="vc-action-icon" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${custom}</svg>`;const k=TBI[a];return k&&imgUrl('ui_ico_'+k)?`<span class="tbimg" style="background-image:url('${imgUrl('ui_ico_'+k)}')"></span>`:`<span>${i}</span>`};
const NAVI={story:'geschichte',map:'karte',inv:'rucksack',spells:'zauber',craft:'handwerk',hero:'held'};
const vcUiAsset=n=>'assets/ui_v2/'+n+'.webp';
const vcNavAssets={story:'nav_story',map:'nav_map',spells:'nav_magic',craft:'nav_craft',hero:'nav_hero'};
const navIco=k=>'<img class="vc-nav-glyph vc-qa3-icon" src="'+VC_QA3_BASE+'nav_'+k+'.webp" alt="" aria-hidden="true">';

/* ============ Gossen-Alltag: Bande, Überleben, Gassenschule, Wettkämpfe ============ */
const GANGS={ratten:['Kupferratten','Gosse, unter der Kupferbrücke','#d9a441'],kraehen:['Hafenkrähen','Hafen und Lagerhäuser','#6aa0c8'],zaehne:['Eisenzähne','Schläger aus dem Steinbezirk','#c0504d'],nebel:['Nebelkinder','Kanäle und Schleusen','#8f7fc4']};
const GRIVAL='kraehen';
const GCREW=['Rika Zwirn (21, Bandenkopf der Kupferratten, hart und gerecht)','Ole Kettenbrecher (20, stark und still)','Fips (12, kleiner Läufer, schaut zum Helden auf – ein Kind: beschützen, nie Romantik)'];
const GFIGHT={kraehen:['Lasse Teerhand','Mina Möwenschrei'],zaehne:['Brock Eisenzahn','Hilde Knochenbrech'],nebel:['Schleusen-Tam','Wispernde Ys']};
const GRANKS=[['Laufbursche',0,0,{}],['Späher',25,3,{check:{Gassenwissen:1}}],['Messer',55,6,{wdmg:1,init:1}],['Bandenkopf',85,8,{hp:5,check:{'Einschüchtern':2}}]];
const TRICKS={federgriff:['Federgriff','Mutter Ratte','Fingerfertigkeit','Taschendiebstahl an der Glöckchenpuppe: ablenken, anrempeln, Zwei-Finger-Griff (Psychologie der Ablenkung)',{check:{Fingerfertigkeit:2}}],
 falsch:['Falsches Spiel','Mutter Ratte','Täuschung','Hütchenspiel und Lügen mit Wahrheitskern (warum Menschen Mustern trauen)',{check:{'Täuschung':2}}],
 dachlauf:['Dachläufer','Krähe Lin','Akrobatik','Dächerklettern: Dreipunktregel, Abrollen, morsche Ziegel erkennen (Schwerpunkt, Reibung)',{check:{Akrobatik:2,Athletik:1}}],
 schatten:['Schattengang','Krähe Lin','Heimlichkeit','Lautlos gehen, Licht und Lärm lesen (Schall, Nachtsehen des Auges)',{check:{Heimlichkeit:2}}],
 zinken:['Gaunerzinken','Zinken-Jost','Gassenwissen','Gaunerzinken und Rotwelsch, die echten Geheimzeichen fahrender Leute',{check:{Gassenwissen:2}}],
 schloss:['Schlossknacker','Zinken-Jost','Fingerfertigkeit','Buntbartschlösser mit Dietrich und Haken öffnen (wie Bart und Besatzung funktionieren)',{check:{Fingerfertigkeit:1,Wahrnehmung:1}}],
 faust:['Gassenfaust','Grubenwolf Darg','Athletik','Schmutziges Kämpfen: Deckung, Ellbogen, Hebel (Hebelgesetz am Gelenk)',{wdmg:1}]};
const gosseL=()=>H().origin==='gosse';
function GA(){if(!S.gasse)S.gasse={ruf:0,rank:0,pts:{ratten:0,kraehen:0,zaehne:0,nebel:0},month:Math.floor((S.day-1)/30),meal:S.day,hunger:0,decke:false,tricks:{},prog:{},kopf:false,wins:0,koenig:false};return S.gasse}
function gaPts(k,n,ch){const G=GA();G.pts[k]=Math.max(0,(G.pts[k]||0)+n);if(ch&&k==='ratten'&&n)ch.push(['Revier '+sg(n),n>0])}
function gaRuf(n,ch){const G=GA();G.ruf=clamp(G.ruf+n,-100,100);if(ch&&n)ch.push(['Ansehen in der Gosse '+sg(n),n>0])}
const gNight=()=>{const m=S.min??420;return m>=1140||m<120};
const gTournDay=()=>dom()===20;
function gasseTick(){if(!gosseL())return;const G=GA(),h=H();let r=0;for(let i=1;i<GRANKS.length;i++){const[n,e,lv]=GRANKS[i];if(G.ruf>=e&&h.level>=lv&&(i<3||G.kopf))r=i}if(r>G.rank){G.rank=r;const t=`Aufstieg: Du bist jetzt ${GRANKS[r][0]} der Kupferratten.`;S.log.push({who:'sys',text:t,relic:1});S.memory.push(t);toast(GRANKS[r][0])}}
function gasseDay(){if(!gosseL())return;const G=GA(),h=H(),ch=[];
 for(const k in G.pts)if(k!=='ratten')G.pts[k]+=rnd(8);
 if(G.rank>=2){G.hunger=0;G.meal=S.day}else{const miss=S.day-(G.meal||S.day);G.hunger=clamp(miss-1,0,3)}
 if(G.hunger){S.boni=S.boni||[];S.boni.push({k:'STR',v:-G.hunger,d:'tag'},{k:'GES',v:-G.hunger,d:'tag'});S.log.push({who:'sys',text:['','Dein Magen knurrt.','Der Hunger macht dich zittrig.','Du bist ausgehungert und schwach.'][G.hunger]+` (Stärke und Geschick −${G.hunger} heute)`})}
 if(season()===3&&S.loc===O().home&&!G.decke){h.hp=Math.max(1,h.hp-4);S.boni=S.boni||[];S.boni.push({k:'KON',v:-1,d:'tag'});S.log.push({who:'sys',text:'Eine eisige Nacht im Verschlag: Du wachst steif und unterkühlt auf (−4 LP, Konstitution −1 heute). Eine Wolldecke würde helfen.'})}
 if(G.rank>=2){const inc=10+Math.floor(G.pts.ratten/5);h.cu+=inc;S.log.push({who:'sys',text:`Schutzgeld aus dem Revier: ${fm(inc)}.`})}
 const mo=Math.floor((S.day-1)/30);if(mo!==G.month){G.month=mo;const win=Object.entries(G.pts).sort((a,b)=>b[1]-a[1])[0][0];const t=`Revierkampf: Die ${GANGS[win][0]} beherrschen diesen Monat den Lumpenmarkt.`;if(win==='ratten'){gaRuf(5,null);gainXP(100);h.cu+=150;S.log.push({who:'sys',text:t+' Die Kupferratten feiern unter der Brücke!',relic:1})}else S.log.push({who:'sys',text:t});STY().news.push(t);for(const k in G.pts)G.pts[k]=0}}
function gassePrompt(){if(!gosseL())return'';const G=GA();const tr=Object.keys(G.tricks).map(k=>TRICKS[k][0]).join(', ')||'noch keine';
 if(!['gosse','hafen'].includes(S.loc))return`\nGOSSE: Der Held ist ${GRANKS[G.rank][0]} der Kupferratten (Ansehen ${G.ruf}${G.hunger?', hungrig':''}). Melde Ansehen in der Gosse als "gassenruf" (−10..10).`;
 return`\nGOSSEN-ALLTAG: Überleben zwischen Hunger, Kälte, Gelegenheitsjobs, Hehlern und Stadtwache; Suppenküche, Spelunken, Lumpenmarkt, Dächer und Kanäle. Bandenmitglieder kommen in fast jeder Gossenszene vor.
BANDE: Der Held gehört zu den Kupferratten (${GANGS.ratten[1]}): ${GCREW.join('; ')}. Rang ${GRANKS[G.rank][0]} (Laufbursche, Späher, Messer, Bandenkopf), ANSEHEN ${G.ruf} (Gassenkodex: keine Verpfeifer, teile Beute, schütze die Kleinen). Melde Ansehen als "gassenruf": −10 bis +10. Bandenkopf wird der Held nur als großer Höhepunkt (frühestens Akt 2): "bandenkopf": true.
REVIER UND RIVALEN (statt Häusern): ${Object.entries(GANGS).map(([k,g])=>`${g[0]} (${g[1]}; Revier ${G.pts[k]})`).join(' | ')}. Erzrivalen sind die Hafenkrähen.
GASSENSCHULE: Lehrmeister Mutter Ratte (alte Taschendiebin), Krähe Lin (Dachläuferin), Zinken-Jost (Schlösser und Zinken), Grubenwolf Darg (Faustkämpfer). Gelernte Tricks: ${tr}.${G.hunger?' Der Held ist HUNGRIG (Stufe '+G.hunger+'/3).':''}${season()===3&&!G.decke?' Es ist Winter, und der Verschlag ist eiskalt.':''}${gTournDay()?' HEUTE NACHT ist die Nacht der Ratten: Dächerrennen und Grubenkämpfe aller Banden.':''}`}
function gasseOffers(){if(!gosseL()||S.combat)return[];const G=GA(),o=[],m=S.min??420,f=S.flags,h=H();
 const b=(v,t,d,st)=>`<button class="opt" data-a="ga" data-v="${v}"${st?` style="${st}"`:''}><span><b>${t}</b><br><span class="small mute">${d}</span></span></button>`;
 if(G.meal!==S.day&&G.rank<2)o.push(S.loc==='gosse'?b('essen','Suppenküche','Eine Stunde anstehen, dafür umsonst · gegen Hunger'):b('essenKauf','Brot und Suppe kaufen','8 Kupfer · gegen Hunger'));
 if(S.loc==='hafen'&&!f.gaJob&&m>=360&&m<1080)o.push(b('hafen','Hafenarbeit','Säcke schleppen · 4 Stunden · Athletik · gut bezahlt'));
 {const t=tascheKnopf();if(t)o.push(t)}
 if(S.loc!=='gosse')return o;
 if(typeof strasseOffers==='function')o.push(...strasseOffers());
 if(season()===3&&!G.decke)o.push(b('decke','Wolldecke für den Verschlag','1 Silber · schützt vor eisigen Nächten'));
 if(!f.gaJob&&m>=420&&m<1200){o.push(b('bote','Botengang','2 Stunden · Athletik · ein paar Kupfer'));o.push(b('betteln','Betteln am Lumpenmarkt','1 Stunde · Auftreten'));if(G.ruf>=10)o.push(b('hehler','Hehlerware für Hehler Nix ausliefern','2 Stunden · Heimlichkeit · riskant, gut bezahlt'))}
 if(!f.gaSchule&&m>=480&&m<1260)o.push(b('schule','Gassenschule','Lehrmeister bringen dir Tricks bei · 90 Minuten'));
 if(!f.gaWuerfel)o.push(b('wuerfel','Würfeln im Ersoffenen Kater','Einsatz 20 Kupfer · ehrlich oder gezinkt'));
 if(!f.gaRennen&&m>=1080&&m<1380&&!gTournDay())o.push(b('rennen','Dächerrennen','Gegen einen Läufer der Hafenkrähen · Revier und Ansehen'));
 if(!f.gaGrube&&gNight()&&!gTournDay())o.push(b('grube','Faustkampf in der Grube','Einsatz 25 Kupfer · Wetten, Johlen, Revier'));
 if(gTournDay()&&(m>=1080||m<120)&&!(S.gturn&&S.gturn.day===S.day&&S.gturn.done))o.push(b('turnier','Nacht der Ratten',S.gturn&&S.gturn.day===S.day?'Grubenfinale wartet':'Dächerrennen, dann Grubenfinale aller Banden','border-color:var(--gold)'));
 return o}
function gaJob(n,min,sk,dc,pay,fail,txt){const h=H(),f=S.flags;f.gaJob=1;advMin(min);const r=check(sk,SK[sk],dc);const cu=r.ok?pay:fail;h.cu+=cu;S.log.push({who:'roll',text:`${txt}: ${r.txt}`,ok:r.ok});S.log.push({who:'sys',text:`${n}: ${r.ok?'gut gemacht':'mühsam'} – du verdienst ${fm(cu)}.`});return r}
function gaSchoolModal(){const G=GA();return`<h2>Gassenschule</h2><p class="small mute">Drei gelungene Lektionen bringen einen Trick. Ein Trick pro Tag.</p><div class="opts">${Object.entries(TRICKS).map(([k,t])=>G.tricks[k]?`<div class="card small"><b>✓ ${t[0]}</b> · ${t[1]}</div>`:`<button class="opt" data-a="ga" data-v="lekt:${k}"><span><b>${t[0]}</b> bei ${t[1]} (${G.prog[k]||0}/3)<br><span class="small mute">${esc(t[3])} · Probe ${t[2]}</span></span></button>`).join('')}</div>${tascheSchule()}${schlossSchule()}${typeof schattenSchule==='function'?schattenSchule():''}${typeof dachSchule==='function'?dachSchule():''}${typeof strasseSchule==='function'?strasseSchule():''}<button class="ghost" data-a="close">Schließen</button>`}
function gaWuerfelModal(){const h=H(),G=GA();return`<h2>Würfeln im Ersoffenen Kater</h2><p class="small mute">Zwei Würfel gegen den Wirt, Einsatz 20 Kupfer. Gezinkt gewinnst du sicher – wenn dich niemand erwischt.</p><div class="opts"><button class="opt" data-a="ga" data-v="w:ehrlich" ${h.cu>=20?'':'disabled'}><span><b>Ehrlich würfeln</b></span></button><button class="opt" data-a="ga" data-v="w:gezinkt" ${h.cu>=20?'':'disabled'}><span><b>Gezinkte Würfel</b><br><span class="small mute">Probe Fingerfertigkeit${G.tricks.falsch?' (Falsches Spiel: leichter)':''} · erwischt: Ärger</span></span></button></div><button class="ghost" data-a="close">Schließen</button>`}
function gaAct(v){const G=GA(),h=H(),f=S.flags;if(U.busy||S.combat)return;const ch=[];
 if(v==='essen'||v==='essenKauf'){if(v==='essenKauf'){if(h.cu<8){toast('Zu wenig Geld.');return}h.cu-=8;advMin(30)}else advMin(60);G.meal=S.day;G.hunger=0;S.boni=(S.boni||[]).filter(b=>!(b.d==='tag'&&['STR','GES'].includes(b.k)&&b.v<0));toast('Satt');save();render();return}
 if(v==='decke'){if(h.cu<50){toast('Zu wenig Geld.');return}h.cu-=50;G.decke=true;toast('Wolldecke gekauft');save();render();return}
 if(v==='bote'){gaJob('Botengang',120,'Athletik',12,40+rnd(30),15,'Botengang quer durch die Stadt');save();render();return}
 if(v==='betteln'){gaJob('Betteln',60,'Auftreten',12,10+rnd(20),3,'Betteln am Lumpenmarkt');save();render();return}
 if(v==='hafen'){gaJob('Hafenarbeit',240,'Athletik',13,90+rnd(40),40,'Säcke schleppen im Hafen');save();render();return}
 if(v==='hehler'){f.gaJob=1;advMin(120);const r=check('Heimlichkeit','GES',14);S.log.push({who:'roll',text:'Hehlerware ausliefern: '+r.txt,ok:r.ok});if(r.ok){const cu=180+rnd(80);h.cu+=cu;gaRuf(2,ch);S.log.push({who:'sys',text:`Die Ware ist angekommen. Hehler Nix zahlt ${fm(cu)}.`,chips:ch})}else{S.wanted=(S.wanted||0)+5;S.log.push({who:'sys',text:'Eine Wachpatrouille! Du wirfst die Ware weg und entkommst knapp. Die Fahndung steigt.',chips:[['Fahndung +5',0]]})}save();render();return}
 if(v==='schule'){modal(gaSchoolModal());return}
 if(v.startsWith('lekt:')){const k=v.slice(5),t=TRICKS[k];if(!t||G.tricks[k]||f.gaSchule)return;closeModal();f.gaSchule=1;advMin(90);const r=check(t[2],SK[t[2]],12);let tail='';if(r.ok){G.prog[k]=(G.prog[k]||0)+1;if(G.prog[k]>=3){G.tricks[k]=1;gainXP(40,ch);ch.push(['Neuer Trick: '+t[0],1]);tail=` Der Held MEISTERT heute den Trick „${t[0]}“ – ein stolzer Moment.`}}
  dm({kind:'visit',say:`Lektion bei ${t[1]}: ${t[0]}.`,rollTxt:r.txt,rollOk:r.ok,text:`Gassenschule in der Gosse: ${t[1]} bringt dem Helden „${t[0]}“ bei (Lektion ${Math.min(3,(G.prog[k]||0))} von 3). Inhalt: ${t[3]}. Probe ${t[2]}: ${r.txt}. Zeige eine konkrete Übung (z. B. die Glöckchenpuppe, die nicht klingeln darf). Erkläre das echte Wissen dahinter sachlich richtig und melde es als "wissen".${tail}`});return}
 if(v==='wuerfel'){modal(gaWuerfelModal());return}
 if(v.startsWith('w:')){if(h.cu<20)return;closeModal();f.gaWuerfel=1;advMin(30);h.cu-=20;if(v==='w:ehrlich'){const a=rnd(6)+rnd(6)+2,b2=rnd(6)+rnd(6)+2;const win=a>b2;if(win)h.cu+=40;S.log.push({who:'roll',text:`Würfeln: du ${a}, der Wirt ${b2} – ${win?'gewonnen, +20 Kupfer':a===b2?'Gleichstand, der Wirt gewinnt':'verloren'}.`,ok:win})}else{const r=check('Fingerfertigkeit','GES',G.tricks.falsch?11:15);S.log.push({who:'roll',text:'Gezinkte Würfel: '+r.txt,ok:r.ok});if(r.ok){h.cu+=60;gaRuf(1,ch);S.log.push({who:'sys',text:'Die Würfel fallen, wie du willst. +40 Kupfer.',chips:ch})}else{gaRuf(-3,ch);S.log.push({who:'sys',text:'Der Wirt packt dein Handgelenk: „Gezinkt!“ Du fliegst raus, und die halbe Gosse lacht.',chips:ch})}}save();render();return}
 if(v==='rennen'||v==='turnier'&&!(S.gturn&&S.gturn.day===S.day)){const tour=v==='turnier';if(tour)S.gturn={day:S.day,stage:1};else f.gaRennen=1;advMin(45);const foe=pick(GFIGHT.kraehen);let hits=0;const lines=[];const bon=G.tricks.dachlauf?2:0;for(let i=1;i<=3;i++){const r=check('Akrobatik','GES',10+i*2+(tour?1:0)-bon);if(r.ok)hits++;lines.push(`Dach ${i}: ${r.txt}`)}const win=hits>=2;S.log.push({who:'roll',text:'Dächerrennen gegen '+foe+': '+lines.join(' · '),ok:win});
  if(tour){if(win){S.gturn.stage=2;gaPts('ratten',10,ch);S.log.push({who:'sys',text:'Dächerrennen gewonnen! Im Grubenfinale wartet der stärkste Kämpfer der Banden.',chips:ch})}else{S.gturn.done=1;gaPts('ratten',3,ch);S.log.push({who:'sys',text:'Beim Dächerrennen abgehängt. Die Nacht der Ratten ist für dich vorbei.',chips:ch})}save();render();dm({kind:'visit',say:'Nacht der Ratten: Ich laufe über die Dächer.',text:`Nacht der Ratten: Alle Banden der Gosse treffen sich, Fackeln, Wetten, Johlen. Der Held läuft das Dächerrennen gegen ${foe} von den Hafenkrähen und ${win?'gewinnt ('+hits+'/3)':'verliert ('+hits+'/3)'}. ${win?'Kündige das Grubenfinale an, starte aber keinen Kampf.':'Erzähle Spott und Trost der Kupferratten.'}`});return}
  if(win){gaPts('ratten',8,ch);gaRuf(3,ch);gainXP(30,ch)}else gaPts('kraehen',5,null);S.log.push({who:'sys',text:`Dächerrennen ${win?'gewonnen':'verloren'} (${hits}/3).`,chips:ch});save();render();return}
 if(v==='grube'||v==='turnier'){const tour=v==='turnier';if(!tour){if(h.cu<25){toast('Zu wenig Geld für den Einsatz.');return}h.cu-=25;f.gaGrube=1}const k=tour?Object.entries(G.pts).filter(([x])=>x!=='ratten').sort((a,b)=>b[1]-a[1])[0][0]:pick(['kraehen','zaehne','nebel']);const n=pick(GFIGHT[k]);advMin(30);startCombat([{name:n+' ('+GANGS[k][0]+')',tier:tour?'elite':'normal',element:'phys',level:h.level+(tour?1:0)}]);if(S.combat){S.combat.duel={kind:tour?'g_turnier':'g_grube',gang:k,name:n};clog(tour?'Grubenfinale der Nacht der Ratten! Fäuste, Sand und hundert Stimmen.':'Faustkampf in der Grube: Wer liegen bleibt, verliert – getötet wird hier niemand.')}save();render();return}}
function gDuelEnd(win){const c=C(),d=c.duel,h=H(),ch=[],G=GA();S.combat=null;h.hp=Math.max(Math.ceil(maxHp()/2),h.hp);let txt;
 if(d.kind==='g_grube'){if(win){h.cu+=50;gaPts('ratten',5,ch);gaRuf(2,ch);gainXP(epDuell(true),ch)}else gaPts(d.gang,3,null);txt=`Grubenkampf gegen ${d.name} (${GANGS[d.gang][0]}): ${win?'gewonnen, der Wetteinsatz verdoppelt sich':'verloren, der Einsatz ist weg'}.`}
 else{S.gturn.done=1;if(win){G.wins++;G.koenig=true;h.cu+=300;gaPts('ratten',40,ch);gaRuf(10,ch);gainXP(Math.max(150,epTeil(EPW.turnier)),ch);const it=makeItem(pick(['dolch','kurzschwert','dietrich']),2);S.inv.items.push(it);autoPlace(it);ch.push(['Preis: '+itemName(it),1]);S.memory.push('Der Held hat die Nacht der Ratten gewonnen und heißt jetzt Rattenkönig.');txt=`Nacht der Ratten gewonnen! Grubenfinale gegen ${d.name}. Die Gosse ruft dich Rattenkönig.`}else{gaPts('ratten',5,ch);txt=`Im Grubenfinale gegen ${d.name} unterlegen.`}}
 S.log.push({who:'sys',text:txt,chips:ch});save();render();dm({kind:'duel',text:txt,combatFinale:gCombat2Finale(c)})}
function gasseApply(j,ch){if(!gosseL())return;const G=GA();if(j.gassenruf){const v=clamp(Math.round(num(j.gassenruf)),-10,10);if(v){gaRuf(v,ch);if(v>0)gaPts('ratten',v,null)}}if(j.bandenkopf===true&&!G.kopf&&STY().arc.act>=1){G.kopf=true;G.ruf=Math.max(G.ruf,85);ch.push(['Bandenkopf der Kupferratten!',1])}}
function gasseFx(m){if(!gosseL()||!S.gasse)return;const G=S.gasse;for(let i=1;i<=G.rank;i++)addFx(m,GRANKS[i][3]);for(const k in G.tricks)addFx(m,TRICKS[k][4]);if(G.koenig)addFx(m,{check:{'Einschüchtern':1}});if(typeof strasseFx==='function')strasseFx(m)}
function gasseCard(){if(!gosseL())return'';const G=GA(),mx=Math.max(1,...Object.values(G.pts)),nx=GRANKS[G.rank+1];
 return`<div class="card"><h3>Kupferratten</h3><p class="small" style="margin:0 0 6px">Rang <b>${GRANKS[G.rank][0]}</b>${G.koenig?' · Rattenkönig':''} · Ansehen <b>${G.ruf}</b>${nx?` · nächster Rang ${nx[0]}: Ansehen ${nx[1]}, Stufe ${nx[2]}${G.rank+1===3?', großer Moment':''}`:''}<br>${G.hunger?`<span style="color:var(--blood)">Hunger ${G.hunger}/3</span> · `:G.rank>=2?'Die Bande sorgt für dich · ':'Satt · '}${G.decke?'Wolldecke im Verschlag':'keine Wolldecke'} · Tricks: ${Object.keys(G.tricks).map(k=>TRICKS[k][0]).join(', ')||'noch keine'}</p>${Object.entries(G.pts).map(([k,v])=>`<div class="small" style="display:grid;grid-template-columns:8.5em 1fr 2.5em;gap:8px;align-items:center;margin-bottom:4px"><span style="${k==='ratten'?'font-weight:600':''}">${GANGS[k][0]}</span><div class="bar"><i style="width:${v/mx*100}%;background:${k==='ratten'?'var(--gold)':k===GRIVAL?'var(--blood)':'var(--hex)'}"></i></div><span style="text-align:right">${v}</span></div>`).join('')}<p class="small mute" style="margin:6px 0 0">Am Monatsende beherrscht die stärkste Bande den Lumpenmarkt. Nacht der Ratten am 20. jedes Monats.</p>${typeof strasseZeile==='function'?strasseZeile():''}</div>`}

/* ============ Chronik als Buch ============ */
/* Das Spiel-Log wird gekürzt; die Chronik speichert die Erzählung kapitelweise getrennt (lokal + Cloud), damit sie den Spielstand nicht aufbläht. */
const CHR={slot:0,cur:null,dirty:false};
const chrN=()=>(S.chapters||[]).length;
const gid=()=>S.gid||(S.gid=uid());const ckey=(n,pt)=>lkey(U.slot||1)+'-chron-'+gid()+'-'+n+(pt?'.'+pt:'');
const cref=(n,pt)=>DB.doc('data/users/'+UID+'/'+skey(U.slot||1)+'_chron_'+gid()+'_'+n+(pt?'_'+pt:''));
async function chrGet(n,pt){let t=null;try{t=localStorage.getItem(ckey(n,pt))}catch(e){}if(!t&&DB){try{const d=await tmo(cref(n,pt).get(),6000);if(d&&d.exists)t=d.data().json}catch(e){}}try{return t?JSON.parse(t):null}catch(e){return null}}
function chrPersist(c){const json=JSON.stringify(c);try{localStorage.setItem(ckey(c.n,c.pt),json)}catch(e){}if(DB)cref(c.n,c.pt).set({json,at:Date.now()}).catch(()=>{});return json}
function chrCur(){const n=chrN();if(CHR.cur&&CHR.dirty&&CHR.cur.n!==n&&CHR.slot===U.slot&&CHR.gid===gid()){chrPersist(CHR.cur);CHR.dirty=false}if(!CHR.cur||CHR.cur.n!==n||CHR.slot!==U.slot||CHR.gid!==gid()){let o=null;const pt=(S.chrPart||{})[n]||0;try{o=JSON.parse(localStorage.getItem(ckey(n,pt))||'null')}catch(e){}CHR.cur=o&&o.n===n?o:{n,pt,items:[]};CHR.slot=U.slot;CHR.gid=gid()}return CHR.cur}
function chrAdd(k,x){if(!x)return;const c=chrCur();c.items.push(k==='dm'?{k,x,l:S.loc,d:S.day}:{k,x});CHR.dirty=true}
async function chrFlush(){if(!S||!CHR.dirty||!CHR.cur||CHR.slot!==U.slot||CHR.gid!==gid())return;CHR.dirty=false;const c=CHR.cur;const json=chrPersist(c);
 if(json.length>150000){S.chrPart=S.chrPart||{};S.chrPart[c.n]=(c.pt||0)+1;CHR.cur={n:c.n,pt:S.chrPart[c.n],items:[]}}}
async function chrLoadAll(){const N=chrN(),out=[];await chrFlush();const jobs=[];for(let n=0;n<=N;n++){const parts=((S.chrPart||{})[n]||0);for(let pt=0;pt<=parts;pt++)jobs.push(chrGet(n,pt).then(o=>({n,pt,o})))}const res=await Promise.all(jobs);for(const r of res.sort((a,b)=>a.n-b.n||a.pt-b.pt)){if(!r.o)continue;let ch=out.find(c=>c.n===r.n);if(!ch){ch={n:r.n,items:[]};out.push(ch)}ch.items.push(...r.o.items)}return out}
function chrDelSlot(n){try{const pre=lkey(n)+'-chron-';for(let i=localStorage.length-1;i>=0;i--){const k=localStorage.key(i);if(k&&k.startsWith(pre))localStorage.removeItem(k)}}catch(e){}}
function openBook(){U.view='book';const q={loading:true};U.book=q;const owner=S;render();scrollTo(0,0);const finish=d=>{if(S===owner&&U.book===q&&U.view==='book'){U.book={data:d};render()}};chrLoadAll().then(finish).catch(()=>finish([]))}
/* Native book reader: editorial access is separate from inventory/canon. */
const BOOK_FIRST_READ_XP=25;
const BOOK_TEST_ID='draft-liber-duodecim';
const BOOK_TEST_KEY='book:admin-test:liber-duodecim';
const BOOK_READ_RULE=Object.freeze([{kind:'mastery',field:'knowledgeId',when:{context:'native-book-read'}}]);
function devManuscriptAllowed(){return U.screen==='game'&&devIsHero()&&[1,2,3].includes(U.slot)&&persistValid(S)&&!S.combat&&!S.suspendedCombat&&!S.pending&&!S.talk&&!U.busy&&!U.play&&!U.saveConflict&&!S.persistPending&&!S.rc11Narrative?.vision&&!spellcraftReviewPaused()}
function devManuscriptCurrent(q){return !!q&&q.kind==='admin-manuscript'&&U.book===q&&U.view==='book'&&devManuscriptAllowed()&&q.owner===S&&q.slot===U.slot&&q.run===S.persist.run_id&&q.revision===S.persist.revision}
async function devOpenManuscript(){
 if(!devManuscriptAllowed())return;
 const q={kind:'admin-manuscript',loading:true,owner:S,slot:U.slot,run:S.persist.run_id,revision:S.persist.revision};
 if(U.view==='story'){U.storyY=scrollY;nfiPush('tab')}
 U.view='book';U.book=q;render();scrollTo(0,0);
 try{
  const base=new URL('data/books/liber-duodecim/',document.baseURI);
  const [res,k03]=await Promise.all([fetch(new URL('manifest.json',base)),import(new URL('integration/squire/book-catalog.mjs',document.baseURI).href)]);
  if(!res.ok)throw Error('MANUSCRIPT_HTTP');
  const b=await res.json();
  if(b.id!==BOOK_TEST_ID||b.status!=='editorial-preview'||b.title!=='Liber Duodecim'||!Array.isArray(b.chapters)||b.chapters.length!==12||b.chapters.some((c,i)=>c.number!==i+2||c.id!=='chapter-'+String(c.number).padStart(2,'0')||typeof c.title!=='string'||typeof c.path!=='string'||!new RegExp('^'+String(c.number).padStart(2,'0')+'-[a-z]+\\.md$').test(c.path))||b.chapters.reduce((n,c)=>n+c.wordCount,0)!==18751)throw Error('MANUSCRIPT_CONTENT');
  const pages=await Promise.all(b.chapters.map(async c=>{const r=await fetch(new URL(c.path,base));if(!r.ok)throw Error('MANUSCRIPT_CHAPTER_HTTP');const text=await r.text();if(text.trim().split(/\s+/).length!==c.wordCount||!text.startsWith('# ')||!text.split('\n')[0].endsWith(c.title))throw Error('MANUSCRIPT_CHAPTER_CONTENT');return {id:c.id,text}}));
  const catalog=k03.createBookCatalog({titles:[{id:b.id,name:b.title,pages,secrets:[]}],editions:[]});
  // Explicit admin preview identity, not an inventory item or a canon grant.
  const projected=catalog.project({uid:'admin-preview',def:b.id},[]);
  if(!projected||projected.pages.length!==12||projected.pages.some((page,i)=>page.text!==pages[i].text||page.annotations.length))throw Error('MANUSCRIPT_PROJECTION');
  if(devManuscriptCurrent(q)){q.manuscript={id:b.id,title:b.title,chapters:projected.pages.map(page=>({...page,title:page.text.split('\n')[0].slice(2)}))};q.loading=false;render()}
 }catch(e){if(devManuscriptCurrent(q)){q.loading=false;q.error=true;render()}}
}
// Plain manuscript text is escaped. Links remain citation text; no raw HTML.
function manuscriptInline(s){
 return String(s).split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g).map(t=>{
  if(t.startsWith('**')&&t.endsWith('**')&&t.length>4)return '<strong>'+esc(t.slice(2,-2))+'</strong>';
  if(t.startsWith('*')&&t.endsWith('*')&&t.length>2)return '<em>'+esc(t.slice(1,-1))+'</em>';
  return esc(t);
 }).join('');
}
function manuscriptChapterHtml(c){
 return c.text.replace(/^# [^\n]*\n?/,'').trim().split(/\n\s*\n/).map(block=>{
  if(/^## /.test(block))return '<h3>'+manuscriptInline(block.slice(3))+'</h3>';
  if(/^> /.test(block))return '<blockquote>'+manuscriptInline(block.replace(/^> /gm,''))+'</blockquote>';
  if(/^1\. /.test(block)&&block.split('\n').every(l=>/^\d+\. /.test(l)))return '<ol>'+block.split('\n').map(l=>'<li>'+manuscriptInline(l.replace(/^\d+\. /,''))+'</li>').join('')+'</ol>';
  // Plate in a book: ![name](URL "caption"), painted by the author.
  const plate=block.match(/^!\[([^\]\n]*)\]\((assets\/(?:herbarium|bestiarium|wege)\/\d\d_\d\d\.webp) "([^"\n]*)"\)$/);
  if(plate)return '<figure class="book-plate gemalt'+(plate[2].startsWith('assets/wege/01_')?' breit':'')+'"><img src="'+esc(plate[2])+'" alt="'+esc(plate[1])+'" loading="lazy" decoding="async"><figcaption>'+esc(plate[3])+'</figcaption></figure>';
  // Fact lists ("**Licht:** Sonne" lines or a two-column table): one line per fact.
  const lines=block.split('\n').map(l=>l.trim());
  const facts=lines.length>2&&/^\|[-| ]+\|$/.test(lines[1])&&lines.every(l=>/^\|.*\|$/.test(l))?lines.slice(2).map(l=>{const c=l.slice(1,-1).split('|').map(x=>x.trim());return '**'+c[0]+':** '+c.slice(1).join(' · ')}):lines.length>1&&lines.every(l=>/^\*\*[^*]+:\*\* /.test(l))?lines:null;
  if(facts)return facts.map(l=>'<p class="book-fact">'+manuscriptInline(l)+'</p>').join('');
  return '<p style="white-space:pre-wrap;overflow-wrap:anywhere">'+manuscriptInline(block)+'</p>';
 }).join('');
}
/* Native folio presentation. No gameplay or save state is owned by this view.
   Coordinates are fractions of the uncropped spread; new skins can supply their own
   aspect ratio and equal-sized safe text rectangles. `page` outlines the uppermost left
   page (x y pairs in percent of the spread, the right page mirrors it): the turning
   leaf is cut from the open book itself along this line. */
const VC_FOLIO_SKINS=Object.freeze({
 "parchment":Object.freeze({image:"assets/ui_v2/books/folio-parchment.webp",aspect:2,left:0.1475,right:0.5625,top:0.14,width:0.315,height:0.635,fade:.94,page:"11 5.3 24 5.1 36 3.9 45 4.4 48 6.3 50 9.5 50 90.5 46 87 38 85 28 86.2 18 87 9 86.5 7.6 84.5 8.2 60 9.5 28 10.2 12"}),
 "folio-01":Object.freeze({image:"assets/ui_v2/books/folio-01.webp",aspect:1.5,left:0.15,right:0.57,top:0.185,width:0.28,height:0.61,fade:.94,page:"10 10 28 9.6 44 9.6 47.3 11.3 48.2 14 48.2 88 46 87 38 86.6 28 86.8 18 86.6 8.5 86.6 6.9 84 6.7 50 6.7 16 7.4 12"}),
 "folio-02":Object.freeze({image:"assets/ui_v2/books/folio-02.webp",aspect:1.5,left:0.14,right:0.565,top:0.185,width:0.295,height:0.61,fade:.94,page:"8 8 28 7.6 44 8 47.5 9 50 12 50 91.5 47 90 28 89.6 7.8 90 6.8 88.5 6.6 50 6.8 10"}),
 "folio-03":Object.freeze({image:"assets/ui_v2/books/folio-03.webp",aspect:1.5,left:0.165,right:0.57,top:0.22,width:0.265,height:0.54,fade:.94,page:"7 6.6 24 6.2 40 6 46 6.5 50 9.5 50 92 46 89.6 28 89.4 10 89.5 6.5 88.5 5.9 60 6 8"}),
 "folio-04":Object.freeze({image:"assets/ui_v2/books/folio-04.webp",aspect:1.5,left:0.15,right:0.57,top:0.185,width:0.28,height:0.61,fade:.94,page:"8.5 9 24 8.7 42 8.3 47 9 50 11 50 91.5 47 90 28 89.8 8 90 6.9 87.5 6.8 50 7 11.5"}),
 "folio-05":Object.freeze({image:"assets/ui_v2/books/folio-05.webp",aspect:1.5,left:0.17,right:0.575,top:0.205,width:0.255,height:0.56,fade:.94,page:"9.5 9.6 24 9 40 8.6 47 9.4 50 12 50 91.5 46 89.3 28 88.3 9 88.3 7.3 85.5 7.2 50 7.3 14"}),
 "folio-06":Object.freeze({image:"assets/ui_v2/books/folio-06.webp",aspect:1.5,left:0.155,right:0.565,top:0.195,width:0.275,height:0.58,fade:.94,page:"8 9 28 8.9 42 8.8 47.5 10 50 13 50 91.5 46 89 28 88.4 9 88.9 7.2 87 7 50 7 12"}),
 "folio-07":Object.freeze({image:"assets/ui_v2/books/folio-07.webp",aspect:1.5,left:0.165,right:0.58,top:0.205,width:0.255,height:0.56,fade:.94,page:"8 7 28 6.6 43 6.4 46.3 7.8 47.5 10 47.6 92 45 90.6 28 90.2 10 90.6 7.5 88.5 7.4 50 7.2 10"}),
 "folio-08":Object.freeze({image:"assets/ui_v2/books/folio-08.webp",aspect:1.5,left:0.165,right:0.575,top:0.195,width:0.26,height:0.59,fade:.94,page:"9 6.5 28 6.2 44 6.2 47.3 7 48 9 48 91.5 45 90 28 89.6 10 90 8 88 7.7 50 7.8 9"}),
 "folio-09":Object.freeze({image:"assets/ui_v2/books/folio-09.webp",aspect:1.5,left:0.18,right:0.57,top:0.225,width:0.25,height:0.52,fade:.94,page:"12.5 9.3 24 9.2 36 7.8 43 8 47 9.5 50 12 50 86 45 83.8 36 83.5 28 84 20 84.8 12.5 84.5 12.2 50"}),
 "folio-10":Object.freeze({image:"assets/ui_v2/books/folio-10.webp",aspect:1.5,left:0.175,right:0.575,top:0.205,width:0.25,height:0.56,fade:.94,page:"10 10.4 28 10 42 9.5 46 10.5 49 13 49.2 88.5 46 86.3 36 85.3 24 85.8 11 85.5 9.5 83.5 9.2 50 9 13"}),
 "folio-11":Object.freeze({image:"assets/ui_v2/books/folio-11.webp",aspect:1.5,left:0.175,right:0.575,top:0.235,width:0.25,height:0.55,fade:.94,page:"12 8.5 20 7 32 7.5 44 7.2 48 9 50 11 50 91 46 89.8 28 89.5 19 89.8 14 84.5 10.6 78 11 70 11.6 58 10 52 9.9 14"}),
 "folio-12":Object.freeze({image:"assets/ui_v2/books/folio-12.webp",aspect:1.5,left:0.195,right:0.57,top:0.24,width:0.24,height:0.49,fade:.94,page:"9 9.6 24 9 38 8.6 45 9.5 49 12 50 14 50 90 46 88.5 38 86.6 28 87 18 87.8 8.5 86.5 6.8 83 7 60 7 35 7.4 13"}),
 "folio-13":Object.freeze({image:"assets/ui_v2/books/folio-13.webp",aspect:1.5,left:0.185,right:0.585,top:0.225,width:0.235,height:0.5,fade:.94,page:"10 9 22 9 32 8 42 8.6 47.5 10.5 50 13 50 86 46 83.5 36 82.6 24 82.4 11 82.3 9.8 80.5 9.5 50 9.6 12"}),
 "folio-14":Object.freeze({image:"assets/ui_v2/books/folio-14.webp",aspect:1.5,left:0.185,right:0.575,top:0.225,width:0.24,height:0.54,fade:.94,page:"12.5 10.7 24 10.4 36 9 43 9.3 47 11.5 48.7 14 49.3 87 47 85.3 40 84 28 85.3 13 86.5 10.5 83.5 10.2 50 10 16 10.8 12.5"}),
 "folio-15":Object.freeze({image:"assets/ui_v2/books/folio-15.webp",aspect:1.5,left:0.185,right:0.575,top:0.235,width:0.24,height:0.485,fade:.94,page:"10 10.2 24 10.3 36 9.6 43 9.8 47 11.8 49 14.5 49 85.5 46 83.3 36 82.4 24 82.7 11 82.9 9.8 81 9.9 52"}),
 "folio-16":Object.freeze({image:"assets/ui_v2/books/folio-16.webp",aspect:1.5,left:0.175,right:0.585,top:0.225,width:0.245,height:0.54,fade:.94,page:"10.5 9.2 20 8.4 32 7.9 44 8.6 47.3 9.7 48.4 12 48.5 90.5 45 88.6 28 88.3 11 87.6 9.5 86 9.6 50 9.8 14"})
});
const VC_FOLIO_BOOK_SKIN=Object.freeze({'draft-liber-duodecim':'parchment'});
// One binding per volume, in the order of the series and chosen by its subject.
const VC_FOLIO_SERIES_SKIN=Object.freeze(Object.fromEntries(Object.entries({
 'chronica-magorum':'03 01 15 07 02 05 08 13 04 06',
 'liber-prohibitus':'10 08 14 13 16 11 04 09 12 15',
 'chronica-obscura':'12 15 11 03 06 16 14 13 07 01',
 'herbarium-valcrestis':'05 16 12 07 11 13 04 10 14 03',
 'bestiarium-valcrestis':'16 12 07 04 08 13 10 03',
 'wege-und-orte-valcrestis':'02 09 01 06 07 08 13 05 11 15',
 'gilden-handwerk-valcrestis':'06 07 03 08 05 13',
 'verbotene-folianten':'10 14 13 15 11 09'
}).map(([k,v])=>[k,Object.freeze(v.split(' ').map(n=>'folio-'+n))])));
function vcFolioSkinId(id){
 if(VC_FOLIO_BOOK_SKIN[id])return VC_FOLIO_BOOK_SKIN[id];
 const b=libGet(id);if(!b)return 'parchment';
 const list=VC_FOLIO_SERIES_SKIN[b.s]||[],i=['I','II','III','IV','V','VI','VII','VIII','IX','X'].indexOf(b.n),skin=list.length?list[Math.max(0,i)%list.length]:'parchment';
 // An old copy is a different, worn book than the ordinary volume.
 return b.ed?(skin==='folio-11'?'folio-12':'folio-11'):skin;
}
/** Clip path of one page inside its half of the spread. */
function vcFolioPagePath(skin,side){const n=skin.page.split(' ').map(Number),out=[];for(let i=0;i<n.length;i+=2){const x=n[i]*2;out.push(+(side==='left'?x:100-x).toFixed(2)+'% '+n[i+1]+'%')}return 'polygon('+out.join(',')+')'}
let vcFolioCleanup=null;
function vcFolioTextNodes(node){const w=document.createTreeWalker(node,NodeFilter.SHOW_TEXT),out=[];let n;while(n=w.nextNode())out.push(n);return out}
function vcFolioSlice(node,start,end){
 const clone=node.cloneNode(true);let pos=0;
 for(const n of vcFolioTextNodes(clone)){const text=n.data,from=Math.max(0,start-pos),to=Math.min(text.length,end-pos);n.data=to>from?text.slice(from,to):'';pos+=text.length}
 if(start>0)clone.classList.add('folio-continuation');
 return clone;
}
function vcFolioEl(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el}
function vcFolioBlocks(source,plateHeight){
 return Array.from(source.querySelectorAll('[data-manuscript-chapter]')).map(section=>{
  const blocks=[];
  for(const node of section.children){
   if(node.classList.contains('noprint'))continue;
   if(node.tagName==='OL'){
    let n=Number(node.getAttribute('start'))||1;
    for(const li of node.children){const p=vcFolioEl('p','folio-list-item');p.dataset.number=String(n++);p.append(...Array.from(li.childNodes,x=>x.cloneNode(true)));blocks.push(p)}
   }else{const copy=node.cloneNode(true);
    // A fixed plate height keeps the pagination independent of image loading.
    if(node.tagName==='FIGURE')copy.querySelector('img').style.height=Math.floor(plateHeight*(node.classList.contains('breit')?.58:1))+'px';
    blocks.push(copy)}
  }
  return {id:section.dataset.manuscriptChapter,blocks:blocks.filter(n=>n.textContent.trim())};
 });
}
function vcFolioPaginate(source,manuscript,probe){
 const chapters=vcFolioBlocks(source,Math.floor(probe.clientHeight*.55)),pages=[],starts={};
 function fits(node){probe.append(node);const ok=probe.scrollHeight<=probe.clientHeight&&probe.scrollWidth<=probe.clientWidth+1;node.remove();return ok}
 function check(nodes){probe.replaceChildren(...nodes.map(n=>n.cloneNode(true)));const ok=probe.scrollHeight<=probe.clientHeight&&probe.scrollWidth<=probe.clientWidth+1;probe.replaceChildren();return ok}
 for(const chapter of chapters){
  let nodes=[],ranges=[];
  const flush=()=>{if(!nodes.length)return;pages.push({kind:'chapter',id:chapter.id,nodes,ranges,anchor:{kind:'chapter',id:chapter.id,block:ranges[0].block,offset:ranges[0].start}});nodes=[];ranges=[];probe.replaceChildren()};
  starts[chapter.id]=pages.length;
  for(let block=0;block<chapter.blocks.length;block++){
   const original=chapter.blocks[block],text=original.textContent,len=text.length;
   const ends=Array.from(text.matchAll(/\S+\s*/gu),m=>m.index+m[0].length);if(ends[ends.length-1]!==len)ends.push(len);
   let offset=0;
   while(offset<len){
    const whole=vcFolioSlice(original,offset,len);
    // Keep headings on a new page if the heading plus a little following prose cannot fit.
    if(offset===0&&/^H[23]$/.test(original.tagName)&&nodes.length&&chapter.blocks[block+1]){
     const sample=vcFolioSlice(chapter.blocks[block+1],0,Math.min(80,chapter.blocks[block+1].textContent.length));
     if(!check([...nodes,whole,sample])){probe.replaceChildren(...nodes.map(n=>n.cloneNode(true)));flush()}
     else probe.replaceChildren(...nodes.map(n=>n.cloneNode(true)));
    }
    let end=len,part=whole;
    if(!fits(whole)){
     // A plate moves to the next page as a whole.
     if(original.tagName==='FIGURE'&&nodes.length){flush();continue}
     // Split at the greatest word boundary that fits the real measured DOM.
     let candidates=ends.filter(x=>x>offset),lo=0,hi=candidates.length-1,best=-1;
     while(lo<=hi){const mid=(lo+hi)>>1;if(fits(vcFolioSlice(original,offset,candidates[mid]))){best=mid;lo=mid+1}else hi=mid-1}
     if(best<0){
      if(nodes.length){flush();continue}
      // A single very long URL or word may need a Unicode-safe split.
      candidates=[];let at=offset;for(const ch of text.slice(offset)){at+=ch.length;candidates.push(at);if(at>=ends.find(x=>x>offset))break}
      lo=0;hi=candidates.length-1;best=-1;
      while(lo<=hi){const mid=(lo+hi)>>1;if(fits(vcFolioSlice(original,offset,candidates[mid]))){best=mid;lo=mid+1}else hi=mid-1}
      if(best<0)throw Error('FOLIO_TEXT_AREA_TOO_SMALL');
     }
     end=candidates[best];part=vcFolioSlice(original,offset,end);
    }
    nodes.push(part);ranges.push({block,start:offset,end});probe.append(part.cloneNode(true));offset=end;
    if(offset<len)flush();
   }
  }
  flush();
 }
 // Title page, then an understated, actual paginated table of contents.
 const cover=[vcFolioEl('h1','folio-title',manuscript.title),vcFolioEl('p','folio-subtitle',manuscript.subtitle??'Die Lehren der zwölf Götter'),...(manuscript.notes??['Redaktionelle Vorschau · Kapitel II–XIII · Kanon nicht freigegeben']).map(t=>vcFolioEl('p','folio-editorial',t))];
 // A long title shrinks a little until the cover holds it, then the longest line of the small print stays off it; the book must not fall back to plain text because of that.
 for(const k of [.9,.8,.7]){if(check(cover))break;cover.forEach((n,i)=>{n.style.fontSize=(i?k*(i>1?.85:1):1.4*k)+'em';n.style.margin='0 0 '+.35*k+'em'})}
 while(!check(cover)&&cover.length>2)cover.splice(cover.indexOf(cover.slice(2).reduce((a,b)=>b.textContent.length>a.textContent.length?b:a)),1);
 if(!check(cover))throw Error('FOLIO_COVER_TOO_SMALL');
 // Animal drawing of the volume: only as large as the page has room for, otherwise left out.
 if(manuscript.tier)for(const part of [.5,.42,.34,.27]){
  const fig=vcFolioEl('figure','book-plate tier'),img=vcFolioEl('img');img.src=manuscript.tier;img.alt='Kohlezeichnung eines Tieres';img.style.height=Math.floor(probe.clientHeight*part)+'px';fig.append(img);
  if(check([...cover,fig])){cover.push(fig);break}
 }
 const titlePage={kind:'cover',nodes:cover,anchor:{kind:'cover'}};
 function makeToc(frontCount){
  const out=[];let nodes=[],first=0,last=0;
  const heading=()=>vcFolioEl('h2','folio-toc-title','Inhalt');
  const flush=()=>{if(nodes.length>1)out.push({kind:'toc',nodes,first,last,anchor:{kind:'toc',entry:first}});nodes=[];probe.replaceChildren()};
  for(let i=0;i<manuscript.chapters.length;i++){
   const ch=manuscript.chapters[i],row=vcFolioEl('button','folio-toc-entry');row.type='button';row.dataset.folioJump=ch.id;
   row.append(vcFolioEl('span','folio-toc-label',ch.title),vcFolioEl('span','folio-toc-dots'),vcFolioEl('span','folio-toc-number',String(1+frontCount+starts[ch.id]+1)));
   if(!nodes.length){nodes=[heading()];first=i;probe.replaceChildren(nodes[0].cloneNode(true))}
   if(!fits(row)){flush();nodes=[heading()];first=i;probe.replaceChildren(nodes[0].cloneNode(true));if(!fits(row))throw Error('FOLIO_TOC_TOO_SMALL')}
   nodes.push(row);last=i;probe.append(row.cloneNode(true));
  }
  flush();return out;
 }
 let toc=makeToc(0);
 // Fixed-width page-number cells make the second pass geometrically stable.
 toc=makeToc(toc.length);
 const all=[titlePage,...toc,...pages],offset=1+toc.length;
 for(const id of Object.keys(starts))starts[id]+=offset;
 if(all.some(page=>!check(page.nodes)))throw Error('FOLIO_PAGE_OVERFLOW');
 return {pages:all,starts,chapters};
}
function vcFolioAnchorIndex(layout,anchor){
 if(!anchor||anchor.kind==='cover')return 0;
 if(anchor.kind==='toc'){const i=layout.pages.findIndex(p=>p.kind==='toc'&&p.first<=anchor.entry&&p.last>=anchor.entry);return i<0?1:i}
 const i=layout.pages.findIndex(p=>p.kind==='chapter'&&p.id===anchor.id&&p.ranges.some(r=>r.block===anchor.block&&r.start<=anchor.offset&&anchor.offset<r.end));
 return i<0?(layout.starts[anchor.id]??0):i;
}
function vcFolioMount(q){
 const root=document.querySelector('[data-folio-reader]');if(!root||root.dataset.folioLayout||!vcBookCurrent(q))return;
 vcFolioCleanup?.();
 const source=root.querySelector('#book[data-manuscript]'),holder=root.querySelector('.folio-holder'),stage=root.querySelector('.folio-stage'),fields=Array.from(stage.querySelectorAll('.folio-field:not(.folio-measure)')),probe=stage.querySelector('.folio-measure .folio-flow'),count=root.querySelector('[data-folio-count]'),prev=root.querySelector('[data-folio-nav="prev"]'),next=root.querySelector('[data-folio-nav="next"]');
 let skin=VC_FOLIO_SKINS[vcFolioSkinId(q.manuscript.id)];
 let layout=null,index=0,step=1,signature='',frame=0,turnTimer=0,leaf=null,pendingTurn=null,down=null,swiped=false,observer=null,dead=false,observed='';
 const active=()=>!dead&&root.isConnected&&vcBookCurrent(q);
 const clearTurn=()=>{clearTimeout(turnTimer);turnTimer=0;leaf?.remove();leaf=null;pendingTurn=null;delete stage.dataset.turning;delete stage.dataset.turnDirection};
 const renderPage=(field,page,n)=>{
  field.hidden=!page;field.dataset.page=page?String(n):'';
  const flow=field.querySelector('.folio-flow');flow.replaceChildren(...(page?.nodes||[]).map(x=>x.cloneNode(true)));
  field.querySelector('.folio-number').textContent=page?String(n):'';
 };
 function show(target,anchor=null){
  if(!layout)return;
  const last=layout.pages.length-1,raw=Math.max(0,Math.min(last,target));
  index=step===2?raw-raw%2:raw;
  for(let i=0;i<fields.length;i++)renderPage(fields[i],i<step?layout.pages[index+i]:null,index+i+1);
  count.textContent=(index+1)+(step===2&&index<last?'–'+(index+2):'')+' / '+layout.pages.length;
  prev.disabled=index===0;next.disabled=index+step>last;
  root.dataset.folioIndex=String(index);root.dataset.folioPages=String(layout.pages.length);
  q.folioAnchor=anchor||layout.pages[raw].anchor;
  libEdSeen(q,layout.pages.slice(index,index+step),layout);
 }
 function turn(target,animate=true,anchor=null){
  if(!active()||!layout||leaf)return;
  const raw=Math.max(0,Math.min(layout.pages.length-1,target)),newIndex=step===2?raw-raw%2:raw;
  if(newIndex===index){if(anchor)q.folioAnchor=anchor;return}
  const forward=newIndex>index;
  if(animate&&stage.dataset.mode!=='wide'&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
   // In portrait the visible leaf is LEFT of the spine. Forward turns
   // bring the incoming leaf from the hidden right half to that left half.
   // Landscape turns start on the right and finish on the left; reverse
   // turns start on the left. Both modes pivot at the actual book spine.
   const oldField=fields[step===2&&forward?1:0],single=step===1;
   leaf=vcFolioEl('div','folio-turn-leaf');
   leaf.dataset.direction=forward?'forward':'back';leaf.dataset.side=single?'single':forward?'right':'left';leaf.setAttribute('aria-hidden','true');
   const copyField=(source)=>{const copy=source.cloneNode(true);copy.removeAttribute('hidden');copy.querySelectorAll('button').forEach(b=>{b.disabled=true;b.tabIndex=-1});return copy};
   const face=(name,field)=>{const el=vcFolioEl('div','folio-turn-face '+name);el.append(field);return el};
   if(single&&forward){
    // Leave the old page visible underneath while the incoming page lands.
    const incoming=copyField(fields[0]);renderPage(incoming,layout.pages[raw],raw+1);
    incoming.querySelectorAll('button').forEach(b=>{b.disabled=true;b.tabIndex=-1});
    leaf.append(face('folio-turn-front',incoming));
   }else{
    leaf.append(face('folio-turn-front',copyField(oldField)));
    if(!single){
     const reverse=copyField(fields[forward?0:1]),page=layout.pages[newIndex+(forward?0:1)];
     renderPage(reverse,page,newIndex+(forward?1:2));reverse.querySelectorAll('button').forEach(b=>{b.disabled=true;b.tabIndex=-1});
     leaf.append(face('folio-turn-reverse',reverse));
    }
   }
   if(single)leaf.append(vcFolioEl('div','folio-turn-face folio-turn-reverse'));
   pendingTurn={raw,anchor};stage.append(leaf);stage.dataset.turning='1';stage.dataset.turnDirection=forward?'forward':'back';
   const finished=()=>{if(!leaf)return;clearTurn();if(active())show(raw,anchor)};
   leaf.addEventListener('animationend',finished,{once:true});turnTimer=setTimeout(finished,650);
   // The outgoing leaf covers the new page. The portrait forward case is
   // different: keep the old page underneath until the incoming leaf lands.
   if(!(single&&forward))show(raw,anchor);
   return;
  }
  show(raw,anchor);
 }
 let schrift=false;
 function reflow(){
  if(!active()){cleanup();return}
  const pending=pendingTurn;clearTurn();if(pending)show(pending.raw,pending.anchor);
  root.dataset.folioLayout='1';
  // WebKit can retain the previous fixed/visual viewport for an orientation
  // change even though the layout viewport has already changed. Size the
  // reader explicitly from the layout viewport; use the visible viewport
  // only when it agrees on orientation and is at the ordinary zoom level.
  const iw=innerWidth,ih=innerHeight,vv=window.visualViewport;
  const landscape=iw>ih;
  const useVisual=vv&&Math.abs(vv.scale-1)<.02&&(vv.width>vv.height)===landscape;
  const rw=Math.floor(useVisual?Math.min(iw,vv.width):iw),rh=Math.floor(useVisual?Math.min(ih,vv.height):ih);
  root.style.width=rw+'px';root.style.height=rh+'px';
  root.style.right='auto';root.style.bottom='auto';
  // A phone held sideways leaves less than 100 pixels per page of an open book: there one wide sheet lies on the table.
  const breit=landscape&&rh<500,doppelt=landscape&&!breit;
  step=doppelt?2:1;
  stage.dataset.mode=breit?'wide':doppelt?'spread':'single';
  // Display the original artwork 25% taller at a given width. Safe rectangles
  // remain fractional, so the text grows with the frame. Fit the viewport.
  const ratio=skin.aspect/1.25/(doppelt?1:2),width=breit?Math.min(holder.clientWidth,680):Math.floor(Math.min(holder.clientWidth,holder.clientHeight*ratio)),height=breit?holder.clientHeight:Math.floor(width/ratio);
  const sig=[stage.dataset.mode,width,height].join(':');
  if(sig===signature&&layout){root.dataset.folioSize=root.clientWidth+'x'+root.clientHeight;return}
  if(width<190||height<150){delete root.dataset.folioLayout;delete root.dataset.folioReady;root.style.cssText='';layout=null;signature='';return}
  const previous=q.folioAnchor;
  stage.style.width=width+'px';stage.style.height=height+'px';
  stage.style.setProperty('--folio-image','url("'+skin.image+'")');
  stage.style.setProperty('--folio-left',breit?'6%':String(skin.left*(doppelt?1:2)*100)+'%');
  stage.style.setProperty('--folio-right',String(skin.right*100)+'%');
  stage.style.setProperty('--folio-width',breit?'88%':String(skin.width*(doppelt?1:2)*100)+'%');
  stage.style.setProperty('--folio-top',breit?'5%':String(skin.top*100)+'%');
  stage.style.setProperty('--folio-height',breit?'92%':String(skin.height*100)+'%');
  // The wide sheet shows only the clean paper from the middle of this book's left page.
  stage.style.setProperty('--folio-blatt',(100/skin.width)+'% '+(100/skin.height)+'%');stage.style.setProperty('--folio-blatt-ort',(100*skin.left/(1-skin.width))+'% '+(100*skin.top/(1-skin.height))+'%');
  stage.style.setProperty('--folio-fade',String(skin.fade*100)+'%');
  stage.style.setProperty('--folio-font',breit?'16px':Math.max(14,Math.min(20,width*skin.width*(doppelt?1:2)/17))+'px');
  // The moving sheet is the page of this very book: half of the spread, cut along its page edge.
  stage.style.setProperty('--folio-page-left',vcFolioPagePath(skin,'left'));
  stage.style.setProperty('--folio-page-right',vcFolioPagePath(skin,'right'));
  const turnPc=(name,value)=>stage.style.setProperty('--folio-turn-'+name,String(value*100)+'%');
  turnPc('left-text',skin.left*2);turnPc('right-text',(skin.right-.5)*2);turnPc('text-width',skin.width*2);
  try{
   layout=vcFolioPaginate(source,q.manuscript,probe);signature=sig;
   // Only the transient view owns these measured nodes, never S or its save.
   root.__folioLayout=layout;root.dataset.folioReady='1';root.dataset.folioSize=root.clientWidth+'x'+root.clientHeight;show(vcFolioAnchorIndex(layout,previous),previous);
   // Measured before the book's typeface was there: measure once more when it is.
   if(document.fonts?.status==='loading'&&!schrift){schrift=true;document.fonts.ready.then(()=>{schrift=false;if(active()){signature='';schedule()}})}
  }catch(e){layout=null;signature='';delete root.dataset.folioLayout;delete root.dataset.folioReady;root.style.cssText='';console.warn('Folio layout fallback',String(e))}
 }
 function schedule(){cancelAnimationFrame(frame);frame=requestAnimationFrame(reflow)}
 function cleanup(){dead=true;cancelAnimationFrame(frame);clearTurn();observer?.disconnect();window.removeEventListener('resize',schedule);window.removeEventListener('orientationchange',schedule);window.visualViewport?.removeEventListener('resize',schedule);if(vcFolioCleanup===cleanup)vcFolioCleanup=null}
 vcFolioCleanup=cleanup;
 root.addEventListener('click',e=>{
  if(!active()||!layout)return;
  const b=e.target.closest('button');if(!b||!root.contains(b))return;
  if(b.dataset.folioJump&&Object.hasOwn(layout.starts,b.dataset.folioJump)){const i=layout.starts[b.dataset.folioJump];turn(i,false,layout.pages[i].anchor)}
  else if(b.dataset.folioNav==='prev')turn(index-step);
  else if(b.dataset.folioNav==='next')turn(index+step);
  else if(b.dataset.folioNav==='contents')turn(1,false,{kind:'toc',entry:0});
 });
 root.addEventListener('keydown',e=>{if(!active()||!layout||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,textarea,select'))return;if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();turn(index+(e.key==='ArrowRight'?step:-step))}});
 stage.addEventListener('pointerdown',e=>{swiped=false;if(!active()||leaf||e.button!==0||e.target.closest('a'))return;down={id:e.pointerId,x:e.clientX,y:e.clientY};
  // The contents page is made of buttons: a swipe over them turns the page, a tap still opens the chapter.
  if(!e.target.closest('button'))try{stage.setPointerCapture(e.pointerId)}catch(_){}});
 stage.addEventListener('click',e=>{if(swiped){swiped=false;e.preventDefault();e.stopPropagation()}},true);
 stage.addEventListener('pointercancel',()=>{down=null});
 stage.addEventListener('pointerup',e=>{if(!down||down.id!==e.pointerId)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;down=null;if(Math.abs(dx)>=35&&Math.abs(dx)>Math.abs(dy)*1.25){swiped=!!e.target.closest('button');turn(index+(dx<0?step:-step))}});
 window.addEventListener('resize',schedule,{passive:true});window.addEventListener('orientationchange',schedule,{passive:true});window.visualViewport?.addEventListener('resize',schedule,{passive:true});
 observer=typeof ResizeObserver==='function'?new ResizeObserver(()=>{if(!active()){cleanup();return}if(!root.dataset.folioLayout)return;const now=root.clientWidth+'x'+root.clientHeight;if(now!==observed){observed=now;if(now!==root.dataset.folioSize)schedule()}}):null;observer?.observe(root);
 // Offline a binding may not be stored yet; parchment always is.
 if(skin!==VC_FOLIO_SKINS.parchment){const art=new Image();art.onerror=()=>{if(active()){skin=VC_FOLIO_SKINS.parchment;signature='';schedule()}};art.src=skin.image}
 reflow();
}

/* BOOK-LIB: Bibliotheca Valcrestis in normal play (DM_FUNDORTE.md). Searching at a
   placement shows at most three covers; reading is neutral: no EP, spell, quest or
   research unlock. Placements are matched on the district and the scene place. */
const LIB_BASE='data/books/bibliotheca-valcrestis/';
const LIB_SERIES=Object.freeze({'chronica-magorum':{n:'Chronica Magorum',bg:'#1c2b4f',fg:'#e0bd63',sig:'✦'},'liber-prohibitus':{n:'Liber Prohibitus',bg:'#2b0c12',fg:'#c8414a',sig:'✕'},'chronica-obscura':{n:'Chronica Obscura',bg:'#1d2e26',fg:'#b8955c',sig:'☾'},'herbarium-valcrestis':{n:'Herbarium Valcrestis',bg:'#344b35',fg:'#cdb47c',sig:'❦'},'bestiarium-valcrestis':{n:'Bestiarium Valcrestis',bg:'#354332',fg:'#d8c395',sig:'♞'},'wege-und-orte-valcrestis':{n:'Wege und Orte Valcrestis',bg:'#5a3a22',fg:'#e2c78f',sig:'✧'},'gilden-handwerk-valcrestis':{n:'Gilden, Handwerk und Handel Valcrestis',c:'Gilden_und_Handwerk',bg:'#23384a',fg:'#d9c08a',sig:'⚒'},'verbotene-folianten':{n:'Verbotene Folianten',bg:'#1b1420',fg:'#b59ad6',sig:'◈'}});
// Open shelves of the academy library; the forbidden tower and sealed stock are excluded.
const LIB_ARK_SHELF=['arkanum',/^(?!.*(verboten|bücherturm|versiegelt)).*(bibliothek|lesesaal|archivstelle)/];
// Alchemy kitchens and sick rooms exist in several districts ('*' = every district).
const LIB_ALCHEMY=['*',/alchemie|alchemist|braukammer|trankküche|tränkeküche/];
const LIB_HOSPITAL=['*',/hospital|spital|krankenstation|krankenhaus|krankensaal|lazarett|heilerstube|heilstube|siechenhaus/];
const LIB_BOOKS=Object.freeze([
 {id:"book-chronica-magorum.01-der-mann-der-den-himmel-vermessen-wollte",s:'chronica-magorum',n:'I',t:"Der Mann, der den Himmel vermessen wollte",f:"texts/chronica-magorum/01_Der_Mann_der_den_Himmel_vermessen_wollte.md",p:[['arkanum',/kartenkammer|observator|sternwarte|sternkart/],['steinbezirk',/schulen der kirche|kirchenschule/],LIB_ARK_SHELF]},
 {id:"book-chronica-magorum.02-die-magierin-die-niemals-siegte",s:'chronica-magorum',n:'II',t:"Die Magierin, die niemals siegte",f:"texts/chronica-magorum/02_Die_Magierin_die_niemals_siegte.md",p:[['gildenring',/fechthalle|wachtstube|wachstube|übungshalle/],['kronhuegel',/kampfschule/],['steinbezirk',/öffentliche bibliothek|stadtbibliothek/],LIB_ARK_SHELF]},
 {id:"book-chronica-magorum.03-der-k-nig-aus-asche",s:'chronica-magorum',n:'III',t:"Der König aus Asche",f:"texts/chronica-magorum/03_Der_König_aus_Asche.md",p:[['kronhuegel',/ratsarchiv|hofarchiv|archiv/],LIB_ARK_SHELF]},
 {id:"book-chronica-magorum.04-jenseits-der-bekannten-welt",s:'chronica-magorum',n:'IV',t:"Jenseits der bekannten Welt",f:"texts/chronica-magorum/04_Jenseits_der_bekannten_Welt.md",p:[['arkanum',/expedition/],['hafen',/kartenhaus|seemannsgilde/],LIB_ARK_SHELF]},
 {id:"book-chronica-magorum.05-der-dieb-des-donners",s:'chronica-magorum',n:'V',t:"Der Dieb des Donners",f:"texts/chronica-magorum/05_Der_Dieb_des_Donners.md",p:[['gildenring',/electrica|elektrica|werkstatt|beweiskammer|asservat/],['messing',/hextech|werkstatt/],LIB_ARK_SHELF]},
 {id:"book-chronica-magorum.06-der-garten-der-tausend-jahre",s:'chronica-magorum',n:'VI',t:"Der Garten der tausend Jahre",f:"texts/chronica-magorum/06_Der_Garten_der_tausend_Jahre.md",p:[['steinbezirk',/wintergarten|botani|gewächshaus|pflanzensammlung|öffentliche bibliothek|stadtbibliothek/],['kronhuegel',/wintergarten/],LIB_ARK_SHELF]},
 {id:"book-chronica-magorum.07-das-gold-der-narren",s:'chronica-magorum',n:'VII',t:"Das Gold der Narren",f:"texts/chronica-magorum/07_Das_Gold_der_Narren.md",p:[['gildenring',/kontor|händler|buchhändler/],LIB_ARK_SHELF]},
 {id:"book-chronica-magorum.08-die-blinde-seherin",s:'chronica-magorum',n:'VIII',t:"Die blinde Seherin",f:"texts/chronica-magorum/08_Die_blinde_Seherin.md",p:[['arkanum',/optica|optik|linse/],['tempel',/bibliothek der glaubenslehren/],LIB_ARK_SHELF]},
 {id:"book-chronica-magorum.09-der-baumeister-der-unendlichkeit",s:'chronica-magorum',n:'IX',t:"Der Baumeister der Unendlichkeit",f:"texts/chronica-magorum/09_Der_Baumeister_der_Unendlichkeit.md",p:[['steinbezirk',/baumeister|bauplan|baupläne|stadtarchiv|öffentliche bibliothek|stadtbibliothek/],LIB_ARK_SHELF]},
 {id:"book-chronica-magorum.10-der-erste-magier",s:'chronica-magorum',n:'X',t:"Der erste Magier",f:"texts/chronica-magorum/10_Der_erste_Magier.md",p:[['arkanum',/altes archiv|ältest|gewölbe|unter der akademie|altbestand/]]},
 {id:"book-liber-prohibitus.01-jenseits-des-letzten-atemzugs",s:'liber-prohibitus',n:'I',t:"Jenseits des letzten Atemzugs",f:"texts/liber-prohibitus/01_Jenseits_des_letzten_Atemzugs.md",p:[['arkanum',/verboten|bücherturm/]],g:'ARK-054'},
 {id:"book-liber-prohibitus.02-die-gestohlene-stunde",s:'liber-prohibitus',n:'II',t:"Die gestohlene Stunde",f:"texts/liber-prohibitus/02_Die_gestohlene_Stunde.md",p:[['arkanum',/verboten|bücherturm/]],g:'ARK-054'},
 {id:"book-liber-prohibitus.03-der-magier-ohne-schatten",s:'liber-prohibitus',n:'III',t:"Der Magier ohne Schatten",f:"texts/liber-prohibitus/03_Der_Magier_ohne_Schatten.md",p:[['arkanum',/verboten|bücherturm/]],g:'ARK-054'},
 {id:"book-liber-prohibitus.04-das-schweigen-der-sph-ren",s:'liber-prohibitus',n:'IV',t:"Das Schweigen der Sphären",f:"texts/liber-prohibitus/04_Das_Schweigen_der_Sphären.md",p:[['arkanum',/verboten|bücherturm/]],g:'ARK-054'},
 {id:"book-liber-prohibitus.05-die-dreizehnte-rune",s:'liber-prohibitus',n:'V',t:"Die dreizehnte Rune",f:"texts/liber-prohibitus/05_Die_dreizehnte_Rune.md",p:[['arkanum',/verboten|bücherturm/]],g:'ARK-054'},
 {id:"book-liber-prohibitus.06-briefe-an-eine-tote",s:'liber-prohibitus',n:'VI',t:"Briefe an eine Tote",f:"texts/liber-prohibitus/06_Briefe_an_eine_Tote.md",p:[['arkanum',/verboten|bücherturm/]],g:'ARK-054'},
 {id:"book-liber-prohibitus.07-der-name-den-niemand-sprach",s:'liber-prohibitus',n:'VII',t:"Der Name, den niemand sprach",f:"texts/liber-prohibitus/07_Der_Name_den_niemand_sprach.md",p:[['arkanum',/verboten|bücherturm/]],g:'ARK-054'},
 {id:"book-liber-prohibitus.08-das-schweigen-der-zw-lf",s:'liber-prohibitus',n:'VIII',t:"Das Schweigen der Zwölf",f:"texts/liber-prohibitus/08_Das_Schweigen_der_Zwölf.md",p:[['arkanum',/verboten|bücherturm/]],g:'ARK-054'},
 {id:"book-liber-prohibitus.09-die-nacht-der-zerbrochenen-siegel",s:'liber-prohibitus',n:'IX',t:"Die Nacht der zerbrochenen Siegel",f:"texts/liber-prohibitus/09_Die_Nacht_der_zerbrochenen_Siegel.md",p:[['arkanum',/verboten|bücherturm/]],g:'ARK-054'},
 {id:"book-liber-prohibitus.10-die-anklage-des-severin-veyr",s:'liber-prohibitus',n:'X',t:"Die Anklage des Severin Veyr",f:"texts/liber-prohibitus/10_Die_Anklage_des_Severin_Veyr.md",p:[['arkanum',/verboten|bücherturm/]],g:'ARK-054'},
 {id:"book-chronica-obscura.chronica-obscura-i-die-stadt-unter-der-stadt",s:'chronica-obscura',n:'I',t:"Die Stadt unter der Stadt",f:"texts/chronica-obscura/Chronica_Obscura_I_Die_Stadt_unter_der_Stadt.md",p:[['steinbezirk',/kornspeicher|wartungsgang|stadtarchiv/],['tiefe',/archiv der alten/]]},
 {id:"book-chronica-obscura.chronica-obscura-ii-der-krieg-der-sieben-magier",s:'chronica-obscura',n:'II',t:"Der Krieg der sieben Magier",f:"texts/chronica-obscura/Chronica_Obscura_II_Der_Krieg_der_sieben_Magier.md",p:[['kronhuegel',/ratsarchiv|hofarchiv|altbestand/]]},
 {id:"book-chronica-obscura.chronica-obscura-iii-das-kloster-der-vergessenen-namen",s:'chronica-obscura',n:'III',t:"Das Kloster der vergessenen Namen",f:"texts/chronica-obscura/Chronica_Obscura_III_Das_Kloster_der_vergessenen_Namen.md",p:[['tempel',/archiv der geburten|klosterschule/],['arkanum',/archive? der erinnerungen/]]},
 {id:"book-chronica-obscura.chronica-obscura-iv-die-stunde-die-niemals-endete",s:'chronica-obscura',n:'IV',t:"Die Stunde, die niemals endete",f:"texts/chronica-obscura/Chronica_Obscura_IV_Die_Stunde_die_niemals_endete.md",p:[['messing',/uhrmacher/],['steinbezirk',/öffentliche bibliothek|stadtbibliothek/]]},
 {id:"book-chronica-obscura.chronica-obscura-v-die-pfeife-im-nebel",s:'chronica-obscura',n:'V',t:"Die Pfeife im Nebel",f:"texts/chronica-obscura/Chronica_Obscura_V_Die_Pfeife_im_Nebel.md",p:[['gosse',/nebelkinder|schreiberwerkstatt/],['steinbezirk',/musikschule/],['gildenring',/haus der schreiber/]]},
 {id:"book-chronica-obscura.chronica-obscura-vi-das-k-nigreich-hinter-dem-nebel",s:'chronica-obscura',n:'VI',t:"Das Königreich hinter dem Nebel",f:"texts/chronica-obscura/Chronica_Obscura_VI_Das_Koenigreich_hinter_dem_Nebel.md",p:[['gildenring',/kartograf|buchhändler/],['hafen',/kartenhaus|seemannsgilde/],['arkanum',/lebenden karten/]]},
 {id:"book-chronica-obscura.chronica-obscura-vii-die-kathedrale-ohne-gott",s:'chronica-obscura',n:'VII',t:"Die Kathedrale ohne Gott",f:"texts/chronica-obscura/Chronica_Obscura_VII_Die_Kathedrale_ohne_Gott.md",p:[['tempel',/bibliothek der glaubenslehren|kapelle der verlorenen/],['messing',/schrottkathedrale/]]},
 {id:"book-chronica-obscura.chronica-obscura-viii-der-spiegel-der-ungelebten-leben",s:'chronica-obscura',n:'VIII',t:"Der Spiegel der ungelebten Leben",f:"texts/chronica-obscura/Chronica_Obscura_VIII_Der_Spiegel_der_ungelebten_Leben.md",p:[['arkanum',/ungelebten|tausend spiegel|nachtspiegel/]]},
 {id:"book-chronica-obscura.chronica-obscura-ix-der-stern-unter-der-erde",s:'chronica-obscura',n:'IX',t:"Der Stern unter der Erde",f:"texts/chronica-obscura/Chronica_Obscura_IX_Der_Stern_unter_der_Erde.md",p:[['arkanum',/sternwarte|messarchiv/],['tiefe',/archiv der alten|zisterne/]]},
 {id:"book-chronica-obscura.chronica-obscura-x-die-chronik-der-ungeschriebenen-dinge",s:'chronica-obscura',n:'X',t:"Die Chronik der ungeschriebenen Dinge",f:"texts/chronica-obscura/Chronica_Obscura_X_Die_Chronik_der_ungeschriebenen_Dinge.md",p:[['arkanum',/archivstelle|nachtbibliothek/],['gildenring',/informationsarchiv/]]},
 {id:"book-herbarium-valcrestis.01-herba-medicinalis",s:'herbarium-valcrestis',n:'I',t:"Herba Medicinalis",f:"texts/herbarium-valcrestis/01_Herba_Medicinalis.md",p:[LIB_ALCHEMY,LIB_HOSPITAL,['arkanum',/gewächshaus/],['steinbezirk',/hebamme|öffentliche bibliothek|stadtbibliothek/],['tempel',/kräutergarten/],['hain',/kräuterfrau/],LIB_ARK_SHELF]},
 {id:"book-herbarium-valcrestis.02-flora-silvestris",s:'herbarium-valcrestis',n:'II',t:"Flora Silvestris",f:"texts/herbarium-valcrestis/02_Flora_Silvestris.md",p:[LIB_ALCHEMY,['arkanum',/gewächshaus/],['kronhuegel',/wintergarten/],['hain',/kräuterfrau|giftigen pflanzen/],['gildenring',/buchhändler/],LIB_ARK_SHELF]},
 {id:"book-herbarium-valcrestis.03-radices-et-fungi",s:'herbarium-valcrestis',n:'III',t:"Radices et Fungi",f:"texts/herbarium-valcrestis/03_Radices_et_Fungi.md",p:[LIB_ALCHEMY,['hain',/pilzhöhle|kräuterfrau|giftigen pflanzen/],['tiefe',/pilzwald/],LIB_ARK_SHELF]},
 {id:"book-herbarium-valcrestis.04-flora-aquatica",s:'herbarium-valcrestis',n:'IV',t:"Flora Aquatica",f:"texts/herbarium-valcrestis/04_Flora_Aquatica.md",p:[LIB_ALCHEMY,['arkanum',/badeanstalt/],['hafen',/badehaus/],['tempel',/heilige quelle/],['hain',/mondlichtteich/],LIB_ARK_SHELF]},
 {id:"book-herbarium-valcrestis.05-flora-extremis",s:'herbarium-valcrestis',n:'V',t:"Flora Extremis",f:"texts/herbarium-valcrestis/05_Flora_Extremis.md",p:[LIB_ALCHEMY,['arkanum',/gewächshaus/],['kronhuegel',/orangerie/],['hafen',/haus der entdecker/],LIB_ARK_SHELF]},
 {id:"book-herbarium-valcrestis.06-herba-arcana",s:'herbarium-valcrestis',n:'VI',t:"Herba Arcana",f:"texts/herbarium-valcrestis/06_Herba_Arcana.md",p:[LIB_ALCHEMY,['arkanum',/gewächshaus|singenden pflanzen|schwebende gärten|elementargärten/],['hain',/irrlichter/],LIB_ARK_SHELF]},
 {id:"book-herbarium-valcrestis.07-catalysatores",s:'herbarium-valcrestis',n:'VII',t:"Catalysatores",f:"texts/herbarium-valcrestis/07_Catalysatores.md",p:[LIB_ALCHEMY,['arkanum',/vergleichslabor|testlabor/],['gildenring',/berufsausbildung/],LIB_ARK_SHELF]},
 {id:"book-herbarium-valcrestis.08-flora-venenata",s:'herbarium-valcrestis',n:'VIII',t:"Flora Venenata",f:"texts/herbarium-valcrestis/08_Flora_Venenata.md",p:[LIB_ALCHEMY,LIB_HOSPITAL,['hain',/giftigen pflanzen/],['arkanum',/quarantänehaus/],['hafen',/leichenschauhaus/],LIB_ARK_SHELF]},
 {id:"book-herbarium-valcrestis.09-flora-obscura",s:'herbarium-valcrestis',n:'IX',t:"Flora Obscura",f:"texts/herbarium-valcrestis/09_Flora_Obscura.md",p:[LIB_ALCHEMY,['arkanum',/altes archiv|nachtbibliothek|kuriositätenkabinett|gescheiterten experimente/],['hain',/irrlichter/],['gosse',/verlorenen dinge/],LIB_ARK_SHELF]},
 {id:"book-herbarium-valcrestis.10-hortus-alchemicus",s:'herbarium-valcrestis',n:'X',t:"Hortus Alchemicus",f:"texts/herbarium-valcrestis/10_Hortus_Alchemicus.md",p:[LIB_ALCHEMY,['arkanum',/gewächshaus|elementargärten/],['tempel',/kräutergarten/],['steinbezirk',/garten der bürger/],['kronhuegel',/gartenterrassen|rosengarten/],['hain',/obstgärten|beobachtungsstellen|kräuterfrau/],LIB_ARK_SHELF]},
 {id:"book-bestiarium-valcrestis.01-bestiae-silvestres",s:'bestiarium-valcrestis',n:'I',t:"Bestiae Silvestres",f:"texts/bestiarium-valcrestis/01_Bestiae_Silvestres.md",p:[['gildenring',/buchhändler/]]},
 {id:"book-bestiarium-valcrestis.02-creaturae-profundis",s:'bestiarium-valcrestis',n:'II',t:"Creaturae Profundis",f:"texts/bestiarium-valcrestis/02_Creaturae_Profundis.md",p:[['gildenring',/buchhändler/],['hain',/pilzhöhle/],['tiefe',/pilzwald/]]},
 {id:"book-bestiarium-valcrestis.03-bestiae-aquaticae",s:'bestiarium-valcrestis',n:'III',t:"Bestiae Aquaticae",f:"texts/bestiarium-valcrestis/03_Bestiae_Aquaticae.md",p:[['gildenring',/buchhändler/],['hafen',/kartenhaus|seemannsgilde/]]},
 {id:"book-bestiarium-valcrestis.04-bestiae-caeli-et-altitudinis",s:'bestiarium-valcrestis',n:'IV',t:"Bestiae Caeli et Altitudinis",f:"texts/bestiarium-valcrestis/04_Bestiae_Caeli_et_Altitudinis.md",p:[['gildenring',/buchhändler/],['kronhuegel',/falknerei/]]},
 {id:"book-bestiarium-valcrestis.05-monstra-camporum-et-arenarum",s:'bestiarium-valcrestis',n:'V',t:"Monstra Camporum et Arenarum",f:"texts/bestiarium-valcrestis/05_Monstra_Camporum_et_Arenarum.md",p:[['gildenring',/buchhändler/],['hafen',/haus der entdecker/]]},
 {id:"book-bestiarium-valcrestis.06-fauna-arcana-et-mirabilia",s:'bestiarium-valcrestis',n:'VI',t:"Fauna Arcana et Mirabilia",f:"texts/bestiarium-valcrestis/06_Fauna_Arcana_et_Mirabilia.md",p:[['gildenring',/buchhändler/],['arkanum',/menagerie/]]},
 {id:"book-bestiarium-valcrestis.07-constructa-mortui-et-chimaerae",s:'bestiarium-valcrestis',n:'VII',t:"Constructa, Mortui et Chimaerae",f:"texts/bestiarium-valcrestis/07_Constructa_Mortui_et_Chimaerae.md",p:[['gildenring',/buchhändler/],['gildenring',/gildenmuseum/]]},
 {id:"book-bestiarium-valcrestis.08-fabulae-relicta-et-bestiae-incognitae",s:'bestiarium-valcrestis',n:'VIII',t:"Fabulae, Relicta et Bestiae Incognitae",f:"texts/bestiarium-valcrestis/08_Fabulae_Relicta_et_Bestiae_Incognitae.md",p:[['gildenring',/buchhändler/],['gildenring',/kuriosität/],['kronhuegel',/museum/]]},
 {id:"book-wege-und-orte-valcrestis.01-kirchenviertel",s:'wege-und-orte-valcrestis',n:'I',t:"Das Kirchenviertel",f:"texts/wege-und-orte-valcrestis/01_kirchenviertel.md",p:[['tempel',/pilgerherberge/]]},
 {id:"book-wege-und-orte-valcrestis.02-kronhuegel",s:'wege-und-orte-valcrestis',n:'II',t:"Kronhügel",f:"texts/wege-und-orte-valcrestis/02_Kronhuegel.md",p:[['kronhuegel',/königliches museum/]]},
 {id:"book-wege-und-orte-valcrestis.03-arkanum",s:'wege-und-orte-valcrestis',n:'III',t:"Arkanum",f:"texts/wege-und-orte-valcrestis/03_Arkanum.md",p:[['arkanum',/turmbibliothek/]]},
 {id:"book-wege-und-orte-valcrestis.04-gildenring",s:'wege-und-orte-valcrestis',n:'IV',t:"Gildenring",f:"texts/wege-und-orte-valcrestis/04_Gildenring.md",p:[['gildenring',/haus der kartografen/]]},
 {id:"book-wege-und-orte-valcrestis.05-messing",s:'wege-und-orte-valcrestis',n:'V',t:"Messingviertel",f:"texts/wege-und-orte-valcrestis/05_Messing.md",p:[['messing',/druckerei/]]},
 {id:"book-wege-und-orte-valcrestis.06-steinbezirk",s:'wege-und-orte-valcrestis',n:'VI',t:"Steinbezirk",f:"texts/wege-und-orte-valcrestis/06_Steinbezirk.md",p:[['steinbezirk',/öffentliche bibliothek/]]},
 {id:"book-wege-und-orte-valcrestis.07-hafen",s:'wege-und-orte-valcrestis',n:'VII',t:"Hafenviertel",f:"texts/wege-und-orte-valcrestis/07_Hafenviertel.md",p:[['hafen',/kartenhaus/]]},
 {id:"book-wege-und-orte-valcrestis.08-hain",s:'wege-und-orte-valcrestis',n:'VIII',t:"Hain",f:"texts/wege-und-orte-valcrestis/08_Hain.md",p:[['hain',/haus der wildhüter/]]},
 {id:"book-wege-und-orte-valcrestis.09-gosse",s:'wege-und-orte-valcrestis',n:'IX',t:"Gosse",f:"texts/wege-und-orte-valcrestis/09_Gosse.md",p:[['gosse',/schreiberwerkstatt/]]},
 {id:"book-wege-und-orte-valcrestis.10-tiefe",s:'wege-und-orte-valcrestis',n:'X',t:"Tiefe",f:"texts/wege-und-orte-valcrestis/10_Tiefe.md",p:[['tiefe',/archiv der alten/]]},
 {id:"book-gilden-handwerk-valcrestis.01-die-gilden-valcrestis",s:'gilden-handwerk-valcrestis',n:'I',t:"Die Gilden Valcrestis",f:"texts/gilden-handwerk-valcrestis/01_Die_Gilden_Valcrestis.md",p:[['gildenring',/haus der kartografen/]]},
 {id:"book-gilden-handwerk-valcrestis.02-zeichen-der-meister",s:'gilden-handwerk-valcrestis',n:'II',t:"Zeichen der Meister",f:"texts/gilden-handwerk-valcrestis/02_Zeichen_der_Meister.md",p:[['messing',/druckerei/]]},
 {id:"book-gilden-handwerk-valcrestis.03-die-waage-am-gildenring",s:'gilden-handwerk-valcrestis',n:'III',t:"Die Waage am Gildenring",f:"texts/gilden-handwerk-valcrestis/03_Die_Waage_am_Gildenring.md",p:[['gildenring',/handelsbörse/]]},
 {id:"book-gilden-handwerk-valcrestis.04-auftrag-rezept-und-meisterstueck",s:'gilden-handwerk-valcrestis',n:'IV',t:"Auftrag, Rezept und Meisterstück",f:"texts/gilden-handwerk-valcrestis/04_Auftrag_Rezept_und_Meisterstueck.md",p:[['gildenring',/halle der meisterstücke/]]},
 {id:"book-gilden-handwerk-valcrestis.05-was-stadt-und-land-hergeben",s:'gilden-handwerk-valcrestis',n:'V',t:"Was Stadt und Land hergeben",f:"texts/gilden-handwerk-valcrestis/05_Was_Stadt_und_Land_hergeben.md",p:[['gildenring',/karawanenhof/]]},
 {id:"book-gilden-handwerk-valcrestis.06-essenz-tinte-und-zahnrad",s:'gilden-handwerk-valcrestis',n:'VI',t:"Essenz, Tinte und Zahnrad",f:"texts/gilden-handwerk-valcrestis/06_Essenz_Tinte_und_Zahnrad.md",p:[['gildenring',/halle der berufsausbildung/]]}
]);
const LIB_BY=Object.freeze(Object.fromEntries(LIB_BOOKS.map(b=>[b.id,b])));
// Special editions (special-editions.json): the same text as the ordinary volume, found at one
// place after the ordinary volume has been opened. Reading every chapter allows one award.
let libEditions=null,libEditionsRun=null;
function libEditionsLoad(){
 if(libEditions||libEditionsRun)return libEditionsRun;
 return libEditionsRun=(async()=>{
  const at=f=>new URL(f,document.baseURI).href;
  const [res,cat,mod]=await Promise.all([fetch(at(LIB_BASE+'special-editions.json')),import(at('integration/squire/book-catalog.mjs')),import(at('integration/squire/book-special-editions.mjs'))]);
  if(!res.ok)throw Error('LIB_HTTP');
  const m=await res.json(),planner=mod.createBookSpecialEditions({titles:LIB_BOOKS.map(b=>({id:b.id,name:b.t,pages:[{id:'p01',text:b.t}],secrets:[]})),editions:[]},m,{createCatalog:cat.createBookCatalog,isRewardRegistered:(kind,id)=>kind==='skill'?Object.hasOwn(SK,id):kind==='echo'?Object.hasOwn(ECHO,id):kind==='material'&&Object.hasOwn(MATS,id)});
  const by={};
  for(const e of m.editions){const l=m.locations.find(l=>l.id===e.locationId),b=LIB_BY[e.titleId],z=m.locations.find(l=>l.id===e.zielId);by[e.id]={...b,t:e.titel||b.t,f:e.file||b.f,id:e.id,ed:e,loc:l,rx:new RegExp(l.scenePattern,'i'),...(z?{ziel:z,zrx:new RegExp(z.scenePattern,'i')}:{})};
   if(e.raetsel)PZD.k[e.raetsel.i]={...e.raetsel,bk:e.id}} // solved in the puzzle window of the side stories
  libEditions={planner,by};
  if(U.screen==='game'&&U.view==='story'&&S?.log?.some(x=>x.books?.some(id=>by[id])))render();
 })().catch(e=>{console.warn('Sonderausgaben nicht geladen',String(e))}).finally(()=>{libEditionsRun=null});
}
setTimeout(libEditionsLoad,0); // ready before the first search; retried there if it failed
function libGet(id){return LIB_BY[id]||FOL_BY[id]||libEditions?.by[id]||null}
const libEdKey=b=>'book:hero:'+b.id+':'+b.ed.rewards[0].kind+':'+b.ed.rewards[0].id;
const libEdDone=b=>rc11Known('mastery',libEdKey(b));
const libEdLoot=b=>b.ed.rewards[0].kind==='material'; // materials between the pages instead of an echo
const libEdSkill=b=>b.ed.rewards[0].kind==='skill'; // a special edition that is won, not found: a lasting +1
const libEdArt=b=>b.ed.preis?'Sonderausgabe':b.ed.raetsel?'Beilage':'alte Abschrift';
const libEdOwned=b=>{if(libEdLoot(b)||libEdSkill(b))return false;const h=H(),k=b.ed.rewards[0].id;return h.echoes.includes(k)||(h.echoBook||[]).includes(k)};
// A supplement (Beilage) is a short text of its own with a puzzle. It lies at its first place; once
// solved, two of them lead to a second place, and only there the last chapter opens.
const libEdFrei=b=>b.ed.ab18!==true||S.mature===true;
const libEdGeloest=b=>Object.values(S.pz?.i||{}).some(x=>x.v===b.ed.raetsel?.i&&x.st==='geloest');
const libEdAm=(b,l,rx)=>l.worldLocationId===S.loc&&rx.test(vcPlace()||'')&&(!l.accessRuleId.startsWith('location-discovery:')||libGateOpen(l.sublocationId));
const libEdZiel=b=>!b.ziel||libEdAm(b,b.ziel,b.zrx);
const libEdOffen=b=>!b.ed.raetsel||libEdDone(b)||libEdGeloest(b)&&libEdZiel(b);
function libEdHere(){
 if(!libEditions){void libEditionsLoad();return []}
 if(!vcPlace())return [];
 return Object.values(libEditions.by).filter(b=>!b.ed.preis&&libEdFrei(b)&&(b.ziel&&libEdGeloest(b)?libEdZiel(b):libEdAm(b,b.loc,b.rx))&&S.libRead?.[b.ed.titleId]&&!libEdDone(b)&&!libEdOwned(b));
}
function libRaetsel(){
 const q=U.book,b=q&&libGet(q.id);if(!vcBookCurrent(q)||!q.manuscript||!b?.ed?.raetsel||libEdGeloest(b)||libEdDone(b)||libEdOwned(b)||libEdChapters(q).length<q.manuscript.chapters.length||S.pending||S.persistPending||U.saveConflict)return;
 const x=pzNew({kan:b.ed.raetsel.i},null);if(!x){toast('Das Rätsel lässt sich gerade nicht öffnen.');return}
 save();pzOpen(x.id);
}
// Called once by the puzzle system when the puzzle of a supplement is solved, in its window or in free text.
function libRaetselGeloest(x){
 const e=libEditions?.by[x.bk]?.ed;if(!e)return;
 libEntdecke(e);
 if(e.spur)S.memory.push('Tag '+S.day+': Beilage „'+e.titel+'“ gelöst. '+e.spur);
}
// The secret house appears on the map for adult readers only, without an invitation. A book read before the
// adult mode was switched on tells its secret when it is opened again.
function libEntdecke(e){
 if(e.entdeckt&&S.mature===true&&!libGateOpen(e.entdeckt)){const k=S.locationKnowledge=globalThis.ValcrestLocationContext?.sanitizeState?.(S.locationKnowledge)||{discovered:[],granted:[],blocked:[]};if(!k.discovered.includes(e.entdeckt))k.discovered.push(e.entdeckt);geoRevealSync();return true}
 return false;
}
const LIB_RX_SEARCH=/(such|stöber|umseh|umschau|(sehe?|schaue?) mich um|recherch|blätter|regal|bücher|\bbuch\b|lektüre|lesestoff|schmöker|schriften|folianten)/i;
function libSearchIntent(a){return !!a&&(a.kind==='free'||a.kind==='option')&&!S.combat&&LIB_RX_SEARCH.test(String(a.say||a.text||''))}
function libGateOpen(id){try{return (S.locationKnowledge?.discovered||[]).includes(id)}catch(_){return false}}
// A book found at a named placement (a library, school, archive or workshop of this
// district) ranks before the generic open shelf of the academy.
function libHere(){const ort=vcPlace();if(!ort)return [];return LIB_BOOKS.map(b=>{if(b.g&&!libGateOpen(b.g))return null;const hit=b.p.filter(([d,rx])=>(d==='*'||d===S.loc)&&rx.test(ort));return hit.length?{b,pr:hit.some(s=>s!==LIB_ARK_SHELF)?0:1}:null}).filter(Boolean)}
// Unread before read, then least often offered, then catalogue order. Deterministic,
// so the prompt hint and the shown covers agree for the same turn.
function libPick(){const fol=folHere(),eds=libEdHere().map(b=>b.id),read=S.libRead||{},seen=S.libSeen||{};return libHere().map((h,i)=>({...h,i})).sort((x,y)=>(read[x.b.id]?1:0)-(read[y.b.id]?1:0)||x.pr-y.pr||(seen[x.b.id]||0)-(seen[y.b.id]||0)||x.i-y.i).map(x=>x.b.id).concat(fol.slice(1)).reduce((o,id)=>o.length<3?[...o,id]:o,[...eds,...fol.slice(0,1)])}
function libFind(a){return libSearchIntent(a)?libPick():[]}
function libDM(a){return libFundDM(a)+folPrompt()+(typeof vertragDM==='function'?vertragDM():'')+(typeof strasseDM==='function'?strasseDM():'')+(typeof fundeDM==='function'?fundeDM():'')}
function libFundDM(a){try{const ids=libFind(a);if(!ids.length)return'';return '\n\nBÜCHERFUND (vom Spiel festgelegt): Sucht die Figur hier, findet sie genau diese Bücher: '+ids.map(id=>{const b=libGet(id);return (b.ed?.raetsel?'eine versteckte Beilage, ':b.ed?'eine seltene alte Abschrift von ':'')+'„'+b.t+'“ ('+LIB_SERIES[b.s].n+')'}).join(', ')+'. Erwähne den Fund kurz. Erfinde keine weiteren Titel, keinen Inhalt und keine Belohnung; das Spiel zeigt die Bücher selbst zum Lesen an.'}catch(_){return''}}
function libRecord(e,a,ch){const ids=libFind(a);if(!ids.length||!e)return;e.books=ids;S.libSeen=S.libSeen||{};for(const id of ids)S.libSeen[id]=(S.libSeen[id]||0)+1;ch.push(['Bücher entdeckt: '+ids.length,1])}
// Pictogram covers by the author (assets/ui_v2/book-covers/<Reihe>_<Band>.svg).
function libCoverSrc(b){return 'assets/ui_v2/book-covers/'+(LIB_SERIES[b.s].c||LIB_SERIES[b.s].n.replace(/ /g,'_'))+'_'+b.n+'.svg'}
function libCoversHtml(ids){if(!libEditions&&ids?.some(id=>!LIB_BY[id]&&!FOL_BY[id]))void libEditionsLoad();const list=(ids||[]).filter(libGet).slice(0,3);if(!list.length)return'';return '<div class="libshelf" role="list" aria-label="Gefundene Bücher">'+list.map(id=>{const b=libGet(id),s=LIB_SERIES[b.s],read=b.ed?libEdDone(b):S.libRead?.[id];return '<button type="button" role="listitem" class="libcover'+(b.ed?' rare':'')+(read?' read':'')+'" data-a="libOpen" data-v="'+esc(id)+'" aria-label="Buch öffnen: '+esc(b.t)+(b.ed?', '+libEdArt(b):'')+' ('+esc(s.n)+', Band '+esc(b.n)+')"><img src="'+esc(libCoverSrc(b))+'" alt="" width="84" height="116" decoding="async"><span class="lc-t">'+esc(b.t)+'</span>'+(read?'<span class="lc-read">gelesen</span>':b.ed?'<span class="lc-read lc-rare">'+libEdArt(b)+'</span>':'')+'</button>'}).join('')+'</div>'}
function libAllowed(){return U.screen==='game'&&!!S&&!S.combat&&!S.suspendedCombat&&!U.busy&&!U.play&&!S.rc11Narrative?.vision}
function vcBookCurrent(q){if(!q)return false;if(q.kind==='admin-manuscript')return devManuscriptCurrent(q);return q.kind==='library'&&U.book===q&&U.view==='book'&&q.owner===S&&libAllowed()}
// Chapters are "##"; the Obscura volumes have a single "##" volume line and "###" chapters.
// Text before the first chapter (subtitle, author, volume line)
// belongs on the title page.
// Passages between these marks are for adult readers only (author's rule for the Velvet Veil).
// The ordinary volume leaves the passage out altogether; only the special edition won at the harbour table has it.
function libText(text,b){return S?.mature===true&&b?.ed?.preis?text.replace(/^<!--\/?18-->\n?/gm,''):text.replace(/^<!--18-->[\s\S]*?^<!--\/18-->\n?/gm,'')}
// Charcoal animal by the author on the title page of the first 41 volumes.
function libTier(b){const i=['I','II','III','IV','V','VI','VII','VIII','IX','X'].indexOf(b.n);return !b.fol&&(/^(chronica-magorum|liber-prohibitus|chronica-obscura|herbarium-valcrestis)$/.test(b.s)?i>=0:b.s==='bestiarium-valcrestis'&&i===0)?'assets/buchtiere/'+b.s+'_'+b.n+'.webp':''}
function libParse(text,title=''){
 const lines=text.replace(/^\uFEFF/,'').replace(/\r/g,'').split('\n'),n=rx=>lines.filter(l=>rx.test(l)).length,lvl=n(/^### /)>1&&n(/^## /)<4?'### ':'## ';
 const out=[],front=[];let cur=null;
 for(const l of lines.slice(1)){if(l.startsWith(lvl)&&l.slice(lvl.length).trim()!==title){if(cur)out.push(cur);cur={title:l.slice(lvl.length).trim(),body:[]}}else if(cur)cur.body.push(l.replace(/^#{2,3} /,'## '));else if(l.replace(/^#{2,3} /,'').trim()!==title)front.push(l.replace(/^#{2,3} /,''))}
 if(cur)out.push(cur);
 return {front:front.join('\n').trim(),chapters:out.map((c,i)=>({id:'c'+String(i+1).padStart(2,'0'),title:c.title,text:'# '+c.title+'\n'+c.body.join('\n').trim()}))};
}
function libChapters(text,title){return libParse(text,title).chapters}
async function libOpen(id,ab){
 const b=libGet(id);if(!b||!libAllowed())return;
 const q={kind:'library',loading:true,owner:S,id,...(ab?{folioAnchor:{kind:'chapter',id:ab,block:0,offset:0}}:{})};
 if(U.view==='story'){U.storyY=scrollY;nfiPush('tab')}
 U.view='book';U.book=q;render();scrollTo(0,0);
 try{
  let text;if(b.fol)text=await folText(id);else{const [r]=await Promise.all([fetch(new URL(LIB_BASE+b.f,document.baseURI)),libEditionsLoad()]);if(!r.ok)throw Error('LIB_HTTP');text=await r.text()}
  if(!/^\uFEFF?# /.test(text))throw Error('LIB_CONTENT');
  if(b.ed?.preis&&!S.libOwned?.[id])throw Error('LIB_NOT_OWNED');
  if(b.ed?.preis&&libEdDone(b)&&libEntdecke(b.ed)){toast('Der Samtene Schleier steht jetzt auf deiner Karte.');save()}
  const {front,chapters}=libParse(libText(text,b),b.t);if(!chapters.length)throw Error('LIB_EMPTY');
  if(b.ed?.loesung&&(libEdGeloest(b)||libEdDone(b)))chapters.push({id:'loesung',title:b.ed.loesung.title,text:'# '+b.ed.loesung.title+'\n'+b.ed.loesung.text});
  if(b.ed?.afterword&&libEdOffen(b))chapters.push({id:'nachwort',title:b.ed.afterword.title,text:'# '+b.ed.afterword.title+'\n'+b.ed.afterword.text}); // only in the old copy
  if(!vcBookCurrent(q))return;
  q.manuscript={id:b.id,title:b.t,tier:libTier(b),front,chapters,subtitle:LIB_SERIES[b.s].n+' · Band '+b.n+(b.ed?.preis?' · Sonderausgabe':b.ed?.raetsel?' · Beilage':b.ed?' · Alte Abschrift':''),notes:front.split(/\n\s*\n|\n/).map(t=>t.replace(/[*_]/g,'').trim()).filter(Boolean).slice(0,4)};q.loading=false;
  if(!b.ed&&!S.libRead?.[id]){S.libRead={...(S.libRead||{}),[id]:S.day};const vor=S.mapDiscovery||{};geoRevealSync();if(Object.keys(S.mapDiscovery||{}).some(k=>!vor[k]))toast(b.s==='wege-und-orte-valcrestis'?'Der Reiseführer nennt Orte, die du noch nicht kennst. Sieh auf deine Karte.':'Das Buch erzählt von einem Ort unter der Stadt. Sieh auf deine Karte.');save()}
  render();
 }catch(e){if(vcBookCurrent(q)){q.loading=false;q.error=true;render()}}
}
function libView(q){
 const back='<div class="row noprint" style="justify-content:space-between"><button class="ghost sm" data-a="tab" data-v="story">← Zurück</button></div>';
 if(!vcBookCurrent(q))return '<p>Dieses Buch kann gerade nicht gelesen werden.</p><button data-a="tab" data-v="story">Zurück</button>';
 const b=libGet(q.id),s=LIB_SERIES[b.s];
 if(q.loading)return back+'<p role="status">„'+esc(b.t)+'“ wird geladen …</p>';
 if(q.error||!q.manuscript)return back+'<p role="alert">Das Buch konnte nicht geladen werden.</p><button data-a="libOpen" data-v="'+esc(b.id)+'">Erneut versuchen</button>';
 const m=q.manuscript;
 const source='<article id="book" class="book" data-manuscript="'+esc(m.id)+'"><section class="bcover"><h1>'+esc(m.title)+'</h1><p class="bsub">'+esc(s.n)+' · Band '+esc(b.n)+'</p>'+(m.tier?'<figure class="book-plate tier"><img src="'+esc(m.tier)+'" alt="Kohlezeichnung eines Tieres" decoding="async"></figure>':'')+(m.front?manuscriptChapterHtml({text:'# \n'+m.front}):'')+'</section><section class="btoc"><h2>Inhalt</h2>'+m.chapters.map(c=>'<p><button class="ghost sm" style="white-space:normal;text-align:left" data-a="bookChapter" data-v="'+esc(c.id)+'">'+esc(c.title)+'</button></p>').join('')+'</section>'+m.chapters.map(c=>'<section class="bchap" id="manuscript-'+esc(c.id)+'" data-manuscript-chapter="'+esc(c.id)+'"><h2 tabindex="-1">'+esc(c.title)+'</h2>'+manuscriptChapterHtml(c)+'</section>').join('')+'</article>';
 const field=cls=>'<div class="folio-field '+cls+'"><div class="folio-flow"></div><div class="folio-number"></div></div>';
 const controls='<div class="folio-controls noprint"><button type="button" class="folio-nav" data-folio-nav="prev" aria-label="Vorige Seite">‹</button><span data-folio-count role="status" aria-live="polite"></span><button type="button" class="folio-nav" data-folio-nav="next" aria-label="Nächste Seite">›</button></div>';
 const spread='<div class="folio-holder noprint"><div class="folio-stage" aria-label="Aufgeschlagenes Buch" tabindex="0"><div class="folio-paper" aria-hidden="true"></div>'+field('folio-left')+field('folio-right')+field('folio-measure')+'</div></div>';
 const toolbar=back.replace('</div>','<button type="button" class="folio-contents" data-folio-nav="contents">Inhalt</button></div>');
 queueMicrotask(()=>vcFolioMount(q));
 return '<div class="folio-reader" data-folio-reader>'+toolbar+spread+controls+source+libStatusHtml(q)+'</div>';
}
// Status line under the reader: progress and completion of a special edition, or on the
// ordinary volume the rumour that one exists.
function libStatusHtml(q){
 if(FOL_BY[q.id])return folStatusHtml(q);
 const b=libGet(q.id),row=x=>'<div class="row noprint" data-lib-status>'+x+'</div>';
 if(!b.ed){const l=Object.values(libEditions?.by||{}).filter(e=>e.ed.titleId===b.id&&libEdFrei(e)&&!libEdDone(e)&&!libEdOwned(e)&&!(e.ed.preis&&S.libOwned?.[e.id]));return l.length?row('<span class="small mute">'+l.map(e=>esc(e.ed.rumor)).join(' ')+'</span>'):''}
 const n=q.manuscript.chapters.length,read=libEdChapters(q).length,done=libEdDone(b),own=!done&&libEdOwned(b);
 if(b.ed.raetsel&&!done&&!own&&!libEdOffen(b)){
  if(libEdGeloest(b))return row('<span class="small mute">'+esc(b.ed.spur||'')+'</span>');
  return row('<button class="pri" data-a="libRaetsel" '+(read<n?'disabled':'')+'>Rätsel lösen</button><span class="small mute">'+(read<n?'Gelesen: '+read+' von '+n+' Kapiteln':'Alles gelesen. Versuch dich daran.')+'</span>');
 }
 return row('<button class="pri" data-a="libFinish" '+(done||own||read<n?'disabled':'')+'>'+(done?'Lektüre abgeschlossen':'Lektüre abschließen')+'</button><span class="small mute">'+(done?(libEdSkill(b)?b.ed.rewards[0].id+' dauerhaft +1. Du kennst jetzt die Wege, die in keinem Führer stehen.':libEdLoot(b)?'Was zwischen den Seiten lag, hast du bereits an dich genommen.':'Das Echo dieser '+(b.ed.raetsel?'Beilage':'Abschrift')+' ist bereits auf dich übergegangen.'):own?'Du trägst das Echo dieser '+(b.ed.raetsel?'Beilage':'Abschrift')+' bereits.':'Gelesen: '+read+' von '+n+' Kapiteln')+'</span>');
}
function libEdChapters(q){const ids=q.manuscript.chapters.map(c=>c.id);return (S.libEd?.[q.id]||[]).filter(id=>ids.includes(id))}
// Called for every page the reader shows. A chapter counts once the end of each of its
// paragraphs has been on screen, so jumping to the last page is not reading.
function libEdSeen(q,pages,layout){
 const b=q.kind==='library'&&libGet(q.id);if(!b?.ed||libEdDone(b)||libEdOwned(b))return;
 const seen=q.seen=q.seen||{},have=new Set(libEdChapters(q)),before=have.size;
 for(const p of pages){if(p?.kind!=='chapter')continue;const blocks=layout.chapters.find(c=>c.id===p.id).blocks,set=seen[p.id]=seen[p.id]||new Set();
  for(const x of p.ranges)if(x.end===blocks[x.block].textContent.length)set.add(x.block);
  if(set.size===blocks.length)have.add(p.id)}
 if(have.size===before)return;
 S.libEd={...(S.libEd||{}),[q.id]:[...have]};save();libStatusUpdate(q);
}
function libStatusUpdate(q){const el=document.querySelector('[data-lib-status]');if(el&&vcBookCurrent(q))el.outerHTML=libStatusHtml(q)}
function libFinish(){
 const q=U.book,b=q&&libGet(q.id);
 if(!vcBookCurrent(q)||q.kind!=='library'||!q.manuscript||!b?.ed||!libEditions||S.pending||S.talk||S.persistPending||U.saveConflict||libEdDone(b)||libEdOwned(b)||!libEdOffen(b)||q.manuscript.chapters.at(-1).id!=='nachwort'||libEdChapters(q).length<q.manuscript.chapters.length)return;
 if(vcSaveFork(lkey(U.slot))||saveGuard(lkey(U.slot)))return;
 const rc=globalThis.VC_RC11,P=persistInit(),key=libEdKey(b),item={uid:'lib:'+b.id,def:b.ed.titleId,editionId:b.id};
 const plan=libEditions.planner.planFirstRead(item,{verified:true,eligible:true,completed:true,consumed:false,itemUid:item.uid,eventId:'read:'+b.id,characterId:'hero',runId:P.run_id,revision:P.revision},libEdDone(b)?[key]:[]);
 const g=plan.ok&&plan.grants.length===b.ed.rewards.length&&plan.grants[0],loot=libEdLoot(b);
 if(!g||g.receiptKey!==key||(loot?plan.grants.some(x=>x.kind!=='material'):!['echo','skill'].includes(g.kind)||plan.grants.length>1)||b.ed.preis&&!S.libOwned?.[b.id]){toast('Lektüre konnte nicht vermerkt werden. Bitte Buch neu öffnen.');return}
 const r=tx(key,loot?{context:'native-book-read',editionId:b.id,loot:plan.grants.map(x=>x.id+':'+x.count).join(',')}:{context:'native-book-read',editionId:b.id,[g.kind]:g.id},()=>{
  const next=rc.knowledgeTransition(S.rc11Knowledge,{hostConfirmed:true,success:true,context:'native-book-read',knowledgeId:key},BOOK_READ_RULE);
  if(!rc.hasKnowledge(next,'mastery',key))throw Error('BOOK_KNOWLEDGE_REJECTED');
  S.rc11Knowledge=next;
  S.log.push({who:'sys',text:'Lektüre abgeschlossen: „'+b.t+'“, '+libEdArt(b)+'.'});
  if(g.kind==='skill'){S.libSkill={...(S.libSkill||{}),[g.id]:1};U.mc=null;S.libRead={...(S.libRead||{}),[b.ed.titleId]:S.libRead?.[b.ed.titleId]||S.day};const neu=libEntdecke(b.ed);geoRevealSync();
   S.log.push({who:'sys',text:'Die Randnotizen haben sich gelohnt.'+(neu?' Eine unscheinbare Pforte hinter dem Kreuzgang steht jetzt auf deiner Karte.':''),chips:[[g.id+' dauerhaft +1',1],...(neu?[['Ort entdeckt: Der Samtene Schleier',1]]:[])]});S.memory.push('Tag '+S.day+': Der Held las die Sonderausgabe von „Wege und Orte Valcrestis I“ zu Ende.'+(neu?' Er weiß nun, wo der Samtene Schleier liegt; eine Einladung hat er damit nicht.':''));return {editionId:b.id,skill:g.id}}
  if(loot){for(const x of plan.grants)addMat(x.id,x.count);S.log.push({who:'sys',text:'Zwischen den Seiten lag etwas: '+plan.grants.map(x=>x.count+'× '+MATS[x.id]).join(', ')+'.'});return {editionId:b.id,loot:plan.grants.length}}
  offerEcho(g.id,b.ed.raetsel?'der Beilage':'der alten Abschrift');
  return {editionId:b.id,echo:g.id};
 },{rev:plan.revision});
 if(r.status!=='ok'){U.echoOffer=null;toast('Lektüre konnte nicht vermerkt werden. Bitte Buch neu öffnen.');return}
 // Close the book: the full-screen reader would cover the echo message and the slot choice.
 U.view='story';U.book=null;save();render();nfiPop('tab');scrollToLast();
}
function devManuscriptView(q){
 const back='<div class="row noprint" style="justify-content:space-between"><button class="ghost sm" data-a="tab" data-v="story">← Zurück</button><button class="sm pri" data-a="bookPrint">Drucken oder als PDF sichern</button></div>';
 if(!devManuscriptCurrent(q))return '<p>Diese redaktionelle Vorschau ist nicht verfügbar.</p><button data-a="tab" data-v="story">Zurück</button>';
 if(q.loading)return back+'<p role="status">Liber Duodecim wird geladen …</p>';
 if(q.error||!q.manuscript)return back+'<p role="alert">Das Buch konnte nicht geladen werden.</p><button data-a="devManuscript">Erneut versuchen</button>';
 const b=q.manuscript,known=rc11Known('mastery',BOOK_TEST_KEY);
 const complete='<div class="row noprint" data-book-test-status><button class="pri" data-a="devManuscriptFinish" '+(known?'disabled':'')+'>'+(known?'Test-Lektüre bereits abgeschlossen':'Test-Lektüre abschließen · 25 Basis-EP')+'</button><span class="small mute">'+(known?'Einmaliger Testvermerk im Spielstand vorhanden.':'Nur die ausdrückliche Testaktion vergibt EP; Vorschau und Umblättern sind neutral.')+'</span></div>';
 const source='<article id="book" class="book" data-manuscript="'+esc(b.id)+'"><section class="bcover"><h1>'+esc(b.title)+'</h1><p class="bsub">Die Lehren der zwölf Götter</p><p class="small mute">Redaktionelle Vorschau · Kanon nicht freigegeben · Kapitel II–XIII. Keine regulären Freischaltungen.</p></section><section class="btoc"><h2>Inhalt</h2>'+b.chapters.map(c=>'<p><button class="ghost sm" style="white-space:normal;text-align:left" data-a="bookChapter" data-v="'+esc(c.id)+'">'+esc(c.title)+'</button></p>').join('')+'</section>'+b.chapters.map((c,i)=>'<section class="bchap" id="manuscript-'+esc(c.id)+'" data-manuscript-chapter="'+esc(c.id)+'"><h2 tabindex="-1">'+esc(c.title)+'</h2>'+manuscriptChapterHtml(c)+'<div class="row noprint">'+(i?'<button data-a="bookChapter" data-v="'+esc(b.chapters[i-1].id)+'">← Voriges Kapitel</button>':'')+(i+1<b.chapters.length?'<button data-a="bookChapter" data-v="'+esc(b.chapters[i+1].id)+'">Nächstes Kapitel →</button>':'')+'</div></section>').join('')+'</article>';
 const field=cls=>'<div class="folio-field '+cls+'"><div class="folio-flow"></div><div class="folio-number"></div></div>';
 const controls='<div class="folio-controls noprint"><button type="button" class="folio-nav" data-folio-nav="prev" aria-label="Vorige Seite">‹</button><span data-folio-count role="status" aria-live="polite"></span><button type="button" class="folio-nav" data-folio-nav="next" aria-label="Nächste Seite">›</button></div>';
 const spread='<div class="folio-holder noprint"><div class="folio-stage" aria-label="Aufgeschlagener Foliant" tabindex="0"><div class="folio-paper" aria-hidden="true"></div>'+field('folio-left')+field('folio-right')+field('folio-measure')+'</div></div>';
 const toolbar=back.replace('</div>','<button type="button" class="folio-contents" data-folio-nav="contents">Inhalt</button></div>');
 queueMicrotask(()=>vcFolioMount(q));
 return '<div class="folio-reader" data-folio-reader>'+toolbar+spread+controls+source+complete+'</div>';
}
// Chapter jump of the folio reader, shared by the admin manuscript and library books.
function bookChapter(id){
 const q=U.book;if(!vcBookCurrent(q)||!q.manuscript?.chapters.some(c=>c.id===id))return;
 const el=document.getElementById('manuscript-'+id);el?.querySelector('h2')?.focus({preventScroll:true});el?.scrollIntoView({block:'start'});
}
// First-read XP uses existing XP, knowledge and save. This first vertical slice
// tests the rule on the admin character only; no draft rewards enter normal play.
function devManuscriptFinish(){
 const q=U.book;
 if(!devManuscriptCurrent(q)||q.loading||q.error||q.manuscript?.id!==BOOK_TEST_ID||q.manuscript.chapters.length!==12||rc11Known('mastery',BOOK_TEST_KEY))return;
 if(vcSaveFork(lkey(q.slot))||saveGuard(lkey(q.slot)))return;
 const rc=globalThis.VC_RC11;
 if(!rc?.knowledgeTransition||!rc?.hasKnowledge)return;
 const r=tx(BOOK_TEST_KEY,{context:'native-book-read',bookId:BOOK_TEST_ID,mode:'admin-test',baseXP:BOOK_FIRST_READ_XP},()=>{
  if(!devManuscriptCurrent(q)||rc11Known('mastery',BOOK_TEST_KEY))throw Error('BOOK_STALE_OR_ALREADY_READ');
  const next=rc.knowledgeTransition(S.rc11Knowledge,{hostConfirmed:true,success:true,context:'native-book-read',knowledgeId:BOOK_TEST_KEY},BOOK_READ_RULE);
  if(!rc.hasKnowledge(next,'mastery',BOOK_TEST_KEY))throw Error('BOOK_KNOWLEDGE_REJECTED');
  S.rc11Knowledge=next;
  const ch=[];gainXP(BOOK_FIRST_READ_XP,ch,true);
  S.log.push({who:'sys',text:'Admin-Testlektüre abgeschlossen: Liber Duodecim.',chips:ch});
  return {bookId:BOOK_TEST_ID,baseXP:BOOK_FIRST_READ_XP};
 },{rev:q.revision});
 if(r.status!=='ok'){toast('Lektüre konnte nicht vermerkt werden. Bitte Buch neu öffnen.');return}
 q.revision=S.persist.revision;save();render();toast('Test-Lektüre abgeschlossen · 25 Basis-EP');
}
function bookView(){if(U.book?.kind==='admin-manuscript')return devManuscriptView(U.book);if(U.book?.kind==='library')return libView(U.book);const h=H(),b=U.book||{};const g=bodyG(),a=wornArmor();const cover=armorImage(a,g)||imgUrl('char_unterwaesche_'+g);const chs=S.chapters||[];
 const top=`<div class="row noprint" style="justify-content:space-between;margin-bottom:10px"><button class="ghost sm" data-a="tab" data-v="story">← Zurück</button><button class="sm pri" data-a="bookPrint">Drucken oder als PDF sichern</button></div>`;
 if(b.loading)return top+'<p class="mute">Die Chronik wird gebunden …</p>';
 const data=b.data||[];const words=data.reduce((s,c)=>s+c.items.reduce((t,i)=>t+(i.k==='dm'?i.x.split(/\s+/).length:0),0),0);
 const title=n=>n===0?'Prolog':`Kapitel ${n}: ${esc((chs[n-1]||{}).t||'')}`;
 const npcs=Object.entries(S.npcs).filter(([,v])=>Math.abs(v.rel)>=20||v.rom).sort((x,y)=>Math.abs(y[1].rel)-Math.abs(x[1].rel)).slice(0,10);
 return top+`<article id="book" class="book">
 <section class="bcover">${cover?`<img src="${cover}" alt="">`:''}<h1>Chroniken von Valcrest</h1><p class="bsub">Die Geschichte von ${esc(h.name)}</p><p class="small mute">${esc(O().n)} · ${esc(O().cls)} · Stufe ${h.level} · ${S.day} ${S.day===1?'Tag':'Tage'} · etwa ${words.toLocaleString('de-DE')} Wörter</p></section>
 <section class="btoc"><h2>Inhalt</h2>${data.map(c=>`<p>${title(c.n)}</p>`).join('')||'<p class="mute">Noch ist nichts geschrieben. Die Chronik beginnt mit dieser Version und füllt sich mit jeder Szene.</p>'}</section>
 ${data.map(c=>{const loc=(c.items.find(i=>i.l)||{}).l;const im=loc&&imgUrl('bezirk_'+loc);return`<section class="bchap"><h2>${title(c.n)}</h2>${im?`<img class="bimg" src="${im}" alt="">`:''}${c.items.map(i=>i.k==='dm'?`<div class="bdm">${fmt(i.x)}</div>`:`<p class="byou">— ${esc(i.x)}</p>`).join('')}</section>`}).join('')}
 <section class="bchap"><h2>Epilog: Weggefährten und Feinde</h2>${npcs.map(([n,v])=>`<p><b>${esc(n)}</b> – ${esc(v.role||'')} (${stageOf(v)})</p>`).join('')||'<p class="mute">Noch niemand, der in Erinnerung bleibt.</p>'}${(S.memory||[]).length?`<h3>Was man sich erzählt</h3>${S.memory.slice(-8).map(m=>`<p class="small">${esc(m)}</p>`).join('')}`:''}<p class="bend">~ Ende dieses Bandes ~</p></section></article>`}


/* Liber Disciplinae – native study and optional, non-entitling practice completion. */
let squirePracticeSession=null;
function squirePracticeAllowed(){
 return !!S?.hero&&U.screen==='game'&&!U.busy&&!U.play&&!U.saveConflict&&!S.persistPending&&!S.suspendedCombat&&!S.pending&&!S.combat&&!S.talk&&!S.rc11Narrative?.vision&&S.loc==='kronhuegel'&&H().origin==='knappe'&&!S.lanze?.feld&&!spellcraftReviewPaused();
}
// The existing save-scoped knowledge registry is used only as learning evidence.
 // A prefixed practice marker is NOT a weapon rank, skill XP or entitlement.
const SQUIRE_PRACTICE_RULE=Object.freeze([Object.freeze({kind:'mastery',field:'knowledgeId',when:Object.freeze({context:'squire-practice-v1'})})]);
function squirePracticeKey(id){return 'squire:practice:v1:'+id;}
function squirePracticeKnown(id){return rc11Known('mastery',squirePracticeKey(id));}
function squirePracticeRecord(q){
 const fail=msg=>{q.feedback=msg;return false;};
 if(!squirePracticeAllowed()||q!==squirePracticeSession||q.owner!==S||q.slot!==(U.slot||1)||!persistValid(S)||q.run!==S.persist.run_id||q.revision!==S.persist.revision)return fail('Spielstand hat sich geändert. Öffne die Lehrwerkstatt erneut.');
 if(!q.engine.ids.includes(q.lesson)||!q.lessons.some(l=>l.id===q.lesson&&l.section==='practice'))return fail('Keine auswertbare Prüfung.');
 const verdict=q.engine.evaluate(q.lesson,q.seed,q.answer);
 if(verdict.ok!==true||verdict.passed!==true)return fail('Nur bestandene Übungen können vermerkt werden.');
 const key=squirePracticeKey(q.lesson),rc=globalThis.VC_RC11;
 if(!rc?.knowledgeTransition||!rc?.hasKnowledge)return fail('Lernregister nicht verfügbar.');
 if(vcSaveFork(lkey(q.slot))||saveGuard(lkey(q.slot)))return fail('Spielstandkonflikt. Bitte neu laden.');
 if(squirePracticeKnown(q.lesson)){q.feedback='Diese Übung ist bereits vermerkt.';return true;}
 const result=tx(key,{context:'squire-practice-v1',lessonId:q.lesson},()=>{
  // Re-evaluate the exact native session, never trust submitted pass flags.
  if(q!==squirePracticeSession||S!==q.owner||!squirePracticeAllowed()||S.persist.run_id!==q.run||S.persist.revision!==q.revision||!q.engine.evaluate(q.lesson,q.seed,q.answer).passed)throw Error('SQUIRE_STALE_OR_FAILED');
  const next=rc.knowledgeTransition(S.rc11Knowledge,{hostConfirmed:true,success:true,context:'squire-practice-v1',knowledgeId:key},SQUIRE_PRACTICE_RULE);
  if(!rc.hasKnowledge(next,'mastery',key))throw Error('SQUIRE_KNOWLEDGE_REJECTED');
  S.rc11Knowledge=next;
  return {lessonId:q.lesson,knowledgeId:key};
 },{rev:q.revision});
 if(result.status!=='ok'||!squirePracticeKnown(q.lesson)){
  if(result.status==='rollback'){closeModal();toast('Lernvermerk abgebrochen – Spielstand unverändert.');}
  return fail('Lernvermerk konnte nicht übernommen werden. Öffne die Werkstatt erneut.');
 }
 q.revision=S.persist.revision;save();
 q.feedback='Übung bestanden und im Lernregister vermerkt. Keine EP oder Freischaltungen.';
 return true;
}
function squirePracticeButton(v,label,disabled=false){
 return '<button data-a="lz" data-v="'+esc('disciplinae:'+v)+'"'+(disabled?' disabled':'')+'>'+esc(label)+'</button>';
}
// Readings with a fitting game (decision 126): the lesson opens it and the way back leads to the lesson again.
const LESSON_GAME={'PH-steadfastness-2':['boten','practice','Botenritt'],'PH-justice-1':['kirche','church','Das Gericht'],'PH-justice-2':['kirche','church','Das Gericht'],'PH-justice-3':['kirche','church','Das Gericht'],'PH-mercy-2':['kirche','church','Das Gericht'],'PH-sacrifice-2':['wache','church','Die Versuchung'],'PH-mercy-1':['tugend','philosophy','Die offene Hand'],'PH-mercy-3':['tugend','philosophy','Die offene Hand'],'PH-sacrifice-1':['tugend','philosophy','Die offene Hand'],'PH-sacrifice-3':['tugend','philosophy','Die offene Hand'],'PH-wisdom-3':['tugend','philosophy','Die leere Hand'],'PH-wisdom-1':['tugend','philosophy','Was weiß ich wirklich?'],'PH-wisdom-2':['tugend','philosophy','Was weiß ich wirklich?'],'PH-courage-1':['tugend','philosophy','Die Eskorte'],'PH-courage-2':['tugend','philosophy','Die Eskorte'],'PH-steadfastness-1':['tugend','philosophy','Der Anker im Sturm'],'PH-steadfastness-3':['tugend','philosophy','Der Anker im Sturm'],'CH-theology-2':['meister','church','Der Schutz der anderen'],'CH-liturgy-2':['meister','church','Der Schutz der anderen'],'CH-philosophy-2':['meister','church','Der Schutz der anderen'],'CH-soul-1':['meister','church','Echo oder Geist'],'CH-soul-2':['meister','church','Echo oder Geist'],'CH-ritual-1':['meister','church','Die Weihe des Wassers'],'CH-ritual-2':['meister','church','Die Weihe des Wassers'],'CH-relics-2':['meister','church','Die verborgene Schrift'],'CH-philosophy-1':['kirche','church','Das Gericht'],'CH-demons-2':['wache','church','Die Versuchung'],'CH-undead-2':['wache','church','Nachtwache'],'CH-liturgy-1':['kirche','church','Bannsiegel'],'CH-theology-1':['name','church','Das Rosenfenster'],'CH-demons-1':['name','church','Der wahre Name'],'CH-undead-1':['wache','church','Nachtwache'],'CH-relics-1':['kirche','church','Reliquien prüfen'],'WILD-L03':['meister','wild','Die Schwachstelle der Bestie'],'WILD-L04':['wasser','wild','Das reine Wasser'],'WILD-L09':['meister','wild','Die Zeichen des Himmels'],'WML-01':['jagd','wild','Fährten lesen'],'WILD-L10':['feld','wild','Die große Feldprüfung'],'WML-02':['mut','practice','Die Beute des Waldes'],'PH-courage-3':['mut','practice','Mut zum Widerspruch'],'WML-03':['wildnis','wild','Tiergefährte'],'WML-04':['meister','wild','Ein Zeichen, vier Befehle'],'WML-05':['wildnis','wild','Pfeile'],'WML-06':['wildnis','wild','Pfeile'],'WML-07':['bogen','practice','Meisterschuss'],'WML-08':['bogen','practice','Meisterschuss'],'WML-09':['meister','practice','Die acht Schulen der Waffe'],'WML-10':['meister','practice','Die acht Schulen der Waffe'],'WML-11':['duell','practice','Waffengang'],'WML-12':['duell','practice','Waffengang'],'WILD-L01':['jagd','wild','Fährten lesen'],'WILD-L02':['oculus','wild','Oculus Venatoris'],'WILD-L05':['wasser','wild','Das reine Wasser'],'WILD-L06':['jagd','wild','Sammelkorb'],'WILD-L07':['jagd','wild','Sammelkorb'],'WILD-L08':['wildnis','wild','Unterschlupf']};
function squirePracticeRender(q){
 if(!squirePracticeAllowed()||q!==squirePracticeSession||q.owner!==S)return;
 if(q.zurueck){if(!q.lesson)Object.assign(q,q.zurueck);q.zurueck=null}
 const close='<button data-a="close">Schließen</button>',btn=squirePracticeButton;
 const note='<p class="small mute" data-kurz>Freie Übung: keine EP, keine Freischaltung, keine Spielzeit. Bestandenes kannst du im Lernregister vermerken.</p>'+mehrDazu('Dauerboni aus Prüfungsspielen zählen höchstens +2 je Fertigkeit.');
 let body='<h2>Liber Disciplinae</h2>'+note+'<div data-squire-practice="active">';
 if(!q.lesson){
  const sections=[['practice','Waffen- und Wildnisprüfungen'],['wild','Natur- und Überlebenskunde'],['naturalis','Liber Naturalis'],['church','Kirchliches Grundwissen'],['philosophy','Philosophie und Tugenden']];
  body+='<div class="row">'+sections.map(([id,label])=>btn('section:'+id,label,q.section===id)).join('')+'</div>';
  if(q.section==='philosophy')body+='<div class="row">'+btn('tugend:open','Übungen der Tugend – Hilfe, Zeugen, Eskorte, Sturm, leere Hand ('+VIRTUE_KEYS.reduce((n,k)=>n+trialPassed(k).length,0)+'/15)')+'</div>';
  if(q.section==='philosophy')body+='<p class="small mute">Lesestudium der sechs philosophischen Folianten. Keine Inventargegenstände, geheimen Seiten oder Meisterschaftsfreigaben.</p>';
  if(q.section==='practice')body+='<p data-squire-progress>Vermerkte Übungen: <b>'+q.engine.ids.filter(squirePracticeKnown).length+' / '+q.engine.ids.length+'</b></p>';
  if(q.section==='practice')body+='<div class="row">'+btn('duell:open','Waffengang – Zweikampf mit den Meistern ('+duelPassed().length+'/3)')+btn('tjost:open','Lanzenstechen – drei Anritte zu Pferd ('+tiltPassed().length+'/3)')+btn('boten:open','Botenritt – Eilpost durch vier Viertel ('+rideDone().length+'/4)')+btn('mut:open','Beute und Widerspruch – sortieren, überzeugen ('+COURAGE_KEYS.reduce((n,k)=>n+trialPassed(k).length,0)+'/6)')+btn('meister:open','Die acht Schulen der Waffe ('+trialPassed('schulen').length+'/3)')+btn('bogen:open','Meisterschuss – Bogenprüfung im Gelände ('+bowPassed().length+'/3)')+'</div>'+wmWegCard();
  if(q.section==='wild')body+='<div class="row">'+btn('jagd:open','Jägerhandwerk – Feuer, Reaktion, Waldlauf, Fährten, Sammelkorb ('+Object.keys(HUNT_GAIN).reduce((n,k)=>n+huntPassed(k).length,0)+'/15)')+btn('wildnis:open','Wildnis – Unterschlupf, Tiergefährte, Pfeile ('+WILD_KEYS.reduce((n,k)=>n+wildPassed(k).length,0)+'/9)')+btn('wasser:open','Das reine Wasser – filtern und kochen ('+trialPassed('wasser').length+'/3)')+btn('feld:open','Die große Feldprüfung – drei Tage allein im Tal ('+trialPassed('feld').length+'/3)')+btn('meister:open','Proben des Jägers – Wolf führen, Himmel lesen, Bestie prüfen ('+MASTER_KEYS.wild.reduce((n,k)=>n+trialPassed(k).length,0)+'/9)')+btn('oculus:open','Oculus Venatoris – Prüfung im Suchbild ('+oculusPassed().length+'/3)')+'</div>';
  if(q.section==='naturalis')body+='<p class="small mute">Echtes Wissen über Wald, Wetter und Wege, erzählt von den Jägern der Lanze. Ohne EP und ohne Freischaltung.</p>';
  if(q.section==='church')body+='<div class="row">'+btn('wache:open','Nachtwache – Licht gegen die Schatten ('+vigilPassed().length+'/4)')+btn('kirche:open','Bannsiegel, Reliquien und Gericht ('+CHURCH_KEYS.reduce((n,k)=>n+churchPassed(k).length,0)+'/9)')+btn('meister:open','Proben der Kirche – Echo, Schutz, Wasserweihe, verborgene Schrift ('+MASTER_KEYS.church.reduce((n,k)=>n+trialPassed(k).length,0)+'/12)')+btn('name:open','Der wahre Name und das Rosenfenster ('+(trialPassed('exorzismus').length+trialPassed('fenster').length)+'/6)')+'</div>';
  if(q.section==='church')body+='<p class="small mute">Grundwissen zur freien Lektüre. Meisterschaftslehren bleiben bis zur Freigabe ihrer Voraussetzungen gesperrt.</p>';
  body+='<p>Wähle eine Lehre der Silbernen Lanze.</p><div class="opts">'+q.lessons.filter(l=>l.section===q.section).map(l=>'<button class="opt" data-a="lz" data-v="'+esc('disciplinae:lesson:'+l.id)+'"><span><b>'+esc(l.title)+'</b><br><span class="small mute">'+esc(l.subject)+(l.section==='practice'&&squirePracticeKnown(l.id)?' · Vermerkt':'')+'</span></span></button>').join('')+'</div>';
 }else{
  const l=q.lessons.find(l=>l.id===q.lesson);
  if(l.section!=='practice'){
   body+='<h3>'+esc(l.title)+'</h3><p class="small mute">'+esc(l.subject)+'</p><p>'+esc(l.mentorText).replace(/\n\n/g,'</p><p>')+'</p>'+(l.objective?'<h3>Lernziel</h3><p>'+esc(l.objective)+'</p>':'')+'<h3>Aufgabe zum Nachdenken</h3><p>'+esc(l.exercise)+'</p>'+(l.rubric?'<details><summary>Hinweise zur Selbstkontrolle</summary><p>'+esc(l.rubric)+'</p></details>':'')+(l.heute?'<h3>Außerhalb des Spiels</h3><p>'+esc(l.heute)+'</p><p class="small mute">Nachlesen: '+(l.quellen||[]).map(x=>'<a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.quelle)+'</a>').join(' · ')+'</p>':'')+'<p class="small mute">Lesestudium ohne automatische Bewertung oder Lernfortschritt.</p><div class="row">'+(LESSON_GAME[l.id]?btn('spiel','Spiel zur Lehre: '+LESSON_GAME[l.id][2]):'')+btn('list','Zurück zur Lehrauswahl')+'</div>';
  }else{
  const p=q.engine.project(l.id,q.seed),r=q.engine.evaluate(l.id,q.seed,q.answer);
  body+='<h3>'+esc(l.title)+'</h3><p>'+esc(l.mentorText)+'</p><p class="small">'+esc(l.exercise)+'</p><hr><h3>Praktische Übung</h3><p>'+esc(p.scenario)+'</p><p>Budget: <b>'+r.remaining+' / '+p.budget+'</b> · Ziele: '+r.completed+' / '+r.total+' · Variante '+(q.seed+1)+'</p><div class="opts">'+p.actions.map(a=>btn('pick:'+a.id,a.label+' · '+a.cost+' P',q.answer.includes(a.id))).join('')+'</div><h3>Handlungsfolge</h3><ol>'+q.answer.map(id=>'<li>'+esc(p.actions.find(a=>a.id===id).label)+'</li>').join('')+'</ol><div class="row">'+btn('undo','Rückgängig',!q.answer.length)+btn('reset','Neustart')+btn('next','Nächste Variante')+btn('check','Auswerten')+btn('record',squirePracticeKnown(l.id)?'Bereits vermerkt':'Übung vermerken',!r.passed||squirePracticeKnown(l.id))+'</div><p role="status" aria-live="polite">'+esc(q.feedback||'')+'</p><div class="row">'+(LESSON_GAME[l.id]?btn('spiel','Spiel zur Lehre: '+LESSON_GAME[l.id][2]):'')+btn('list','Zurück zur Lehrauswahl')+'</div>';
  }
 }
 const lies=q.lesson&&q.lessons.find(l=>l.id===q.lesson&&l.section!=='practice');
 modal(body+'</div>'+(lies?'<div data-lehrort></div>':'')+'<div class="row">'+close+'</div>');
 if(lies&&typeof lehrFeld==='function')lehrFeld($('#mbox').querySelector('[data-lehrort]'),{id:lies.id,titel:lies.title,lehrer:'der Lehrmeister',belege:(lies.quellen||[]).map(x=>({...x,text:lies.heute})),stoff:[lies.mentorText,lies.objective,lies.exercise,lies.rubric,lies.heute].filter(Boolean).join('\n')},lehrMerk(lies.id));
}
async function squirePracticeOpen(){
 if(!squirePracticeAllowed())return;
 const q={owner:S,slot:U.slot||1,run:S.persist?.run_id,revision:S.persist?.revision,section:'practice',lesson:null,seed:0,answer:[],feedback:''};squirePracticeSession=q;
 modal('<h2>Liber Disciplinae</h2><p data-squire-loading>Lehrtexte werden geladen …</p><button data-a="close">Schließen</button>');
 const marker=$('#mbox').querySelector('[data-squire-loading]');
 const current=()=>q===squirePracticeSession&&q.owner===S&&squirePracticeAllowed()&&$('#modal').classList.contains('on')&&$('#mbox').contains(marker);
 try{
  const base=new URL('integration/squire/',document.baseURI);
  const load=async file=>{const r=await fetch(new URL(file,base));if(!r.ok)throw Error('curriculum unavailable');return r.json();};
  const [exam,access,curriculum,wild,church,philosophy]=await Promise.all([import(new URL('practical-exams.mjs',base).href),import(new URL('learning-access.mjs',base).href),...['wild-martial-lessons.json','wild-lessons.json','church-curriculum.json','philosophy-curriculum.json'].map(load)]);
  const engine=exam.createPracticalExamEngine(),gate=access.createLearningAccess();
  if(!current())return;
  if(!gate.evaluate(H(),{tier:'foundation'},{prerequisitesMet:true}).ok||!Array.isArray(curriculum.lessons)||curriculum.lessons.length!==engine.ids.length||new Set(curriculum.lessons.map(l=>l.id)).size!==engine.ids.length||!curriculum.lessons.every(l=>engine.ids.includes(l.id)&&['title','subject','mentorText','exercise'].every(k=>typeof l[k]==='string')))throw Error('curriculum mismatch');
  // The Liber Naturalis (decision 255) is optional: without its file the rest of the workshop still opens.
  const natur=await fetch(new URL('data/liber-naturalis/lektionen.json',document.baseURI)).then(r=>r.ok?r.json():null).catch(()=>null);if(!current())return;
  const lesson=(l,section,subject,exercise)=>({id:l.id,section,title:l.title,subject,mentorText:l.mentorText,exercise,objective:l.objective||'',rubric:l.rubric||''});
  if(!Array.isArray(wild.lessons)||!Array.isArray(church.lessons)||!Array.isArray(philosophy.lessons)||!Array.isArray(philosophy.books))throw Error('reading catalog');
  const all=[...curriculum.lessons.map(l=>lesson(l,'practice',l.subject,l.exercise)),
   ...wild.lessons.map(l=>lesson(l,'wild',l.skill,l.exercise)),
   ...(natur?.lessons||[]).map(l=>({...lesson(l,'naturalis',l.fach,l.exercise),heute:l.heute,quellen:l.quellen})),
   ...church.lessons.filter(l=>l.proposedTier==='Grundwissen').map(l=>lesson(l,'church',l.subject,l.exercise)),
   ...philosophy.lessons.map(l=>{const book=philosophy.books.find(b=>b.virtue===l.virtue&&b.lessonIds.includes(l.id));if(!book)throw Error('folio link');return lesson(l,'philosophy',book.title,l.question);})];
  if(new Set(all.map(l=>l.id)).size!==all.length||!all.every(l=>['id','title','subject','mentorText','exercise','objective','rubric'].every(k=>typeof l[k]==='string')))throw Error('reading catalog mismatch');
  q.engine=engine;q.lessons=all;squirePracticeRender(q);
 }catch(e){if(current())modal('<h2>Liber Disciplinae</h2><p>Die Lehrwerkstatt ist derzeit nicht verfügbar.</p><button data-a="close">Schließen</button>');}
}
function squirePracticeAction(v){
 if(!squirePracticeAllowed())return;
 if(v==='disciplinae:open'){void squirePracticeOpen();return;}
 const q=squirePracticeSession;
 if(!q?.engine||q.owner!==S||!$('#modal').classList.contains('on')||!$('#mbox').querySelector('[data-squire-practice="active"]'))return;
 const op=v.slice('disciplinae:'.length);
 if(op==='spiel'){const g=LESSON_GAME[q.lesson];if(g){q.zurueck={section:q.section,lesson:q.lesson};q.section=g[1];q.lesson=null;squirePracticeAction('disciplinae:'+g[0]+':open')}return;}
 if(op==='duell:open'){if(q.section==='practice'&&!q.lesson)void squireDuelOpen(q);return;}
 if(op==='tugend:open'){if(q.section==='philosophy'&&!q.lesson)void squireVirtueOpen(q);return;}
 if(op==='feld:open'){if(q.section==='wild'&&!q.lesson)void squireFieldOpen(q);return;}
 if(op==='mut:open'){if(q.section==='practice'&&!q.lesson)void squireCourageOpen(q);return;}
 if(op==='meister:open'){if(MASTER_KEYS[q.section]&&!q.lesson)void squireMasterOpen(q,q.section);return;}
 if(op==='boten:open'){if(q.section==='practice'&&!q.lesson)void squireRideOpen(q);return;}
 if(op==='tjost:open'){if(q.section==='practice'&&!q.lesson)void squireTiltOpen(q);return;}
 if(op==='wildnis:open'){if(q.section==='wild'&&!q.lesson)void squireWildOpen(q);return;}
 if(op==='kirche:open'){if(q.section==='church'&&!q.lesson)void squireChurchOpen(q);return;}
 if(op==='name:open'){if(q.section==='church'&&!q.lesson)void squireTrialOpen(q,'church');return;}
 if(op==='wasser:open'){if(q.section==='wild'&&!q.lesson)void squireTrialOpen(q,'wild');return;}
 if(op==='wache:open'){if(q.section==='church'&&!q.lesson)void squireVigilOpen(q);return;}
 if(op==='jagd:open'){if(q.section==='wild'&&!q.lesson)void squireHuntOpen(q);return;}
 if(op==='bogen:open'){if(q.section==='practice'&&!q.lesson)void squireBowOpen(q);return;}
 if(op==='oculus:open'){if(q.section==='wild'&&!q.lesson)void squireOculusOpen(q);return;}
 if($('#mbox').querySelector('[data-squire-oculus]'))return;
 if(op==='list'){q.lesson=null;q.answer=[];q.feedback='';}
 else if(op.startsWith('section:')){
  const section=op.slice(8);if(!['practice','wild','naturalis','church','philosophy'].includes(section))return;q.section=section;q.lesson=null;q.answer=[];q.feedback='';
 }else if(op.startsWith('lesson:')){
  const id=op.slice(7);if(!q.lessons.some(l=>l.id===id&&l.section===q.section))return;q.lesson=id;q.seed=0;q.answer=[];q.feedback='';
 }else{
  if(!q.lesson||!q.engine.ids.includes(q.lesson))return;
  if(op.startsWith('pick:')){
   const candidate=[...q.answer,op.slice(5)],r=q.engine.evaluate(q.lesson,q.seed,candidate);
   if(r.ok){q.answer=candidate;q.feedback='Handlung hinzugefügt.';}else q.feedback='Diese Handlung ist in der aktuellen Folge nicht zulässig. Prüfe Reihenfolge und Budget.';
  }else if(op==='record'){squirePracticeRecord(q);}
  else if(op==='undo'){q.answer.pop();q.feedback='Letzter Schritt entfernt.';}
  else if(op==='reset'){q.answer=[];q.feedback='Handlungsfolge zurückgesetzt.';}
  else if(op==='next'){q.seed=(q.seed+1)>>>0;q.answer=[];q.feedback='Neue Übungsvariante.';}
  else if(op==='check'){const r=q.engine.evaluate(q.lesson,q.seed,q.answer);q.feedback=r.passed?'Übung bestanden. Alle Ziele erfüllt.':r.invalid?'Nicht bestanden: unzulässige Annahme oder Wirkung.':'Noch nicht bestanden: '+r.completed+' von '+r.total+' Zielen erfüllt.';}
  else return;
 }
 squirePracticeRender(q);
}

/* Oculus Venatoris (decision 98): hidden-object examination of the hunters. The module
 * shows the picture and judges the round; access, reward and save stay here. */
const OCULUS_EP=[15,30,50];
const oculusPassed=()=>[1,2,3].filter(k=>S?.lanze?.oculus?.[k]);
function squireOculusReward(q,stage,round){
 if(q!==squirePracticeSession||q.owner!==S||!squirePracticeAllowed()||![1,2,3].includes(stage)||round?.status!=='passed'||round.mode!=='exam'||round.stage.id!==stage)return'Der Spielstand hat sich geändert. Diese Prüfung zählt nicht.';
 if(vcSaveFork(lkey(q.slot))||saveGuard(lkey(q.slot)))return'Spielstandkonflikt. Bitte neu laden.';
 if(oculusPassed().includes(stage))return'Bestanden. Die Belohnung dieser Stufe hast du schon erhalten.';
 const ch=[],r=tx('squire-oculus:'+stage,{stage},()=>{
  if(stage>1&&!oculusPassed().includes(stage-1))throw Error('OCULUS_ORDER');
  const L=LZ();(L.oculus??={})[stage]=S.day;gainXP(OCULUS_EP[stage-1],ch);lzEhre(2,ch);return {stage};
 },{rev:S.persist.revision});
 if(r.status!=='ok')return'Die Prüfung konnte nicht gespeichert werden. Bitte öffne die Werkstatt erneut.';
 q.revision=S.persist.revision;U.mc=null;save();
 const t='Oculus Venatoris: Prüfung '+['I','II','III'][stage-1]+' bestanden.';S.log.push({who:'sys',text:t+(stage===3?' Du trägst nun das Auge des Jägers: Wahrnehmung und Überleben +1.':'')});
 return t+' '+ch.map(c=>c[0]).join(' · ')+(stage===3?uebungText(' · Auge des Jägers: Wahrnehmung und Überleben dauerhaft +1.'):'');
}
async function squireOculusOpen(q){
 modal('<h2>Oculus Venatoris</h2><div data-squire-practice="active" data-squire-oculus><p>Wird geladen …</p></div><div class="row"><button data-a="close">Schließen</button></div>');
 const root=$('#mbox').querySelector('[data-squire-oculus]');
 try{
  const mod=await import(new URL('integration/squire/oculus-venatoris.mjs',document.baseURI).href);
  if(q!==squirePracticeSession||!root.isConnected||!$('#modal').classList.contains('on'))return;
  mod.mountOculus(root,{mentor:MENTORS.kira[0],base:new URL(mod.ASSETS,document.baseURI),passed:oculusPassed,onPassed:(stage,round)=>squireOculusReward(q,stage,round),seed:()=>crypto.getRandomValues(new Uint32Array(1))[0],
   onBack:()=>{if(q===squirePracticeSession&&q.owner===S){q.section='wild';q.lesson=null;squirePracticeRender(q)}}});
 }catch(e){if(root.isConnected)root.textContent='Die Prüfung ist derzeit nicht verfügbar.';}
}
/* Meisterschuss (decision 99): bow examination. Same division as the Oculus: the module
 * plays and judges, access, reward and save stay here. */
const BOW_EP=[15,30,50],BOW_MAST=[10,15,20],BOW_TECH={2:'Doppelschuss auf zwei Ziele',3:'Pfeilregen'};
const bowPassed=()=>[1,2,3].filter(k=>S?.lanze?.bogen?.[k]);
function squireBowReward(q,stage,results,tasks){
 const own=tasks.filter(t=>t.stage===stage).map(t=>t.id);
 if(q!==squirePracticeSession||q.owner!==S||!squirePracticeAllowed()||![1,2,3].includes(stage)||!Array.isArray(results)||results.length!==3||!results.every((r,i)=>r.task===own[i]&&r.status==='passed'))return'Der Spielstand hat sich geändert. Diese Prüfung zählt nicht.';
 if(vcSaveFork(lkey(q.slot))||saveGuard(lkey(q.slot)))return'Spielstandkonflikt. Bitte neu laden.';
 if(bowPassed().includes(stage))return'Bestanden. Die Belohnung dieser Stufe hast du schon erhalten.';
 const ch=[],r=tx('squire-bow:'+stage,{stage},()=>{
  if(stage>1&&!bowPassed().includes(stage-1))throw Error('BOW_ORDER');
  const L=LZ();(L.bogen??={})[stage]=S.day;gainXP(BOW_EP[stage-1],ch);mastXP('fern',BOW_MAST[stage-1],ch);ch.push(['+'+BOW_MAST[stage-1]+' Meisterschaft '+WCL.fern,1]);lzEhre(2,ch);return {stage};
 },{rev:S.persist.revision});
 if(r.status!=='ok')return'Die Prüfung konnte nicht gespeichert werden. Bitte öffne die Werkstatt erneut.';
 q.revision=S.persist.revision;U.mc=null;save();
 const t='Meisterschuss: Prüfung '+['I','II','III'][stage-1]+' bestanden.',tech=BOW_TECH[stage]?' Neue Bogentechnik: '+BOW_TECH[stage]+'.':'';S.log.push({who:'sys',text:t+tech});
 return t+' '+ch.map(c=>c[0]).join(' · ')+(tech?' ·'+tech:'');
}
async function squireBowOpen(q){
 modal('<h2>Meisterschuss</h2><div data-squire-practice="active" data-squire-bow><p>Wird geladen …</p></div><div class="row"><button data-a="close">Schließen</button></div>');
 const root=$('#mbox').querySelector('[data-squire-bow]');
 try{
  const base=new URL('integration/squire/',document.baseURI),[view,rules]=await Promise.all([import(new URL('bogenpruefung-ansicht.mjs',base).href),import(new URL('bogenpruefung.mjs',base).href)]);
  if(q!==squirePracticeSession||!root.isConnected||!$('#modal').classList.contains('on'))return;
  view.mountBow(root,{mentor:MENTORS.kira[0],base:new URL(view.ASSETS,document.baseURI),passed:bowPassed,onPassed:(stage,results)=>squireBowReward(q,stage,results,rules.TASKS),
   onBack:()=>{if(q===squirePracticeSession&&q.owner===S){q.section='practice';q.lesson=null;squirePracticeRender(q)}}});
 }catch(e){if(root.isConnected)root.textContent='Die Prüfung ist derzeit nicht verfügbar.';}
}
/* Hextech machine (decision 107): momentum puzzles for mages in the workshop.
 * Every solved puzzle is checked again from the player's own machine before it counts. */
const HEXTECH_EP=[10,15,25,30,30];
const hextechPassed=()=>Object.keys(S?.hextech??{});
function hextechHere(){return spellcraftNexusMage()&&vcWorkshopHere()&&spellcraftResearchEntryAvailable();}
function hextechFx(m){if(hextechPassed().length>=12)m.checks['Arkanes Wissen']=(m.checks['Arkanes Wissen']||0)+1;}
function hextechReward(owner,slot,mod,data,round){
 const L=data.RAETSEL.find(r=>r.id===round?.raetsel);
 if(owner!==S||slot!==(U.slot||1)||!hextechHere()||!L||round.status!=='passed')return'Der Spielstand hat sich geändert. Dieses Rätsel zählt nicht.';
 if(vcSaveFork(lkey(slot))||saveGuard(lkey(slot)))return'Spielstandkonflikt. Bitte neu laden.';
 if(hextechPassed().includes(L.id))return'Gelöst. Die Belohnung hast du schon erhalten.';
 const used={};for(const p of round.parts)used[p.type]=(used[p.type]??0)+1;
 if(Object.entries(used).some(([k,n])=>n>(L.parts[k]??0))||mod.run(L,round.parts.map(p=>({type:p.type,x:p.x,y:p.y,dir:p.dir}))).status!=='passed')return'Diese Maschine ließ sich nicht bestätigen.';
 const ch=[],r=tx('hextech:'+L.id,{raetsel:L.id},()=>{(S.hextech??={})[L.id]=S.day;gainXP(HEXTECH_EP[L.stufe-1],ch);return {raetsel:L.id};},{rev:S.persist.revision});
 if(r.status!=='ok')return'Das Rätsel konnte nicht gespeichert werden. Bitte öffne die Werkstatt erneut.';
 U.mc=null;save();const all=hextechPassed().length===12?' '+(H().gender==='w'?'Meisterin':'Meister')+' der Maschine: Arkanes Wissen dauerhaft +1.':'';
 S.log.push({who:'sys',text:'Hextech-Maschine: „'+L.title+'“ gelöst.'+all});return ch.map(c=>c[0]).join(' · ')+all;
}
async function hextechOpen(){
 if(!hextechHere()||U.busy||$('#modal').classList.contains('on'))return;const owner=S,slot=U.slot||1;
 modal('<h2>Hextech-Maschine</h2><div data-hextech><p>Wird geladen …</p></div><div class="row"><button data-a="close">Schließen</button></div>');
 const root=$('#mbox').querySelector('[data-hextech]');
 try{
  const [view,mod,data]=await Promise.all([import(new URL('integration/spellcraft/ports/hextech-maschine-ansicht.mjs',document.baseURI).href),import(new URL('integration/spellcraft/ports/hextech-maschine.mjs',document.baseURI).href),import(new URL('integration/spellcraft/ports/hextech-raetsel.mjs',document.baseURI).href)]);
  if(owner!==S||!root.isConnected||!$('#modal').classList.contains('on'))return;
  view.mountMachine(root,{mentor:String(S.present?.[0]||'Mutter Wispel').split(',')[0],base:document.baseURI,passed:hextechPassed,onPassed:(id,round)=>hextechReward(owner,slot,mod,data,round),onBack:()=>{closeModal();render();}});
 }catch(e){if(root.isConnected)root.textContent='Die Maschine ist derzeit nicht verfügbar.';}
}
/* Alchemistenlabor (decision 112): molecule lattice and laboratory watch. */
const ALCHEMY_EP=[10,15,25],WATCH_EP=[20,40,60];
const alchemyPassed=k=>k==='wacht'?[1,2,3].filter(n=>S?.alchemie?.wacht?.[n]):Object.keys(S?.alchemie?.gitter??{});
const alchemyCount=()=>alchemyPassed('gitter').length+alchemyPassed('wacht').length;
function alchemyFx(m){if(alchemyPassed('gitter').length>=15)m.checks.Natur=(m.checks.Natur||0)+1;if(S?.alchemie?.wacht?.[3])m.checks.Medizin=(m.checks.Medizin||0)+1;}
function alchemyReward(owner,slot,mod,data,kind,id,round){
 const L=kind==='gitter'?data.RAETSEL.find(r=>r.id===id):null;
 if(owner!==S||slot!==(U.slot||1)||!hextechHere()||round?.status!=='passed'||round.game!==kind||(kind==='gitter'?!L||round.raetsel!==id:kind!=='wacht'||![1,2,3].includes(id)||round.stage!==id))return'Der Spielstand hat sich geändert. Das zählt nicht.';
 if(vcSaveFork(lkey(slot))||saveGuard(lkey(slot)))return'Spielstandkonflikt. Bitte neu laden.';
 if(alchemyPassed(kind).includes(id))return'Die Belohnung hast du schon erhalten.';
 if(L&&!mod.check(L,round.board))return'Dieses Molekül ließ sich nicht bestätigen.';
 const ch=[],r=tx('alchemie:'+kind+':'+id,{kind,id},()=>{if(kind==='wacht'&&id>1&&!alchemyPassed('wacht').includes(id-1))throw Error('WATCH_ORDER');const A=(S.alchemie??={});(A[kind]??={})[id]=S.day;gainXP(L?ALCHEMY_EP[L.stufe-1]:WATCH_EP[id-1],ch);return {kind,id};},{rev:S.persist.revision});
 if(r.status!=='ok')return'Das Ergebnis konnte nicht gespeichert werden. Bitte öffne das Labor erneut.';
 U.mc=null;save();const all=L?alchemyPassed('gitter').length>=15?' Kenner der Stoffe: Natur dauerhaft +1.':'':id===3?' Ruhige Hand im Labor: Medizin dauerhaft +1.':'';
 S.log.push({who:'sys',text:(L?'Molekülgitter: '+L.namen.join(' und ')+' gebaut.':'Laborwache '+['I','II','III'][id-1]+' bestanden.')+all});return ch.map(c=>c[0]).join(' · ')+all;
}
async function alchemyOpen(){
 if(!hextechHere()||U.busy||$('#modal').classList.contains('on'))return;const owner=S,slot=U.slot||1;
 modal('<h2>Alchemistenlabor</h2><div data-alchemy><p>Wird geladen …</p></div><div class="row"><button data-a="close">Schließen</button></div>');
 const root=$('#mbox').querySelector('[data-alchemy]');
 try{
  const [view,mod,data]=await Promise.all([import(new URL('integration/spellcraft/ports/alchemie-ansicht.mjs',document.baseURI).href),import(new URL('integration/spellcraft/ports/alchemie-gitter.mjs',document.baseURI).href),import(new URL('integration/spellcraft/ports/alchemie-raetsel.mjs',document.baseURI).href)]);
  if(owner!==S||!root.isConnected||!$('#modal').classList.contains('on'))return;
  view.mountAlchemy(root,{mentor:String(S.present?.[0]||'Mutter Wispel').split(',')[0],base:document.baseURI,passed:alchemyPassed,seed:()=>crypto.getRandomValues(new Uint32Array(1))[0],onPassed:(kind,id,round)=>alchemyReward(owner,slot,mod,data,kind,id,round),onBack:()=>{closeModal();render();}});
 }catch(e){if(root.isConnected)root.textContent='Das Labor ist derzeit nicht verfügbar.';}
}
/* Jägerhandwerk (decision 100): fire, quick shooting, forest run; division as above. */
const HUNT_EP=[10,20,30],HUNT_GAIN={feuer:'Sicheres Feuer: Überleben dauerhaft +1.',schuss:'Schnelle Hand: Initiative dauerhaft +1.',lauf:'Leichter Fuß: Athletik dauerhaft +1.',faehrte:'Fährtenleser: Tierkunde dauerhaft +1.',korb:'Kundiger Sammler: Natur dauerhaft +1.'};
const huntPassed=k=>[1,2,3].filter(n=>S?.lanze?.jagd?.[k]?.[n]);
function squireHuntReward(q,kind,stage,round,name){
 if(q!==squirePracticeSession||q.owner!==S||!squirePracticeAllowed()||!Object.hasOwn(HUNT_GAIN,kind)||![1,2,3].includes(stage)||round?.status!=='passed'||round.game!==kind||round.stage!==stage)return'Der Spielstand hat sich geändert. Diese Prüfung zählt nicht.';
 if(vcSaveFork(lkey(q.slot))||saveGuard(lkey(q.slot)))return'Spielstandkonflikt. Bitte neu laden.';
 if(huntPassed(kind).includes(stage))return'Bestanden. Die Belohnung dieser Stufe hast du schon erhalten.';
 const ch=[],r=tx('squire-hunt:'+kind+':'+stage,{kind,stage},()=>{
  if(stage>1&&!huntPassed(kind).includes(stage-1))throw Error('HUNT_ORDER');
  const L=LZ();((L.jagd??={})[kind]??={})[stage]=S.day;gainXP(HUNT_EP[stage-1],ch);lzEhre(1,ch);return {kind,stage};
 },{rev:S.persist.revision});
 if(r.status!=='ok')return'Die Prüfung konnte nicht gespeichert werden. Bitte öffne die Werkstatt erneut.';
 q.revision=S.persist.revision;U.mc=null;save();
 const text=name+': Prüfung '+['I','II','III'][stage-1]+' bestanden.',gain=stage===3?' '+uebungText(HUNT_GAIN[kind]):'';S.log.push({who:'sys',text:text+gain});return text+' '+ch.map(c=>c[0]).join(' · ')+(gain?' ·'+gain:'');
}
async function squireHuntOpen(q){
 modal('<h2>Jägerhandwerk</h2><div data-squire-practice="active" data-squire-hunt><p>Wird geladen …</p></div><div class="row"><button data-a="close">Schließen</button></div>');
 const root=$('#mbox').querySelector('[data-squire-hunt]');
 try{
  const base=new URL('integration/squire/',document.baseURI),[view,rules]=await Promise.all([import(new URL('jagdspiele-ansicht.mjs',base).href),import(new URL('jagdspiele.mjs',base).href)]);
  if(q!==squirePracticeSession||!root.isConnected||!$('#modal').classList.contains('on'))return;
  view.mountHunts(root,{mentor:MENTORS.kira[0],base:document.baseURI,passed:huntPassed,seed:()=>crypto.getRandomValues(new Uint32Array(1))[0],onPassed:(kind,stage,round)=>squireHuntReward(q,kind,stage,round,rules.GAMES[kind].name),
   onBack:()=>{if(q===squirePracticeSession&&q.owner===S){q.section='wild';q.lesson=null;squirePracticeRender(q)}}});
 }catch(e){if(root.isConnected)root.textContent='Die Prüfung ist derzeit nicht verfügbar.';}
}
/* Nachtwache (decision 105): vigil against the shadows. The choices are noted for the later oath
 * and crisis rules; they have no effect outside the vigil. */
const VIGIL_EP=[15,30,50,50];
const vigilPassed=()=>[1,2,3,4].filter(n=>S?.lanze?.wache?.[n]);
function squireVigilReward(q,stage,round){
 if(q!==squirePracticeSession||q.owner!==S||!squirePracticeAllowed()||![1,2,3,4].includes(stage)||round?.status!=='passed'||round.game!=='wache'||round.stage!==stage)return'Der Spielstand hat sich geändert. Diese Prüfung zählt nicht.';
 if(vcSaveFork(lkey(q.slot))||saveGuard(lkey(q.slot)))return'Spielstandkonflikt. Bitte neu laden.';
 const weihe=wegWeihe(stage,round);if(weihe)q.revision=S.persist.revision;
 if(vigilPassed().includes(stage))return weihe||'Bestanden. Die Belohnung dieser Stufe hast du schon erhalten.';
 const ch=[],r=tx('squire-vigil:'+stage,{stage},()=>{
  if(stage>1&&!vigilPassed().includes(stage-1))throw Error('VIGIL_ORDER');
  const L=LZ();(L.wache??={})[stage]={tag:S.day,wahl:round.choices.filter(x=>/^[a-z]+:[a-z]+$/.test(x)).slice(0,3),...(stage===4?{gaben:Math.max(0,Math.min(9,round.taken|0))}:{})};gainXP(VIGIL_EP[stage-1],ch);lzEhre(2,ch);return {stage};
 },{rev:S.persist.revision});
 if(r.status!=='ok')return'Die Prüfung konnte nicht gespeichert werden. Bitte öffne die Werkstatt erneut.';
 q.revision=S.persist.revision;U.mc=null;save();
 const text='Nachtwache: Prüfung '+['I','II','III','IV'][stage-1]+' bestanden.',gain=stage===3?uebungText(' Standhaft im Glauben: Religion dauerhaft +1.'):'';S.log.push({who:'sys',text:text+gain});return text+' '+ch.map(c=>c[0]).join(' · ')+(gain?' ·'+gain:'')+(weihe?' · '+weihe:'');
}
async function squireVigilOpen(q){
 modal('<h2>Nachtwache</h2><div data-squire-practice="active" data-squire-vigil><p>Wird geladen …</p></div><div class="row"><button data-a="close">Schließen</button></div>');
 const root=$('#mbox').querySelector('[data-squire-vigil]');
 try{
  const view=await import(new URL('integration/squire/nachtwache-ansicht.mjs',document.baseURI).href);
  if(q!==squirePracticeSession||!root.isConnected||!$('#modal').classList.contains('on'))return;
  view.mountVigil(root,{mentor:MENTORS.aldric[0],base:document.baseURI,passed:vigilPassed,seed:()=>crypto.getRandomValues(new Uint32Array(1))[0],onPassed:(stage,round)=>squireVigilReward(q,stage,round),
   onBack:()=>{if(q===squirePracticeSession&&q.owner===S){q.section='church';q.lesson=null;squirePracticeRender(q)}}});
 }catch(e){if(root.isConnected)root.textContent='Die Prüfung ist derzeit nicht verfügbar.';}
}
/* Lager, Tiergefährte, Pfeile (decision 111); division as above. */
const WILD_EP=[10,20,30],WILD_KEYS=['lager','gefaehrte','pfeile'];
const wildPassed=k=>[1,2,3].filter(n=>S?.lanze?.wildnis?.[k]?.[n]);
function squireWildReward(q,kind,stage,round,game){
 if(q!==squirePracticeSession||q.owner!==S||!squirePracticeAllowed()||!WILD_KEYS.includes(kind)||![1,2,3].includes(stage)||round?.status!=='passed'||round.game!==kind||round.stage!==stage)return'Der Spielstand hat sich geändert. Diese Prüfung zählt nicht.';
 if(vcSaveFork(lkey(q.slot))||saveGuard(lkey(q.slot)))return'Spielstandkonflikt. Bitte neu laden.';
 if(wildPassed(kind).includes(stage))return'Bestanden. Die Belohnung dieser Stufe hast du schon erhalten.';
 const ch=[],r=tx('squire-wild:'+kind+':'+stage,{kind,stage},()=>{
  if(stage>1&&!wildPassed(kind).includes(stage-1))throw Error('WILD_ORDER');
  const L=LZ();((L.wildnis??={})[kind]??={})[stage]=S.day;gainXP(WILD_EP[stage-1],ch);lzEhre(1,ch);return {kind,stage};
 },{rev:S.persist.revision});
 if(r.status!=='ok')return'Die Prüfung konnte nicht gespeichert werden. Bitte öffne die Werkstatt erneut.';
 q.revision=S.persist.revision;U.mc=null;save();
 const text=game.name+': Prüfung '+['I','II','III'][stage-1]+' bestanden.',gain=stage===3?' '+uebungText(game.gain):'';S.log.push({who:'sys',text:text+gain});return text+' '+ch.map(c=>c[0]).join(' · ')+(gain?' ·'+gain:'');
}
async function squireWildOpen(q){
 modal('<h2>Prüfungen der Wildnis</h2><div data-squire-practice="active" data-squire-wild><p>Wird geladen …</p></div><div class="row"><button data-a="close">Schließen</button></div>');
 const root=$('#mbox').querySelector('[data-squire-wild]');
 try{
  const base=new URL('integration/squire/',document.baseURI),[view,rules]=await Promise.all([import(new URL('wildnisspiele-ansicht.mjs',base).href),import(new URL('wildnisspiele.mjs',base).href)]);
  if(q!==squirePracticeSession||!root.isConnected||!$('#modal').classList.contains('on'))return;
  view.mountWild(root,{mentor:MENTORS.kira[0],base:document.baseURI,passed:wildPassed,seed:()=>crypto.getRandomValues(new Uint32Array(1))[0],onPassed:(kind,stage,round)=>squireWildReward(q,kind,stage,round,rules.GAMES[kind]),
   onBack:()=>{if(q===squirePracticeSession&&q.owner===S){q.section='wild';q.lesson=null;squirePracticeRender(q)}}});
 }catch(e){if(root.isConnected)root.textContent='Die Prüfung ist derzeit nicht verfügbar.';}
}
/* Bannsiegel, Reliquien, Gericht (decision 110). The verdicts are noted like the vigil's choices. */
const CHURCH_EP=[10,20,30],CHURCH_KEYS=['siegel','reliquie','gericht'];
const churchPassed=k=>[1,2,3].filter(n=>S?.lanze?.kirche?.[k]?.[n]);
function squireChurchReward(q,kind,stage,round,game){
 if(q!==squirePracticeSession||q.owner!==S||!squirePracticeAllowed()||!CHURCH_KEYS.includes(kind)||![1,2,3].includes(stage)||round?.status!=='passed'||round.game!==kind||round.stage!==stage)return'Der Spielstand hat sich geändert. Diese Prüfung zählt nicht.';
 if(vcSaveFork(lkey(q.slot))||saveGuard(lkey(q.slot)))return'Spielstandkonflikt. Bitte neu laden.';
 if(churchPassed(kind).includes(stage))return'Bestanden. Die Belohnung dieser Stufe hast du schon erhalten.';
 const ch=[],r=tx('squire-church:'+kind+':'+stage,{kind,stage},()=>{
  if(stage>1&&!churchPassed(kind).includes(stage-1))throw Error('CHURCH_ORDER');
  const L=LZ();((L.kirche??={})[kind]??={})[stage]=kind==='gericht'?{tag:S.day,wahl:round.log.filter(x=>/^[a-z]+:(links|rechts)$/.test(x)).slice(0,14)}:S.day;gainXP(CHURCH_EP[stage-1],ch);lzEhre(1,ch);return {kind,stage};
 },{rev:S.persist.revision});
 if(r.status!=='ok')return'Die Prüfung konnte nicht gespeichert werden. Bitte öffne die Werkstatt erneut.';
 q.revision=S.persist.revision;U.mc=null;save();
 const text=game.name+': Prüfung '+['I','II','III'][stage-1]+' bestanden.',gain=stage===3?' '+uebungText(game.gain):'';S.log.push({who:'sys',text:text+gain});return text+' '+ch.map(c=>c[0]).join(' · ')+(gain?' ·'+gain:'');
}
async function squireChurchOpen(q){
 modal('<h2>Prüfungen der Kirche</h2><div data-squire-practice="active" data-squire-church><p>Wird geladen …</p></div><div class="row"><button data-a="close">Schließen</button></div>');
 const root=$('#mbox').querySelector('[data-squire-church]');
 try{
  const base=new URL('integration/squire/',document.baseURI),[view,rules]=await Promise.all([import(new URL('kirchenspiele-ansicht.mjs',base).href),import(new URL('kirchenspiele.mjs',base).href)]);
  if(q!==squirePracticeSession||!root.isConnected||!$('#modal').classList.contains('on'))return;
  view.mountChurch(root,{mentor:MENTORS.aldric[0],base:document.baseURI,passed:churchPassed,seed:()=>crypto.getRandomValues(new Uint32Array(1))[0],onPassed:(kind,stage,round)=>squireChurchReward(q,kind,stage,round,rules.GAMES[kind]),
   onBack:()=>{if(q===squirePracticeSession&&q.owner===S){q.section='church';q.lesson=null;squirePracticeRender(q)}}});
 }catch(e){if(root.isConnected)root.textContent='Die Prüfung ist derzeit nicht verfügbar.';}
}
/* Wahrer Name, Rosenfenster, reines Wasser (decision 125); division as above. */
const TRIAL_EP=[10,20,30],TRIAL_KEYS=['exorzismus','fenster','wasser'],VIRTUE_KEYS=['hand','zeugen','eskorte','anker','leerehand'],MASTER_KEYS={wild:['befehle','himmel','bestie'],practice:['schulen'],church:['echo','aura','weihe','schrift']},COURAGE_KEYS=['beute','widerspruch'],FIELD_KEYS=['feld'];
const trialPassed=k=>[1,2,3].filter(n=>S?.lanze?.proben?.[k]?.[n]);
function squireTrialReward(q,kind,stage,round,game){
 if(q!==squirePracticeSession||q.owner!==S||!squirePracticeAllowed()||![...TRIAL_KEYS,...VIRTUE_KEYS,...COURAGE_KEYS,...FIELD_KEYS,...Object.values(MASTER_KEYS).flat()].includes(kind)||![1,2,3].includes(stage)||round?.status!=='passed'||round.game!==kind||round.stage!==stage)return'Der Spielstand hat sich geändert. Diese Prüfung zählt nicht.';
 if(vcSaveFork(lkey(q.slot))||saveGuard(lkey(q.slot)))return'Spielstandkonflikt. Bitte neu laden.';
 if(trialPassed(kind).includes(stage))return'Bestanden. Die Belohnung dieser Stufe hast du schon erhalten.';
 const ch=[],r=tx('squire-trial:'+kind+':'+stage,{kind,stage},()=>{
  if(stage>1&&!trialPassed(kind).includes(stage-1))throw Error('TRIAL_ORDER');
  const L=LZ();((L.proben??={})[kind]??={})[stage]=S.day;gainXP(TRIAL_EP[stage-1],ch);lzEhre(1,ch);return {kind,stage};
 },{rev:S.persist.revision});
 if(r.status!=='ok')return'Die Prüfung konnte nicht gespeichert werden. Bitte öffne die Werkstatt erneut.';
 q.revision=S.persist.revision;U.mc=null;save();
 const text=game.name+': Prüfung '+['I','II','III'][stage-1]+' bestanden.',gain=(kind==='weihe'?` Du kannst jetzt am Tag ${stage===1?'eine Phiole':stage+' Phiolen'} Weihwasser weihen.`:'')+(stage===3?' '+uebungText(game.gain):'');S.log.push({who:'sys',text:text+gain});return text+' '+ch.map(c=>c[0]).join(' · ')+(gain?' ·'+gain:'');
}
async function squireTrialOpen(q,section){
 const church=section==='church';modal('<h2>'+(church?'Name und Licht':'Das reine Wasser')+'</h2><div data-squire-practice="active" data-squire-trial><p>Wird geladen …</p></div><div class="row"><button data-a="close">Schließen</button></div>');
 const root=$('#mbox').querySelector('[data-squire-trial]');
 try{
  const base=new URL('integration/squire/',document.baseURI),[view,rules]=await Promise.all([import(new URL('glaubensproben-ansicht.mjs',base).href),import(new URL('glaubensproben.mjs',base).href)]);
  if(q!==squirePracticeSession||!root.isConnected||!$('#modal').classList.contains('on'))return;
  view.mountTrials(root,{only:church?['exorzismus','fenster']:['wasser'],mentor:MENTORS[church?'aldric':'kira'][0],spruch:church?'„Der Mensch vor dir ist nicht dein Feind. Hör zu, sieh hin, und dann erst handle.“':'„Klar heißt nicht sauber. Und sauber heißt nicht sicher.“',base:document.baseURI,passed:trialPassed,seed:()=>crypto.getRandomValues(new Uint32Array(1))[0],onPassed:(kind,stage,round)=>squireTrialReward(q,kind,stage,round,rules.GAMES[kind]),
   onBack:()=>{if(q===squirePracticeSession&&q.owner===S){q.section=section;q.lesson=null;squirePracticeRender(q)}}});
 }catch(e){if(root.isConnected)root.textContent='Die Prüfung ist derzeit nicht verfügbar.';}
}
/* Games on virtue (decision 128); rewards as for the trials above. */
async function squireVirtueOpen(q){
 modal('<h2>Übungen der Tugend</h2><div data-squire-practice="active" data-squire-virtue><p>Wird geladen …</p></div><div class="row"><button data-a="close">Schließen</button></div>');
 const root=$('#mbox').querySelector('[data-squire-virtue]');
 try{
  const base=new URL('integration/squire/',document.baseURI),[view,...rules]=await Promise.all(['tugendspiele-ansicht.mjs','tugendspiele.mjs','leerehand.mjs'].map(n=>import(new URL(n,base).href)));
  if(q!==squirePracticeSession||!root.isConnected||!$('#modal').classList.contains('on'))return;
  view.mountVirtue(root,{only:VIRTUE_KEYS,mentor:MENTORS.aldric[0],base:document.baseURI,passed:trialPassed,seed:()=>crypto.getRandomValues(new Uint32Array(1))[0],onPassed:(kind,stage,round)=>squireTrialReward(q,kind,stage,round,rules.map(r=>r.GAMES[kind]).find(Boolean)),
   onBack:()=>{if(q===squirePracticeSession&&q.owner===S){q.section='philosophy';q.lesson=null;squirePracticeRender(q)}}});
 }catch(e){if(root.isConnected)root.textContent='Die Übungen sind derzeit nicht verfügbar.';}
}
/* Games for hunters' and weapon readings (decision 129); rewards as above. */
async function squireMasterOpen(q,section){
 const church=section==='church';modal('<h2>'+({wild:'Proben des Jägers',practice:'Schulen der Waffe',church:'Proben der Kirche'})[section]+'</h2><div data-squire-practice="active" data-squire-master><p>Wird geladen …</p></div><div class="row"><button data-a="close">Schließen</button></div>');
 const root=$('#mbox').querySelector('[data-squire-master]');
 try{
  const base=new URL('integration/squire/',document.baseURI),[view,rules]=await Promise.all([import(new URL(church?'kirchenproben-ansicht.mjs':'meisterproben-ansicht.mjs',base).href),import(new URL(church?'kirchenproben.mjs':'meisterproben.mjs',base).href)]);
  if(q!==squirePracticeSession||!root.isConnected||!$('#modal').classList.contains('on'))return;
  (church?view.mountChurchTrials:view.mountMaster)(root,{only:MASTER_KEYS[section],mentor:MENTORS[church?'aldric':section==='wild'?'kira':'brakk']?.[0]||MENTORS.kira[0],base:document.baseURI,passed:trialPassed,seed:()=>crypto.getRandomValues(new Uint32Array(1))[0],onPassed:(kind,stage,round)=>squireTrialReward(q,kind,stage,round,rules.GAMES[kind]),
   onBack:()=>{if(q===squirePracticeSession&&q.owner===S){q.section=section;q.lesson=null;squirePracticeRender(q)}}});
 }catch(e){if(root.isConnected)root.textContent='Die Proben sind derzeit nicht verfügbar.';}
}
/* The spoils and the courage to disagree (decision 131). The hero's own skills support the words. */
async function squireCourageOpen(q){
 modal('<h2>Beute und Widerspruch</h2><div data-squire-practice="active" data-squire-courage><p>Wird geladen …</p></div><div class="row"><button data-a="close">Schließen</button></div>');
 const root=$('#mbox').querySelector('[data-squire-courage]');
 try{
  const base=new URL('integration/squire/',document.baseURI),[view,rules]=await Promise.all([import(new URL('beutewort-ansicht.mjs',base).href),import(new URL('beutewort.mjs',base).href)]);
  if(q!==squirePracticeSession||!root.isConnected||!$('#modal').classList.contains('on'))return;
  view.mountCourage(root,{only:COURAGE_KEYS,mentor:MENTORS.kira[0],base:document.baseURI,werte:Object.fromEntries(Object.values(rules.KARTEN).map(k=>[k.skill,permSk(k.skill)])),passed:trialPassed,seed:()=>crypto.getRandomValues(new Uint32Array(1))[0],onPassed:(kind,stage,round)=>squireTrialReward(q,kind,stage,round,rules.GAMES[kind]),
   onBack:()=>{if(q===squirePracticeSession&&q.owner===S){q.section='practice';q.lesson=null;squirePracticeRender(q)}}});
 }catch(e){if(root.isConnected)root.textContent='Die Übungen sind derzeit nicht verfügbar.';}
}
/* The great field trial (decision 133): three days, played with short versions of the hunters' examinations. */
async function squireFieldOpen(q){
 modal('<h2>Die große Feldprüfung</h2><div data-squire-practice="active" data-squire-field><p>Wird geladen …</p></div><div class="row"><button data-a="close">Schließen</button></div>');
 const root=$('#mbox').querySelector('[data-squire-field]');
 try{
  const base=new URL('integration/squire/',document.baseURI),[view,rules]=await Promise.all([import(new URL('feldpruefung-ansicht.mjs',base).href),import(new URL('feldpruefung.mjs',base).href)]);
  if(q!==squirePracticeSession||!root.isConnected||!$('#modal').classList.contains('on'))return;
  view.mountField(root,{only:FIELD_KEYS,mentor:MENTORS.kira[0],base:document.baseURI,passed:trialPassed,seed:()=>crypto.getRandomValues(new Uint32Array(1))[0],onPassed:(kind,stage,round)=>squireTrialReward(q,kind,stage,round,rules.GAMES[kind]),
   onBack:()=>{if(q===squirePracticeSession&&q.owner===S){q.section='wild';q.lesson=null;squirePracticeRender(q)}}});
 }catch(e){if(root.isConnected)root.textContent='Die Prüfung ist derzeit nicht verfügbar.';}
}
/* Botenritt (decision 126): the rules module judges the ride, the host pays once per quarter and keeps the best time. */
const RIDE_EP=[13,20,30,45];
const rideDone=()=>[1,2,3,4].filter(n=>S?.lanze?.boten?.[n]);
// The same save always hides the gust in the same quarter; nothing has to be stored for it.
const rideWind=()=>{if(echoOwned('windross'))return null;const t=H().name+'|'+LZ().horse.n+'|'+LZ().knight[0];let n=2166136261;for(let i=0;i<t.length;i++)n=Math.imul(n^t.charCodeAt(i),16777619)>>>0;return (n^n>>>15)>>>0};
const rideLive=q=>q===squirePracticeSession&&q.owner===S&&squirePracticeAllowed();
function squireRideReward(q,n,g,exam){
 if(!rideLive(q)||![1,2,3,4].includes(n)||g?.game!=='boten'||g.stage!==n||g.status!=='passed'||!(g.zeit<=g.limit)||g.orders.some(o=>o.stand!=='fertig'))return'Der Spielstand hat sich geändert. Dieser Ritt zählt nicht.';
 if(vcSaveFork(lkey(q.slot))||saveGuard(lkey(q.slot)))return'Spielstandkonflikt. Bitte neu laden.';
 const sec=Math.ceil(g.zeit),old=S.lanze?.boten?.zeit?.[n],record=!old||sec<old,first=exam&&!rideDone().includes(n);
 if(!first&&!record)return exam?'Bestanden. Die Belohnung dieses Viertels hast du schon erhalten.':'';
 const ch=[],r=tx('squire-ride:'+n+':'+(first?'exam':'zeit-'+sec),{n,sec,first},()=>{
  if(first&&n>1&&!rideDone().includes(n-1))throw Error('RIDE_ORDER');
  const L=LZ(),b=L.boten??={};if(record)(b.zeit??={})[n]=sec;
  if(first){b[n]=S.day;gainXP(RIDE_EP[n-1],ch);lzEhre(1,ch);L.horse.bond=Math.min(100,L.horse.bond+3);ch.push(['+3 Bindung '+L.horse.n,1])}
  return {n,sec};
 },{rev:S.persist.revision});
 if(r.status!=='ok')return'Der Ritt konnte nicht gespeichert werden. Bitte öffne die Werkstatt erneut.';
 q.revision=S.persist.revision;U.mc=null;save();
 if(!first)return'Neue Bestzeit.';
 const text='Botenritt: Prüfung '+['I','II','III','IV'][n-1]+' bestanden.',gain=n===4?' Du kennst jede Gasse: Gassenwissen dauerhaft +1.':'';S.log.push({who:'sys',text:text+gain});return text+' '+ch.map(c=>c[0]).join(' · ')+(gain?' ·'+gain:'')+(record&&old?' · Neue Bestzeit':'');
}
function squireRideWind(q){
 if(!rideLive(q)||echoOwned('windross')||vcSaveFork(lkey(q.slot))||saveGuard(lkey(q.slot)))return'';
 const r=tx('squire-ride:wind',{},()=>{const h=H();(h.echoBook??=[]).push('windross');if(h.echoes.length<echoSlots())h.echoes.push('windross');(LZ().boten??={}).wind=S.day;return {echo:'windross'}},{rev:S.persist.revision});
 if(r.status!=='ok')return'';
 q.revision=S.persist.revision;U.mc=null;save();
 S.log.push({who:'sys',text:'Seelenecho! Du bist dem Wind durch die Gassen gefolgt, und er ist geblieben: „'+ECHO.windross[0]+'“. '+echoD('windross')+(H().echoes.includes('windross')?'':' Deine Echo-Plätze sind voll; es liegt in deinem Seelenbuch.'),relic:1});
 return'Seelenecho: Windross';
}
async function squireRideOpen(q){
 modal('<h2>Botenritt</h2><div data-squire-practice="active" data-squire-ride><p>Wird geladen …</p></div><div class="row"><button data-a="close">Schließen</button></div>');
 const root=$('#mbox').querySelector('[data-squire-ride]');
 try{
  const view=await import(new URL('integration/squire/botenritt-ansicht.mjs',document.baseURI).href);
  if(q!==squirePracticeSession||!root.isConnected||!$('#modal').classList.contains('on'))return;
  view.mountBoten(root,{mentor:MENTORS.ysolde[0],base:document.baseURI,ross:LZ().horse.n,passed:rideDone,times:()=>S?.lanze?.boten?.zeit||{},wind:rideWind(),seed:()=>crypto.getRandomValues(new Uint32Array(1))[0],onPassed:(n,g,exam)=>squireRideReward(q,n,g,exam),onWind:()=>squireRideWind(q),
   onBack:()=>{if(q===squirePracticeSession&&q.owner===S){q.section='practice';q.lesson=null;squirePracticeRender(q)}}});
 }catch(e){if(root.isConnected)root.textContent='Der Botenritt ist derzeit nicht verfügbar.';}
}
/* Lanzenstechen (decision 109): three runs with the lance; division as above. */
const TILT_EP=[15,30,50],TILT_MAST=[10,15,20];
const tiltPassed=()=>[1,2,3].filter(n=>S?.lanze?.tjost?.[n]);
function squireTiltReward(q,stage,round){
 if(q!==squirePracticeSession||q.owner!==S||!squirePracticeAllowed()||![1,2,3].includes(stage)||round?.status!=='passed'||round.game!=='tjost'||round.stage!==stage||round.runs.length!==3)return'Der Spielstand hat sich geändert. Diese Prüfung zählt nicht.';
 if(vcSaveFork(lkey(q.slot))||saveGuard(lkey(q.slot)))return'Spielstandkonflikt. Bitte neu laden.';
 if(tiltPassed().includes(stage))return'Bestanden. Die Belohnung dieser Stufe hast du schon erhalten.';
 const ch=[],n=TILT_MAST[stage-1],r=tx('squire-tilt:'+stage,{stage},()=>{
  if(stage>1&&!tiltPassed().includes(stage-1))throw Error('TILT_ORDER');
  const L=LZ();(L.tjost??={})[stage]=S.day;gainXP(TILT_EP[stage-1],ch);mastXP('stange',n,ch);ch.push(['+'+n+' Meisterschaft '+WCL.stange,1]);L.horse.bond=Math.min(100,L.horse.bond+5);ch.push(['+5 Bindung '+L.horse.n,1]);lzEhre(2,ch);return {stage};
 },{rev:S.persist.revision});
 if(r.status!=='ok')return'Die Prüfung konnte nicht gespeichert werden. Bitte öffne die Werkstatt erneut.';
 q.revision=S.persist.revision;U.mc=null;save();
 const text='Lanzenstechen: Prüfung '+['I','II','III'][stage-1]+' bestanden.',gain=stage===3?uebungText(' Fest im Sattel: Tierkunde dauerhaft +1.'):'';S.log.push({who:'sys',text:text+gain});return text+' '+ch.map(c=>c[0]).join(' · ')+(gain?' ·'+gain:'');
}
async function squireTiltOpen(q){
 modal('<h2>Lanzenstechen</h2><div data-squire-practice="active" data-squire-tilt><p>Wird geladen …</p></div><div class="row"><button data-a="close">Schließen</button></div>');
 const root=$('#mbox').querySelector('[data-squire-tilt]');
 try{
  const view=await import(new URL('integration/squire/tjost-ansicht.mjs',document.baseURI).href);
  if(q!==squirePracticeSession||!root.isConnected||!$('#modal').classList.contains('on'))return;
  view.mountTilt(root,{mentor:MENTORS.ysolde[0],base:document.baseURI,passed:tiltPassed,seed:()=>crypto.getRandomValues(new Uint32Array(1))[0],onPassed:(stage,round)=>squireTiltReward(q,stage,round),
   onBack:()=>{if(q===squirePracticeSession&&q.owner===S){q.section='practice';q.lesson=null;squirePracticeRender(q)}}});
 }catch(e){if(root.isConnected)root.textContent='Die Prüfung ist derzeit nicht verfügbar.';}
}
/* Waffengang (decision 102): duel with the masters; division as above. */
const DUEL_EP=[15,30,50],DUEL_MAST=[['klinge',10],['wucht',15],['schild',20]],DUEL_TECH={2:'Binden und Stoßen',3:'Meisterhieb'};
const duelPassed=()=>[1,2,3].filter(k=>S?.lanze?.duell?.[k]);
function squireDuelReward(q,stage,round){
 if(q!==squirePracticeSession||q.owner!==S||!squirePracticeAllowed()||![1,2,3].includes(stage)||round?.status!=='passed'||round.stage!==stage||round.foe>0)return'Der Spielstand hat sich geändert. Diese Prüfung zählt nicht.';
 if(vcSaveFork(lkey(q.slot))||saveGuard(lkey(q.slot)))return'Spielstandkonflikt. Bitte neu laden.';
 if(duelPassed().includes(stage))return'Bestanden. Die Belohnung dieser Stufe hast du schon erhalten.';
 const ch=[],[wc,n]=DUEL_MAST[stage-1],r=tx('squire-duel:'+stage,{stage},()=>{
  if(stage>1&&!duelPassed().includes(stage-1))throw Error('DUEL_ORDER');
  const L=LZ();(L.duell??={})[stage]=S.day;gainXP(DUEL_EP[stage-1],ch);mastXP(wc,n,ch);ch.push(['+'+n+' Meisterschaft '+WCL[wc],1]);lzEhre(2,ch);return {stage};
 },{rev:S.persist.revision});
 if(r.status!=='ok')return'Die Prüfung konnte nicht gespeichert werden. Bitte öffne die Werkstatt erneut.';
 q.revision=S.persist.revision;U.mc=null;save();
 const t='Waffengang: Prüfung '+['I','II','III'][stage-1]+' bestanden.',tech=DUEL_TECH[stage]?' Neue Nahkampftechnik: '+DUEL_TECH[stage]+'.':'';S.log.push({who:'sys',text:t+tech});
 return t+' '+ch.map(c=>c[0]).join(' · ')+(tech?' ·'+tech:'');
}
async function squireDuelOpen(q){
 modal('<h2>Waffengang</h2><div data-squire-practice="active" data-squire-duel><p>Wird geladen …</p></div><div class="row"><button data-a="close">Schließen</button></div>');
 const root=$('#mbox').querySelector('[data-squire-duel]');
 try{
  const view=await import(new URL('integration/squire/waffengang-ansicht.mjs',document.baseURI).href);
  if(q!==squirePracticeSession||!root.isConnected||!$('#modal').classList.contains('on'))return;
  view.mountDuel(root,{masters:{aldric:MENTORS.aldric[0],brakk:MENTORS.brakk[0],theron:MENTORS.theron[0]},base:document.baseURI,passed:duelPassed,seed:()=>crypto.getRandomValues(new Uint32Array(1))[0],onPassed:(stage,round)=>squireDuelReward(q,stage,round),
   onBack:()=>{if(q===squirePracticeSession&&q.owner===S){q.section='practice';q.lesson=null;squirePracticeRender(q)}}});
 }catch(e){if(root.isConnected)root.textContent='Die Prüfung ist derzeit nicht verfügbar.';}
}
