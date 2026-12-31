'use strict';
// Musik je Herkunft: Alltag, Kampf, Boss, Romanze und Verführung; alle neuen Dateien liegen im Repo.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.join(__dirname,'..');
const src=fs.readFileSync(path.join(root,'data','app','07-systeme-klang.js'),'utf8');
const a=src.indexOf('const TRACKS='),b=src.indexOf('function fadeTo(');
assert.ok(a>0&&b>a);
const ctx={S:null,SND:{},inPrologue:()=>false,STY:()=>({heat:5}),fskMinor:n=>/Fips/.test(n)};
vm.createContext(ctx);
vm.runInContext(src.slice(a,b)+';globalThis.api={TRACKS,MUSIK,trkList,trackFor,fightTrack,trackMood,isFightTrk};',ctx);
const {TRACKS,MUSIK,trkList,trackFor,fightTrack,isFightTrk}=ctx.api;
const st=(origin,x={})=>{ctx.S={hero:{name:'Ayla',origin},npcs:{Mira:{rel:60,rom:1},Olm:{rel:50},Fips:{rel:60,rom:1}},log:[],opts:[],mature:true,...x}};
const title=k=>k&&TRACKS[k][0];
const soll={
 novize:['schule','Battlemage','Battlemage Epic','Burning Desire','Seduction of the Flame'],
 gosse:['gosse','The Streets Fight Back','No Mercy for the Crown','A Moment the World Cannot Steal','A Thief’s Dirty Little Secret'],
 knappe:['knappe','The Weight of Steel','And Still We Stand','For you I would break my Oath','Forbidden Intimacy']};
const intim=[{t:'x',c:{intim:'Mira'}}];
for(const [o,[alltag,kampf,boss,rom,verf]] of Object.entries(soll)){
 st(o);assert.equal(trackFor(),alltag);assert.equal(fightTrack(),null);
 st(o,{combat:{en:[{tier:'normal'}]}});assert.equal(title(fightTrack()),kampf);assert.ok(isFightTrk(fightTrack()));
 st(o,{combat:{en:[{tier:'normal'},{tier:'boss'}]}});assert.equal(title(fightTrack()),boss);assert.ok(isFightTrk(fightTrack()));
 st(o,{talk:{n:'Mira'}});assert.equal(title(trackFor()),rom);assert.ok(!isFightTrk(trackFor()));
 st(o,{scene:{anw:[{wer:'Ayla'},{wer:'Mira'}]}});assert.equal(title(trackFor()),rom,'allein zu zweit');
 for(const x of [{opts:intim},{log:[{who:'fsk'},{who:'dm'}]}]){
  st(o,{talk:{n:'Mira'},...x});assert.equal(title(trackFor()),verf);
  st(o,{talk:{n:'Mira'},...x,mature:false});assert.equal(title(trackFor()),rom,'ohne reifen Modus keine Verführung');
 }
 // Keine Liebesmusik: ohne Romanze, in Gesellschaft, nur Begleiter dabei, Minderjährige in der Szene.
 for(const x of [{talk:{n:'Olm'}},{scene:{anw:[{wer:'Mira'},{wer:'Olm'}]}},{scene:{anw:[{wer:'Mira'}]},comp:{n:'Mira'}},
  {talk:{n:'Fips'}},{talk:{n:'Mira'},scene:{anw:[{wer:'Mira'},{wer:'Fips'}]},opts:intim},{opts:[{t:'x',c:{intim:'Fips'}}]}]){
  st(o,x);assert.equal(trackFor(),alltag,JSON.stringify(x))}
}
// Endkampf: nie die übliche Bossmusik, im letzten Abschnitt das Finale. Der Titel verrät nichts.
for(const o of Object.keys(soll))for(const [bz,k] of [[undefined,'aufbruch'],[{p:1},'aufbruch'],[{p:2},'aufbruch'],[{p:3},'finale']]){
 st(o,{combat:{en:[{tier:'boss',boss:'gefaess',bz}]}});assert.equal(fightTrack(),k)}
st('gosse',{combat:{en:[{tier:'boss',boss:'paradox',bz:{p:3}}]}});assert.equal(title(fightTrack()),'No Mercy for the Crown','andere Bosse behalten ihre Musik');
for(const k of ['menue','finale','aufbruch','nachklang'])assert.ok(!/time|zeit|uhr|echo|requiem/i.test(TRACKS[k].join()),k);
// Jede eingetragene Datei muss im Repo liegen, sonst bliebe es im Spiel still.
for(const m of Object.values(MUSIK))for(const k of Object.values(m))assert.ok(TRACKS[k],k);
for(const k of Object.keys(TRACKS))for(const [,f] of trkList(k))assert.ok(fs.statSync(path.join(root,f)).size>1e6,f);
console.log('musik-zuordnung: Alltag, Kampf, Boss, Romanze, Verführung je Herkunft');
