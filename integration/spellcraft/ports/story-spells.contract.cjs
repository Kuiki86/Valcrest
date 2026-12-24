'use strict';
const {ref}=require('./combat-reference.cjs');// adopted reference values (decision 84)
// Decision 68: Spellcraft outside combat in the real game code. Story insights
// go to the DM with a fixed spoiler limit; Arkane Analyse is resolved by the
// game (curses never shown); Gestaltwandlung in the story with world minutes,
// check bonuses and blocked actions; a story form continues into combat.
// Usage: node --test story-spells.contract.cjs   (repository root as cwd)
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),host=require(path.join(root,'tests/helpers/host.cjs'));
const fusion=ref('fusion_engine'),sc=ref('spellcraft'),transformation=ref('transformation_engine');
const names=['newGame','H','C','IT','CURSES','buildPrompt','chkBonus','rc11EffectiveStat','castOutside','startCombat','advMin','spellcraftStoryVeil',
 'spellcraftStoryCast','spellcraftStorySpells','spellcraftStoryFormDM','spellcraftStorySettle','spellcraftFormBlocks','spellcraftPersonalSpells','SPELLCRAFT_STORY_GUARD','spellcraftSeals','spellcraftSealDM','spellcraftRitualCurses','INJ','gCombat2WorldMinute','spellcraftTags'];
const personal=(effectId,family,rank=1)=>({schemaVersion:1,source:'lesson',experimental:false,effectId,name:'Test '+effectId,family,rank});
const fusionEntry=(effectId,family,rank=1)=>({schemaVersion:1,experimental:true,effectId,name:'Test '+effectId,family,rank,discoveryRevision:1,catalogRevision:'x',profileDigest:'x',grantRequestId:'g1'});
function setup(entries={},xp={}){
 const g=host.load(names);g.newGame({name:'Test',gender:'w',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[],mature:false,look:1});
 const s=g.S(),h=g.H();s.combat=null;s.min=600;s.spellcraft={revision:0,personal:entries};h.mana=99;h.coreXp=xp;return {g,s,h};
}
test('the cast menu lists the story spells and, since decision 69, the combat families as narrative casts',()=>{
 const {g}=setup({I:fusionEntry('pair:ERK-01:heiligeslicht','insight'),S:fusionEntry('pair:009:ERK-01','insight'),A:personal('ERK-01','analysis'),T:personal('ERK-03','tracking'),F:personal('G-023','transformation'),
  X:personal('ERK-02','sensor'),B:fusionEntry('pair:arkanschild:funke','elementShield'),V:personal('019','vitality')});
 A.deepEqual(g.spellcraftStorySpells().map(([k])=>k).sort(),['A','B','F','I','S','T','V','X']);
});
test('decision 69: combat families cast narratively like a native spell: cost, DM narrates, no game values',()=>{
 const {g,h,s}=setup({B:fusionEntry('pair:arkanschild:funke','elementShield'),V:personal('019','vitality')},{'019':75});
 const r=g.spellcraftStoryCast('B','Ich wirke Test: vor die Tür');A.equal(h.mana,99-fusion.quote('pair:arkanschild:funke',50,1,{master:false}));
 A.equal(r.kind,'free');A.deepEqual(r._sbr,{kind:'cast',resource:'mana',cost:99-h.mana});A.ok(r.text.includes('nur erzählerisch')&&r.text.includes('Ziehe kein weiteres Mana ab'));
 A.equal(s.combat,null);A.equal(h.spellcraftVitality,undefined);
 const m=h.mana,v=g.spellcraftStoryCast('V');A.equal(h.mana,m-sc.inspect('019').mana);A.ok(v.text.includes('Rang III'),'rank from core XP');A.equal(h.spellcraftVitality,undefined,'no blessing outside combat');
 A.equal(h.coreXp['019'],75,'narrative casts give no core XP, like native casts outside combat');
 h.mana=0;A.equal(g.spellcraftStoryCast('B'),null);
});
test('story insight: paid at the original quote, DM request carries effect, range and the spoiler limit',()=>{
 const {g,h,s}=setup({I:fusionEntry('pair:ERK-01:heiligeslicht','insight'),L:fusionEntry('pair:ERK-02:natur_heilung','insight',2),R:fusionEntry('pair:ERK-03:natur_heilung','insight')});
 const r=g.spellcraftStoryCast('I','Ich wirke Test: auf die Truhe');
 A.equal(h.mana,99-fusion.quote('pair:ERK-01:heiligeslicht',50,1,{master:false}));
 A.equal(r.kind,'spellcraftStory');A.ok(r.text.startsWith('Ich wirke Test: auf die Truhe'));
 A.ok(r.text.includes('magische Elemente und Auren')&&r.text.includes('genau ein Ziel direkt vor dem Helden'));
 A.ok(r.text.includes('SPOILER-GRENZE (verbindlich): '+g.SPELLCRAFT_STORY_GUARD));
 for(const w of ['Nie künftige Ereignisse','Wendungen','nie verdeckte Flüche','ohne klares Ergebnis'])A.ok(g.SPELLCRAFT_STORY_GUARD.includes(w),w);
 A.ok(g.spellcraftStoryCast('L').text.includes('höchstens 3 Wesen oder Dinge'),'rank II area: subjects rank+1');
 A.ok(g.spellcraftStoryCast('R').text.includes('aus der Ferne, genau eine dem Helden bekannte Person'));
 const prompt=g.buildPrompt(r);A.ok(prompt.includes(r.text),'act reaches the DM');A.ok(prompt.includes('Erzähle, was der Zauber in der Szene zeigt'));
 s.combat={en:[]};const m=h.mana;A.equal(g.spellcraftStoryCast('I'),null,'not in combat');A.equal(h.mana,m);s.combat=null;
 h.mana=0;A.equal(g.spellcraftStoryCast('I'),null);A.equal(h.mana,0,'no mana, no cast');
});
test('Sphärenortung: direction only, core XP as for every core',()=>{
 const {g,h}=setup({T:personal('ERK-03','tracking')});
 const r=g.spellcraftStoryCast('T','Ich wirke Test: zum Hafen');A.equal(h.mana,99-sc.inspect('ERK-03').mana);A.equal(h.coreXp['ERK-03'],1);
 A.ok(r.text.includes('grobe Richtung')&&r.text.includes('keine Entfernung und kein Weg')&&!r.text.includes('Reichweite'));
});
test('Arkane Analyse: layers by rank, resolved by the game, never a curse',()=>{
 const {g,h,s}=setup({A:personal('ERK-01','analysis')});const it=s.inv.items[0];it.curse={id:g.CURSES[0][0],known:0};
 let r=g.spellcraftStoryCast('A','',it.uid);A.equal(r.kind,'analysis');A.equal(r.lines.length,1);A.equal(h.mana,99-sc.inspect('ERK-01').mana);
 h.coreXp['ERK-01']=150;r=g.spellcraftStoryCast('A','',it.uid);A.equal(r.lines.length,4);
 const all=r.lines.join(' ');A.ok(!all.includes(g.CURSES[0][1])&&!/Fluch|verflucht/i.test(all),all);A.equal(it.curse.known,0,'curse stays hidden');
 A.equal(g.spellcraftStoryCast('A','','nope'),null,'needs an item');
});
test('Gestaltwandlung in the story: world minutes, check bonuses, blocked actions, DM context, end',()=>{
 const {g,h,s}=setup({F:personal('G-023','transformation')},{'G-023':30});
 const before={st:g.chkBonus('Heimlichkeit','GES',false).bonus,wa:g.chkBonus('Wahrnehmung','WEI',false).bonus,str:g.rc11EffectiveStat(h,'STR')};
 A.equal(g.spellcraftStoryCast('F','','bear'),null,'bear needs rank IV');A.equal(h.mana,99);
 const r=g.spellcraftStoryCast('F','','wolf'),p=transformation.profile('wolf'),q=transformation.rules(2);
 A.equal(r.kind,'spellcraftStory');A.equal(h.mana,99-sc.inspect('G-023').mana);A.equal(s.spellcraftStoryForm.until,s.day*1440+600+q.worldMinutes);
 A.equal(g.chkBonus('Heimlichkeit','GES',false).bonus,before.st+p.stealth+p.GES/2);A.equal(g.chkBonus('Wahrnehmung','WEI',false).bonus,before.wa+p.perception);
 A.equal(g.rc11EffectiveStat(h,'STR'),before.str+p.STR);
 const dm=g.spellcraftStoryFormDM();A.ok(dm.includes('als Wolf verwandelt')&&dm.includes('kann nicht sprechen'));A.ok(g.buildPrompt({kind:'free',text:'Ich schleiche.',say:'Ich schleiche.'}).includes(dm));
 for(const a of ['castOut','scOut','use','useC'])A.equal(g.spellcraftFormBlocks(a),true,a);A.equal(g.spellcraftFormBlocks('travel'),false);
 const mana=h.mana;A.equal(g.castOutside(s.spells[0]??{name:'x'},'Ich wirke'),false);A.equal(h.mana,mana);A.equal(g.spellcraftStoryCast('F','','wolf'),null);
 g.advMin(q.worldMinutes);g.spellcraftStorySettle();A.equal(s.spellcraftStoryForm,undefined);A.equal(g.spellcraftStoryFormDM(),'');
 A.equal(g.rc11EffectiveStat(h,'STR'),before.str);
});
test('a story form that is still active when a combat starts continues with the combat duration',()=>{
 const {g,s}=setup({F:fusionEntry('pair:G-023:steinhaut','transformationFusion')},{'G-023':30});
 g.spellcraftStoryCast('F','','cat');g.startCombat([{name:'Wache',level:1,tier:'normal'}]);
 const f=g.C().spellcraftForm;A.equal(s.spellcraftStoryForm,undefined);A.equal(f.form,'cat');A.equal(f.remaining,transformation.rules(1).duration);A.equal(f.armorPoints,10);A.equal(f.effect,'armor');
});
test('decision 70: commands in the story: the game rolls the resistance, the DM narrates with fixed limits',()=>{
 const {g,h}=setup({C:personal('018','command'),W:fusionEntry('pair:002:018','commandFusion',4),F:fusionEntry('pair:018:loafluch','commandFusion',4)},{'018':150});
 const dc=10+4+Math.floor((g.rc11EffectiveStat(h,'CHA')-10)/2);
 A.equal(g.spellcraftStoryCast('C','','schlaf'),null,'rank V stays locked');
 g.math.random=()=>0;let r=g.spellcraftStoryCast('C','Ich wirke Test: auf die Wache','sieh-weg');
 A.equal(r.kind,'spellcraftStory');A.ok(r.text.includes(`Widerstandsprobe des Ziels: ${1+h.level} gegen SG ${dc} – das Ziel gehorcht`),r.text);
 for(const w of ['Hauptfiguren der Handlung, Untote und willenlose Wesen sind immun','nie etwas Selbstgefährdendes oder Verbotenes',g.SPELLCRAFT_STORY_GUARD])A.ok(r.text.includes(w),w);
 g.math.random=()=>.999;r=g.spellcraftStoryCast('C','','oeffne');A.ok(r.text.includes(`${20+h.level} gegen SG ${dc} – das Ziel widersteht`));
 A.ok(g.spellcraftStoryCast('W','','halt').text.includes('Als Wächterrune'));
 A.equal(g.spellcraftStoryCast('F','','komm'),null,'Schreckensbefehl only flieh, halt, knie');A.ok(g.spellcraftStoryCast('F','','flieh'));
});
test('decision 71: Schleier in the story is a stealth bonus of +rank that ends with the next spell or a combat; illusions narrated with their channels',()=>{
 const {g,h,s}=setup({D:personal('001','double'),S:personal('007','scene')},{'001':30,'007':75});
 const base=g.chkBonus('Heimlichkeit','GES',false).bonus;
 const r=g.spellcraftStoryCast('D','','veil');A.ok(r.text.includes('Heimlichkeit +2'));A.equal(s.spellcraftStoryVeil.until,s.day*1440+600+10);
 A.equal(g.chkBonus('Heimlichkeit','GES',false).bonus,base+2);
 const t=g.spellcraftStoryCast('S','Ich wirke Test: eine Mauer');A.ok(t.text.includes('Sinne der Illusion: Bild, Klang, Geruch, Temperatur')&&t.text.includes('Ohne materielle Wirkung'),t.text);
 A.equal(s.spellcraftStoryVeil,undefined,'the next spell ends the veil');A.equal(g.chkBonus('Heimlichkeit','GES',false).bonus,base);
 g.spellcraftStoryCast('D','','veil');g.startCombat([{name:'Wache',level:1,tier:'normal'}]);A.equal(s.spellcraftStoryVeil,undefined,'a combat ends it');
 s.combat=null;h.coreXp['001']=0;A.equal(g.spellcraftStoryCast('D','','veil'),null,'veil from rank II');
 const d=g.spellcraftStoryCast('D','','double');A.ok(d.text.includes('Ein Doppelgänger des Helden'));
});
test('decision 72: Zeitstasis is a narrative cast outside combat (decision 69)',()=>{
 const {g,h}=setup({Z:fusionEntry('pair:zeitriss:zeitschleife','stasis')});
 A.deepEqual(g.spellcraftStorySpells().map(([k])=>k),['Z']);const r=g.spellcraftStoryCast('Z');A.equal(r.kind,'free');A.ok(r.text.includes('Zeitstasis: ein Gegner setzt aus')&&r.text.includes('nur erzählerisch'));A.ok(h.mana<99);
});
test('decision 73: Gezielter Bann in the story against seals, runes and magical traps; main-plot seals immune; Nullzone narrative',()=>{
 const {g,h}=setup({X:fusionEntry('pair:004:ERK-01','bann',2),N:personal('004','nullzone')});
 const dc=10+2+Math.floor((g.rc11EffectiveStat(h,'INT')-10)/2);g.math.random=()=>0;
 const r=g.spellcraftStoryCast('X','Ich wirke Test: auf die Türrune');A.ok(r.text.includes(`${1+h.level} gegen SG ${dc} – der Bann gelingt`),r.text);
 for(const w of ['bis zur Stärke Rang+1 (3 von 5)','Siegel, Bannkreise und Prüfungen der Haupthandlung sind immun',g.SPELLCRAFT_STORY_GUARD])A.ok(r.text.includes(w),w);
 const n=g.spellcraftStoryCast('N');A.equal(n.kind,'free');A.ok(n.text.includes('Zone ohne Magie'));
});
test('decision 74: reactions are narrative casts outside combat (decision 69)',()=>{
 const {g}=setup({R:fusionEntry('pair:004:ERK-02','reaction')});const r=g.spellcraftStoryCast('R');A.equal(r.kind,'free');A.ok(r.text.includes('Gegenzauber: unterbricht einen Gegnerzauber'));
});
test('decision 75: Seuchenfluch is a narrative cast outside combat (decision 69)',()=>{
 const {g}=setup({P:personal('003','infection')});const r=g.spellcraftStoryCast('P');A.equal(r.kind,'free');A.ok(r.text.includes('Seuche durch Berührung'));
});
test('decision 76: Späherauge scouts the scene via the DM with the spoiler limit; hand and blades are narrative casts',()=>{
 const {g,h}=setup({E:personal('008','construct'),V:fusionEntry('pair:008:trugbild','constructFusion'),H:personal('006','construct'),W:fusionEntry('pair:010:funke','constructFusion')});
 A.deepEqual(g.spellcraftStorySpells().map(([k])=>k).sort(),['E','H','V','W']);
 const e=g.spellcraftStoryCast('E');A.equal(e.kind,'spellcraftStory');A.equal(h.mana,99-sc.inspect('008').mana);A.ok(e.text.includes('25 Meter')&&e.text.includes('15 Minuten'));A.ok(e.text.includes(g.SPELLCRAFT_STORY_GUARD));
 A.ok(g.spellcraftStoryCast('V').text.includes('selbst durch Magie verborgen'));
 const r=g.spellcraftStoryCast('H');A.equal(r.kind,'free');A.ok(r.text.includes('Ätherische Hand'));A.ok(g.spellcraftStoryCast('W').text.includes('Feuer-Klinge'));
});
test('decision 77: Wesenbeschwörung is a narrative cast outside combat (decision 69)',()=>{
 const {g}=setup({W:personal('G-026','summon')});const r=g.spellcraftStoryCast('W');A.equal(r.kind,'free');A.ok(r.text.includes('Beschwört ein Tier'));
});
test('decision 78: elemental companions are narrative casts outside combat',()=>{
 const {g}=setup({F:fusionEntry('pair:G-026:funke','summonFusion')});const r=g.spellcraftStoryCast('F');A.equal(r.kind,'free');A.ok(r.text.includes('Feuerelementar'));
});
test('decision 85: Rekonstruktion in the story repairs own equipment by the game and narrates anything else',()=>{
 const {g,s,h}=setup({R:personal('016','structure',2)},{'016':10});
 A.ok(g.spellcraftStorySpells().some(([k])=>k==='R'));
 const def=Object.keys(g.IT).find(k=>g.IT[k].k==='ruestung'&&g.IT[k].ac),it={uid:'arm1',def,placed:true,bonus:{dmg:0,ac:0},x:0,y:0,dur:0};s.inv.items.push(it);
 const m=h.mana,r=g.spellcraftStoryCast('R','','item:arm1');A.equal(r.kind,'repair');A.ok(it.dur>0);A.equal(h.mana,m-sc.inspect('016').mana);
 A.equal(g.spellcraftStoryCast('R','','item:arm1')?.kind,'repair','still damaged or already whole is no target unless below 100');
 const n=g.spellcraftStoryCast('R','Ich wirke: das zerbrochene Rad','scene');A.equal(n.kind,'free');A.ok(n.text.includes('fehlende Teile entstehen nicht neu')&&n.text.includes('Ziehe kein weiteres Mana ab'));
 A.equal(g.spellcraftStoryCast('R','','item:nope'),null);h.mana=0;A.equal(g.spellcraftStoryCast('R','','scene'),null);
});
test('decision 86: seals in the adventure are kept by the game, told to the DM at their place, lifted for free; Siegelbrecher',()=>{
 const {g,s,h}=setup({R:personal('009','seal',3),Z:fusionEntry('pair:009:zeitriss','sealFusion',1),W:fusionEntry('pair:002:009','sealFusion',1),B:fusionEntry('pair:004:015','structureFusion',1)});s.loc='gosse';s.scene={...s.scene,ort:'Mein Zimmer'};
 A.deepEqual(g.spellcraftStorySpells().map(([k])=>k).sort(),['B','R','W','Z']);
 const m=h.mana,r=g.spellcraftStoryCast('R','',JSON.stringify({name:'die Truhe unterm Bett',grants:'Mira, Diebesgilde'}));A.equal(r.kind,'free');A.equal(h.mana,m-sc.inspect('009').mana);
 const v=Object.values(g.spellcraftSeals())[0];A.deepEqual(JSON.parse(JSON.stringify(v.grants)),[{kind:'personOrGroup',subject:'Mira'},{kind:'personOrGroup',subject:'Diebesgilde'}]);A.equal(v.target.district,'gosse');
 A.ok(r.text.includes('nur der Held und Berechtigte')&&r.text.includes('Mira'));A.equal(g.spellcraftStoryCast('R','',JSON.stringify({name:'Die Truhe unterm Bett'})),null,'already sealed');
 A.equal(g.spellcraftStoryCast('Z','',JSON.stringify({name:'Tür',minutes:2000})),null,'rank I: one day at most');
 g.spellcraftStoryCast('Z','',JSON.stringify({name:'Tür',minutes:480}));g.spellcraftStoryCast('W','',JSON.stringify({name:'Kiste'}));
 const dm=g.spellcraftSealDM();A.ok(dm.includes('die Truhe unterm Bett')&&dm.includes('Zeitschloss: niemand außer dem Helden')&&dm.includes('noch etwa 8 Stunden')&&dm.includes('Wächtersiegel'));
 s.loc='arkanum';A.equal(g.spellcraftSealDM(),'','only at their place');s.loc='gosse';
 const before=h.mana,lift=g.spellcraftStoryCast('R','',JSON.stringify({remove:v.id}));A.equal(lift.kind,'free');A.equal(h.mana,before,'lifting is free');A.equal(g.spellcraftSeals()[v.id],undefined);
 const k=Object.values(g.spellcraftSeals()).find(x=>x.effect==='alarm').id,b=g.spellcraftStoryCast('B','','seal:'+k);A.equal(g.spellcraftSeals()[k],undefined);A.equal(h.mana,before-fusion.quote('pair:004:015',50,1,{master:false}));
 // decision 152: the game sets the strength of a foreign seal; within the rank it breaks, above it the player opens the missing circles
 h.level=1;s.scene={...s.scene,loc:'gosse'};s.schloss={v:1,fremd:{'gosse|Mein Zimmer':{n:0,st:1,kreise:0}}};const f=g.spellcraftStoryCast('B','','foreign');A.equal(f.kind,'free');A.ok(f.text.includes('Haupthandlung bleiben unberührt')&&f.text.includes('1 von 5. Es zerbricht sofort'));A.deepEqual({...s.schloss.fremd['gosse|Mein Zimmer']},{n:1});
 s.schloss.fremd['gosse|Mein Zimmer']={n:1,st:4,kreise:0};const vor=h.mana,t=g.spellcraftStoryCast('B','','foreign');A.deepEqual([t.kind,t.st,t.rang,t.magie],['schlossSiegel',4,1,4]);A.ok(h.mana<vor,'paid either way');
 h.profs={Runenschreiber:{lvl:4,xp:0}};A.equal(g.spellcraftStoryCast('B','','foreign').magie,3,'a rune scribe reads it one rank easier');h.profs={};
 for(const [level,lo,hi] of [[1,1,2],[8,2,4],[20,5,5]]){h.level=level;for(let i=0;i<12;i++){s.scene={...s.scene,ort:'Ort '+i};delete s.schloss.fremd;h.mana=99;const q=g.spellcraftStoryCast('B','','foreign'),st=q.st??Number(/(\d) von 5/.exec(q.text)[1]);A.ok(st>=lo&&st<=hi,level+': '+st)}}s.scene={...s.scene,ort:'Mein Zimmer'};A.equal(g.spellcraftStoryCast('B','','seal:nope'),null);
});
test('decision 87: Sphärenwanderung scouts with the spoiler limit; the jump and the other wanderings are told; the anchor needs a seal',()=>{
 const {g,s,h}=setup({W:personal('011','spatial',2),J:fusionEntry('pair:011:schwebefeld','spatialFusion',1),A:fusionEntry('pair:009:011','spatialFusion',1),T:fusionEntry('pair:011:zeitriss','spatialFusion',1)},{'011':30});
 A.deepEqual(g.spellcraftStorySpells().map(([k])=>k).sort(),['A','J','T','W']);
 const m=h.mana,w=g.spellcraftStoryCast('W');A.equal(h.mana,m-sc.inspect('011').mana);A.ok(w.text.includes('200 Meter')&&w.text.includes('durchdringt auch Metall')&&w.text.includes('SPOILER-GRENZE'));
 const j=g.spellcraftStoryCast('J');A.ok(j.text.includes('4 Meter'));A.equal(h.mana,m-sc.inspect('011').mana-fusion.quote('pair:011:schwebefeld',50,1,{master:false}));
 A.equal(g.spellcraftStoryCast('A'),null,'no seal, no anchor');s.spellcraft.seals={x:{id:'x',target:{kind:'story',district:'gosse',name:'Truhe'},grants:[]}};A.ok(g.spellcraftStoryCast('A').text.includes('Siegel'));
 A.ok(g.spellcraftStoryCast('T').text.includes('Nachbilder'));
});
test('decision 88: corpse spells are narrative casts outside combat (decision 69)',()=>{
 const {g,h}=setup({L:personal('leichenexplosion','corpse'),W:fusionEntry('pair:009:heiligeslicht','corpseFusion')});A.deepEqual(g.spellcraftStorySpells().map(([k])=>k).sort(),['L','W']);
 const m=h.mana,r=g.spellcraftStoryCast('L');A.equal(h.mana,m-3);A.ok(r.text.includes('nur erzählerisch'));
});
test('decision 89: fields, sound and barrier are narrative casts outside combat (decision 69)',()=>{
 const {g,h}=setup({F:fusionEntry('pair:arkanschild:runenwall','fieldFusion')});const m=h.mana,r=g.spellcraftStoryCast('F');A.equal(h.mana,m-4);A.ok(r.text.includes('nur erzählerisch'));
});
test('decision 90: Fluchbrechung frees only known curses up to rank + 1; a failure closes the curse for 24 hours',()=>{
 const {g,s,h}=setup({F:fusionEntry('pair:004:heiligeslicht','ritual',1)});const def=Object.keys(g.IT).find(k=>g.IT[k].k==='ruestung'&&!g.IT[k].curse),mk=(uid,rar,known)=>({uid,def,rar,bonus:{dmg:0,ac:0},x:0,y:0,curse:{id:1,known,last:null,n:0}});
 s.inv.items.push(mk('hidden',2,0),mk('weak',2,1),mk('strong',4,1));A.deepEqual(JSON.parse(JSON.stringify(g.spellcraftRitualCurses(1).map(x=>[x.it.uid,x.strength,x.ok]))),[['weak',1,true],['strong',3,false]],'the hidden curse is not shown');
 A.equal(g.spellcraftStoryCast('F','','curse:hidden'),null);A.equal(g.spellcraftStoryCast('F','','curse:strong'),null);const m=h.mana,t=g.gCombat2WorldMinute();
 g.math.random=()=>.001;let r=g.spellcraftStoryCast('F','','curse:weak');A.equal(h.mana,m-fusion.quote('pair:004:heiligeslicht',50,1,{master:false}));A.equal(g.gCombat2WorldMinute()-t,30);A.equal(r.rollOk,false);A.equal(g.spellcraftStoryCast('F','','curse:weak'),null,'closed');
 s.day++;h.mana=99;g.math.random=()=>.999;r=g.spellcraftStoryCast('F','','curse:weak');A.equal(r.rollOk,true);A.equal(s.inv.items.find(i=>i.uid==='weak').curse,undefined);A.ok(r.text.includes('ist gelöst'));
 h.mana=99;A.ok(g.spellcraftStoryCast('F','','other').text.includes('Haupthandlung'));
});
test('decision 90: Heilritual costs herbs and time, eases disease or an injury after a check',()=>{
 const {g,h}=setup({H:fusionEntry('pair:heiligeslicht:natur_heilung','ritual',2)});h.mats.kraeuter=5;h.disease=4;const k=Object.keys(g.INJ)[0];h.inj=[{k,d:3}];
 g.math.random=()=>.999;const m=h.mana,t=g.gCombat2WorldMinute(),r=g.spellcraftStoryCast('H','','disease');A.equal(r.rollOk,true);A.equal(h.disease,2);A.equal(h.mats.kraeuter,3);A.equal(h.mana,m-fusion.quote('pair:heiligeslicht:natur_heilung',50,2,{master:false}));A.equal(g.gCombat2WorldMinute()-t,45);
 g.spellcraftStoryCast('H','','inj:'+k);A.equal(h.inj[0].d,1);A.equal(h.mats.kraeuter,1);A.equal(g.spellcraftStoryCast('H','','disease'),null,'not enough herbs');A.equal(h.disease,2);
 h.mats.kraeuter=9;h.mana=99;g.math.random=()=>.001;A.equal(g.spellcraftStoryCast('H','','disease').rollOk,false);A.equal(h.disease,2);
});
test('decision 90: Tiersprache and Lichtlenkung are told with fixed limits; Titanenhand is narrative outside combat',()=>{
 const {g,h}=setup({T:personal('tiersprache','speech',2),L:fusionEntry('pair:heiligeslicht:umlenkfeld','single',2),H:fusionEntry('pair:006:012','single',1)},{tiersprache:30});A.deepEqual(g.spellcraftStorySpells().map(([k])=>k).sort(),['H','L','T']);
 const m=h.mana,t=g.spellcraftStoryCast('T');A.equal(h.mana,m-sc.inspect('tiersprache').mana);A.ok(t.text.includes('10 Minuten')&&t.text.includes('keine Kontrolle'));A.equal(h.coreXp.tiersprache,31);
 A.ok(g.spellcraftStoryCast('L').text.includes('2 Spiegelpunkte'));A.ok(g.spellcraftStoryCast('H').text.includes('nur erzählerisch'));
});
test('decision 91: curse sight reveals a hidden curse of the own equipment and nothing else',()=>{
 const {g,s,h}=setup({C:fusionEntry('pair:004:ERK-01:ALT-071','curseSight')});const def=Object.keys(g.IT).find(k=>g.IT[k].k==='ruestung'&&!g.IT[k].curse),it={uid:'c1',def,rar:2,bonus:{dmg:0,ac:0},x:0,y:0,curse:{id:1,known:0,last:null,n:0}};s.inv.items.push(it,{uid:'c2',def,rar:2,bonus:{dmg:0,ac:0},x:0,y:0});
 const m=h.mana,r=g.spellcraftStoryCast('C','','c1');A.equal(r.kind,'analysis');A.equal(h.mana,m-fusion.quote('pair:004:ERK-01:ALT-071',50,1,{master:false}));A.equal(it.curse.known,1);A.equal(it.curse.n,0,'not triggered');A.ok(r.lines[0].includes(g.CURSES[0][1]));
 A.ok(g.spellcraftStoryCast('C','','c2').lines[0].includes('kein Fluch'));A.equal(g.spellcraftStoryCast('C','','nope'),null);
});
test('decision 91: tracking is told with the spoiler limit; the Peilsender keeps rank marks for rank days',()=>{
 const {g,s,h}=setup({K:fusionEntry('pair:ERK-02:ERK-03','locate',2),P:fusionEntry('pair:009:ERK-03','locate',1),R:fusionEntry('pair:ERK-01:ERK-03','locate',1)});A.deepEqual(g.spellcraftStorySpells().map(([k])=>k).sort(),['K','P','R']);
 let m=h.mana;const k=g.spellcraftStoryCast('K');A.equal(h.mana,m-fusion.quote('pair:ERK-02:ERK-03',50,2,{master:false}));A.ok(k.text.includes('SPOILER-GRENZE')&&/auf etwa \d+(\.\d+)?° genau/.test(k.text)&&!/undefined|NaN/.test(k.text));
 A.equal(g.spellcraftStoryCast('P','',JSON.stringify({name:'  '})),null);g.spellcraftStoryCast('P','',JSON.stringify({name:'Mantel des Boten'}));const t=Object.values(g.spellcraftTags())[0];A.equal(t.name,'Mantel des Boten');
 m=h.mana;A.equal(g.spellcraftStoryCast('P','',JSON.stringify({name:'Karren'})),null,'rank I: one mark');A.equal(h.mana,m);A.ok(g.spellcraftStoryCast('P','',JSON.stringify({seek:t.id})).text.includes('Mantel des Boten'));
 s.day+=1;s.min+=1;A.equal(Object.keys(g.spellcraftTags()).length,0,'gone after a day');A.equal(g.spellcraftStoryCast('R','','item:nope'),null);A.ok(g.spellcraftStoryCast('R','','item:'+s.inv.items[0].uid).text.includes('erfinde keinen'));
});
test('decision 91: material repair in the adventure: armour and seals by the game, the rest told',()=>{
 const {g,s,h}=setup({W:fusionEntry('pair:016:funke','structureFusion',2),N:fusionEntry('pair:009:016','structureFusion',2),P:fusionEntry('pair:015:ERK-01:ALT-036','structureFusion',1),X:fusionEntry('pair:015:funke','structureFusion',1)});A.deepEqual(g.spellcraftStorySpells().map(([k])=>k).sort(),['N','P','W']);
 const def=Object.keys(g.IT).find(k=>g.IT[k].k==='ruestung'&&g.IT[k].ac),it={uid:'arm1',def,placed:true,bonus:{dmg:0,ac:0},x:0,y:0,dur:10};s.inv.items.push(it);A.equal(g.spellcraftStoryCast('W','','item:arm1').kind,'repair');A.ok(it.dur>=17);
 s.spellcraft.seals={x:{id:'x',rank:1,target:{kind:'story',district:s.loc,name:'Truhe'},grants:[]}};A.equal(g.spellcraftStoryCast('N','','seal:x').kind,'repair');A.equal(s.spellcraft.seals.x.rank,2);A.equal(g.spellcraftStoryCast('N','','seal:x'),null);
 A.ok(g.spellcraftStoryCast('W','','scene').text.includes('nur Metall'));A.ok(g.spellcraftStoryCast('P').text.includes('Bauteil'));
});
test('decision 92: spells without combat use gain mastery in the adventure, narrative casts of combat spells do not',()=>{
 const {g,h}=setup({K:fusionEntry('pair:ERK-02:ERK-03','locate'),W:fusionEntry('pair:arkanschild:runenwall','fieldFusion')});g.spellcraftStoryCast('K');A.equal(h.coreXp['pair:ERK-02:ERK-03'],1);g.spellcraftStoryCast('W');A.equal(h.coreXp['pair:arkanschild:runenwall'],undefined);h.mana=0;g.spellcraftStoryCast('K');A.equal(h.coreXp['pair:ERK-02:ERK-03'],1);
});
