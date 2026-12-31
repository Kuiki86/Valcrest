'use strict';
// Fast independent asset/selector gate for the third heroine's veil-cut school robes.
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=p=>fs.readFileSync(path.join(root,p),'utf8');
const src=read('data/app/07-systeme-klang.js'),welt=read('data/app/03-fortschritt-welt.js'),schnitt=read('data/app/08o-schneiderin.js');
const names=JSON.parse(/new Set\(\/\*IMGS\*\/(\[[\s\S]*?\])\/\*END\*\//.exec(src)[1]);
const keys='licht druide verw hex voodoo blut bann kraft hervor verz nekro eldritch illu erk dunkel runen scham chrono beschw'.split(' ');
const expected=keys.map(k=>'char_schleier_robe_'+k+'_w3').sort();
A.deepEqual(names.filter(n=>/^char_schleier_robe_[a-z]{2,}_w3$/.test(n)).sort(),expected);
const line=(s,p)=>{const x=s.split('\n').find(l=>l.startsWith(p));A.ok(x,p);return x;};
const context=vm.createContext({IMGS:new Set(names),S:{mature:true}});
for(const [s,p] of [[welt,'function armorKey('],[schnitt,'const schnittRobe='],[schnitt,'function schnittBild('],[welt,'function armorImageKey(']])vm.runInContext(line(s,p),context);
for(const k of keys){
 const filename='char_schleier_robe_'+k+'_w3.webp',b=fs.readFileSync(path.join(root,'img',filename)); 
 A.ok(b.length<700*1024,filename+' size');
 A.equal(b.toString('ascii',0,4),'RIFF');A.equal(b.toString('ascii',8,12),'WEBP');A.equal(b.toString('ascii',12,16),'VP8X');
 A.ok(b[20]&16,filename+' alpha channel');
 A.equal(b.readUIntLE(24,3)+1,1024,filename+' width');A.equal(b.readUIntLE(27,3)+1,1536,filename+' height');
 for(const rank of ['n','m','a']){
  const def='robe_'+k+'_'+rank, item={def,schnitt:1};const normal=context.armorImageKey({def},'w',3,false,true);
  A.ok(normal && !normal.includes('schleier'),def+' original');
  A.equal(context.armorImageKey(item,'w',3,false,true),'char_schleier_robe_'+k+'_w3');
  A.equal(context.armorImageKey(item,'w',3,false,false),normal,'mature gate');
  A.equal(context.armorImageKey({...item,schnitt:0},'w',3,false,true),normal,'switch');
  A.equal(context.armorImageKey(item,'w',1,false,true),'char_schleier_robe_'+k+'_w');
  A.equal(context.armorImageKey(item,'w',2,false,true),'char_schleier_robe_'+k+'_w2');
 }
}
for(const [def,k] of [['robe','n'],['novizengewand','n'],['erzmagier_sterne','erzmagier']]){
 const wanted=k==='erzmagier'?'char_schleier_erzmagier_w3':'char_schleier_robe_'+k+'_w3';
 A.equal(context.armorImageKey({def,schnitt:1},'w',3,false,true),wanted);
}
A.equal(context.armorImageKey({def:'kettenhemd',schnitt:1},'w',3,false,true),'char_kette_w3');
// The author's backs (decision 258): every school and every heroine, same canvas as the front, only behind the switch and in mature mode.
let backs=0;
for(const k of keys)for(const [look,fig] of [[1,'w'],[2,'w2'],[3,'w3']]){
 const key='char_schleier_robe_'+k+'_back_'+fig,b=fs.readFileSync(path.join(root,'img',key+'.webp'));
 A.ok(names.includes(key),key);A.ok(b.length<700*1024&&b[20]&16&&b.readUIntLE(24,3)+1===1024&&b.readUIntLE(27,3)+1===1536,key);
 for(const rank of ['n','m','a']){A.equal(context.armorImageKey({def:'robe_'+k+'_'+rank,schnitt:1},'w',look,true,true),key);A.ok(!String(context.armorImageKey({def:'robe_'+k+'_'+rank,schnitt:1},'w',look,true,false)).includes('schleier'))}backs++;
}
A.equal(backs,57);
console.log('PASS 19 W3 WebPs, alpha and resolution, 57 school/rank selectors; W1/W2, original, mature gate and general robe fallback unchanged; 57 backs.');
