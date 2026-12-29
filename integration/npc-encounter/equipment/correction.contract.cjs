'use strict';
const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict');
const h=require('../../../tests/helpers/host.cjs');
const g=h.load(['C','IT','H','ECHO','ECHO_VERBORGEN','newGame','startCombat','npcEquipmentWeaponLegal','npcGearHands','gReach','gW','gH','makeItem','npcGearInit','npcGearValid','M','shopStock','DIST','NPC_EQUIPMENT_ART','NICHT_IM_HANDEL','RCP']);
h.combat(g);
let checks=0;const eq=(a,b)=>{A.equal(a,b);checks++};
const hero=g.H(),s=g.S(),c=s.combat;
const item=id=>({...g.makeItem(id,0),placed:true});
const w=item('hammer'),sh=item('holzschild');s.inv.items=[w,sh];
for(const strength of [17,18])for(const echo of [false,true])for(const shield of [false,true]){
 hero.st.STR=strength;hero.echoes=echo?['kriegstitan']:[];sh.placed=shield;
 eq(g.npcEquipmentWeaponLegal(w,s.inv.items),!shield||echo&&strength>=18);
 const save=JSON.parse(JSON.stringify({hero:s.hero,items:s.inv.items}));Object.assign(hero,save.hero);s.inv.items=save.items;
 eq(g.npcEquipmentWeaponLegal(s.inv.items[0],s.inv.items),!shield||echo&&strength>=18);
 // ensure subsequent iterations operate on real current inventory
 s.inv.items=[w,sh];
}
hero.st.STR=18;hero.echoes=['kriegstitan'];sh.placed=true;
for(const id of ['kurzbogen','armbrust','gewehr','kanone','IX-F04','IX-F11','ua04']){
 const ranged=item(id);s.inv.items=[ranged,sh];eq(g.npcEquipmentWeaponLegal(ranged,s.inv.items),false);
}
for(const [id,d] of Object.entries(g.IT))if(d.k==='waffe')eq([1,2].includes(g.npcGearHands(id)),true);
eq(g.ECHO_VERBORGEN.includes('kriegstitan'),true);eq(!!g.ECHO.kriegstitan,true);
const e={id:'foe'},a=item('hammer'),b=item('holzschild');eq(g.npcGearInit(e,[a,b],{main:a.uid,off:b.uid,armor:null}),false);
// Native pathfinding: revealed trap not reachable and not part of an alternate path.
c.g.combat2=null;c.g.z=null;c.g.t={};c.g.h=[1,1];c.en=[];c.npcTraps=[{uid:'t',x:2,y:1,state:'armed'}];c.npcTrapRevealed=['t'];let paths={};
const reach=g.gReach(1,1,3,'hero',paths);eq(reach['2,1'],undefined);eq(paths['3,1'].some(p=>p[0]===2&&p[1]===1),false);
c.npcTrapRevealed=[];eq(g.gReach(1,1,3,'hero')['2,1'],1);
// Real host stock must retain identity after filtering so native purchase splice persists.
const district=Object.keys(g.DIST).find(id=>g.DIST[id].shop==='waffen');
const offered=g.makeItem('dolch',0),withheld=g.makeItem(g.NICHT_IM_HANDEL[0],0);
s.shops[district]=[offered,withheld];
const stock=g.shopStock(district);
eq(stock,s.shops[district]);eq(stock.length,1);eq(stock[0].uid,offered.uid);
eq(g.shopStock(district),stock);stock.splice(0,1);
eq(g.shopStock(district).length,0);eq(g.shopStock(district),stock);
eq(g.RCP.some(r=>g.NPC_EQUIPMENT_ART.includes(r.out)),false);
const ids=require('./runtime-wave1.json').registered;
for(const id of ids){const file=path.join(__dirname,'../../../assets/items/npc-equipment/item_'+id+'.webp');eq(fs.existsSync(file),true);eq(fs.readFileSync(file).subarray(8,12).toString(),'WEBP');}
console.log(JSON.stringify({checks,scope:'actual full host, echo strength / weapon and shield, JSON roundtrip, complete registered weapon hand policy, known trap route, dedicated graphic presence, native stock identity and purchase persistence, recipe gate'},null,2));
