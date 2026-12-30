'use strict';
// Legendäre RC11-Questgegenstände: Bindung laut 05_erwerb_hostabgleich.csv, eine Wahl pro Abschluss,
// keine Doppelvergabe, kein Händler/Zufallsloot, Midnight Obscura extrem selten.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
const host=require('./helpers/game-source.cjs').html();
const g={};new Function('window',fs.readFileSync(path.join(root,'data/rc11-rules.js'),'utf8'))(g);const R=g.VC_RC11;
const {questOnly}=require('./rc11-release-fixtures.cjs');
let n=0;const test=(name,fn)=>{fn();n++;console.log('PASS '+name)};
// CSV-Quelle
const csv=fs.readFileSync(path.join(root,'integration/item-expansion/v1.5/05_erwerb_hostabgleich.csv'),'utf8').replace(/^﻿/,'').trim().split('\n').map(l=>l.split(';'));
const H=csv[0],row=id=>{const r=csv.find(x=>x[0]===id);return Object.fromEntries(H.map((h,i)=>[h,r[i]]))};
test('Bindungen entsprechen der dokumentierten Hostabgleich-Tabelle',()=>{
 assert.deepEqual(Object.keys(R.questExclusive).sort(),questOnly);
 for(const id of questOnly){const r=row(id),b=R.questBinding(id);assert.equal(b.q,r.quest_kandidat||null,id);assert.equal(b.e,r.abschluss_kandidat||null,id);assert.equal(R.get(id).rarity,'Legendär',id)}
});
test('Anker und Abschlüsse existieren in data/sq.js',()=>{
 const sq=fs.readFileSync(path.join(root,'data/sq.js'),'utf8');const V=JSON.parse(sq.slice(sq.indexOf('{'),sq.lastIndexOf('}')+1));
 const ends=Object.fromEntries(V.q.map(q=>[q.id,(q.en||[]).map(e=>e.k)]));
 for(const [id,b] of Object.entries(R.questExclusive))if(b.q){assert.ok(ends[b.q],id+' '+b.q);if(b.e!=='alle')assert.ok(ends[b.q].includes(b.e),id+' '+b.q+':'+b.e)}
});
test('Wahl je Abschluss, nur freigegebene, ohne bereits beanspruchte oder besessene',()=>{
 assert.deepEqual(R.questRewardChoices('M08','frei'),['IX-B23','IX-F10']);
 assert.deepEqual(R.questRewardChoices('M08','frei',{claimed:['IX-B23']}),['IX-F10']);
 assert.deepEqual(R.questRewardChoices('G04','vereint',{owned:['IX-F11']}),['IX-B03','IX-F03']);
 assert.deepEqual(R.questRewardChoices('K10','jedes'),['IX-B22','IX-F09']);
 assert.deepEqual(R.questRewardChoices('K04','anerkannt'),['IX-F01']);
 assert.deepEqual(R.questRewardChoices('K04','gibtsnicht'),[]);
 for(const id of questOnly)if(!R.canAcquire(id))for(const q of ['M08','A03','A04','M06','G09','M07','G03','K06'])assert.ok(!R.questRewardChoices(q,R.questBinding(id).e||'x').includes(id),id+' gesperrt');
});
test('Obscura: ankerlose Gegenstände 8 %, verankerte 2 %, nie beanspruchte',()=>{
 let x=7;const rnd=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);let orphan=0,anchored=0;const N=200000;
 const orphans=['IX-C01','IX-C03','IX-C16','IX-C25','IX-F04','IX-F08'].filter(id=>R.canAcquire(id));
 assert.ok(orphans.length>0);for(const id of orphans)assert.equal(R.questBinding(id).q,null,id+' ohne Questanker');
 for(let i=0;i<N;i++){const id=R.obscuraPick({claimed:['IX-F01']},rnd);if(id){assert.notEqual(id,'IX-F01');assert.ok(R.canAcquire(id)&&R.isQuestExclusive(id));if(R.questBinding(id).q)anchored++;else orphan++}}
 assert.ok(Math.abs(orphan/N-R.OBSCURA_ORPHAN_RATE)<.003,'orphan '+orphan/N);
 assert.ok(Math.abs(anchored/N-(1-R.OBSCURA_ORPHAN_RATE)*R.OBSCURA_RATE)<.002,'anchored '+anchored/N);
 // Alle ankerlosen schon vergeben: nur noch die 2-%-Rolle
 let y=3;const r2=()=>((y=(Math.imul(y,1664525)+1013904223)>>>0)/4294967296);let h2=0;for(let i=0;i<N;i++)if(R.obscuraPick({claimed:orphans},r2))h2++;
 assert.ok(Math.abs(h2/N-R.OBSCURA_RATE)<.002,h2/N);
 assert.equal(R.obscuraPick({claimed:questOnly},()=>0),null);
});
// Host-Logik isoliert ausführen
const a=host.indexOf('/* RC11 legendäre Questgegenstände'),b=host.indexOf('function offersPanel(',a);assert.ok(a>0&&b>a);
function env(day=13,min=1380){
 const IT=Object.fromEntries(R.ids.map(id=>[id,{n:R.get(id).name,fr:R.get(id).rarityIndex,rc11:true}]));
 const S={inv:{items:[]},min,day},U={},hero={cu:200000};
 const names=['S','U','IT','globalThis','makeItem','autoPlace','heistMo','dom','esc','vcShopPic','RAR','H','priceOf','fm','itemName'];
 const vals=[S,U,IT,{VC_RC11:R},(id)=>({def:id,rar:IT[id].fr,uid:Math.random()}),it=>{it.placed=true},()=>Math.floor((S.day-1)/30),()=>(S.day-1)%30+1,x=>String(x),()=>'',{4:['L','#fa0'],3:['E','#a0f']},()=>hero,it=>1000,c=>c+' Kupfer',it=>IT[it.def].n];
 const api=new Function(...names,host.slice(a,b)+'return{rc11QuestOffer,rc11Grant,rc11Claims,rc11PickModal,obscura,obscuraOpen,obscuraModal}')(...vals);
 return {S,U,api,hero};
}
test('Questabschluss: Einzelgegenstand direkt, Mehrfachbelegung als Wahl, keine Wiederholung',()=>{
 const {S,api}=env();const ch=[];
 api.rc11QuestOffer('K04','anerkannt',ch);assert.deepEqual(S.inv.items.map(i=>i.def),['IX-F01']);assert.equal(api.rc11Claims().q['K04:anerkannt'],'IX-F01');
 api.rc11QuestOffer('K04','anerkannt',ch);assert.equal(S.inv.items.length,1,'kein zweites Mal');
 api.rc11QuestOffer('M08','frei',ch);assert.equal(S.inv.items.length,1);assert.deepEqual(S.rc11Pend,[{k:'M08:frei',o:['IX-B23','IX-F10']}]);
 api.rc11QuestOffer('M08','frei',ch);assert.equal(S.rc11Pend.length,1,'keine doppelte Wahl');
 assert.ok(api.rc11PickModal().includes('data-v="IX-F10"'));
 assert.equal(api.rc11Grant('IX-F10','quest:M08:frei'),true);assert.equal(api.rc11Grant('IX-F10','obscura:0'),false,'Claim verhindert Zweitvergabe');
});
test('Obscura-Termin, Monatswurf persistent, Claim greift',()=>{
 const {S,api}=env(13,1380);assert.equal(api.obscuraOpen(),true);S.min=1200;assert.equal(api.obscuraOpen(),false);S.day=14;S.min=200;assert.equal(api.obscuraOpen(),true);S.day=15;assert.equal(api.obscuraOpen(),false);
 const o1=api.obscura(),o2=api.obscura();assert.strictEqual(o1,o2,'ein Wurf pro Monat');S.day=44;assert.notStrictEqual(api.obscura(),o1,'neuer Monat');
 S.obscura={mo:1,id:'IX-F05',it:{def:'IX-F05',rar:4},sold:0};S.day=44;S.min=1380;assert.ok(api.obscuraModal().includes('IX-F05')||api.obscuraModal().includes(R.get('IX-F05').name));
 api.rc11Claims().i['IX-F05']='quest:M04:sicherheitsrat';assert.ok(!api.obscuraModal().includes(R.get('IX-F05').name),'beanspruchter Gegenstand nicht mehr angeboten');
});
test('Host-Verdrahtung: Belohnung nur im einmaligen Abschlusszweig, Läden filtern Altbestand',()=>{
 assert.ok(/if\(!x\.rw\)\{x\.rw=1;sqReward\(e\.r[^;]*,ch,q\.n\);try\{rc11QuestOffer\(id,key,ch\)\}catch\(_\)\{\}\}/.test(host));
 assert.ok(/if\(S\.shops\[d\]\.some\(it=>rc11Excl\(it\.def\)\)\)/.test(host));
 assert.ok(host.includes("case 'obscuraBuy':")&&host.includes("case 'rc11Pick':"));
});
console.log(n+' Tests bestanden');
