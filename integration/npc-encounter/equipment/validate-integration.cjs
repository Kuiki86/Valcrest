'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..'),src=p=>fs.readFileSync(path.join(root,p),'utf8');
const original=require('./items.json'),d=require('./integration-profiles.json'),runtime=require('./runtime-wave1.json');
const basis=src('data/app/01-basis.js'),world=src('data/app/05-orte-darstellung.js'),combat=src('data/app/04-kampf.js').replace('function mkEnemy(e)',src('data/app/04i-npc-ausruestung.js')+'\nfunction mkEnemy(e)'),ui=src('data/app/08-oberflaeche.js');
for(const [s,tokens] of [[basis,['function makeItem','function shapeOf','function M()','const wclass=','const WMT=','const WMP=','const WMW=','const SOCKK=','function rollAffixes','const ENCH=','const sockCount=','const itemEl=','const MATS=','const PROF=','const MASTERS=']],[world,['const RCP=','function doCraft(','function vcRecipeKnown','const profHere=','const profLv=','const SHOPPOOL=','function shopStock','const priceOf=','const rawPrice=','const sellOf=','craftPool','const upTargets=']],[combat,['function attack0','function victory','function weaponsInBag']],[ui,['schmiedKaputt','schmiedPreis','function schmiedRepariert','function vcShopPic']]])for(const t of tokens)assert.ok(s.includes(t),'native source anchor missing '+t);
const idset=new Set([...basis.matchAll(/^\s*([a-z][a-z0-9_]*):\{n:'[^']+'[^\n]*?\bk:'(?:waffe|munition|schild|ruestung|trank|werkzeug|fokus)'/gm)].map(x=>x[1]));
const mats=new Set([...basis.matchAll(/(?:Object\.assign\(MATS,\{|const MATS=\{)([^}]+)\}/g)].flatMap(x=>[...x[1].matchAll(/([a-z_]+):'/g)].map(y=>y[1])));
for(const x of ['glas','ess_erde','ess_wind','ess_licht','ess_feuer','ess_natur']){assert.ok(x==='glas'?basis.includes("MATS.glas='Glas'"):basis.includes("MATS['ess_'+e]")&&basis.includes("'"+x.slice(4)+"'"));mats.add(x);}
const profs=['Schmied','Schneider','Alchemist'];for(const p of profs)assert.ok(basis.includes(p+':{loc:'));
const shopKeys=['waffen','ruestung','markt','buerger','natur','schwarz'];for(const k of shopKeys)assert.ok(world.includes(k+':['));
assert.equal(d.profiles.length,original.items.length);const seen=new Set(),recipes=new Set(),classes={};let definitions=0,ports=0,checks=0;
function shapeCheck(sh){assert.ok(sh.length);const keys=new Set(sh.map(x=>x.join(',')));assert.equal(keys.size,sh.length);assert.ok(sh.every(c=>c.length===2&&c.every(n=>Number.isSafeInteger(n)&&n>=0)));assert.equal(Math.min(...sh.map(x=>x[0])),0);assert.equal(Math.min(...sh.map(x=>x[1])),0);let found=new Set([sh[0].join(',')]);while(true){let n=found.size;for(const c of sh)if([[1,0],[-1,0],[0,1],[0,-1]].some(([x,y])=>found.has([c[0]+x,c[1]+y].join(','))))found.add(c.join(','));if(found.size===n)break}assert.equal(found.size,sh.length,'disconnected shape');}
for(const p of d.profiles){
 const x=original.items.find(x=>x.id===p.id);assert.ok(x&&!seen.has(p.id));seen.add(p.id);assert.equal(p.combat.runtimeReady,false);assert.ok(p.assets.brief&&p.testCases.length>=6&&p.blockedReason);checks+=p.testCases.length;
 if(p.nativeDef){definitions++;const n=p.nativeDef;if(!runtime.registered.includes(p.id))assert.ok(!idset.has(p.id));assert.equal(n.n,x.name);assert.equal(n.v,x.value);shapeCheck(n.sh);assert.deepEqual(n.sh,p.inventory.shape);assert.equal(n.sh.reduce((m,c)=>Math.max(m,c[0]+1),0),x.footprint[0]);assert.equal(n.sh.reduce((m,c)=>Math.max(m,c[1]+1),0),x.footprint[1]);assert.ok(n.tags.length);
 if(x.kind==='waffe'){assert.deepEqual(n.dice,x.dice);assert.equal(n.st,x.stat);assert.equal(p.combat.hands,x.hands);assert.equal(p.combat.reach,x.reach);assert.ok(n.tags.includes(x.tag));const c={Klinge:'klinge',Wucht:'wucht',Axt:'wucht',Stange:'stange',Fernwaffe:'fern'}[x.tag];assert.equal(p.combat.nativeClass,c);classes[c]=(classes[c]||0)+1;}
 if(x.kind==='schild'){assert.equal(n.ac,x.rk);assert.equal(p.combat.nativeClass,'schild');}
 for(const a of n.stars||[]){ports++;assert.equal(a.b.dmg,1);assert.ok(['Klinge','Wucht','Axt','Stange'].includes(a.tag));assert.ok(!n.sh.some(c=>c.join(',')===a.c.join(',')));assert.ok(n.sh.some(c=>Math.abs(c[0]-a.c[0])+Math.abs(c[1]-a.c[1])===1));}
 }else if(p.existingDef){assert.ok(idset.has(p.existingDef));assert.equal(p.id,'gambeson');}else assert.equal(x.status,'decision_required');
 const r=p.craft.recipe;if(r){assert.ok(!recipes.has(r.id));recipes.add(r.id);assert.equal(r.out,p.id);if(!runtime.recipes.includes(r.id))assert.ok(!world.includes("'"+r.id+"'"));assert.ok(profs.includes(r.p));assert.ok(r.l>0&&r.l<=10);for(const [k,n] of Object.entries(r.mats)){assert.ok(mats.has(k),'unknown MATS '+k);assert.ok(Number.isInteger(n)&&n>0);}}
 assert.ok(p.economy.shops.every(s=>shopKeys.includes(s)));if(x.value)assert.equal(p.economy.baseCopper,x.value*50);
 assert.ok(p.combat.requiredAdapters.every(x=>typeof x==='string'));
 if(x.recoverable)assert.ok(p.combat.requiredAdapters.includes('physical_throw_transfer'));
 if(x.kind==='falle')assert.ok(p.combat.requiredAdapters.includes('persistent_trap_intent'));
}
assert.equal(definitions,34);assert.equal(recipes.size,32);assert.equal(ports,11);
assert.equal(d.profiles.find(x=>x.id==='handarmbrust').nativeDef.ammo,1);
assert.ok(d.profiles.find(x=>x.id==='bolzen').combat.requiredAdapters.includes('typed_ammo_stock'));
assert.equal(d.profiles.find(x=>x.id==='stadt_schluessel').nativeDef,null);
console.log(JSON.stringify({profiles:seen.size,definitions,recipes:recipes.size,ports,classes,documentedTestCases:checks,scope:'static catalog and actual source anchors; no runtime'},null,2));
