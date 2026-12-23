'use strict';
// Bildgewicht: Oberflächenbilder bleiben klein, keine PNG im Bildordner, jedes im Code gelistete Bild ist vorhanden.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),kb=f=>fs.statSync(path.join(root,f)).size/1024;
const files=d=>fs.readdirSync(path.join(root,d),{withFileTypes:true}).flatMap(e=>e.isDirectory()?files(d+'/'+e.name):[d+'/'+e.name]);
const tip=' (python3 tools/bilder-verkleinern.py --schreiben)';
assert.deepEqual(files('img').filter(f=>/\.png$/.test(f)),[],'PNG in img/'+tip);
for(const f of files('assets/ui_v2/imported/qa3'))if(f.endsWith('.webp'))assert(kb(f)<=60,f+' '+Math.round(kb(f))+' KB'+tip);
for(const f of files('img'))if(f.endsWith('.webp'))assert(kb(f)<=700,f+' '+Math.round(kb(f))+' KB'+tip);
const src=fs.readFileSync(path.join(root,'data/app/07-systeme-klang.js'),'utf8');
assert.match(src,/imgPath0=k=>'img\/'\+k\+'\.webp'/);
const names=new Set([...src.matchAll(/"((?:char|npc|ui|haus|arch|item|bezirk|gegner)_[\w-]+)"/g)].map(m=>m[1]).concat([...src.matchAll(/'((?:char|npc)_[\w-]+)'/g)].map(m=>m[1])));
const list=/new Set\(\/\*IMGS\*\/(\[[\s\S]*?\])\/\*END\*\//.exec(src);for(const n of JSON.parse(list[1]))names.add(n);
const extra=new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(root,'data/img_extra.json'),'utf8'))));
const alias=/const IMGALIAS=(\{[^}]*\})/.exec(src)[1];
const missing=[...names].filter(n=>!n.endsWith('_')&&!fs.existsSync(path.join(root,'img',n+'.webp'))&&!extra.has(n)&&!alias.includes(n));
assert.deepEqual(missing,[],'im Code genannte Bilder fehlen');
console.log('Bilder: '+names.size+' Namen vorhanden, keine PNG, Oberflächenbilder klein');
