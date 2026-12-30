'use strict';
// Restpunkte aus dem Magier-Testlauf (Entscheidung 221): Duelle der Geschichte ohne Beute, Gesichter der Mitschüler, Rätsel passend zum Saal, Zauber in Proben kosten Mana.
const A=require('node:assert/strict'),pw=require('playwright'),fs=require('node:fs');
const url=(process.env.VC_URL||'http://127.0.0.1:8765/')+'index.html',out='test-results/magier-restpunkte/';fs.mkdirSync(out,{recursive:true});
(async()=>{for(const name of (process.env.VC_ENGINES||'chromium,webkit').split(',').filter(Boolean)){const b=await pw[name].launch({headless:true});try{
 const p=await (await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})).newPage(),err=[];p.on('pageerror',e=>err.push(e.message));
 await p.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
 await p.addInitScript(()=>{window.antworten=[];window.prompts=[];window.claude={use:async k=>k==='sample'?async t=>{prompts.push(t);return{text:JSON.stringify(antworten.shift()||{narration:'Der Tag geht weiter, und irgendwo im Turm schlägt eine Glocke, die es nach dem Bauplan gar nicht geben dürfte. Niemand außer dir scheint sie zu hören, und als du stehen bleibst, verstummt sie.',options:[{text:'Weiter',check:null}]})}}:null}});
 await p.goto(url);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
 await p.evaluate(()=>{window.__noPlay=1;tutOpen=()=>{};recapOpen=()=>{};hausOpen=()=>{};
  window.neu=()=>{const k=dm;dm=()=>{};newGame({name:'Tarin',gender:'m',origin:'novize',mature:false,look:1,st:{...ORIG.novize.rec},skills:[]});dm=k;closeModal();S.prolog={phase:'main'};S.opts=[];S.log=S.log.filter(x=>x.who!=='dm');antworten.length=0;prompts.length=0;S.scene={loc:'arkanum',ort:'Großer Saal',anw:[],lage:'ruhig',t:1}};
  window.fertig=()=>new Promise(r=>{const f=()=>U.busy?setTimeout(f,30):r();setTimeout(f,80)});
  window.waehle=async(t,c=null)=>{S.opts=[{t,c,lock:null}];render();document.querySelector('[data-a=opt]').click();await fertig()};
  window.text='Der Saal wird still. Cassian zieht die Handschuhe aus, Finger für Finger, und tritt vor, ohne den Blick zu senken. Hinter ihm rücken die Schüler so dicht zusammen, dass die Bänke knarren.'});
 // 1: verabredetes Duell gegen den Rivalen
 const start=async(say,extra={},feind={})=>p.evaluate(async([say,extra,feind])=>{neu();antworten.push({narration:extra.n||text,options:[],combat:{enemies:[{name:'Cassian Vorel',tier:'normal',element:'blitz',level:1,...feind}]}});if(extra.ort)S.scene.ort=extra.ort;await waehle(say);return S.combat&&(S.combat.duel||{kind:'echt'})},[say,extra,feind]);
 A.deepEqual(await start('Ich fordere Cassian zum Duell heraus.'),{kind:'d_duell',name:'Cassian Vorel'});
 const sieg=await p.evaluate(async()=>{const h=H(),geld=h.cu,inv=S.inv.items.length,xp=h.xp,mats=JSON.stringify(h.mats||{});S.combat.en[0].hp=0;endCheck();await fertig();const l=S.log.filter(x=>x.who==='sys').pop();return{geld:h.cu-geld,inv:S.inv.items.length-inv,mats:JSON.stringify(h.mats||{})===mats,xp:h.xp-xp,r:[S.rival.w,S.rival.l],text:l.text,chips:JSON.stringify(l.chips),kampf:!!S.combat,prompt:prompts.at(-1)}});
 A.deepEqual([sieg.geld,sieg.inv,sieg.mats,sieg.kampf],[0,0,true,false]);A.equal(sieg.xp,20);A.deepEqual(sieg.r,[1,0]);A.equal(sieg.text,'Duell gegen Cassian Vorel: gewonnen.');A.match(sieg.chips,/Sieg gegen Cassian Vorel/);A.match(sieg.prompt,/Niemand ist gestorben/);
 // zweites Duell am selben Tag: zählt, gibt aber keine Erfahrung mehr; Aufgeben kostet kein Geld
 A.deepEqual(await p.evaluate(async()=>{const h=H(),geld=h.cu,xp=h.xp;S.rival.gez='';antworten.push({narration:text,options:[],combat:{enemies:[{name:'Cassian Vorel',tier:'normal',level:1}]}});await waehle('Ich verlange ein zweites Duell.');const d=!!S.combat?.duel;h.hp=1;surrender();await fertig();return[d,h.cu-geld,h.xp-xp,S.rival.w,S.rival.l,h.hp>=Math.ceil(maxHp()/2),!!S.combat]}),[true,0,0,1,1,true,false]);
 A.equal((await start('Ich stelle mich Cassian.',{ort:'Duellsaal des Arkanums'})).kind,'d_duell');
 // Überfall, tödlicher Kampf, Boss und Fremde bleiben echte Kämpfe
 A.equal((await start('Ich greife Cassian an.')).kind,'echt');A.equal((await start('Ich fordere Cassian zum Duell auf Leben und Tod.')).kind,'echt');A.equal((await start('Ich fordere ihn zum Duell.',{},{name:'Ein Unbekannter'})).kind,'echt');A.equal((await start('Ich fordere ihn zum Duell.',{},{tier:'boss'})).kind,'echt');
 // 2: Gesichter
 const g=await p.evaluate(()=>{neu();S.combat=null;const u=n=>foeImg({name:n,el:'feuer',id:'x',tier:'normal'}),alle=Object.values(CLASSM).flat().map(cmName);return{ilka:u('Ilka Rotdorn (Glutfeder)'),bram:u('Bram Ascher (Glutfeder)'),cassian:u('Cassian Vorel'),wesen:u('Loderndes Etwas'),alle:[...alle,'Cassian Vorel'].every(n=>u(n)===imgUrl('npc_'+slug(n))&&portraitUrl(n)===u(n)),zahl:new Set([...alle,'Cassian Vorel'].map(u)).size,ersatz:(()=>{IMGS.delete('npc_ilka-rotdorn');const r=u('Ilka Rotdorn');IMGS.add('npc_ilka-rotdorn');return r})(),gleich:portraitUrl('Ilka Rotdorn')===portraitUrl('Ilka Rotdorn'),frauen:[...CLASSW].every(n=>alle.includes(n)),lehrer:mitschueler('Liora Vane')}});
 A.match(g.ilka,/npc_ilka-rotdorn/);A.match(g.bram,/npc_bram-ascher/);A.match(g.ersatz,/arch_magier_w/);A.equal(g.zahl,16);
 A.deepEqual(await p.evaluate(async()=>{const l=[...Object.values(CLASSM).flat().map(cmName),'Cassian Vorel'],f=[];for(const n of l){const i=new Image();i.src=portraitUrl(n);await i.decode().catch(()=>f.push(n));if(i.naturalWidth!==512||i.naturalHeight!==512)f.push(n+' '+i.naturalWidth)}return f}),[]);
 A.ok(g.cassian&&!/gegner_/.test(g.cassian));A.match(g.wesen,/gegner_feuer/);A.deepEqual([g.alle,g.gleich,g.frauen,g.lehrer],[true,true,true,null]);
 await p.evaluate(()=>{neu();const r=Math.random;Math.random=()=>.99;S.min=600;startCombat([{name:'Ilka Rotdorn (Glutfeder)',tier:'normal',element:'feuer',level:1,fernkampf:true}]);S.combat.duel={kind:'training',house:'glut',name:'Ilka Rotdorn'};Math.random=r;render();scrollTo(0,0)});await p.waitForTimeout(900);await p.screenshot({path:out+name+'-ilka.png'});
 // 3: jeder Saal zieht nur passende Rätsel, auch nach vielen Versuchen
 const pz=await p.evaluate(()=>{const r=[new Set(),new Set(),new Set()];for(let s=0;s<3;s++)for(let i=0;i<150;i++){if(i%25===0)S.pz=null;const v=pzPick({tut:1,mech:TUTPZ[s],d:s>=2?3:1});r[s].add(v?pzBase(v):'leer');PZS().u[v.i]=1;PZS().h.push(pzBase(v))}return{r:r.map(x=>[...x].sort()),kat:r.map(x=>[...new Set([...x].map(k=>PZD.b[k]?PZD.cat[PZD.b[k][1]]:k))])}});
 A.ok(pz.r[1].every(k=>['P009','P010','P012','P015','P016','P057','P059','P062'].includes(k)),JSON.stringify(pz));A.ok(!pz.r[1].includes('P023'));A.deepEqual(pz.r[2],['P017','P020']);A.ok(pz.r[0].every(k=>['P017','P019','P021','P024','P050'].includes(k)));
 // 4: Zauber in Optionen mit Probe
 const z=await p.evaluate(async()=>{const l=async(t,mana)=>{neu();H().mana=mana;await waehle(t,{skill:'Arkanes Wissen',dc:10});return{k:mana-H().mana,n:prompts.length,ich:(S.log.filter(x=>x.who==='you').pop()||{}).text,p:prompts.at(-1)||''}};
  return{blick:await l('Ich wirke Wahrer Blick auf die Tafel.',10),frost:await l('Ich wirke Frostsplitter auf das Schloss.',10),leer:await l('Ich wirke Frostsplitter auf das Schloss.',0),ohne:await l('Ich untersuche die Tafel.',10)}});
 A.deepEqual([z.blick.k,z.blick.n,z.blick.ich],[2,1,'Ich wirke Wahrer Blick auf die Tafel.']);A.match(z.blick.p,/„Wahrer Blick“ ist mit 2 Mana bezahlt/);A.equal(z.frost.k,2);A.equal(z.frost.n,1);A.deepEqual([z.leer.k,z.leer.n],[0,0]);A.deepEqual([z.ohne.k,z.ohne.n],[0,1]);A.doesNotMatch(z.ohne.p,/ist mit \d+ Mana bezahlt/);
 A.deepEqual(err,[]);console.log('PASS Restpunkte Magier '+name);
}finally{await b.close()}}})().catch(e=>{console.error(e);process.exit(1)});
