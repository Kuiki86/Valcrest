'use strict';
// Angriff auf einen anwesenden Feind führt aufs Kampffeld statt in eine Probe; Verbündete werden nie Ziel.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'..','data','app','02-speicher-dm.js'),'utf8');
const a=src.indexOf('/*VIO1*/'),b=src.indexOf('function geoRevealFacts(');
assert.ok(a>0&&b>a);
const ctx={S:null,tkN:()=>ctx.S.talk&&ctx.S.talk.n};
vm.createContext(ctx);
vm.runInContext(src.slice(a,b)+';globalThis.api={fightFoe,optFight,vioTarget,vioIntent,vioDM,foeIn};',ctx);
const {fightFoe,optFight,vioTarget,vioIntent,vioDM,foeIn}=ctx.api;
const TIER='Das Raubtier springt aus dem Unterholz. Kira schreit auf und zieht ihren Degen.';
const set=(narr,x={})=>{ctx.S={npcs:{Kira:{rel:40,role:'Jägerin'},Odo:{rel:10,role:'Magister'}},recentNpcs:['Kira'],comp:{n:'Kira'},talk:null,combat:null,mature:true,log:[{who:'dm',text:narr}],...x}};
const foe=t=>fightFoe({kind:'option',text:t,say:t});
// Der gemeldete Fall: Schwert ziehen und sich vor Kira stellen.
set(TIER);
assert.equal(foe('Ich ziehe mein Schwert und stelle mich schützend zwischen Kira und das Raubtier.'),'Raubtier');
assert.equal(optFight({t:'Ich ziehe mein Schwert und stelle mich schützend zwischen Kira und das Raubtier.',c:{skill:'Athletik',stat:'STR',dc:15}}),true);
for(const t of ['Ich kämpfe weiter.','Ich greife das Raubtier an.','Ich spanne meinen Bogen und ziele auf das Tier.','Ich verteidige Kira gegen die Bestie.','Ich stürze mich auf das Raubtier.','Ich hebe meinen Schild und warte auf den nächsten Sprung.'])assert.ok(foe(t),t);
// Keine Kampfhandlung: Probe bleibt.
for(const t of ['Ich ziehe mich zurück.','Ich weiche dem Raubtier aus.','Ich fliehe mit Kira.','Ich drohe dem Raubtier mit erhobenem Schwert.','Ich versuche, das Raubtier zu beruhigen.','Ich rette Kira, ohne zu kämpfen.','Ich schleiche mich mit gezogenem Dolch an.','Ich untersuche die Spuren.','Ich rufe: „Kämpfe, Kira!“'])assert.equal(foe(t),'',t);
assert.equal(optFight({t:'Ich greife das Raubtier aus dem Schatten an.',c:{skill:'Heimlichkeit',stat:'GES',dc:15}}),false,'Heimlichkeit behält ihre Probe');
// Ohne Bedrohung bleibt das Schwertziehen harmlos, ebenso Übungen.
set('Der Schmied lächelt und wischt sich die Hände ab.');
assert.equal(foe('Ich ziehe mein Schwert und zeige es dem Schmied.'),'');
assert.equal(foe('Ich kämpfe mich durch die Menge.'),'');
set('Auf dem Kasernenhof beginnt der Übungskampf. Dein Gegner greift an.');
assert.equal(foe('Ich hebe mein Schwert.'),'');
// Bedrohung ohne benannten Feind.
set('Eine vermummte Gestalt geht mit gezückter Klinge auf dich los.');
assert.equal(foe('Ich ziehe mein Schwert.'),'Angreifer');
// Ziel: der Feind, nie die Begleiterin. Figuren bleiben wie bisher angreifbar.
set(TIER);
let act={kind:'free',text:'Ich greife das Raubtier an, um Kira zu schützen.'};
assert.equal(vioIntent(act),true);assert.deepEqual([vioTarget(act).n,vioTarget(act).foe],['Raubtier',1]);
assert.match(vioDM(act),/KAMPF \(verbindlich\)[^]*„Raubtier“[^]*"check":null/);assert.doesNotMatch(vioDM(act),/GEWALT/);
act={kind:'free',text:'Ich erschlage es.'};assert.equal(vioTarget({kind:'free',text:'Ich greife Odo an.'}).n,'Odo');
set('Odo sieht dich ruhig an.');
act={kind:'free',text:'Ich schlage Odo ins Gesicht.'};assert.equal(vioTarget(act).n,'Odo');assert.ok(!vioTarget(act).foe);assert.match(vioDM(act),/GEWALT/);
act={kind:'free',text:'Ich greife ihn an.'};assert.notEqual((vioTarget(act)||{}).n,'Kira','Begleiterin nicht als Notlösung');
// Ergebnis bleibt an der Aktion, auch wenn die Erzählung inzwischen neu ist; im laufenden Kampf nie.
set(TIER);act={kind:'option',text:'Ich kämpfe weiter.'};assert.equal(fightFoe(act),'Raubtier');ctx.S.log.push({who:'dm',text:'Stille.'});assert.equal(fightFoe(act),'Raubtier');
ctx.S.combat={};assert.equal(foe('Ich kämpfe weiter.'),'');
assert.equal(foeIn('Drei Wölfe knurren.'),'Wolf');assert.equal(foeIn('vor dem Maul des Raubtiers'),'Raubtier');assert.equal(foeIn('Ein Wolfsfell und Bärenhunger'),'');
console.log('kampf-statt-probe: Angriff auf Feinde startet den Kampf, Verbündete geschützt, Ausweichen und Drohen bleiben Proben');
