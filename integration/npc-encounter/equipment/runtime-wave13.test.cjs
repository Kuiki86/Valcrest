'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..'),src=n=>fs.readFileSync(path.join(root,'data/app',n+'.js'),'utf8'),basis=src('01-basis'),combat=src('04-kampf').replace('function mkEnemy(e)',src('04i-npc-ausruestung')+'\nfunction mkEnemy(e)'),jagdSource=src('08h-jaegerhandwerk'),ui=src('08-oberflaeche'),system=src('07-systeme-klang');
const range=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,a);return s.slice(i,j);};
const single=(s,a)=>{const i=s.indexOf(a);assert(i>=0,a);return s.slice(i,s.indexOf('\n',i))};
let c,t,hero={hp:20,st:{STR:10,GES:10},origin:'knappe',level:1,exh:0,echoes:[]},S={inv:{items:[]}},U={mc:null},j={pfeile:{}},roll=1,random=.1,block=false,logs=[],hits=[],calls=0,stale=null;
const M=()=>stale||ctx.api.project(S.inv.items);
const JAGmod=import('../../../integration/squire/jaegerhandwerk.mjs');
const math=Object.create(Math);math.random=()=>random;
/* Affixe der Beute prüft tests/waffen-handel-browser.cjs. */const env={wbeute:i=>i,S,U,C:()=>c,H:()=>hero,target:()=>t,M,Math:math,jagd:()=>j,rid:()=>String(++calls),md:n=>Math.floor((n-10)/2),rc11EffectiveStat:(h,k)=>h.st[k],dHero:()=>2,gCombat2Line:()=>({blocked:block,attackPenalty:0}),clog:x=>logs.push(x),cev:()=>{},mast:()=>0,mastXP:()=>{},e2:()=>({adv:0,hit:0,crit:20,dmg:0,dmgDice:0,pct:0,manual:true}),rnd:()=>roll-1,prof:()=>2,gHigh:()=>0,eCells:e=>[[e.x||1,e.y||1]],gFlankFoe:()=>false,gCombat2ActionHighlight:()=>{},sg:String,dice:(n,s)=>n*3,talRank:()=>0,itemEl:i=>ctx.api.IT[i.def].el||'phys',rc11WeaponHit:()=>{},rc11LegendaryAfterHit:()=>{},rc11AmmoPct:()=>0,hitEnemy:(e,n,el)=>{hits.push({n,el});e.hp-=Math.max(1,n)},alive:()=>t.hp>0?[t]:[],jagdPfeilTrifft:()=>{},fireProcs:()=>{},e2On:()=>false,healHero:()=>{},inG:(x,y)=>x>=0&&y>=0&&x<8&&y<8,gk:(x,y)=>x+','+y};
const ctx=vm.createContext(env);
// The profile overlay routes attack0 through the same resolver as the full game.
if(fs.existsSync(path.join(root,'data/app/04j-npc-profile.js'))){
 vm.runInContext(src('04j-npc-profile'),ctx,{filename:'04j-npc-profile.js'});
 assert.equal(typeof ctx.attackTargetCheck,'function');
}
vm.runInContext(range(basis,'const IT={','/* Icons: game-icons.net')+'\n'+single(basis,'const wclass=')+'\n'+single(basis,'function shapeOf(')+'\n'+single(basis,'function npcEquipmentAdjacent(')+'\n'+single(basis,'function itemName(')+'\n'+single(basis,'function npcEquipmentWeaponLegal(')+'\n'+range(combat,'const NPC_GEAR_LEGACY_HANDS=','function mkEnemy(e)')+'\n'+range(combat,'function attack0(','function spellStats(')+'\n'+single(jagdSource,'function jagdPfeilAb(')+'\nfunction project(items){const placed=items.filter(i=>i.placed&&i.dur!==0),m={ammo:{},wpn:{},wcDmg:{},wcCrit:{},wcHit:{},wcFirst:{},wcXp:{},wcDouble:{},crit:20,wdmg:0,elDice:{},wEl:[]},adj=npcEquipmentAdjacent;'+single(basis,' for(const w of placed.filter(i=>IT[i.def].ammo))')+';return m;}\nglobalThis.api={IT,project,itemName,npcGearInit,npcGearClaimVictory,attack0};',ctx);
const E=ctx.api,copy=x=>JSON.parse(JSON.stringify(x));let checks=0;const eq=(a,b)=>{assert.deepEqual(copy(a),copy(b));checks++},ok=(a,v=true)=>{assert.equal(a,v);checks++};
const item=(uid,def,x=0,y=0,extra={})=>({uid,def,rar:0,rot:0,x,y,placed:true,bonus:{dmg:0,ac:0},...extra});
function setup(w='kurzbogen',a='pfeile',units=2){c={en:[],round:1,g:{h:[0,0]},first:true};t={id:'target',hp:50,max:50,ac:12,cond:{},veil:null,x:2,y:0,name:'Ziel'};c.en=[t];S.inv.items=[item('w',w,0,0),item('a',a,1,0,units===undefined?{}:{units})];j={pfeile:{}};block=false;roll=1;random=.1;logs=[];hits=[];stale=null;U.mc={cached:true};return S.inv.items;}
(async()=>{
env.JAG=await JAGmod;
let [w,a]=setup();delete a.units;eq(E.project(S.inv.items).ammo.w.uid,'a');ok(!E.itemName(a).includes('Schuss'));
block=true;ok(E.attack0(w),false);block=false;roll=1;ok(E.attack0(w));roll=20;ok(E.attack0(w));ok(!Object.hasOwn(a,'units'));eq(S.inv.items.length,2);
for(const def of ['kugel_feuer','kugel_frost','kugel_blitz','kugel_schatten']){
 [w,a]=setup('pistole',def);delete a.units;roll=20;ok(E.attack0(w));ok(E.attack0(w));ok(!Object.hasOwn(a,'units'));eq(hits[0].el,E.IT[def].el);
}
[w,a]=setup();delete a.units;j.pfeile={gift:2};c.pfeil='gift';roll=20;ok(E.attack0(w));eq(j.pfeile.gift,1);ok(!Object.hasOwn(a,'units'));
c.pfeil='gift';block=true;ok(E.attack0(w),false);eq(j.pfeile.gift,1);block=false;ok(E.attack0(w));eq(j.pfeile.gift,0);
[w,a]=setup();a.npcArrow='gift';eq(E.project(S.inv.items).ammo,{});ok(E.attack0(w),false);
[w,a]=setup();delete a.units;const foe={id:'foe',familyId:'NPC-013',tier:'normal',hp:0};const n=item('loot','pfeile',0,0,{units:3});ok(E.npcGearInit(foe,[n]));c.en=[foe];random=.1;const r=E.npcGearClaimVictory(c);ok(r.ok);eq(r.items[0].uid,'loot');ok(!Object.hasOwn(r.items[0],'units'));ok(!r.items[0].placed);ok(foe.npcGear.claimed);eq(E.npcGearClaimVictory(c).items,[]);
console.log(JSON.stringify({checks,scope:'native unlimited ordinary ammunition, real Jäger special arrow consumption, normalized loot UID'},null,2));
})().catch(e=>{console.error(e);process.exitCode=1});
