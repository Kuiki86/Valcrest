'use strict';
const A=require('node:assert/strict'),test=require('node:test');
const c=require('./catalog'),spec=require('./specialist'),rev=require('./revocation');
const engine=n=>require('../valcrest_spellcraft_work/'+n),sc=engine('spellcraft'),u=engine('structure_engine'),optic=engine('optical_cast'),f=engine('fusion_effects'),life=engine('effect_engine'),cast=engine('cast_engine'),j=engine('combat_chronicle');
const {supports}=require('./structure-lifecycle');
const clone=structuredClone,origin={ownerId:'hero',discoveryId:'trial',profileId:'experiment',discoveryRevision:3};
const q=(s,id,fields)=>({id,expectedRevision:s.revision,...fields});
function actor(x,y){return {hp:100,maxHp:100,mana:100,actions:3,position:{x,y},learnedFusions:[],progress:{coreMastery:Object.fromEntries(engine('registry.json').cores.map(e=>[e.id,5])),fusionMastery:{},characterLevel:20},harmony:75};}
function state(){return j.start({mode:'combat',revision:0,arena:{width:8,height:8,blocked:[],protected:[],nullzone:[]},actors:{hero:actor(1,3),foe:actor(6,6)},effects:{},receipts:{},outbox:[]},'battle');}
const pt=(x,y)=>({x,y,z:0});
const source={id:'lamp',position:pt(1,3),direction:{x:1,y:0},energy:100};
const nodes=[{id:'mirror',position:pt(3,3),magical:true,kind:'reflect',normal:{x:-1,y:0},transmission:1}];
const oh={authorized:true,sourceConfirmed:true,nodesConfirmed:true,accessibleCells:Array.from({length:64},(_,i)=>pt(i%8,Math.floor(i/8)))};
function fixture(entry,rank){
 const s=state(),effectId=entry.id,p=spec.describe(effectId),binding={...origin,actorId:'hero',effectId,rank,mastery:rank,catalogRevision:c.revision,profile:entry.draft.profile};
 if(entry.kind==='core')delete s.actors.hero.progress.coreMastery[effectId];
 let inputs;
 if(p.engine==='optical_cast')inputs={source,nodes,hostCheck:oh};
 else{
  const material={metal:'alloy',circuit:'hextech',weld:'alloy',crystal:'stone-ceramic',organic:'organic-glass',mechanism:'alloy'}[p.operation]??'organic-glass';
  const obj={id:'gate',position:pt(2,3),points:20,maxPoints:100,material,blocking:false,protected:false,quest:false,artifact:false,resonant:true,missingMatter:false,weakPoint:'pin',parts:{pin:{points:3,difficulty:1,protected:false},frame:{points:17}}};
  s.structures={gate:obj};
  const rule=u.rule(p.engine==='structure_engine'?effectId:u.REPAIR,rank);
  inputs={objectId:'gate',hostCheck:{authorized:true,effectId,accessible:true,objectId:'gate',visible:true,lineOfSight:true,rolls:Array(rule.dice).fill(2),resolvedDamage:rule.dice*2*rule.multiplier,professionBonus:25,resonanceKnown:true,medium:true,signalConfirmed:true,partId:'pin',partConfirmed:true,allies:['foe'],alliesConfirmed:true,metal:true,seamConfirmed:true,crystalConfirmed:true,deadOrganicConfirmed:true,mechanismConfirmed:true,runeCarrierConfirmed:true,safeInspection:true,revision:'rev'}};
  if(p.operation==='curse')s.curses={gate:{active:true,hidden:true,revision:'rev',trigger:'secret-trigger',effect:'weakness',countermeasure:'break'}};
 }
 return {s,p,binding,action:{actorId:'hero',effectId,rank,requestId:'trial-cast',revision:s.revision,authorized:true,inputs}};
}
const entries=c.spellSnapshot().entries.filter(e=>e.specialist?.previewOnly&&supports(spec.describe(e.id)));
A.equal(entries.length,14);
for(const entry of entries)for(let rank=1;rank<=4;rank++)test(`${entry.id} rank ${rank}: isolated structure/optics lifecycle`,()=>{
 const {s,p,binding,action}=fixture(entry,rank),before=clone(s),x=spec.stagePersonalLifecycle(s,binding,action),saved=JSON.parse(JSON.stringify(x.state));
 A.deepEqual(s,before);A.deepEqual(saved.actors.hero.progress,s.actors.hero.progress);A.deepEqual(saved.actors.hero.learnedFusions,s.actors.hero.learnedFusions);A.equal(saved.actors.hero.actions,2);
 A.equal(saved.actors.hero.mana,100-(entry.kind==='core'?sc.inspect(entry.id).mana:sc.quoteFusion(entry.id,75,rank)));
 const rows=rev.inventory({combat:saved},origin);
 A.equal(JSON.stringify(x.events).includes(rev.originKey(origin)),false);
 if(p.engine==='optical_cast'){
  A.equal(rows.length,1);A.equal(rows[0].engineId,'opticalField');A.equal(rev.inventory({suspendedCombat:saved},origin).length,1);A.equal(rev.inventory({combat:saved},{...origin,discoveryRevision:4}).length,0);
  A.deepEqual(optic.frame(saved,'trial-cast',{source,hostCheck:oh,isVisible:p=>p.x===2}).cells,[pt(2,3)]);
  A.deepEqual(optic.frame(saved,'trial-cast',{source,hostCheck:oh,isVisible:()=>false}).cells,[]);
  const ended=clone(saved);life.end(ended,life.list(ended).find(e=>e.instanceId==='trial-cast'),'revoked',()=>{});A.equal(rev.inventory({combat:ended},origin).length,0);A.deepEqual(ended.actors,saved.actors);
  let t=saved;for(let i=0;i<rank+1;i++){const y=cast.advanceRound(t,q(t,'round'+i,{}));A.ok(y.ok,y.code);t=y.state;}A.equal(rev.inventory({combat:t},origin).length,0);
 }else{
  A.equal(rows.length,0);
  if(p.operation==='curse'){A.deepEqual(saved.curses,s.curses);A.equal(f.readCurse(saved,'hero','gate').trigger,'secret-trigger');A.equal(f.readCurse(saved,'foe','gate'),null);A.equal(JSON.stringify([x.events,j.visibleEntries(saved,()=>true)]).includes('secret-trigger'),false);}
  else if(p.operation==='fracture'){A.deepEqual(saved.structures,s.structures);A.equal(saved.actors.hero.structureStudies.gate.weakPoint,'pin');A.equal(saved.actors.foe.structureStudies.gate.weakPoint,'pin');}
  else if(['precision','disintegrate','resonance'].includes(p.operation)){A.equal(saved.structures.gate.points,Math.max(0,20-x.receipt.structuralDamage));A.ok(x.receipt.structuralDamage>0);if(p.operation==='precision')A.equal(saved.structures.gate.parts.frame.points,17);}
  else{A.equal(saved.structures.gate.points,20+x.receipt.repaired);A.ok(x.receipt.repaired>0);if(p.engine==='fusion_effects'){const missing=clone(s);missing.structures.gate.missingMatter=true;A.throws(()=>spec.stagePersonalLifecycle(missing,binding,action),/PERSONAL_REPLACEMENT_REVIEW/);}}
  if(p.operation!=='curse'){const protectedState=clone(s);protectedState.structures.gate.quest=true;A.throws(()=>spec.stagePersonalLifecycle(protectedState,binding,action),/STRUCTURE_PROTECTED/);}
 }
 A.throws(()=>spec.stagePersonalLifecycle(s,binding,{...action,authorized:false}),/INVALID_SPECIALIST_CONTEXT/);
});
for(const shield of [1,3,5])test(`precision respects ${shield} remaining preservation points`,()=>{
 const entry=entries.find(e=>spec.describe(e.id).operation==='precision'),{s,binding,action}=fixture(entry,2);
 s.structures.gate.preservation={points:shield,remaining:2};
 const before=clone(s),x=spec.stagePersonalLifecycle(s,binding,action),loss=Math.max(0,3-shield),gate=x.state.structures.gate;
 A.deepEqual(s,before);A.equal(x.receipt.structuralDamage,loss);A.equal(gate.points,20-loss);A.equal(gate.parts.pin.points,3-loss);A.equal(gate.parts.frame.points,17);
 A.equal(gate.preservation?.points,shield>3?shield-3:undefined);
});
