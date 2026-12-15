'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm');
const source=require('./helpers/game-source.cjs').html();
const start=source.indexOf('function rc11MapPlaces('),end=source.indexOf('function rc11ScoutOptions(',start);
assert(start>=0&&end>start);
const item={uid:'f',def:'IX-H07',placed:true},hero={mana:1};
const S={loc:'a',inv:{items:[item]},day:1,min:12,log:[]},U={};
const ctx=vm.createContext({S,U,H:()=>hero,DIST:{a:{n:'A'},b:{n:'B'},c:{n:'C'}},esc:String,
 txUI:(_k,_p,f)=>{f();return {status:'ok'}},closeModal(){},save(){},render(){},toast(){},
 rc11ProbeContext:c=>c==='trap'?c:undefined});
vm.runInContext(source.slice(start,end),ctx);
const mark=()=>ctx.rc11RouteStart('f'),travel=ctx.rc11MapRecord;
mark();assert.equal(hero.mana,1);hero.mana=4;
for(const [obj,k] of [[S,'combat'],[S,'pending'],[U,'busy'],[U,'sim']]){
 obj[k]=true;mark();delete obj[k];
}
item.placed=false;mark();item.placed=true;
assert.equal(hero.mana,4);assert(!S.rc11Narrative);
mark();assert.equal(hero.mana,2);assert.equal(ctx.rc11RouteEligible(),false);
S.loc='b';travel('a','b');
assert.deepEqual(Array.from(ctx.rc11RoutePath('f')),['a','b']);
assert.equal(ctx.rc11RouteEligible(),true);
const route=text=>ctx.rc11ReturnContext({text},'Überleben','recorded-return');
assert.equal(route('Ich gehe zurück.'),'recorded-return');
assert.equal(route('Ich gehe nicht zurück.'),undefined);
assert.equal(route('Ich blicke zurück.'),undefined);
assert.equal(ctx.rc11ReturnContext({text:'Rückweg'},'Akrobatik','trap'),'trap');
item.placed=false;S.loc='c';travel('b','c');item.placed=true;
S.loc='b';travel('c','b');assert(!ctx.rc11RouteEligible());
mark();assert.deepEqual(Array.from(ctx.rc11RoutePath('f')),['b']);
assert.equal(hero.mana,0);
S.rc11Narrative.routes.f.path=Array(256).fill('b');S.loc='a';travel('b','a');
assert.equal(ctx.rc11RoutePath('f').length,256);assert(!ctx.rc11RouteEligible());
assert(source.includes("check('Akrobatik','GES',11+top-(edge?4:0),'rc11-route-flee')"));
console.log('H07 mana, return intent, gap, restart and path limit passed');
