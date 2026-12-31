'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..'),basis=fs.readFileSync(path.join(root,'data/app/01-basis.js'),'utf8'),combat=fs.readFileSync(path.join(root,'data/app/04-kampf.js'),'utf8').replace('function mkEnemy(e)',fs.readFileSync(path.join(root,'data/app/04i-npc-ausruestung.js'),'utf8')+'\nfunction mkEnemy(e)');
const range=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i);return s.slice(i,j);};
let c,hero={hp:20},S={inv:{items:[]}};
let roll=.1;const math=Object.create(Math);math.random=()=>roll;
/* Affixe der Beute prüft tests/waffen-handel-browser.cjs; hier geht es um Besitz und Anzahl. */const env={wbeute:i=>i,Math:math,C:()=>c,H:()=>hero,S,inG:(x,y)=>x>=0&&y>=0&&x<5&&y<5,gk:(x,y)=>x+','+y};
const ctx=vm.createContext(env);
vm.runInContext(range(basis,'const IT={','/* Icons: game-icons.net')+'\n'+range(combat,'const NPC_GEAR_LEGACY_HANDS=','function mkEnemy(e)')+'\n globalThis.api={IT,npcGearInit,npcGearApply,npcGearValid,npcGearLootProfile,npcGearLootOwnership,npcGearClaimVictory,npcGearTrapClaimRecovered};',ctx);
const E=ctx.api,copy=x=>JSON.parse(JSON.stringify(x));let checks=0;
const eq=(a,b)=>{assert.deepEqual(copy(a),copy(b));checks++},ok=(a,v=true)=>{assert.equal(a,v);checks++};
const item=(uid,def,extra={})=>({uid,def,rar:1,rot:2,x:2,y:3,placed:true,bonus:{dmg:1,ac:0},...extra});
const actor=(id,items,hp=0,extra={})=>{const e={id,hp,tier:'normal',familyId:'NPC-001',...extra};ok(E.npcGearInit(e,items));return e;};
const init=(en,extra={})=>{hero.hp=20;S.inv.items=[];c={en,round:2,...extra};return c;};
const award=()=>E.npcGearClaimVictory(c);
const ids=()=>S.inv.items.map(i=>i.uid).sort();
E.IT.wurfmesser={k:'waffe'};E.IT.eisenfalle={k:'werkzeug'};
let a=actor('a',[item('sword','dolch'),item('shield','buckler'),item('pot','heiltrank')]);
let b=actor('b',[item('fled','dolch')],12,{fled:true});
let y=actor('y',[item('yield','dolch')],0,{yielded:true});
let summon=actor('sum',[item('sumitem','dolch')],0,{summon:true});
let legacy={id:'legacy',hp:0,tier:'normal'};
const trap=item('intact-trap','eisenfalle',{placed:false});
const thrown=item('throw','wurfmesser',{title:'Original',dur:42});
init([a,b,y,summon,legacy],{npcGround:[{from:'a',item:thrown,x:2,y:2,round:1},{from:'b',item:item('fled-throw','wurfmesser'),x:3,y:2,round:1}],npcTraps:[{uid:'intact-trap',def:'eisenfalle',owner:'a',x:1,y:1,state:'recovered'}],npcTrapStock:[trap]});
ok(E.npcGearLootProfile(a));ok(E.npcGearLootProfile(legacy),false);ok(E.npcGearLootOwnership(c));const original=copy(a.npcGear.items);
const out=award();ok(out.ok);eq(ids(),['intact-trap','sword']);eq(out.blocked,[]);ok(a.npcGear.claimed);ok(E.npcGearValid(a.npcGear));eq(a.npcGear.items,[]);
eq(S.inv.items.find(i=>i.uid==='sword'),{...original[0],placed:false});ok(!S.inv.items.some(i=>i.uid==='throw'));
eq(c.npcGround.map(g=>g.item.uid),['fled-throw']);eq(c.npcTraps[0].state,'claimed');ok(!b.npcGear.claimed&&!y.npcGear.claimed&&!summon.npcGear.claimed);
c=copy(c);const saved=copy(S.inv.items);S.inv.items=saved;eq(award().items,[]);eq(ids(),['intact-trap','sword']);
// Special counted ammo drops independently of the ordinary lottery; no duplicate after load.
a=actor('a',[item('bow','kurzbogen'),item('ammo','pfeile',{units:3,npcArrow:'gift'})]);b=actor('b',[item('axe','streitaxt')]);init([a,b]);let old=copy(a.npcGear);let r=award();ok(r.ok);eq(r.blocked,[]);eq(ids(),['ammo','axe','bow']);eq(S.inv.items.find(i=>i.uid==='ammo').units,3);ok(a.npcGear.claimed);ok(b.npcGear.claimed);eq(award().items,[]);
// No commit for an active opponent, dead hero, nonlethal duel, or stale encounter object.
for(const reason of ['alive','dead-hero','duel','stale']){
 a=actor('a',[item('w','dolch')],reason==='alive'?2:0);init([a],reason==='duel'?{duel:true}:{});if(reason==='dead-hero')hero.hp=0;old=copy(a.npcGear);r=E.npcGearClaimVictory(reason==='stale'?copy(c):c);ok(r.ok,false);eq(ids(),[]);eq(a.npcGear,old);
}
// Duplicate across actors, ground, player inventory, trap state, owner ID and malformed state fails atomically.
for(const reason of ['actor','ground','player','trap','owner','invalid','orphan-ground','missing-trap-stock','overflow']){
 a=actor('a',[item('w','dolch')]);b=actor('b',[item('x','dolch')]);init([a,b]);
 if(reason==='actor')b.npcGear.items[0].uid='w';
 if(reason==='ground')c.npcGround=[{from:'a',item:item('w','wurfmesser'),x:1,y:1}];
 if(reason==='player')S.inv.items=[item('w','dolch')];
 if(reason==='trap')c.npcTraps=[{uid:'w',def:'eisenfalle',owner:'a',x:1,y:1,state:'recovered'}];
 if(reason==='owner')b.npcGear.owner='a';
 if(reason==='invalid')b.npcGear.slots.main='absent';
 if(reason==='orphan-ground')c.npcGround=[{from:'z',item:item('g','wurfmesser'),x:1,y:1}];
 if(reason==='missing-trap-stock')c.npcTraps=[{uid:'t',def:'eisenfalle',owner:'a',x:1,y:1,state:'recovered'}];
 if(reason==='overflow')b.npcGear.revision=Number.MAX_SAFE_INTEGER;
 const before=copy({c,items:S.inv.items});r=award();ok(r.ok,false);eq({c,items:S.inv.items},before);
}
// Consumable spent before victory cannot return.
a=actor('a',[item('p','heiltrank'),item('w','dolch')]);ok(E.npcGearApply(a,{kind:'consume',uid:'p',revision:0}).ok);init([a]);ok(award().ok);eq(ids(),['w']);
// At the exact 35% boundary no equipment, even after repeat claim or JSON restore.
roll=.35;a=actor('a',[item('w','dolch'),item('s','holzschild')]);init([a]);ok(award().ok);eq(ids(),[]);ok(a.npcGear.claimed);c=copy(c);eq(award().items,[]);
roll=.34;a=actor('a',[item('w','dolch'),item('s','holzschild')]);init([a]);ok(award().ok);eq(ids(),['w']);
roll=.1;
// Host wiring: profiled normals and elites (Entscheidung 246) and normal animals (Entscheidung 228) skip the random equipment drop; legacy, boss and elites without a weapon retain it.
ok(combat.includes('const owned=npcGearClaimVictory(c),loot=owned.items'));
ok(combat.includes("const drops=npcGearLootProfile(e)&&!(e.ez?.ohne)||foeTier(e)&&e.tier==='normal'?0:e.tier==='boss'?2:e.tier==='elite'?1:(Math.random()<.35?1:0)"));
ok(E.npcGearLootProfile({...a,tier:'elite'}),true);ok(E.npcGearLootProfile({...a,tier:'boss'}),false);
console.log(JSON.stringify({checks,scope:'native victory ownership transfer functions in VM; no full browser/save host, no counted ammunition or new item registration'},null,2));
