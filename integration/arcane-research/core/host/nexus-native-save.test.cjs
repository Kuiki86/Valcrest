'use strict';
// Real native game, existing tx/ledger/save and isolated grant/material ports.
// No fake wallet or second save; only RNG and generated request IDs are fixed.
const test=require('node:test'),A=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'../../../..');
const {createNativeNexusHost}=require('../../../spellcraft/ports/native-nexus-host');
const Model=require('../nexus2/model'),Approved=require('./nexus-approved-catalog.cjs');
function setup({roll=50,random=()=>0,known=[],origin='gosse'}={}){
 const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};
 globalThis.ValcrestSpellcraftNativePrimitives=require(path.join(root,'data/spellcraft-native-primitives.js'));
 const g=require(path.join(root,'tests/helpers/host.cjs')).load(['newGame','persistInit','persistValid','tx','spellcraftNativeNexusPorts','saveOriginal:save','flush','loadSave','SUBJ','coreXP','ACAD','FUSION','CORES','FORB','FUSPRICE','spellcraftCompleteClassicResearch','spellcraftLearnPublicPersonalCore'],{storage});
 g.newGame({name:'Test',gender:'m',origin,st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});g.persistInit();g.U().slot=3;g.U().screen='game';g.U().view='story';
 const s=g.S();s.combat=null;s.loc='arkanum';s.scene={loc:s.loc,ort:'Zauberwerkstatt'};s.min=720;s.present=[g.SUBJ.bann[1]];
 if(s.hero.origin!=='novize')s.hero.multi=[{o:'novize',i:0}]; // decision 101: only mages use the Nexus
 s.hero.cores=[...known];s.hero.coreXp={};s.spells=[];Object.assign(s.hero.mats,{staub:30,ess_bindung:10,tinte:10,arkankristall:10});
 const p=g.spellcraftNativeNexusPorts();let calls=0,next=0;
 const host=()=>createNativeNexusHost({enabled:true,game:{...p.game,save:g.saveOriginal},openIsolated:p.openIsolated,randomInt:max=>calls++===0?roll:random(max),newId:()=>('nexus-order-'+(++next))});
 return {g,s,api:host(),host};
}
let sequence=0;
const request=(s,view,extra={})=>({requestId:'nexus-test-'+(++sequence),expectedRunId:s.persist.run_id,expectedSaveRevision:s.persist.revision,orderId:view?.order?.id,...extra});
function place(api,s,k,v){const view=api.read();return api.placement(request(s,view,{taskIndex:view.puzzle.index,change:{kind:'place',key:k,aspect:v}}));}
function solve(api,s){
 const v=api.read(),o=s.spellcraft.nexus.order,i=v.puzzle.index,t=o.tasks[i];
 const p=o.target?Approved.puzzle(o.target.id,o.target.revision,i,t.seed):Model.generate(t.type,t.tier,t.seed);
 const a=Model.solve(p).solutions[0];
 for(const [k,v] of Object.entries(a))if(t.answer[k]!==v)A.equal(place(api,s,k,v).status,'ok');
 return api.check(request(s,api.read(),{taskIndex:i,answer:{fake:true}}));
}
test('real save: empty fusion pool -> exactly three puzzles, native material losses, no double reward, persisted day',async()=>{
 const {g,s,api,host}=setup(),v=api.draw(request(s));A.equal(v.order.category,'fusion');A.equal(v.puzzle.count,3);
 A.throws(()=>api.draw(request(s)),/NEXUS_DAILY_GATE/);
 const first=v.puzzle,correct=Model.solve(Model.generate(first.board.type,first.board.tier,first.board.seed)).solutions[0],k=Object.keys(correct)[0];
 A.equal(api.check(request(s,v,{taskIndex:0,answer:correct})).status,'incorrect');
 const dust=s.hero.mats.staub;A.equal(place(api,s,k,correct[k]).status,'ok');A.equal(s.hero.mats.staub,dust-1);
 A.equal(place(api,s,k,correct[k]).status,'unchanged');A.equal(s.hero.mats.staub,dust-1);
 A.equal(api.placement(request(s,api.read(),{taskIndex:0,change:{kind:'undo'}})).status,'ok');A.equal(s.hero.mats.staub,dust-1);
 A.equal(host().read().puzzle.count,3);A.equal(s.spellcraft.nexus.order.tasks[0].extraPaid,true);
 const xp=s.hero.xp,lv=s.hero.level;for(let i=0;i<3;i++)A.equal(solve(api,s).status,'correct');
 A.equal(api.read().order.reward.characterXpBase,50);A.ok(s.hero.xp>xp||s.hero.level>lv);
 A.throws(()=>api.check(request(s,api.read(),{taskIndex:2})));A.throws(()=>api.draw(request(s)),/NEXUS_DAILY_GATE/);
 await g.flush();const saved=JSON.parse(await g.loadSave(3));A.equal(saved.spellcraft.nexus.order.reason,'fallback');A.deepEqual(saved.hero.mats,s.hero.mats);
});
test('tier III first placement is charged atomically; insufficient material, invalid placement, reset and abort never refund',()=>{
 const {s,api}=setup({random:max=>max===3?2:0});let v=api.draw(request(s));A.equal(v.puzzle.board.tier,3);
 const a=Model.solve(Model.generate(0,3,0)).solutions[0],k=Object.keys(a)[0],dust=s.hero.mats.staub;
 s.hero.mats.ess_bindung=0;A.equal(place(api,s,k,a[k]).status,'insufficient');A.equal(s.hero.mats.staub,dust);
 s.hero.mats.ess_bindung=1;A.equal(place(api,s,k,a[k]).status,'ok');A.equal(s.hero.mats.ess_bindung,0);A.equal(s.hero.mats.staub,dust-1);
 A.equal(api.placement(request(s,api.read(),{taskIndex:0,change:{kind:'reset'}})).status,'ok');
 A.equal(place(api,s,k,a[k]).status,'ok');A.equal(s.hero.mats.staub,dust-2);
 s.day++;A.equal(api.read().drawStatus,'previous-order-open');api.abort(request(s,api.read()));A.equal(api.read().drawStatus,'not-a-later-day');A.equal(s.hero.mats.ess_bindung,0);s.day++;A.equal(api.read().drawStatus,'available');
});
test('native mastery gain ends at its own core limit (core 255, native fusion 150, decision 93) and does not change cast uses; empty mastery pool is fallback',()=>{
 const {s,g,api}=setup({roll:70,known:['funke']});s.hero.coreXp.funke=254;
 const v=api.draw(request(s));A.equal(v.order.reward.coreXp,1);A.equal(g.coreXP('funke'),255);A.equal(s.spells.length,0);A.equal(v.order.stage,'closed');
 const id=Object.keys(g.FUSION)[0],fused=setup({roll:70,known:[id]});fused.s.hero.coreXp[id]=149;A.equal(fused.api.draw(request(fused.s)).order.reward.coreXp,1);A.equal(fused.g.coreXP(id),150);
 const full=setup({roll:70,known:[id]});full.s.hero.coreXp[id]=150;A.equal(full.api.draw(request(full.s)).puzzle.count,3);
 const empty=setup({roll:70});A.equal(empty.api.draw(request(empty.s)).puzzle.count,3);
});
test('Funke has native unknown-core gate, saved approved tasks, and cannot be granted without actual lesson evidence',()=>{
 const {s,api}=setup({roll:0}),v=api.draw(request(s));A.equal(v.order.target,'funke');A.equal(v.puzzle.count,3);
 for(let i=0;i<3;i++)A.equal(solve(api,s).status,'correct');A.equal(api.read().order.stage,'development');A.deepEqual(api.read().lessons,['THE-001','THE-010']);
 A.throws(()=>api.development(request(s,api.read())),/NEXUS_NATIVE_REQUIREMENTS/);A.ok(!s.hero.cores.includes('funke'));
 const frost=setup({roll:0,known:['funke']});A.equal(frost.api.draw(request(frost.s)).order.target,'frostsplitter');
 for(let i=0;i<3;i++)A.equal(solve(frost.api,frost.s).status,'correct');A.deepEqual(frost.api.read().lessons,['THE-001','THE-002','THE-010']);A.throws(()=>frost.api.development(request(frost.s,frost.api.read())),/NEXUS_NATIVE_REQUIREMENTS/);
 const known=setup({roll:0});const ports=known.g.spellcraftNativeNexusPorts();for(const p of Approved.profiles)if(p.kind==='core'&&ports.game.nexusCoreEligible(p.id))known.s.hero.cores.push(p.id);let changed;do{changed=false;for(const p of Approved.profiles)if(p.kind==='core'&&ports.game.nexusPersonalEligible(p.id)){A.equal(known.g.spellcraftLearnPublicPersonalCore(p.id),true);changed=true;}}while(changed);A.equal(known.api.draw(request(known.s)).order.target,null);
});
test('ten percent: decline no reward, voluntary research reserves a real identity and requires local evidence',()=>{
 const {s,api}=setup({roll:95}),v=api.draw(request(s));A.equal(v.order.category,'no-result');const xp=s.hero.xp;
 api.decline(request(s,v));A.equal(s.hero.xp,xp);A.equal(api.read().order.reason,'declined');
 const p=setup({roll:95}),a=p.api.draw(request(p.s)),r=p.api.beginDiscovery(request(p.s,a));A.equal(r.view.order.stage,'discovery');A.ok(r.view.discovery.id);
 A.throws(()=>p.api.finishDiscovery(request(p.s,r.view)),/NEXUS_DISCOVERY_RESEARCH/);p.api.abort(request(p.s,r.view));A.equal(p.api.read().order.reason,'aborted');A.equal(p.s.discovery,undefined);
});
test('real scene, slot, revision and daily gate reject unauthorized access',()=>{
 const {s,g,api}=setup();s.scene.ort='Marktplatz';A.throws(()=>api.draw(request(s)),/NEXUS_NATIVE_CONTEXT/);
 s.scene.ort='Zauberwerkstatt';const q=request(s);q.expectedSaveRevision--;A.throws(()=>api.draw(q),/NEXUS_STALE/);
 g.U().slot=2;A.throws(()=>api.draw(request(s)),/NEXUS_NATIVE_CONTEXT/);
});
test('public Spellcraft native grant: 005 requires actual Verwirrung III, creates a native personal lesson, rejects duplicate and secret grant',()=>{
 const {s,g}=setup({known:['verwirrung']});const p=g.spellcraftNativeNexusPorts();
 A.equal(p.game.nexusCoreEligible('005'),false);A.equal(p.game.nexusPersonalEligible('005'),false);
 s.hero.coreXp.verwirrung=74;A.equal(p.game.nexusPersonalEligible('005'),false);
 s.hero.coreXp.verwirrung=75;A.equal(p.game.nexusPersonalEligible('005'),true);
 const before=structuredClone(s),draft=p.openIsolated(before);
 A.equal(draft.nexusLearnPersonalCore('005'),true);
 A.deepEqual(draft.S().spellcraft.personal['lesson-005'],{schemaVersion:1,source:'lesson',experimental:false,effectId:'005',name:'Ätherischer Impuls',family:'impulse',rank:1});
 A.deepEqual(s,before);A.deepEqual(draft.S().hero.cores,s.hero.cores);
 A.throws(()=>draft.nexusLearnPersonalCore('005'),/NEXUS_NATIVE_PERSONAL_REQUIREMENTS/);
 A.throws(()=>draft.nexusLearnPersonalCore('006'),/NEXUS_NATIVE_PERSONAL_REQUIREMENTS/);
 A.equal(Approved.profiles.some(x=>x.id==='005'),true,'owner approved 005 after native qualification');
 A.equal(Approved.profiles.some(x=>x.id==='006'),true,'owner approved 006 for its native secret Wispel route, not public learning');
 A.throws(()=>draft.nexusLearnPersonalCore('G-034'),/NEXUS_NATIVE_PERSONAL_REQUIREMENTS/);
});
test('Kraftwerkwirken native gates: guild, order, minimum level, Wispel night cost/daily and isolated change',()=>{
 const {s,g}=setup(),p=g.spellcraftNativeNexusPorts();
 s.rep.Schattenhand=0;A.equal(p.game.nexusKraftEligible('kraftstoss'),false);
 s.rep.Schattenhand=40;A.equal(p.game.nexusKraftEligible('kraftstoss'),true);A.equal(p.game.nexusKraftEligible('kraftzug'),false);
 s.hero.cores=[...p.game.KRAFTSCHULE[2].cores.slice(0,-1)];s.hero.level=5;A.equal(p.game.nexusKraftEligible('implosion'),false);
 s.hero.level=6;A.equal(p.game.nexusKraftEligible('implosion'),true);A.equal(p.game.nexusKraftCanComplete('implosion'),false);
 s.loc='gosse';s.scene={loc:s.loc,ort:'Hängende Werkstatt'};s.min=1200;s.hero.cu=249;A.equal(p.game.nexusKraftCanComplete('implosion'),false);
 s.hero.cu=250;s.flags.kraftL=1;A.equal(p.game.nexusKraftCanComplete('implosion'),false);delete s.flags.kraftL;
 A.equal(p.game.nexusKraftCanComplete('implosion'),true);
 const before=structuredClone(s),draft=p.openIsolated(before);A.equal(draft.nexusLearnKraftCore('implosion'),true);
 A.equal(draft.S().hero.cu,0);A.equal(draft.S().flags.kraftL,1);A.ok(draft.S().hero.cores.includes('implosion'));A.deepEqual(s,before);
 A.throws(()=>draft.nexusLearnKraftCore('implosion'),/NEXUS_NATIVE_KRAFT_REQUIREMENTS/);
});

test('all eleven classical fusion quotes derive from native registry: exact costs, academy and mastery, corruption, isolated grant',()=>{
 const initial=setup(),ids=Object.keys(initial.g.FUSION);A.equal(ids.length,11);
 for(const id of ids){
  const {s,g}=setup(),p=g.spellcraftNativeNexusPorts(),[a,b]=g.FUSION[id],cores=[a,b].map(el=>Object.keys(g.CORES).find(k=>g.CORES[k].el===el&&!g.CORES[k].fus));
  A.ok(cores.every(Boolean));s.hero.cores=cores;s.hero.coreXp=Object.fromEntries(cores.map(k=>[k,10]));s.hero.level=4;
  A.equal(p.game.nexusClassicQuote(id).eligible,false);g.ACAD();
  const q=p.game.nexusClassicQuote(id);A.equal(q.eligible,true);A.deepEqual(q.elements,[a,b]);A.equal(q.copper,g.FUSPRICE);
  A.deepEqual(q.materials,{['ess_'+a]:2,['ess_'+b]:2,splitter:1});s.hero.cu=q.copper;Object.assign(s.hero.mats,q.materials);
  s.hero.korr=24;const before=structuredClone(s),iso=p.openIsolated(before);A.equal(iso.nexusLearnClassicCore(id),true,id);
  const draft=iso.S();A.equal(draft.hero.cu,0);A.equal(draft.hero.cores.filter(k=>k===id).length,1);A.deepEqual(draft.spells,before.spells);
  for(const k of Object.keys(q.materials))A.equal(draft.hero.mats[k],0);
  A.equal(draft.hero.korr,q.forbidden?27:24);A.equal(draft.log.length,before.log.length+(q.forbidden?1:0));
  A.deepEqual(s,before);A.throws(()=>iso.nexusLearnClassicCore(id),/NEXUS_NATIVE_CLASSIC_REQUIREMENTS/);
 }
});

test('all classical legacy completion attempts without a matching Nexus order leave native inventory and save unchanged',async()=>{
 const initial=setup();
 for(const id of Object.keys(initial.g.FUSION)){
  const {s,g}=setup(),[a,b]=g.FUSION[id],cores=[a,b].map(el=>Object.keys(g.CORES).find(k=>g.CORES[k].el===el&&!g.CORES[k].fus));
  s.hero.cores=cores;s.hero.coreXp=Object.fromEntries(cores.map(k=>[k,10]));s.hero.level=4;g.ACAD();
  const q=g.spellcraftNativeNexusPorts().game.nexusClassicQuote(id);s.hero.cu=q.copper;Object.assign(s.hero.mats,q.materials);
  A.equal(g.spellcraftNativeNexusPorts().game.nexusClassicQuote(id).canComplete,true);
  const before=structuredClone(s);await g.spellcraftCompleteClassicResearch(id);A.deepEqual(s,before,id);
 }
});

test('Chronomantie native teacher: original access, novice origin, sequence, daily time gate and unchanged costs after explicit approval',()=>{
 const ids=['zeitriss','zeitschleife','hast'];
 for(const [i,access] of ['lore','reputation','relic'].entries()){
  const {s,g}=setup({origin:'novize',known:ids.slice(0,i)}),p=g.spellcraftNativeNexusPorts(),id=ids[i];s.day=1;s.min=720;s.rep.Akademie=0;s.lore=[];s.hero.relics=[];delete s.flags.lessons;
  A.deepEqual(g.SUBJ.chrono[2].cores,ids);A.equal(p.game.nexusCoreEligible(id),false);A.equal(p.game.nexusChronoProfile(id),true);A.equal(p.game.nexusChronoEligible(id),false);
  if(access==='lore')s.lore=['a','b','c'];if(access==='reputation')s.rep.Akademie=30;if(access==='relic')s.hero.relics=['stundenglas'];
  A.equal(p.game.nexusChronoEligible(id),true);for(const other of ids.filter(x=>x!==id))A.equal(p.game.nexusChronoEligible(other),false);
  s.loc='gosse';A.equal(p.game.nexusChronoCanComplete(id),false);s.loc='arkanum';s.min=1020;A.equal(p.game.nexusChronoCanComplete(id),false);s.min=720;s.day=7;A.equal(p.game.nexusChronoCanComplete(id),false);s.day=1;
  s.flags.lessons=2;A.equal(p.game.nexusChronoCanComplete(id),false);s.flags.lessons=1;A.equal(p.game.nexusChronoCanComplete(id),true);
  const before=structuredClone(s),iso=p.openIsolated(before);A.equal(iso.nexusLearnChronoCore(id),true);const d=iso.S();
  A.deepEqual(d.hero,{...before.hero,cores:[...before.hero.cores,id]});A.equal(d.flags.lessons,2);A.equal(d.spells.length,1);A.equal(d.spells[0].core,id);A.deepEqual(s,before);A.throws(()=>iso.nexusLearnChronoCore(id),/NEXUS_NATIVE_CHRONO_REQUIREMENTS/);
  A.equal(Approved.profiles.some(x=>x.id===id),true);
 }
 const {s,g}=setup({origin:'gosse'});s.rep.Akademie=100;A.equal(g.spellcraftNativeNexusPorts().game.nexusChronoEligible('zeitriss'),false);
});

test('Chronomantie uses guarded existing save transaction for teacher clock and daily flag and rejects a duplicate',async()=>{
 const {s,g}=setup({origin:'novize'});s.day=1;s.min=720;s.rep.Akademie=30;s.flags.lessons=0;
 const p=g.spellcraftNativeNexusPorts(),game={...p.game,save:g.saveOriginal},id='zeitriss';
 // The public host still rejects an invalid saved profile revision. A private native\n // boundary fixture proves the actual authorized teacher writer independently.
 s.spellcraft??={revision:0};s.spellcraft.nexus={schemaVersion:1,lastDrawDay:s.day,closedDay:null,order:{id:'chrono-test',category:'core',drawDay:s.day,stage:'development',target:{id,revision:'review-only'}}};
 const api=createNativeNexusHost({enabled:true,game,openIsolated:p.openIsolated,randomInt:()=>0,newId:()=>('chrono-unused')});
 A.throws(()=>api.development(request(s,api.read(false))),/NEXUS_NATIVE_REQUIREMENTS/);
 const boundary=require('../../../spellcraft/ports/existing-save').createExistingSaveBoundary(game),e=boundary.open(s.persist.run_id,s.persist.revision),iso=p.openIsolated(e.base);A.equal(iso.nexusLearnChronoCore(id),true);
 const draft=iso.S();draft.spellcraft.nexus.order.stage='closed';draft.spellcraft.nexus.order.reason='developed';draft.spellcraft.nexus.order.reward={coreId:id};draft.spellcraft.nexus.closedDay=s.day;
 const event={kind:'nexus-chrono-development',actorId:'hero',requestId:'chrono-boundary',minutes:120};
 boundary.commit(e,draft,['spellcraft','hero','flags','spells'],event);A.equal(s.min,840);A.equal(s.flags.lessons,1);A.equal(s.hero.cores.filter(x=>x===id).length,1);A.equal(s.spells.filter(x=>x.core===id).length,1);
 A.throws(()=>boundary.commit(e,draft,['spellcraft','hero','flags','spells'],event),/STALE_NATIVE_SAVE/);await g.flush();const saved=JSON.parse(await g.loadSave(3));A.ok(saved.hero.cores.includes(id));A.equal(saved.flags.lessons,1);A.equal(saved.min,840);
});

test('Schallweben Nexus: independent Wispel option requires Kraftstoß II, guild, night, daily and exact cost',()=>{
 const {s,g}=setup({known:['kraftstoss']}),p=g.spellcraftNativeNexusPorts();
 s.hero.cores=['kraftstoss'];s.hero.coreXp={kraftstoss:30};s.rep.Schattenhand=0;
 A.equal(p.game.nexusKraftEligible('G-034'),false);
 s.rep.Schattenhand=40;s.hero.coreXp.kraftstoss=29;A.equal(p.game.nexusKraftEligible('G-034'),false);
 s.hero.coreXp.kraftstoss=30;A.equal(p.game.nexusKraftEligible('G-034'),true);
 A.equal(p.game.nexusPersonalEligible('G-034'),false);
 A.equal(p.game.nexusKraftCanComplete('G-034'),false);
 s.loc='gosse';s.scene={loc:s.loc,ort:'Hängende Werkstatt'};s.min=1200;s.hero.cu=249;A.equal(p.game.nexusKraftCanComplete('G-034'),false);
 s.hero.cu=250;s.flags.kraftL=1;A.equal(p.game.nexusKraftCanComplete('G-034'),false);delete s.flags.kraftL;
 A.equal(p.game.nexusKraftCanComplete('G-034'),true);
 const before=structuredClone(s),draft=p.openIsolated(before);A.equal(draft.nexusLearnKraftCore('G-034'),true);
 A.equal(draft.S().hero.cu,0);A.equal(draft.S().flags.kraftL,1);A.equal(draft.S().spellcraft.personal['lesson-G-034'].family,'acoustic');
 A.deepEqual(s,before);A.throws(()=>draft.nexusLearnKraftCore('G-034'),/NEXUS_NATIVE_KRAFT_REQUIREMENTS/);
});

test('decision 101: the Nexus is open to mages only; a running order may still be finished',()=>{
 for(const origin of ['gosse','knappe']){
  const {s,g,api}=setup({origin,roll:0}),here=()=>g.spellcraftNativeNexusPorts().game.nexusHere();
  A.equal(here(),true,'a novice path makes a mage');s.hero.multi=[];A.equal(here(),false,origin);A.throws(()=>api.read(),/NEXUS_NATIVE_CONTEXT/);
  s.hero.multi=[{o:origin==='gosse'?'knappe':'gosse',i:0}];A.equal(here(),false,'another path does not');
  s.hero.multi=[{o:'novize',i:1}];api.draw(request(s,api.read()));A.notEqual(s.spellcraft.nexus.order.stage,'closed');s.hero.multi=[];A.equal(here(),true,'running order');
  api.abort(request(s,api.read()));A.equal(here(),false,'closed for good');
 }
 const {s,g}=setup({origin:'novize'});A.equal(s.hero.multi?.length??0,0);A.equal(g.spellcraftNativeNexusPorts().game.nexusHere(),true);
});
