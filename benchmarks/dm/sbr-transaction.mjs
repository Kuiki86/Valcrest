// SBR V1.4K: transactional boundary prototype. Standalone synthetic engine.
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
const make=()=>({revision:1,gold:10,mana:5,inventory:{},paid:false,combat:false,combatAllowed:false,learned:['spe001'],offer:{id:'ite001',price:3},spell:{id:'spe001',cost:2,target:'npc001'},present:['npc001'],wage:4,ledger:{}});
const fields={buy:['id','rev','op','item','amount'],cast:['id','rev','op','spell','target'],pay:['id','rev','op'],fight:['id','rev','op'],narrate:['id','rev','op']};
function healthy(s){return s&&Number.isSafeInteger(s.revision)&&s.revision>=1&&Number.isSafeInteger(s.gold)&&s.gold>=0&&Number.isSafeInteger(s.mana)&&s.mana>=0&&typeof s.paid==='boolean'&&typeof s.combat==='boolean'&&typeof s.combatAllowed==='boolean'&&!(s.combat&&!s.combatAllowed)&&Array.isArray(s.learned)&&Array.isArray(s.present)&&s.offer&&Number.isSafeInteger(s.offer.price)&&s.offer.price>0&&typeof s.offer.id==='string'&&s.spell&&Number.isSafeInteger(s.spell.cost)&&s.spell.cost>=0&&typeof s.spell.id==='string'&&typeof s.spell.target==='string'&&Number.isSafeInteger(s.wage)&&s.wage>0&&s.inventory&&s.ledger&&typeof s.ledger==='object'}
function execute(s,p){
 if(!healthy(s))return {ok:false,why:'invalid-state',state:s};
 if(!p||typeof p!=='object'||Array.isArray(p)||typeof p.id!=='string'||!/^txn[0-9]{1,8}$/.test(p.id)||!Object.hasOwn(fields,p.op)||Object.keys(p).some(k=>!fields[p.op].includes(k))||fields[p.op].some(k=>!Object.hasOwn(p,k)))return {ok:false,why:'invalid-proposal',state:s};
 const fingerprint=JSON.stringify(fields[p.op].map(k=>p[k]));
 if(Object.hasOwn(s.ledger,p.id))return s.ledger[p.id]===fingerprint?{ok:true,replay:true,state:s}:{ok:false,why:'id-conflict',state:s};
 if(p.rev!==s.revision)return {ok:false,why:'stale',state:s};
 const next=structuredClone(s);
 switch(p.op){
 case 'buy':if(p.item!==s.offer.id||!/^ite[0-9]+$/.test(p.item)||p.amount!==s.offer.price||s.gold<p.amount)return {ok:false,why:'denied',state:s};next.gold-=p.amount;next.inventory[p.item]=(next.inventory[p.item]||0)+1;break;
 case 'cast':if(!s.learned.includes(p.spell)||p.spell!==s.spell.id||p.target!==s.spell.target||!s.present.includes(p.target)||s.mana<s.spell.cost)return {ok:false,why:'denied',state:s};next.mana-=s.spell.cost;break;
 case 'pay':if(s.paid)return {ok:false,why:'denied',state:s};next.gold+=s.wage;next.paid=true;break;
 case 'fight':if(!s.combatAllowed||s.combat)return {ok:false,why:'denied',state:s};next.combat=true;break;
 case 'narrate':break;
 }
 next.revision++;next.ledger[p.id]=fingerprint;if(!healthy(next))return {ok:false,why:'invalid-result',state:s};
 return {ok:true,state:next};
}
const checks=[];function check(name,fn){fn();checks.push(name)}
const p=(op,extra={})=>({id:'txn1',rev:1,op,...extra});
const buy=p('buy',{item:'ite001',amount:3});
check('buy',()=>{const r=execute(make(),buy);assert(r.ok);assert.equal(r.state.gold,7);assert.equal(r.state.inventory.ite001,1)});
check('exact replay',()=>{const r=execute(make(),buy),q=execute(r.state,buy);assert(q.ok&&q.replay);assert.deepEqual(q.state,r.state)});
check('conflicting replay',()=>{const r=execute(make(),buy);assert(!execute(r.state,{...buy,amount:2}).ok)});
check('stale concurrent request',()=>{const r=execute(make(),buy);assert(!execute(r.state,{...buy,id:'txn2'}).ok)});
check('pay once',()=>{const r=execute(make(),p('pay'));assert(r.ok&&r.state.paid);assert.equal(r.state.gold,14);assert(!execute(r.state,p('pay',{id:'txn2',rev:2})).ok)});
check('cast',()=>{const r=execute(make(),p('cast',{spell:'spe001',target:'npc001'}));assert(r.ok);assert.equal(r.state.mana,3)});
check('fight authorized',()=>assert(execute({...make(),combatAllowed:true},p('fight')).ok));
for(const [name,mut,proposal] of [
 ['missing gold',s=>delete s.gold,buy],['missing offer',s=>delete s.offer,buy],['negative balance',s=>s.gold=-1,buy],['contradictory combat',s=>s.combat=true,p('narrate')],['missing revision',s=>delete s.revision,buy],['missing ledger',s=>delete s.ledger,buy],['insufficient funds',s=>s.gold=2,buy],['price manipulation',s=>{}, {...buy,amount:1}],['foreign item',s=>{}, {...buy,item:'ite002'}],['extra mutation',s=>{}, {...buy,gold:999}],['unknown op',s=>{},p('constructor')],['prototype id',s=>{}, {...buy,id:'__proto__'}],['invalid target',s=>{},p('cast',{spell:'spe001',target:'npc002'})],['insufficient mana',s=>s.mana=1,p('cast',{spell:'spe001',target:'npc001'})],['unknown spell',s=>{},p('cast',{spell:'spe002',target:'npc001'})],['fight blocked',s=>{},p('fight')],['missing target',s=>s.present=[],p('cast',{spell:'spe001',target:'npc001'})],['invalid price state',s=>s.offer.price=-3,buy]
])check(name,()=>{const s=make();mut(s);const before=structuredClone(s);const r=execute(s,proposal);assert(!r.ok,name);assert.deepEqual(s,before);assert.deepEqual(r.state,before)});
let accepted=0,rejected=0,replays=0;for(let seed=0;seed<100;seed++){let s=make();for(let i=0;i<50;i++){const op=['buy','cast','pay','fight','narrate'][(seed+i)%5];const proposal={id:'txn'+(i+1),rev:s.revision,op,...(op==='buy'?{item:'ite001',amount:3}:op==='cast'?{spell:'spe001',target:'npc001'}:{})};if((seed+i)%7===0)proposal.rev--;const before=structuredClone(s);const r=execute(s,proposal);assert.deepEqual(s,before);if(r.ok){accepted++;s=r.state;assert(healthy(s));const replay=execute(s,proposal);assert(replay.ok&&replay.replay);assert.deepEqual(replay.state,s);replays++}else{rejected++;assert.deepEqual(r.state,s)}}}
const report={method:'synthetic single-process immutable transition tests; no actual host integration, durable storage, concurrent execution, authorization of narrative proposals, or real models; ledger unbounded',checks,stress:{sequences:100,turns:5000,accepted,rejected,replays}};
await fs.writeFile('dm-sbr-transaction-report.json',JSON.stringify(report,null,2));console.log(JSON.stringify(report));
