'use strict';
const A=require('node:assert/strict'),host=require(require('node:path').resolve(process.argv[2]||'.','tests/helpers/host.cjs'));
const g=host.load(['newGame','H','C','startCombat','mkEnemy','npcAuftritt','npcZug','npcHeilt','npcNach','npcExorzismus','npcUnheilig','npcProfileDefense','npcGearValid','foeImg','hitEnemy','npcGearClaimVictory','npcEcho','npcSchild','npcTrank','NPC_FAM','CORES','IT']);
host.combat(g);
const f=require('./variants.json').families[0];
function start(name,L=1,tier='normal'){
 g.S().combat=null;g.H().level=L;g.H().st.GES=50;g.H().hp=100;g.U().mc=null;
 g.startCombat([{name,level:L,tier,element:'phys'}],null,{npc:true});
 return g.C().en[0];
}
function fixed(r,fn){const saved=g.math.random;try{g.math.random=()=>r;return fn()}finally{g.math.random=saved}}
function reload(){g.S().combat=JSON.parse(JSON.stringify(g.C()));return g.C().en}
const F=g.NPC_FAM[f.id];
A.deepEqual(F.st,Object.values(f.attributes));
A.deepEqual(F.v.map(v=>v.g),[35,30,20,15]);
A.deepEqual(F.kram,[['symbol',100],['weihwasser',30],['manatrank',20]]);
A.equal(F.echoId,'heilhand');
for(const v of f.variants){
 const e=start(v.name==='Exorzist'?'Exorzist der Zwölf':v.name),p=e.npcProfile,d=g.npcProfileDefense(e);
 A.ok(p,v.name+' '+e.tier);A.equal(p.variantId,v.id);A.equal(p.mana,22);
 A.deepEqual([e.max,p.manaMax,p.move,d.ac,d.protection,e.res.licht,e.res.schatten],[18,22,3,0,2,20,-15]);
 A.ok(g.npcGearValid(e.npcGear));
 A.equal(e.npcGear.items.find(x=>x.uid===e.npcGear.slots.main).def,v.weapon);
 for(const k of v.spells)A.ok(g.CORES[k]&&F.v.find(x=>x.n===v.name).a.includes(k));
 const img=g.foeImg(e);A.match(img,/^img\/npc\/029\//);A.equal(g.foeImg(reload()[0]),img);
 A.ok(!String(g.foeImg({...e,boss:'boss'})).includes('/029/'));
}
A.ok(start('Hospitalpriester',5,'elite').npcProfile);/* Entscheidung 246 */A.ok(!start('Hospitalpriester',5,'boss').npcProfile);
A.ok(!start('Untoter Hospitalpriester').npcProfile);
A.equal(start('Exorzist',5).variantId,'NPC-010-EXORZIST');
const counts={};
for(let i=0;i<100;i++){
 const e=g.mkEnemy({name:f.name,level:1,tier:'normal'}),random=g.math.random;
 let first=true;g.math.random=()=>{if(first){first=false;return(i+.5)/100}return random()};
 try{A.ok(g.npcAuftritt(e))}finally{g.math.random=random}
 counts[e.variantId]=(counts[e.variantId]||0)+1;
}
A.deepEqual(counts,Object.fromEntries(f.variants.map(v=>[v.id,v.weight])));
start(f.specialEncounter.name,5);
const c=g.C(),[inq,a,b,h]=c.en;
A.deepEqual(c.en.map(x=>x.variantId),f.specialEncounter.roster);
A.equal(new Set(c.en.map(e=>e.id)).size,4);
const ids=c.en.flatMap(e=>e.npcGear.items.map(i=>i.uid));A.equal(new Set(ids).size,ids.length);
for(const [i,e] of c.en.entries()){e.x=2+i;e.y=2}
a.hp=2;h.hp=1;const mana=h.npcProfile.mana;
fixed(0,()=>g.npcZug(c,h,false));A.equal(a.hp,9);A.equal(h.hp,1);A.equal(h.npcProfile.mana,mana-2);
a.hp=a.max;fixed(0,()=>g.npcHeilt(c,h,'heiligeslicht'));A.equal(h.hp,6);
h.hp=h.max;h.npcGear.items.find(x=>x.def==='symbol').dur=0;
a.hp=1;fixed(0,()=>g.npcHeilt(c,h,'heiligeslicht'));A.equal(a.hp,6);
fixed(0,()=>g.npcSchild(c,b,'arkanschild'));A.ok(a.shield>0);
const k=start('Feldkaplan');const friend=g.mkEnemy({name:'Wache',tier:'normal',level:1});
friend.x=k.x;friend.y=k.y;friend.hp=1;g.C().en.push(friend);
fixed(0,()=>g.npcHeilt(g.C(),k,'heiligeslicht'));A.equal(k.npcZ.beistand,1);
const [kap]=reload();g.npcNach(g.C(),kap,{},1,true);A.equal(kap.npcZ.beistand,1);
g.npcNach(g.C(),kap,{},1,false);A.ok(!kap.npcZ.beistand);
let t=start('Tempelhüter');g.hitEnemy(t,9,'arkan');A.equal(t.hp,9);A.ok(!t.shield);
g.hitEnemy(t,1,'arkan');A.ok(t.shield>=1&&t.shield<=6);
[t]=reload();t.shield=0;t.hp=10;g.hitEnemy(t,3,'arkan');A.equal(t.shield,0);
t=start('Tempelhüter');g.hitEnemy(t,60,'arkan');A.ok(!t.shield);
const ex=start('Exorzist der Zwölf',12);const ally={id:'z',name:'Skelett',kind:'summon',hp:100,max:100,ac:0,x:ex.x,y:ex.y+1,cond:{}};
g.C().allies=[ally];g.C().scSummon={allyId:ally.id,raised:true,key:'todesgriff'};A.ok(g.npcUnheilig({demon:true}));A.ok(!g.npcUnheilig({kind:'summon'}));
fixed(.5,()=>g.npcExorzismus(g.C(),ex));A.equal(ex.npcProfile.mana,41);A.equal(ally.hp,52); // 19 × 1.25 gerundet, dann native Lichtschwäche der Erhobenen
for(const [r,n] of [[.349,1],[.35,0]]){
 const e=start('Feldkaplan'),ids=e.npcGear.items.map(i=>i.uid);e.hp=0;
 const claim=fixed(r,()=>g.npcGearClaimVictory(g.C()));A.ok(claim.ok);A.equal(claim.items.length,n);
 if(n)A.ok(ids.includes(claim.items[0].uid));reload();A.equal(g.npcGearClaimVictory(g.C()).items.length,0);
}
console.log('PASS NPC-029: 100 rolls, 4 variants, AI, passives, load, church squad and loot');

const e=start('Hospitalpriester');fixed(0,()=>g.npcEcho(g.C(),e));A.ok(g.H().echoBook.includes('heilhand'));
