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
const ctx={localStorage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=String(v)}},
 document:{getElementById:id=>form[id]||null},U:{},toast:m=>toasts.push(m),esc:s=>String(s),render(){},save(){},modal(){},closeModal(){},advMin(){},
 dm:x=>dms.push(x),bodyG:()=>'m',H:()=>({name:'admin_dev',level:3,cu:0}),devIsHero:()=>ctx.S.hero.name==='admin_dev',devFund(){},
 nightOpen:()=>true,PH:h=>h,visitVenue:k=>dms.push({venue:k}),pick:l=>l[0],rnd:()=>0,clog(){},
 startCombat:l=>{combats.push(l);ctx.S.combat={}},
 DIST:{hafen:{n:'Hafen & Markt'},gosse:{n:'Die Gosse'}},
 dmxCfg:()=>null,dmxReq:async(c,p,b)=>{requests.push({c,p,b});return{ok:true,json:async()=>({choices:[{message:{content:reply}}]})}},dmxErrOf:async()=>({message:'x'}),
 S:{hero:{name:'admin_dev'},mature:false,loc:'hafen',min:1300,log:[],npcs:{Mira:{rel:50}},combat:null}};
vm.createContext(ctx);
vm.runInContext(src.slice(a)+';globalThis.api={fskReady,fskRun,devOffers,devPruegel,devBordell,FSK_SPLIT};',ctx);
const api=ctx.api;
(async()=>{
 // Ohne reifen Modus, Volljährigkeit und Key bleibt das Szenenmodell aus; admin_dev sieht die Bordell-Aufgabe gesperrt.
 assert.equal(api.fskReady(),false);
 assert.match(api.devOffers()[0],/disabled/);assert.match(api.devOffers()[1],/Prügeln/);
 store['valcrest-fsk18']=JSON.stringify({on:true,age:true,key:'sk-or-test'});assert.equal(api.fskReady(),false,'reifer Modus nötig');
 ctx.S.mature=true;assert.equal(api.fskReady(),true);assert.doesNotMatch(api.devOffers()[0],/disabled/);
 // Andere Helden bekommen keine Testaufgaben.
 ctx.S.hero={name:'Ayla'};assert.equal(api.devOffers().length,0);ctx.S.hero={name:'admin_dev'};
 // Ohne Bestätigung „erwachsen“ kein Aufruf.
 form.fskWho={value:'Mira'};form.fskWish={value:''};form.fskAdult={checked:false};
 await api.fskRun();assert.equal(requests.length,0);
 // Übergabe: Szene als who:'fsk', Haupt-DM bekommt nur die Zusammenfassung.
 form.fskAdult.checked=true;await api.fskRun();
 assert.equal(requests.length,1);assert.equal(requests[0].b.model,'venice/uncensored:free');assert.equal(requests[0].c.prov,'openrouter');
 assert.match(requests[0].b.messages[0].content,/erwachsen/);
 const e=ctx.S.log.at(-1);assert.equal(e.who,'fsk');assert.equal(e.text,'Szenentext.');assert.ok(!e.live);
 const d=dms.at(-1);assert.match(d.text,/Sie verbrachten die Nacht zusammen/);assert.doesNotMatch(d.text,/Szenentext/);
 // Prügeln: zufälliger anderer Ortsteil, Kampf startet.
 ctx.S.combat=null;ctx.S.loc='hafen';api.devPruegel();assert.equal(ctx.S.loc,'gosse');assert.equal(combats.length,1);assert.equal(ctx.S.combat.devBrawl,'gosse');
 // Bordell: Besuch der Roten Laterne.
 ctx.S.combat=null;ctx.S.loc='gosse';api.devBordell();assert.equal(ctx.S.loc,'hafen');assert.equal(dms.at(-1).venue,'laterne');
 // Haupt-DM-Kontext übernimmt keine FSK-Einträge.
 assert.ok(app('02-speicher-dm.js').includes("e.who!=='sys'&&e.who!=='fsk'&&e.text&&!e.live"));
 console.log('fsk18-szenenmodell: Freischaltung, Übergabe, Abgrenzung zum Haupt-DM, admin_dev-Testaufgaben');
})().catch(e=>{console.error(e);process.exit(1)});
