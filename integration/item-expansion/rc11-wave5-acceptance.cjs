'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'data/rc11-rules.js'),'utf8'),ctx);
const R=ctx.VC_RC11,contracts=require('./rc11-wave5-contracts.json');
let n=0;function test(name,fn){fn();n++;console.log('PASS '+name)}
for(const c of contracts.items)test(c.id+' canonical definition',()=>{const d=R.get('IX-'+c.id);assert.equal(d.name,c.name);assert.equal(d.priceCopper,c.priceCopper);assert.equal(d.rarityIndex,c.rarity);assert.equal(d.effects,c.contract);assert.equal(JSON.stringify(d.rectangularFootprint),JSON.stringify(c.footprint))});
test('A01 capacity and invalid elements',()=>{let q=[];for(const e of ['feuer','invalid','frost','blitz','natur'])q=R.hexCharge(q,e);assert.equal(q.join(','),'feuer,frost,blitz')});
test('A01 charge use and resistance boundary',()=>{const q=['feuer','feuer','frost'];assert.equal(R.dischargePlan(q,{legal:true,resistance:20},undefined,()=>.19).resisted,true);assert.equal(R.dischargePlan(q,{legal:true,resistance:20},undefined,()=>.2).resisted,false);assert.equal(R.dischargePlan(q,{legal:false}),null)});
test('A02 boost price and multiplier',()=>{const p=R.hexCostPlan({cost:2,mana:3,overload:50});assert.equal(p.pay,3);assert.equal(p.mul,1.5);assert.equal(p.useOverload,true)});
test('A02 cannot repeat or boost nonnumeric action',()=>{for(const opts of [{overloadUsed:true},{numeric:false}]){const p=R.hexCostPlan({cost:2,mana:5,overload:75,...opts});assert.equal(p.pay,2);assert.equal(p.mul,1)}});
test('D01 closed third payment and B03 first reduction',()=>{const p=R.hexCostPlan({cost:3,mana:3,linked:true,closed:true,networkPaid:2,b03:true});assert.equal(p.pay,1);assert.equal(p.mul,1.25);assert.equal(p.networkPaid,3);assert.equal(p.useB03,true)});
test('D01 open network does not discount third activation',()=>{const p=R.hexCostPlan({cost:3,mana:3,linked:true,closed:false,networkPaid:2});assert.equal(p.pay,3);assert.equal(p.mul,1.1)});
test('C16 all six dice faces and invalid input',()=>{assert.equal([1,2,3,4,5,6].map(x=>R.artifactDie(x).kind).join(','),'selfDamage,slow,heal,mana,shield,damage');for(const x of [0,7,1.5])assert.equal(R.artifactDie(x),null)});
test('C19 lethal protection chance and guards',()=>{const q={active:true,charged:true,used:false,lethal:true,enemy:true};assert.equal(R.lethalArtifactPlan(q,()=>.149).hp,1);assert.equal(R.lethalArtifactPlan(q,()=>.15),null);for(const [k,v] of [['active',false],['charged',false],['used',true],['lethal',false],['enemy',false]])assert.equal(R.lethalArtifactPlan({...q,[k]:v},()=>0),null)});
test('A24 positive and negative duration transaction',()=>{const p=R.chronometricPlan({active:true,positive:{key:'buff',turns:2},negative:{key:'burning',turns:1}});assert.equal(p.cost,2);assert.equal(p.extend.turns,3);assert.equal(p.shorten.turns,0)});
test('A24 restricted effects and once guard',()=>{assert.equal(R.chronometricPlan({active:true,positive:{key:'haste',turns:1}}),null);assert.equal(R.chronometricPlan({active:true,used:true,positive:{key:'buff',turns:1}}),null)});
console.log(n+' wave 5 acceptance checks');

const src=require('../../tests/helpers/game-source.cjs').html();
const {nativeWriters}=require('../../tests/helpers/native-writers.cjs');
test('A14 frost resistance',()=>assert.equal(R.passiveEffects('IX-A14').elRes.frost,5));
test('B08 passive resistance and initiative',()=>{const p=R.passiveEffects('IX-B08');assert.equal(p.elRes.blitz,15);assert.equal(p.init,2)});
test('B22 base physical resistance',()=>assert.equal(R.passiveEffects('IX-B22').elRes.phys,15));
test('C19 health and healing',()=>{assert.equal(R.passiveEffects('IX-C19').hp,5);assert.equal(R.armorHealing([{def:'IX-C19',placed:true}],20),22)});
test('A14 eligible frost trigger host guard',()=>assert.ok(src.includes("k==='wet'&&el==='frost'&&!pre.wet&&SR?.manual&&!U.hexOn&&SR.kind==='spell'&&!c.rc11A14")));
test('B08 manual attack host guard',()=>assert.ok(src.includes("const rc11B08=SR?.manual&&!U.e2in&&!U.hexOn&&")));
test('B22 memory hostile direct damage guard',()=>assert.ok(src.includes("c.en.includes(src)&&!U.e2in&&!U.hexOn&&_hb-h.hp>0&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B22')")));
test('C19 actual full rest recharges item',()=>assert.ok(src.includes("if(it.def==='IX-C19')delete it.rc11Spent")));
const hero={mana:5,hc:{}},combat={round:1,shield:0,en:[]};let active=true,face=1,damage=0,heal=0;const victim={hp:40};
const start=src.indexOf('function rc11ArtifactUse('),stop=src.indexOf('function rc11WeaponSpecial(',start);
assert.ok(start>=0&&stop>start);
const writers=nativeWriters(src,{C:()=>combat,H:()=>hero});
const use=new Function('rc11ArtifactPlan','C','H','globalThis','rnd','dice','clog','hurtHero','healHero','maxMana','target','e2x','spellcraftHeroStatusWrite','spellcraftShieldAdd',src.slice(start,stop)+';return rc11ArtifactUse')(
 id=>R.artifactActionPlan(id,{active,used:!!combat.rc11ArtifactC16,mana:hero.mana,legal:true}),()=>combat,()=>hero,{VC_RC11:R},()=>face-1,(n,s)=>n*s,()=>{},n=>{damage+=n},n=>{heal+=n},()=>10,()=>victim,(t,n)=>{t.hp-=n},writers.deps.spellcraftHeroStatusWrite,writers.deps.spellcraftShieldAdd);
for(let i=1;i<=6;i++)test('C16 executed host die face '+i,()=>{writers.calls.length=0;face=i;hero.mana=5;hero.hc={};combat.shield=0;combat.rc11ArtifactC16=false;damage=heal=0;victim.hp=40;assert.equal(use('C16'),true);assert.equal(hero.mana,i===4?5:3);assert.equal(damage,i===1?4:0);assert.equal(heal,i===3?4:0);assert.equal(combat.shield,i===5?6:0);assert.equal(victim.hp,i===6?28:40);assert.equal(hero.hc.slowed,i===2?1:undefined);assert.equal(combat.rc11ArtifactC16,true);assert.equal(use('C16'),false);assert.deepEqual(writers.calls,i===2?[['spellcraftHeroStatusWrite','slowed','set',1]]:i===5?[['spellcraftShieldAdd',combat,6]]:[])});
test('C16 insufficient mana and inactive item rejected',()=>{combat.rc11ArtifactC16=false;hero.mana=1;assert.equal(use('C16'),false);hero.mana=5;active=false;assert.equal(use('C16'),false);active=true;assert.equal(hero.mana,5)});
console.log(n+' total wave 5 acceptance checks');
