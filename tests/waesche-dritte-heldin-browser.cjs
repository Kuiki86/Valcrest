'use strict';
// 27.12.2026: the blonde heroine has every underwear type of the other two and the shops offer them all.
const assert=require('node:assert/strict'),fs=require('node:fs');
const pw=require('playwright');
const base=process.env.VC_URL||'http://127.0.0.1:8765/';
(async()=>{
 for(const name of (process.env.VC_ENGINES||'chromium').split(',').filter(Boolean)){
  const browser=await pw[name].launch({headless:true});
  try{
   const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'}),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   await page.goto(base+'index.html');await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
   const start=look=>page.evaluate(look=>{tutOpen=()=>{};dm=()=>{};newGame({name:'W',gender:'w',origin:'gosse',mature:true,look,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();
    return Object.keys(IT).filter(k=>IT[k].k==='unter'&&IT[k].g!=='m').map(k=>{const p=uwFigurePair(IT[k],'w');return{k,front:p.front,back:p.back,shop:uwShopable(k)}})},look);
   const first=await start(1),third=await start(3);
   assert.equal(third.length,first.length);assert(third.length>=25,'types '+third.length);
   for(const [i,t] of third.entries()){assert.match(t.front||'',/_w3\.webp$/,'blonde heroine lacks '+t.k);assert.match(t.back||'',/_back_w3\.webp$/,'back view of '+t.k);assert.equal(t.shop,first[i].shop,t.k+' in the shop')}
   const missing=await page.evaluate(()=>{const da=new Set(Object.values(UNTERLOC).flat());/* pieces from 50 up are also sold by the luxury shop, mktLux */return Object.keys(IT).filter(k=>IT[k].k==='unter'&&IT[k].g!=='m'&&uwShopable(k)&&!da.has(k)&&IT[k].v<50)});assert.deepEqual(missing,[],'every type is sold somewhere');
   // every picture: format, transparent corners, same place in the frame as the base figure
   const files=[...new Set(third.flatMap(t=>[t.front,t.back])),'img/char_basis_back_w3.webp'];
   for(const f of files){assert(fs.statSync(f).size<=260*1024,f+' too heavy');
    const m=await page.evaluate(async f=>{const i=new Image();i.src=f;await i.decode();const c=document.createElement('canvas');c.width=i.width;c.height=i.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const d=x.getImageData(0,0,i.width,i.height).data;let o=-1,u=0,voll=0;for(let y=0;y<i.height;y++)for(let k=0;k<i.width;k++){const a=d[(y*i.width+k)*4+3];if(a>128){if(o<0)o=y;u=y;voll++}}return{w:i.width,h:i.height,o,u,voll,ecke:d[3]+d[(i.width-1)*4+3]}},f);
    assert.deepEqual([m.w,m.h,m.ecke],[1024,1536,0],f);assert(m.o>=5&&m.o<=25&&m.u>=1490&&m.u<=1515,f+' height '+m.o+'-'+m.u);assert(m.voll>2.2e5,f+' has holes '+m.voll)}
   // one skin: the arms of every picture have the tone of the base figure
   const ton=f=>page.evaluate(async f=>{const i=new Image();i.src=f;await i.decode();const c=document.createElement('canvas');c.width=1024;c.height=1536;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0);const d=x.getImageData(290,330,110,270).data,A=[],B=[];
    const lin=v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4,g=t=>t>.008856?Math.cbrt(t):7.787*t+16/116;
    for(let k=0;k<d.length;k+=4){const[R,G,b,a]=[d[k],d[k+1],d[k+2],d[k+3]];if(a<251||R<130||R-b<60||G<=b)continue;const r=lin(R),gr=lin(G),bl=lin(b),X=g((.4124*r+.3576*gr+.1805*bl)/.9505),Y=g(.2126*r+.7152*gr+.0722*bl),Z=g((.0193*r+.1192*gr+.9505*bl)/1.089);A.push(500*(X-Y));B.push(200*(Y-Z))}
    return[A,B].map(v=>v.sort((p,q)=>p-q)[v.length>>1])},f); // colour alone (a and b of Lab), light and shadow differ from picture to picture
   const soll=await ton('img/char_basis_w3.webp');let weit=0;for(const f of files){if(/uw_schwarz_gold|amethyst|mondsichel/.test(f))continue;/* sleeves and gloves over the arms */const t=await ton(f),ab=Math.max(...t.map((v,j)=>Math.abs(v-soll[j])));weit=Math.max(weit,ab);assert(ab<=3.5,f+' skin '+t.map(v=>v.toFixed(1))+' instead of '+soll.map(v=>v.toFixed(1)))}
   // the figure turns round and stays turned when the piece changes
   await page.evaluate(()=>{for(const k of ['uw_riemchen','uw_schwarzer_katzen_cutout']){const it=makeItem(k);it.placed=true;S.inv.items.push(it)}U.view='hero';U.htab='figur';U.figBare=true;U.figBack=false;render()});
   await page.locator('[data-a="figBack"]').click();
   for(let i=0;i<3;i++){await page.locator('[data-a="uwCyc"][data-v="1"]').click();assert.match(await page.locator('.figstage img').getAttribute('src'),/_back_w3\.webp$/)}
   await page.evaluate(()=>{const it=makeItem('uw_weinrot');it.placed=true;S.inv.items.push(it);S.uwSel=it.uid;render()});assert.match(await page.locator('.figstage img').getAttribute('src'),/uw_weinrot_back_w3\.webp$/);
   assert.deepEqual(errors,[]);console.log(name+': '+third.length+' types, '+files.length+' pictures of the third heroine OK, skin within '+weit.toFixed(1));
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
