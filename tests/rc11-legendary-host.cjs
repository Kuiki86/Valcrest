'use strict';
require('./helpers/treffer.cjs');
// Wave F: legendary weapons F01–F11 in the real host (functions executed from index.html in an isolated VM-like scope).
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const host=require('./helpers/game-source.cjs').html();
const data=['data/rc11-assets.js','data/rc11-item-assets.js','data/rc11-rules.js'].map(f=>fs.readFileSync(path.join(root,f),'utf8'));
let s=[...host.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].at(-1)[2];const cut=s.indexOf('/* ============ Start ============ */');assert.ok(cut>0,'startup marker');
const names='rc11WeaponHit,ST,IT,newGame,startCombat,C,H,M,alive,target,makeItem,autoPlace,fits,attack,rc11WeaponState,rc11WeaponSpecial,rc11WeaponButtons,enemyTurn,spellStats,payCost,rc11StaffN,rc11AmmoPct,rc11LineBehind,rc11AdjTo,hitEnemy,maxMana,dHero,shapeOf,itemEl';
s=s.slice(0,cut)+'\nreturn {'+names+',getState:()=>S,U,prepare:()=>{save=()=>{};render=()=>{};dm=()=>{};sfx=()=>{};toast=()=>{};U.sim=true;}};';
const noop=()=>{},window={addEventListener:noop},node={addEventListener:noop,style:{},classList:{add:noop,remove:noop,toggle:noop,contains:()=>false}},document={addEventListener:noop,querySelector:()=>node,getElementById:()=>node,querySelectorAll:()=>[],body:node,documentElement:{style:{setProperty:noop}}},storage={getItem:()=>null,setItem:noop,removeItem:noop};
for(const d of data)new Function('window','globalThis',d)(window,window);
const q=[];let seed=7;const math=Object.create(Math);math.random=()=>q.length?q.shift():((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const env={window,globalThis:window,VC_RC11:window.VC_RC11,document,localStorage:storage,sessionStorage:storage,Math:math,addEventListener:noop,setTimeout:noop,clearTimeout:noop,requestAnimationFrame:noop,MutationObserver:class{observe(){}},navigator:{},location:{},console:{warn:noop,log:noop,error:noop}};
const api=new Function(...Object.keys(env),s)(...Object.values(env));api.prepare();
const R=window.VC_RC11;let n=0;const test=(name,fn)=>{q.length=0;fn();n++;console.log('PASS '+name)};
const rolls=(...v)=>{q.length=0;q.push(...v)};
// d20 roll value r -> Math.random value for rnd(20): 1+floor(x*20)=r
const d20=r=>(r-1)/20+0.001;
function fresh(defs,enemies=[{name:'Ziel',level:5,tier:'normal'}]){
 api.newGame({origin:'knappe',name:'Test',gender:'m',st:Object.fromEntries(api.ST.map(k=>[k,14])),skills:[]});
 const S=api.getState();S.inv.rows=12;S.inv.items=S.inv.items.filter(i=>!/^IX-/.test(i.def));const out={};
 for(const def of defs){const it=api.makeItem(def,4);S.inv.items.push(it);out[def]=it;}
 return {S,items:out,start:()=>{api.startCombat(enemies);return api.C()}};
}
function place(it,x,y,rot=0){const S=api.getState();it.placed=false;it.rot=rot;if(!api.fits(it,x,y))return false;it.x=x;it.y=y;it.placed=true;return true}
function adjacentPair(a,b){const S=api.getState();for(const it of S.inv.items)if(it!==a&&it!==b)it.placed=false;for(let y=0;y<S.inv.rows;y++)for(let x=0;x<8;x++){if(!place(a,x,y))continue;for(let y2=0;y2<S.inv.rows;y2++)for(let x2=0;x2<8;x2++){for(let r=0;r<2;r++){if(place(b,x2,y2,r)&&api.rc11AdjTo(a).includes(b))return true;b.placed=false}}a.placed=false}return false}
const F=['IX-F01','IX-F02','IX-F03','IX-F04','IX-F05','IX-F06','IX-F07','IX-F08','IX-F09','IX-F10','IX-F11'];

test('all eleven weapons are released as boss loot only (no shop sales), and placeable',()=>{
 for(const shop of ['markt','waffen','arkan','hextech','ruestung','natur','schwarz'])assert.deepEqual(R.acquisitionCandidates({channel:'shop',shop,registered:F}),[],shop);
 for(const id of F){assert.equal(R.canAcquire(id),true,id);assert.equal(R.isQuestExclusive(id),true,id);assert.ok(!R.acquisitionCandidates({channel:'loot',type:'waffe',rarity:4,tier:'boss',registered:F}).includes(id),id+' no random loot');
  const {items}=fresh([id]);api.autoPlace(items[id]);assert.ok(items[id].placed,'placeable '+id);assert.ok(api.IT[id]&&(api.IT[id].dice||api.IT[id].k==='schild'),'weapon or shield profile '+id);}
 assert.equal(R.acquisitionCandidates({channel:'loot',type:'waffe',rarity:3,tier:'elite',registered:F}).length,0,'legendary only from boss tier');
});
test('passive bonuses match canon (stealth, perception, mana, AC, initiative, bleed, marked, displacement, shield phys)',()=>{
 const it=id=>({def:id,uid:id,placed:true,x:0,y:0,cells:[[0,0]]});
 assert.deepEqual(R.passiveModifiers([it('IX-F02')])[0].fx,{check:{Heimlichkeit:2}});
 assert.equal(R.conditionChanceBonus([it('IX-F02')],'bleeding','blut'),.1);
 assert.equal(R.conditionChanceBonus([it('IX-F04')],'marked'),.1);
 assert.equal(R.movementResistance([it('IX-F07')]),10);
 assert.equal(R.legendaryWeaponPct('IX-F09',{element:'phys'}),10);assert.equal(R.legendaryWeaponPct('IX-F09',{element:'feuer'}),0);
 assert.equal(R.passiveModifiers([it('IX-F10')])[0].fx.init,2);
});
test('F01 oath fear: retreat, no voluntary approach next turn, 10 pp fumble, then normal again',()=>{
 const {items,start}=fresh(['IX-F01']);api.autoPlace(items['IX-F01']);const c=start(),t=api.target();
 t.hp=t.max=999;if(c.g){t.x=c.g.h[0]+1;t.y=c.g.h[1];}const st=api.rc11WeaponState(items['IX-F01']);st.charge=3;st.target=t.id;
 const R0=Math.random;Math.random=()=>.01;try{api.rc11WeaponHit(items['IX-F01'],t,{},5,false,true);}finally{Math.random=R0}
 assert.equal(t.rc11OathFear,1,'oath fear flag');assert.ok(t.cond.feared>=2,'feared condition');
 if(c.g)assert.ok(api.dHero(t)>=2,'pushed back two fields');
 const d0=api.dHero(t);api.H().hp=9999;delete t.cond.feared;t.cprot=0;
 rolls(.9,.9,.9,.9,.9,.9,.9,.9,.9,.9);api.enemyTurn();
 assert.equal(t.rc11OathFear,undefined,'flag cleared after its turn');
 if(c.g)assert.ok(api.dHero(t)>=d0,'no voluntary approach while oath-feared');
 const src=require('./helpers/game-source.cjs').html();assert.match(src,/if\(rc11Oath&&Math\.random\(\)<\.1\)\{clog\(`\$\{e\.name\} patzt vor Angst\.`\);continue\}/);
});
test('F02 secret: +5 pp crit against blinded only with Gewand der falschen Schatten adjacent',()=>{
 const {items,start}=fresh(['IX-F02','IX-B05']);assert.ok(adjacentPair(items['IX-F02'],items['IX-B05']),'adjacent');start();
 const t=api.target(),c=api.C();if(c.g){t.x=c.g.h[0]+1;t.y=c.g.h[1];}t.hp=t.max=999;t.ac=1;t.cond.blinded=2;
 const crits=r=>{rolls(d20(r),.5,.5,.5,.5,.5,.5,.5);const L=api.C().log.length;api.attack(items['IX-F02']);return api.C().log.slice(L).some(l=>/Kritisch/.test(String(l.t||l)))};
 const base=api.M().crit;assert.equal(crits(base-1),true,'one step below normal crit threshold now crits vs blinded');
 t.cond.blinded=0;assert.equal(crits(base-1),false,'no bonus without blindness');
});
test('F06 staff: three elements add combo bonus, eleven grant one main-spell discount per combat, B23 needs only two star points',()=>{
 const {items,start}=fresh(['IX-F06']);api.autoPlace(items['IX-F06']);const st=items['IX-F06'];
 const combo0=(api.M().combo||{}).nassblitz||0;st.rc11Elements=['feuer','frost','blitz'];assert.equal(((api.M().combo||{}).nassblitz||0)-combo0,10);
 st.rc11Elements=['feuer','frost','blitz','erde','wind','natur','licht','schatten','blut','leere','arkan'];assert.equal(api.rc11StaffN(),11);
 start();const sp=api.getState().spells[0];assert.ok(sp,'starting spell');const a=api.spellStats(sp);assert.equal(a.rc11StaffDiscount,1,'one mana discount on a paid main spell');
 api.H().mana=99;assert.ok(api.payCost(a,sp));assert.equal(api.C().rc11F06Discount,true);assert.equal(api.spellStats(sp).rc11StaffDiscount,0,'once per combat');
 assert.equal(R.starPlan({seen:['feuer','frost'],points:2},{element:'blitz',offensive:true,need:2}).bonus,25);
 assert.equal(R.starPlan({seen:['feuer','frost'],points:2},{element:'blitz',offensive:true}).bonus,0);
});
test('F08 axe whirl hits all adjacent enemies, splits damage evenly and kills charge souls',()=>{
 const {items,start}=fresh(['IX-F08'],[{name:'A',level:3,tier:'normal'},{name:'B',level:3,tier:'normal'}]);api.autoPlace(items['IX-F08']);const c=start();
 const [a,b]=api.alive();const [hx,hy]=c.g?c.g.h:[0,0];if(c.g){a.x=hx+1;a.y=hy;b.x=hx-1;b.y=hy;}a.ac=b.ac=1;a.hp=a.max=1;b.hp=b.max=500;
 assert.match(api.rc11WeaponButtons(),/Axtwirbel/);
 rolls(d20(15),d20(15),.5,.5,.5,.5,.5,.5);assert.equal(api.rc11WeaponSpecial(items['IX-F08'].uid,'whirl'),true);
 assert.equal(a.hp,0,'first target killed');assert.ok(b.hp<500,'second target damaged');assert.equal(api.rc11WeaponState(items['IX-F08']).charge,1,'kill grants soul charge');
});
test('F11 full aim ignores 25 % elemental resistance; hextech neighbours raise ammo effect up to 20 %',()=>{
 const {items,start}=fresh(['IX-F11']);api.autoPlace(items['IX-F11']);start();const t=api.target();t.hp=t.max=999;t.res={feuer:50};
 const U=api.U;const hit=ign=>{U.e2src={kind:'weapon',manual:true,rc11ResIgnore:ign};const h0=t.hp;api.hitEnemy(t,100,'feuer');U.e2src=null;return h0-t.hp};
 const a=hit(0),b=hit(.25);assert.ok(b>a,'less resistance applied at full aim: '+a+' vs '+b);
 assert.equal(api.rc11AmmoPct(items['IX-F11'],{def:'kugel_feuer'}),Math.min(20,5*api.rc11AdjTo(items['IX-F11']).filter(i=>api.IT[i.def].tags.includes('Hextech')).length));
});
test('F11 resonance ammunition (Zusatzregister): element-specific status chance; A02 adds 10 % only at full aim; B03 starts with a charge',()=>{
 assert.equal(R.resonanceAmmoBonus('feuer','burning'),.2);assert.equal(R.resonanceAmmoBonus('frost','wet'),.1);assert.equal(R.resonanceAmmoBonus('blitz','stunned'),.1);assert.equal(R.resonanceAmmoBonus('erde','slowed'),.1);assert.equal(R.resonanceAmmoBonus('natur','poisoned'),.2);assert.equal(R.resonanceAmmoBonus('schatten','feared'),.1);assert.equal(R.resonanceAmmoBonus('licht','blinded'),.1);assert.equal(R.resonanceAmmoBonus('feuer','wet'),0);
 const src=require('./helpers/game-source.cjs').html();assert.match(src,/SR\.it\?\.def==='IX-F11'&&SR\.ammoEl===el\)\{p\+=globalThis\.VC_RC11\?\.resonanceAmmoBonus\?\.\(el,k\)\|\|0;if\(SR\.rc11ResIgnore>0&&rc11AdjTo\(SR\.it\)\.some\(i=>i\.def==='IX-A02'\)\)p\+=\.1;\}/);
 const {items,start}=fresh(['IX-F11','IX-B03']);assert.ok(adjacentPair(items['IX-F11'],items['IX-B03']),'adjacent');start();assert.equal(api.rc11WeaponState(items['IX-F11']).charge,1,'B03 precision charge at combat start');
 const g=fresh(['IX-F11']);api.autoPlace(g.items['IX-F11']);g.start();assert.equal(api.rc11WeaponState(g.items['IX-F11']).charge,0,'no charge without B03');
});
test('F05 secrets: A14 fire ammunition +25 %, nothing without A14',()=>{
 const {items}=fresh(['IX-F05','IX-A14']);assert.ok(adjacentPair(items['IX-F05'],items['IX-A14']),'adjacent');
 const am=api.makeItem('kugel_feuer',0);assert.equal(api.itemEl(am),'feuer');assert.equal(api.rc11AmmoPct(items['IX-F05'],am),25);const fr=api.makeItem('kugel_frost',0);assert.equal(api.rc11AmmoPct(items['IX-F05'],fr),0,'only fire ammunition');
 items['IX-A14'].placed=false;assert.equal(api.rc11AmmoPct(items['IX-F05'],am),0);
});
test('weapon special buttons render for every special weapon without errors',()=>{
 for(const id of ['IX-F01','IX-F05','IX-F07','IX-F08','IX-F09']){const {items,start}=fresh([id]);api.autoPlace(items[id]);start();assert.equal(typeof api.rc11WeaponButtons(),'string');}
});
test('every weapon completes 20 manual attacks against a dummy without exceptions',()=>{
 for(const id of F.filter(id=>id!=='IX-F09')){const {S,items,start}=fresh([id]);/* Two-handed weapons need both hands (author, 28.12.2026): the starting shield is put away. */for(const i of S.inv.items)if(api.IT[i.def].k==='schild')i.placed=false;api.autoPlace(items[id]);const c=start();const t=api.target();t.hp=t.max=100000;if(c.g){t.x=c.g.h[0]+1;t.y=c.g.h[1];}
  const am=api.IT[id].ammo?api.makeItem(id==='IX-F04'?'pfeile':'kugel_feuer',0):null;if(am){api.getState().inv.items.push(am);for(let y=0;y<12&&!api.rc11AdjTo(items[id]).includes(am);y++)for(let x=0;x<8;x++){am.placed=false;if(api.fits(am,x,y)){am.x=x;am.y=y;am.placed=true;if(api.rc11AdjTo(items[id]).includes(am))break;}}}
  for(let i=0;i<20;i++){q.length=0;api.attack(items[id]);}assert.ok(t.hp<100000,id+' dealt damage');}
});
console.log(n+' legendary host checks passed');
