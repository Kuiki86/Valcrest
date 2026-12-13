'use strict';
// Trusted host geometry; no parallel weather, terrain or resistance model.
const m=require('./modular_transaction'), units=require('./combatant'), f=require('./force_engine'), z=require('./nullzone_engine'), t=require('./temporal_engine');
const {ok,int,id,xy}=m, SPELL='pair:G-026:hexblitz';
const key=p=>`${p.x},${p.y}`;
const cell=(s,p)=>p&&f.inside(s,p)&&(p.z??0)===0&&Object.keys(p).every(k=>['x','y','z'].includes(k));
function validChainProfile(p){return p&&p.kind==='chain-lightning'&&Object.keys(p).every(k=>['kind','damage','retentionPct','maxTargets','range'].includes(k))&&int(p.damage,1,1000000)&&int(p.retentionPct,1,100)&&int(p.maxTargets,1,8)&&int(p.range,1,32);}
// Pure reusable route validation. First arc can travel through air; subsequent arcs need a conductive intermediate path (adjacent endpoints need none).
// Host provides only authorized, visible cells and eligible targets, plus authoritative conductivity (wet/metal etc.).
function plan(s,{origin,links,conductiveCells,range,maxTargets}={}){
 ok(cell(s,origin)&&int(range,1,32)&&int(maxTargets,1,8)&&Array.isArray(links)&&links.length>=1&&links.length<=maxTargets&&Array.isArray(conductiveCells)&&conductiveCells.length<=s.arena.width*s.arena.height&&conductiveCells.every(p=>cell(s,p)),'INVALID_CHAIN_PLAN');
 const conducting=new Set(conductiveCells.map(key)),seen=new Set();let from=origin;
 return links.map((l,i)=>{
  const a=units.get(s,l?.targetId);ok(id(l?.targetId)&&a?.hp>0&&!seen.has(l.targetId),'INVALID_CHAIN_TARGET');seen.add(l.targetId);
  const p=l.path;ok(Array.isArray(p)&&p.length>=2&&p.length<=range+1&&p.every(q=>cell(s,q))&&f.same(p[0],from)&&f.same(p.at(-1),a.position)&&new Set(p.map(key)).size===p.length,'INVALID_CHAIN_PATH');
  for(let j=1;j<p.length;j++)ok(Math.abs(p[j].x-p[j-1].x)+Math.abs(p[j].y-p[j-1].y)===1,'INVALID_CHAIN_PATH');
  // Refuse rather than reveal why a hidden/protected route was unavailable; host must filter all raw receipts.
  ok(p.every(q=>!s.arena.blocked.some(b=>f.same(b,q))&&!s.arena.protected.some(b=>f.same(b,q))&&!z.contains(s,q)),'CHAIN_PATH_BLOCKED');
  if(i)ok(p.slice(1,-1).every(q=>conducting.has(key(q))),'CHAIN_NOT_CONDUCTIVE');
  // Another body may not be skipped in a path; avoids invisible unintended contacts and duplicate damage.
  ok(p.slice(1,-1).every(q=>!units.entries(s).some(([,u])=>u.hp>0&&f.same(u.position,q))),'CHAIN_INTERMEDIATE_OCCUPIED');
  from=a.position;return {targetId:l.targetId,path:p.map(xy)};
 });
}
function strike(state,r){return m.transact(state,r,'companion-chain',['unitId','abilityId','links','conductiveCells','hostCheck'],(s,r,emit)=>{
 const found=units.summon(s,r.unitId);ok(found,'UNKNOWN_SUMMON');const {group:g,unit:u}=found;
 ok(g.spellId===SPELL,'CHAIN_WRONG_PROFILE');const policy=require('./summon_engine').attackPolicy(s,u.id),p=u.original.abilityProfiles?.[r.abilityId];
 ok(policy.allows('special',r.abilityId)&&validChainProfile(p),'CHAIN_NOT_ALLOWED');
 const flags=['initiativeConfirmed','authorized','visible','hostile','commandAllowed','lineOfEffect','singleCell','conductivityConfirmed'];const h=r.hostCheck;
 ok(h&&Object.keys(h).every(k=>flags.includes(k))&&flags.every(k=>h[k]===true),'CHAIN_HOST_REQUIRED');
 ok(policy.available&&u.command!=='follow'&&s.actors[g.ownerId].hp>0&&!t.isStased(s,u.id)&&!t.isStased(s,g.ownerId),'CHAIN_ACTION_UNAVAILABLE');
 ok(Array.isArray(r.links)&&r.links.every(l=>l&&Object.keys(l).every(k=>['targetId','path','concentrationChecks','shieldConfirmation'].includes(k))&&l.targetId!==u.id&&l.targetId!==g.ownerId&&units.summon(s,l.targetId)?.group.ownerId!==g.ownerId),'INVALID_CHAIN_TARGET');
 const routes=plan(s,{origin:u.position,links:r.links,conductiveCells:r.conductiveCells,range:p.range,maxTargets:p.maxTargets});
 const ctx={sourceId:u.id,ownerId:g.ownerId,castId:g.id,spellId:g.spellId,abilityId:r.abilityId};const ev=(type,detail)=>emit(type,{...ctx,...detail});
 const base=require('./summon_scaling').scale(p.damage,g.coreLevel),results=[];let amount=base;
 for(const [i,route] of routes.entries()){
  if(!amount||!units.summon(s,u.id)||!units.get(s,route.targetId)?.hp)break;
  const l=r.links[i],a=units.get(s,route.targetId);
  // Recheck path after previous effects; no new target chosen mid-transaction.
  if(route.path.some(q=>s.arena.blocked.some(b=>f.same(b,q))||s.arena.protected.some(b=>f.same(b,q))||z.contains(s,q)))break;
  const result=require('./damage_engine').hit(s,{id:r.id+'.'+i,expectedRevision:s.revision,sourceId:u.id,targetId:route.targetId,spellId:g.spellId,castId:g.id,damage:amount,element:'blitz',delivery:'beam',magical:true,path:route.path,canContinue:false,counterSucceeded:false,...(l.concentrationChecks?{concentrationChecks:l.concentrationChecks}:{}),...(l.shieldConfirmation?{shieldConfirmation:l.shieldConfirmation}:{})},route.path[0],'chain');
  ok(result.ok,result.code);ok(!result.replayed,'NESTED_DAMAGE_REPLAY');
  for(const [k,v] of Object.entries(result.state))if(!['revision','receipts','outbox','chronicle'].includes(k))s[k]=v;
  const hit=result.receipt.original,loss=hit?.hpLoss??0;for(const {id,type,committed,...detail} of result.events)ev(type,detail);
  const blocked=!hit||!!hit.stasisBlocked;const end=blocked?(result.events.find(x=>x.type==='barrier.hit'||x.type==='terrain.intercepted')?.position??xy(a.position)):xy(a.position);
  ev('chain.linkResolved',{targetId:route.targetId,from:route.path[0],to:end,outcome:blocked?'blocked':'hit'});
  results.push({targetId:route.targetId,hpLoss:loss,blocked});if(blocked)break;amount=Math.floor(amount*p.retentionPct/100);
 }
 const remaining=units.summon(s,u.id);if(remaining)remaining.unit.lastActionRound=s.chronicle.round;
 ev('summon.specialResolved',{outcome:results.length?'resolved':'blocked',amount:results.length});return {links:results};
 });}
module.exports={validChainProfile,plan,strike};
