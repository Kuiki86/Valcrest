'use strict';
// Real-host W14 preview evidence. The source save is never passed to a mutable cast.
const A=require('node:assert/strict'),test=require('node:test');
const h=require(require('node:path').resolve(process.argv[2],'tests/helpers/host.cjs'));
const c=require('./catalog'),native=require('./native-standard');
const names=['newGame','startCombat','C','H','CORES','teachSpell','spellStats','payCost','cast','persistInit','persistValid','coreLv','coreRank','spellRank','coreXP','heroAct'];
const rows=c.spellSnapshot().entries.filter(row=>row.nativeProfile);
A.equal(rows.length,35);
const copy=s=>JSON.parse(JSON.stringify(s));
function open(row){
 const g=h.load(names,{seed:7}),combat=h.combat(g),hero=g.H(),s=g.S(),enemy=combat.en[0];
 if(!hero.cores.includes(row.id))hero.cores.push(row.id);
 g.teachSpell(row.id);
 const spell=s.spells.find(x=>x.core===row.id);A.ok(spell,row.id);
 combat.target=enemy.id;enemy.hp=enemy.max=400;enemy.ac=0;enemy.res={};enemy.cond={};hero.hp=5;hero.mana=100;
 g.persistInit();A.ok(g.persistValid(s),row.id);
 return {g,hero,combat,enemy,s,spell};
}
function from(source){
 const g=h.load(names,{seed:7});h.combat(g);
 const s=g.S();for(const k of Object.keys(s))delete s[k];Object.assign(s,copy(source));
 A.ok(g.persistValid(s));return g;
}
function binding(row,x){
 return {effectId:row.id,spellId:x.spell.id,runId:x.s.persist.run_id,saveRevision:x.s.persist.revision,round:x.combat.round,targetId:x.enemy.id,catalogRevision:c.revision,verified:true,turnAllowed:true};
}
for(const row of rows)test(row.id+': actual native adapter cost, effect, isolation and save',()=>{
 const x=open(row),original=copy(x.s),q=binding(row,x),g=from(original);
 const stats=g.spellStats(g.S().spells.find(s=>s.id===q.spellId)),mana=g.H().mana,hp=g.H().hp;
 const r=native.preview(()=>g,q),after=copy(g.S()),combat=g.C(),hero=g.H(),enemy=combat.en.find(e=>e.id===q.targetId);
 A.equal(r.status,'preview');A.equal(r.quotedMana,stats.mana);A.equal(r.quotedHp,stats.hpCost);
 A.equal(r.manaSpent,stats.mana);A.equal(r.hpSpent,stats.hpCost);
 A.equal(hero.mana,mana-r.manaSpent);A.equal(r.stateDigest,c.hash(after));A.ok(g.persistValid(after));A.deepEqual(copy(x.s),original);
 switch(row.native.kind){
  case 'dmg':A.ok(enemy.hp<400);if(row.native.condition)A.ok(enemy.cond[row.native.condition]>0);break;
  case 'heal':A.ok(hero.hp>hp);break;
  case 'shield':A.ok(combat.shield>0);break;
  case 'coat':A.equal(combat.coat.el,row.native.element);A.equal(combat.coat.n,1);break;
  case 'haste':A.equal(combat.hasteUsed,1);A.equal(combat.haste,1);break;
  case 'levit':A.ok(combat.levR>combat.round);break;
  case 'deflect':A.ok(combat.deflR>combat.round);break;
  default:A.fail('unknown native operation '+row.native.kind);
 }
 const poor=from(original);poor.H().mana=stats.mana-1;const before=copy(poor.S());
 const denied=native.preview(()=>poor,q);A.equal(denied.status,'insufficient-resources');A.deepEqual(copy(poor.S()),before);
 const stale=from(original),staleBefore=copy(stale.S());
 A.throws(()=>native.preview(()=>stale,{...q,saveRevision:q.saveRevision+1}),/NATIVE_PREVIEW_STALE/);A.deepEqual(copy(stale.S()),staleBefore);
 A.equal(row.nativeProfile.personalRankMapping,'native-mastery-min-1');A.equal(row.nativeProfile.previewOnly,true);
});

for(const row of rows)test(row.id+': native mastery thresholds and existing modifier quotes are read-only',()=>{
 const x=open(row),q=binding(row,x);
 x.hero.coreXp??={};
 for(const sp of x.s.spells.filter(s=>s.core===row.id))sp.uses=0;
 for(const [xp,rank] of [[0,0],[9,0],[10,1],[29,1],[30,2],[74,2],[75,3],[149,3],[150,4]]){
  x.hero.coreXp[row.id]=xp;
  const before=copy(x.s),stats=x.g.spellStats(x.spell),r=native.inspectExisting(()=>x.g,q);
  A.equal(r.status,'native-read-only');A.equal(r.coreXP,xp);A.equal(r.masteryRank,rank);A.equal(r.coreLevel,x.g.coreLv(row.id));
  A.deepEqual(r.quote,{mana:stats.mana,hpCost:stats.hpCost,dice:stats.d,sides:stats.s,multiplier:stats.x,target:stats.t});
  // Decision 59: personal rank = existing mastery, at least I.
  A.equal(r.personalRankMapping,'native-mastery-min-1');A.equal(r.personalRank,Math.max(1,rank));A.ok(Object.isFrozen(r.quote));A.deepEqual(copy(x.s),before);
 }
 for(const rune of ['echo','blutzoll']){
  if(!x.hero.runes.includes(rune))x.hero.runes.push(rune);
  x.spell.runes=[rune];
  const before=copy(x.s),stats=x.g.spellStats(x.spell),r=native.inspectExisting(()=>x.g,q);
  A.deepEqual(r.runes,[rune]);A.equal(r.quote.mana,stats.mana);A.equal(r.quote.hpCost,stats.hpCost);
  if(rune==='blutzoll'){A.equal(r.quote.mana,0);A.ok(r.quote.hpCost>0);}
  A.deepEqual(copy(x.s),before);
 }
 const before=copy(x.s);
 A.throws(()=>native.inspectExisting(()=>x.g,{...q,saveRevision:q.saveRevision+1}),/NATIVE_PREVIEW_STALE/);
 A.throws(()=>native.inspectExisting(()=>x.g,{...q,verified:false}),/NATIVE_PREVIEW_CONTEXT/);
 A.deepEqual(copy(x.s),before);
});

for(const row of rows)test(row.id+': isolated original complete native turn, payment and busy/revocation guards',()=>{
 const x=open(row),original=copy(x.s),q=binding(row,x),g=from(original);
 g.H().hp=1000;g.H().mana=100;g.C().en[0].hp=g.C().en[0].max=1000;
 const r=native.previewTurn(()=>g,q),after=copy(g.S());
 A.equal(r.status,'turn-preview');A.equal(r.paid.mana,r.quote.mana);A.equal(r.paid.hp,r.quote.hp);
 A.equal(r.stateDigest,c.hash(after));A.equal(r.personalRankMapping,'native-mastery-min-1');A.ok(g.persistValid(after));A.deepEqual(copy(x.s),original);
 A.ok(r.combatEnded||r.roundAfter>=r.roundBefore);
 const poor=from(original);poor.H().mana=0;const before=copy(poor.S());
 A.equal(native.previewTurn(()=>poor,q).status,'insufficient-resources');A.deepEqual(copy(poor.S()),before);
 const busy=from(original);busy.U().busy=true;
 A.throws(()=>native.previewTurn(()=>busy,q),/NATIVE_TURN_CONTEXT/);A.deepEqual(copy(busy.S()),original);
 const paused=from(original);paused.S().spellcraft={experimental:{trial:{revocation:{paused:true}}}};
 const prior=copy(paused.S());A.throws(()=>native.previewTurn(()=>paused,q),/REVOCATION_PENDING/);A.deepEqual(copy(paused.S()),prior);
});

test('whole-turn preflight rejects blood-price equality before native observer can mutate save',()=>{
 const row=rows.find(r=>r.id==='funke'),x=open(row);x.hero.runes.push('blutzoll');x.spell.runes=['blutzoll'];
 const st=x.g.spellStats(x.spell);A.ok(st.hpCost>0);x.hero.hp=st.hpCost;
 const before=copy(x.s),q=binding(row,x);
 const result=native.previewTurn(()=>x.g,q);
 A.equal(result.status,'insufficient-resources');A.equal(result.quote.hp,st.hpCost);A.deepEqual(copy(x.s),before);
});
