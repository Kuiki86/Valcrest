const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../..');
const manifest=require('./portrait-manifest.json');
const world=fs.readFileSync(path.join(root,'data/app/03-fortschritt-welt.js'),'utf8');
const img=fs.readFileSync(path.join(root,'data/app/07-systeme-klang.js'),'utf8');
const i=world.indexOf('const GTYPES='),j=world.indexOf(']];',i)+3;
const a=world.indexOf('const FOEFRAU='),b=world.indexOf('function bossKey',a);
const imgLine=img.split('\n').find(l=>l.startsWith('const IMGS='));
const slugLine=img.split('\n').find(l=>l.startsWith('const slug='));
const registrations=world.split('\n').filter(l=>l.startsWith('GTYPES.splice(6,0,'));
const newKeys=img.split('\n').filter(l=>l.startsWith('["gegner_typ_')&&l.endsWith('.forEach(k=>IMGS.add(k));'));
assert(i>=0&&j>i&&a>=0&&b>a&&imgLine&&slugLine&&registrations.length&&newKeys.length);
const ctx=vm.createContext({S:{combat:{en:[]}},BOSSDEF:{test:{n:'Testboss'}},result:null});
vm.runInContext([imgLine,...newKeys,slugLine,'const imgUrl=k=>IMGS.has(k)?("img/"+k+".webp"):null;',world.slice(i,j),...registrations,world.slice(a,b),'globalThis.lookup=foeImg;globalThis.keys=IMGS;globalThis.types=GTYPES;'].join('\n'),ctx);
let checks=0;
for(const f of manifest.families){
  assert(ctx.keys.has('gegner_'+f.key),f.familyId+' image registry');
  const buf=fs.readFileSync(path.join(root,f.asset));assert.equal(buf.toString('ascii',0,4),'RIFF');assert.equal(buf.toString('ascii',8,12),'WEBP');checks+=3;
  for(const name of f.nameAliases){
    const type=ctx.types.find(([k,rx])=>rx.test(name));
    assert.equal(type?.[0],f.key,name);
    const actual=ctx.lookup({name,el:'feuer'});
    assert(actual?.startsWith('img/gegner_'),name+' no portrait');
    // Existing exact-name art has priority; otherwise family or existing face variation.
    const expected='img/gegner_'+f.key;
    if(!ctx.keys.has('gegner_'+vm.runInContext('slug('+JSON.stringify(name)+')',ctx)))assert(actual.startsWith(expected),name+' wrong fallback '+actual);
    checks+=3;
  }
}
for(const name of manifest.ambiguousNames)assert(!registrations.some(l=>l.includes('|'+name+'|')||l.includes('(?:'+name+'|')||l.includes('|'+name+')')));
ctx.keys.add('gegner_testboss');assert.equal(ctx.lookup({name:'Unbekannt',boss:'test'}),'img/gegner_testboss.webp');
assert.equal(ctx.lookup({name:'Ein Wolf',el:'feuer'}),'img/gegner_typ_wolf.webp');
console.log('Portrait checks:',checks+manifest.ambiguousNames.length+2);
