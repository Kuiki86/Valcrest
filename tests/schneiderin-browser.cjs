'use strict';
// The seamstress in the Velvet Veil (decision 177): a robe gains a second look and keeps everything else.
const A=require('node:assert/strict'),fs=require('node:fs'),pw=require('playwright');
const out='test-results/schneiderin/',ENG=(process.env.VC_ENGINES||'chromium,webkit').split(',');fs.mkdirSync(out,{recursive:true});
(async()=>{for(const eng of ENG){const b=await pw[eng].launch({headless:true});try{for(const v of [{n:'handy',width:390,height:844},{n:'schmal',width:320,height:640},{n:'ipad',width:1024,height:768}]){
 const ctx=await b.newContext({viewport:{width:v.width,height:v.height},serviceWorkers:'block',reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[],label=eng+'-'+v.n;p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
 await p.goto('http://127.0.0.1:8765/index.html');await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);
 const held=(name,mature,look=1)=>p.evaluate(([name,mature,look])=>{tutOpen=()=>{};recapOpen=()=>{};dm=()=>{};newGame({name,gender:'w',origin:'novize',mature,look,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();S.prolog={phase:'main'};delete S.flags.hauswahl;U.hausWahl=null;S.pending=null;S.talk=null;S.opts=[];S.inv.items=[];U.view='story';S.loc='tempel';S.min=21*60;S.time=PH(21);H().cu=2000;render()},[name,mature,look]);
 const tap=async s=>{for(let i=0;;i++){await p.evaluate(()=>{if(document.querySelector('#modal.on.tut')&&!document.querySelector('.vc-owned-item'))closeModal()});try{await p.locator(s+':visible').first().click({timeout:4000});return}catch(e){if(i>2)throw e}}};
 const da=()=>p.evaluate(()=>schnittOffers().length);
 // she is there only for grown-up games, at night, in the temple quarter and once the house is found
 await held('Mira',false);A.equal(await p.evaluate(()=>{PERM().schleier=1;return schnittOffers().length}),0);
 await held('Mira',true);A.equal(await da(),0,'not found yet');await p.evaluate(()=>{PERM().schleier=1});A.equal(await da(),1);
 A.deepEqual(await p.evaluate(()=>{const r=[];S.min=720;r.push(schnittOffers().length);S.min=21*60;S.loc='hafen';r.push(schnittOffers().length);S.loc='tempel';return r}),[0,0]);
 // a socketed, enchanted robe of a school, a mail shirt she refuses
 const vor=await p.evaluate(()=>{const a=makeItem('robe_blut_m',3);a.title='Blutmond';a.gems=[{g:'rubin',t:1}];a.ench=2;a.placed=true;S.inv.items.push(a,makeItem('novizengewand',0),makeItem('kettenhemd',1));U.mc=null;render();window.__r=a.uid;return{it:JSON.stringify(a),name:itemName(a),lines:itemLines(a,M()),wert:sellOf(a),mana:maxMana(),bild:armorImage(a,'w'),n:schnittRoben().length}});A.equal(vor.n,2);
 await tap('[data-a="schnitt"]');await p.locator(`[data-a="schnittWahl"][data-u="${await p.evaluate(()=>__r)}"]`).click();
 await p.waitForFunction(()=>{const i=[...document.querySelectorAll('.schnitt-paar img')];return i.length===2&&i.every(x=>x.complete&&x.naturalWidth)});
 A.deepEqual(await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth<=1,[...document.querySelectorAll('#mbox button')].filter(b=>b.offsetParent&&b.getBoundingClientRect().height<40).length]),[true,0]);await p.screenshot({path:out+label+'-1-wahl.png'});
 await p.locator('[data-a="schnittNaehen"]').click();
 const nach=()=>p.evaluate(()=>{const a=S.inv.items.find(i=>i.uid===__r),{schnitt,...rest}=a;return{it:JSON.stringify(rest),name:itemName(a),lines:itemLines(a,M()),wert:sellOf(a),mana:maxMana(),bild:armorImage(a,'w'),schnitt,cu:H().cu,min:S.min,rk:schnittRoben().length}});
 const n=await nach();for(const k of['it','name','lines','wert','mana'])A.deepEqual(n[k],vor[k],k);A.deepEqual([n.schnitt,n.cu,n.min,n.rk],[1,1500,22*60,1]);A.match(n.bild,/char_schleier_robe_blut_w\.webp/);
 A.match(await p.evaluate(()=>figurView()+garDM()),/schleier_robe_blut_w[\s\S]*Schleier-Schnitt[\s\S]*blutrotes Mieder[\s\S]*Minderjährige kommentieren es nie/);
 // the same robe is never charged twice
 A.equal(await p.evaluate(()=>{schnittNaehen(__r);return H().cu}),1500);
 // free switching from the inventory
 await p.evaluate(()=>modal(vcOwnedItemModal(S.inv.items.find(i=>i.uid===__r))));await p.locator('[data-a="schnittWechsel"]:visible').first().click();A.equal((await nach()).bild,vor.bild);A.equal(await p.evaluate(()=>schnittDM()),'');await p.screenshot({path:out+label+'-2-inventar.png'});
 await p.locator('[data-a="schnittWechsel"]:visible').first().click();A.match((await nach()).bild,/schleier/);A.equal((await nach()).cu,1500);
 // without the mature mode everybody sees the original, also on the save slot; the cut is kept
 A.deepEqual(await p.evaluate(()=>{const o=JSON.parse(JSON.stringify(S)),r=[slotFig(o)];o.mature=false;r.push(slotFig(o));S.mature=false;r.push(/schleier/.test(figurView()+schnittDM()+schnittPanel(S.inv.items.find(i=>i.uid===__r))));S.mature=true;r.push(schnittAn(S.inv.items.find(i=>i.uid===__r)));return r}),['char_schleier_robe_blut_w',vor.bild.match(/char_\w+/)[0],false,true]);
 // a picture for one school goes first; a figure without a picture falls back to the original
 A.deepEqual(await p.evaluate(()=>{IMGS.add('char_schleier_robe_blut_m_w');const bild=()=>armorImageKey(S.inv.items.find(i=>i.uid===__r),'w'),r=[bild()];IMGS.delete('char_schleier_robe_blut_m_w');r.push(bild());IMGS.delete('char_schleier_robe_blut_w');r.push(bild(),/blutrotes Mieder/.test(schnittDM()));IMGS.delete('char_schleier_robe_m_w');r.push(/schleier/.test(armorImage(S.inv.items.find(i=>i.uid===__r),'w')));IMGS.add('char_schleier_robe_m_w');IMGS.add('char_schleier_robe_blut_w');return r}),['char_schleier_robe_blut_m_w','char_schleier_robe_blut_w','char_schleier_robe_m_w',false,false]);
 // All three heroines have an individual cut for every school; all three ranks share the cut.
 A.deepEqual(await p.evaluate(()=>{const r=Object.keys(IT).filter(k=>/^robe_[a-z]+_[nam]$/.test(k)),schule=k=>k.split('_')[1];return[r.length,r.filter(k=>schnittBild(k,'w')!=='schleier_robe_'+schule(k)||!SCHNITT_ART[schule(k)]).length,new Set(r.map(k=>schnittBild(k,'w'))).size,r.filter(k=>schnittBild(k,'w2')!=='schleier_robe_'+schule(k)).length,r.filter(k=>schnittBild(k,'w3')!=='schleier_robe_'+schule(k)).length,new Set(r.map(k=>schnittBild(k,'w3'))).size]}),[57,0,19,0,0,19]);
 // it survives saving and loading
 A.equal(await p.evaluate(()=>(save(),S=JSON.parse(JSON.stringify(S)),migrate(),S).inv.items.find(i=>i.uid===__r).schnitt),1);
 // too poor: nothing happens
 A.deepEqual(await p.evaluate(()=>{H().cu=10;const u=schnittRoben()[0].uid;schnittNaehen(u);return[H().cu,S.inv.items.find(i=>i.uid===u).schnitt??null]}),[10,null]);
 // test task of admin_dev
 A.equal(await p.evaluate(()=>{const n=S.inv.items.length;devSchnitt();return S.inv.items.length-n+H().cu}),10);await held('admin_dev',true);await p.evaluate(()=>{S.loc='arkanum';render();devSchnitt()});await p.locator('[data-a="schnittWahl"]').first().waitFor();A.equal(await p.evaluate(()=>S.loc),'tempel');
 // W3: the blonde heroine sees the new school-specific skin in the seamstress preview and after purchase.
 await held('W3 Test',true,3);A.equal(await p.evaluate(()=>schnittFigur()),'w3');
 A.equal(await da(),0);await p.evaluate(()=>{PERM().schleier=1;const a=makeItem('robe_kraft_m',2);a.placed=true;S.inv.items.push(a);window.__w3=a.uid;render()});
 await tap('[data-a="schnitt"]');
 await p.waitForFunction(()=>{const i=[...document.querySelectorAll('.schnitt-paar img')];return i.length===2&&i.every(x=>x.complete&&x.naturalWidth)});
 A.ok(await p.evaluate(()=>[...document.querySelectorAll('.schnitt-paar img')].some(i=>i.src.endsWith('/char_schleier_robe_kraft_w3.webp'))));
 await p.locator('[data-a="schnittNaehen"]').click();
 A.deepEqual(await p.evaluate(()=>{const a=S.inv.items.find(i=>i.uid===__w3);return[a.schnitt,H().cu,armorImageKey(a,'w',lookOf()),slotFig(JSON.parse(JSON.stringify(S)))]}),[1,1500,'char_schleier_robe_kraft_w3','char_schleier_robe_kraft_w3']);
 await p.evaluate(()=>modal(vcOwnedItemModal(S.inv.items.find(i=>i.uid===__w3))));
 await p.locator('[data-a="schnittWechsel"]:visible').first().click();A.equal(await p.evaluate(()=>/schleier/.test(armorImage(S.inv.items.find(i=>i.uid===__w3),'w'))),false);
 await p.locator('[data-a="schnittWechsel"]:visible').first().click();A.equal(await p.evaluate(()=>H().cu),1500);
 // The figure turns round: the author's back of the same dress, for each of the three heroines.
 for(const [look,fig] of [[1,'w'],[2,'w2'],[3,'w3']]){await p.evaluate(l=>{closeModal();U.view='hero';U.htab='figur';U.figBack=false;S.inv.items.find(i=>i.uid===__w3).schnitt=1;S.settings.look=l;render()},look);
  const im=p.locator('.figstage img').first();A.match(await im.getAttribute('src'),new RegExp('char_schleier_robe_kraft_'+fig+'\\.webp'));await p.locator('[data-a="figBack"]').first().click();await p.waitForFunction(()=>{const i=document.querySelector('.figstage img');return i&&i.complete&&i.naturalWidth===1024});
  A.match(await p.locator('.figstage img').first().getAttribute('src'),new RegExp('char_schleier_robe_kraft_back_'+fig+'\\.webp'));await p.screenshot({path:'test-results/schneiderin-ruecken-'+fig+'.png'});await p.evaluate(()=>{U.figBack=false;render()})}
 A.deepEqual(await p.evaluate(()=>{const o=JSON.parse(JSON.stringify(S));o.mature=false;return[/schleier/.test(slotFig(o)),S.inv.items.find(i=>i.uid===__w3).schnitt]}),[false,1]);
 A.deepEqual(errors,[]);await ctx.close();console.log('PASS Schneiderin '+label)}}finally{await b.close()}}})().catch(e=>{console.error(e);process.exit(1)});
