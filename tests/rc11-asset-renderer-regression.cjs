'use strict';
// R9.3.7: verify real RC11 files, central resolver and production image renderers.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const resolverSource=fs.readFileSync(path.join(root,'data/rc11-item-assets.js'),'utf8');
const context={};
vm.runInNewContext(resolverSource,context,{filename:'data/rc11-item-assets.js'});
const resolver=context.VC_RC11_ASSETS;
assert.ok(resolver&&typeof resolver.itemPath==='function');
const known=Object.entries(resolver.paths);
assert.ok(known.length>=16,'Expected main asset resolver entries');
let count=0;
function check(name,fn){fn();count++;console.log('PASS '+name)}
check('resolver script loads before gameplay script',()=>{
 const script=html.search(/<script\b[^>]*\bsrc="data\/rc11-item-assets\.js"[^>]*><\/script>/);
 const game=script+html.slice(script).search(/<script(?:\s+[^>]*)?>\s*\n\{/);
 assert.ok(script>=0&&game>script);
});
check('every image path is a tracked local file',()=>{
 for(const [id,p] of known){
  assert.match(id,/^IX-[A-Z][0-9]{2}$/);
  assert.ok(!p.includes('..')&&!p.startsWith('/')&&!p.includes('://'),id);
  assert.ok(fs.statSync(path.join(root,p)).isFile(),id+': '+p);
 }
});
check('all available images are valid WebP',()=>{
 for(const [id,p] of known){
  const b=fs.readFileSync(path.join(root,p));
  assert.ok(b.length>=12,id+': image too small');
  assert.equal(b.toString('ascii',0,4),'RIFF',id);
  assert.equal(b.toString('ascii',8,12),'WEBP',id);
 }
});
check('unregistered entry does not invent an image',()=>assert.equal(resolver.itemPath('IX-Z99'),null));
const target='IX-A04',expected=resolver.itemPath(target);
function extract(start,end){
 const a=html.indexOf(start),b=html.indexOf(end,a);
 assert.ok(a>=0&&b>a,'missing host function '+start);
 return html.slice(a,b);
}
const shopFn=new Function('IT','imgUrl','globalThis','esc','ico','itemColor',extract('function vcShopPic(it)','function vcTradeOpen()')+';return vcShopPic;')
 ({'IX-A04':{}},()=>null,{VC_RC11_ASSETS:resolver},x=>String(x),()=>'<i>fallback</i>',()=>'',);
check('actual merchant picture uses resolver',()=>assert.ok(shopFn({def:target}).includes('src="'+expected+'"')));
const itemFn=new Function('IT','S','bodyG','window','imgUrl','globalThis',extract('function itemPic(def)','function itemInfoModal(')+';return itemPic;')
 ({'IX-A04':{k:'werkzeug'}},{mature:false},()=> 'm',{},()=>null,{VC_RC11_ASSETS:resolver});
check('actual item details picture uses resolver',()=>assert.equal(itemFn(target),expected));
const wardrobeFn=new Function('IT','imgUrl','globalThis','esc','ico','itemColor',extract('function vcWardrobeIcon(i)',"document.addEventListener('toggle'")+';return vcWardrobeIcon;')
 ({'IX-A04':{}},()=>null,{VC_RC11_ASSETS:resolver},x=>String(x),()=>'<i>fallback</i>',()=>'',);
check('actual wardrobe picture uses resolver',()=>assert.ok(wardrobeFn({def:target}).includes('src="'+expected+'"')));
check('normal unknown items preserve icon fallback',()=>{
 const x=shopFn({def:'other'});
 assert.ok(x.includes('fallback'));
});
check('inventory grid uses shared item resolver rather than legacy image URL',()=>{
 const code=extract('function invView()','function vcOwnedItemModal(');
 assert.match(code,/itemPic\(a\.def\)/);
 assert.match(code,/src="\$\{esc\(itemPic\(a\.def\)\)\}"/);
 assert.doesNotMatch(code,/imgUrl\('item_'\+a\.def\)/);
});
check('owned item card uses shared item resolver',()=>{
 const code=extract('function itemCard(it,m)','function spellView(');
 assert.match(code,/itemPic\(it\.def\)/);
 assert.doesNotMatch(code,/imgUrl\('item_'\+it\.def\)/);
});
check('inventory slot WebP headers and dimensions',()=>{for(const n of ['empty','synergy']){const p='assets/ui_v2/inventory_slot_'+n+'.webp',b=fs.readFileSync(path.join(root,p));assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.readUInt32LE(4)+8,b.length);assert.equal(b.toString('ascii',8,12),'WEBP');assert.equal(b.toString('ascii',12,16),'VP8 ');assert.equal(b.readUInt16LE(26)&16383,96);assert.equal(b.readUInt16LE(28)&16383,96);assert.ok(html.includes(p))}});
console.log(count+' RC11 asset and renderer checks passed; '+known.length+' verified paths');
