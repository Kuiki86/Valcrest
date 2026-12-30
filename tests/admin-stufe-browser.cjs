'use strict';
// admin_dev raises the hero through the real level-up (decision 170); nobody else can.
const A=require('node:assert/strict'),fs=require('node:fs'),pw=require('playwright');
const out='test-results/admin-stufe/',ENG=(process.env.VC_ENGINES||'chromium,webkit').split(',');fs.mkdirSync(out,{recursive:true});
(async()=>{for(const eng of ENG){const b=await pw[eng].launch({headless:true});try{for(const v of [{n:'handy',width:390,height:844},{n:'schmal',width:320,height:640},{n:'ipad',width:1024,height:768}]){
 const ctx=await b.newContext({viewport:{width:v.width,height:v.height},serviceWorkers:'block',reducedMotion:'reduce'}),p=await ctx.newPage(),errors=[],label=eng+'-'+v.n;p.on('pageerror',e=>errors.push(e.message));await ctx.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
 await p.goto('http://127.0.0.1:8765/index.html');await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading);
 const held=(name,origin='novize')=>p.evaluate(([name,origin])=>{tutOpen=()=>{};recapOpen=()=>{};dm=()=>{};newGame({name,gender:'w',origin,mature:false,look:1,st:{STR:10,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[]});closeModal();S.prolog={phase:'main'};delete S.flags.hauswahl;U.hausWahl=null;S.pending=null;S.talk=null;S.opts=[];S.loc='arkanum';U.view='story';render()},[name,origin]);
 const tap=async s=>{for(let i=0;;i++){await p.evaluate(()=>{if(document.querySelector('#modal.on.tut'))closeModal()});try{await p.locator(s+':visible').first().click({timeout:4000});return}catch(e){if(i>2)throw e}}};
 const h=()=>p.evaluate(()=>({l:H().level,xp:H().xp,pend:{...H().pend},hp:H().hp===maxHp(),korr:H().korr||0}));
 // everyone else: no offer, no effect
 await held('Mira');A.equal(await p.evaluate(()=>{devStufe('9');devStufeAuf(9);return devOffers().length+H().level}),1);
 // the same result as climbing with experience
 const echt=await p.evaluate(()=>{while(H().level<13)gainXP(xpNeed(H().level)-H().xp,null,true);return{l:H().level,pend:{...H().pend},hp:maxHp()}});
 await held('admin_dev');await p.evaluate(()=>{H().xp=7;render()});A.deepEqual([await p.evaluate(()=>devOffers().some(x=>/Stufe wählen/.test(x)))],[true]);
 await p.evaluate(()=>devStufe());const breit=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,[...document.querySelectorAll('#mbox button')].filter(b=>b.offsetParent&&b.getBoundingClientRect().height<40).length]);A.ok(breit[0]<=1&&!breit[1],label+breit);await p.screenshot({path:out+label+'-1-wahl.png'});
 await tap('[data-a="devStufe"][data-v="2"]');{const x=await h();A.deepEqual([x.l,x.xp,x.pend.path,x.pend.attr,x.pend.tal,x.hp],[2,7,1,0,1,true])}A.equal(await p.evaluate(()=>U.view+U.htab),'herowerte');await p.screenshot({path:out+label+'-2-held.png'});
 for(const w of ['','1','2','31','3.5']){await p.evaluate(()=>devStufe());await p.fill('#devStufeZiel',w);await tap('[data-a="devStufe"][data-v="ziel"]');A.equal((await h()).l,2,'refused: '+w)}
 await p.fill('#devStufeZiel','13');await tap('[data-a="devStufe"][data-v="ziel"]');{const x=await h();A.equal(x.l,13);A.deepEqual(x.pend,echt.pend);A.equal(await p.evaluate(()=>maxHp()),echt.hp)}
 // never down, never in a fight
 A.deepEqual(await p.evaluate(()=>{const a=devStufeAuf(5);startCombat([{name:'Wächter',tier:'normal',element:'phys',level:1}]);devStufe('14');const l=H().level;S.combat=null;return[a,l]}),[0,13]);
 // it survives saving, and the top is the top
 await p.evaluate(async()=>{save();await flush()});await p.waitForFunction(()=>!saving&&!dirty);A.equal(await p.evaluate(()=>{devStufeAuf(99);return H().level}),30);A.equal(await p.evaluate(()=>/data-v="ziel"/.test(devStufeModal())),false);
 // the test tasks climb the same way
 await held('admin_dev');A.deepEqual(await p.evaluate(()=>{lampeTest();return[H().level,H().pend.attr,H().pend.tal,H().pend.core,H().pend.sub]}),[8,1,4,2,1]);
 await held('admin_dev');A.deepEqual(await p.evaluate(()=>{const v=H().st[O().cast];vertragTest();return[H().level,H().pend.attr,H().pend.tal,H().pend.core,H().pend.sub,H().st[O().cast]-v,H().cores.includes('todesgriff'),subName()]}),[14,2,7,3,0,1,true,'Eldritch-Paktierer']);
 A.deepEqual(errors,[]);await ctx.close();console.log('PASS Stufe für admin_dev '+label)}}finally{await b.close()}}})().catch(e=>{console.error(e);process.exit(1)});
