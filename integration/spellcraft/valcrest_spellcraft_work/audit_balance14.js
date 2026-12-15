'use strict';
// Exhaustive dice distributions. Expected values are before defenses and target HP caps.
const fs=require('node:fs'),A=require('node:assert/strict'),cfg=require('./combat_balance.json');
const x=require('./controlled_constructs'),gear=require('./equipment_engine');
const visuals=require('./visual_profiles.json');
if(process.argv.includes('--sync')){
 for(const [form,{id,motif}] of Object.entries(cfg.specials))visuals['010'].weapons[form].special={id,motif};
 const json=JSON.stringify(visuals,null,2);
 fs.writeFileSync('visual_profiles.json',json+'\n');
 fs.writeFileSync('visual_profiles.browser.js','globalThis.ValcrestSpellVisualProfiles = '+json+';\n');
}
const ctx={};require('node:vm').runInNewContext(fs.readFileSync('visual_profiles.browser.js','utf8'),ctx);
A.deepEqual(JSON.parse(JSON.stringify(ctx.ValcrestSpellVisualProfiles)),visuals);
const table=['# Erwartungswerte der Sonderaktionen','',
 'Durchschnitt vor Schutz und LP-Grenze bei bestätigten Treffern, jeweils mit maximaler Zielzahl. Bedingte Boni sind in der letzten Spalte enthalten. Die Werte für Verschleiß und Bewegung gehen nicht in die Schadenssumme ein.','',
 '| Form | Rang | Standard | Erstziel | Alle Ziele | Mit Bonus |','|---|---:|---:|---:|---:|---:|'];
const fmt=n=>n.toFixed(2).replace('.',',');
let trials=0,wear=0;
A.equal(new Set(Object.values(x.weapons)).size,11);
for(const [form,p] of Object.entries(cfg.specials)){
 A.deepEqual(visuals['010'].weapons[form].special,{id:p.id,motif:p.motif});
 for(const rank of [4,5]){
  const {dice,sides}=x.rules('010',rank);
  const bonus=p.woundedBonus??p.armoredBonus??0;
  let standard=0,first=0,all=0,max=0;
  const count=sides**dice;
  for(let roll=0;roll<count;roll++){
   let n=roll,sum=0;
   for(let i=0;i<dice;i++){sum+=1+n%sides;n=Math.floor(n/sides);}
   const hits=p.power.map(percent=>Math.floor(sum*percent/100));
   const boosted=Math.floor(sum*(p.power[0]+bonus)/100)+hits.slice(1).reduce((a,b)=>a+b,0);
   A.ok(hits.every(v=>v>0)&&boosted<=Math.floor(sum*1.5));
   standard+=sum;first+=hits[0];all+=hits.reduce((a,b)=>a+b,0);max+=boosted;trials++;
  }
  A.equal(standard/count,dice*(sides+1)/2);
  table.push('| '+[form,rank,...[standard,first,all,max].map(v=>fmt(v/count))].join(' | ')+' |');
 }
}
for(const maximum of [1,2,49,50,51,99,100,101,999,1e7])for(let level=1;level<=5;level++)
 for(const durability of new Set([0,1,Math.floor(maximum/2),maximum])){
  let last=Infinity;
  for(let reduction=0;reduction<=100;reduction++){
   const n=gear.loss({maximum,durability,corrosion:{level},protectionReduction:reduction});
   A.ok(n<=last&&n<=durability&&n>=0);last=n;
   if(!reduction)A.equal(n,Math.min(durability,Math.ceil(maximum*level/50)));
   if(reduction===100)A.equal(n,0);
   wear++;
  }
 }
table.push('',trials+' Kombinationen aus Form, Rang und Würfeln. '+wear+' Korrosionsfälle. Rundung je Treffer abwärts und bei Materialverlust einmal aufwärts.');
if(process.argv.includes('--write'))fs.writeFileSync('BALANCE_1.7.14.md',table.join('\n')+'\n');
console.log('PASS '+trials+' dice outcomes, '+wear+' durability cases and browser parity');
