'use strict';
// Funde aus dem Magier-Testlauf (Entscheidung 213): Geschichte bleibt nach Kämpfen erhalten, Rivale zählt, Schlafen und Zusagen per Option, Zauber als Option kosten Mana, neue Szene bleibt sichtbar.
const A=require('node:assert/strict'),pw=require('playwright');
const url=(process.env.VC_URL||'http://127.0.0.1:8765/')+'index.html',engines=(process.env.VC_ENGINES||'chromium,webkit').split(',').filter(Boolean);
const T='Der Reif auf den Steinen schmilzt schon wieder. Cassian klopft sich den Ärmel ab und nickt dir zu, und oben auf der Galerie wird es erst still und dann sehr laut.';
(async()=>{for(const name of engines){const b=await pw[name].launch({headless:true,...(name==='chromium'&&process.env.CHROME?{executablePath:process.env.CHROME}:{})});try{
 const p=await (await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})).newPage(),err=[];p.on('pageerror',e=>err.push(e.message));
 await p.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
 await p.addInitScript(()=>{window.antworten=[];window.prompts=[];window.halt=null;window.claude={use:async k=>k==='sample'?async t=>{prompts.push(t);if(window.halt)await window.halt;return{text:JSON.stringify(antworten.shift()||{narration:'Der Tag geht weiter, und irgendwo im Turm schlägt eine Glocke, die es nach dem Bauplan gar nicht geben dürfte. Niemand außer dir scheint sie zu hören, und als du stehen bleibst, verstummt sie.',options:[{text:'Weiter',check:null}]})}}:null}});
 await p.goto(url);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
 const ruhe=()=>p.waitForFunction(()=>!U.busy,null,{timeout:30000});
 await p.evaluate(()=>{window.__noPlay=1;tutOpen=()=>{};recapOpen=()=>{};hausOpen=()=>{};
  window.neu=()=>{const k=dm;dm=()=>{};newGame({name:'Tarin',gender:'m',origin:'novize',mature:false,look:1,st:{STR:10,GES:12,KON:13,INT:15,WEI:13,CHA:10},skills:[]});dm=k;closeModal();S.opts=[];antworten.length=0;prompts.length=0;S.scene={loc:'arkanum',ort:'Fensternische',anw:[{wer:'Selene'}],lage:'alt',t:1};S.present=['Selene']};
  window.waehle=async t=>{S.opts=[{t,c:null,lock:null}];render();document.querySelector('[data-a=opt]').click()}});
 // 1 + 2: Kampf gegen den Rivalen
 const nach=await p.evaluate(async t=>{neu();const h=H(),geld=h.cu,min=S.min;
  antworten.push({narration:t,options:[{text:'Ich frage Cassian nach den Zeichen.',check:{skill:'Einblick',dc:10}},{text:'Ich gehe hinaus.',check:null}],szene:{ort:'Duellsaal des Arkanums',anwesend:[{wer:'Cassian Vorel',wo:'am Kreis',zustand:'besiegt'}],lage:'Das Duell ist vorbei.'},anwesend:['Cassian Vorel'],npcs:[{name:'Cassian Vorel',rel:20,note:'Verlor gegen den Helden.',erinnerung:'Er hat mich aus dem Kreis geworfen.'}],memory:'Der Held besiegte Cassian im Duellsaal.',kanon:['Cassian trägt eine Woche die Bücher.'],rivale:{ergebnis:'sieg'},xp:60,geld:{gold:4},hp:-15,mana:-5,loc:'hafen',minuten:400,loot:[{type:'waffe',tier:'boss'}],quest:{add:{id:'x',title:'X'}},combat:{enemies:[{name:'Neuer Gegner',tier:'normal',level:1}]}});
  startCombat([{name:S.rival.name,tier:'normal',level:1,element:'blitz'}]);const rel=S.npcs[S.rival.name].rel;S.combat.en[0].hp=0;victory();await new Promise(r=>{const f=()=>U.busy?setTimeout(f,30):r();setTimeout(f,60)});
  const vor=S.log.filter(x=>x.who==='sys').pop();return{ort:S.scene.ort,present:S.present,mem:S.memory.slice(-1)[0],kanon:S.kanon,rel:S.npcs[S.rival.name].rel-rel,notes:S.npcs[S.rival.name].notes,rival:[S.rival.w,S.rival.l],chips:JSON.stringify(vor.chips),opts:S.opts,loc:S.loc,hp:h.hp,max:maxHp(),mana:h.mana,maxMana:maxMana(),kampf:!!S.combat,quests:S.quests.length,zeit:S.min-min,prompt:prompts.at(-1)}},T);
 A.equal(nach.ort,'Duellsaal des Arkanums');A.deepEqual(nach.present,['Cassian Vorel']);A.match(nach.mem,/besiegte Cassian/);A.ok(nach.kanon.includes('Cassian trägt eine Woche die Bücher.'));A.equal(nach.rel,5,'Beziehung höchstens ±5');A.ok(nach.notes.includes('Verlor gegen den Helden.'));
 A.deepEqual(nach.rival,[1,0]);A.match(nach.chips,/Sieg gegen Cassian Vorel/);A.equal(nach.opts[0].c.skill,'Einblick');A.equal(nach.opts[0].c.dc,10);A.equal(nach.opts[1].c,null);
 // Mechanik bleibt beim Spiel
 A.equal(nach.loc,'arkanum');A.equal(nach.hp,nach.max);A.equal(nach.mana,nach.maxMana);A.equal(nach.kampf,false);A.equal(nach.quests,0);A.equal(nach.zeit,0);A.match(nach.prompt,/Was für die Geschichte bleibt/);
 // Meldet der Dungeonmaster denselben Sieg im nächsten Zug noch einmal, zählt er nicht doppelt; ein weiterer schon
 const dop=await p.evaluate(async()=>{const w=[];for(let i=0;i<2;i++){antworten.push({narration:'Rook erzählt die Geschichte schon zum dritten Mal, und jedes Mal wird der Frostsplitter ein wenig größer. Cassian hört vom Nachbartisch aus zu und korrigiert ihn nicht, was fast schon freundlich ist.',options:[{text:'Weiter',check:null}],rivale:{ergebnis:'sieg'}});await dm({kind:'free',say:'Ich höre zu.',text:'Ich höre zu.'});w.push(S.rival.w)}return w});
 A.deepEqual(dop,[1,2]);
 // Niederlage: aufgeben zählt
 A.deepEqual(await p.evaluate(()=>{neu();const k=dm;dm=()=>{};startCombat([{name:S.rival.name,tier:'normal',level:1}]);surrender();startCombat([{name:'Illusionist',tier:'normal',level:1}]);surrender();dm=k;return[S.rival.w,S.rival.l]}),[0,1]);
 // 3: Schlafen per Option
 A.deepEqual(await p.evaluate(()=>['Ich lege mich schlafen, damit ich morgen wach bin.','Ich gehe mit meinem Haus zum Schlafsaal und lege mich hin.','Ich gehe ins Bett.','Ich lege mich erst einmal schlafen.','Ich gehe zum Schlafsaal.','Ich lege mich hinter die Kiste.','Ich tue so, als ob ich schlafe.','Ich lese noch, bevor ich schlafen gehe.','Ich frage, wo ich schlafen kann.','Ich warte bis zum Morgen.','Ich lasse die Wache schlafen.'].map(t=>sleepIntent({kind:'option',text:t,say:t}))),[true,true,true,true,false,false,false,false,false,false,false]);
 await p.evaluate(()=>{neu();S.min=1300;S.time=2;S.safe=true;S.scene.ort='Schlafsaal des Hauses Nachtspiegel';return waehle('Ich lege mich schlafen, damit ich morgen wach bin.')});await p.waitForFunction(()=>S.day===2,null,{timeout:15000});await ruhe();
 A.ok(await p.evaluate(()=>prompts.some(x=>/NACHTRUHE \(verbindlich\)/.test(x))));
 // 4: Zusagen
 A.deepEqual(await p.evaluate(()=>['Ich nehme die Wette an und gehe mit dem Haus zum Schlafsaal.','Ich nehme die Herausforderung an.','Ich nehme deinen Vorschlag gerne an','Ich schlage in die Wette ein.','Ich nehme die Wette nicht an.','Ich nehme Elin an die Hand.','Ich nehme das Geld an mich.','Ich gehe weiter.'].map(t=>questOk({kind:'option',text:t,say:t}))),[true,true,true,true,false,false,false,false]);
 // 5: Zauber als Option
 const z=await p.evaluate(async()=>{const r={};const lauf=async(t,mana)=>{neu();S.npcs['Joran Funke']={role:'',rel:0,notes:[]};H().mana=mana;await waehle(t);await new Promise(r=>{const f=()=>U.busy?setTimeout(f,30):r();setTimeout(f,60)});return[mana-H().mana,prompts.length,(S.log.filter(x=>x.who==='you').pop()||{}).text]};
  r.blick=await lauf('Ich wirke Wahrer Blick auf die Tafel.',10);r.frost=await lauf('Ich wirke Frostsplitter auf das Schloss.',10);r.leer=await lauf('Ich wirke Wahrer Blick auf die Tafel.',1);r.name=await lauf('Ich wirke gelassen und nicke Joran Funke zu.',10);r.rede=await lauf('Ich frage nach dem Wahren Blick.',10);return r});
 A.deepEqual(z.blick,[2,1,'Ich wirke Wahrer Blick auf die Tafel.']);A.equal(z.frost[0],2);A.equal(z.frost[1],1);A.deepEqual(z.leer.slice(0,2),[0,0]);A.equal(z.name[0],0);A.equal(z.rede[0],0);
 // 6: Beim Warten steht die neue Szene unter der Kopfleiste, auch wenn gerade ein Fenster zuging
 const sicht=await p.evaluate(async()=>{neu();S.min=560;S.time=0;for(let i=0;i<14;i++)S.log.push({who:'dm',text:('Ein langer Absatz über den Turm und seine Treppen. '.repeat(12)),chips:[]});render();window.scrollTo(0,300);let los;window.halt=new Promise(r=>los=r);document.querySelector('[data-a=lessonPick]').click();await new Promise(r=>setTimeout(r,300));document.querySelector('[data-a=lesson][data-v=geist]').click();await new Promise(r=>setTimeout(r,900));
  const kopf=document.querySelector('header').getBoundingClientRect().bottom,du=[...document.querySelectorAll('.story .ent.you')].pop().getBoundingClientRect().top,live=document.querySelector('.ent.dm.live').getBoundingClientRect().top;los();window.halt=null;return{kopf,du,live,h:innerHeight}});
 A.ok(sicht.du>=sicht.kopf-1&&sicht.du<sicht.h/2,JSON.stringify(sicht));A.ok(sicht.live>sicht.kopf&&sicht.live<sicht.h-150,JSON.stringify(sicht));await ruhe();
 A.deepEqual(err,[]);console.log('PASS Kampfabschluss und Optionen '+name);
}finally{await b.close()}}})().catch(e=>{console.error(e);process.exit(1)});
