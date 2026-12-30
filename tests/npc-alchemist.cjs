'use strict';
const A=require('node:assert/strict'),host=require('./helpers/host.cjs'),fs=require('fs'),path=require('path');
const d=require('../integration/npc-encounter/group-e/variants.json'),pics=require('../integration/npc-encounter/group-e/portrait-manifest.json');
const g=host.load(['newGame','H','C','npcZug','npcTon','npcF','npcV','NPC_FAM','npcGearValid','foeImg','startCombat','mkEnemy','npcAuftritt','npcGearClaimVictory','npcKreuz','npcTodesprobe','npcFamilieZu','npcProfileDefense','npcGearApply','itemPic']);
host.combat(g);
const h=g.H(),s=g.S();h.st.GES=50;h.level=2;h.hp=500;g.U().mc=null;
const roll=(r,fn)=>{const prev=g.math.random;try{g.math.random=()=>r;return fn()}finally{g.math.random=prev}};
function start(name){
 s.combat=null;g.startCombat([{name,level:2,tier:'normal'}],null,{npc:true});
 const c=g.C(),e=c.en[0];c.g.h=[2,2];e.x=2;e.y=1;c.g.t={};delete c.g.combat2;delete c.g.z;
 A.equal(e.familyId,d.id);return e;
}
const reload=()=>{s.combat=JSON.parse(JSON.stringify(s.combat));return g.C().en[0]};
const f=g.NPC_FAM[d.id];
A.deepEqual([f.hp,f.mana,f.mv,f.min,f.st],[d.hp,d.mana,d.move,d.minLevel,d.attributes]);
A.equal(g.npcFamilieZu('Kampfalchemist').id,'NPC-018');
A.equal(g.npcFamilieZu('Leichenalchemist').id,'NPC-019');
const urls=new Set();
for(const v of d.variants){
 const e=start(v.name),gear=e.npcGear;
 A.equal(e.variantId,d.id+'-'+v.key);A.equal(e.ac,2);A.equal(g.npcProfileDefense(e).protection,1);
 A.deepEqual(gear.items.map(i=>i.def),[d.armor,d.weapon,...v.items]);
 A.equal(new Set(gear.items.map(i=>i.uid)).size,5);
 A.ok(g.npcGearValid(gear));A.equal(g.foeImg(e),g.foeImg(reload()));
 for(const prefix of [false,true]){
  if(prefix&&!v.prefix)continue;
  for(const slot of ['m1','m2','w1','w2']){
   const x=structuredClone(e);if(v.prefix)x.npcZ[v.prefix.key]=prefix;x.npcZ.portrait=slot;
   const file=g.foeImg(x);A.equal(file,'img/npc/030/'+(prefix?v.prefix.key:v.key.toLowerCase())+'_'+slot+'.webp');
   const b=fs.readFileSync(path.join(__dirname,'..',file));
   A.equal(b.toString('ascii',8,16),'WEBPVP8 ');A.equal(b.readUInt16LE(26),384);A.equal(b.readUInt16LE(28),384);
   A.equal(require('crypto').createHash('sha256').update(b).digest('hex'),pics[file]);urls.add(file);
  }
 }
}
A.equal(urls.size,24);A.equal(new Set(Object.values(pics)).size,24);
const counts={};
for(let i=0;i<100;i++){
 const e=g.mkEnemy({name:d.name,tier:'normal',level:2}),prev=g.math.random;let j=0;
 try{g.math.random=()=>j++===0?(i+.5)/100:prev();A.ok(g.npcAuftritt(e))}finally{g.math.random=prev}
 counts[e.variantId]=(counts[e.variantId]||0)+1;
}
A.deepEqual(counts,Object.fromEntries(d.variants.map(v=>[d.id+'-'+v.key,v.weight])));
function friend(){
 const e=g.mkEnemy({name:'Bandit',tier:'normal',level:2});A.ok(g.npcAuftritt(e,{fam:'NPC-002',var:'KLINGE'}));
 e.x=1;e.y=1;g.C().en.push(e);return e;
}
const turn=(e,r=0)=>roll(r,()=>g.npcZug(g.C(),e,false));
let e=start('Feldmedikus'),a=friend();a.hp=1;A.ok(turn(e));A.equal(a.hp,7);A.equal(e.npcGear.items.length,4);
e=start('Mutagenist');a=friend();const pack=JSON.stringify(a.npcGear);A.ok(turn(e));
A.equal(a.npcZ.kraft,g.C().round+5);A.equal(JSON.stringify(a.npcGear),pack);A.equal(e.npcGear.items.length,4);
reload();a=g.C().en[1];A.equal(g.npcTon(g.C(),a,null).flat,1);g.C().round+=6;A.equal(g.npcTon(g.C(),a,null).flat,0);
e=start('Giftmischer');h.hc={};A.ok(turn(e));A.equal(h.hc.poisoned,3);
g.C().allies=[{id:'hilfe',name:'Begleiter',kind:'tier',hp:40,max:40,x:1,y:2,cond:{}}];g.C().round+=2;
A.ok(turn(e));A.equal(g.C().allies[0].cond.poisoned,3);A.equal(e.npcGear.items.length,3);
e=start('Bombenmeister');e.npcZ.fanatisch=true;g.C().allies=[{id:'hilfe',name:'Begleiter',kind:'tier',hp:40,max:40,x:1,y:2,cond:{}}];
A.ok(turn(e));A.equal(g.C().allies[0].hp,36);g.C().round+=2;A.ok(turn(e));g.C().round++;
A.ok(turn(e));A.equal(e.npcGear.items.length,2);g.C().round++;A.ok(turn(e));A.equal(e.npcZ.zuendung,g.C().round+1);
e=reload();const hp=h.hp;g.C().round++;A.ok(turn(e));A.equal(e.hp,0);A.ok(h.hp<hp);const after=h.hp;g.npcTodesprobe(g.C());A.equal(h.hp,after);
for(const [r,n] of [[.349,1],[.35,0]]){
 e=start('Feldmedikus');e.hp=0;const items=roll(r,()=>g.npcGearClaimVictory(g.C())).items;A.equal(items.length,n);reload();A.equal(g.npcGearClaimVictory(g.C()).items.length,0);
}
console.log('PASS NPC-030: portraits, 100 rolls, 4 NPC turns, gear, area damage, warning, load, loot');
e=start('Bombenmeister');e.npcZ.fanatisch=false;e.hp=0;
let dice=[0,.999];const prev=g.math.random;g.math.random=()=>dice.shift()??0;
const loot=g.npcGearClaimVictory(g.C()).items;
g.math.random=prev;
A.equal(loot.length,1);A.equal(loot[0].def,'rauchbombe');A.equal(g.itemPic(loot[0].def),'img/item_rauchbombe.webp');
A.notEqual(g.itemPic('feuerbombe'),g.itemPic('rauchbombe'));
