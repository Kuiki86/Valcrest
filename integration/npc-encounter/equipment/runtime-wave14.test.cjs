'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..'),src=n=>fs.readFileSync(path.join(root,'data/app',n+'.js'),'utf8'),basis=src('01-basis'),combat=src('04-kampf'),jagdSource=src('08h-jaegerhandwerk'),ui=src('08-oberflaeche'),system=src('07-systeme-klang');
const range=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,a);return s.slice(i,j);};
const single=(s,a)=>{const i=s.indexOf(a);assert(i>=0,a);return s.slice(i,s.indexOf('\n',i))};
let c,t,hero={hp:20,st:{STR:10,GES:10},origin:'knappe',level:1,exh:0,echoes:[]},S={inv:{items:[]}},U={mc:null},j={pfeile:{}},roll=1,random=.1,block=false,logs=[],hits=[],calls=0,stale=null;
const M=()=>stale||ctx.api.project(S.inv.items);
const JAGmod=import('../../../integration/squire/jaegerhandwerk.mjs');
const math=Object.create(Math);math.random=()=>random;
const env={S,U,C:()=>c,H:()=>hero,target:()=>t,M,Math:math,jagd:()=>j,rid:()=>String(++calls),md:n=>Math.floor((n-10)/2),rc11EffectiveStat:(h,k)=>h.st[k],dHero:()=>2,gCombat2Line:()=>({blocked:block,attackPenalty:0}),clog:x=>logs.push(x),cev:()=>{},mast:()=>0,mastXP:()=>{},e2:()=>({adv:0,hit:0,crit:20,dmg:0,dmgDice:0,pct:0,manual:true}),rnd:()=>roll-1,prof:()=>2,gHigh:()=>0,eCells:e=>[[e.x||1,e.y||1]],gFlankFoe:()=>false,gCombat2ActionHighlight:()=>{},sg:String,dice:(n,s)=>n*3,talRank:()=>0,itemEl:i=>ctx.api.IT[i.def].el||'phys',rc11WeaponHit:()=>{},rc11LegendaryAfterHit:()=>{},rc11AmmoPct:()=>0,hitEnemy:(e,n,el)=>{hits.push({n,el});e.hp-=Math.max(1,n)},alive:()=>t.hp>0?[t]:[],jagdPfeilTrifft:()=>{},fireProcs:()=>{},e2On:()=>false,healHero:()=>{},inG:(x,y)=>x>=0&&y>=0&&x<8&&y<8,gk:(x,y)=>x+','+y};
const ctx=vm.createContext(env);
vm.runInContext(range(basis,'const IT={','/* Icons: game-icons.net')+'\n'+single(basis,'const wclass=')+'\n'+single(basis,'function shapeOf(')+'\n'+single(basis,'function npcEquipmentAdjacent(')+'\n'+single(basis,'function itemName(')+'\n'+single(basis,'function npcEquipmentWeaponLegal(')+'\n'+range(combat,'const NPC_GEAR_LEGACY_HANDS=','function mkEnemy(e)')+'\n'+range(combat,'function attack0(','function spellStats(')+'\n'+single(jagdSource,'function jagdPfeilAb(')+'\nfunction project(items){const placed=items.filter(i=>i.placed&&i.dur!==0),m={ammo:{},wpn:{},wcDmg:{},wcCrit:{},wcHit:{},wcFirst:{},wcXp:{},wcDouble:{},crit:20,wdmg:0,elDice:{},wEl:[]},adj=npcEquipmentAdjacent;'+single(basis,' for(const w of placed.filter(i=>IT[i.def].ammo))')+';return m;}\nglobalThis.api={IT,project,itemName,npcGearInit,npcGearApply,npcGearValid,npcHeroMagazineCapacity,npcHeroReloadInfo,npcHeroReload,npcHeroLoads,npcGearClaimVictory,npcHeroAmmoStackSupported,npcHeroAmmoCompatible,npcHeroAmmoCurrent,npcHeroAmmoCommit,attack0};',ctx);
const E=ctx.api,copy=x=>JSON.parse(JSON.stringify(x));let checks=0;const eq=(a,b)=>{assert.deepEqual(copy(a),copy(b));checks++},ok=(a,v=true)=>{assert.equal(a,v);checks++};
const item=(uid,def,x=0,y=0,extra={})=>({uid,def,rar:0,rot:0,x,y,placed:true,bonus:{dmg:0,ac:0},...extra});
function setup(w='kurzbogen',a='pfeile',units=2){c={en:[],round:1,g:{h:[0,0]},first:true};t={id:'target',hp:50,max:50,ac:12,cond:{},veil:null,x:2,y:0,name:'Ziel'};c.en=[t];S.inv.items=[item('w',w,0,0),item('a',a,1,0,units===undefined?{}:{units})];j={pfeile:{}};block=false;roll=1;random=.1;logs=[];hits=[];stale=null;U.mc={cached:true};return S.inv.items;}

(async()=>{
env.JAG=await JAGmod;
E.IT.bolzen={n:'Bolzen',k:'munition',sh:[[0,0]],tags:[],v:1};
E.IT.armbrust_autolader={n:'Armbrust-Autolader',k:'werkzeug',sh:[[0,0],[1,0]],tags:[],v:1};
const init=(units,module=true)=>{const [w,a]=setup('armbrust','bolzen',units);a.x=3;const mod=item('mod','armbrust_autolader',0,2);if(module)S.inv.items.push(mod);return [w,a,mod];};
let [w,a,mod]=init(5);eq(E.npcHeroMagazineCapacity(w),3);ok(E.attack0(w),false);eq(a.units,5);ok(E.npcHeroReload(w));eq(E.npcHeroReloadInfo(w,a).count,3);eq(a.units,5);ok(E.npcHeroReload(w),false);
block=true;ok(E.attack0(w),false);eq(a.units,5);eq(E.npcHeroReloadInfo(w,a).count,3);block=false;
roll=1;ok(E.attack0(w));eq(a.units,4);eq(E.npcHeroReloadInfo(w,a).count,2);c=copy(c);t=c.en[0];roll=20;ok(E.attack0(w));eq(a.units,3);eq(E.npcHeroReloadInfo(w,a).count,1);t.veil={type:'illusion'};ok(E.attack0(w));eq(a.units,2);eq(E.npcHeroReloadInfo(w,a).count,0);ok(E.attack0(w),false);ok(E.npcHeroReload(w));eq(E.npcHeroReloadInfo(w,a).count,2);ok(E.attack0(w));ok(E.attack0(w));eq(S.inv.items.map(i=>i.uid),['w','mod']);ok(E.attack0(w),false);
[w,a]=init(3,false);eq(E.npcHeroMagazineCapacity(w),1);ok(E.npcHeroReload(w));ok(E.attack0(w));ok(E.attack0(w),false);eq(a.units,2);
[w,a,mod]=init(3);ok(E.npcHeroReload(w));mod.x=6;eq(E.npcHeroReloadInfo(w,a).count,0);ok(E.attack0(w),false);eq(a.units,3);ok(E.npcHeroReload(w));eq(E.npcHeroReloadInfo(w,a).count,1);
[w,a,mod]=init(3);S.inv.items.push(item('other','armbrust',0,3));eq(E.npcHeroMagazineCapacity(w),1);
[w,a,mod]=init(3);S.inv.items.push(item('othermod','armbrust_autolader',0,2));eq(E.npcHeroMagazineCapacity(w),3);
[w,a,mod]=init(3);a.npcBolt='durchschlagend';ok(E.npcHeroReload(w),false);
const npc=(count,module=true)=>{const e={id:'foe',hp:10};let gear=[item('cw','armbrust'),item('cb','bolzen',0,0,{units:count})];if(module)gear.push(item('cm','armbrust_autolader',0,0,{npcAttachedTo:'cw'}));ok(E.npcGearInit(e,gear,{main:'cw',off:null,armor:null}));return e;};
const act=(e,kind,revision=e.npcGear.revision)=>E.npcGearApply(e,{kind,weapon:'cw',ammo:'cb',revision}).ok;
let e=npc(5);ok(act(e,'shot'),false);ok(act(e,'reload'));eq(e.npcGear.loaded[0].count,3);ok(act(e,'reload'),false);ok(act(e,'shot',0),false);
for(let remaining of [4,3,2]){ok(act(e,'shot'));eq(e.npcGear.items.find(i=>i.uid==='cb').units,remaining);e.npcGear=copy(e.npcGear);}
eq(e.npcGear.loaded,[]);ok(act(e,'shot'),false);ok(act(e,'reload'));eq(e.npcGear.loaded[0].count,2);ok(act(e,'shot'));ok(act(e,'shot'));eq(e.npcGear.loaded,[]);ok(!e.npcGear.items.some(i=>i.uid==='cb'));
e=npc(3,false);ok(act(e,'reload'));eq(e.npcGear.loaded,[{weapon:'cw',ammo:'cb'}]);ok(act(e,'shot'));ok(act(e,'shot'),false);
e=npc(3);ok(act(e,'reload'));let bad=copy(e.npcGear);bad.loaded[0].count=4;ok(E.npcGearValid(bad),false);bad=copy(e.npcGear);bad.items[2].npcAttachedTo='missing';ok(E.npcGearValid(bad),false);bad=copy(e.npcGear);bad.items[1].units=2;ok(E.npcGearValid(bad),false);bad=copy(e.npcGear);bad.items.push({...bad.items[2],uid:'second'});ok(E.npcGearValid(bad),false);
ok(system.includes('data-a="npcHeroReload"'));ok(ui.includes("case 'npcHeroReload'"));ok(ui.includes('heroAct(()=>npcHeroReload(it))'));
console.log(JSON.stringify({checks,scope:'native combat reload, inventory projection, hit/miss/blocked attack, NPC reservation, partial magazine, stale intent and JSON roundtrip; item definitions in test only'},null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
