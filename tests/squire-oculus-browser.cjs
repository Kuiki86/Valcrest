'use strict';
// Oculus Venatoris in the real game: entry, practice, exam I-III, reward once, bonus, reload.
const A=require('node:assert/strict'),fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const URL='http://127.0.0.1:8765/index.html',out='test-results/squire-oculus/';
const engines=(process.env.VC_ENGINES||'chromium,webkit').split(',');
const profiles=[['chromium',{viewport:{width:1280,height:900}},'desktop'],['chromium',{viewport:{width:390,height:844},hasTouch:true,isMobile:true},'handy'],['webkit',{...devices['iPad Pro 11'],viewport:{width:834,height:1194}},'ipad-hoch'],['webkit',{...devices['iPad Pro 11'],viewport:{width:1194,height:834}},'ipad-quer']].filter(p=>engines.includes(p[0]));
const entry='[data-a="lz"][data-v="disciplinae:open"]',ocu=k=>'[data-ocu="'+k+'"]';
(async()=>{
 fs.mkdirSync(out,{recursive:true});
 const mod=await import('../integration/squire/oculus-venatoris.mjs'),data=JSON.parse(fs.readFileSync('assets/wimmelbild/szenen.json'));
 for(const [name,profile,label] of profiles){
  const b=await({chromium,webkit})[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});
  try{
   const ctx=await b.newContext({...profile,serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
   const press=l=>profile.hasTouch?l.tap({timeout:15000}):l.click({timeout:15000}),state=s=>p.locator('[data-ocu-state="'+s+'"]').waitFor({timeout:20000});
   const boot=async()=>{await p.goto(URL);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading)};
   await boot();await p.evaluate(async()=>{dm=()=>{};tutOpen=()=>{};newGame({name:'Oculus Test',gender:'w',origin:'knappe',st:{STR:12,GES:14,KON:12,INT:10,WEI:12,CHA:10},skills:[],mature:false,look:1});closeModal();S.loc='kronhuegel';S.pending=null;S.talk=null;U.view='story';render();save();await flush()});
   // Fixed seed: the test then knows the round and taps the picture like a player.
   await p.evaluate(()=>{const o=crypto.getRandomValues.bind(crypto);window.__seed=0;crypto.getRandomValues=a=>{if(a instanceof Uint32Array&&a.length===1){a[0]=window.__seed;return a}return o(a)}});
   const open=async()=>{await press(p.locator(entry).first());await p.locator('[data-squire-practice="active"]').waitFor();await press(p.locator('#mbox [data-v="disciplinae:section:wild"]'));await press(p.locator('#mbox [data-v="disciplinae:oculus:open"]'));await state('menu')};
   const point=(r,k)=>{const L=String.fromCharCode(97+r.scene.motifs.indexOf(k));let best=null;r.rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]===L){let n=0;for(let a=-1;a<2;a++)for(let c=-1;c<2;c++)n+=r.rows[j+a]?.[i+c]===L;if(!best||n>best.n)best={n,x:i+.5,y:j+.5}}});return [r.mirror?data.cols-best.x:best.x,best.y]};
   const tapAt=async(x,y)=>{
    const at=await p.evaluate(([x,y,c,l])=>{const v=document.querySelector('.ocu-view'),q=document.querySelector('.ocu-pic');v.scrollLeft=x/c*q.clientWidth-v.clientWidth/2;v.scrollTop=y/l*q.clientHeight-v.clientHeight/2;v.scrollIntoView({block:'center'});const b=q.getBoundingClientRect();return [b.left+x/c*b.width,b.top+y/l*b.height]},[x,y,data.cols,mod.decode(data.scenes[0],data.cols).length]);
    await(profile.hasTouch?p.touchscreen.tap(...at):p.mouse.click(...at));
   };
   const play=async(stage,mode,seed)=>{await p.evaluate(s=>{window.__seed=s},seed);await press(p.locator(ocu(mode+stage)));await state('active');return mod.createRound(data,stage,mode,seed,0)};
   const solve=async r=>{for(const k of r.targets){await tapAt(...point(r,k));await p.locator('[data-target="'+k+'"].ok').waitFor({timeout:5000})}await state('passed')};
   const hero=()=>p.evaluate(()=>({xp:H().xp+Array.from({length:H().level-1},(_,i)=>xpNeed(i+1)).reduce((a,b)=>a+b,0),ehre:S.lanze?.ehre??0,wahr:permSk('Wahrnehmung'),ueb:permSk('Überleben'),done:oculusPassed()}));
   await open();A.equal(await p.locator(ocu('exam2')).isDisabled(),true);
   const h0=await hero();await solve(await play(1,'practice',3));A.deepEqual(await hero(),h0,'practice grants nothing');await p.screenshot({path:out+label+'-uebung.png'});await press(p.locator(ocu('menu')));
   // four misses are allowed, the fifth ends the examination
   let r=await play(1,'exam',11);await p.screenshot({path:out+label+'-pruefung1.png'});for(let i=0;i<5;i++)await tapAt(80,1.5+i*.2);await state('failed');A.deepEqual(await hero(),h0,'failure costs nothing');await press(p.locator(ocu('menu')));
   await solve(await play(1,'exam',12));const h1=await hero();A.equal(h1.xp-h0.xp,15);A.equal(h1.ehre-h0.ehre,2);A.deepEqual(h1.done,[1]);await press(p.locator(ocu('menu')));
   await solve(await play(1,'exam',13));A.deepEqual(await hero(),h1,'reward only once');await press(p.locator(ocu('menu')));
   await solve(await play(2,'exam',21));await p.screenshot({path:out+label+'-pruefung2.png'});await press(p.locator(ocu('menu')));A.deepEqual((await hero()).done,[1,2]);
   r=await play(3,'exam',31);await p.screenshot({path:out+label+'-pruefung3-start.png'});await press(p.locator(ocu('in')));await press(p.locator(ocu('in')));await solve(r);await p.screenshot({path:out+label+'-pruefung3.png'});
   const h3=await hero();A.deepEqual(h3.done,[1,2,3]);A.equal(h3.wahr-h0.wahr,1);A.equal(h3.ueb-h0.ueb,1);
   await press(p.locator(ocu('menu')));await press(p.locator(ocu('back')));await p.locator('[data-v="disciplinae:oculus:open"]').filter({hasText:'3/3'}).waitFor();
   await p.evaluate(async()=>{closeModal();save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);await boot();await press(p.locator('[data-a="continue"]').first());await p.waitForFunction(()=>U.screen==='game');
   A.deepEqual(await hero(),h3,'after reload');
   // closing the window ends the clock
   await p.evaluate(()=>{dm=()=>{};U.view='story';closeModal();render()});await open();await play(1,'exam',1).catch(()=>{});await p.evaluate(()=>closeModal());await p.waitForTimeout(400);
   A.deepEqual(errors,[]);console.log('PASS Oculus Venatoris',label);
  }finally{await b.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
