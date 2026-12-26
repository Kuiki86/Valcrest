'use strict';
// AI Horde als Anbieter des Szenenmodells: Modellauswahl nach Worker-Freigabe, Warteschlange, Zeitlimit, Abbruch,
// keine Kosten, unveränderte feste Grenzen. Das Netz ist nachgestellt, nichts geht hinaus.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const app=f=>fs.readFileSync(path.join(__dirname,'..','data','app',f),'utf8');
const src=app('05-orte-darstellung.js'),a=src.indexOf('/*FSK18*/');
const store={},toasts=[],net=[],form={},orq=[];let html='',workers=[],stats=[],script=[],post=null,down=false;
const W=(name,o={})=>({type:'text',online:true,maintenance_mode:false,flagged:false,nsfw:true,trusted:true,accepts_chat_jobs:true,performance:(o.sp||30)+' tokens per second',models:[name],chat:{features:o.eff===false?[]:['reasoning_effort'],limits:{max_length:o.len||4096,max_context_length:o.ctx||16384}},...o.w});
const json=(j,st=200)=>({ok:st<300,status:st,json:async()=>j});
const wait=(u,o)=>new Promise((_,no)=>o.signal&&o.signal.addEventListener('abort',()=>no(new Error('abort'))));
const ctx={setTimeout:(f,ms)=>setTimeout(f,ms===3000?1:ms),clearTimeout,AbortController,Promise,encodeURIComponent,
 localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)}},document:{getElementById:id=>form[id]||null},U:{},toast:m=>toasts.push(m),esc:s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),
 render(){},save(){},modal(h){html=h},closeModal(){},advMin(){},dm(){},bodyG:()=>'m',H:()=>({name:'Aldo'}),devIsHero:()=>ctx.S.hero.name==='admin_dev',stageOf:v=>v.rom?'Romanze':'Freund',DIST:{hafen:{n:'Hafen'}},
 dmxCfg:()=>null,dmxReq:async(c,p,b)=>{orq.push(b);return json({})},VSQ:{npc:{fips:['Fips','Läufer (Kind)']}},
 S:{hero:{name:'Aldo'},mature:true,loc:'hafen',min:1300,log:[],memory:['Mira rettete den Helden am Kai.','Fips stahl Mira einen Apfel.','Ein Sturm zog auf.'],npcs:{Mira:{rel:60,rom:1,role:'Schankwirtin',note:'spöttisch, warmherzig'}},scene:{anw:[{wer:'Mira'}]},combat:null},
 fetch:async(u,o={})=>{net.push({u,o});if(down)throw new Error('offline');u=u.replace('https://aihorde.net/api/v2/','');
  if(u.startsWith('workers'))return json(workers);if(u.startsWith('status/models'))return json(stats);
  if(o.method==='DELETE')return json({});if(u==='generate/chat/async')return post?post(o):json({id:'job-1',kudos:0},202);
  const s=script.length>1?script.shift():script[0];return s==='hang'?wait(u,o):typeof s==='function'?s():json(s)}};
vm.createContext(ctx);
vm.runInContext(src.slice(a)+';globalThis.api={fskReady,fskStart,fskCall,fskModal,fskReadForm,fskRetry,fskToDm,fskBar,fskOwns,fskhModelsOf,fskhPlan,fskhFree,fskhLoad,fskCancel,fskWaitBar,fskLabel,fskOutBad,fskMessages,fskhBenchRun,fskhWait,FSK_SPLIT};',ctx);
const api=ctx.api,cfg=x=>{store['valcrest-fsk18']=JSON.stringify({on:true,age:true,prov:'horde',...x})},get=()=>JSON.parse(store['valcrest-fsk18']);
const done=(t,o={})=>({done:true,faulted:false,generations:[{message:{content:t},finish_reason:'stop',model:'k/RPBizkit-Gemma4-v2-26B',state:'ok',...o}]});
const reset=()=>{ctx.U={};ctx.S.log=[];delete ctx.S.fskOpen;toasts.length=net.length=orq.length=0;post=null;down=false};
const jobs=()=>net.filter(x=>x.u.endsWith('chat/async')),dels=()=>net.filter(x=>x.o.method==='DELETE');
(async()=>{
 // Aus ist aus: ohne Einschalten, Volljährigkeit oder reifen Modus keine Szene. Anonym braucht es keinen Schlüssel.
 store['valcrest-fsk18']='{}';assert.equal(api.fskReady(),false);cfg({age:false});assert.equal(api.fskReady(),false);cfg({});assert.equal(api.fskReady(),true);
 ctx.S.mature=false;assert.equal(api.fskReady(),false);ctx.S.mature=true;
 // Nutzbar nur: Worker erlaubt Erwachseneninhalte, ist an, geprüft und nimmt Chat-Aufträge. Das Etikett des Modells genügt nicht.
 workers=[W('k/RPBizkit-Gemma4-v2-26B'),W('k/gemma-4-31B-it-heretic',{w:{nsfw:false}}),W('k/Cydonia-24B',{w:{maintenance_mode:true}}),W('k/Skyfall-31B',{w:{accepts_chat_jobs:false}}),W('k/Celeste-12B',{w:{trusted:false}}),W('k/Magnum-12B',{len:2048,ctx:12288}),W('k/L3-8B-Stheno',{len:512,ctx:8192}),W('k/Qwen-0.6B',{ctx:8192})];
 stats=[{name:'k/Magnum-12B',eta:20}];
 let l=api.fskhModelsOf(workers,stats);assert.deepEqual([...l.map(x=>x.name)],['k/RPBizkit-Gemma4-v2-26B','k/Magnum-12B','k/Qwen-0.6B','k/L3-8B-Stheno']);
 assert.deepEqual([...api.fskhModelsOf([W('x/Foo-24B-heretic')],[])[0].tags],['Heretic','Uncensored']);
 // Länge: Modellgrenze, Einstellung und freies Kontingent begrenzen; volle Warteschlange kostet Rang.
 assert.equal(api.fskhFree(30),4096);assert.equal(api.fskhFree(400),512);cfg({});
 assert.equal(api.fskhPlan(l,3200,3000).tokens,3200);cfg({hlen:1024});assert.equal(api.fskhPlan(l,3200,3000).tokens,1024);cfg({hmodel:'k/Magnum-12B'});assert.equal(api.fskhPlan(l,3200,3000).tokens,2048);
 assert.equal(api.fskhModelsOf(workers,[{name:'k/RPBizkit-Gemma4-v2-26B',eta:400}])[0].name,'k/Magnum-12B');
 cfg({});assert.deepEqual([...api.fskhPlan(l,2400,3000,'k/Magnum-12B').pick.map(x=>x.name)],['k/Magnum-12B'],'laufende Szene bleibt bei ihrem Modell');
 assert.throws(()=>api.fskhPlan([],2400,3000),e=>/kein passendes Modell/.test(e.message));cfg({hmodel:'weg'});{const n=ctx.S.hero.name;ctx.S.hero.name='admin_dev';assert.throws(()=>api.fskhPlan(l,2400,3000),e=>/nicht angeboten/.test(e.message));ctx.S.hero.name='Aldo';assert.ok(api.fskhPlan(l,2400,3000).pick.length,'ohne sichtbare Auswahl springt die Automatik ein');ctx.S.hero.name=n}
 // Ganzer Ablauf: anonym, Warteschlange, Szene, saubere Zusammenfassung; nichts geht an OpenRouter.
 cfg({});reset();script=[{done:false,queue_position:3,wait_time:12},{done:false,processing:1},done('Szene.\n'+api.FSK_SPLIT+'\nEin schöner Abend.')];
 let p=api.fskStart('Mira','am Kamin');assert.equal(ctx.U.busy,true);assert.match(api.fskWaitBar(),/data-a="fskCancel"/);await p;
 let e=ctx.S.log.at(-1);assert.equal(e.who,'fsk');assert.equal(e.text,'Szene.');assert.match(e.warn,/RPBizkit/);assert.equal(ctx.S.fskOpen.sum,'Ein schöner Abend.');assert.equal(ctx.U.busy,false);assert.equal(ctx.U.fskRun,null);assert.equal(orq.length,0);assert.equal(dels().length,0);
 const job=jobs()[0],b=JSON.parse(job.o.body);assert.equal(job.o.headers.apikey,'0000000000');assert.equal(b.horde.trusted_workers,true);assert.equal(b.horde.context_fit,'grow','Grenzen im Prompt werden nie weggekürzt');assert.equal(b.reasoning_effort,'none');
 const sys=b.messages[0].content,usr=b.messages[1].content;for(const x of [/18 oder älter/,/einvernehmlich/,/Keine Minderjährigen/,/Entscheidungen des Helden trifft nur der Spieler/])assert.match(sys,x);
 assert.match(usr,/Rolle: Schankwirtin/);assert.match(usr,/Verhältnis zum Helden: Romanze/);assert.match(usr,/spöttisch/);assert.match(usr,/rettete den Helden/);assert.doesNotMatch(usr,/Fips|Sturm/,'nur passende Erinnerungen, keine mit Kindern');assert.match(usr,/festen Grenzen gelten weiter/);
 // Fortsetzung: Der eigene Horde-Schlüssel geht mit, ein alter OpenRouter-Key nie.
 cfg({key:'sk-or-x',hkey:'hordeSchluessel1'});script=[done('Weiter.')];await api.fskStart('Mira','');assert.equal(jobs().at(-1).o.headers.apikey,'hordeSchluessel1');assert.doesNotMatch(JSON.stringify(net),/sk-or-x/);
 // Fehler: Meldung, Protokoll sauber, kein zweiter Versuch, kein stiller Wechsel zu OpenRouter, Spiel bleibt bedienbar.
 const fail=async(rx,o={})=>{await api.fskStart('Mira','');assert.match(ctx.U.fskFail.msg,rx);assert.match(api.fskBar(),/fskRetry.*fskToDm/);assert.equal(ctx.S.log.length,0);assert.equal(ctx.U.busy,false);assert.equal(ctx.U.fskRun,null);assert.equal(ctx.S.fskOpen,undefined);assert.equal(orq.length,0);assert.ok(jobs().length<=1);assert.equal(dels().length,o.del||0)};
 cfg({key:'sk-or-x'});
 for(const[rc,st,rx]of[['CorruptPrompt',400,/abgelehnt/],['TimeoutIP',403,/vorübergehend/],['KudosUpfront',403,/zu voll/],['TooManyPrompts',429,/überlastet/],['InvalidAPIKey',401,/Schlüssel nicht/],['',500,/Fehler \(500\)/]]){reset();post=()=>json({rc,message:'x'},st);await fail(rx)}
 reset();down=true;await fail(/Keine Verbindung/);
 reset();{const w=workers;workers=[];await fail(/kein passendes Modell/);workers=w}
 reset();script=[{done:true,faulted:true,generations:[]}];await fail(/nicht fertig/);
 reset();script=[{done:false,is_possible:false,processing:0}];await fail(/kein passender Rechner/,{del:1});
 reset();script=[done('x',{state:'censored'})];await fail(/verworfen/);reset();script=[done('')];await fail(/leer geantwortet/);
 reset();script=[()=>json({},404)];await fail(/abgelaufen/);
 // Feste Grenze auch beim Ergebnis; harmlose Wörter lösen sie nicht aus.
 for(const t of ['Sie ist sechzehn Jahre alt.','Ein 15-jähriges Wesen.','Fips sieht zu.']){reset();script=[done(t)];await fail(/feste Grenze/)}
 for(const t of ['Mira ist 32 Jahre alt.','Vor zehn Jahren kam sie her.','Ein kleiner Kuss am Hafen.'])assert.equal(api.fskOutBad(t),false,t);
 // Der Körper der Hauptfigur steht fest: in der Anweisung, bei den Figuren und am Ende, auch wenn eine Frau eine Frau trifft.
 const altG=ctx.bodyG,letzte=()=>JSON.parse(jobs().at(-1).o.body).messages;ctx.bodyG=()=>'w';reset();script=[done('Ein Kuss.')];await api.fskStart('Mira','');
 {const m=letzte();assert.match(m[0].content,/aus Sicht der Heldin/);assert.match(m[0].content,/eine Frau mit weiblichem Körper/);assert.match(m[0].content,/Zwei Frauen, zwei Männer/);assert.match(m[1].content,/^Heldin \(„du“\): .*Frau, weiblicher Körper/);assert.ok(m[1].content.lastIndexOf('weiblichem Körper')>m[1].content.indexOf('Schreibe jetzt die Szene'));assert.doesNotMatch(m[0].content+m[1].content,/„Du“ bist in dieser Szene ein Mann/)}
 script=[done('Weiter.')];await api.fskStart('Mira','');assert.match(letzte().at(-1).content,/weiblichem Körper/,'auch beim Fortsetzen');
 // Falscher Körper: genau ein neuer Versuch mit Hinweis, danach eine ehrliche Meldung.
 reset();script=[done('Sie berührt dein hartes Glied.'),done('Sie küsst dich.')];await api.fskStart('Mira','');assert.equal(jobs().length,2);assert.match(letzte().at(-1).content,/falschen Körper/);assert.equal(ctx.S.log.at(-1).text,'Sie küsst dich.');
 reset();script=[done('Sie berührt deinen Penis.')];await api.fskStart('Mira','');assert.equal(jobs().length,2);assert.match(ctx.U.fskFail.msg,/falschen Körper/);assert.equal(ctx.S.log.length,0);
 reset();script=[done('Deine Glieder werden schwer, seine Männlichkeit bleibt seine Sache.')];await api.fskStart('Mira','');assert.equal(jobs().length,1,'Arme und Beine sind kein Fehler');
 ctx.bodyG=()=>'m';reset();script=[done('Er streicht über deine Brüste.'),done('Er küsst dich.')];await api.fskStart('Mira','');assert.equal(jobs().length,2);assert.match(letzte()[1].content,/^Held \(„du“\): .*Mann, männlicher Körper/);
 // Fremde Schriftzeichen: einzelne fallen weg, viele führen zu einem neuen Versuch.
 reset();script=[done('Ihre Haut ist 温暖 warm。 Schön, süß, „nah“ – ja …')];await api.fskStart('Mira','');assert.equal(jobs().length,1);assert.equal(ctx.S.log.at(-1).text,'Ihre Haut ist warm Schön, süß, „nah“ – ja …');
 reset();script=[done('她轻轻地吻了你的嘴唇然后微笑着看着你'),done('Sie lächelt.')];await api.fskStart('Mira','');assert.equal(jobs().length,2);assert.equal(ctx.S.log.at(-1).text,'Sie lächelt.');ctx.bodyG=altG;
 // Abbrechen und Zeitlimit löschen den Auftrag bei der Horde.
 reset();script=['hang'];p=api.fskStart('Mira','');await new Promise(r=>setTimeout(r,20));api.fskCancel();await p;assert.match(ctx.U.fskFail.msg,/Abgebrochen/);assert.equal(dels().length,1);assert.equal(ctx.U.busy,false);assert.equal(ctx.S.log.length,0);
 reset();script=['hang'];p=api.fskStart('Mira','');await new Promise(r=>setTimeout(r,20));ctx.U.fskRun.ctl.abort();await p;assert.match(ctx.U.fskFail.msg,/innerhalb von 5 Minuten/);assert.equal(dels().length,1);
 // Nach einem Fehlschlag bleibt der Text beim 18+-Erzähler; „Erneut versuchen“ sendet denselben Wunsch, sonst übernimmt der Spielleiter.
 reset();down=true;await api.fskStart('Mira','am Kamin');assert.equal(api.fskOwns(),'Mira');down=false;script=[done('Klappt.')];await api.fskRetry();assert.equal(ctx.S.log.at(-1).text,'Klappt.');assert.match(JSON.parse(jobs().at(-1).o.body).messages[1].content,/am Kamin/);assert.equal(ctx.U.fskFail,null);
 reset();down=true;await api.fskStart('Mira','am Kamin');ctx.dmCalls=[];ctx.dm=a=>ctx.dmCalls.push(a);api.fskToDm();assert.equal(ctx.dmCalls[0].text,'am Kamin');assert.equal(ctx.U.fskFail,null);
 // Kurze Aussetzer der Statusabfrage werden überbrückt.
 reset();let k=0;script=[()=>{if(k++<3)throw new Error('kurz weg');return json(done('Da.'))}];await api.fskStart('Mira','');assert.equal(ctx.S.log.at(-1).text,'Da.');
 // Jugendschutz: keine Anfrage bei Kindern in Szene oder Wunsch.
 reset();await api.fskStart('Mira','mit einem Kind');await api.fskStart('Fips','');ctx.S.scene={anw:[{wer:'Mira'},{wer:'Fips'}]};await api.fskStart('Mira','');assert.equal(net.length,0);ctx.S.scene={anw:[{wer:'Mira'}]};
 // Einstellungen: Anbieterwechsel behält die Angaben des anderen, Datenschutz steht da, Vergleich nur für admin_dev, Namen aus dem Netz sind maskiert.
 workers.push(W('k/<img src=x>-24B-heretic'));reset();Object.assign(form,{fskOn:{checked:true},fskAge:{checked:true},fskIntIn:{value:'3'},fskProbeIn:{value:''},fskTabuIn:{value:'keine Fesseln'}});
 store['valcrest-fsk18']='{}';form.fskHorde=1;await api.fskhLoad();let c=get();assert.equal(c.prov,undefined,'erst Speichern schaltet die Horde ein');assert.match(html,/fremden, freiwilligen Person/);assert.doesNotMatch(html,/<img|fskhBench|fskKeyDel/);assert.match(html,/Der Erzähler ist bereit/);assert.doesNotMatch(html,/fskhModelIn|Magnum|Token/,'Spieler sehen kein Modell');
 Object.assign(form,{fskhModelIn:{value:'k/Magnum-12B'},fskhKeyIn:{value:''},fskhLenIn:{value:'1800'},fskhWaitIn:{value:'120'}});c=api.fskReadForm();assert.equal(c.hmodel,'k/Magnum-12B');assert.equal(c.prov,'horde');assert.equal(c.hlen,1800);assert.equal(api.fskhWait(),120);assert.match(api.fskLabel(),/AI Horde, Magnum-12B/);
 assert.match(api.fskMessages('Mira','')[0].content,/kommt in keiner Szene vor.*keine Fesseln/);form.fskhKeyIn.value='sk-or-falsch-hier';assert.equal(api.fskReadForm(),null,'OpenRouter-Key geht nie an die Horde');form.fskhKeyIn.value='';
 await api.fskhBenchRun();assert.equal(jobs().length,0);ctx.S.hero.name='admin_dev';assert.match(api.fskModal(),/fskhBench/);assert.match(api.fskModal(),/passende Modelle/);assert.match(api.fskModal(),/fskhModelIn/);assert.doesNotMatch(api.fskModal(),/<img/);
 script=[done('Das Feuer knistert, und Mira lacht.')];await api.fskhBenchRun();assert.ok(ctx.U.fskhBench.length>=2);assert.ok(jobs().every(x=>!/erotisch|explizit/i.test(x.o.body)),'Vergleich nutzt eine harmlose Probe');assert.match(ctx.U.fskhBench[0].r,/Wörter/);
 // Eingeschlossen: unterbrochene Szene verschwindet beim Laden.
 assert.match(app('02-speicher-dm.js'),/if\(e\.who==='fsk'&&e\.live\)\{log\.splice\(i,1\)/);
 console.log('AI Horde: Auswahl nach Worker-Freigabe, Warteschlange, Abbruch, Zeitlimit, erneuter Versuch, Fehler ohne Kosten, feste Grenzen');
})().catch(e=>{console.error(e);process.exit(1)});
