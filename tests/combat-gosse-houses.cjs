'use strict';
// Gossenhäuser (author delivery 08.12.2026): fixed scenery in Gosse arenas. Every footprint field blocks; the sprite is
// drawn once; placement keeps every open field reachable; houses are not stored in place persistence.
const assert=require('node:assert/strict');
const G=require('../data/combat-gosse-houses.js'),E=require('../data/combat-environment.js'),M=require('../data/combat-asset-manifest.js'),V=require('../data/combat-visual.js');
let n=0;const test=(name,fn)=>{fn();n++;console.log('PASS '+name)};
test('catalog: seven houses, indestructible full cover, approved sprite, footprint matches visuals',()=>{
 assert.equal(G.HOUSES.length,7);
 for(const h of G.HOUSES){const d=E.objects[h.type];assert.ok(d,h.type);assert.equal(d.name,h.name);assert.equal(d.hp,null,'indestructible');assert.equal(d.cover,4,'full cover');assert.ok(d.blocksMove);
  assert.equal(M.path(h.type),'assets/combat2/objects/'+h.type+'.webp');const g=V.geometry(h.type);assert.equal(g.width,h.w);assert.equal(g.height,h.h);}
});
test('placement: back rows, ground level, not on taken fields, reachable, one object per field',()=>{
 let x=11;const rnd=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);
 let placed=0;for(let i=0;i<300;i++){const taken=new Set(['2,4','2,0']);const out=G.place({taken,random:rnd,chance:1,level:(a,b)=>b===1&&a<2?1:0});if(!out)continue;placed++;
  const h=G.BY_TYPE[out[0].objectId];assert.equal(out.length,h.w*h.h);assert.deepEqual(out[0].foot,{w:h.w,h:h.h});assert.ok(out.slice(1).every(o=>o.part&&o.scenery));
  for(const o of out){assert.ok(o.y<=2,'back rows');assert.ok(!taken.has(o.x+','+o.y));assert.ok(!(o.y===1&&o.x<2),'ground only')}}
 assert.ok(placed>250);
 assert.equal(G.place({chance:1,reachable:()=>false}),null,'never cuts the field');
 assert.equal(G.place({chance:0}),null);assert.equal(G.place({chance:1,width:8,height:8}),null,'5x5 only');
});
test('engine: every footprint field blocks, sprite only on the anchor, not persisted',()=>{
 const out=G.place({chance:1,random:()=>0,taken:new Set()});const t=E.terrain(out);for(const o of out)assert.equal(t[o.x+','+o.y],'deckung');
 const arena={objects:out};const cells=out.map(o=>V.cell(arena,o.x,o.y).objects[0]);assert.equal(cells.filter(c=>!c.part).length,1);assert.ok(cells[0].foot);
 const P=require('../data/combat-environment-persistence.js');const snap=P.capture({locationId:'GOS-001',seed:1,objects:out,tiles:[...Array(25)].map((_,i)=>({x:i%5,y:Math.floor(i/5)}))},0);
 assert.equal(snap.objects.length,0,'scenery is not stored');
});
const HB=require('./helpers/host.cjs');const api=HB.load(['newGame','startCombat','C','H','gLv'],{seed:9});api.U=api.U();
test('host: Gosse fights get houses, figures never stand on them, everything reachable; other districts none',()=>{
 const P=require('../data/combat-height-profiles.js');let with_=0;
 for(let i=0;i<80;i++){api.newGame({name:'T',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});api.S().loc='gosse';
  api.startCombat([{name:'Schläger',level:2,tier:'normal'},...(i%4===0?[{name:'Bandenboss',level:3,tier:'boss'}]:[])]);const c=api.C();if(!c)continue;const hs=c.g.combat2.objects.filter(o=>o.scenery);if(!hs.length)continue;with_++;
  const keys=new Set(hs.map(o=>o.x+','+o.y));assert.ok(!keys.has(c.g.h.join(',')));for(const e of c.en)for(let dx=0;dx<(e.sz||1);dx++)for(let dy=0;dy<(e.sz||1);dy++)assert.ok(!keys.has((e.x+dx)+','+(e.y+dy)),'no unit on a house');
  for(const k of keys)assert.equal(c.g.t[k],'deckung');assert.ok(P.reachable(c.g,c.g.h,{blocked:(x,y)=>['deckung','fass'].includes(c.g.t[x+','+y])}),'reachable');}
 assert.ok(with_>=30,'houses in many Gosse fights: '+with_);
 api.newGame({name:'T',gender:'m',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});api.S().loc='hafen';api.startCombat([{name:'Wache',level:1,tier:'normal'}]);
 assert.equal(api.C().g.combat2.objects.filter(o=>o.scenery).length,0);
});
console.log(n+' Gosse house tests passed');
