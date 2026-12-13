const assert=require('node:assert/strict');
const fs=require('node:fs');
const {inspect,create}=require('../data/dm-v2-shadow.js');
const base={narration:'Du siehst dich um.',options:[],safe:false};
assert.deepEqual(inspect(base,{}),[]);
assert.deepEqual(inspect(null,{}),['format']);
const cases=[
 [{...base,geld:{kupfer:2}},{kind:'work'},'work_payment_review'],
 [{...base,combat:{}},{kind:'combatEnd'},'post_combat_review'],
 [{...base,szene_abgeschlossen:'a'},{},'scene_completion_review'],
 [{...base,npcs:[{name:'Meister Brann'}]},{npcs:['Brann']},'npc_alias_review'],
 [{...base,npcs:[{name:'Brann'},{name:'brann'}]},{npcs:['Brann']},'npc_duplicate'],
 [{...base,npcs:[{name:'Neue Figur'}]},{npcs:['Brann']},'npc_new_review'],
 [{...base,check:{}},{kind:'free',spellCount:0,mana:0},'zero_magic_check_review'],
 [{...base,loot:[{}]},{},'indirect_effect_review'],
 [{...base,gold:1,time:1},{},'legacy_gold'],
 [{narration:'Du wartest.'},{},'safe_omission']
];
const m=create();
for(const [r,c,flag] of cases){
 const before=JSON.stringify([r,c]);assert(m.observe(r,c).includes(flag));assert.equal(JSON.stringify([r,c]),before);
}
assert.equal(m.summary().count,cases.length);const summary=m.summary();summary.totals.fake=10;assert(!m.summary().totals.fake);
m.reset();assert.equal(m.summary().count,0);
const html=require('./helpers/game-source.cjs').html();
assert.equal((html.match(/<script\b[^>]*\bsrc="data\/dm-v2-shadow\.js"[^>]*><\/script>/g)||[]).length,1);
assert.equal(html.split('let j=res.j;dmV2ShadowObserve(j,a);').length,2);
assert(html.includes("localStorage.getItem('valcrest.dmV2.shadow')!=='1'"));
console.log('Shadow diagnostics unit tests and static wiring assertions passed. No live engine replay or model calls.');

assert(/async function dm\(a\)\{if\(U\.busy\)return;.{0,400}?U\.busy=true;try\{await srtEnsure\(\)\}/.test(html),'dm busy guard before the first await');
assert(html.includes('if(S!==dmRun||persistInit().revision!==dmRev)'));
const effectInput=html.includes('function dmChestEffects(')?'dmChestEffects(a,chest,j)':'j';
const storeChest='dmWorldChestStore(chest,j.truheninhalt)';
const storeObject=html.includes('function dmDoorRecord(')
 ? `{if(chest.kind==='tür')dmDoorRecord(chest,a,j.tuerzustand);else ${storeChest}}`
 : storeChest+';';
const guarded=`tx(a._eid||(a._eid='dm:'+rid()),{response:j,action:a.kind||null},()=>{
 const chest=finaleKey||res.warn?null:dmWorldChestOpen(a);
 applyEffects(${effectInput},e,a);
 if(chest&&dmWorldChestTarget(a)?.id===chest.id)${storeObject}
 if(finaleKey){e.combatFinaleId=finaleKey;delete e.combatFinalePending;delete S.combat2PendingFinale;}
},{rev:dmRev})`;
const compactSource=text=>text.replace(/\s+/g,'');
assert(compactSource(html).includes(compactSource(guarded)),
 'applyEffects and chest updates inside the revision-guarded transaction');
const vm=require('node:vm');
const start=html.indexOf('const SCHEMA=2,LEDMAX=200;');
const end=html.indexOf('// UI-Ereignis:',start);
assert(start>=0&&end>start);
const sandbox={S:{hero:{},log:[],coins:10},U:{},localStorage:{getItem(){return null},setItem(){}}};
vm.createContext(sandbox);
vm.runInContext(html.slice(start,end),sandbox);
function run(code){return vm.runInContext(code,sandbox)}
assert.equal(run("tx('dm:1',{response:{narration:'a',geld:2}},()=>{S.coins+=2},{rev:0}).status"),'ok');
assert.equal(run("tx('dm:1',{response:{narration:'a',geld:2}},()=>{S.coins+=2},{rev:0}).status"),'retry');
assert.equal(run("tx('dm:1',{response:{narration:'a',geld:3}},()=>{S.coins+=3},{rev:0}).status"),'conflict');
assert.equal(run("tx('dm:2',{},()=>{S.coins+=9},{rev:0}).status"),'stale');
assert.equal(run("tx('dm:3',{},()=>{S.coins+=9;throw Error('test')},{rev:1}).status"),'rollback');
assert.equal(run('S.coins'),12);
assert.equal(run('S.persist.revision'),1);
console.log('Actual host transaction function: replay, conflict, stale revision, rollback passed.');

const sip=require('../data/dm-v2-sip.js');
const brann={Brann:{rel:20}};
assert.deepEqual(sip.reconcile([{name:'Meister Brann',rel:2}],brann),[{name:'Brann',rel:2}]);
assert.deepEqual(sip.reconcile([{name:'brann'}],brann),[{name:'Brann'}]);
assert.deepEqual(sip.reconcile([{name:'Brann'},{name:'Meister Brann'}],brann),[]);
assert.deepEqual(sip.reconcile([{name:'MEISTER BRANN'}],{Brann:{},'Meister Brann':{}}),[]);
assert.deepEqual(sip.reconcile([{name:'__proto__'},{name:'constructor'},{name:'prototype'}],{}),[]);
assert.deepEqual(sip.reconcile([{name:'Neue Figur'}],brann),[{name:'Neue Figur'}]);
assert.deepEqual(brann,{Brann:{rel:20}});
assert(html.includes('ValcrestSIP.reconcile(j.npcs,S.npcs)'));
console.log('SIP regression passed.');

const kog=require('../data/dm-v2-kog.js');
const promise={id:'f1',art:'versprechen',day:1,last:0,t:'Brann verspricht einen Schlüssel'};
const ordinary=Array.from({length:50},(_,i)=>({id:'o'+i,art:'faden',day:2,last:i+1,t:'Ereignis'}));
const rows=[promise,...ordinary];const before=JSON.stringify(rows);
assert.equal(kog.retain(rows,2).length,30);
assert(kog.retain(rows,2).includes(promise));
assert(kog.visible(rows).includes(promise));
assert.equal(kog.visible(rows).length,12);
assert.equal(kog.pick(rows)[0],promise);
assert.equal(kog.pick(rows)[1],ordinary[0]);
assert.equal(JSON.stringify(rows),before);
const many=Array.from({length:40},(_,i)=>({id:'p'+i,art:'versprechen',day:1,last:i}));
assert.equal(kog.retain(many,2).length,40);
assert.equal(kog.visible(many).length,12);
assert(!kog.retain([{...promise,done:1}],20).length);
assert(!kog.visible([{...promise,done:1}]).length);
assert(html.includes('ValcrestKOG.retain(st.threads,S.day)'));
assert(html.includes('ValcrestKOG.visible(open)'));
assert(html.includes('ValcrestKOG.pick(STY().threads)'));
console.log('KOG regression: retention, overflow, prompt cap, rotation, completed threads and wiring passed.');

const sbr=require('../data/dm-v2-sbr.js');
const paidWork={kind:'work',_sbr:{kind:'work',paid:300}};
const paidCast={kind:'free',_sbr:{kind:'cast',resource:'mana',cost:3}};
const jWork={narration:'Lohn erhalten',geld:{silber:6},gold:1};
assert.deepEqual(sbr.filter(jWork,paidWork).response,{narration:'Lohn erhalten'});
assert.deepEqual(jWork,{narration:'Lohn erhalten',geld:{silber:6},gold:1});
assert.deepEqual(sbr.filter({geld:{kupfer:-5}},paidWork).response,{geld:{kupfer:-5}});
assert.deepEqual(sbr.filter({mana:-3,hp:-2},paidCast).response,{hp:-2});
assert.deepEqual(sbr.filter({mana:2},paidCast).response,{mana:2});
assert.deepEqual(sbr.filter({mana:-3},{kind:'free',text:'Kosten bereits bezahlt'}).response,{mana:-3});
assert.deepEqual(sbr.filter({gold:1},{kind:'free',_sbr:{kind:'work'}}).response,{gold:1});
assert(sbr.rules(paidWork).includes('bereits verbucht'));
assert(sbr.rules(paidCast).includes('wurde bezahlt'));
assert(html.includes('ValcrestSBR.filter(j,a)'));
assert(html.includes("ValcrestSBR.rules(a)"));
assert(html.includes("_sbr:{kind:'work',paid:g}"));
assert(html.includes("_sbr:{kind:'cast',resource:st.hpCost?'hp':'mana'"));
console.log('SBR settled-action checks passed.');

// SBR currency precedence and zero-cost regression
assert.deepEqual(sbr.filter({geld:{silber:1,kupfer:-60}},paidWork).response,{geld:{silber:1,kupfer:-60}});
assert.deepEqual(sbr.filter({geld:{kupfer:-5},gold:1},paidWork).response,{geld:{kupfer:-5},gold:1});
assert.deepEqual(sbr.filter({mana:-2},{kind:'free',_sbr:{kind:'cast',resource:'mana',cost:0}}).response,{mana:-2});
const ncl=require('../data/dm-v2-ncl.js');
const world={quests:[{id:'q1',done:false},{id:'q2',done:true}],present:['der Lauscher'],npcs:{Brann:{}},scene:{anw:[{wer:'der Bote'}]},kanon:['Der Lauscher kennt den Schlüssel.']};
const snapshot=JSON.stringify(world);
const reward={echoSlot:true,quest:{done:'q1'}};
assert.equal(ncl.inspect(reward,world).echoQuest,'q1');
assert.equal(ncl.completed('q1',world.quests),false);
assert.equal(ncl.completed('q1',[{id:'q1',done:true}]),true);
for(const id of ['q2','missing',null])assert(!ncl.inspect({echoSlot:true,quest:{done:id}},world).response.echoSlot);
assert(!ncl.inspect(reward,{quests:[{id:'q1',done:false},{id:'q1',done:true}]}).response.echoSlot);
assert.deepEqual(ncl.inspect({enthuellt:{alt:'der Lauscher',neu:'Marek'}},world).response.enthuellt,{alt:'der Lauscher',neu:'Marek'});
assert(!ncl.inspect({enthuellt:{alt:'der Unbekannte',neu:'Marek'}},world).response.enthuellt);
assert(!ncl.inspect({enthuellt:{alt:'Brann',neu:'Brann'}},world).response.enthuellt);
assert(!ncl.inspect({enthuellt:{alt:'Brann',neu:'Marek'}},{...world,kanon:['Brann ist in Wahrheit Alrik.']}).response.enthuellt);
assert.deepEqual(ncl.inspect({kanon:['Fakt',{},'x'.repeat(141)]},world).response.kanon,['Fakt']);
assert.equal(JSON.stringify(world),snapshot);
assert(html.includes('ValcrestNCL.inspect(j,S)'));
assert(html.includes('ValcrestNCL.completed(nclEchoQuest,S.quests)'));
assert(!html.includes('.map(k=>k.split(a).join(n))'));
console.log('NCL structural canon and new-quest transition regression passed.');

const drr=require('../data/dm-v2-drr.js');
const session=drr.create([{id:'mem0',text:'Ein öffentlicher Fakt'},{id:'mem1',text:'Ein zweiter Fakt'},{id:'secret',text:'PRIVATE'}]);
assert.equal(session.request(['mem0']).ok,true);
assert.equal(session.request(['secret']).ok,false);
assert.equal(session.request(['mem1']).ok,false);
assert.equal(session.summary().calls,2);
assert.equal(session.summary().count,1);
const dup=drr.create([{id:'mem0',text:'a'}]);
assert(dup.request(['mem0']).ok);
assert(!dup.request(['mem0']).ok);
const large=drr.create([{id:'mem0',text:'€'.repeat(240)}]);
assert(!large.request(['mem0']).ok);
assert.equal(large.summary().bytes,0);
const done=drr.create([{id:'mem0',text:'a'}]);done.close();
assert(!done.request(['mem0']).ok);
assert.equal(done.summary().calls,0);
const drrMany=drr.create(Array.from({length:5},(_,i)=>({id:'mem'+i,text:'a'})));
assert(drrMany.request(['mem0','mem1','mem2']).ok);
assert(!drrMany.request(['mem3','mem4']).ok);
assert.equal(drrMany.summary().count,3);
assert(html.includes("localStorage.getItem('valcrest.dmV2.drr')==='1'"));
assert(html.includes("const old=(S.memory||[]).slice(0,-10).slice(-20)"));
assert(html.includes('if(drr&&t<2&&j&&Object.keys(j).length===1'));
console.log('DRR cumulative budget and allowlist regression passed.');

const promptV2=require('../data/dm-v2-prompt.js');
const fixture=promptV2.old+'\n- "echoSlot": true nur als sehr seltene Belohnung nach einer großen Mission mit Seelenritual.\nHELD\nTest\n';
const fullPrompt=promptV2.compose(fixture,'Kosten bezahlt',ncl.rules,false);
const shortPrompt=promptV2.compose(fixture,'Kosten bezahlt',ncl.rules,true);
assert(html.includes(promptV2.old));
assert(!fullPrompt.optimized);
assert(shortPrompt.optimized);
assert(shortPrompt.prompt.length<fullPrompt.prompt.length);
assert(shortPrompt.prompt.includes('HELD\nTest'));
assert(shortPrompt.prompt.includes('Kosten bezahlt'));
assert(shortPrompt.prompt.includes('tatsächlich neu erfüllter großer Mission'));
assert(!promptV2.compose('Unbekannter Prompt','',ncl.rules,true).optimized);
assert(!promptV2.compose(fixture+fixture,'',ncl.rules,true).optimized);
assert(!promptV2.compose(fixture,'','',true).optimized);
const noEchoField=promptV2.compose(promptV2.old+'\nHELD\nTest','',''+ncl.rules,true);
assert(noEchoField.optimized);
assert(noEchoField.prompt.includes('echoSlot nur bei tatsächlich neu erfüllter großer Mission mit Seelenritual.'));
const extendedNCL=ncl.rules+' Zusätzliche unverzichtbare Regel.';
const unknownNCL=promptV2.compose(fixture,'',extendedNCL,true);
assert(!unknownNCL.optimized);assert(unknownNCL.prompt.includes(extendedNCL));

// 08.12.2026: prompt optimization (V2 compose with V2.2 wording) is always on; V4.0 stays behind its own flag.
assert(html.includes("opt=true;"));assert(html.includes("localStorage.getItem('valcrest.dmV40.prompt')==='1'"));
console.log('Prompt fixture lengths: full='+fullPrompt.prompt.length+', candidate='+shortPrompt.prompt.length+' (UTF-16 characters, not tokens).');

const usageV2=require('../data/dm-v2-usage.js');
let u=usageV2.merge({}, {message:{usage:{input_tokens:100,cache_read_input_tokens:20,cache_creation_input_tokens:10,output_tokens:1}}},'claude');
u=usageV2.merge(u,{usage:{output_tokens:40}},'claude');
assert.deepEqual(u,{input:100,output:40,cacheRead:20,cacheWrite:10});
const usageLedger=usageV2.create(),turn=usageLedger.beginTurn();
usageLedger.record({turn,kind:'claude',provider:'claude',model:'test',usage:u,status:'ok'});
const chatUsage=usageV2.merge({}, {usage:{prompt_tokens:200,completion_tokens:60,total_tokens:260,completion_tokens_details:{reasoning_tokens:20}}},'chat');
usageLedger.record({turn,kind:'chat',provider:'openai',model:'test',usage:chatUsage,status:'ok'});
const gemUsage=usageV2.merge({}, {usageMetadata:{promptTokenCount:100,candidatesTokenCount:20,thoughtsTokenCount:30,totalTokenCount:150}},'gem');
usageLedger.record({turn,kind:'gem',provider:'gem',model:'test',usage:gemUsage,status:'ok'});
usageLedger.record({turn,kind:'chat',provider:'openai',model:'test',usage:{},status:'error'});
const us=usageLedger.summary();
assert.equal(us.attempts,4);
assert.equal(us.measured,3);
assert.equal(us.unknown,1);
assert.equal(us.input,430);
assert.equal(us.output,150);
assert.equal(us.total,580);
assert.equal(us.rows[1].reasoning,20);
assert.equal(us.rows[3].total,null);
assert(html.includes('observeUsage(j)'));
assert(html.includes('body.stream_options={include_usage:true}'));
assert(html.includes('sample(pr,{usageTurn,'));
assert(html.includes('dmUsage.record({turn:usageTurn'));
console.log('Provider usage normalization and integration markers passed.');
// Compile every inline JS block without executing browser code.
for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
 if(/\bsrc\s*=/.test(match[1])||/type=["']application\//.test(match[1]))continue;
 new vm.Script(match[2],{filename:'inline-host.js'});
}
console.log('Inline host JavaScript syntax checked.');

 // Persistence regression: no provider calls.
 const memoryStorage={value:null,getItem(){return this.value},setItem(k,v){this.value=v}};
 let durable=usageV2.create({storage:memoryStorage});
 const firstTurn=durable.beginTurn();
 for(let i=0;i<501;i++)durable.record({turn:firstTurn,kind:'chat',provider:'test',model:'fixture',status:'ok',usage:{input:10,output:2},prompt:'NEVER_STORE_THIS',apiKey:'NEVER_STORE_KEY'});
 durable=usageV2.create({storage:memoryStorage});
 assert.equal(durable.summary().attempts,500);
 assert.equal(durable.summary().lifetime.attempts,501);
 assert.equal(durable.summary().lifetime.total,6012);
 assert.equal(durable.beginTurn(),firstTurn+1);
 assert(!memoryStorage.value.includes('NEVER_STORE'));
 durable.record({status:'error',usage:{}});
 assert.equal(durable.summary().lifetime.unknown,1);
 durable.reset();
 assert.equal(usageV2.create({storage:memoryStorage}).summary().lifetime.attempts,0);
 const broken=usageV2.create({storage:{getItem(){return '{'},setItem(){throw Error('quota')}}});
 broken.beginTurn();
 assert.equal(broken.summary().persistence,'error');
 assert.equal(usageV2.create({storage:null}).summary().persistence,'unavailable');
 console.log('Usage persistence, retention, privacy and failure regression passed.');
