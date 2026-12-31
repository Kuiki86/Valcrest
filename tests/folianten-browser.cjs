'use strict';
// The six forbidden folios (decision 159): place, lossless text, look, ward, curse, cleansing, formula, echo, reload.
const assert=require('node:assert/strict'),fs=require('node:fs'),pw=require('playwright');
const C=JSON.parse(fs.readFileSync('integration/squire/forbidden-folio-content.json','utf8')),U='folio-draft-umbrae',B='folio-draft-sanguinis',P='folio-draft-poenitentiae';
const SHOTS=process.env.SHOT_DIR,ENGINES=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const VIEWS=[{name:'handy',width:390,height:844},{name:'schmal',width:320,height:640},{name:'ipad',width:1024,height:768}];
(async()=>{for(const eng of ENGINES){const browser=await pw[eng].launch({headless:true});try{for(const vp of VIEWS){
 const ctx=await browser.newContext({viewport:{width:vp.width,height:vp.height},serviceWorkers:'block',reducedMotion:'reduce'}),page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());await page.goto('http://127.0.0.1:8765/index.html');
 await page.evaluate(()=>{tutOpen=()=>{};dm=()=>{};newGame({name:'Test',gender:'w',origin:'knappe',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();window.slotB=U.slot||1});
 await page.waitForFunction(()=>!!FOL&&!!TUG);
 const at=(loc,ort)=>page.evaluate(([loc,ort])=>{S.loc=loc;S.scene={loc,ort};U.view='story';render();return {pick:libPick(),dm:libDM({kind:'free',text:'Ich suche nach Büchern.'})}},[loc,ort]);
 const open=async id=>{await page.evaluate(id=>{closeModal();U.view='story';render();return window.offen=libOpen(id)},id);await page.waitForFunction(()=>document.querySelector('[data-folio-reader]')?.dataset.folioReady==='1',undefined,{timeout:20000})};
 const act=(v,id)=>page.evaluate(([v,id])=>folAct(v,id),[v,id]),würfel=ok=>page.evaluate(ok=>{window.check0??=check;check=()=>({ok,tot:ok?20:3,txt:'Probe'})},ok),book=()=>page.locator('#book').textContent(),tag=()=>page.evaluate(()=>{S.day++;U.mc=null;render()});
 const fits=async w=>{const r=await page.evaluate(()=>({w:document.documentElement.scrollWidth-innerWidth,m:document.querySelector('#mbox').scrollWidth-document.querySelector('#mbox').clientWidth,k:[...document.querySelectorAll('#mbox button')].filter(b=>b.offsetParent&&b.getBoundingClientRect().height<40).map(b=>b.textContent)}));assert(r.w<=1&&r.m<=1,vp.name+' '+w+' overflows '+JSON.stringify(r));assert.deepEqual(r.k,[],w)};
 // Place: the tower only when discovered, the copying house for everyone; other books keep their room.
 assert.equal((await at('arkanum','Verbotener Bücherturm')).pick.some(x=>x.startsWith('folio')),false,'tower not discovered');
 await page.evaluate(()=>{window.gate0=libGateOpen;libGateOpen=id=>id==='ARK-054'||gate0(id)});
 {const r=await at('arkanum','Verbotener Bücherturm');assert.equal(r.pick[0],U);assert.equal(r.pick.filter(x=>x.startsWith('folio')).length,1);assert.equal(r.pick.length,3);assert.match(r.dm,/„Liber Umbrae“ \(Verbotene Folianten\)/);assert.equal(/Fluch|verflucht/.test(r.dm),false,'the DM hint gives nothing away')}
 assert.deepEqual((await at('tempel','Haus der Abschriften')).pick,['apostatae','poenitentiae','libertatis'].map(x=>'folio-draft-'+x));assert.deepEqual((await at('steinbezirk','Öffentliche Bibliothek')).pick.filter(x=>x.startsWith('folio')),[]);
 // Every word of the drafts is in the books; secrets are not, and reading costs nothing.
 const vor=await page.evaluate(()=>[maxHp(),M().init,H().xp,JSON.stringify(S.lanze?.tugend??null)]);
 for(const t of C.catalog.titles){await open(t.id);const x=await book();for(const p of t.pages)for(const a of p.text.split('\n\n'))assert(x.includes(a),t.id+' '+p.id);for(const s of t.secrets)assert.equal(x.includes(s.text.split('\n\n')[1]),false)}
 assert.deepEqual(await page.evaluate(()=>[maxHp(),M().init,H().xp,JSON.stringify(S.lanze?.tugend??null)]),vor);
 for(const id of C.catalog.titles.map(t=>t.id)){const ok=await page.evaluate(async id=>(await fetch(libCoverSrc(libGet(id)))).ok,id);assert(ok,'cover '+id)}
 // An ordinary folio: one look a day, one marginal note, printed in the book.
 await open(P);await page.locator('[data-lib-status] button').click();if(SHOTS)await page.screenshot({path:`${SHOTS}/${eng}-${vp.name}-gewoehnlich.png`});await fits('ordinary');
 await würfel(true);await page.locator('[data-v="pruefen:perception"]').click();assert.match(await book(),/Nicht der Preis einer Opfergabe/);assert.equal(await page.evaluate(id=>folStand(id).geheim.length,P),1);assert.equal(await page.evaluate(()=>H().xp)>vor[2],true);
 {const xp=await page.evaluate(()=>H().xp);await act('pruefen:arcane',P);await act('oeffnen',P);await act('formel:ja',P);assert.equal(await page.evaluate(()=>H().xp),xp)}
 // A cursed one. The look finds the danger first; the ward holds for the day.
 await at('arkanum','Verbotener Bücherturm');await open(U);await page.locator('[data-lib-status] button').click();assert.match(await page.locator('#mbox').textContent(),/nicht zum Text gehört/);assert.equal(await page.locator('[data-v="schutz"]').count(),0);
 await page.locator('[data-v="pruefen:arcane"]').click();assert.match(await page.locator('#mbox').textContent(),/Brich es nicht ohne Schutz/);if(SHOTS)await page.screenshot({path:`${SHOTS}/${eng}-${vp.name}-warnung.png`});await fits('hint');
 await page.evaluate(id=>{H().mana=9;modal(folModal(id))},U);await page.locator('[data-v="schutz"]').click();assert.equal(await page.evaluate(()=>H().mana),5);
 await tag();const m0=await page.evaluate(()=>[M().init,M().checks.Heimlichkeit||0]);await page.evaluate(id=>modal(folModal(id)),U);await page.locator('[data-v="oeffnen"]').click();
 assert.deepEqual(await page.evaluate(()=>[M().init,M().checks.Heimlichkeit||0]),[m0[0]-2,m0[1]-3]);assert.match(await book(),/Unter dem Einband liegt ein schmaler Streifen/);assert.match(await page.evaluate(()=>libDM({kind:'free',text:'Ich gehe weiter.'})),/FLUCH EINES BUCHES.*Fremder Blick/);if(SHOTS)await page.screenshot({path:`${SHOTS}/${eng}-${vp.name}-fluch.png`});await fits('curse');
 await act('oeffnen',U);await act('formel:ja',U);assert.equal(await page.evaluate(id=>folStand(id).formel,U),null,'no formula without the hidden text');
 await act('pruefen:perception',U);await tag();await act('pruefen:perception',U);assert.match(await book(),/Als das Licht zurückkehrte, war ich allein/);assert.equal((await book()).includes('ältere Notiz'),false,'only a cleansed book shows it');
 // The formula asks first and has a price.
 await act('formel',U);assert.match(await page.locator('#mbox').textContent(),/Lesen kostet nichts/);if(SHOTS)await page.screenshot({path:`${SHOTS}/${eng}-${vp.name}-formel.png`});await fits('formula');const w0=await page.evaluate(()=>[M().dodge,TUG.stand(LZ().tugend).stand.living.wisdom]);await page.locator('[data-v="formel:ja"]').click();
 {const w1=await page.evaluate(()=>[M().dodge,TUG.stand(LZ().tugend).stand.living.wisdom]);assert.equal(w1[0],Math.min(35,w0[0]+10));assert(w1[1]<w0[1],'the oath feels it')}await act('formel:ja',U);
 // Cleansing needs holy water; afterwards the oldest line appears and the whole book leaves its echo, once.
 await tag();await act('reinigen',U);assert.equal(await page.evaluate(id=>folStand(id).rein,U),false,'no holy water');await page.evaluate(()=>{const it=makeItem('weihwasser');S.inv.items.push(it);autoPlace(it)});await act('reinigen',U);
 assert.deepEqual(await page.evaluate(id=>[folStand(id).rein,folAktiv().length,folWasser()],U),[true,0,0]);await act('pruefen:religion',U);assert.match(await book(),/ältere Notiz/);assert.equal(await page.evaluate(()=>H().echoes.concat(H().echoBook||[]).filter(x=>x==='schattengang').length>0),true);
 if(SHOTS){await page.evaluate(()=>closeModal());await page.screenshot({path:`${SHOTS}/${eng}-${vp.name}-buch.png`})}
 // Unprotected curses fade, hit points stay in bounds, and everything survives a reload.
 await open(B);await page.evaluate(()=>{H().hp=maxHp()});await act('oeffnen',B);assert.equal(await page.evaluate(()=>H().hp<=maxHp()),true);assert.equal(await page.evaluate(()=>folAktiv().length),1);
 await page.evaluate(async()=>{closeModal();U.view='story';render();save();await flush()});await page.waitForFunction(()=>!saving&&!dirty);const slot=await page.evaluate(()=>window.slotB),st=await page.evaluate(()=>JSON.stringify(S.folio));
 await page.reload();await page.locator('[data-a="continue"][data-n="'+slot+'"]').first().click();await page.waitForFunction(()=>!!S?.folio&&!!FOL);assert.equal(await page.evaluate(()=>JSON.stringify(S.folio)),st);assert.equal(await page.evaluate(()=>folAktiv().length),1);
 for(let i=0;i<3;i++)await tag();assert.equal(await page.evaluate(()=>folAktiv().length),0);assert.equal(await page.evaluate(()=>folPrompt()),'');
 assert.deepEqual(errors,[]);await ctx.close()}}finally{await browser.close()}}
 console.log('Folianten: Fundorte, Wortlaut, Untersuchen, Schutz, Fluch, Reinigung, Formel, Echo, Neuladen')})().catch(e=>{console.error(e);process.exit(1)});
