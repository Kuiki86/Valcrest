'use strict';
// Quest-Gegenstände und Siegelsteine (Entscheidung 235): eigener Untertab, gehen nie verloren; aus der Stadt nur mit Siegelstein, ausgestellt von Rektorin oder König; der Erzähler kennt die Regeln.
const A=require('node:assert/strict'),pw=require('playwright'),fs=require('node:fs');
const url=(process.env.VC_URL||'http://127.0.0.1:8765/')+'index.html',out='test-results/siegelsteine/';fs.mkdirSync(out,{recursive:true});
(async()=>{for(const name of (process.env.VC_ENGINES||'chromium,webkit').split(',').filter(Boolean)){const b=await pw[name].launch({headless:true});try{
 const p=await (await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block'})).newPage(),err=[];p.on('pageerror',e=>err.push(e.message));
 await p.route(u=>u.hostname!=='127.0.0.1',r=>r.abort());
 await p.addInitScript(()=>{window.antworten=[];window.prompts=[];window.text='Der Wind dreht, und irgendwo klappert ein Laden, den niemand geschlossen hat. Die Leute gehen schneller, ohne zu wissen, warum, und der Himmel über den Dächern wird langsam grau.';window.claude={use:async k=>k==='sample'?async t=>{prompts.push(t);return{text:JSON.stringify(antworten.shift()||{narration:text,options:[{text:'Weiter',check:null},{text:'Ich sehe mich um',check:null}]})}}:null}});
 await p.goto(url);await p.waitForFunction(()=>typeof U!=='undefined'&&!U.loading&&!U.busy);
 await p.evaluate(()=>{window.__noPlay=1;tutOpen=()=>{};recapOpen=()=>{};hausOpen=()=>{};
  window.neu=(loc='arkanum',ort='Rektorat')=>{const k=dm;dm=()=>{};newGame({name:'Tarin',gender:'m',origin:'novize',mature:false,look:1,st:{...ORIG.novize.rec},skills:[]});dm=k;closeModal();S.prolog={phase:'main'};S.opts=[];S.log=S.log.filter(x=>x.who!=='dm');antworten.length=0;prompts.length=0;S.loc=loc;S.min=600;S.present=[];S.scene={loc,ort,anw:[],lage:'ruhig',t:1}};
  window.fertig=()=>new Promise(r=>{const f=()=>U.busy?setTimeout(f,30):r();setTimeout(f,120)});
  window.waehle=async(t,j)=>{if(j)antworten.push({narration:text,options:[],...j});U.view='story';S.opts=[{t,c:null,lock:null}];render();document.querySelector('[data-a=opt]').click();await fertig()};
  window.stein=(anwesend,o={},loc)=>waehle('Ich bitte um einen Siegelstein.',{anwesend,siegelstein:{ziel:'Niewinter',transport:'Schiff',...o}});
  window.steine=()=>(S.dinge||[]).filter(x=>x.art==='stein').map(x=>[x.ziel,x.tr,x.von,x.st])});
 // 1: Wer ausstellen darf
 const M='Rektorin Maelis Sternwart';
 const aus=await p.evaluate(async M=>{const f=async(loc,anw,o)=>{neu(loc);await stein(anw,o);return steine()};return{maelis:await f('arkanum',[M]),koenig:await f('kronhuegel',['König Theoderan III.'],{ziel:'Drachenfels',transport:'kutsche'}),abwesend:await f('arkanum',['Magister Hale']),hafen:await f('hafen',[M]),koenigin:await f('kronhuegel',['Königin Isolde']),stadt:await f('arkanum',[M],{ziel:'Hafen & Markt'}),ohne:await f('arkanum',[M],{transport:'Kanone'})}},M);
 // The portal is still being built in the first volume: no stone for it, the narrator knows, an old one becomes the airship
 A.deepEqual(await p.evaluate(async M=>{neu('arkanum');await stein([M],{transport:'Portal'});const r=[questDinge().length,/noch im Bau/.test(grenzeDM()),/\|Portal/.test(grenzeDM())];questDinge().push({id:'alt',art:'stein',n:'x',ziel:'Drachenfels',tr:'Portal',st:'offen'});r.push(steineOffen()[0].tr);S.dinge=[];const a=STY().arc,alt={...a};S.meta4={akt4:1};a.n=1;a.act=0;a.done=[];await stein([M],{transport:'Portal'});r.push(steineOffen()[0]?.tr,/noch im Bau/.test(grenzeDM()));Object.assign(a,alt);return r},M),[0,true,false,'Luftschiff','Portal',false]);
 A.deepEqual(aus,{maelis:[['Niewinter','Schiff',M,'offen']],koenig:[['Drachenfels','Kutsche','König Theoderan III.','offen']],abwesend:[],hafen:[],koenigin:[],stadt:[],ohne:[]});
 // 2: Der Erzähler kennt die Regeln
 const pr=await p.evaluate(async M=>{neu();await waehle('Ich breche nach Niewinter auf.');const ohne=prompts.at(-1),loc=S.loc;await stein([M]);await waehle('Ich sehe mich um.');const mit=prompts.at(-1);return{ohne,mit,loc}},M);
 A.equal(pr.loc,'arkanum');A.match(pr.ohne,/STADTGRENZE \(verbindlich\).*nur mit einem Siegelstein.*Rektorin Maelis Sternwart.*König Theoderan III\..*Der Held hat keinen/);A.match(pr.ohne,/"siegelstein":\{"ziel"/);A.match(pr.mit,/Der Held hat: Niewinter \(Schiff, von Rektorin Maelis Sternwart\)/);
 const zuFuss=await p.evaluate(async()=>{neu();await waehle('Ich gehe zu Fuß aus der Stadt.',{loc:'fern',szene:{ort:'Straße nach Niewinter',anwesend:[],lage:''}});return[S.loc,S.scene.ort,S.log.at(-1).chips.map(c=>c[0]).filter(c=>/Stadtgrenze/.test(c)).length]});
 A.equal(zuFuss[0],'arkanum');A.doesNotMatch(zuFuss[1],/Niewinter/);A.equal(zuFuss[2],1);
 // 3: Hinreise, unterwegs, Ankunft, Heimreise
 const re=await p.evaluate(async M=>{neu();await stein([M]);const r={},sicht=()=>{U.view='story';render();return[...document.querySelectorAll('[data-a]')].map(x=>x.dataset.a)};
  await waehle('Ich frage, ob ich nach Niewinter reisen darf.');r.frage=S.loc;
  const t0=S.day*1440+S.min;await waehle('Ich breche nach Niewinter auf.',{szene:{ort:'Deck der Zuversicht',anwesend:[],lage:''},loc:'hafen'});r.los=[S.loc,DIST[S.loc].n,S.reise.da,steine()[0][3],S.scene.ort,(S.day*1440+S.min-t0)>=480];r.pLos=prompts.at(-1);const a=sicht();r.knoepfe=['shop','lessonPick','duel','home','board','spellcraftWorkshopVisit'].filter(x=>a.includes(x));r.heimknopf=a.includes('reiseHeim');
  await waehle('Ich gehe zurück an Deck.',{loc:'hafen'});r.bleibt=S.loc;
  await waehle('Ich gehe an Land.',{szene:{ort:'Eistreppe von Niewinter',anwesend:[],lage:''}});r.da=[S.reise?.da,DIST[S.loc].n];await waehle('Ich sehe mich um.');r.pDa=prompts.at(-1);
  for(const v of ['map','inv','spells','craft','hero','story']){U.view=v;render()}U.view='story';
  await waehle('Ich reise zurück nach Valcrest.');r.heim=[S.loc,S.reise,steine()[0][3]];r.pHeim=prompts.at(-1);await waehle('Ich breche nach Niewinter auf.');r.nochmal=S.loc;r.liste=Object.keys(DIST).includes('fern');return r},M);
 A.equal(re.frage,'arkanum');A.deepEqual(re.los,['fern','Unterwegs nach Niewinter',false,'unterwegs','Deck der Zuversicht',true]);A.match(re.pLos,/AUFBRUCH MIT SIEGELSTEIN.*mit dem Schiff nach Niewinter/);A.deepEqual(re.knoepfe,[]);A.equal(re.heimknopf,true);A.equal(re.bleibt,'fern');A.deepEqual(re.da,[true,'Niewinter']);A.match(re.pDa,/REISE \(verbindlich\).*in Niewinter/);A.doesNotMatch(re.pDa,/ORTSREGEL|STADTGRENZE/);
 A.deepEqual(re.heim,['hafen',null,'benutzt']);A.match(re.pHeim,/HEIMREISE \(verbindlich\)/);A.equal(re.nochmal,'hafen');A.equal(re.liste,false);
 // 4: Wendepunkte der Seereise zählen nur unterwegs
 const w=await p.evaluate(async M=>{neu();const st=STY().arc;st.act=1;st.done=['n2a','n2b'];const pr=arcPrompt();await waehle('Ich warte.',{wendepunkt:'n2c'});const stadt=st.done.includes('n2c');await stein([M]);await waehle('Ich breche nach Niewinter auf.');await waehle('Ich warte.',{wendepunkt:'n2c'});return[/zuerst einen Siegelstein \(Ziel Niewinter, Transport Schiff\)/.test(pr),stadt,st.done.includes('n2c')]},M);
 A.deepEqual(w,[true,false,true]);
 // 5: Quest-Gegenstände: kein Platz nötig, kein doppelter, Abgabe bleibt sichtbar, auch nach einem Kampf gefunden; Verlust beim Kampf und Neuladen ändern nichts
 const d=await p.evaluate(async()=>{neu();await waehle('Ich sehe mich um.',{questding:{name:'Halbe Kreide',text:'Bricht Siegel auf.',quest:'q1'}});await waehle('Ich sehe mich um.',{questding:[{name:'halbe kreide',text:'Neu beschrieben.'},{name:'Brief der Kartografen',text:'Verbrennt das Buch.'}]});await waehle('Ich gebe den Brief ab.',{questding:{name:'Brief der Kartografen',abgegeben:true}});await waehle('Ich warte.');const pr=prompts.at(-1);
  startCombat([{name:'Türsteher',tier:'normal',element:'phys',level:1}]);for(const e of S.combat.en)e.hp=0;antworten.push({narration:text,options:[],questding:{name:'Knopf mit Kreis',text:'Von der Uniform.'},siegelstein:{ziel:'Niewinter',transport:'Schiff'}});endCheck();await fertig();
  const it=makeItem('exp_tuer',0);S.inv.items.push(it);autoPlace(it);const alt=JSON.parse(JSON.stringify(S));S=alt;migrate();U.sel=it.uid;const k=a=>{const b=document.createElement('button');b.dataset.a=a;document.body.append(b);b.click();b.remove()};k('trash');U.sel=it.uid;k('drop');U.sel=null;
  return{l:S.dinge.map(x=>[x.n,x.d,!!x.ab]),pr,tuer:S.inv.items.some(i=>i.def==='exp_tuer')}});
 A.deepEqual(d.l,[['Halbe Kreide','Neu beschrieben.',false],['Brief der Kartografen','Verbrennt das Buch.',true],['Knopf mit Kreis','Von der Uniform.',false]]);A.match(d.pr,/QUEST-GEGENSTÄNDE: Der Held hat sicher bei sich: Halbe Kreide \(Neu beschrieben\.\)\. Sie gehen nie verloren/);A.equal(d.tuer,true);
 // 6: Untertab und Fenster in beiden Kleidern
 for(const kleid of ['alt','fein']){
  await p.evaluate(async([M,k])=>{if(typeof kleidSetze==='function')kleidSetze(k==='fein');neu();for(const [n,t] of [['Halbe Kreide','Die andere Hälfte behält die Akademie.'],['Brief der Kartografen','Verbrennt das Buch.']])dingGeben({name:n,text:t},[]);siegelGeben({ziel:'Niewinter',transport:'Schiff'},[],new Set([M]));U.vcInvFold={quest:true};U.view='inv';render()},[M,kleid]);await p.waitForTimeout(500);
  const f=p.locator('details[data-vc-fold=quest]');A.match(await f.locator('summary').innerText(),/Quest-Gegenstände\s*3/i);await f.scrollIntoViewIfNeeded();await p.evaluate(()=>scrollBy(0,250));await p.waitForTimeout(250);await p.screenshot({path:out+name+'-'+kleid+'-tab.png'});
  await f.locator('button',{hasText:'Siegelstein nach Niewinter'}).click();const t=await p.locator('#modal').innerText();A.match(t,/Ziel: Niewinter/);A.match(t,/Transport: Schiff/);A.match(t,/Ausgestellt von: Rektorin Maelis Sternwart/);await p.waitForTimeout(350);await p.screenshot({path:out+name+'-'+kleid+'-stein.png'});A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 }
 await p.locator('#modal [data-a=reiseLos]').click();await p.evaluate(()=>fertig());A.deepEqual(await p.evaluate(()=>[S.loc,S.log.filter(l=>l.who==='you').pop().text]),['fern','Ich breche mit dem Schiff nach Niewinter auf.']);await p.waitForTimeout(400);await p.screenshot({path:out+name+'-unterwegs.png'});
 // 7: Verkaufen, während der Erzähler schreibt, verwirft seine Antwort nicht mehr
 const v=await p.evaluate(async()=>{neu('gildenring','Markt');S.inv.items=S.inv.items.filter(i=>i.base);const it=makeItem('langschwert',0);S.inv.items.push(it);U.sel=it.uid;const alt=dmSample;let los;dmSample=async()=>{await new Promise(r=>los=r);return{j:{narration:'Ankunft.',options:[{text:'Weiter',check:null}]}}};
  const knopf=()=>{U.sel=it.uid;const b=document.createElement('button');b.dataset.a='sell';document.body.append(b);b.click();b.remove()},da=()=>S.inv.items.includes(it);
  dm({kind:'free',text:'Ich warte.',say:'Ich warte.'});while(!los)await new Promise(r=>setTimeout(r,20));knopf();const waehrend=da();los();await fertig();dmSample=alt;const l=S.log.filter(x=>x.who==='dm').at(-1),txt=l.text,err=l.err||'';knopf();return{waehrend,txt,err,danach:da()}});
 A.deepEqual(v,{waehrend:true,txt:'Ankunft.',err:'',danach:false});
 // 8: Legendäre Belohnung zeigt vor der Wahl, was die Stücke können
 const w8=await p.evaluate(()=>{S.rc11Pend=[{k:'probe',o:['IX-B23','IX-C21']}];const vor=S.inv.items.length;modal(rc11PickModal());return[[...document.querySelectorAll('#modal [data-a=rc11Pick]')].map(b=>b.querySelectorAll('.small').length>0),S.inv.items.length===vor]});
 A.deepEqual(w8,[[true,true],true]);await p.waitForTimeout(300);await p.screenshot({path:out+name+'-belohnung.png'});
 A.deepEqual(err,[]);console.log('PASS Siegelsteine '+name);
}finally{await b.close()}}})().catch(e=>{console.error(e);process.exit(1)});
