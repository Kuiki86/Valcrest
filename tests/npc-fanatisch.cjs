const A=require('node:assert/strict'),h=require('./helpers/host.cjs'),g=h.load(['newGame','C','H','startCombat','npcFanatisch','npcKreuz','npcExplosion','npcTodesprobe','npcFanatikerZug','mkEnemy','endCheck']);
h.combat(g);
const c=g.C();c.g.aw=8;c.g.ah=8;c.g.t={};delete c.g.combat2;delete c.g.z;
function actor(x=3,y=3){
 return Object.assign(g.mkEnemy({name:'Bombenmeister',tier:'normal',level:1}),{x,y,variantId:'NPC-030-BOMBENMEISTER',npcZ:{fanatisch:true},npcGear:{items:[]}});
}
const old=g.math.random;
let count=0;
for(let i=0;i<100;i++){
 let e=actor();e.npcZ={};g.math.random=()=>(i+.5)/100;g.npcFanatisch(e);g.npcFanatisch(e);if(e.npcZ.fanatisch)count++;
}
A.equal(count,5);g.math.random=old;
let e=actor();c.en=[e];c.g.h=[2,2];
A.equal(g.npcKreuz(c,e).size,15);A.ok(!g.npcKreuz(c,e).has('2,2'));
c.g.combat2={tiles:[],objects:[{x:4,y:3,objectId:'wall'}]};A.ok(!g.npcKreuz(c,e).has('5,3'));c.g.combat2.objects[0].hp=0;A.ok(g.npcKreuz(c,e).has('5,3'));delete c.g.combat2;
let hits=0;
for(let i=0;i<100;i++){
 e=actor();e.hp=0;e.npcGear.items.push({def:'feuerbombe'});c.en=[e];c.g.h=[3,4];g.H().hp=500;
 let calls=0;g.math.random=()=>calls++===0?(i+.5)/100:.55;
 g.npcTodesprobe(c);const n=calls;
 c.en=JSON.parse(JSON.stringify(c.en));g.npcTodesprobe(c);A.equal(calls,n);A.ok(c.en[0].npcZ.erledigt);
 if(g.H().hp<500)hits++;
 g.math.random=old;
}
A.equal(hits,25);
e=actor(0,0);c.en=[e];c.g.h=[4,3];e.npcGear.items=[{def:'feuerbombe'}];A.equal(g.npcFanatikerZug(c,e),false);e.npcGear.items=[];g.npcFanatikerZug(c,e);A.equal(e.npcZ.zuendung,c.round+1);A.ok(e.hp>0);
g.npcFanatikerZug(c,e);A.ok(e.hp>0);c.round++;c.g.h=[e.x+1,e.y+1];let hp=g.H().hp;g.npcFanatikerZug(c,e);A.equal(g.H().hp,hp);A.ok(e.npcZ.erledigt);A.equal(e.hp,0);
console.log('PASS 5/100 Prefix, 25/100 death, wall, diagonal, chase, warning, reload, no double activation');
