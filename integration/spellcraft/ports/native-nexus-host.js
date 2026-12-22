'use strict';
// Native local Nexus transaction authority. All state, costs and rewards use
// the existing save boundary. The UI can send a placement, never a seed,
// category, target, award, material count, or completion result.
const {createExistingSaveBoundary}=require('./existing-save');
const {ok,id,int}=require('../valcrest_spellcraft_work/modular_transaction');
const {classifyDailyRoll,dailyDrawStatus}=require('../../arcane-research/core/host/nexus-research-order.cjs');
const Model=require('../../arcane-research/core/nexus2/model');
const Placement=require('../../arcane-research/core/nexus2/placement');
const Approved=require('../../arcane-research/core/host/nexus-approved-catalog.cjs');
const {readProgress}=require('./research-progress');
const copy=structuredClone;
const lessonNames=new Map(require('./research-index').designSnapshot().tasks.map(t=>[t.id,t.name]));
// Decision 93: a core's curve ends at 255 (level 25), a native fusion's at 150. The game names the limit.
const CURVE_MAX=150,CORE_XP=5,FALLBACK_XP=50;
const ownerId='hero',schema=1,openStages=['puzzles','development','opportunity','discovery'];
const initial=()=>({schemaVersion:schema,lastDrawDay:null,closedDay:null,order:null});
function createNativeNexusHost({enabled=false,game,openIsolated,randomInt,newId}={}){
 if(!enabled)return Object.freeze({enabled:false});
 ok(typeof openIsolated==='function'&&typeof randomInt==='function'&&typeof newId==='function'&&['nexusHere','nexusCoreXpCandidates','nexusCoreEligible'].every(k=>typeof game[k]==='function'),'NEXUS_NATIVE_PORTS');
 const boundary=createExistingSaveBoundary(game),slot=game.U()?.slot,runId=game.S()?.persist?.run_id;
 ok([1,2,3].includes(slot)&&id(runId),'NEXUS_NATIVE_CONTEXT');
 function rng(max){const n=randomInt(max);ok(int(n,0,max-1),'NEXUS_RANDOM');return n;}
 function live(requirePlace=true){
  const s=game.S(),u=game.U();
  ok(game.persistValid(s)&&s.persist.run_id===runId&&u.slot===slot&&!s.combat&&!s.suspendedCombat&&!s.persistPending&&!u.busy&&!u.play&&!u.saveConflict&&int(s.day)&&(!requirePlace||game.nexusHere()),'NEXUS_NATIVE_CONTEXT');
  return s;
 }
 function state(s){
  const n=s.spellcraft?.nexus??initial();
  ok(n.schemaVersion===schema&&(n.lastDrawDay===null||int(n.lastDrawDay))&&(n.closedDay===null||int(n.closedDay)),'NEXUS_SAVE');
  if(n.order)ok(id(n.order.id)&&['core','fusion','core-xp','no-result'].includes(n.order.category)&&[...openStages,'closed'].includes(n.order.stage)&&int(n.order.drawDay)&&n.order.drawDay===n.lastDrawDay,'NEXUS_SAVE');
  return n;
 }
 function drawStatus(s,n){return dailyDrawStatus({day:s.day,lastDrawDay:n.lastDrawDay===null?null:Math.max(n.lastDrawDay,n.closedDay??0),orderOpen:openStages.includes(n.order?.stage)});}
 function open(q,requirePlace=true){
  const s=live(requirePlace);
  ok(q&&id(q.requestId)&&q.expectedRunId===runId&&q.expectedSaveRevision===s.persist.revision,'NEXUS_STALE');
  const e=boundary.open(runId,q.expectedSaveRevision),n=copy(state(e.base));return {e,n,q};
 }
 function commit(x,draft,kind,fields=['spellcraft'],minutes=0){
  draft.spellcraft??={revision:0};draft.spellcraft.nexus=x.n;
  return boundary.commit(x.e,draft,fields,{kind:'nexus-'+kind,actorId:ownerId,requestId:x.q.requestId,...(minutes?{minutes}:{})});
 }
 function close(n,day,reason){n.order.stage='closed';n.order.reason=reason;n.closedDay=day;}
 function makeBoard(o,i){
  const t=o.tasks[i];ok(t&&int(t.seed,0,0xffffffff),'NEXUS_SAVED_TASK');
  return o.target?Approved.puzzle(o.target.id,o.target.revision,i,t.seed):Model.generate(t.type,t.tier,t.seed);
 }
 function taskState(spec,p){
  return {...spec,modelRevision:p.revision,answer:copy(p.initial),history:[],extraPaid:false,solved:false};
 }
 function fallback(o){
  o.kind='fallback';o.stage='puzzles';o.tasks=[];
  // Equal type probability; only levels from I to III permitted for that
  // type. No reroll because of material scarcity or viewing the board.
  for(let i=0;i<3;i++){const type=rng(Model.minTiers.length),tier=Model.minTiers[type]+rng(4-Model.minTiers[type]),seed=rng(0x100000000);
   const p=Model.generate(type,tier,seed);o.tasks.push(taskState({type,tier,seed},p));}
 }
 function approvedTarget(o,profile){
  o.kind='target';o.stage='puzzles';o.target={id:profile.id,revision:profile.revision};o.tasks=[];
  for(const [i,t] of profile.specs.entries()){
   const seed=rng(0x100000000),p=Approved.puzzle(profile.id,profile.revision,i,seed);
   o.tasks.push(taskState({type:t.type,tier:t.tier,seed},p));
  }
 }
 function lessonsPassed(s,lessons){
  const w=s.spellcraft?.workshop??{},progress=readProgress(w,ownerId,runId);
  return lessons.every(k=>Object.hasOwn(progress.awards,k));
 }
 function fusionPlan(id){return require('./nexus-fusion-policy').planFusion(id,game);}
 function profileEligible(p){
  if(p.kind==='fusion')return fusionPlan(p.id)?.eligible===true;
  if(p.kind==='classic')return game.nexusClassicQuote?.(p.id)?.eligible===true;
  return p.kind==='core'&&(game.nexusCoreEligible(p.id)===true||game.nexusPersonalEligible?.(p.id)===true||game.nexusKraftEligible?.(p.id)===true||game.nexusChronoEligible?.(p.id)===true);
 }
 function draw(q){
  const x=open(q),{n,e}=x,day=e.base.day;
  ok(drawStatus(e.base,n)==='available','NEXUS_DAILY_GATE');
  // The trusted host chooses and seals the result before returning anything.
  const category=classifyDailyRoll(rng(100)),order={id:newId(),category,drawDay:day,stage:'opportunity'};
  ok(id(order.id),'NEXUS_ORDER_ID');
  n.order=order;n.lastDrawDay=day;n.closedDay=null;const draft=copy(e.base);
  let fields=['spellcraft'];
  if(category==='core'||category==='fusion'){
   const pool=Approved.profiles.filter(p=>(p.kind===category||category==='fusion'&&p.kind==='classic')&&profileEligible(p));
   if(pool.length)approvedTarget(order,pool[rng(pool.length)]);else fallback(order);
  }else if(category==='core-xp'){
   const candidates=game.nexusCoreXpCandidates();
   ok(Array.isArray(candidates)&&new Set(candidates.map(x=>x.id)).size===candidates.length&&candidates.every(x=>id(x.id)&&int(x.xp)&&(x.max===undefined||int(x.max,1))),'NEXUS_NATIVE_XP_POOL');
   const pool=candidates.filter(x=>x.xp<(x.max??CURVE_MAX));
   if(!pool.length)fallback(order);
   else{const x=pool[rng(pool.length)],gain=Math.min(CORE_XP,(x.max??CURVE_MAX)-x.xp);draft.hero.coreXp??={};
    draft.hero.coreXp[x.id]=(draft.hero.coreXp[x.id]??0)+gain;order.reward={coreId:x.id,coreXp:gain};close(n,day,'core-xp');fields.push('hero');}
  }
  commit(x,draft,'draw',fields);return read();
 }
 function checkTask(x){const o=x.n.order;ok(o?.stage==='puzzles'&&o.id===x.q.orderId&&Array.isArray(o.tasks),'NEXUS_ORDER');
  const i=o.tasks.findIndex(t=>!t.solved);ok(i>=0&&i===x.q.taskIndex,'NEXUS_TASK');const t=o.tasks[i],p=makeBoard(o,i);
  ok(t.modelRevision===p.revision&&Model.evaluate(p,t.answer).valid,'NEXUS_TASK_REVISION');return {o,i,t,p};}
 function placement(q){
  const x=open(q),{o,i,t,p}=checkTask(x);
  const staged=Placement.plan(p,t,x.e.base.hero.mats,q.change);
  if(staged.status!=='ok')return {status:staged.status,missing:staged.missing??null,view:read()};
  const isolated=openIsolated(x.e.base),draft=isolated.S();
  ok(isolated.hasMats(staged.cost),'NEXUS_MATERIAL');
  for(const [k,v] of Object.entries(staged.cost))isolated.addMat(k,-v);
  for(const [k,v] of Object.entries(staged.cost))ok(draft.hero.mats[k]===staged.materials[k],'NEXUS_NATIVE_MATERIAL');
  o.tasks[i]=staged.state;
  commit(x,draft,'placement',['spellcraft','hero']);return {status:'ok',view:read()};
 }
 function completedProof(o){
  const count=o.target?Approved.profiles.find(p=>p.id===o.target.id&&p.revision===o.target.revision)?.specs.length:3;
  return Array.isArray(o.tasks)&&!!count&&o.tasks.length===count&&o.tasks.every((t,i)=>{
   const p=makeBoard(o,i);return t.solved===true&&t.modelRevision===p.revision&&Model.evaluate(p,t.answer).ok;
  });
 }
 function check(q){
  const x=open(q),{o,t,p}=checkTask(x);
  if(!Model.evaluate(p,t.answer).ok)return {status:'incorrect',view:read()};
  t.solved=true;t.history=[];
  let draft=copy(x.e.base),fields=['spellcraft'];
  if(o.tasks.every(t=>t.solved)){
   ok(completedProof(o),'NEXUS_COMPLETION_PROOF');
   if(o.kind==='fallback'){
    const isolated=openIsolated(x.e.base);isolated.gainXP(FALLBACK_XP,[]);draft=isolated.S();fields.push('hero');
    o.reward={characterXpBase:FALLBACK_XP};close(x.n,draft.day,'fallback');
   }else o.stage='development';
  }
  commit(x,draft,'check',fields);return {status:'correct',view:read()};
 }
 function development(q){
  const x=open(q,false),o=x.n.order;
  ok(o?.stage==='development'&&o.id===q.orderId,'NEXUS_ORDER');
  const profile=Approved.profiles.find(p=>p.id===o.target?.id&&p.revision===o.target?.revision);
  ok(profile&&completedProof(o)&&profileEligible(profile)&&lessonsPassed(x.e.base,profile.lessons),'NEXUS_NATIVE_REQUIREMENTS');
  // Native legacy cores use hero.cores; public Spellcraft cores use the
  // established personal lesson record. Kraftwirken uses its real teacher,
  // time and daily flag rather than the plain-core grant shortcut.
  let draft;
  if(profile.kind==='fusion'){
   const plan=fusionPlan(profile.id);
   ok(plan?.eligible&&game.nexusHere()===true,'NEXUS_NATIVE_FUSION_REQUIREMENTS');
   const isolated=openIsolated(x.e.base);
   ok(typeof isolated.nexusLearnFusion==='function'&&isolated.nexusLearnFusion(plan.record,plan.roles,plan.checks)===true,'NEXUS_NATIVE_FUSION_GRANT');
   draft=isolated.S();
   const records=Object.values(draft.spellcraft?.personal??{}).filter(e=>e.effectId===profile.id);
   ok(records.length===1&&records[0].source==='nexus'&&records[0].experimental===false&&records[0].rank===plan.record.rank&&records[0].family===plan.record.family,'NEXUS_NATIVE_FUSION_GRANT');
   close(x.n,draft.day,'developed');o.reward={coreId:profile.id};
   commit(x,draft,'fusion-development',['spellcraft']);return read(false);
  }else if(profile.kind==='classic'){
   const quote=game.nexusClassicQuote?.(profile.id);
   ok(quote?.canComplete===true&&int(quote.copper,1)&&quote.materials&&Object.keys(quote.materials).length===3,'NEXUS_NATIVE_CLASSIC_REQUIREMENTS');
   const isolated=openIsolated(x.e.base);
   ok(typeof isolated.nexusLearnClassicCore==='function'&&isolated.nexusLearnClassicCore(profile.id)===true,'NEXUS_NATIVE_CLASSIC_GRANT');
   draft=isolated.S();
   ok(draft.hero.cu===x.e.base.hero.cu-quote.copper&&draft.hero.cores.filter(k=>k===profile.id).length===1&&Object.entries(quote.materials).every(([k,n])=>draft.hero.mats[k]===x.e.base.hero.mats[k]-n),'NEXUS_NATIVE_CLASSIC_GRANT');
   if(quote.forbidden)ok(draft.hero.korr===Math.min(100,(x.e.base.hero.korr??0)+3),'NEXUS_NATIVE_CLASSIC_CORRUPTION');
   const fields=['spellcraft','hero'];if(draft.log.length!==x.e.base.log.length)fields.push('log');
   close(x.n,draft.day,'developed');o.reward={coreId:profile.id};
   commit(x,draft,'classic-development',fields);return read(false);
  }else if(game.nexusChronoProfile?.(profile.id)===true){
   ok(game.nexusChronoEligible?.(profile.id)===true&&game.nexusChronoCanComplete?.(profile.id)===true,'NEXUS_NATIVE_CHRONO_REQUIREMENTS');
   const isolated=openIsolated(x.e.base);
   ok(typeof isolated.nexusLearnChronoCore==='function'&&isolated.nexusLearnChronoCore(profile.id)===true,'NEXUS_NATIVE_CHRONO_GRANT');
   draft=isolated.S();
   ok(draft.hero.cores.filter(k=>k===profile.id).length===1&&draft.hero.cu===x.e.base.hero.cu&&draft.flags.lessons===(x.e.base.flags.lessons||0)+1,'NEXUS_NATIVE_CHRONO_GRANT');
   close(x.n,draft.day,'developed');o.reward={coreId:profile.id};
   commit(x,draft,'chrono-development',['spellcraft','hero','flags','spells'],120);return read(false);
  }else if(game.nexusKraftProfile?.(profile.id)===true){
   ok(game.nexusKraftEligible?.(profile.id)===true&&game.nexusKraftCanComplete?.(profile.id)===true&&int(game.nexusKraftPrice,1),'NEXUS_NATIVE_KRAFT_REQUIREMENTS');
   const isolated=openIsolated(x.e.base);
   ok(typeof isolated.nexusLearnKraftCore==='function'&&isolated.nexusLearnKraftCore(profile.id)===true,'NEXUS_NATIVE_KRAFT_GRANT');
   draft=isolated.S();
   const personal=game.nexusKraftPersonalProfile?.(profile.id)===true,records=Object.values(draft.spellcraft?.personal??{}).filter(e=>e.effectId===profile.id);
   const grant=personal?records.length===1&&records[0].source==='lesson'&&records[0].experimental===false&&records[0].rank===1&&draft.hero.cores.every(k=>k!==profile.id):draft.hero.cores.filter(k=>k===profile.id).length===1;
   ok(draft.hero.cu===x.e.base.hero.cu-game.nexusKraftPrice&&grant&&draft.flags.kraftL===1,'NEXUS_NATIVE_KRAFT_GRANT');
   // The existing time writer handles midnight and its normal daily resets.
   const finishedDay=draft.day+Math.floor(((draft.min??420)+120)/1440);
   close(x.n,finishedDay,'developed');o.reward={coreId:profile.id};
   commit(x,draft,'kraft-development',['spellcraft','hero','flags'],120);return read(false);
  }else if(game.nexusPersonalEligible?.(profile.id)===true){
   const isolated=openIsolated(x.e.base);
   ok(typeof isolated.nexusLearnPersonalCore==='function'&&isolated.nexusLearnPersonalCore(profile.id)===true,'NEXUS_NATIVE_PERSONAL_GRANT');
   draft=isolated.S();
   ok(Object.values(draft.spellcraft?.personal??{}).some(e=>e.effectId===profile.id&&e.source==='lesson'&&e.rank===1),'NEXUS_NATIVE_PERSONAL_GRANT');
  }else{
   draft=copy(x.e.base);ok(game.nexusCoreEligible(profile.id)===true&&!draft.hero.cores.includes(profile.id),'NEXUS_ALREADY_KNOWN');
   draft.hero.cores.push(profile.id);
  }
  close(x.n,draft.day,'developed');o.reward={coreId:profile.id};
  commit(x,draft,'development',['spellcraft','hero']);return read(false);
 }
 function decline(q){
  const x=open(q),o=x.n.order;ok(o?.stage==='opportunity'&&o.id===q.orderId,'NEXUS_ORDER');
  close(x.n,x.e.base.day,'declined');commit(x,copy(x.e.base),'decline');return read();
 }
 function discoveryRecord(s,o){
  return s.discovery?.runId===runId?(s.discovery.records??[]).find(r=>r.id===o.discoveryId&&r.ownerId===ownerId):undefined;
 }
 function beginDiscovery(q){
  const x=open(q),o=x.n.order;ok(o?.stage==='opportunity'&&o.id===q.orderId,'NEXUS_ORDER');
  const d=x.e.base.discovery;
  const existing=(d?.runId===runId?d.records??[]:[]).filter(r=>r.ownerId===ownerId&&['candidate','classified','researching'].includes(r.stage));
  // Do not create a duplicate record. If several active records exist, the
  // player must choose one of the known actual record IDs.
  if(existing.length>1&&!q.discoveryId)return {status:'choose-existing',records:existing.map(r=>({id:r.id,title:r.draft?.title??r.id}))};
  const selected=q.discoveryId?existing.find(r=>r.id===q.discoveryId):existing[0];
  ok(!q.discoveryId||selected,'NEXUS_DISCOVERY_ID');
  o.discoveryId=selected?.id??newId();ok(id(o.discoveryId),'NEXUS_DISCOVERY_ID');
  o.stage='discovery';commit(x,copy(x.e.base),'discovery-begin');return {status:'ok',view:read()};
 }
 function finishDiscovery(q){
  const x=open(q,false),o=x.n.order;ok(o?.stage==='discovery'&&o.id===q.orderId,'NEXUS_ORDER');
  const d=discoveryRecord(x.e.base,o);
  // Only the existing local workflow's verified researching -> balancing
  // transition (or later) closes the player's part. Issue status is not a gate.
  ok(d&&['balancing','simulated','review_ready'].includes(d.stage)&&Array.isArray(d.researchEvidence)&&d.researchEvidence.length>0&&d.researchEvidence.every(e=>id(e.completionId)&&e.catalogRevision===d.catalogRevision),'NEXUS_DISCOVERY_RESEARCH');
  close(x.n,x.e.base.day,'discovery-researched');commit(x,copy(x.e.base),'discovery-finish');return read(false);
 }
 function abort(q){
  const x=open(q,false),o=x.n.order;ok(openStages.includes(o?.stage)&&o.id===q.orderId,'NEXUS_ORDER');
  // Paid materials have already left the hero inventory, never refunded.
  close(x.n,x.e.base.day,'aborted');commit(x,copy(x.e.base),'abort');return read(false);
 }
 function read(requirePlace=true){
  const s=live(requirePlace),n=state(s),o=n.order;
  const view={runId,revision:s.persist.revision,day:s.day,drawStatus:drawStatus(s,n),order:o?{id:o.id,category:o.category,stage:o.stage,target:o.target?.id??null,reward:o.reward??null,reason:o.reason??null}:null};
  const targetProfile=Approved.profiles.find(p=>p.id===o?.target?.id&&p.revision===o?.target?.revision);
  if(targetProfile?.kind==='fusion')view.order.targetName=fusionPlan(targetProfile.id)?.record.name??targetProfile.id;
  if(o?.stage==='puzzles'){
   const i=o.tasks.findIndex(t=>!t.solved),t=o.tasks[i],p=makeBoard(o,i);
   // No internal answer keys are sent; host evaluates the saved board.
   const board=copy(p);board.pairs=[];
   view.puzzle={index:i,count:o.tasks.length,board,answer:copy(t.answer),evaluation:Model.evaluate(p,t.answer),canUndo:t.history.length>0,cost:Placement.quote(p.tier,t.extraPaid),materials:copy(s.hero.mats)};
  }else if(o?.stage==='discovery'){
   view.discovery={id:o.discoveryId,created:!!discoveryRecord(s,o)};
  }else if(o?.stage==='development'){
   const profile=Approved.profiles.find(p=>p.id===o.target?.id&&p.revision===o.target?.revision);
   view.lessons=copy(profile?.lessons??[]);view.lessonsPassed=!!profile&&lessonsPassed(s,profile.lessons);
   view.lessonRows=view.lessons.map(id=>({id,name:lessonNames.get(id)??id,passed:lessonsPassed(s,[id])}));
   const kraft=!!profile&&game.nexusKraftProfile?.(profile.id)===true;
   const chrono=!!profile&&game.nexusChronoProfile?.(profile.id)===true;
   const classic=profile?.kind==='classic',quote=classic?game.nexusClassicQuote?.(profile.id):null;
   view.completionAt=kraft?'kraft':chrono?'chrono':classic?'classic':'workshop';
   if(classic&&quote)view.classicCost={copper:quote.copper,materials:copy(quote.materials)};
   view.canComplete=!!profile&&completedProof(o)&&profileEligible(profile)&&view.lessonsPassed&&(!kraft||game.nexusKraftCanComplete?.(profile.id)===true)&&(!chrono||game.nexusChronoCanComplete?.(profile.id)===true)&&(!classic||quote?.canComplete===true)&&(profile.kind!=='fusion'||game.nexusHere()===true);
  }
  return view;
 }
 return Object.freeze({enabled:true,read,draw,placement,check,development,decline,beginDiscovery,finishDiscovery,abort});
}
module.exports=Object.freeze({createNativeNexusHost});
