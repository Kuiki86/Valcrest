'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..'),src=n=>fs.readFileSync(path.join(root,'data/app',n+'.js'),'utf8');
const b=src('01-basis'),c=src('04-kampf').replace('function mkEnemy(e)',src('04i-npc-ausruestung')+'\nfunction mkEnemy(e)'),w=src('05-orte-darstellung'),u=src('08-oberflaeche');
const manifest=require('./runtime-wave1.json'),profiles=require('./integration-profiles.json').profiles;
const part=(s,start,end)=>{let i=s.indexOf(start),j=s.indexOf(end,i);assert.ok(i>=0&&j>i,start);return s.slice(i,j)};
const single=(s,start)=>{let i=s.indexOf(start);assert.ok(i>=0,start);return s.slice(i,s.indexOf('\n',i))};
const native=part(b,'const IT={','/* Icons: game-icons.net')+'\nObject.assign(IT,{'+single(b,' gambeson:{')+'});\n'+single(b,'const wclass=')+'\n'+single(b,'function shapeOf(')+'\n'+single(c,'const NPC_GEAR_LEGACY_HANDS=')+'\n'+single(c,'function npcGearHands(')+'\n'+single(b,'function npcEquipmentWeaponLegal(')+'\n'+single(b,'const rkVon=')+'\n'+single(b,'const rkTraegt=')+'\n'+single(c,'function weaponsInBag(')+'\n'+'const hitzeZu=()=>false,hitzeMinus=()=>0,hitzeSchuss=()=>{};\n'+single(c,'function attack(it,')+'\n'+single(c,'function attackKern(it,')+'\n'+part(src('04m-waffen-synergien'),'const WSHOP=','/** Was es nirgends')+'\n'+single(w,"RCP.push({id:'npc-equip-gambeson'")+'\n';
let calls=0,logs=[];const bag={items:[]};const sandbox={U:{},S:{inv:bag},RCP:[],clog:x=>logs.push(x),spellcraftVeilBreak:()=>calls++,C:()=>null,attack0:()=>{calls++;return true}};
vm.createContext(sandbox);vm.runInContext(native+'\nglobalThis.exports={IT,wclass,shapeOf,npcEquipmentWeaponLegal,rkVon,rkTraegt,weaponsInBag,attack,WSHOP,RCP};',sandbox);
const E=sandbox.exports;
const item=(def,placed=true)=>({uid:def,def,placed,rot:0,x:0,y:0,bonus:{ac:0,dmg:0}});
let tests=0;
for(const id of manifest.registered){
 const p=profiles.find(x=>x.id===id),def=E.IT[id];assert.ok(def);assert.deepEqual(JSON.parse(JSON.stringify(def.sh)),p.inventory.shape);assert.equal(E.wclass(id),p.combat.nativeClass);
 for(let rot=0;rot<4;rot++){let it={...item(id),rot};let sh=E.shapeOf(it);assert.equal(sh.cells.length,def.sh.length);assert.equal(new Set(sh.cells.map(x=>x.join(','))).size,sh.cells.length);for(const port of sh.stars)assert.ok(!sh.cells.some(x=>x.join(',')===port.c.join(',')));tests++;}
 if(def.k==='waffe'){
  const it=item(id),shield=item('buckler');bag.items=[it,shield];const legal=def.npcEquipment.hands===1;assert.equal(E.npcEquipmentWeaponLegal(it,bag.items),legal);assert.equal(E.weaponsInBag().includes(it),legal);
  let before=calls;assert.equal(E.attack(it),legal);assert.equal(calls,before+(legal?2:0));tests+=3;
  shield.placed=false;assert.equal(E.npcEquipmentWeaponLegal(it,bag.items),true);shield.placed=true;shield.dur=0;assert.equal(E.npcEquipmentWeaponLegal(it,bag.items),true);it.placed=false;assert.equal(E.npcEquipmentWeaponLegal(it,bag.items),false);tests+=3;
 }
 assert.equal(E.RCP.filter(r=>r.out===id).length,0);tests++;
}
for(const id of manifest.blocked)assert.equal(E.IT[id],undefined);
assert.equal(E.RCP.filter(r=>r.out==='gambeson').length,1);
assert.equal(E.rkVon(item('buckler')),1);bag.items=[item('buckler'),item('gambeson')];assert.equal(E.rkTraegt('schild').def,'buckler');assert.equal(E.rkTraegt('ruestung').def,'gambeson');
const legacy=item('hammer'),sh=item('holzschild');assert.equal(E.npcEquipmentWeaponLegal(legacy,[legacy,sh]),false,'legacy two-handed hammer blocked with shield');
assert.ok(manifest.registered.filter(id=>E.IT[id].k==='waffe').every(id=>E.WSHOP.waffen.w.some(([k,ab])=>k===id&&ab>0)));assert.ok(u.includes('Zweihändig · kein gleichzeitig wirksamer Schild'));
console.log(JSON.stringify({registered:manifest.registered.length,recipes:E.RCP.length,checks:tests,blocked:manifest.blocked.length,scope:'native source excerpts in VM (actual functions); not full browser/runtime regression'},null,2));
