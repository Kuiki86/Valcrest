'use strict';
// Height profiles per place (author 08.12.2026): Hafen, Hof, Markt, Gosse (terraces, dead end with raised horseshoe),
// Messingviertel (factory catwalk, building site). Content only; rules come from combat-elevation.js.
const assert=require('node:assert/strict');
const P=require('../data/combat-height-profiles.js'),EV=require('../data/combat-elevation.js');
let n=0;const test=(name,fn)=>{fn();n++;console.log('PASS '+name)};
test('every layout: all fields reachable, connectors valid, hero row flat, room for a 2x2 unit',()=>{
 for(const [kind,list] of Object.entries(P.LAYOUTS))for(const l of list)for(const r of [0,.9]){const g=P.build(l,{random:()=>r});const tag=kind+'/'+l.id+(r?' mirrored':'');
  assert.ok(Object.keys(g.z).length>0,tag);assert.equal(g.links.length,l.links.length,tag+' connectors survive sanitize');
  assert.ok(P.reachable(g,[2,4]),tag+' reachable');for(let x=0;x<5;x++)assert.equal(EV.level(g,x,4),0,tag+' hero row');
  let flat=false;for(let y=0;y<4;y++)for(let x=0;x<4;x++)if(EV.footprint(g,x,y,2)!==null)flat=true;assert.ok(flat,tag+' 2x2');
  for(const [x,y] of g.lurk)assert.ok(EV.level(g,x,y)>0,tag+' lurk is raised');}
});
test('height module art exists for every layout material, level and connector kind',()=>{
 const fs=require('node:fs'),path=require('node:path');const has=f=>fs.existsSync(path.join(__dirname,'..','assets/combat2/height',f+'.webp'));
 for(const list of Object.values(P.LAYOUTS))for(const l of list){assert.ok(['stone','wood'].includes(l.material),l.id);assert.ok(['wood','iron'].includes(l.ladder),l.id);
  for(const lv of [1,2])assert.ok(has(l.material+'-'+lv),l.material+'-'+lv);for(const k of ['stairs','ramp'])for(const r of [1,2])for(const d of ['ne','nw'])assert.ok(has(k+'-'+l.material+'-'+r+'-'+d),k+'-'+l.material+'-'+r+'-'+d);for(const d of ['ne','nw'])assert.ok(has('ladder-'+l.ladder+'-2-'+d));}
 assert.equal(P.build(P.LAYOUTS.messing[0],{random:()=>0}).ladder,'iron');
});
test('stairs and ramps use the projection of the board',()=>{
 // Decision 155: rendered for a picture 1.25 fields wide with the field centre at 70 % of its height; no squeezing in CSS.
 const fs=require('node:fs'),path=require('node:path'),root=path.join(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const rule=/\.gzk-step\{([^}]*)\}/.exec(html)[1];assert.match(rule,/width:calc\(var\(--gt-w,20%\)\*1\.25\)/);assert.match(rule,/translate\(-50%,-70%\)/);assert.doesNotMatch(html,/gzk-step[^}]*scaleY/);
 const src=fs.readFileSync(path.join(root,'tools/aufgaenge-3d/aufgaenge.py'),'utf8');assert.match(src,/BREIT, FUSS, PX = 1\.25, \.70/);assert.match(src,/EBENE = \.45 \*/);
 assert.match(fs.readFileSync(path.join(root,'data/app/07-systeme-klang.js'),'utf8'),/GZ_LIFT=\.45/);
});
test('large stairs bridge two levels in Terrassen and Wehrgang; ladders stand only at high edges',()=>{
 for(const [kind,i] of [['gosse',0],['hof',0]]){const g=P.build(P.LAYOUTS[kind][i],{random:()=>0});const big=g.links.filter(l=>l.k!=='leiter'&&Math.abs(EV.level(g,...l.a)-EV.level(g,...l.b))===2);assert.ok(big.length>=1,kind);for(const l of big){const st=EV.step(g,l.a,l.b)||EV.step(g,l.b,l.a);assert.equal(st.extra,2,'two levels cost 2')}}
 // author 25.12.2026: a ladder only where the edge is two levels high; every connector is drawn, so it climbs towards y-1
 let n=0;for(const list of Object.values(P.LAYOUTS))for(const l of list)for(const r of [0,.9]){const g=P.build(l,{random:()=>r});assert.equal(g.links.length,l.links.length,l.id+' keeps its connectors');for(const k of g.links){const d=EV.level(g,...k.a)-EV.level(g,...k.b);if(k.k==='leiter'){n++;assert.equal(Math.abs(d),2,l.id);assert.equal(EV.step(g,k.a,k.b).ends,true);assert.equal(k.a[0],k.b[0]);assert.equal(d>0,k.a[1]<k.b[1],l.id+' ladder faces the viewer')}}}
 assert.equal(n,8);
});
test('connectors are drawn with their lower field, so the field order hides what stands behind',()=>{
 const src=require('node:fs').readFileSync(require('node:path').join(__dirname,'../data/app/07-systeme-klang.js'),'utf8');assert.match(src,/<\/\$\{r\?'button':'span'\}>\$\{GZK\[gk\(x,y\)\]\|\|''\}`/);assert.doesNotMatch(src,/\$\{GZK\}/);
 const fs=require('node:fs'),path=require('node:path');for(const a of ['stairs-stone','stairs-wood','ramp-stone','ramp-wood'])for(const e of [1,2])for(const d of ['ne','nw'])assert.ok(fs.existsSync(path.join(__dirname,`../assets/combat2/height/${a}-${e}-${d}.webp`)));for(const m of ['wood','iron'])for(const d of ['ne','nw'])assert.ok(fs.existsSync(path.join(__dirname,`../assets/combat2/height/ladder-${m}-2-${d}.webp`)));
});
test('places: districts, markets, courtyards; indoor and other districts flat',()=>{
 assert.equal(P.kindFor({district:'hafen'}),'hafen');assert.equal(P.kindFor({district:'gosse'}),'gosse');assert.equal(P.kindFor({district:'messing'}),'messing');
 assert.equal(P.kindFor({district:'steinbezirk',placeName:'Wochenmarkt',profile:'market'}),'markt');
 assert.equal(P.kindFor({district:'hafen',placeName:'Fischmarkt'}),'markt');
 for(const n of ['Kasernenhof','Akademie-Innenhof','Hof der Stillen Klinge','Verladehof'])assert.equal(P.kindFor({district:'kronhuegel',placeName:n}),'hof',n);
 for(const n of ['Bürgerfriedhof','Hofarchiv','Atelier der Hofschneider'])assert.equal(P.kindFor({district:'kronhuegel',placeName:n}),null,n);
 assert.equal(P.kindFor({district:'gosse',placeName:'Taverne',profile:'tavern'}),null,'indoor stays flat');
 assert.equal(P.kindFor({district:'kronhuegel'}),null);assert.equal(P.kindFor({district:'hain'}),null);
 assert.equal(P.pick({district:'messing',placeName:'Baustelle am Kanal'}).id,'baustelle');
 assert.equal(P.pick({district:'gosse',width:8,height:8}),null,'5x5 only');
 assert.ok(['terrassen','sackgasse'].includes(P.pick({district:'gosse',random:()=>.3}).id));
});
test('safety net: a blocked staircase makes the layout unreachable',()=>{
 const g=P.build(P.LAYOUTS.hafen[0],{random:()=>0});const ends=[...P.endpoints(g)].map(k=>k.split(',').map(Number));
 const block=new Set(ends.filter(([,y])=>y===2).map(p=>p.join(',')));
 assert.equal(P.reachable(g,[2,4],{blocked:(x,y)=>block.has(x+','+y)}),false);
});
// Host: real combat start in the Gosse
const HB=require('./helpers/host.cjs');const api=HB.load(['newGame','startCombat','C','H','gLv','gReach'],{seed:5});api.U=api.U();
test('host: Gosse fights get a profile, every field reachable, ranged lurk above, boss on even ground',()=>{
 let bossFlat=0,withZ=0,lurked=0,rangedN=0;const ids=new Set();
 for(let i=0;i<60;i++){
  api.newGame({name:'T',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
  api.S().loc='gosse';api.startCombat([{name:'Armbrustschütze',level:2,tier:'normal',fernkampf:true},{name:'Schläger',level:2,tier:'normal'},...(i%3===0?[{name:'Bandenboss',level:3,tier:'boss'}]:[])]);
  const c=api.C();if(!c)continue;/* the hero can fall in the opening round (enemies may act first) */if(!c.g.z){if(i%3===0)bossFlat++;for(const e of c.en)if((e.sz||1)>1)assert.ok(api.gLv(e.x,e.y)===0);continue;}withZ++;ids.add(c.g.hp);
  const ends=new Set(c.g.links.flatMap(l=>[l.a.join(','),l.b.join(',')]));
  assert.ok(P.reachable(c.g,c.g.h,{blocked:(x,y)=>['deckung','fass'].includes(c.g.t[x+','+y])}),'every open field reachable');
  assert.equal(api.gLv(...c.g.h),0,'hero on ground');
  for(const e of c.en){if((e.sz||1)>1)assert.notEqual(EV.footprint(c.g,e.x,e.y,e.sz),null,'boss even '+JSON.stringify([e.x,e.y,c.g.hp,c.g.z,c.en.map(x=>[x.name,x.x,x.y,x.sz])]));if(e.ranged){rangedN++;if(api.gLv(e.x,e.y)>0)lurked++}}
 }
 assert.ok(withZ>=35,'most Gosse fights have heights: '+withZ+' (boss fights flat: '+bossFlat+')');assert.deepEqual([...ids].sort(),['sackgasse','terrassen']);
 assert.ok(lurked/rangedN>.8,'ranged enemies lurk above: '+lurked+'/'+rangedN);
});
test('host: other districts stay flat',()=>{
 api.newGame({name:'T',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});
 api.S().loc='hain';api.startCombat([{name:'Wolf',level:1,tier:'normal'}]);assert.equal(api.C().g.z,undefined);
});
console.log(n+' height profile tests passed');
