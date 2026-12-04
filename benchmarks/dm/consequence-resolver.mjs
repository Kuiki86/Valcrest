// V1.7B isolated consequence resolver: synthetic state, not the production host.
// Authoritative amounts and eligibility are supplied by the engine, never the proposal.
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const defs={purchase:{item:'ite',merchant:'npc'},cast:{spell:'spe',target:'npc'},completeJob:{job:'job'},completeQuest:{quest:'qst'},travel:{location:'loc'},requestCheck:{skill:'skl'},proposeCombat:{encounter:'enc'},converse:{npc:'npc'}};
const make=()=>({rev:12,scene:'scn001',gold:10,mana:3,maxMana:6,manaAcc:0,xp:0,minutes:420,awake:0,exhaustion:0,location:'loc001',inventory:{},paid:false,questDone:false,combat:false,pending:null,talk:null,ledger:{},visible:['npc001','ite001','spe001','job001','qst001','loc001','loc002','skl001','enc001'],authorized:{purchase:true,cast:true,completeJob:true,completeQuest:true,travel:true,requestCheck:true,proposeCombat:true,converse:true},learned:['spe001'],jobReady:true,questReady:true,encounterReady:true});
const db={ite001:{price:2,merchant:'npc001'},spe001:{cost:2,target:'npc001'},job001:{pay:5,xp:8},qst001:{xp:20},loc002:{from:'loc001',minutes:30},skl001:{dc:15},enc001:{enemy:'Raeuber'}};
const exact=(x,keys)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.getPrototypeOf(x)===Object.prototype&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const reject=why=>({ok:false,why});
function calculate(s,r){
 if(!exact(r,['v','rev','scene','id','type','intent','args'])||r.v!==1||typeof r.id!=='string'||!/^req[0-9]{1,8}$/.test(r.id)||!['preview','proposal'].includes(r.type)||!Object.hasOwn(defs,r.intent))return reject('format');
 const def=defs[r.intent];if(!exact(r.args,Object.keys(def)))return reject('args');
 for(const [k,prefix] of Object.entries(def))if(typeof r.args[k]!=='string'||!new RegExp('^'+prefix+'[0-9]+$').test(r.args[k])||!s.visible.includes(r.args[k]))return reject('reference');
 if(s.rev!==r.rev||s.scene!==r.scene)return reject('stale');
 if(!s.authorized[r.intent])return reject('not-authorized');
 const a=r.args,n=structuredClone(s);
 switch(r.intent){
 case 'purchase':{const item=db[a.item];if(!item||item.merchant!==a.merchant||s.gold<item.price)return reject('purchase');n.gold-=item.price;n.inventory[a.item]=(n.inventory[a.item]||0)+1;break}
 case 'cast':{const spell=db[a.spell];if(!spell||!s.learned.includes(a.spell)||s.mana<spell.cost||a.target!==spell.target)return reject('cast');n.mana-=spell.cost;break}
 case 'completeJob':{const job=db[a.job];if(!job||s.paid||!s.jobReady)return reject('job');n.paid=true;n.gold+=job.pay;n.xp+=job.xp;break}
 case 'completeQuest':{const q=db[a.quest];if(!q||s.questDone||!s.questReady)return reject('quest');n.questDone=true;n.xp+=q.xp;break}
 case 'travel':{const loc=db[a.location];if(!loc||s.location!==loc.from||s.combat)return reject('travel');n.location=a.location;n.minutes+=loc.minutes;n.awake+=loc.minutes/60;n.exhaustion=Math.min(6,Math.max(0,Math.floor((n.awake-18)/4)+1))*(n.awake>18?1:0);n.manaAcc+=loc.minutes*n.maxMana/720;const gain=Math.floor(n.manaAcc);n.mana=Math.min(n.maxMana,n.mana+gain);n.manaAcc-=gain;break}
 case 'requestCheck':if(s.pending||!db[a.skill])return reject('check');n.pending={skill:a.skill,dc:db[a.skill].dc};break;
 case 'proposeCombat':if(s.combat||!s.encounterReady||!db[a.encounter])return reject('combat');n.combat=true;break;
 case 'converse':if(s.combat)return reject('dialogue');n.talk=a.npc;break;
 }
 return {ok:true,next:n,changes:Object.fromEntries(Object.keys(n).filter(k=>JSON.stringify(s[k])!==JSON.stringify(n[k])).map(k=>[k,n[k]]))};
}
function preview(s,r){const p=calculate(s,{...r,type:'preview'});return p.ok?{ok:true,rev:s.rev,changes:p.changes}:{ok:false,why:p.why}}
function commit(s,r){
 if(r?.type!=='proposal')return {...reject('proposal-required'),state:s};
 if(typeof r.id==='string'&&Object.hasOwn(s.ledger,r.id)){
 const prev=s.ledger[r.id];return prev===JSON.stringify(r)?{ok:true,replay:true,state:s}:{...reject('id-conflict'),state:s};
 }
 const p=calculate(s,r);if(!p.ok)return {...p,state:s};
 p.next.rev++;p.next.ledger[r.id]=JSON.stringify(r);return {ok:true,state:p.next,changes:p.changes};
}
const req=(s,intent,args,id=1)=>({v:1,rev:s.rev,scene:s.scene,id:'req'+id,type:'proposal',intent,args});
const actions=[['purchase',{item:'ite001',merchant:'npc001'}],['cast',{spell:'spe001',target:'npc001'}],['completeJob',{job:'job001'}],['completeQuest',{quest:'qst001'}],['travel',{location:'loc002'}],['requestCheck',{skill:'skl001'}],['proposeCombat',{encounter:'enc001'}],['converse',{npc:'npc001'}]];
let checks=0;
for(const [intent,args] of actions){
 const s=make(),r=req(s,intent,args),before=JSON.stringify(s),p=preview(s,r),c=commit(s,r);assert(p.ok&&c.ok);assert.deepEqual(p.changes,c.changes);assert.equal(JSON.stringify(s),before);assert.equal(c.state.rev,s.rev+1);assert.deepEqual(commit(c.state,r).state,c.state);assert(commit(c.state,r).replay);assert(!commit(c.state,{...r,scene:'scn999'}).ok);checks+=7;
 const blocked=make();blocked.authorized[intent]=false;assert(!commit(blocked,req(blocked,intent,args)).ok);checks++;
}
const negatives=[['purchase',{gold:0}],['cast',{mana:0}],['cast',{learned:[]}],['completeJob',{paid:true}],['completeJob',{jobReady:false}],['completeQuest',{questDone:true}],['completeQuest',{questReady:false}],['travel',{combat:true}],['travel',{location:'loc002'}],['requestCheck',{pending:{skill:'skl001'}}],['proposeCombat',{combat:true}],['proposeCombat',{encounterReady:false}],['converse',{combat:true}]];
for(const [intent,patch] of negatives){const s={...make(),...patch},args=actions.find(a=>a[0]===intent)[1],r=req(s,intent,args),before=JSON.stringify(s);assert(!preview(s,r).ok);assert(!commit(s,r).ok);assert.equal(JSON.stringify(s),before);checks+=3}
let accepted=0,rejected=0,replays=0;
for(let seq=0;seq<100;seq++){let s=make();for(let i=0;i<80;i++){const [intent,args]=actions[(seq*13+i*7)%actions.length];const r=req(s,intent,args,i+1);const before=JSON.stringify(s),p=preview(s,r),c=commit(s,r);assert.equal(p.ok,c.ok);assert.equal(JSON.stringify(s),before);if(c.ok){assert.deepEqual(p.changes,c.changes);s=c.state;assert(commit(s,r).replay);replays++;accepted++}else{assert.deepEqual(c.state,s);rejected++}assert(s.gold>=0&&s.mana>=0&&s.mana<=s.maxMana)}}
const result={method:'synthetic engine-owned catalog and explicitly authored authorization flags; preview never commits; serial execution only; no actual host or model; no spell effect, full combat, day rollover, durable concurrency, or narrative authorization implemented',intents:actions.length,targetedAssertions:checks,sequences:100,turns:8000,accepted,rejected,replays};
await fs.writeFile('dm-consequence-resolver-report.json',JSON.stringify(result,null,2));console.log(JSON.stringify(result));
