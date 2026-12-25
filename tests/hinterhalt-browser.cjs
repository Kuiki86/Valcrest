'use strict';
// Author 24.12.2026: arrows show where every fighter looks; an undetected hero walks without limit, entering a field next to
// a foe triggers its awareness roll, and an attack starts the fight as well.
const assert=require('node:assert/strict');
const pw=require('playwright');
const url=(process.env.VC_URL||'http://127.0.0.1:8765/')+'index.html';
const engines=(process.env.VC_ENGINES||'chromium,webkit').split(',').filter(Boolean);
(async()=>{
 for(const name of engines){
  const browser=await pw[name].launch({headless:true});
  try{
   const page=await browser.newPage({viewport:{width:390,height:844},serviceWorkers:'block'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   await page.goto(url);await page.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
   await page.evaluate(()=>{
    tutOpen=()=>{};window.sent=[];dm=x=>sent.push(x);window.__noPlay=1;
    newGame({name:'R',gender:'w',origin:'gosse',mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:['Heimlichkeit']});closeModal();S.loc='tempel';
    // an even 5x5 field; the guard stands in the middle and looks away from the hero
    window.start=({how='getarnt',f=[0,-1],n=1}={})=>{S.combat=null;S.log=[];delete S.spellcraftStoryVeil;U.play=null;U.busy=false;H().hp=maxHp();
     if(how==='getarnt')S.log.push({who:'roll',text:'Heimlichkeit: Erfolg',ok:true});if(how==='daneben')S.log.push({who:'roll',text:'Heimlichkeit: Misserfolg',ok:false});if(how==='unsichtbar')S.spellcraftStoryVeil={rank:3,until:spellcraftNow()+30};
     startCombat(Array.from({length:n},(_,i)=>({name:'Wache '+(i+1),tier:'normal',level:3})),null,{schleich:true});const c=C();
     if(!c.schleich)return c;for(const k of['z','links','hp','hm','hl'])delete c.g[k];c.g.combat2.objects=[];c.g.combat2.zones=[];c.g.combat2.terrain={};c.g.t={};c.g.h=[2,4];c.en.forEach((e,i)=>{[e.x,e.y]=[[2,2],[0,0]][i];e.f=f;e.hp=e.max=40});c.target=c.en[0].id;render();return c};
    window.fix=v=>{const m=Math.random;Math.random=()=>v;return()=>{Math.random=m}};});
   // centre of a field, with the board in the middle of the screen, clear of the fixed bars; a figure may cover the exact centre
   const mid=async sel=>{await page.evaluate(()=>{window.scrollToLast=()=>{}});await page.waitForTimeout(300);const p=await page.evaluate(sel=>{document.querySelector('.gb').scrollIntoView({block:'center',behavior:'instant'});const g=document.querySelector(sel),b=g.getBoundingClientRect();for(const [u,v] of[[.5,.5],[.5,.65],[.35,.5],[.65,.5],[.5,.35],[.5,.8]]){const x=b.x+b.width*u,y=b.y+b.height*v;if(g.contains(document.elementFromPoint(x,y)))return[x,y]}return null},sel);assert(p,sel+' can be tapped');return p};
   // geometry: three fields in the back, five are not
   const back=await page.evaluate(()=>{start();const e=C().en[0],out={};for(const f of[[0,1],[1,1]]){e.f=f;out[f]=gNb(2,2).filter(([x,y])=>blickRuecken(e,x,y)).map(String).sort()}return out});
   assert.deepEqual(back,{'0,1':['1,1','2,1','3,1'],'1,1':['1,1','1,2','2,1']});
   // only the last action's successful stealth roll, or the veil spell, lets the hero in unnoticed
   const entry=await page.evaluate(()=>{const a={};for(const how of['getarnt','unsichtbar','daneben','nichts'])a[how]=start({how}).schleich?.art||null;S.combat=null;S.log=[{who:'roll',text:'Heimlichkeit: Erfolg',ok:true},{who:'you',text:'a'},{who:'dm',text:'b'},{who:'you',text:'c'}];a.alt=schleichEintritt();
    S.combat=null;S.log=[{who:'roll',text:'Heimlichkeit: Erfolg',ok:true}];startCombat([{name:'X',tier:'normal',level:1}]);a.duell=C().schleich||null;return a});
   assert.deepEqual(entry,{getarnt:'getarnt',unsichtbar:'unsichtbar',daneben:null,nichts:null,alt:null,duell:null});
   // arrows: one per fighter, turned to match
   const arrows=await page.evaluate(()=>{start({n:2});return[...document.querySelectorAll('.bkfl .bk')].map(b=>b.className).sort()});
   assert.equal(arrows.length,3);assert.equal(arrows.filter(x=>/bk-feind/.test(x)&&/ahnungslos/.test(x)).length,2);
   // far across the field, several times in one turn, without a roll while no foe is adjacent
   const far=await page.evaluate(()=>{start();const go=(x,y)=>freeAct(()=>gHeroMove(x,y));go(0,2);const a=[...C().g.h];go(0,0);const b=[...C().g.h];go(4,0);return{a,b,c:[...C().g.h],still:!!C().schleich,round:C().round,rolls:C().log.filter(x=>/Wahrnehmung W20/.test(x)).length}});
   assert.deepEqual(far,{a:[0,2],b:[0,0],c:[4,0],still:true,round:1,rolls:0});
   // through the real tile button to the field next to the foe: awareness roll, not noticed
   await page.evaluate(()=>{start();window.undo=fix(.2)});{const[x,y]=await mid('.gt.mv[data-x="2"][data-y="3"]');await page.mouse.click(x,y)}
   let r=await page.evaluate(()=>{undo();return{h:C().g.h,still:!!C().schleich,log:C().log.at(-2),text:document.querySelector('.sl-box')?.textContent||''}});
   assert.deepEqual(r.h,[2,3]);assert.equal(r.still,true);assert.match(r.log,/bemerkt nichts.*im Rücken: Nachteil/);assert.match(r.text,/Unentdeckt/);
   // noticed: the fight starts with initiative, the foe turns round, the walk is over
   r=await page.evaluate(()=>{start({f:[0,1]});const u=fix(.97);freeAct(()=>gHeroMove(2,3));u();const c=C();return{still:!!c.schleich,f:c.en[0].f,log:c.log.join('|'),budget:c.round>1||rc11MoveBudget()===0}});
   assert.equal(r.still,false);assert.deepEqual(r.f,[0,1]);assert.match(r.log,/bemerkt dich.*Kampfbeginn! Initiative/);assert.equal(r.budget,true);
   // invisibility is harder to notice than camouflage, both harder than nothing
   const dc=await page.evaluate(()=>{const o={};for(const how of['getarnt','unsichtbar'])o[how]=schleichSG(start({how}))-10-permSk('Heimlichkeit');return o});assert.deepEqual(dc,{getarnt:3,unsichtbar:8});
   // an attack from behind: advantage, extra die, then the fight is on and the foe has had its turn
   r=await page.evaluate(()=>{start();C().g.h=[2,3];const w=weaponsInBag().find(w=>!IT[w.def].tags.some(t=>['Fernwaffe','Feuerwaffe'].includes(t))),u=fix(.8);heroAct(()=>w?attack(w):false);u();const c=C();return{w:!!w,still:!!c.schleich,hurt:c.en[0].hp<40,round:c.round,log:c.log.join('|'),f:c.en[0].f}});
   assert.equal(r.w,true);assert.equal(r.still,false);assert.equal(r.hurt,true);assert.equal(r.round,2);assert.match(r.log,/von hinten an: Vorteil.*Der Kampf beginnt/);assert.deepEqual(r.f,[0,1]);
   // anything harmless keeps the hero hidden; waiting lets the foes look around
   r=await page.evaluate(()=>{start();heroAct(()=>{clog('Trank');return true});const a={still:!!C().schleich,round:C().round,hp:H().hp===maxHp()};schleichWarte();return{...a,wait:C().schleich?.runden}});assert.deepEqual(r,{still:true,round:2,hp:true,wait:1});
   // sneaking away needs no roll, but a safe distance
   r=await page.evaluate(()=>{start();C().g.h=[2,3];schleichWeg();const near=!!S.combat;C().g.h=[2,4];schleichWeg();return{near,combat:!!S.combat,kind:sent.at(-1)?.kind}});assert.deepEqual(r,{near:true,combat:false,kind:'fled'});
   // an ordinary fight: two steps as before, a seeing foe turns with the hero, a stunned one does not
   r=await page.evaluate(()=>{const c=start({how:'nichts'});c.en[0].hp=c.en[0].max=40;for(const k of['z','links','hp','hm','hl'])delete c.g[k];c.g.combat2.objects=[];c.g.combat2.terrain={};c.g.t={};c.moved=0;c.rc11C04Start=false;c.g.h=[2,3];[c.en[0].x,c.en[0].y]=[2,2];c.en[0].f=[0,1];const steps=rc11MoveBudget();
    gHeroMove(3,2);const turned=[...c.en[0].f];c.moved=0;c.en[0].cond.stunned=1;gHeroMove(3,1);return{steps,turned,stunned:[...c.en[0].f],hero:c.g.hf,back:blickRuecken(c.en[0],1,2)}});
   assert.deepEqual(r,{steps:2,turned:[1,0],stunned:[1,0],hero:[0,-1],back:true});
   // a tap looks where the hero walks; holding the tile opens the rose, which walks there and turns the hero
   const plain=()=>page.evaluate(()=>{const c=start({how:'nichts'});for(const k of['z','links','hp','hm','hl'])delete c.g[k];c.g.combat2.objects=[];c.g.combat2.zones=[];c.g.combat2.terrain={};c.g.t={};c.moved=0;c.round=1;c.g.h=[1,3];[c.en[0].x,c.en[0].y]=[4,0];c.target=c.en[0].id;H().hp=maxHp();render()});
   const tile='.gt.mv[data-x="1"][data-y="4"]',state=()=>page.evaluate(()=>({h:C().g.h,f:C().g.hf,rose:!!document.querySelector('.rose'),moved:!!C().moved}));
   await plain();let[x,y]=await mid(tile);await page.mouse.move(x,y);await page.mouse.down();await page.waitForTimeout(80);await page.mouse.up();assert.deepEqual(await state(),{h:[1,4],f:[0,1],rose:false,moved:true});
   await plain();[x,y]=await mid(tile);await page.mouse.move(x,y);await page.mouse.down();await page.waitForSelector('.rose');
   {const b=await page.locator('.rose-in').boundingBox();assert(b.x>=0&&b.x+b.width<=390,'the rose stays on the screen');if(process.env.SHOT)await page.screenshot({path:process.env.SHOT});await page.mouse.move(b.x+b.width/2+60,b.y+b.height/2,{steps:3})}
   assert.equal(await page.locator('.rose-b.an').count(),1);await page.mouse.up();assert.deepEqual(await state(),{h:[1,4],f:[1,-1],rose:false,moved:true});
   // let go in the middle: the rose stays, a tap on an arrow chooses; Escape or a tap beside it leaves everything as it was
   await plain();[x,y]=await mid(tile);await page.mouse.move(x,y);await page.mouse.down();await page.waitForSelector('.rose');const m=await page.locator('.rose-in').boundingBox();await page.mouse.move(m.x+m.width/2,m.y+m.height/2);await page.mouse.up();await page.waitForTimeout(450);
   assert.equal((await state()).rose,true);await page.locator('.rose-b[data-rose="0"]').click();assert.deepEqual(await state(),{h:[1,4],f:[-1,-1],rose:false,moved:true});
   await plain();const before=await state();await page.evaluate(()=>roseAuf([1,4],200,300,true));await page.keyboard.press('Escape');assert.deepEqual(await state(),before);
   // turning on the spot costs neither the move nor the turn, and a foe in the back hits more easily
   r=await page.evaluate(()=>{const c=C();roseAuf([...c.g.h],200,300);roseWaehle(4);const e=c.en[0];[e.x,e.y]=[1,2];const back=blickOffen(e);c.g.hf=[0,-1];return{f:[1,1],moved:!!c.moved,round:c.round,back,front:blickOffen(e)}});assert.deepEqual(r,{f:[1,1],moved:false,round:1,back:true,front:false});
   assert.deepEqual(errors,[]);
   console.log(name+': Blickrichtung, Schleichphase, Wahrnehmungswurf, Kampfbeginn und Richtungsrose');
  }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
