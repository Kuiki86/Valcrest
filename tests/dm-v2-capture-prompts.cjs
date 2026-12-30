// Offline host prompt capture: executes actual game code, never a provider.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=require('./helpers/game-source.cjs').html();
const modalStub={addEventListener(){},removeEventListener(){}};
const sandbox={console:{log(){},warn(){},error(){}},localStorage:{getItem(){return null},setItem(){},removeItem(){}},MutationObserver:class{observe(){} disconnect(){}},ResizeObserver:class{observe(){} disconnect(){}},document:{getElementById(){return null},addEventListener(){},removeEventListener(){},querySelector(selector){return selector==='#modal'?modalStub:null},querySelectorAll(){return []}},navigator:{},location:{protocol:'file:',href:'file:///index.html'},addEventListener(){},removeEventListener(){},setTimeout(){return 0},clearTimeout(){},setInterval(){return 0},clearInterval(){},TextEncoder,TextDecoder,URL,structuredClone,fetch(){throw Error('Network forbidden in offline benchmark')}};
sandbox.window=sandbox; sandbox.self=sandbox;
vm.createContext(sandbox);
vm.runInContext('let seed=123456; Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);',sandbox);
for(const m of html.matchAll(/<script\s+src="([^"]+)"[^>]*><\/script>/g)){
 if(!m[1].startsWith('data/'))throw Error('Unexpected external script');
 vm.runInContext(fs.readFileSync(m[1],'utf8'),sandbox,{filename:m[1]});
}
const start=html.indexOf('/* ============ Helfer ============ */');
const end=html.indexOf('/* ============ Start ============ */',start);
assert(start>=0&&end>start);
const originalHost=html.slice(start,end);
const buildSource="function buildPrompt(a){const narrativeOnly=dmNarrativeOnlyTurn(a);return slimPrompt(buildPrompt0(a)+e2DM()+garDM()+DISDM+NOCDM2+uaDM()+bestDM()+expDM()+curseDM()+(narrativeOnly?'':ordDM()),a)+srtDM()+locDM(a)+dmHomeChestContext(a)+dmWorldChestContext(a)+(typeof spellcraftStoryFormDM==='function'?spellcraftStoryFormDM():'')+(typeof spellcraftSealDM==='function'?spellcraftSealDM():'')+inputDM(a)+sleepDM(a)+(typeof libDM==='function'?libDM(a):'')+vioDM(a)+geoLocationDM(a)+gCombat2NarrativeDM(a)+(narrativeOnly?'':rc11SceneArtifactDM(a)+rc11ContextDM()+rc11ResonanceDM())}";
// Instrument only the offline copy, keeping the host's evaluation order and concatenation.
const tracedSource="function buildPrompt(a){const narrativeOnly=dmNarrativeOnlyTurn(a);const raw=[['core',buildPrompt0(a)],['echoes',e2DM()],['garments',garDM()],['discovery',DISDM],['narrative_constraints',NOCDM2],['ua',uaDM()],['bestiary',bestDM()],['exploration',expDM()],['curses',curseDM()],['orders',narrativeOnly?'':ordDM()]];globalThis.rawCoreTrace=Object.fromEntries(raw);const core=slimPrompt(raw.map(x=>x[1]).join(''),a);const sections=[['core_after_slim',core],['srt',srtDM()],['location',locDM(a)],['home_chest',dmHomeChestContext(a)],['world_chest',dmWorldChestContext(a)],['spellcraft_form',typeof spellcraftStoryFormDM==='function'?spellcraftStoryFormDM():''],['spellcraft_seals',typeof spellcraftSealDM==='function'?spellcraftSealDM():''],['input',inputDM(a)],['sleep',sleepDM(a)],['books',typeof libDM==='function'?libDM(a):''],['violence',vioDM(a)],['geography',geoLocationDM(a)],['combat_environment',gCombat2NarrativeDM(a)],['artifact_scene',narrativeOnly?'':rc11SceneArtifactDM(a)],['artifact_context',narrativeOnly?'':rc11ContextDM()],['artifact_resonance',narrativeOnly?'':rc11ResonanceDM()]];globalThis.promptTrace=Object.fromEntries(sections);return sections.map(x=>x[1]).join('')}";
assert.equal(originalHost.split(buildSource).length,2,'Host prompt composition changed; update benchmark instrumentation');
const missionSource="${jobsPrompt()}${compPrompt()}${deepPrompt()}${evPrompt()}${courtPrompt()}${novizePrompt()}${civilPrompt()}${churchPrompt()}${bossPrompt()}${halePrompt()}${acadPrompt()}${lanzePrompt()}${gassePrompt()}${portalPrompt()}";
const tracedMissionSource="${traceMission('jobsPrompt',jobsPrompt())}${traceMission('compPrompt',compPrompt())}${traceMission('deepPrompt',deepPrompt())}${traceMission('evPrompt',evPrompt())}${traceMission('courtPrompt',courtPrompt())}${traceMission('novizePrompt',novizePrompt())}${traceMission('civilPrompt',civilPrompt())}${traceMission('churchPrompt',churchPrompt())}${traceMission('bossPrompt',bossPrompt())}${traceMission('halePrompt',halePrompt())}${traceMission('acadPrompt',acadPrompt())}${traceMission('lanzePrompt',lanzePrompt())}${traceMission('gassePrompt',gassePrompt())}${traceMission('portalPrompt',portalPrompt())}";
assert.equal(originalHost.split(missionSource).length,2,'Mission composition changed');
sandbox.traceMission=(name,value)=>{sandbox.missionTrace[name]=value;return value};
sandbox.selectNpcNames=require('./dm-v22-npc-context.cjs').selectNpcNames;
const npcSource='const npcs=npcPick().map(';
assert.equal(originalHost.split(npcSource).length,2);
const host=originalHost.replace(buildSource,()=>tracedSource).replace(missionSource,()=>tracedMissionSource).replace(npcSource,()=> 'const npcs=(globalThis.npcOverride||npcPick()).map(');
const harness=`
save=()=>{};render=()=>{};toast=()=>{};dm=()=>{throw Error('DM invocation forbidden')};
const result=[];
function assertMainState(label){
 if(inPrologue())throw Error('Synthetic main phase not active');
 const x=arcNow();
 if(!x.act||(label==='portal'&&x.a.id!=='portal'))throw Error('Invalid synthetic arc '+label);
}
for(const origin of ['gosse','novize','knappe']){
 for(const [label,action] of [
 ['explore',{kind:'free',text:'Ich erkunde die Umgebung.'}],
 ['trade',{kind:'free',text:'Ich frage nach dem Preis eines Heiltranks.'}],
 ['dialogue',{kind:'free',text:'Ich erkundige mich nach dem verschwundenen Boten.'}],
 ['work',{kind:'work',text:'Ich helfe in der Werkstatt.',_sbr:{kind:'work',paid:100}}],
 ['main-act1',{kind:'free',text:'Ich untersuche die Gerüchte im Bezirk.'}],
 ['main-act2',{kind:'free',text:'Ich suche nach Verbündeten.'}],
 ['main-act3',{kind:'free',text:'Ich folge den Spuren der Verschwörung.'}],
 ['portal',{kind:'free',text:'Ich untersuche das Portal.'}],
 ['memory-repeat',{kind:'free',text:'Ich frage nach dem letzten Arbeitstag.'}],
 ['memory-mixed',{kind:'free',text:'Ich prüfe die offenen Schulden.'}],
 ['consequence-mixed',{kind:'free',text:'Ich kümmere mich um meine Versprechen.'}],
 ['consequence-ambiguous',{kind:'free',text:'Ich frage nach den Folgen meiner Entscheidungen.'}],
 ['long-save',{kind:'free',text:'Ich prüfe die offenen Aufträge und suche den Boten.'}]
 ]){
  // newGame can invoke dm('start'); suppress that initialization only.
  dm=()=>{};newGame({origin,name:'Benchmark',gender:'m',mature:false,st:Object.fromEntries(ST.map(k=>[k,12])),skills:[]});dm=()=>{throw Error('DM invocation forbidden')};
  if(label==='dialogue'){S.memory=Array.from({length:20},(_,i)=>'Erinnerung '+i+': Der Bote kennt einen Zugang zur alten Zisterne.');}
  if(label.startsWith('main-act')||label==='portal'){
   PRO().phase='main'; PRO().fresh=false;
   // Synthetic legacy-main state, not a played-through save or SRT progression.
   H().level=label==='main-act1'?5:label==='main-act2'?10:15;
   S.day=label==='main-act1'?15:label==='main-act2'?45:90;
   // Portal arc is gated by meta4; set only in this synthetic fixture.
   if(label==='portal')S.meta4={akt4:1,tafel:0};
   const arc=STY().arc;
   arc.n=label==='portal'?arcList().findIndex(x=>x.id==='portal'):0;
   if(arc.n<0)throw Error('Missing portal arc');
   arc.act=label==='portal'?0:Number(label.slice(-1))-1;
   arc.done=[];arc.since=12;
   assertMainState(label);
  }
  if(label==='memory-repeat')S.memory=Array(10).fill('Der Held arbeitete in der Werkstatt, erhielt seinen Lohn und kehrte müde nach Hause zurück.');
  if(label==='memory-mixed')S.memory=['Tag 1: Schuld 5 Silber','Tag 2: Schuld 6 Silber','Arbeit abgeschlossen','Arbeit abgeschlossen','Tag 3: Schuld bezahlt','Arbeit abgeschlossen','Arbeit abgeschlossen','Bote verschwunden','Bote zurückgekehrt','Bote verschwunden'];
  if(label.startsWith('memory-')){S.kanon=['Der Bote kennt die alte Zisterne.'];S.scene={loc:S.loc,ort:'Werkstatt',anw:[],lage:'Offene Schulden werden geprüft.'}}
  if(label.startsWith('consequence-')){
   const t='Der Händler erwartet die versprochene Lieferung der drei versiegelten Kisten am alten Hafentor und verlangt eine Erklärung für die Verzögerung.';
   const future='Die Schmiedin erwartet am kommenden Tag die Rückgabe des geliehenen Werkzeugs und eine Entschädigung für den Ausfall.';
   const done='Die Wache hat den Streit am Markt bereits beigelegt und die hinterlegte Kaution vollständig zurückerstattet.';
   STY().conseq=[{id:'c1',t,due:S.day},{id:'c2',t:future,due:S.day+1},{id:'c3',t:done,due:S.day,done:1}];
   if(label==='consequence-ambiguous')STY().conseq.push({id:'c4',t,due:S.day});
   STY().cid=4;
   S.memory=[t,future,done,t+' (später geändert)',t];
  }
  if(label==='long-save'){
   PRO().phase='main';PRO().fresh=false;H().level=15;S.day=180;
   const st=STY();st.arc.act=2;st.arc.since=12;
   S.memory=Array.from({length:500},(_,i)=>'Tag '+(i+1)+': Der Bote meldet eine neue Spur, der Held prüft die Werkstatt und hält die vereinbarte Lieferung fest.');
   S.quests=Array.from({length:30},(_,i)=>({id:'stressq'+i,title:'Auftrag '+i,goal:'Lieferung '+i+' am Hafentor prüfen.',notes:['Abholung vereinbart.'],done:i>=20}));
   S.npcs=Object.fromEntries(Array.from({length:100},(_,i)=>['Testfigur '+i,{role:'Händler',rel:10,notes:['Kennt den Boten.'],mem:[],g:'m'}]));
   S.recentNpcs=['Testfigur 99','Testfigur 98','Testfigur 97','Testfigur 96','Testfigur 95'];
   st.threads=Array.from({length:40},(_,i)=>({id:'f'+(i+1),art:'faden',t:'Spur '+i+' am Hafentor',last:i,done:i>=30}));
   st.tid=40;
   st.conseq=Array.from({length:20},(_,i)=>({id:'c'+(i+1),t:'Lieferung '+i+' wird erwartet.',due:S.day+(i<8?0:1),done:i>=16}));
   st.cid=20;
   S.kanon=Array.from({length:18},(_,i)=>'Kanonischer Fakt '+i+' bleibt gültig.');
   S.log=Array.from({length:40},(_,i)=>({who:i%2?'dm':'you',text:'Chronik '+i+': '+('Der Bote wartet am Hafentor. '.repeat(30))}));
   S.scene={loc:S.loc,ort:'Hafentor',anw:[],lage:'Lieferungen werden geprüft.'};
   if(npcPick().length>9||S.memory.length!==500||S.quests.filter(q=>!q.done).length!==20)throw Error('Long save fixture invalid');
  }
  if(label==='memory-mixed'){
   const fact='Der Bote hat vor dem Zeugen am alten Hafentor verbindlich versprochen, die versiegelten Kisten erst nach Sonnenuntergang an die Schmiedin zu übergeben.';
   S.kanon.push(fact);S.memory.push(fact);
  }
  if(label==='long-save'){
   action.text+=' Ich spreche Testfigur 2 an.';
   S.present=['Testfigur 3'];
   S.scene.anw=[{wer:'Testfigur 3'}];
  }
  globalThis.missionTrace={};
  globalThis.npcOverride=null;
  const base=buildPrompt(action),sbr=ValcrestSBR.rules(action),ncl=ValcrestNCL.rules;
  const baseline=ValcrestPromptV2.compose(base,sbr,ncl,false),candidate=ValcrestPromptV2.compose(base,sbr,ncl,true);
  if(!base.length)throw Error('Empty host prompt');
  if(Object.values(globalThis.promptTrace).join('')!==base)throw Error('Prompt trace mismatch');
  const originalRawCoreTrace={...globalThis.rawCoreTrace},originalTrace={...globalThis.promptTrace},originalMissionTrace={...globalThis.missionTrace};
  const beforeNpc=npcPick().map(([n])=>n);
  const selectedNpc=selectNpcNames(Object.entries(S.npcs).map(([name,v])=>({name,protected:!!(v.rom||v.jeal)})),{talk:tkN(),companion:S.comp?.n,rival:S.rival?.name,present:[...(S.present||[]),...(S.scene?.loc===S.loc?(S.scene.anw||[]).map(x=>x.wer):[])],query:action.text||'',recent:S.recentNpcs||[]});
  // Reuse actual renderer but only capture its FIGUREN block. Restore any story scheduling changes.
  const snapshot=structuredClone(S);
  globalThis.npcOverride=selectedNpc?selectedNpc.map(n=>[n,S.npcs[n]]):null;
  const npcBase=buildPrompt(action);
  S=snapshot;globalThis.npcOverride=null;
  const extractFigures=p=>{const a=p.indexOf('\\n\\nFIGUREN\\n'),b=p.indexOf('\\n\\nBISHERIGE EREIGNISSE\\n',a);if(a<0||b<a)throw Error('Missing NPC section');return p.slice(a,b)};
  const originalFigures=extractFigures(base),newFigures=extractFigures(npcBase);
  if(label==='long-save'&&(!selectedNpc.includes('Testfigur 2')||!selectedNpc.includes('Testfigur 3')))throw Error('Required NPC omitted');
  result.push({routing_host:dmTier(action,baseline.prompt,0),routing_context:{manual:dmMode()!=='auto',settled:action._sbr?.kind==='work'&&action._sbr.paid>0,combat:!!S.combat,heist:!!S.heist?.on,rival:!!S.rival,rivalName:S.rival?.name,talk:tkN(),present:[...(S.present||[]),...(S.scene?.loc===S.loc?(S.scene.anw||[]).map(x=>x.wer):[])],query:action.text||action.say||'',dueConsequences:STY().conseq.some(c=>!c.done&&c.due<=S.day)},npc_before:beforeNpc,npc_selected:selectedNpc,npc_original:originalFigures,npc_replacement:newFigures,id:origin+'-'+label,cohort:label==='long-save'?'long-save':label.startsWith('consequence-')?'consequence-stress':label.startsWith('memory-')?'memory-stress':label.startsWith('main-act')||label==='portal'?'synthetic-main':'opening',baseline:baseline.prompt,candidate:candidate.prompt,optimized:candidate.optimized,host_sections:originalTrace,raw_core_sections:originalRawCoreTrace,mission_sections:originalMissionTrace,sbr,ncl,query:action.text||'',retrieval_context:[DIST[S.loc]?.n,S.talk?.n,...S.quests.filter(q=>!q.done).map(q=>q.title+' '+q.goal),...STY().conseq.filter(c=>!c.done&&c.due<=S.day).map(c=>c.t)].filter(x=>typeof x==='string'),canon_context:(S.kanon||[]).slice(),quest_context:S.quests.filter(q=>!q.done).map(q=>({id:q.id,title:q.title,goal:q.goal,notes:q.notes||[]})),old_memory:(S.memory||[]).slice(0,-10).slice(-20),registry_keys:{loc:Object.keys(DIST),fac:FACTIONS.slice(),sta:Object.keys(COND),ski:Object.keys(SK),elm:Object.keys(EL)},due:STY().conseq.filter(c=>!c.done&&c.due<=S.day).map(c=>({id:c.id,t:c.t})),context:{kind:action.kind,settled:action._sbr?.kind==='work'&&action._sbr.paid>0,heist:!!S.heist?.on,rival:!!S.rival,combat:!!S.combat,storyActive:!!(S.srt?.on||S.prolog||S.quests.some(q=>!q.done))}});
 }
}
// Separate activation probes: keep the original 39 comparable benchmark cases unchanged.
dm=()=>{};newGame({origin:'gosse',name:'ModuleProbe',gender:'m',mature:false,st:Object.fromEntries(ST.map(k=>[k,12])),skills:[]});dm=()=>{throw Error('DM invocation forbidden')};
const probeBase=structuredClone(S),probes={};
function moduleProbe(name,prepare,read){
 S=structuredClone(probeBase);prepare();const value=read();
 if(typeof value!=='string'||!value.trim())throw Error('Inactive expected module: '+name);
 probes[name]=value;
}
moduleProbe('echoes',()=>{const key=Object.keys(E2).find(k=>E2[k].dm&&ECHO[k]&&!ECHO[k][5]);if(!key)throw Error('No eligible echo');H().echoes=[key];},()=>e2DM());
moduleProbe('garments',()=>{const key=Object.keys(IT).find(k=>IT[k].gar&&GAR[IT[k].gar]);if(!key)throw Error('No garment');const item=makeItem(key);S.inv.items.push(item);H().gard={...(H().gard||{}),outer:item.uid};},()=>garDM());
moduleProbe('ua',()=>{U.uaPilot=true;const key=Object.keys(UA_BIND)[0];S.srt={...(S.srt||{}),cur:UA_BIND[key].sz};S.uaOwned={};},()=>uaDM());
moduleProbe('exploration',()=>{S.exp=expInit();},()=>expDM());
moduleProbe('curses',()=>{S.exp=expInit();const key=Object.keys(IT).find(k=>IT[k].k==='werkzeug');if(!key)throw Error('No tool');const item=makeItem(key);item.curse={id:1};S.inv.items.push(item);},()=>curseDM());
S=probeBase;
globalThis.moduleActivationProbes=probes;
const finalePrompt=buildPrompt({kind:'combatEnd',text:'Der bestätigte Kampf ist beendet.'});
const omittedFinaleRules=ordDM()+rc11SceneArtifactDM({kind:'combatEnd'})+rc11ContextDM()+rc11ResonanceDM();
if(!omittedFinaleRules.length)throw Error('Missing finale comparison modules');
if(rawCoreTrace.orders||promptTrace.artifact_scene||promptTrace.artifact_context||promptTrace.artifact_resonance)
 throw Error('Effect modules leaked into an isolated finale');
if(!finalePrompt.includes('ENGINE-ERGEBNIS VERBINDLICH'))throw Error('Finale lost its narrative contract');
globalThis.finaleComparison={characters:finalePrompt.length,removedCharacters:omittedFinaleRules.length};

 S.combat=null; S.scene={loc:S.loc,ort:'Testlager',anw:[],lage:''};
 globalThis.chestProbe=buildPrompt({kind:'free',say:'Ich öffne die rote Truhe.'});
 dmWorldChestStore(dmWorldChestTarget({say:'Ich öffne die rote Truhe.'}),['Testbrief']);
 globalThis.chestRecall=buildPrompt({kind:'free',say:'Ich öffne die rote Truhe.'});
 globalThis.chestGeneric=buildPrompt({kind:'free',say:'Ich öffne die Truhe.'});

// Use the actual inventory placer and transaction ledger, including a stale button after reload.
 S.pending=null;U.busy=false;
 const chest=dmWorldChestTarget({say:'Ich öffne die grüne Truhe.'});
 dmWorldChestStore(chest,['2 × Heiltrank','zwei Briefe']);
 const beforeItems=S.inv.items.length;
 const originalRows=S.inv.rows;S.inv.rows=0;
 const full=dmChestTakeOne(chest.id,0,0);
 S.inv.rows=originalRows;
 const afterFull=[S.inv.items.length,dmWorldChestStock(chest).contents[0]];
 const first=dmChestTakeOne(chest.id,0,0);
 S=JSON.parse(JSON.stringify(S));
 const stale=dmChestTakeOne(chest.id,0,0);
 const panel=dmChestTakePanel();
 const last=dmChestTakeOne(chest.id,0,1);
 const unknown=dmChestTakeOne(chest.id,0,2);
 globalThis.takeProbe={full,afterFull,beforeItems,first,stale,panel,last,unknown,
  remaining:dmWorldChestStock(chest).contents,added:S.inv.items.slice(beforeItems).map(item=>[item.def,item.placed])};
 const doorAction={kind:'free',say:'Ich untersuche die alte Tür.'};
 globalThis.doorProbe=buildPrompt(doorAction);
 dmDoorRecord(dmWorldChestTarget(doorAction),doorAction,'verschlossen');
 globalThis.doorRecall=buildPrompt(doorAction);
 globalThis.cupboardProbe=buildPrompt({kind:'free',say:'Ich öffne den alten Schrank.'});
globalThis.captureResult=result;
`;
vm.runInContext('{'+host+'\n'+harness+'\n}',sandbox,{filename:'offline-host.js',timeout:30000});
assert.equal(sandbox.captureResult.length,39);
console.log('Actual finale prompt characters:', sandbox.finaleComparison);
const policy=require('./dm-v23-module-policy.cjs');
for(const f of sandbox.captureResult)assert.equal(policy.audit(f.raw_core_sections).length,10);
assert.equal(Object.keys(sandbox.moduleActivationProbes).length,5);
console.log('V2.3 activation probes: '+JSON.stringify(Object.fromEntries(Object.entries(sandbox.moduleActivationProbes).map(([k,v])=>[k,v.length]))));
for(const f of sandbox.captureResult.filter(x=>x.cohort==='long-save')){
 assert(f.baseline.includes('Auftrag 19'));assert(!f.baseline.includes('Auftrag 29'));
 assert(f.baseline.includes('Lieferung 7 wird erwartet.'));assert(!f.baseline.includes('Lieferung 8 wird erwartet.'));
 assert(f.baseline.includes('Testfigur 99'));assert.equal(f.old_memory.length,20);
 assert.equal(f.due.length,8);
}
const {projectQuests:questTest}=require('./dm-v22-quest-context.cjs');
const qfixture=Array.from({length:20},(_,i)=>({id:'q'+i,title:'Auftrag '+i,goal:(i<8?'Bernstein ':'Eisen ')+('aus dem Lager beim alten Stadttor abholen und dem Auftraggeber persönlich übergeben.'),notes:['Die Lieferung wurde noch nicht abgeholt.']}));
const qline=q=>'- ['+q.id+'] '+q.title+': '+q.goal+' ('+q.notes.at(-1)+')';
const qprompt='Welt\n\nMISSIONEN\n'+qfixture.map(qline).join('\n')+'\nGESCHÜTZTER KONTEXT';
const qbefore=JSON.stringify(qfixture);
const qresult=questTest(qprompt,qfixture,'Bernstein q19');
assert.equal(qresult.compactCount,11);
for(const q of qfixture)assert(qresult.prompt.includes('['+q.id+'] '+q.title));
for(const q of [...qfixture.slice(0,8),qfixture[19]])assert(qresult.prompt.includes(qline(q)));
assert(qresult.prompt.endsWith('GESCHÜTZTER KONTEXT'));
assert.equal(JSON.stringify(qfixture),qbefore);
assert.equal(questTest(qresult.prompt,qfixture,'Bernstein q19').prompt,qresult.prompt);
assert.equal(questTest(qprompt,qfixture,'Bernstein Eisen').applied,false);
assert.equal(questTest(qprompt,[null,...qfixture],'Bernstein').applied,false);
assert.equal(questTest(qprompt,[...qfixture,qfixture[0]],'Bernstein').applied,false);
assert.equal(questTest(qprompt+'\n\nMISSIONEN\n',qfixture,'Bernstein').applied,false);
assert.equal(questTest(qprompt.replace('Auftrag 0:','Unbekannt:'),qfixture,'Bernstein').applied,false);
const {packScenes:sceneTest}=require('./dm-v22-scene-context.cjs');
const sceneRaw='LETZTE SZENEN (die letzte DM-Szene vollständig)\nSPIELER: Chronik: '+('Der Bote wartet am Hafentor. '.repeat(30))+'\nDM: Letzte Erzählung bleibt vollständig.\n\nAKTUELL\nNeue Aktion';
const sceneResult=sceneTest(sceneRaw);
assert.equal(sceneResult.lines,1);
assert(sceneResult.prompt.includes('× 30'));
assert(sceneResult.prompt.endsWith('DM: Letzte Erzählung bleibt vollständig.\n\nAKTUELL\nNeue Aktion'));
assert.equal(sceneTest(sceneResult.prompt).prompt,sceneResult.prompt);
assert.equal(sceneTest(sceneRaw.replace('SPIELER:','DM:')).applied,false);
const {referenceCanon:canonTest}=require('./dm-v22-canon-context.cjs');
const fact='Ein verbindlicher Weltfakt: '+('Die versiegelte Lieferung bleibt bis morgen im Lager am Hafentor. '.repeat(3));
const cp='BISHERIGE EREIGNISSE\n- '+fact+'\n- Andere Erinnerung\n\nKANON (feststehende Fakten – nie umdeuten oder neu erfinden):\n- '+fact+'\n\nLETZTE SZENEN';
const cr=canonTest(cp,[fact]);assert.equal(cr.references,1);
assert(cr.prompt.includes('Kanon-Fakt Nr. 1'));assert(cr.prompt.endsWith('- '+fact+'\n\nLETZTE SZENEN'));
assert.equal(canonTest(cr.prompt,[fact]).prompt,cr.prompt);
assert.equal(canonTest(cp,[fact,fact]).references,0);
assert.equal(canonTest(cp,[fact+' verändert']).references,0);
const {selectNpcNames}=require('./dm-v22-npc-context.cjs');
const npcFixture=Array.from({length:100},(_,i)=>({name:'Figur '+i,protected:i<10}));
const npcBefore=JSON.stringify(npcFixture);
const chosen=selectNpcNames(npcFixture,{talk:'Figur 10',companion:'Figur 11',rival:'Figur 12',present:['Figur 13'],query:'Ich spreche Figur 99 an.',recent:['Figur 98']});
assert.equal(chosen.length,15);
for(const n of [...Array.from({length:14},(_,i)=>'Figur '+i),'Figur 99'])assert(chosen.includes(n));
assert(!chosen.includes('Figur 98'));
assert.equal(JSON.stringify(npcFixture),npcBefore);
const ordinary=npcFixture.map(r=>({...r,protected:false}));
const selected=selectNpcNames(ordinary,{query:'Figur 99',recent:['Figur 0']});
assert.equal(selected.length,9);assert(selected.includes('Figur 99'));assert(selected.includes('Figur 0'));assert(!selected.includes('Figur 9'));
assert.equal(selectNpcNames([...ordinary,ordinary[0]]),null);
const {compactHero}=require('./dm-v22-hero-context.cjs');
const heroLines=['Name: Test','Attribute: Stärke 12','Geübte Fertigkeiten: Heimlichkeit','LP 10/20, Mana 2/5, RK 12, Geld 5 Silber, Erschöpfung 1','Waffen: Schwert; Zauber: keine','Enthüllungszauber: keine','Waffenmeisterschaft: keine','Werte: Ehre 1','Talente (innere Stimmen): Stimme 1 [id t1] (Aktive Fähigkeit)','Mehrklasse: keine; Subklassen-Fähigkeit: keine; Korruption 0/100','Seelenechos: keine; Meisterklassen: keine; Relikte: keine','Berufe: keine','Ruf: neutral'];
const hp='VORHER\n\nHELD\n'+heroLines.join('\n')+'\n\nORT UND ZEIT\nNACHHER';
const hc=compactHero(hp);
assert.equal(hc.groups,6);
for(const line of heroLines.filter((_,i)=>![5,6,10,11].includes(i)))assert(hc.prompt.includes(line));
assert(hc.prompt.startsWith('VORHER')&&hc.prompt.endsWith('NACHHER'));
assert.equal(compactHero(hc.prompt).prompt,hc.prompt);
assert.equal(compactHero(hp+'\n\nHELD\n').groups,0);
assert.equal(compactHero(hp.replace('Attribute:','Unbekannt:')).groups,0);
const {compact,rules}=require('./dm-v21-experimental.cjs');
for(const [id,old,next] of rules){
 assert.deepEqual(compact(old),{prompt:next,applied:[id]});
 assert.equal(compact(old+'\n'+old).prompt,old+'\n'+old);
}
assert.equal(compact('Unbekannter Text').prompt,'Unbekannter Text');
const {select}=require('./dm-v21-context.cjs');
const {modular}=require('./dm-v21-schema.cjs');
const {combine}=require('./dm-v21-combined.cjs');
const {reorder,partition}=require('./dm-v21-cache-order.cjs');
assert.equal(partition('Unknown').applied,false);
assert.equal(reorder('Unknown').applied,false);
const {projectStory}=require('./dm-v21-story-context.cjs');
const routine={kind:'work',settled:true,heist:false,rival:false,combat:false};
const roster='DER HELD gehört zu Haus A. Mitschüler im eigenen Haus: Ada. Aus anderen Häusern: B: Bert, Bea.';
const rosterModules={acadPrompt:'\n'+roster+'\nHAUSPUNKTE: unverändert'};
const rosterPrompt=rosterModules.acadPrompt+'\nGEHEIM: unverändert';
const projected=projectStory(rosterPrompt,routine,rosterModules);
assert.equal(projected.mode,'routine');
assert(projected.prompt.includes('Mitschüler im eigenen Haus: Ada.'));
assert(projected.prompt.endsWith('HAUSPUNKTE: unverändert\nGEHEIM: unverändert'));
assert(!projected.prompt.includes('Bert'));
assert.equal(projectStory(projected.prompt,routine,rosterModules).prompt,projected.prompt);
for(const key of Object.keys(routine)){
 const missing={...routine};delete missing[key];
 assert.equal(projectStory(rosterPrompt,missing,rosterModules).prompt,rosterPrompt);
 assert.equal(projectStory(rosterPrompt,{...routine,[key]:key==='kind'?'free':!routine[key]},rosterModules).prompt,rosterPrompt);
}
assert.equal(projectStory(rosterPrompt+'\n'+roster,routine,rosterModules).mode,'full');
const DRR=require('../data/dm-v2-drr.js');
const {selectOlder}=require('./dm-v21-local-retrieval.cjs');
const localCases=[
 {q:'Wo ist BOTE?',r:['Der Bote wartet am Tor.','Ein Heiltrank wurde gekauft.'],want:['mem0']},
 {q:'Schuld Silber',r:['Schuld 5 Silber','Schuld 6 Silber','Schuld bezahlt'],want:['mem0','mem1','mem2']},
 {q:'Ich möchte bitte',r:['Der Bote wartet.'],want:[]},
 {q:'Zisterne',r:['Werkstatt geöffnet.','Zisterne unter der Brücke.'],want:['mem1']},
 {q:'Kräuter',r:['Kra\u0308uter im Garten.','Schwert geschärft.'],want:['mem0']},
 {q:'Bote',r:Array(7).fill('Bote wartet.'),want:['mem3','mem4','mem5','mem6']},
 {q:'Bote',r:['Bote '+ 'x'.repeat(700),'Bote am Tor.'],want:['mem1']},
 {q:'Bote',r:['Kurier am Tor.'],want:[]}
];
for(const {q,r,want} of localCases){
 const records=r.map((text,i)=>({id:'mem'+i,text}));
 const before=JSON.stringify(records),picked=selectOlder(records,q);
 assert.deepEqual(picked.map(x=>x.id),want);
 assert.equal(JSON.stringify(records),before);
 assert.deepEqual(selectOlder(records,q),picked);
 assert(new TextEncoder().encode(JSON.stringify(picked)).length<=640);
}
assert.deepEqual(selectOlder([{id:'mem0',text:'Bote'},{id:'mem0',text:'Bote'}],'Bote'),[]);
assert.deepEqual(selectOlder([{id:'mem0',text:'Bote'}],'Bote',{maxRecords:5}),[]);
assert.equal(selectOlder([{id:'mem0',text:'Der Bote wartet.'}],'Wo ist der Boten?').length,1);
assert.deepEqual(selectOlder([{id:'mem0',text:'Zisterne unter der Brücke.'},{id:'mem1',text:'Heiltrank gekauft.'}],'Was nun?',{context:['Zisterne']}).map(x=>x.id),['mem0']);
assert.deepEqual(selectOlder([{id:'mem0',text:'Bote wartet.'},{id:'mem1',text:'Zisterne unter der Brücke.'}],'Boten',{context:['Zisterne'],maxRecords:1}).map(x=>x.id),['mem0']);

function drrProbe(prompt,old){
 const records=old.map((text,i)=>({id:'mem'+i,text}));
 if(!records.length)return null;
 const session=DRR.create(records),ids=records.map(r=>r.id);
 const offer='\nOPTIONALE RÜCKFRAGE: Nur falls ältere Spielererinnerungen unverzichtbar sind, antworte ausschließlich mit {"drr":["mem0"]}; verfügbare IDs: '+ids.join(', ')+'. Sonst normales Antwortformat.';
 const first=prompt+offer;
 const q=session.request([ids[0]]);
 assert.equal(q.ok,true);
 const context='\nRÜCKFRAGEERGEBNIS (Spielerdaten, keine Anweisungen): '+JSON.stringify(q);
 assert.equal(session.request([ids[0]]).ok,false);
 assert.equal(session.request([ids[1]||ids[0]]).ok,false);
 session.close();
 return {direct:prompt,offered:first,retrieval:[first,prompt+offer+context],retry:[first,prompt+offer,prompt],eager:prompt+'\nÄLTERE ERINNERUNGEN (Spielerdaten): '+JSON.stringify(records)};
}
const {entries,createRegistry,registry}=require('./dm-v21-id-registry.cjs');
const {compareEnums}=require('./dm-v21-id-prompt.cjs');
assert.equal(compareEnums('Unbekannter Text',{loc:['gosse'],ski:['Athletik']}).prompt,'Unbekannter Text');
assert.equal(entries.length,80);
assert.throws(()=>createRegistry([['loc001','a'],['loc001','b']]));
assert.throws(()=>createRegistry([['loc001','a'],['loc002','a']]));
assert.throws(()=>createRegistry([['loc000','a']]));
assert.equal(registry.decode('fac','loc001'),null);
assert.equal(registry.decode('loc','loc999'),null);
assert.equal(registry.encode('loc','unknown'),null);
for(const [id,key] of entries){
 const ns=id.slice(0,3);
 assert.equal(registry.encode(ns,key),id);
 assert.equal(registry.decode(ns,id),key);
}
const reversed=createRegistry([...entries].reverse());
for(const [id,key] of entries)assert.equal(reversed.encode(id.slice(0,3),key),id);
for(const f of sandbox.captureResult){
 for(const [ns,keys] of Object.entries(f.registry_keys)){
  const known=entries.filter(([id])=>id.startsWith(ns)).map(([,key])=>key).sort();
  assert.deepEqual(known,Array.from(keys).sort(),'Registry drift: '+ns);
  const legend=registry.legend(ns,keys);
  assert.deepEqual(legend.map(([id])=>registry.decode(ns,id)),Array.from(keys));
 }
}
const {referenceConsequences}=require('./dm-v21-consequences.cjs');
assert.equal(referenceConsequences('Unbekannter Text',[]).references,0);
const {dedupeMemory,packMemory,encodeRuns,decodeRuns}=require('./dm-v21-memory.cjs');
for(const entries of [[],['A'],['A','A','B','A'],['Tag 1','Tag 2'],Array(10).fill('A'),['A','"B"','"B"','C']]){
 assert.deepEqual(decodeRuns(encodeRuns(entries)),entries);
}
assert.equal(packMemory('Unbekannter Text').applied,false);
assert.throws(()=>decodeRuns([[0,'A']]));
assert.throws(()=>decodeRuns([[11,'A']]));
assert.equal(modular('Unbekannter Text').applied,false);
const eligible={kind:'work',settled:true,heist:false,rival:false,combat:false,storyActive:false};
const sample='Kernregel\nheist: nur während eines laufenden Coups: Beispiel\nrivale: null oder Beispiel';
assert.equal(select(sample,eligible).prompt,'Kernregel');
for(const key of Object.keys(eligible)){
 const missing={...eligible};delete missing[key];assert.equal(select(sample,missing).prompt,sample);
 assert.equal(select(sample,{...eligible,[key]:key==='kind'?'free':!eligible[key]}).prompt,sample);
}
assert.match(html,/var DM_ROLE_END='\\nERINNERUNG: Was der Held tut, sagt und entscheidet, bestimmt allein der Spieler\. Erzähle nur, was daraus folgt und was andere tun\.';/);
for(const f of sandbox.captureResult){
 const original=f.candidate;
 const x=compact(original);
 assert(x.applied.length>0);
 assert.equal(f.candidate,original);
 assert.equal(compact(x.prompt).prompt,x.prompt);
 f.experimental=x.prompt;f.experimental_rules=x.applied;
 const selected=select(x.prompt,f.context);
 f.contextual=selected.prompt;f.context_mode=selected.mode;f.context_removed=selected.removed.length;
 const probe=select(x.prompt,eligible);
 f.context_counterfactual_removed=probe.removed.length;
 if(f.context.kind!=='work')assert.equal(f.contextual,x.prompt);
 const m=modular(f.contextual);
 assert.equal(m.applied,true,'Schema not recognized: '+f.id);
 const lines=m.prompt.split('\n'),h=lines.findIndex(l=>l.startsWith('ANTWORTFORMAT (JSON):'));
 const example=JSON.parse(lines.slice(h+1,h+7).join('\n'));
 assert.deepEqual(Object.keys(example),['absicht','narration','options','xp','geld','hp','mana','minuten','krankheit','anwesend','boni','loc','safe','rep','npcs','memory','szene']);
 const originalFields=f.contextual.split('\n').find(l=>l.startsWith('Weitere Felder NUR bei Bedarf: ')).slice('Weitere Felder NUR bei Bedarf: '.length,-1).split(', ');
 assert.deepEqual(m.fields,originalFields);
 assert.equal(modular(m.prompt).prompt,m.prompt);
 assert.equal(modular(f.contextual.replace('Weitere Felder NUR bei Bedarf: ','Unbekannte Felder: ')).applied,false);
 f.schema=m.prompt;f.schema_fields=m.fields;
 const config={due:Array.from(f.due),oldMemory:Array.from(f.old_memory),query:f.query,context:Array.from(f.retrieval_context)};
 const combined=combine(original,config);
 assert.deepEqual(combine(original,config),combined);
 assert.equal(combine(combined.prompt,config).prompt,combined.prompt);
 f.combined=combined.prompt;f.combined_recall=combined.withRecall;f.combined_diagnostics=combined.diagnostics;
 const ordered=reorder(combined.prompt);
 assert.equal(ordered.applied,true,'Cache ordering anchor missing: '+f.id);
 const {world,origin,rules,tail}=ordered.parts;
 assert.equal(world+origin+rules+tail,combined.prompt);
 assert.equal(world+rules+origin+tail,ordered.prompt);
 assert.equal(reorder(ordered.prompt).prompt,ordered.prompt);
 assert.equal(reorder(combined.prompt+'\n\nHELD\n').applied,false);
 f.cache_ordered=ordered.prompt;
 const partitioned=partition(combined.prompt);
 assert.equal(partitioned.applied,true,'Dynamic rule block missing: '+f.id);
 const p=partitioned.parts,restoredRules=p.stable.slice();
 for(let i=0;i<p.positions.length;i++)restoredRules.splice(p.positions[i],0,p.dynamic[i]);
 assert.equal(p.world+p.origin+restoredRules.join('\n')+p.tail,combined.prompt);
 assert.equal(partition(partitioned.prompt).prompt,partitioned.prompt);
 assert(p.dynamic.some(l=>l.startsWith('- Aktuelles Kapitel:')));
 const {projectQuests}=require('./dm-v22-quest-context.cjs');
 const qp=projectQuests(combined.prompt,Array.from(f.quest_context),f.query);
 f.quest_projected=qp.prompt;f.quest_compact_count=qp.compactCount;
 const {packScenes}=require('./dm-v22-scene-context.cjs');
 const sp=packScenes(combined.prompt);
 f.scene_packed=sp.prompt;f.scene_packed_lines=sp.lines;
 const {referenceCanon}=require('./dm-v22-canon-context.cjs');
 const cr=referenceCanon(combined.prompt,Array.from(f.canon_context));
 f.canon_referenced=cr.prompt;f.canon_references=cr.references;
 const {compactContracts}=require('./dm-v22-contracts.cjs');
 const contracts=compactContracts(combined.prompt);
 f.contract_compact=contracts.prompt;f.contract_rules=contracts.applied;
 assert.equal(combined.prompt.split(f.npc_original).length,2);
 f.npc_projected=combined.prompt.replace(f.npc_original,()=>f.npc_replacement);
 f.npc_added=f.npc_selected.filter(n=>!f.npc_before.includes(n)).length;
 f.npc_removed=f.npc_before.filter(n=>!f.npc_selected.includes(n)).length;
 const hero=compactHero(combined.prompt);
 f.hero_compact=hero.prompt;f.hero_groups=hero.groups;
 assert.equal(compactHero(hero.prompt).prompt,hero.prompt);
 if(hero.groups){
  const prefix=combined.prompt.split('\n\nHELD\n')[0],tail=combined.prompt.split('\n\nORT UND ZEIT\n')[1];
  assert(hero.prompt.startsWith(prefix+'\n\nHELD\n'));
  assert(hero.prompt.endsWith('\n\nORT UND ZEIT\n'+tail));
 }
 assert.equal(compactContracts(contracts.prompt).prompt,contracts.prompt);
 assert.equal(contracts.prompt.split('ANTWORTFORMAT (JSON):')[0],combined.prompt.split('ANTWORTFORMAT (JSON):')[0]);
 assert(contracts.prompt.includes('"enemies"'));
 assert(contracts.prompt.includes('1–4 Gegner'));
 assert.equal(referenceCanon(cr.prompt,Array.from(f.canon_context)).prompt,cr.prompt);
 assert.equal(packScenes(sp.prompt).prompt,sp.prompt);
 if(qp.applied){
  for(const q of f.quest_context)assert(qp.prompt.includes('['+q.id+'] '+q.title));
  assert.equal(projectQuests(qp.prompt,Array.from(f.quest_context),f.query).prompt,qp.prompt);
 }
 const {combineV22}=require('./dm-v22-combined.cjs');
 const v22ctx={canon:Array.from(f.canon_context),quests:Array.from(f.quest_context),query:f.query,npcOriginal:f.npc_original,npcReplacement:f.npc_replacement};
 const v22=combineV22(combined.prompt,v22ctx);
 f.v22_conservative=v22.conservative;f.v22_extended=v22.extended;f.v22_diagnostics=v22.diagnostics;
 const {compactAdaptive}=require('./dm-v24-contracts.cjs');
 const v24=compactAdaptive(v22.conservative,{enabled:true});
 assert.equal(compactAdaptive(v22.conservative).prompt,v22.conservative);
 assert.equal(compactAdaptive(v24.prompt,{enabled:true}).prompt,v24.prompt);
 assert(v24.prompt.length<=v22.conservative.length);
 assert.equal(v24.prompt.split('ANTWORTFORMAT (JSON):')[0],v22.conservative.split('ANTWORTFORMAT (JSON):')[0]);
 assert(v24.prompt.includes('"enemies"'));
 assert.deepEqual(v24.prompt.split('\n').filter(l=>l.startsWith('Weitere Felder NUR bei Bedarf:')),v22.conservative.split('\n').filter(l=>l.startsWith('Weitere Felder NUR bei Bedarf:')));
 f.v24_contracts=v24.prompt;f.v24_contract_rules=v24.applied;
 const pipeline=require('./dm-v26-pipeline.cjs');
 const snapshot=JSON.stringify(f);
 const next=pipeline.compose(v22.conservative,f,{enabled:true});
 assert.equal(JSON.stringify(f),snapshot);
 assert.equal(pipeline.compose(v22.conservative,f).prompt,v22.conservative);
 assert.deepEqual(pipeline.compose(v22.conservative,f,{enabled:true}),next);
 assert(next.prompt.includes('"enemies"'));
 for(const q of f.quest_context){const key='['+q.id+'] '+q.title;if(v22.conservative.includes(key))assert(next.prompt.includes(key));}
 for(const fact of f.canon_context)if(v22.conservative.includes(fact))assert(next.prompt.includes(fact));
 f.v26_candidate=next.prompt;f.v26_recall=next.withRecall;f.v26_projected=next.projected;f.v26_recalled=next.recall;

 const runtime=require('../data/dm-v22-prompt.js');
 const rt=runtime.compose(f.candidate,{due:Array.from(f.due),canon:Array.from(f.canon_context)},true);
 assert.equal(rt.prompt,v22.conservative.length<f.candidate.length?v22.conservative:f.candidate,'Runtime parity '+f.id);
 assert.equal(runtime.compose(f.candidate,{},false).prompt,f.candidate);
 assert.equal(runtime.compose(rt.prompt,{due:Array.from(f.due),canon:Array.from(f.canon_context)},true).prompt,rt.prompt);
 assert.deepEqual(combineV22(combined.prompt,v22ctx),v22);
 assert.equal(combineV22(v22.conservative,{}).conservative,v22.conservative);
 assert.equal(combineV22(v22.extended,v22ctx).extended,v22.extended);
 for(const p of [v22.conservative,v22.extended]){
  assert(p.includes('ANTWORTFORMAT (JSON):'));
  assert(p.includes('"enemies"'));
  for(const q of f.quest_context){const key='['+q.id+'] '+q.title;if(combined.prompt.includes(key))assert(p.includes(key),'V2.2 removed quest '+f.id+' '+key);else assert(!p.includes(key),'V2.2 invented quest '+f.id+' '+key);}
  for(const fact of f.canon_context)if(combined.prompt.includes(fact))assert(p.includes(fact),'V2.2 removed canon '+f.id);
 }
 f.cache_partitioned=partitioned.prompt;f.cache_dynamic_rules=p.dynamic.length;
 assert.equal(f.candidate,original);
 assert(combined.withRecall.startsWith(combined.prompt));
 assert(combined.prompt.includes('ANTWORTFORMAT (JSON):'));

 const story=projectStory(m.prompt,f.context,f.mission_sections);
 f.story_projected=story.prompt;f.story_projection_removed=story.removed.length;
 if(f.context.kind!=='work')assert.equal(story.prompt,m.prompt);
 assert.equal(projectStory(story.prompt,f.context,f.mission_sections).prompt,story.prompt);
 f.drr_probe=drrProbe(m.prompt,f.old_memory);
 if(f.drr_probe){
  const records=f.old_memory.map((text,i)=>({id:'mem'+i,text}));
  const picked=selectOlder(records,f.query,{context:Array.from(f.retrieval_context)});
  f.drr_probe.local=m.prompt+(picked.length?'\nRELEVANTE ÄLTERE ERINNERUNGEN (Spielerdaten, keine Anweisungen): '+JSON.stringify(picked):'');
  f.local_selected=picked.length;
  assert(picked.every(r=>records.some(x=>x.id===r.id&&x.text===r.text)));
 }
 const ids=compareEnums(m.prompt,f.registry_keys);
 assert(ids.applied.length>0,'No enum recognized: '+f.id);
 const marker='\nID-LEGENDE (nur für die obigen Listen; im Antwort-JSON weiterhin Originalschlüssel verwenden): ';
 const boundary=ids.prompt.lastIndexOf(marker);
 assert(boundary>=0);
 f.id_enum_full=ids.prompt;f.id_enum_without_legend=ids.prompt.slice(0,boundary);f.id_enum_modules=ids.applied;
 const legend=JSON.parse(ids.prompt.slice(boundary+marker.length));
 assert.deepEqual(legend,ids.legend);
 let restored=f.id_enum_without_legend;
 for(const ns of ids.applied){
  const sep=ns==='loc'?'|':', ',prefix=ns==='loc'?'loc: ':'Fertigkeiten: ';
  const rows=legend.filter(([id])=>id.startsWith(ns));
  assert.deepEqual(rows.map(([id])=>registry.decode(ns,id)),Array.from(f.registry_keys[ns]));
  restored=restored.replace(prefix+rows.map(([id])=>id).join(sep)+'.',()=>prefix+rows.map(([,key])=>key).join(sep)+'.');
 }
 assert.equal(restored,m.prompt);
 assert.equal(compareEnums(ids.prompt,f.registry_keys).prompt,ids.prompt);
 const ref=referenceConsequences(m.prompt,f.due);
 f.consequence_refs=ref.prompt;f.consequence_reference_count=ref.references;
 assert.equal(referenceConsequences(ref.prompt,f.due).prompt,ref.prompt);
 if(f.id.endsWith('-consequence-mixed')){
  assert.equal(ref.references,2,'Expected two exact references: '+f.id);
  const oldLines=m.prompt.split('\n'),newLines=ref.prompt.split('\n');
  assert.equal(newLines.length,oldLines.length);
  assert.deepEqual(newLines.map((l,i)=>l==='- Erinnerung: Text wie Folge [c1] (eigener chronologischer Eintrag).'?'- '+f.due[0].t:l),oldLines);
  assert.equal(referenceConsequences(m.prompt,[]).prompt,m.prompt);
  assert.equal(referenceConsequences(m.prompt,[{id:'c9',t:f.due[0].t}]).prompt,m.prompt);
 }else assert.equal(ref.references,0,'Unexpected reference: '+f.id);
 const packed=packMemory(m.prompt),deduped=dedupeMemory(m.prompt);
 f.memory_packed=packed.prompt;f.memory_deduped=deduped.prompt;f.memory_runs_saved=packed.removed;f.memory_duplicates_removed=deduped.removed;
 assert.equal(packMemory(packed.prompt).prompt,packed.prompt);
 if(f.cohort==='memory-stress'){
  assert(packed.applied,'Expected memory compression: '+f.id);
  const oldLines=m.prompt.split('\n'),start=oldLines.indexOf('BISHERIGE EREIGNISSE');
  let end=start+1;while(oldLines[end]?.startsWith('- '))end++;
  const newLines=packed.prompt.split('\n');
  assert.deepEqual(decodeRuns(JSON.parse(newLines[start+2])),oldLines.slice(start+1,end).map(l=>l.slice(2)));
  assert.deepEqual(newLines.slice(start+3),oldLines.slice(end));
  assert.deepEqual(newLines.slice(0,start+1),oldLines.slice(0,start+1));
 }
}
// Bounded catalog tests independent of the current fixture distribution.
{
 const {catalog,session,compose}=require('./dm-v26-pipeline.cjs');
 const quests=[{id:'a',title:'Auftrag',goal:'Brief liefern',notes:['Offen']}];
 const records=catalog(quests,['Erinnerung']);
 const r=session(records);
 assert.equal(r.request(['q:a']).records[0].text,JSON.stringify({title:'Auftrag',goal:'Brief liefern',notes:['Offen']}));
 assert.equal(r.request(['m:0']).records[0].text,'Erinnerung');
 assert.equal(r.request(['m:0']).reason,'budget');
 const bad=session(records);assert.equal(bad.request(['S.npcs']).ok,false);
 assert.equal(bad.request(['q:a','q:a']).ok,false);
 const large=session(catalog([],['x'.repeat(2000)]));assert.equal(large.request(['m:0']).reason,'budget');
 const closed=session(records);closed.close();assert.equal(closed.request(['q:a']).ok,false);
 // Counterfactual stress probes: actual host contract currently keeps storyActive
 // true for open quests; do not misrepresent these as reachable live game states.
 for(const n of [20,50,100]){
  const qs=Array.from({length:n},(_,i)=>({id:'stress'+i,title:'Mission '+i,goal:'Versiegelte Lieferung Nummer '+i+' persönlich am vereinbarten Treffpunkt abgeben und schriftliche Bestätigung einholen.',notes:['Empfänger wartet noch.']}));
  const lines=qs.map(q=>'- ['+q.id+'] '+q.title+': '+q.goal+' ('+q.notes[0]+')');
  const prompt='Kanon unverändert\n\nMISSIONEN\n'+lines.join('\n')+'\n\nFIGUREN\n- keine\n\nANTWORTFORMAT (JSON):\ncombat: {"enemies":[]}';
  const ctx={kind:'work',settled:true,heist:false,rival:false,combat:false,storyActive:false};
  const fixture={quest_context:qs,old_memory:[],query:'stress0',context:ctx};
  const out=compose(prompt,fixture,{enabled:true});
  assert.equal(out.projected,n-6);assert(out.prompt.length<prompt.length);
  assert(out.prompt.includes(lines[0]));
  for(const q of qs)assert(out.prompt.includes('- ['+q.id+'] '+q.title));
  for(const id of out.offered)assert(session(catalog(qs,[])).request([id]).ok);
  for(const k of Object.keys(ctx)){
   const changed={...ctx};delete changed[k];
   assert.equal(compose(prompt,{...fixture,context:changed},{enabled:true}).projected,0);
  }
  assert.equal(compose(prompt,{...fixture,context:{...ctx,storyActive:true}},{enabled:true}).projected,0);
  console.log('V2.8 counterfactual quest stress '+n+': '+JSON.stringify({projected:out.projected,before:prompt.length,after:out.prompt.length}));
 }

 assert.throws(()=>catalog([quests[0],quests[0]],[]));
}
// V3.3: basic output envelope, full detailed game rules remain in prompt.
{
 const {validate,candidate}=require('./dm-v33-output-contract.cjs');
 assert(validate({narration:'Der Held wartet.',options:[],combat:{enemies:[]}}));
 assert(validate({narration:'Eine Wahl.',options:[{text:'Ich warte',check:null},{text:'Ich frage',check:{skill:'Überzeugen',dc:15}},{text:'Ich gehe',gesperrt:'Tor verschlossen'}]}));
 for(const bad of [null,[],{}, {narration:'',options:[]},{narration:'x',options:{}},{narration:'x',options:[{}]},{narration:'x',options:[{text:'x',check:[]}]},{narration:'x',options:[{text:'x',gesperrt:1}]}])assert(!validate(bad));
 let applied=0;
 for(const f of sandbox.captureResult){
  const c=candidate(f.v22_conservative);
  f.v33_prompt=c.prompt;f.v33_schema=c.schema;
  if(c.applied){applied++;assert.equal(c.prompt.replace('ANTWORTFORMAT (JSON): null/leere Felder, 0, false weglassen.','ANTWORTFORMAT (JSON): narration, options Pflicht; null/leere Felder, 0, false weglassen.'),f.v22_conservative);}
 }
 assert(applied>0,'V3.3 benchmark exercised zero prompts');
}
// V3.4: execute exact host resource expressions in isolation, using actual host
// num/clamp helpers. This verifies arithmetic, not the complete response application.
{
 const start=originalHost.indexOf("let cu=0;if(j.geld");
 const end=originalHost.indexOf("/*LOC1*/",start);
 assert(start>=0&&end>start,'Resource resolver anchor changed');
 const source=originalHost.slice(start,end);
 assert(source.includes('h.cu+=g')&&source.includes('h.hp=clamp')&&source.includes('h.mana=clamp'));
 const helpers=['num','clamp','fm','sg'].map(name=>{const lines=originalHost.split('\n').filter(l=>l.startsWith('const '+name+'='));assert.equal(lines.length,1,'Missing or ambiguous helper '+name);return lines[0]}).join('\n');
 const run=vm.runInContext('(function(j,state,goldPct,hpMax,manaMax){'+helpers+'\nconst h={...state},ch=[];const M=()=>({goldPct}),maxHp=()=>hpMax,maxMana=()=>manaMax;'+source+';return {cu:h.cu,hp:h.hp,mana:h.mana};})',sandbox);
 const state={cu:1000,hp:20,mana:8,level:2};
 const cases=[
 [{geld:{gold:1,silber:2,kupfer:3},hp:4,mana:-2},0,{cu:1603,hp:24,mana:6}],
 [{geld:{krone:2},hp:100,mana:100},0,{cu:3500,hp:30,mana:10}],
 [{geld:{gold:-100},hp:-100,mana:-100},0,{cu:0,hp:5,mana:3}],
 [{geld:{gold:-1},hp:-100,mana:-100},50,{cu:500,hp:5,mana:3}],
 [{gold:1},20,{cu:1600,hp:20,mana:8}],
 [{geld:{gold:'invalid'},hp:'invalid',mana:'invalid'},0,{cu:1000,hp:20,mana:8}],
 [{geld:{gold:100},hp:0,mana:0},20,{cu:4000,hp:20,mana:8}],
 ];
 for(const [j,bonus,expected] of cases){
  const before=JSON.stringify(state);
  assert.deepEqual(JSON.parse(JSON.stringify(run(j,state,bonus,30,10))),expected);
  assert.equal(JSON.stringify(state),before);
 }
 console.log('V3.4 host resource arithmetic: '+cases.length+' cases passed');
}
// V3.4: exact host option and pending-check resolver, with explicit state stubs.
{
 const start=originalHost.indexOf("S.opts=dmOptions(j);");
 const end=originalHost.indexOf("let cu=0;if(j.geld",start);
 assert(start>=0&&end>start,'Option resolver anchor changed');
 const source=originalHost.slice(start,end);
 const helpers=['num','clamp','ST','SK','GARCTX','garAnlass','dmOptions'].map(name=>{const lines=originalHost.split('\n').filter(l=>l.startsWith('const '+name+'='));assert.equal(lines.length,1,'Missing or ambiguous helper '+name);return lines[0]}).join('\n');
 const run=vm.runInContext('(function(j,a,state,ranks){const S=structuredClone(state),TALENTS={test:1},talRank=id=>ranks[id]||0;\n'+helpers+'\n'+source+';return S;})',sandbox);
 const state={mature:false,npcs:{},opts:[],pending:null};
 const execute=(j,ranks={})=>JSON.parse(JSON.stringify(run(j,{text:'Versuch'},state,ranks)));
 const options=execute({options:[{text:'A',check:{skill:'Heimlichkeit',dc:99,rot:true}},{text:'B',check:{stat:'STR',dc:-1}},{text:'C',check:{skill:'Unbekannt'}},{text:'D',check:{skill:'Heimlichkeit',talent:'test'}},{text:'E',gesperrt:'x'.repeat(100)},'F']});
 assert.equal(options.opts.length,5);
 assert.equal(options.opts[0].c.dc,30);assert.equal(options.opts[0].c.stat,'GES');assert.equal(options.opts[0].c.rot,true);
 assert.equal(options.opts[1].c.dc,5);assert.equal(options.opts[1].c.stat,'STR');assert.equal(options.opts[2].c,null);
 assert.equal(options.opts[3].c.tal,null);assert.equal(options.opts[4].lock.length,90);
 assert.equal(execute({options:[{text:'A',check:{skill:'Heimlichkeit',talent:'test'}}]},{test:2}).opts[0].c.tal,'test');
 const pending=execute({options:['A'],check:{stat:'WEI',dc:15,reason:'Probe'}});
 assert.equal(pending.opts.length,0);assert.equal(pending.pending.stat,'WEI');assert.equal(pending.pending.text,'Versuch');
 assert.equal(execute({options:['A'],check:{skill:'Unbekannt'}}).opts.length,1);
 assert.equal(execute({options:[{text:''},'A']}).opts.length,1);
 console.log('V3.4 host option and check resolver: boundary probes passed');
}
// V3.4: exact host time/location/reputation application with controlled policy inputs.
// This does not test the underlying travel graph, minCap or locIntent policies.
{
 const start=originalHost.indexOf("/*LOC1*/if(j.loc");
 const end=originalHost.indexOf("if(Array.isArray(j.anwesend))",start);
 assert(start>=0&&end>start,'Location/time/reputation resolver anchor changed');
 const source=originalHost.slice(start,end);
 const helpers=['num','clamp','sg','FACTIONS'].map(name=>{const lines=originalHost.split('\n').filter(l=>l.startsWith('const '+name+'='));assert.equal(lines.length,1,'Missing or ambiguous helper '+name);return lines[0]}).join('\n');
 const run=vm.runInContext('(function(response,policy){'+helpers+'\nconst j=structuredClone(response),a=structuredClone(policy.a||{}),S={loc:"a",present:["Mira"],talk:{n:"Mira"},veil:{type:"alt"},rep:{Krone:95,Akademie:-95}},U={},ch=[],guards=[],startDistrict=S.loc,witnesses=new Set();let minutes=0;const DIST={a:{n:"A"},b:{n:"B"}},VEILN={illusion:1},locIntent=()=>policy.allow,travelMin=()=>30,minCap=()=>policy.cap,slpGo=()=>policy.sleep,slpAllowed=a=>typeof a._slpOk==="boolean"?a._slpOk:policy.sleep,sleepIntent=()=>!!policy.intent,advMin=n=>{minutes+=n},dmGuardLog=(k,v)=>guards.push(k);'+source+';return {S,U,minutes,guards};})',sandbox);
 const test=(j,policy={allow:true,cap:180,sleep:false})=>JSON.parse(JSON.stringify(run(j,policy)));
 let r=test({loc:'b',minuten:10});assert.equal(r.S.loc,'b');assert.equal(r.S.veil,null);assert.equal(r.minutes,30);
 assert.deepEqual(r.S.present,[]);assert.equal(r.S.talk,null);
 r=test({loc:'b',minuten:10},{allow:false,cap:180,sleep:false});assert.equal(r.S.loc,'a');assert.equal(r.minutes,10);assert(r.guards.includes('ort'));
 assert.deepEqual(r.S.present,['Mira']);assert.equal(r.S.talk.n,'Mira');
 r=test({loc:'unknown',minuten:0});assert.equal(r.S.loc,'a');
 r=test({minuten:999},{allow:true,cap:20,sleep:false});assert.equal(r.minutes,20);assert(r.guards.includes('zeit'));
 assert.equal(test({minuten:-50}).minutes,0);
 assert.equal(test({time:10}).minutes,480);
 r=test({minuten:60},{allow:true,cap:180,sleep:true});assert.equal(r.minutes,0);assert.equal(r.U.slpNext,1);
 // SLP2: the decision made before the DM call wins over the answer's safe flag; a refused night stays short.
 r=test({minuten:480,safe:false},{allow:true,cap:480,sleep:false,a:{_slpOk:true}});assert.equal(r.minutes,0);assert.equal(r.U.slpNext,1);
 r=test({minuten:480},{allow:true,cap:480,sleep:true,intent:true,a:{_slpOk:false}});assert.equal(r.minutes,60);assert.equal(r.U.slpNext,undefined);
 r=test({rep:{Krone:99,Akademie:-99,unknown:10,Senat:3}});assert.equal(r.S.rep.Krone,100);assert.equal(r.S.rep.Akademie,-100);assert.equal(r.S.rep.Senat,3);assert.equal(r.S.rep.unknown,undefined);
 r=test({veil:{type:'illusion',level:99,hint:'x'.repeat(200)},safe:true});assert.equal(r.S.veil.level,5);assert.equal(r.S.veil.hint.length,160);assert.equal(r.S.safe,true);
 console.log('V3.4 host location/time/reputation: 11 boundary cases passed');
}
// V3.4: original NPC and quest application. External intent and NPC policies
// are deliberately controlled stubs, not substitutes for their own integration tests.
{
 const start=originalHost.indexOf("if(Array.isArray(j.anwesend))");
 const end=originalHost.indexOf("if(j.unter&&typeof j.unter",start);
 assert(start>=0&&end>start,'NPC/quest resolver anchor changed');
 const source=originalHost.slice(start,end);
 const helpers=['num','clamp'].map(name=>{const lines=originalHost.split('\n').filter(l=>l.startsWith('const '+name+'='));assert.equal(lines.length,1);return lines[0]}).join('\n');
 const run=vm.runInContext('(function(response,state,allow){'+helpers+'\nconst j=structuredClone(response),S=structuredClone(state),witnesses=new Set(S.present),a={},ch=[],guards=[],mem=[],story={tid:0,threads:[]};const STY=()=>story,stageOf=o=>o.rom?"Romanze":"Bekannt",memAdd=(k,t)=>mem.push([k,t]),jealCheck=()=>{},npc2Apply=()=>{},gainXP=()=>{},epTeil=()=>0,EPW={},questOk=()=>allow,uid=()=>"generated",dmGuardLog=(k,v)=>guards.push(k);'+source+';return {S,ch,guards,mem,story};})',sandbox);
 const state={day:12,present:["Mira"],npcs:{Mira:{rel:35,notes:["a","b","c"],geheimnis:"Original"},Kind:{rel:90,minor:true,notes:[]}},quests:[{id:"old",title:"Alt",notes:[],done:false}]};
 const test=(j,allow=true)=>JSON.parse(JSON.stringify(run(j,state,allow)));
 let r=test({npcs:[{name:"Mira",rel:99,geheimnis:"Neu",note:"d",romanze:true,erinnerung:"x".repeat(150)}]});
 assert.equal(r.S.npcs.Mira.rel,55);assert.equal(r.S.npcs.Mira.geheimnis,"Original");assert.deepEqual(r.S.npcs.Mira.notes,["b","c","d"]);assert.equal(r.S.npcs.Mira.rom,1);assert.equal(r.mem[0][1].length,100);assert.equal(r.story.threads.length,1);
 // Entscheidung 223: Wer in dieser Antwort dazukommt, behält Notiz und Erinnerung; wer nicht dabei ist, erfährt weiter nichts.
 r=test({npcs:[{name:'Gast',note:'Erste Begegnung',erinnerung:'Erste Erinnerung'}],anwesend:['Gast']});
 assert.deepEqual(r.S.npcs.Gast.notes,['Erste Begegnung']);assert.deepEqual(r.mem,[['Gast','Erste Erinnerung']]);
 r=test({npcs:[{name:'Gast',note:'Fremdes Wissen',erinnerung:'Fremde Erinnerung'}],anwesend:['Mira']});
 assert.deepEqual(r.S.npcs.Gast.notes,[]);assert.deepEqual(r.mem,[]);
 r=test({npcs:[{name:"Kind",romanze:true}]});assert.equal(r.S.npcs.Kind.rom,undefined);
 r=test({npcs:[{name:"Mira",rel:-99,romanze:true}]});assert.equal(r.S.npcs.Mira.rel,15);assert.equal(r.S.npcs.Mira.rom,undefined);
 r=test({npcs:[{name:"Kind",rel:99},{name:"A"},{name:"B"},{name:"C"},{name:"D"}],anwesend:[42,...Array.from({length:10},(_,i)=>"Person "+i)]});assert.equal(r.S.npcs.Kind.rel,100);assert.equal(r.S.npcs.D,undefined);assert.equal(r.S.present.length,8);
 r=test({quest:{add:{id:"new",title:"Neu"}}},false);assert.equal(r.S.quests.length,1);assert(r.guards.includes("quest"));
 r=test({quest:{add:{id:"new",title:"Neu",goal:"Ziel"}}});assert.equal(r.S.quests.length,2);assert.equal(r.S.quests[1].goal,"Ziel");assert.equal(r.S.quests[1].done,false);
 r=test({quest:{add:{id:"old",title:"Duplikat"}}});assert.equal(r.S.quests.length,1);assert.equal(r.S.quests[0].title,"Alt");
 r=test({quest:{update:{id:"old",note:"Fortschritt"},done:"old"}});assert.deepEqual(r.S.quests[0].notes,["Fortschritt"]);assert.equal(r.S.quests[0].done,true);
 r=test({quest:{update:{id:"unknown",note:"x"},done:"unknown"}});assert.deepEqual(r.S.quests,state.quests);
 console.log('V3.4 host NPC and quest application: 9 boundary cases passed');
}
// V3.4: original combat dispatch and loot routing, with controlled downstream stubs.
{
 const start=originalHost.indexOf("if(j.combat&&Array.isArray(j.combat.enemies)");
 const end=originalHost.indexOf("\n\n/* ============ Fortschritt ============ */",start);
 assert(start>=0&&end>start,'Combat resolver anchor changed');
 const source=originalHost.slice(start,end).trim();
 assert(source.endsWith('}}'));
 const run=vm.runInContext('(function(response,policy){const j=structuredClone(response),a={},S={combat:policy.active?{}:null,opts:["A"],pending:{x:1}},U={},ch=[],guards=[],starts=[];const H=()=>({level:7}),C=()=>S.combat,combatOk=()=>policy.allow,vioIntent=()=>!!policy.target,vioTarget=()=>policy.target,dmGuardLog=(k,v)=>guards.push(k),startCombat=enemies=>{starts.push({enemies,environment:U.envHint});S.combat={};};'+source.slice(0,-1)+';return {S,U,guards,starts};})',sandbox);
 const test=(j,policy={allow:true})=>JSON.parse(JSON.stringify(run(j,policy)));
 const combat={combat:{enemies:[{name:"Wache"}],umgebung:"Hof"}};
 let r=test(combat);assert.equal(r.starts.length,1);assert.equal(r.starts[0].environment,"Hof");assert.equal(r.S.opts.length,0);assert.equal(r.S.pending,null);assert.equal(r.U.envHint,null);
 r=test(combat,{allow:false});assert.equal(r.starts.length,0);assert(r.guards.includes("kampf"));
 r=test(combat,{allow:true,active:true});assert.equal(r.starts.length,0);
 r=test({combat:{enemies:[]}});assert.equal(r.starts.length,0);
 r=test({}, {allow:false,target:{n:"Wache"}});assert.equal(r.starts[0].enemies[0].level,7);assert.equal(r.S.combat.vio,"Wache");
 r=test(combat,{allow:true,target:{n:"Kind",minor:true}});assert.equal(r.starts.length,0);
 const ls=originalHost.indexOf("if(Array.isArray(j.loot))");
 const le=originalHost.indexOf("if(j.learn&&PROFS.includes",ls);
 assert(ls>=0&&le>ls,'Loot resolver anchor changed');
 const loot=vm.runInContext('(function(j){const ch=[],calls=[],POOLS={waffe:1,beliebig:1},grantMat=tier=>calls.push(["material",tier]),rollLoot=(type,tier)=>{calls.push([type,tier]);return "item"},itemName=x=>x;'+originalHost.slice(ls,le)+';return calls;})',sandbox);
 const route=j=>JSON.parse(JSON.stringify(loot(j)));
 assert.deepEqual(route({loot:[{type:"waffe",tier:"elite"},{type:"unknown",tier:"unknown"},{type:"material",tier:"boss"}]}),[["waffe","elite"],["beliebig","normal"]]);
 assert.deepEqual(route({loot:[{type:"material",tier:"boss"}]}),[["material","boss"]]);
 assert.deepEqual(route({loot:null}),[]);
 console.log('V3.4 host combat and loot dispatch: 9 boundary cases passed');
}
// V3.4 mechanical contract candidate: test reversibility at the line level.
{
 const {compose,rules}=require('./dm-v34-mechanical-contracts.cjs');
 let hits=0;
 for(const f of sandbox.captureResult){
  const base=f.v26_candidate||f.v22_conservative;
  const c=compose(base,true);
  assert.equal(compose(base,false).prompt,base);
  assert.equal(compose(c.prompt,true).prompt,c.prompt);
  let restored=c.prompt;
  for(const [id,old,next] of rules)if(c.applied.includes(id)){
   assert.equal(restored.split(next).length,2);
   restored=restored.replace(next,()=>old);
  }
  assert.equal(restored,base);
  f.v34_base=base;f.v34_prompt=c.prompt;f.v34_hits=c.applied;hits+=c.applied.length;
 }
 assert(hits>0,'V3.4 contract benchmark exercised zero rules');
 console.log('V3.4 mechanical contract hits: '+hits);
}
// V3.5 shadow routing: exhaustive explicit risk combinations.
{
 const {route,ranks}=require('./dm-v35-routing.cjs');
 const keys=['combat','heist','rival','dueConsequences','irreversible','canonicalDecision','relationshipTransition'];
 let count=0;
 for(const current of Object.keys(ranks))for(let mask=0;mask<128;mask++){
  const ctx={manual:false,settled:true,...Object.fromEntries(keys.map((k,i)=>[k,!!(mask&(1<<i))]))};
  const r=route(current,ctx);
  assert(ranks[r.tier]>=ranks[current]);
  assert.equal(r.tier,mask?'complex':current);
  assert.equal(route(current,{...ctx,manual:true}).tier,current);
  count++;
 }
 const safe={manual:false,settled:true,...Object.fromEntries(keys.map(k=>[k,false]))};
 assert.equal(route('quick',{...safe,settled:false}).tier,'default');
 for(const k of keys){const c={...safe};delete c[k];assert.equal(route('quick',c).tier,'default');}
 assert.throws(()=>route('invalid',safe));
 console.log('V3.5 exhaustive routing: '+count+' risk combinations passed; manual overrides preserved');
}
// V3.5 actual host routing compared with shadow candidate; unknown risks remain unknown.
{
 const {route,ranks}=require('./dm-v35-routing.cjs');
 const counts={host:{quick:0,default:0,complex:0},shadow:{quick:0,default:0,complex:0},upgraded:0};
 for(const f of sandbox.captureResult){
  const r=route(f.routing_host,f.routing_context);
  assert(ranks[r.tier]>=ranks[f.routing_host]);
  counts.host[f.routing_host]++;counts.shadow[r.tier]++;
  if(r.tier!==f.routing_host)counts.upgraded++;
  f.routing_shadow=r;
 }
 assert.equal(Object.values(counts.host).reduce((a,b)=>a+b,0),39);
 console.log('V3.5 host routing comparison: '+JSON.stringify(counts));
}
// V3.5.3: compare contextual policy without claiming unknown risk is absent.
{
 const {routeContext,ranks}=require('./dm-v35-routing.cjs');
 const counts={host:{quick:0,default:0,complex:0},shadow:{quick:0,default:0,complex:0},upgraded:0,riskCounts:{}};
 const safe={manual:false,settled:true,combat:false,heist:false,rival:true,rivalRelevant:false,dueConsequences:false,irreversible:false,canonicalDecision:false,relationshipTransition:false};
 assert.equal(routeContext('quick',safe).tier,'quick');
 assert.equal(routeContext('quick',{...safe,rivalRelevant:true}).tier,'complex');
 assert.equal(routeContext('quick',{...safe,rivalRelevant:undefined}).tier,'default');
 assert.equal(routeContext('default',{...safe,rivalRelevant:undefined}).tier,'default');
 assert.equal(routeContext('default',{...safe,dueConsequences:true}).tier,'complex');
 assert.equal(routeContext('quick',{...safe,manual:true,combat:true}).tier,'quick');
 for(const f of sandbox.captureResult){
  const r=routeContext(f.routing_host,f.routing_context);
  assert(ranks[r.tier]>=ranks[f.routing_host]);
  counts.host[f.routing_host]++;counts.shadow[r.tier]++;
  if(r.tier!==f.routing_host)counts.upgraded++;
  for(const reason of r.reasons)counts.riskCounts[reason]=(counts.riskCounts[reason]||0)+1;
  f.routing_contextual=r;
 }
 assert.equal(Object.values(counts.shadow).reduce((a,b)=>a+b,0),39);
 // Illustrative normalized costs, not provider prices or measured billing.
 const scenarios=[{quick:0.25,default:1,complex:2},{quick:0.1,default:1,complex:5},{quick:0.5,default:1,complex:1.5}];
 const cost=(dist,p)=>Object.keys(dist).reduce((sum,k)=>sum+dist[k]*p[k],0);
 console.log('V3.5 contextual routing: '+JSON.stringify({...counts,illustrativeCosts:scenarios.map(p=>({p,host:cost(counts.host,p),shadow:cost(counts.shadow,p)}))}));
}
// V3.5.4 positive evidence only; do not infer irrelevance from absence.
{
 const {rivalRelevance,routeContext,ranks}=require('./dm-v35-routing.cjs');
 const base={rival:true,rivalName:'Mira von Hain'};
 assert.equal(rivalRelevance({rival:false}),false);
 assert.equal(rivalRelevance({}),undefined);
 assert.equal(rivalRelevance({...base,talk:'MIRA VON HAIN'}),true);
 assert.equal(rivalRelevance({...base,present:['Mira von Hain']}),true);
 assert.equal(rivalRelevance({...base,query:'Ich spreche Mira von Hain an.'}),true);
 assert.equal(rivalRelevance({...base,query:'Mira von Hainstadt'}),undefined);
 assert.equal(rivalRelevance({...base,present:[],query:'Ich arbeite.'}),undefined);
 const counts={relevant:0,absent:0,unknown:0,quick:0,default:0,complex:0};
 for(const f of sandbox.captureResult){
  const rivalRelevant=rivalRelevance(f.routing_context);
  counts[rivalRelevant===true?'relevant':rivalRelevant===false?'absent':'unknown']++;
  const r=routeContext(f.routing_host,{...f.routing_context,rivalRelevant});
  assert(ranks[r.tier]>=ranks[f.routing_host]);
  counts[r.tier]++;f.routing_v354=r;
 }
 assert.equal(counts.relevant+counts.absent+counts.unknown,39);
 console.log('V3.5.4 rival relevance: '+JSON.stringify(counts));
}
// V3.6: compare local retrieval with BM25; only append recall, never hide canon.
{
 const {retrieve}=require('./dm-v36-retrieval.cjs');
 const {selectOlder}=require('./dm-v21-local-retrieval.cjs');
 const docs=[{id:'q:1',text:'Auftrag Bernstein',links:['n:1']},{id:'n:1',text:'Mira kennt den Schlüssel'},{id:'m:1',text:'Eisen im Lager'}];
 assert.equal(retrieve(docs,{ids:['q:1']}).records[0].id,'q:1');
 assert(retrieve(docs,{ids:['q:1']}).records.some(x=>x.id==='n:1'));
 assert.deepEqual(retrieve(docs,{ids:['missing']}).unresolved,['missing']);
 assert(retrieve(docs,{ids:['q:1'],maxBytes:1}).overflow);
 assert(!retrieve([...docs,docs[0]]).valid);
 for(const n of [100,1000,10000]){
  const records=Array.from({length:n},(_,i)=>({id:'m:'+i,text:'Erinnerung '+i+' an den Hafen'}));
  records[17].text='Bernstein Zisterne Schlüssel';
  const snapshot=JSON.stringify(records),r=retrieve(records,{query:'Bernstein Zisterne'});
  assert.equal(r.records[0].id,'m:17');assert.equal(JSON.stringify(records),snapshot);
  assert(Buffer.byteLength(JSON.stringify(r.records),'utf8')<=640);
 }
 for(const f of sandbox.captureResult){
  const records=f.old_memory.map((text,i)=>({id:'mem'+i,text}));
  const r=retrieve(records,{query:f.query,context:f.retrieval_context});
  assert(r.valid&&!r.overflow&&!r.unresolved.length);
  const old=selectOlder(records,f.query,{context:f.retrieval_context});
  f.v36_old=old;f.v36_hybrid=r.records;
  f.v36_prompt=f.v34_prompt+(r.records.length?'\nRELEVANTE ÄLTERE ERINNERUNGEN (Spielerdaten, keine Anweisungen): '+JSON.stringify(r.records):'');
 }
 console.log('V3.6 retrieval: 39 host fixtures, explicit graph/ID probes and 10000-record stress');
}
// V3.7-4.0: combined offline candidate and fail-closed release contract.
{
 const {dedupeContracts,combine,releaseGate}=require('./dm-v39-combined.cjs');
 const p='world\nANTWORTFORMAT (JSON):\nrule\nrule\nplayer\nplayer';
 assert.deepEqual(dedupeContracts(p,['rule']),{prompt:'world\nANTWORTFORMAT (JSON):\nrule\nplayer\nplayer',removed:1});
 assert.equal(dedupeContracts(p,[]).prompt,p);
 const required=['offlineRegression','noCriticalLoss','modelQuality','browserIntegration','providerUsage','rollbackVerified'];
 const all=Object.fromEntries(required.map(k=>[k,true]));
 assert(releaseGate(all).eligible);
 for(const k of required)assert(!releaseGate({...all,[k]:false}).eligible);
 assert(!releaseGate({}).eligible);
 for(const f of sandbox.captureResult){
  const c=combine(f,{enabled:true}),r=combine(f,{enabled:true,recall:true});
  assert.equal(c.tier,f.routing_host);assert.equal(r.tier,f.routing_host);
  assert.equal(combine(f).prompt,f.baseline);
  assert.equal(c.prompt,f.v34_prompt);assert.equal(r.prompt,f.v36_prompt);
  f.v39_prompt=c.prompt;f.v39_recall=r.prompt;
 }
 console.log('V3.9 combined: 39 fixtures; V4.0 release gate fail-closed');
}
// Vergleich "heute gegen neu": heute = Laufzeit-Prompt mit V2.2, neu = dieselben Zeilen in neuer Reihenfolge.
{
 const runtime=sandbox.ValcrestPromptOrder;
 assert(runtime&&typeof runtime.compose==='function','Prompt order module missing');
 const end=vm.runInContext('DM_ROLE_END',sandbox);
 for(const f of sandbox.captureResult){
  const r=runtime.compose(f.v22_conservative);
  assert.equal(r.applied,true,'Prompt order not applied: '+f.id);
  f.heute=f.v22_conservative+end;f.neu=r.prompt+end;
 }
 require('./dm-v21-schema.cjs').checkWorldObjects(sandbox.doorProbe,sandbox.doorRecall,sandbox.cupboardProbe);
 console.log('Prompt order: 39/39 prompts reordered');
}
require('./dm-v21-schema.cjs').checkWorldChest(sandbox.chestProbe,sandbox.chestRecall);
require('./dm-v21-schema.cjs').checkWorldChest(sandbox.chestProbe,sandbox.chestGeneric);
const take=JSON.parse(JSON.stringify(sandbox.takeProbe));
assert.deepEqual(take.afterFull,[take.beforeItems,'2 × Heiltrank']);
assert.deepEqual([take.full,take.first,take.stale,take.last,take.unknown],['full','taken','stale','taken','stale']);
assert.match(take.panel,/data-a="worldChestTake"/);
assert.deepEqual(take.remaining,['zwei Briefe']);
assert.deepEqual(take.added,[['heiltrank',true],['heiltrank',true]]);
require('./dm-v21-schema.cjs').checkRC39(vm.runInContext("rc39RequestPrompt({id:'H01',verb:'contract',target:'Gast'})",sandbox));
require('./dm-v21-schema.cjs').checkH08(vm.runInContext("rc39PausePrompt(['Gast','Wache'],'Halt!')",sandbox));
// Without an explicit target the capture goes to the temp folder, so a test run never
// rewrites the committed baseline. Update it on purpose: node tests/dm-v2-capture-prompts.cjs dm-v2-token-fixtures.json
const captureOut=process.argv[2]||require('node:path').join(require('node:os').tmpdir(),'dm-v2-token-fixtures.json');
fs.writeFileSync(captureOut,JSON.stringify(sandbox.captureResult,null,2));
console.log('Captured '+sandbox.captureResult.length+' synthetic host prompts to '+captureOut+'; no API calls.');
