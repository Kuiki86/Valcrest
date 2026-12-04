// V1.7A: intent / consequence contract, research-only.
// Strictly typed request and proposal envelopes; no execution against host.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const defs={
 purchase:{args:{item:'ite',merchant:'npc'},result:['money','inventory']},
 cast:{args:{spell:'spe',target:'npc'},result:['mana','effects']},
 completeJob:{args:{job:'job'},result:['money','xp','jobState']},
 completeQuest:{args:{quest:'qst'},result:['questState','eligibleRewards']},
 travel:{args:{location:'loc'},result:['location','time','manaRegen','exhaustion']},
 requestCheck:{args:{skill:'skl'},result:['pendingCheck']},
 proposeCombat:{args:{encounter:'enc'},result:['combatState']},
 converse:{args:{npc:'npc'},result:['dialogueContext']},
};
const catalog={ite:['ite001'],npc:['npc001','npc002'],spe:['spe001'],job:['job001'],qst:['qst001'],loc:['loc001'],skl:['skl001'],enc:['enc001']};
const snapshot={revision:12,scene:'scn001',catalog,visible:{npc:['npc001'],ite:['ite001'],spe:['spe001'],job:['job001'],qst:['qst001'],loc:['loc001'],skl:['skl001'],enc:['enc001']}};
function record(x){return x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype}
function exact(x,keys){return record(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k))}
function inspect(s,r){
 if(!exact(r,['v','rev','scene','id','type','intent','args']))return {ok:false,why:'shape'};
 if(r.v!==1||r.rev!==s.revision||r.scene!==s.scene)return {ok:false,why:'stale-or-version'};
 if(typeof r.id!=='string'||!/^req[0-9]{1,8}$/.test(r.id)||!['preview','proposal'].includes(r.type)||typeof r.intent!=='string'||!Object.hasOwn(defs,r.intent))return {ok:false,why:'request'};
 const d=defs[r.intent];if(!exact(r.args,Object.keys(d.args)))return {ok:false,why:'args'};
 for(const [key,kind] of Object.entries(d.args)){
 const val=r.args[key];if(typeof val!=='string'||!new RegExp('^'+kind+'[0-9]+$').test(val)||!s.catalog[kind]?.includes(val)||!s.visible[kind]?.includes(val))return {ok:false,why:'reference'};
 }
 return {ok:true,requestId:r.id,revision:s.revision,intent:r.intent,requestedEffects:d.result,authorization:'not-evaluated'};
}
const req=(intent,args,extra={})=>({v:1,rev:12,scene:'scn001',id:'req1',type:'preview',intent,args,...extra});
const positives=Object.entries(defs).map(([intent,d])=>req(intent,Object.fromEntries(Object.entries(d.args).map(([k,t])=>[k,catalog[t][0]]))));
const purchase=positives[0];
const negatives=[null,[],{}, {...purchase,v:2},{...purchase,rev:11},{...purchase,scene:'scn002'},{...purchase,id:'constructor'},{...purchase,type:'execute'},{...purchase,intent:'constructor'},{...purchase,intent:'awardGold'},{...purchase,amount:999},{...purchase,args:{item:'ite001',merchant:'npc001',amount:3}},{...purchase,args:{item:'ite001'}},{...purchase,args:{item:'npc001',merchant:'npc001'}},{...purchase,args:{item:'ite999',merchant:'npc001'}},{...purchase,args:{item:'ite001',merchant:'npc002'}},{...purchase,args:{item:1,merchant:'npc001'}},{...purchase,args:null},{...purchase,args:JSON.parse('{"item":"ite001","merchant":"npc001","__proto__":{}}')}];
for(const r of positives){const before=JSON.stringify(snapshot);const result=inspect(snapshot,r);assert(result.ok);assert.equal(result.authorization,'not-evaluated');assert.equal(JSON.stringify(snapshot),before);assert(inspect(snapshot,{...r,type:'proposal'}).ok)}
for(const r of negatives){const before=JSON.stringify(snapshot);assert(!inspect(snapshot,r).ok,JSON.stringify(r));assert.equal(JSON.stringify(snapshot),before)}
const report={method:'synthetic protocol contract only; validates envelope and visibility, not eligibility, pricing, actual host state, or execution; preview/proposal never mutate; no model calls',intents:defs,positive:positives.length*2,negative:negatives.length,example:purchase,exampleResult:inspect(snapshot,purchase)};
await fs.writeFile('dm-intent-contract-report.json',JSON.stringify(report,null,2));console.log(JSON.stringify({intents:Object.keys(defs).length,positive:report.positive,negative:report.negative}));
