const A=require('node:assert/strict'),host=require('./helpers/host.cjs');
const g=host.load(['H','C','newGame','startCombat','npcInfiziert','npcAnsteckung','npcNach','allyAttacked','NPC_FAM']);
host.combat(g);
const h=g.H(),c=g.C(),e=c.en[0];
e.name='Giftmischer';e.variantId='NPC-030-GIFTMISCHER';e.npcZ={};e.npcProfile={schema:1,familyId:'NPC-030'};
let prefixes=0,hits=0;
for(let i=0;i<100;i++){
 const a={...e,npcZ:{}};
 g.math.random=()=>(i+.5)/100;
 g.npcInfiziert(a);
 if(a.npcZ.infiziert)prefixes++;
 const restored=JSON.parse(JSON.stringify(a));
 g.math.random=()=>{throw Error('Präfix erneut gewürfelt')};
 g.npcInfiziert(restored);A.deepEqual(restored.npcZ,a.npcZ);
}
A.equal(prefixes,10);
g.math.random=()=>0;g.npcInfiziert(e);A.equal(e.name,'Infizierter Giftmischer');
for(let i=0;i<100;i++){
 h.disease=0;
 g.math.random=()=>(i+.5)/100;
 g.npcNach(c,e,{},3,false);
 hits+=h.disease;
}
A.equal(hits,5);
g.math.random=()=>{throw Error('unzulässige Probe')};
g.npcNach(c,e,{},4,true);g.npcNach(c,e,{},0,false);
g.npcNach(c,{...e,npcZ:{infiziert:false}},{},3,false);
g.npcNach(c,{...e,variantId:'NPC-030-BOMBENMEISTER'},{},3,false);
g.math.random=()=>0;
for(let i=0;i<8;i++)g.npcNach(c,e,{},1,false);
A.equal(h.disease,5);
const a={id:'freund',kind:'tier',name:'Wolf',hp:30,cond:{}};
A.ok(g.npcAnsteckung(c,e,false,1,a));A.equal(a.cond.diseased,1);
c.scSummon={allyId:'untot',key:'todesgriff',raised:true};
const u={...a,id:'untot',kind:'summon',cond:{}};
A.equal(g.npcAnsteckung(c,e,false,1,u),false);A.ok(!u.cond.diseased);
console.log('PASS 10/100 prefix, 5/100 melee, load, no ranged/blocked, cap, companion and undead immunity');
