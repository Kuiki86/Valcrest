'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const source=require('./helpers/game-source.cjs').html();
const start=source.indexOf('function rc11MapPlaces('),end=source.indexOf('function rc11ScoutOptions(',start);
assert(start>=0&&end>start);
const first={uid:'one',def:'IX-H04',placed:true};
const S={loc:'a',inv:{items:[first,{...first,uid:'two'}]},day:1,min:12,log:[]},U={};
const ctx=vm.createContext({S,U,DIST:{a:{n:'A'},b:{n:'B'},c:{n:'C'}},esc:String,
 txUI:(_k,_p,f)=>{f();return {status:'ok'}},closeModal(){},save(){},render(){},toast(){}});
vm.runInContext(source.slice(start,end),ctx);
const copy=ctx.rc11MapCopy,travel=ctx.rc11MapRecord;
for(const [obj,k] of [[S,'combat'],[S,'pending'],[U,'busy'],[U,'sim']]){
 obj[k]=true;copy('one');delete obj[k];
}
first.placed=false;copy('one');first.placed=true;
copy('unknown');travel('a','b');travel('a','a');travel('__proto__','a');
assert.equal(S.rc11Narrative,undefined);
S.rc11Narrative={recorders:{book:{entries:[]}},visited:['invalid','a','a']};
const door=(loc,status='offen')=>({id:JSON.stringify([loc,'raum','alte tür']),status});
S.worldDoors=[null,{id:'bad',status:'offen'},door('c'),door('a'),door('a'),door('a','bad')];
copy('one');
const n=S.rc11Narrative;
assert.deepEqual(Array.from(n.maps.one.places),['a']);
assert.equal(n.maps.one.doors.length,1);
S.loc='b';travel('a','b');copy('two');
assert.deepEqual(Array.from(n.maps.two.places),['a','b']);
assert.equal(n.maps.one.places.length,1);
assert.deepEqual(n.recorders.book.entries,[]);
assert.equal(S.log.length,0);
S.loc='a';travel('b','a');
assert.equal(S.log.length,1);
assert.match(ctx.rc11MapPanel(first),/alte tür/);
assert.equal(ctx.rc11MapPanel({...first,def:'IX-C12'}),'');
require('../data/rc11-rules.js');
assert.equal(VC_RC11.canAcquire('IX-H04'),false);
console.log('H04 access, independent copies, unknown places, doors and repeat visit passed');
