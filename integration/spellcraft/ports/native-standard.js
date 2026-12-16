'use strict';
// W14: read-only classification and isolated existing native cast preview.
// This is not a personal Discovery executor, and accepts no client spell objects.
const {ok,int,id}=require('../valcrest_spellcraft_work/modular_transaction');
const {isDeepStrictEqual:same}=require('node:util');
const sc=require('../valcrest_spellcraft_work/spellcraft');
const registry=require('../valcrest_spellcraft_work/registry.json');
// Decision 59 (author, 16.12.2026): the personal rank of a native core is its
// existing mastery (0-IV from core XP, decision 45), at least I.
const PERSONAL_RANK_MAPPING='native-mastery-min-1';
const personalRank=mastery=>{ok(int(mastery,0,4),'NATIVE_MASTERY');return Math.max(1,mastery);};
const kinds={dmg:'actor',heal:'self',shield:'self',coat:'weapon',haste:'self',levit:'self',deflect:'self'};
function describe(row){
 if(row.kind!=='core'||!row.native)return null;
 const n=row.native,target=kinds[n.kind];
 ok(target&&int(row.costs.baseMana,1)&&row.maxRank===20,'NATIVE_PROFILE_DRIFT');
 const forms=registry.forms.filter(form=>sc.checkModifiers(row.id,{form,runeSlots:0}).valid);
 const traits=Object.keys(registry.traits).filter(trait=>forms.some(form=>sc.checkModifiers(row.id,{form,traits:[trait],runeSlots:0}).valid));
 return {capabilityId:'native_standard',operationId:n.kind,target,trigger:'cast',contexts:['combat'],
  nativeMaxRank:20,personalRankMapping:PERSONAL_RANK_MAPPING,forms,traits,modifierValidation:'structural-only',
  costAuthority:'spellStats/payCost',eligibilityAuthority:'native-host',previewOnly:true};
}
function modifiers(effectId,selection){
 const c=require('./catalog'),row=c.spellSnapshot().entries.find(e=>e.id===effectId);
 ok(row?.nativeProfile,'UNKNOWN_NATIVE_STANDARD');
 return sc.checkModifiers(effectId,selection);
}
// Existing native progression and modifier quotes. A read does not lend rank,
// grant mastery, change the spellbook, or execute a personal Discovery profile.
function context(open,binding){
 const c=require('./catalog'),row=c.spellSnapshot().entries.find(e=>e.id===binding?.effectId);
 ok(row?.nativeProfile&&binding.catalogRevision===c.revision&&binding.verified===true&&binding.turnAllowed===true&&id(binding.spellId)&&typeof open==='function','NATIVE_PREVIEW_CONTEXT');
 const game=open(),s=game.S(),combat=game.C(),hero=game.H();
 ok(s.combat===combat&&combat&&game.persistValid(s)&&s.persist?.run_id===binding.runId&&s.persist.revision===binding.saveRevision&&combat.round===binding.round,'NATIVE_PREVIEW_STALE');
 const spell=s.spells.find(e=>e.id===binding.spellId),native=game.CORES[row.id];
 ok(spell?.core===row.id&&hero.cores.includes(row.id)&&native&&!native.fus&&native.k===row.native.kind&&native.el===row.native.element&&native.m===row.costs.baseMana&&same(native.dc??null,row.native.dice)&&(native.cond??null)===row.native.condition,'NATIVE_PREVIEW_PROFILE');
 if(row.nativeProfile.target==='actor')ok(combat.target===binding.targetId&&combat.en.some(e=>e.id===binding.targetId&&e.hp>0),'NATIVE_PREVIEW_TARGET');
 return {c,row,game,s,combat,hero,spell,native};
}
function inspectExisting(open,binding){
 const {c,row,game,s,spell}=context(open,binding);
 ok(['coreLv','coreRank','spellRank','coreXP','spellStats'].every(k=>typeof game[k]==='function'),'NATIVE_PROGRESSION_PORTS');
 const before=structuredClone(s),level=game.coreLv(row.id),rank=game.coreRank(row.id),xp=game.coreXP(row.id);
 ok(int(level,1,20)&&int(rank,0,4)&&int(xp)&&game.spellRank(spell)===rank,'NATIVE_PROGRESSION_DRIFT');
 const stats=game.spellStats(spell);
 ok(int(stats.mana)&&int(stats.hpCost)&&int(stats.d,0)&&int(stats.s,1)&&Number.isFinite(stats.x)&&stats.x>=0&&typeof stats.t==='string','INVALID_NATIVE_QUOTE');
 ok(same(s,before),'NATIVE_QUOTE_MUTATED');
 return c.freeze({effectId:row.id,status:'native-read-only',catalogRevision:c.revision,coreLevel:level,coreXP:xp,masteryRank:rank,
  form:spell.form,runes:structuredClone(spell.runes??[]),traits:structuredClone(spell.traits??[]),amplification:spell.amp??0,
  quote:{mana:stats.mana,hpCost:stats.hpCost,dice:stats.d,sides:stats.s,multiplier:stats.x,target:stats.t},personalRankMapping:PERSONAL_RANK_MAPPING,personalRank:personalRank(rank)});
}
// Caller supplies a trusted, disposable native host, with I/O disabled, already
// containing a legitimately learned native spell and verified target/turn.
function preview(open,binding){
 const {c,row,game,s,hero,spell}=context(open,binding);
 const before=structuredClone(s),mana=hero.mana,hp=hero.hp,stats=game.spellStats(spell);
 ok(int(stats.mana)&&int(stats.hpCost),'INVALID_NATIVE_QUOTE');
 const paid=game.payCost(stats,spell);
 if(!paid){ok(same(s,before),'NATIVE_FAILED_PAYMENT_MUTATED');return c.freeze({effectId:row.id,status:'insufficient-resources',catalogRevision:c.revision,quotedMana:stats.mana,quotedHp:stats.hpCost});}
 const manaSpent=mana-hero.mana,hpSpent=hp-hero.hp;
 ok(int(manaSpent)&&int(hpSpent),'INVALID_NATIVE_PAYMENT');
 game.cast(spell,0);
 const restored=JSON.parse(JSON.stringify(s));ok(game.persistValid(restored),'INVALID_NATIVE_PREVIEW_SAVE');
 return c.freeze({effectId:row.id,status:'preview',catalogRevision:c.revision,quotedMana:stats.mana,quotedHp:stats.hpCost,manaSpent,hpSpent,stateDigest:c.hash(restored)});
}
// T2: isolated *whole native turn*, not merely the cast primitive. Reuse
// the exact castNow path including hourglass, enemy turn and heroTurnStart.
// The caller owns isolation; this is never personal entitlement or live UI.
function previewTurn(open,binding){
 const {c,row,game,s,combat,hero,spell}=context(open,binding),u=game.U();
 require('./host').assertCanAdvance(s);
 ok(u&&!u.busy&&!u.play&&u.sim===true&&typeof game.heroAct==='function','NATIVE_TURN_CONTEXT');
 const before=structuredClone(s),round=combat.round;
 // heroAct's false-return branch still invokes the Combat2 observation
 // bridge, which can populate its cache. Reject unaffordable actions before
 // entering that boundary, using the original payCost eligibility rule.
 const initial=game.spellStats(spell);
 ok(int(initial.mana)&&int(initial.hpCost)&&same(s,before),'INVALID_NATIVE_QUOTE');
 if(initial.hpCost?hero.hp<=initial.hpCost:hero.mana<initial.mana){
  return c.freeze({effectId:row.id,status:'insufficient-resources',catalogRevision:c.revision,quote:{mana:initial.mana,hp:initial.hpCost}});
 }
 let acted=false,invocations=0,quote,paid,charge;
 game.heroAct(()=>{
  ok(++invocations===1,'NATIVE_TURN_REPEATED');
  const st=game.spellStats(spell),mana=hero.mana,hp=hero.hp;
  ok(int(st.mana)&&int(st.hpCost),'INVALID_NATIVE_QUOTE');
  quote={mana:st.mana,hp:st.hpCost};
  if(!game.payCost(st,spell))return false;
  paid={mana:mana-hero.mana,hp:hp-hero.hp};
  ok(int(paid.mana)&&int(paid.hp),'INVALID_NATIVE_PAYMENT');
  charge=combat.hourglass?1:0;combat.hourglass=false;
  game.cast(spell,charge);acted=true;
  return true;
 });
 ok(invocations===1,'NATIVE_TURN_NOT_EXECUTED');
 if(!acted){
  ok(same(s,before),'NATIVE_FAILED_PAYMENT_MUTATED');
  return c.freeze({effectId:row.id,status:'insufficient-resources',catalogRevision:c.revision,quote});
 }
 const restored=JSON.parse(JSON.stringify(s));ok(game.persistValid(restored),'INVALID_NATIVE_PREVIEW_SAVE');
 return c.freeze({effectId:row.id,status:'turn-preview',catalogRevision:c.revision,quote,paid,charge,
  roundBefore:round,roundAfter:restored.combat?.round??null,combatEnded:!restored.combat,
  stateDigest:c.hash(restored),personalRankMapping:PERSONAL_RANK_MAPPING});
}
module.exports={describe,modifiers,inspectExisting,preview,previewTurn,personalRank,PERSONAL_RANK_MAPPING};
