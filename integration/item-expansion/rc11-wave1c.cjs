// RC11 wave 1C: deterministic inventory-rule checks. Run: node integration/item-expansion/rc11-wave1c.cjs
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../../data/rc11-rules.js'),'utf8'),ctx);
const rc=ctx.VC_RC11;
const item=(id,x,y,kind='werkzeug',element=null,shape=[[0,0]])=>({uid:id+':'+x+':'+y,def:id,x,y,kind,element,cells:shape,placed:true});
const run=(items,w=7,h=7)=>rc.inventorySynergies(items,w,h);
let count=0;function check(name,fn){fn();count++;console.log('PASS '+name);}
const pearl=item('IX-C23',3,3);
check('C23 four empty corners',()=>{let r=run([pearl]);assert.equal(r.fx.elPct.schatten,12);assert.equal(r.fx.init,2);assert.equal(rc.passiveEffects('IX-C23').elPct.schatten,5)});
check('C23 occupied diagonal',()=>{let r=run([pearl,item('rock',2,2)]);assert.equal(r.fx.elPct.schatten,9);assert.equal(r.fx.init,0)});
check('C23 board edge',()=>{let r=run([item('IX-C23',0,0)]);assert.equal(r.fx.elPct.schatten,3);assert.equal(r.fx.init,0)});
check('C23 unplaced inactive',()=>{assert.equal(run([{...pearl,placed:false}]).fx.elPct.schatten,undefined)});
const pend=item('IX-C22',3,3,'werkzeug',null,[[0,0],[0,1]]),fire=(x,y)=>item('fire',x,y,'foliant','feuer'),ice=(x,y)=>item('ice',x,y,'foliant','frost');
check('C22 horizontal pair',()=>{let r=run([pend,fire(2,3),fire(4,3)]);assert.equal(r.fx.elPct.feuer,10);assert.equal(r.fx.elRes.feuer,10);assert.equal(r.fx.mana,0)});
check('C22 second pair',()=>{assert.equal(run([pend,fire(2,3),fire(4,3),ice(3,2),ice(3,5)]).fx.mana,2)});
check('C22 mismatched pair',()=>{assert.equal(run([pend,fire(2,3),ice(4,3)]).fx.elPct.feuer,undefined)});
check('C22 lower row horizontal pair',()=>{let r=run([pend,fire(2,4),fire(4,4)]);assert.equal(r.fx.elPct.feuer,10)});
check('C22 rotated canonical footprint',()=>{let r=run([item('IX-C22',3,3,'werkzeug',null,[[0,0],[1,0]]),fire(2,3),fire(5,3),ice(4,2),ice(4,4)]);assert.equal(r.fx.elPct.feuer,10);assert.equal(r.fx.mana,2)});
const crown=item('IX-C21',2,2,'werkzeug',null,[[0,0],[1,0],[0,1],[1,1]]);
check('C21 distinct corner ports',()=>{let r=run([crown,fire(1,1),ice(4,1),item('light',1,4,'foliant','licht'),item('wind',4,4,'foliant','wind')]);assert.equal(r.fx.mana,3);assert.equal(r.fx.condRes,5);assert.equal(r.flags.c21Combo,10);assert.equal(r.fx.elPct.feuer,5)});
check('C21 repeated element no complete bonus',()=>{let r=run([crown,fire(1,1),fire(4,1),fire(1,4),fire(4,4)]);assert.equal(r.fx.mana,0);assert.equal(r.fx.elPct.feuer,20)});
const board=item('IX-D06',6,6),weapon=(x,y,shape)=>item('blade',x,y,'waffe',null,shape);
check('D06 parity and tie',()=>{let r=run([board,weapon(1,0),weapon(0,0),weapon(3,0,[[0,0],[1,0]])]);assert.equal(r.flags.d06WeaponPct,3)});
check('D06 cap and three weapon threshold',()=>{let r=run([board,...[[1,0],[3,0],[5,0],[0,1],[2,1],[4,1]].map(([x,y])=>weapon(x,y))]);assert.equal(r.flags.d06WeaponPct,15);assert.equal(r.fx.init,2)});
check('D06 duplicate UID ignored',()=>{const w=weapon(1,0);assert.equal(run([board,w,w]).flags.d06WeaponPct,3)});
console.log(count+' checks passed; pure rule coverage only, not host or deployment acceptance.');
