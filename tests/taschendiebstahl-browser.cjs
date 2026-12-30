'use strict';
// Author 24.12.2026: picking pockets like in Kingdom Come: Deliverance 2, tied to the hero's skills like the locks.
const assert=require('node:assert/strict'),fs=require('node:fs');
const pw=require('playwright');
const url=(process.env.VC_URL||'http://127.0.0.1:8765/')+'index.html';
const engines=(process.env.VC_ENGINES||'chromium,webkit').split(',').filter(Boolean),shots=process.env.SHOTS;
(async()=>{
 for(const name of engines){
  const browser=await pw[name].launch({headless:true});
  try{
   const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   await page.goto(url);await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
   await page.evaluate(()=>{tutOpen=()=>{};window.sent=[];dm=x=>sent.push(x);newGame({name:'R',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:['Fingerfertigkeit']});closeModal();S.loc='gosse';S.min=600;sent.length=0;render()});
   const mid=async l=>{const b=await l.boundingBox();return[b.x+b.width/2,b.y+b.height/2]};
   // plays with a real pointer: feel until the ring is well filled, then fetch every reachable thing and leave
   const spiele=async want=>{await page.locator('.vta-h').waitFor();await page.waitForTimeout(150);let[x,y]=await mid(page.locator('.vta-h'));await page.mouse.move(x,y);assert.match(await page.locator('.vta-schritte [aria-current]').textContent(),/Hand hineinschieben/);assert.match(await page.locator('.vta-uhr.auge').textContent(),/ahnt nichts/);await page.mouse.down();await page.waitForFunction(()=>tascheSpiel.runde.argwohn>=.72,null,{timeout:15000,polling:20});assert.match(await page.locator('.vta-uhr.zeit').textContent(),/\d,\d s/);if(shots&&want>5)await page.screenshot({path:shots+'/tasche-1.png'});await page.mouse.up();await page.locator('.vta-p').first().waitFor();
    for(let n=0;n<want;n++){const i=await page.evaluate(async()=>{const m=await import(new URL('data/tasche/tasche.mjs',document.baseURI).href),v=m.vorspiel(tascheSpiel.runde);return v.raus?0:v.zu});if(!i)break;[x,y]=await mid(page.locator(`.vta-p[data-platz="${i}"]`));await page.mouse.move(x,y);await page.mouse.down();await page.waitForFunction(i=>tascheSpiel.runde.geholt.includes(i)||tascheSpiel.runde.status!=='spielt',i,{timeout:15000,polling:20});if(shots&&n===1)await page.screenshot({path:shots+'/tasche-2.png'});await page.mouse.up()}
    [x,y]=await mid(page.locator('.vta-p[data-platz="0"]'));await page.mouse.move(x,y);await page.mouse.down();await page.mouse.up();await page.waitForFunction(()=>tascheSpiel.runde.status!=='spielt',null,{timeout:15000});return page.evaluate(()=>({status:tascheSpiel.runde.status,geholt:tascheSpiel.runde.geholt.length,text:document.querySelector('.vta-info').textContent}))};
   // Mutter Ratte: the doll counts exactly like the rolled lesson
   await page.evaluate(()=>gaAct('schule'));await page.locator('[data-a="tascheLektion"]').click();let r=await spiele(2);
   assert.equal(r.status,'fertig');assert(r.geholt>=2);assert.match(r.text,/Lektion 1 von 3/);
   await page.locator('[data-vta="zurueck"]').click();
   r=await page.evaluate(()=>({p:GA().prog.federgriff,f:S.flags.gaSchule,min:S.min,sent:sent.length,again:taschePuppeOffen()}));assert.deepEqual(r,{p:1,f:1,min:690,sent:1,again:false});
   // the city: the offer, the choice with the skills, one try a day, loot becomes copper
   await page.evaluate(()=>{S.min=600;U.view='story';render()});assert.match(await page.evaluate(()=>gasseOffers().join('')),/Taschendiebstahl am Lumpenmarkt/);
   await page.evaluate(()=>modal(tascheWahlModal()));assert.match(await page.locator('#mbox').textContent(),/Fingerfertigkeit: greift \d+ % schneller · Heimlichkeit: bleibt \d+ % länger/);
   const cu=await page.evaluate(()=>H().cu);await page.locator('[data-a="tascheGriff"][data-v="1"]').click();r=await spiele(9);assert.equal(r.status,'fertig');assert(r.geholt>=1);assert.match(r.text,/Unbemerkt/);
   r=await page.evaluate(cu=>({plus:H().cu-cu,soll:tascheSpiel.runde.geholt.reduce((s,i)=>s+tascheSpiel.runde.p.plaetze[i].wert,0),offen:tascheOffen(),wanted:S.wanted||0}),cu);assert(r.plus>0);assert.equal(r.plus,r.soll);assert.equal(r.offen,false);assert.equal(r.wanted,0);
   await page.locator('[data-vta="zurueck"]').click();
   // caught: nothing gained, the search for the hero rises; the try is spent before the first touch, so loading gives no second one
   await page.evaluate(()=>{S.day++;S.min=600;delete S.flags.gaTasche;closeModal();tascheGriff('3')});await page.locator('.vta-h').waitFor();assert.equal(await page.evaluate(()=>S.flags.gaTasche),1);
   const vorher=await page.evaluate(()=>H().cu),[x,y]=await mid(page.locator('.vta-h'));await page.mouse.move(x,y);await page.mouse.down();await page.waitForFunction(()=>tascheSpiel.runde.status==='erwischt',null,{timeout:20000});await page.mouse.up();
   r=await page.evaluate(()=>({w:S.wanted,cu:H().cu,text:document.querySelector('.vta-info').textContent}));assert.equal(r.w,12);assert.equal(r.cu,vorher);assert.match(r.text,/Dieb!/);
   // a new day brings a new try, a new lesson and new offers; lasting marks stay
   r=await page.evaluate(()=>{closeModal();for(const k of['gaSchule','gaJob','gaRennen','gaGrube','gaWuerfel','gaTasche','off_x','blutbund'])S.flags[k]=1;S.min=1380;S.awake=99;const d=S.day;sleep({free:true});closeModal();return{next:S.day===d+1,left:Object.keys(S.flags).filter(k=>/^ga|^off_|blutbund/.test(k))}});assert.deepEqual(r,{next:true,left:['blutbund']});
   // the learned tricks reach into the round
   r=await page.evaluate(()=>{const a=tascheKoennen();Object.assign(GA().tricks,{federgriff:1,schatten:1,falsch:1});const b=tascheKoennen();return{more:b.still>a.still,kniff:[a.kniff,b.kniff],ausrede:[a.ausrede,b.ausrede],finger:b.finger>a.finger}});assert.deepEqual(r,{more:true,kniff:[false,true],ausrede:[0,1],finger:true});
   // talents and spells as with the locks
   r=await page.evaluate(()=>{const h=H(),a=tascheKoennen();h.talents={...h.talents,schlossgespuer:3,schattenschritt:1,strassenzunge:1};S.spellcraftStoryVeil={rank:2,until:spellcraftNow()+99};h.cores=[...h.cores,'zeitschleife'];const b=tascheKoennen(),t=tascheKoennenText();delete S.spellcraftStoryVeil;return{g:[a.gespuer,b.gespuer],s:b.still>a.still,z:b.ausrede,v:[a.schleier,b.schleier],t}});
   assert.deepEqual([r.g,r.s,r.z,r.v],[[0,3],true,2,[false,true]]);assert.match(r.t,/kennst jeden Platz.*zwei Ausreden frei.*unsichtbar.*Zeitschleife bereit/);
   // nothing for other origins, at night or in a fight
   r=await page.evaluate(()=>{closeModal();delete S.flags.gaTasche;S.loc='gosse';S.min=600;const o=H().origin,a=[tascheOffen()];S.min=100;a.push(tascheOffen());S.min=600;H().origin='zz';a.push(tascheOffen());H().origin=o;return a});assert.deepEqual(r,[true,false,false]);
   const breit=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth);assert.equal(breit,true);
   assert.deepEqual(errors,[]);console.log(name+': Glöckchenpuppe, echter Griff, erwischt und Verzahnung');
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
