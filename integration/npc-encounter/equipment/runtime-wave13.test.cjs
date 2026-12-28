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
vm.runInContext(range(basis,'const IT={','/* Icons: game-icons.net')+'\n'+single(basis,'const wclass=')+'\n'+single(basis,'function shapeOf(')+'\n'+single(basis,'function npcEquipmentAdjacent(')+'\n'+single(basis,'function itemName(')+'\n'+single(basis,'function npcEquipmentWeaponLegal(')+'\n'+range(combat,'const NPC_GEAR_LEGACY_HANDS=','function mkEnemy(e)')+'\n'+range(combat,'function attack0(','function spellStats(')+'\n'+single(jagdSource,'function jagdPfeilAb(')+'\nfunction project(items){const placed=items.filter(i=>i.placed&&i.dur!==0),m={ammo:{},wpn:{},wcDmg:{},wcCrit:{},wcHit:{},wcFirst:{},wcXp:{},wcDouble:{},crit:20,wdmg:0,elDice:{},wEl:[]},adj=npcEquipmentAdjacent;'+single(basis,' for(const w of placed.filter(i=>IT[i.def].ammo))')+';return m;}\nglobalThis.api={IT,project,itemName,npcGearInit,npcGearClaimVictory,npcHeroAmmoStackSupported,npcHeroAmmoCompatible,npcHeroAmmoCurrent,npcHeroAmmoCommit,attack0};',ctx);
const E=ctx.api,copy=x=>JSON.parse(JSON.stringify(x));let checks=0;const eq=(a,b)=>{assert.deepEqual(copy(a),copy(b));checks++},ok=(a,v=true)=>{assert.equal(a,v);checks++};
const item=(uid,def,x=0,y=0,extra={})=>({uid,def,rar:0,rot:0,x,y,placed:true,bonus:{dmg:0,ac:0},...extra});
function setup(w='kurzbogen',a='pfeile',units=2){c={en:[],round:1,g:{h:[0,0]},first:true};t={id:'target',hp:50,max:50,ac:12,cond:{},veil:null,x:2,y:0,name:'Ziel'};c.en=[t];S.inv.items=[item('w',w,0,0),item('a',a,1,0,units===undefined?{}:{units})];j={pfeile:{}};block=false;roll=1;random=.1;logs=[];hits=[];stale=null;U.mc={cached:true};return S.inv.items;}
(async()=>{
env.JAG=await JAGmod;
let [w,a]=setup();ok(E.npcHeroAmmoStackSupported(a));ok(E.npcHeroAmmoCompatible(w,a));ok(E.npcHeroAmmoCurrent(w,a));eq(E.project(S.inv.items).ammo.w.uid,'a');ok(E.itemName(a).includes('2 Schuss'));
block=true;ok(E.attack0(w),false);eq(a.units,2);
block=false;t.veil={type:'illusion'};ok(E.attack0(w));eq(a.units,1);eq(U.mc,null);eq(hits,[]);ok(!c.pfeilFlug);
stale=E.project(S.inv.items);ok(E.attack0(w));eq(a.units,0);eq(S.inv.items.map(i=>i.uid),['w']);ok(E.attack0(w),false);eq(S.inv.items.map(i=>i.uid),['w']);
[w,a]=setup();t.veil=null;roll=1;ok(E.attack0(w));eq(a.units,1);eq(hits,[]);roll=20;ok(E.attack0(w));eq(hits.length,1);eq(S.inv.items.map(i=>i.uid),['w']);
for(const def of ['kugel_feuer','kugel_frost','kugel_blitz','kugel_schatten']){
 [w,a]=setup('pistole',def,2);ok(E.npcHeroAmmoCompatible(w,a));roll=20;ok(E.attack0(w));eq(a.units,1);eq(hits[0].el,E.IT[def].el);
}
for(const [weapon,ammo] of [['kurzbogen','kugel_feuer'],['pistole','pfeile'],['armbrust','pfeile']]){
 [w,a]=setup(weapon,ammo);ok(E.npcHeroAmmoCompatible(w,a),false);eq(E.project(S.inv.items).ammo,{});ok(E.attack0(w),false);eq(a.units,2);
}
for(const value of [0,-1,1.5,null,'3',Number.MAX_SAFE_INTEGER+1]){
 [w,a]=setup('kurzbogen','pfeile',value);ok(E.npcHeroAmmoStackSupported(a),false);ok(E.attack0(w),false);
}
[w,a]=setup();a.npcArrow='gift';ok(E.npcHeroAmmoStackSupported(a),false);ok(E.attack0(w),false);
for(const wrong of ['removed','moved','duplicate','unplaced','broken']){
 [w,a]=setup();stale=E.project(S.inv.items);if(wrong==='removed')S.inv.items=[w];if(wrong==='moved')a.x=7;if(wrong==='duplicate')S.inv.items.push(copy(a));if(wrong==='unplaced')a.placed=false;if(wrong==='broken')a.dur=0;
 ok(E.attack0(w),false);eq(a.units,2);
}
[w,a]=setup();delete a.units;t.veil={type:'illusion'};ok(E.attack0(w));eq(S.inv.items.length,2);ok(!Object.hasOwn(a,'units'));
[w,a]=setup();j.pfeile={gift:2};c.pfeil='gift';t.veil={type:'illusion'};ok(E.attack0(w));eq(a.units,2);eq(j.pfeile.gift,1);ok(!c.pfeilFlug);
c.pfeil='gift';block=true;ok(E.attack0(w),false);eq(j.pfeile.gift,1);eq(a.units,2);
block=false;ok(E.attack0(w,{noDouble:true}));eq(j.pfeile.gift,1);eq(a.units,1);
[w,a]=setup();c.pfeil='gift';j.pfeile={gift:0};t.veil={type:'illusion'};ok(E.attack0(w));eq(a.units,1);eq(j.pfeile.gift,0);
// Count survives native victory transfer and a JSON reload, preserving the original UID.
[w,a]=setup();const foe={id:'foe',familyId:'NPC-013',tier:'normal',hp:0};const n=item('loot','pfeile',0,0,{units:3});ok(E.npcGearInit(foe,[n]));c.en=[foe];const r=E.npcGearClaimVictory(c);ok(r.ok);eq(r.blocked,[]);eq(r.items[0].uid,'loot');eq(r.items[0].units,3);ok(!r.items[0].placed);ok(foe.npcGear.claimed);eq(E.npcGearClaimVictory(c).items,[]);
S.inv.items=copy(S.inv.items);const restored=S.inv.items.find(i=>i.uid==='loot');eq(restored.units,3);ok(E.npcHeroAmmoStackSupported(restored));
ok(system.includes("IT[i.def].k==='munition'&&!Object.hasOwn(i,'units')&&rc.adjacent"));
ok(ui.includes("IT[it.def].k==='munition'&&Object.hasOwn(it,'units')){toast('Gezählte Munition kann derzeit nicht verkauft werden."));
console.log(JSON.stringify({checks,scope:'native M ammo projection, actual attack0 hit/miss/veil, actual Jägerhandwerk special-arrow shot and UID victory claim in VM; no browser, pricing or crossbow reload'},null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
