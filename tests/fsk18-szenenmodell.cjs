'use strict';
// FSK-18-Szenenmodell und admin_dev-Testaufgaben: Freischaltung, Übergabe, Abgrenzung zum Haupt-DM.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const app=f=>fs.readFileSync(path.join(__dirname,'..','data','app',f),'utf8');
const src=app('05-orte-darstellung.js'),a=src.indexOf('/*FSK18*/');
assert.ok(a>0);
const store={},toasts=[],dms=[],combats=[],requests=[];let reply='Szenentext.\n---ZUSAMMENFASSUNG---\nSie verbrachten die Nacht zusammen.';
const form={};
// Die AI Horde ist nachgestellt: jede Anfrage landet in requests, die Antwort kommt sofort.
const WORKER={type:'text',online:true,nsfw:true,trusted:true,accepts_chat_jobs:true,performance:'30 tokens per second',models:['k/RPBizkit-Gemma4-26B'],chat:{features:[],limits:{max_length:8000,max_context_length:32768}}};
const settle=async()=>{for(let i=0;i<300&&ctx.U.busy;i++)await new Promise(r=>setTimeout(r,1))};
const ctx={setTimeout:(f,ms)=>setTimeout(f,ms===3000?0:ms),clearTimeout,Promise,encodeURIComponent,
 fetch:async(u,o={})=>{const ok=j=>({ok:true,status:200,json:async()=>j});if(/workers/.test(u))return ok([WORKER]);if(/status\/models/.test(u))return ok([]);if(o.method==='DELETE')return ok({});if(/chat\/async/.test(u)){requests.push({b:JSON.parse(o.body)});return ok({id:'j'})}return ok({done:true,generations:[{message:{content:reply},finish_reason:'stop',model:'k/RPBizkit-Gemma4-26B',state:'ok'}]})},
AbortController,localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)}},
 document:{getElementById:id=>form[id]||null},U:{},toast:m=>toasts.push(m),esc:s=>String(s),render(){},save(){},modal(){},closeModal(){},advMin(){},
 dm:x=>dms.push(x),bodyG:()=>'m',H:()=>({name:'admin_dev',level:3,cu:0}),devIsHero:()=>ctx.S.hero.name==='admin_dev',devFund(){},
 nightOpen:()=>true,PH:h=>h,visitVenue:k=>dms.push({venue:k}),pick:l=>l[0],rnd:()=>0,clog(){},
 startCombat:l=>{combats.push(l);ctx.S.combat={}},
 DIST:{hafen:{n:'Hafen & Markt'},gosse:{n:'Die Gosse'}},
 dmxCfg:()=>null,
 VSQ:{npc:{fips:['Fips','Kleiner Läufer der Kupferratten (Kind)'],rika:['Rika Zwirn','Bandenkopf der Kupferratten']}},
 S:{hero:{name:'admin_dev'},mature:false,loc:'hafen',min:1300,log:[],npcs:{Mira:{rel:50},'Mara Krähe':{rel:45,role:'Rivale',note:'Anführerin der Kinderbande vom Fischmarkt'}},scene:{anwesend:[{wer:'Fips',wo:'neben dir'},{wer:'Mira',wo:'am Tresen'}]},combat:null}};
vm.createContext(ctx);
const district=app('01-basis.js').match(/function npcChangeDistrict\(destination\)\{[^}]*\}/);
assert.ok(district,'Bezirkswechsel aus dem Spielcode laden');
vm.runInContext(district[0],ctx);
vm.runInContext(src.slice(a)+';globalThis.api={fskReady,fskRun,devOffers,devPruegel,devBordell,FSK_SPLIT,fskPartners,fskSceneModal,fskMinor,fskWishBad,fskAuto,fskEnd,fskLeave,fskBar,fskReadForm,fskStart,fskWhole,fskOption,fskDetect,fskCfg,fskModal,fskOwns};',ctx);
const api=ctx.api;
(async()=>{
 // Ohne reifen Modus, Volljährigkeit und Key bleibt das Szenenmodell aus; admin_dev sieht die Bordell-Aufgabe gesperrt.
 assert.equal(api.fskReady(),false);
 assert.match(api.devOffers()[0],/disabled/);assert.match(api.devOffers()[1],/Prügeln/);
 store['valcrest-fsk18']=JSON.stringify({on:true,age:true,prov:'horde'});assert.equal(api.fskReady(),false,'reifer Modus nötig');
 ctx.S.mature=true;assert.equal(api.fskReady(),true);assert.doesNotMatch(api.devOffers()[0],/disabled/);
 // Andere Helden bekommen keine Testaufgaben.
 ctx.S.hero={name:'Ayla'};assert.equal(api.devOffers().length,0);ctx.S.hero={name:'admin_dev'};
 // Jugendschutz im Code: Kanon-Kind (Fips) und Kinderbanden-Anführerin erscheinen nicht, Erwachsene schon.
 assert.deepEqual([...api.fskPartners()],['Mira']);
 assert.equal(api.fskMinor('Fips'),true);assert.equal(api.fskMinor('Mara Krähe'),true);assert.equal(api.fskMinor('Mira'),false);
 const m=api.fskSceneModal();assert.match(m,/<select id="fskWho">/);assert.doesNotMatch(m,/Fips|Mara/);assert.doesNotMatch(m,/fskAdult/,'kein Häkchen mehr nötig');
 // Von Hand eingeschleuste Namen und Wünsche mit Kindern werden vor jedem Aufruf blockiert.
 form.fskWish={value:''};
 for(const who of ['Fips','Mara Krähe','Unbekannt']){form.fskWho={value:who};await api.fskRun();assert.equal(requests.length,0,who)}
 form.fskWho={value:'Mira'};
 for(const w of ['Fips soll zuschauen','mit einem Kind','wie eine 16-jährige']){form.fskWish={value:w};await api.fskRun();assert.equal(requests.length,0,w)}
 assert.equal(api.fskWishBad('langsam, mit Kerzenlicht'),false);
 // Keine erwachsene Figur in der Szene: Knopf gesperrt.
 const keep=ctx.S.npcs.Mira;delete ctx.S.npcs.Mira;ctx.S.scene.anwesend=[{wer:'Fips'}];assert.match(api.fskSceneModal(),/keine passende erwachsene Figur/);assert.match(api.fskSceneModal(),/data-a="fskRun" disabled/);
 ctx.S.npcs.Mira=keep;ctx.S.scene.anwesend=[{wer:'Mira'}];
 // Übergabe: Szene als who:'fsk', Haupt-DM bekommt nur die Zusammenfassung.
 form.fskWish={value:''};await api.fskRun();
 assert.equal(requests.length,1);assert.deepEqual(requests[0].b.models,['k/RPBizkit-Gemma4-26B']);
 assert.match(requests[0].b.messages[0].content,/erwachsen/);
 const e=ctx.S.log.at(-1);assert.equal(e.who,'fsk');assert.equal(e.text,'Szenentext.');assert.ok(!e.live);
 // Die Szene bleibt offen, bis der Spieler sie beendet; erst dann erzählt der Haupt-DM weiter.
 assert.equal(dms.length,0);assert.match(api.fskBar(),/data-a="fskMore".*data-a="fskEnd"/);
 api.fskEnd();assert.equal(ctx.S.fskOpen,undefined);assert.equal(api.fskBar(),'');
 const d=dms.at(-1);assert.match(d.text,/Sie verbrachten die Nacht zusammen/);assert.doesNotMatch(d.text,/Szenentext/);
 // Wer früher OpenRouter für die Szenen nutzte: Es geht nichts hinaus, bis er die Einstellungen mit dem Datenschutzhinweis gespeichert hat.
 store['valcrest-fsk18']=JSON.stringify({on:true,age:true,key:'sk-or-alt'});assert.equal(api.fskReady(),false);assert.match(api.fskModal(),/OpenRouter bleibt für den normalen Spielleiter/);assert.match(api.fskModal(),/fskKeyDel/);
 // Freitext: erotische Handlung wird erkannt und an das Szenenmodell übergeben, Alltägliches nicht.
 assert.equal(api.fskDetect('Ich biete ihm einen blowjob im dunklen hinterhof'),true);
 for(const t of ['Ich frage nach dem Preis eines Heiltranks','Ich streichle die Katze','Ich blase die Kerze aus','Ich schlafe in meiner Kammer'])assert.equal(api.fskDetect(t),false,t);
 store['valcrest-fsk18']=JSON.stringify({on:true,age:true,prov:'horde'});ctx.U.busy=false;
 ctx.S.scene={anwesend:[{wer:'Mira',wo:'im Hinterhof'}]};let n=requests.length;
 assert.equal(api.fskAuto('Ich verführe sie im Hinterhof'),true);await settle();
 assert.equal(requests.length,n+1);assert.match(requests.at(-1).b.messages[1].content,/Partnerin oder Partner: Mira/);
 const you=ctx.S.log.filter(e=>e.who==='you').at(-1);assert.equal(you.fsk,1,'Freitext der Szene ist markiert');
 assert.ok(app('02-speicher-dm.js').includes("e.who!=='fsk'&&!e.fsk&&e.text"),'markierter Freitext geht nicht an den Haupt-DM');
 // Kind in der Szene oder im Text: blockiert, nichts geht hinaus (auch nicht an den Haupt-DM).
 ctx.U.busy=false;ctx.S.scene={anwesend:[{wer:'Mira'},{wer:'Fips'}]};n=requests.length;const d0=dms.length;
 assert.equal(api.fskAuto('Ich verführe Mira'),true);assert.equal(requests.length,n);
 ctx.S.scene={anwesend:[{wer:'Mira'}]};assert.equal(api.fskAuto('Ich verführe Fips'),true);assert.equal(requests.length,n);
 // Dasselbe mit dem Feld, das das Spiel wirklich speichert (S.scene.anw mit zst), und mit S.present, Begleiter und minor-Kennzeichen.
 assert.match(app('04-kampf.js'),/S\.scene=\{loc:S\.loc,ort:[^}]*?anw,/,'Spiel speichert die Anwesenden als anw');
 ctx.S.npcs.Tom={rel:60,role:'Bote'};
 for(const x of [{scene:{anw:[{wer:'Mira'},{wer:'Fips'}]}},{scene:{anw:[{wer:'Mira'},{wer:'Tom',zst:'ein Junge, schläfrig'}]}},{scene:{anw:[{wer:'Mira'},{wer:'drei Straßenkinder'}]}},
  {scene:{anw:[{wer:'Mira'}]},present:['Mira','Fips']},{scene:{anw:[{wer:'Mira'}]},comp:{n:'Fips'}}]){
  ctx.U.busy=false;Object.assign(ctx.S,{present:[],comp:null},x);form.fskWho={value:'Mira'};form.fskWish={value:''};
  assert.equal(api.fskAuto('Ich verführe Mira'),true);await api.fskRun();assert.equal(requests.length,n,JSON.stringify(x))}
 Object.assign(ctx.S,{present:[],comp:null});ctx.S.npcs.Tom.minor=1;ctx.S.scene={anw:[{wer:'Tom'}]};assert.equal(api.fskMinor('Tom'),true);assert.ok(!api.fskPartners().includes('Tom'));delete ctx.S.npcs.Tom;
 // Nur Held und erwachsene Figur da: Szene läuft wie bisher.
 ctx.S.scene={anw:[{wer:'admin_dev'},{wer:'Du'},{wer:'Mira',zst:'entspannt'}]};ctx.U.busy=false;
 assert.equal(api.fskAuto('Ich verführe sie'),true);await settle();assert.equal(requests.length,n+1);ctx.U.busy=false;n=requests.length;
 // Kein eindeutiges erwachsenes Gegenüber: Haupt-DM erzählt (abgeblendet).
 ctx.S.scene={anwesend:[]};ctx.S.talk=null;const keepN=ctx.S.npcs.Mira;delete ctx.S.npcs.Mira;assert.equal(api.fskAuto('Ich verführe jemanden'),false);ctx.S.npcs.Mira=keepN;
 // Ohne reifen Modus: nie Übergabe.
 ctx.S.mature=false;assert.equal(api.fskAuto('Ich verführe Mira'),false);ctx.S.mature=true;
 // Erzählweise: Standard bildhaft; Einstellung ändert Anweisung, Länge und Token-Grenze; Grenzen bleiben.
 store['valcrest-fsk18']=JSON.stringify({on:true,age:true,prov:'horde'});ctx.U.busy=false;ctx.S.scene={anwesend:[{wer:'Mira'}]};form.fskWho={value:'Mira'};form.fskWish={value:''};
 await api.fskRun();let sys=requests.at(-1).b.messages[0].content;assert.match(sys,/bildhaft und ausführlich mit allen Sinnen/);assert.match(sys,/600 bis 900/);assert.equal(requests.at(-1).b.max_tokens,2400);assert.match(sys,/Feste Grenzen/);
 store['valcrest-fsk18']=JSON.stringify({on:true,age:true,prov:'horde',int:3});ctx.U.busy=false;await api.fskRun();sys=requests.at(-1).b.messages[0].content;
 assert.match(sys,/sehr explizit und intensiv/);assert.equal(requests.at(-1).b.max_tokens,3200);assert.match(sys,/Alle Beteiligten sind erwachsen/);
 // Die Erzählweise steht auch am Ende der Nutzernachricht, nach der jugendfreien Vorgeschichte; die Grenzen werden dort wiederholt.
 const usr=requests.at(-1).b.messages[1].content;assert.match(sys,/Hauptteil der Szene/);assert.ok(usr.indexOf('sehr explizit')>usr.indexOf('Bisherige Erzählung'));assert.match(usr,/festen Grenzen gelten weiter\.$/);
 store['valcrest-fsk18']=JSON.stringify({on:true,age:true,prov:'horde',int:1});ctx.U.busy=false;await api.fskRun();sys=requests.at(-1).b.messages[0].content;
 assert.doesNotMatch(sys,/Hauptteil der Szene/,'Sinnlich bleibt andeutend');assert.match(sys,/Feste Grenzen/);
 // Fortsetzung: Beliebiger Freitext bleibt beim Szenenmodell, das den bisherigen Szenentext mitbekommt; die Grenzen gelten weiter.
 ctx.U.busy=false;ctx.S.fskOpen=undefined;ctx.S.scene={anwesend:[{wer:'Mira'}]};reply='Teil eins.\n---ZUSAMMENFASSUNG---\nEin Kuss.';await api.fskRun();
 n=requests.length;const dn=dms.length;reply='Teil zwei.\n---ZUSAMMENFASSUNG---\nEin Kuss und mehr.';assert.equal(api.fskAuto('Ich lächle und bleibe bei ihr'),true);await settle();
 assert.equal(requests.length,n+1);assert.equal(dms.length,dn);const ms=requests.at(-1).b.messages;assert.deepEqual([...ms].map(m=>m.role),['system','user','assistant','user']);
 assert.equal(ms[2].content,'Teil eins.');assert.match(ms[3].content,/Als Nächstes: Ich lächle/);assert.match(ms[3].content,/festen Grenzen gelten weiter\.$/);assert.match(ms[0].content,/Feste Grenzen/);
 n=requests.length;for(const t of ['Fips kommt dazu','ein Kind kommt herein']){assert.equal(api.fskAuto(t),true);assert.equal(requests.length,n,t)}
 ctx.S.scene={anwesend:[{wer:'Mira'},{wer:'Fips'}]};assert.equal(api.fskAuto('weiter'),true);await api.fskStart('Mira','');assert.equal(requests.length,n,'Kind in der Szene stoppt die Fortsetzung');ctx.S.scene={anwesend:[{wer:'Mira'}]};
 // Etwas anderes tun: nur die jugendfreie Zusammenfassung bleibt im Gedächtnis.
 ctx.S.memory=[];api.fskLeave();assert.deepEqual([...ctx.S.memory],['Ein Kuss und mehr.']);assert.equal(ctx.S.fskOpen,undefined);assert.equal(api.fskAuto('Ich gehe zum Markt'),false);
 assert.match(app('02-speicher-dm.js'),/if\(S\?\.fskOpen&&typeof fskLeave==='function'\)fskLeave\(\);/);
 // Stilprobe: nur Ton; mit Kindern abgelehnt, auch wenn sie schon gespeichert ist; auf Stufe 1 nicht verwendet; Grenzen stehen danach.
 const cfg=x=>store['valcrest-fsk18']=JSON.stringify({on:true,age:true,prov:'horde',int:3,...x});
 const sysOf=async()=>{ctx.U.busy=false;ctx.S.fskOpen=undefined;await api.fskRun();return requests.at(-1).b.messages[0].content};
 cfg({probe:'Ein Beispielabsatz.'});let sp=await sysOf();assert.match(sp,/«Ein Beispielabsatz\.»/);assert.ok(sp.indexOf('Feste Grenzen')>sp.indexOf('Beispielabsatz'));
 cfg({probe:'Fips schaut zu.'});assert.doesNotMatch(await sysOf(),/STILPROBE/);cfg({probe:'Ein Beispielabsatz.',int:1});assert.doesNotMatch(await sysOf(),/STILPROBE/);
 Object.assign(form,{fskOn:{checked:true},fskAge:{checked:true},fskIntIn:{value:'3'},fskProbeIn:{value:'mit einem Kind'}});assert.equal(api.fskReadForm(),null);form.fskProbeIn.value='Gut.';assert.equal(api.fskReadForm().probe,'Gut.');
 assert.equal(api.fskWhole('Ein ganzer Satz steht hier. Und ein abgeschn'),'Ein ganzer Satz steht hier.');
 ctx.U.busy=false;ctx.S.fskOpen=undefined;
 // Antwortknöpfe: gelungene Verführung und erotische Vorschläge gehen an den 18+-Erzähler, alles andere an den Haupt-DM.
 cfg({});const reset=()=>{ctx.U={};ctx.S.log=[];delete ctx.S.fskOpen;ctx.S.combat=null;ctx.S.present=[];ctx.S.comp=null;ctx.S.talk=null;ctx.S.scene={anwesend:[{wer:'Mira'}]};ctx.S.opts=[{t:'alt'}];n=requests.length};
 const V={t:'Ich ziehe Mira an mich',c:{skill:'Überzeugen',intim:'Mira'}},ja={ok:true,txt:'18'},nein={ok:false,txt:'3'};
 reset();assert.equal(api.fskOption(V,ja),true);await settle();assert.equal(requests.length,n+1);assert.deepEqual([...ctx.S.log.map(e=>e.who)],['you','roll','fsk']);assert.ok(ctx.S.log.slice(0,2).every(e=>e.fsk),'nichts davon geht an den Haupt-DM');
 assert.equal(ctx.S.log.at(-1).ai,'horde');assert.match(ctx.S.log.at(-1).warn,/AI Horde · RPBizkit/);assert.equal(ctx.S.opts.length,0,'alte Knöpfe des Haupt-DM sind weg');assert.equal(api.fskOwns(),'Mira');
 reset();assert.equal(api.fskOption(V,nein),false,'Abfuhr erzählt der Haupt-DM');assert.equal(api.fskOption({t:'Ich bestelle einen Wein'},null),false);
 assert.equal(api.fskOption({t:'Ich verführe Mira'},null),true);await settle();assert.equal(requests.length,n+1);
 reset();ctx.S.scene={anwesend:[{wer:'Mira'},{wer:'Fips'}]};assert.equal(api.fskOption(V,ja),false);reset();assert.equal(api.fskOption({t:'Ich verführe Fips',c:{intim:'Fips'}},ja),false);assert.equal(requests.length,n,'Jugendschutz gilt auch für Knöpfe');
 reset();ctx.S.mature=false;assert.equal(api.fskOption(V,ja),false);ctx.S.mature=true;
 // Mehr Formulierungen erkannt, Alltag weiterhin nicht.
 for(const t of ['Ich schlafe heute Nacht mit Mira','Ich will mit ihr schlafen','Ich küsse ihren Nacken','Ich trage sie ins Bett','Sie stöhnt leise'])assert.equal(api.fskDetect(t),true,t);
 for(const t of ['Ich schlafe mit offenen Augen','Ich gehe schlafen','Ich küsse ihre Hand zum Abschied','Ich berühre seine Schulter','Ich trage die Kiste ins Haus'])assert.equal(api.fskDetect(t),false,t);
 // Unklar, mit wem: das Spiel fragt nach, statt still an den Haupt-DM zu geben.
 reset();ctx.S.npcs.Lena={rel:60};ctx.S.scene={anwesend:[]};const dn2=dms.length;assert.equal(api.fskAuto('Ich verführe jemanden'),'ask');assert.equal(ctx.U.fskAsk,'Ich verführe jemanden');assert.equal(dms.length,dn2);assert.equal(requests.length,n);delete ctx.S.npcs.Lena;ctx.U={};ctx.S.talk=null;ctx.S.scene={anwesend:[{wer:'Mira'}]};delete ctx.S.fskOpen;
 // Prügeln: zufälliger anderer Ortsteil, Kampf startet.
 ctx.S.combat=null;ctx.S.loc='hafen';api.devPruegel();assert.equal(ctx.S.loc,'gosse');assert.equal(combats.length,1);assert.equal(ctx.S.combat.devBrawl,'gosse');
 // Bordell: Besuch der Roten Laterne.
 ctx.S.combat=null;ctx.S.loc='gosse';api.devBordell();assert.equal(ctx.S.loc,'hafen');assert.equal(dms.at(-1).venue,'laterne');
 // Haupt-DM-Kontext übernimmt keine FSK-Einträge.
 assert.ok(app('02-speicher-dm.js').includes("e.who!=='sys'&&e.who!=='fsk'&&!e.fsk&&e.text&&!e.live"));
 console.log('fsk18-szenenmodell: Freischaltung, Jugendschutz im Code, Übergabe, Abgrenzung zum Haupt-DM, admin_dev-Testaufgaben');
})().catch(e=>{console.error(e);process.exit(1)});
