// Wave 2 acceptance: canonical definitions and actual host construction.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'../..');
const src=require('../../tests/helpers/game-source.cjs').html(),ctx={};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(root,'data/rc11-rules.js'),'utf8'),ctx);
const R=ctx.VC_RC11,IT={};
const line=n=>{const l=src.split('\n').find(x=>x.startsWith('function '+n+'('));assert.ok(l,n);return l;};
new Function('globalThis','IT',line('rc11RegisterCandidates')+';rc11RegisterCandidates()')({VC_RC11:R},IT);
const make=new Function('IT','uid',line('makeItem')+';return makeItem')(IT,()=>1);
let n=0;function test(name,fn){fn();n++;console.log('PASS '+name)}
for(const [id,rarity,price] of [['B01',2,6000],['B16',3,20000],['A11',3,8500],['A20',2,4000]]){
 test(id+' registered fixed canonical definition',()=>{const k='IX-'+id,d=R.get(k),i=make(k,4);assert.ok(IT[k].fixed);assert.equal(i.rar,rarity);assert.equal(d.priceCopper,price);assert.equal(i.bonus.ac,0);assert.equal(i.bonus.dmg,0);assert.equal(JSON.stringify(IT[k].sh),JSON.stringify(d.rectangularFootprint))});
}
test('B01 actual base AC is four',()=>assert.equal(IT['IX-B01'].ac,4));
test('B16 all magical schools protected',()=>{const p=R.passiveEffects('IX-B16');for(const e of ['feuer','frost','blitz','erde','wind','natur','licht','schatten','blut','leere','arkan'])assert.equal(p.elRes[e],10);assert.equal(p.elRes.phys,10)});
test('A11 legal forced move host present',()=>{assert.match(line('rc11ForcedHeroMove'),/rc11Special\('A11',1,\{numeric:false\}\)/)});
test('A20 poison duration guard present',()=>{assert.match(line('heroCond'),/k==='poisoned'&&n>0&&!c\.rc11A20/);assert.match(line('heroCond'),/c\.rc11A20=true;n--/)});
console.log(n+' wave 2 checks; final full combat and acquisition acceptance still required.');
