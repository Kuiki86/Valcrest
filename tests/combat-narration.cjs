"use strict";
const A=require("node:assert/strict"),N=require("../data/combat-narration.js");
const initial=N.create();
let l=N.append(initial,[{type:"move",actorId:"hero",x:2,y:3},{type:"damage",targetId:"e1",damage:3},{type:"ignite",objectId:"hay"},{type:"damage",targetId:"secret",damage:9,hidden:true}]);
A.equal(initial.entries.length,0);A.equal(l.entries.length,3);
let r=N.route(l);A.equal(r.requestAI,false);A.equal(r.delta,null);A.equal(r.local.length,2);A.equal(r.cursor,3);
A.equal(N.route(l,{after:3}).local.length,0);
l=N.append(l,[{type:"bossPhase",targetId:"boss"},{type:"spread",objectId:"crate"}]);
r=N.route(l,{after:3});A.equal(r.requestAI,true);A.deepEqual(r.delta.e.map(e=>e.k),["bph","spr"]);A.ok(!JSON.stringify(r.delta).includes("secret"));A.equal(r.cursor,5);
A.equal(N.route(l,{after:3,allowAI:false}).requiresStoryFallback,true);
A.equal(N.route(l,{after:3,allowAI:false}).delta,null);
A.equal(N.route(l,{maxEvents:1}).delta.e[0].k,"bph");
A.throws(()=>N.append(l,[{type:"invented"}]));
let ordinary=N.create();for(let i=0;i<1000;i++)ordinary=N.append(ordinary,[{type:"attack"},{type:"damage",damage:2},{type:"move"}]);
A.equal(N.route(ordinary).requestAI,false);A.equal(N.route(ordinary).delta,null);A.equal(ordinary.entries.length,3000);
console.log("Engine-first event routing and 1000 ordinary action cycles passed");

const finaleLedger=N.append(N.create(),[
 {type:"ignite",objectId:"hay",x:1,y:1},
 {type:"burnTick",objectId:"hay",x:1,y:1},
 {type:"ignite",objectId:"hay",x:2,y:1},
 {type:"conduct",objectId:"pipe",x:3,y:1},
 {type:"dry",objectId:"crate"},
 {type:"extinguish",objectId:"crate"},
 {type:"damage",targetId:"secret",damage:99,hidden:true},
 {type:"damage",targetId:"undiscovered",damage:99,discovered:false}
]);
const snapshot=JSON.stringify(finaleLedger);
const summary=N.finale(finaleLedger);
A.deepEqual(summary.map(e=>e.k),["ign","con","dry","ext"]);
A.deepEqual(summary[0].p,[2,1]);
A.ok(!JSON.stringify(summary).includes("secret"));
A.ok(!JSON.stringify(summary).includes("undiscovered"));
A.equal(JSON.stringify(finaleLedger),snapshot);
A.equal(N.finale(finaleLedger,{maxEvents:2}).length,2);
A.deepEqual(N.finale(null),[]);
A.equal(N.finale(ordinary).length,1);
A.equal(N.route(ordinary).requestAI,false);
const host=require('./helpers/game-source.cjs').html();
for(const kind of ["combatEnd","fled","duel","parley","surrender"])A.ok(host.includes("kind:'"+kind+"'")&&new RegExp("kind:'"+kind+"'[^}]{0,80}combatFinale:gCombat2Finale\\(c\\)").test(host),kind);
A.ok(host.includes("ENGINE-ERGEBNIS VERBINDLICH"));
A.ok(host.includes("dm({kind:'survived',combatFinale,text:"));
console.log("Compact combat finale and host wiring assertions passed");

let highlights=[];
const sword={kind:"weapon",name:"Langschwert",element:"phys",target:"Wächter",result:"critical"};
highlights=N.actionHighlights(highlights,sword);
highlights=N.actionHighlights(highlights,sword);
A.equal(highlights.length,1);
for(let i=0;i<100;i++)highlights=N.actionHighlights(highlights,{kind:"spell",name:"Blitz "+i,element:"blitz",target:"Wächter",result:"hit"});
A.equal(highlights.length,24);
A.ok(highlights.some(e=>e.result==="critical"));
A.equal(highlights.at(-1).name,"Blitz 99");
A.equal(N.actionHighlights(highlights,{kind:"spell",name:"Unbestätigt",result:"invented"}),highlights);
// Order is kept: a non-consecutive repeat is a new step, a direct repeat is counted; round and ledger position are kept.
let order=[];for(const [n,r] of [["A",1],["B",1],["A",2],["A",2]])order=N.actionHighlights(order,{kind:"weapon",name:n,target:"W",result:"hit",round:r,at:r*10});
A.deepEqual(order.map(e=>[e.name,e.r,e.at,e.x||1]),[["A",1,10,1],["B",1,10,1],["A",2,20,2]]);
A.ok(host.includes("combatFinale=U.death?.combatFinale"));
A.ok(host.includes("dm({kind:'wake',combatFinale,text:"));
A.ok(host.includes("gCombat2ActionHighlight(c,{kind:SR.kind"));
console.log("Bounded confirmed action highlights and death rewind wiring passed");

let dramatic=N.actionHighlights([],{kind:"spell",name:"Heillicht",element:"licht",target:"Held",result:"heal"});
dramatic=N.actionHighlights(dramatic,{kind:"spell",name:"Feuersturm",element:"feuer",target:"Held",result:"backfire"});
dramatic=N.actionHighlights(dramatic,{kind:"weapon",name:"Langschwert",target:"Wächter",result:"defeated"});
for(let i=0;i<30;i++)dramatic=N.actionHighlights(dramatic,{kind:"spell",name:"Funke "+i,result:"miss"});
const chosen=N.selectActions(dramatic,12);
A.equal(chosen.length,12);
A.ok(chosen.some(e=>e.result==="heal"));
A.ok(chosen.some(e=>e.result==="backfire"));
A.ok(chosen.some(e=>e.result==="defeated"));
A.ok(chosen.some(e=>e.name==="Funke 29"));
A.deepEqual(N.selectActions(null),[]);
for(const effect of ["heal","shield","levitate","deflect","haste","coat","trap","persist","delayed","backfire","fizzle","enemyHeal","surge","miss","blocked"])A.ok(host.includes("mark('"+effect+"'"),effect);
console.log("Resolved magic and priority-based finale selection passed");

const hostile={narration:"Der Kampf ist vorbei.",options:[{text:"Mit dem Wächter sprechen",check:{dc:30},gold:999},"Weitergehen"],gold:1000,geld:{gold:1000},hp:15,mana:5,loot:[{type:"beliebig"}],combat:{name:"Neuer Gegner"},quest:{done:"q"},xp:500,auftrag:{id:"a"},npcs:[{name:"Wächter",rel:20}],loc:"hain",minuten:60,check:{dc:10},unknownEffect:true};
const hostileSnapshot=JSON.stringify(hostile);
A.deepEqual(N.narrativeOnly(hostile),{narration:"Der Kampf ist vorbei.",options:["Mit dem Wächter sprechen","Weitergehen"]});
A.equal(JSON.stringify(hostile),hostileSnapshot);
A.deepEqual(N.narrativeOnly(null),{narration:"",options:[]});
for(const kind of ["combatEnd","fled","duel","parley","surrender","survived"])A.equal(N.isFinaleAction({kind}),true);
A.equal(N.isFinaleAction({kind:"wake",combatFinale:{actions:[]}}),true);
A.equal(N.isFinaleAction({kind:"wake"}),false);
A.equal(N.isFinaleAction({kind:"free"}),false);
let enemyEvents=[];
for(const mode of ["melee","ranged","power"])enemyEvents=N.actionHighlights(enemyEvents,{kind:"enemy",name:"Wächter",element:"phys",target:"Held",result:"hit",mode});
A.equal(enemyEvents.length,3);
enemyEvents=N.actionHighlights(enemyEvents,{kind:"enemy",name:"Wächter",result:"reinforce"});
A.ok(N.selectActions(enemyEvents,1).some(e=>e.result==="reinforce"));
const applyStart=host.indexOf("function applyEffects(j,e,a){");
const applyEnd=host.indexOf("const proposed=dmValidateProposals(j);",applyStart);
A.ok(applyStart>=0&&applyEnd>applyStart);
const narrativeStart=host.indexOf("function dmNarrativeOnlyTurn(a){");
const narrativeEnd=host.indexOf("function buildPrompt(a)",narrativeStart);
A.ok(narrativeStart>=0&&narrativeEnd>narrativeStart);
const storyStart=host.indexOf("const dmOptions=");
A.ok(storyStart>=0&&storyStart<applyStart);
// Knappe Ersatzteile für den Rest des Spiels; geprüft wird, dass der Abschluss nur Geschichte schreibt.
const stubs="const num=(v,d=0)=>Number.isFinite(+v)?+v:d,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),SK={Einblick:'WEI'},ST=['STR'],TALENTS={},talRank=()=>0,rc11ProbeContext=()=>null,garAnlass=()=>({}),optFight=()=>false,stageOf=o=>o.rel>9?'Bekannt':'Fremd',npcKnowledgeWitnesses=()=>new Set(S.present||[]),memAdd=(n,t)=>{(S.npcs[n].mem=S.npcs[n].mem||[]).push(t)},applyScene=j=>{if(j.szene)S.scene=j.szene;if(j.kanon)S.kanon=[...(S.kanon||[]),...j.kanon]};";
const guard=new Function("S","globalThis","j","e","a",stubs+host.slice(narrativeStart,narrativeEnd)+host.slice(storyStart,applyEnd)+"throw Error('regular effect path');} return applyEffects(j,e,a);");
for(const kind of ["combatEnd","fled","duel","parley","surrender","survived","wake"]){
 const S={day:4,loc:'arkanum',min:600,quests:[],hero:{hp:3,mana:2,cu:17},inv:{items:[]},combat:null,pending:{old:true},opts:[],npcs:{},memory:[],present:[]};
 const mech=()=>JSON.stringify({hero:S.hero,inv:S.inv,combat:S.combat,loc:S.loc,min:S.min,quests:S.quests,day:S.day});
 const before=mech();
 guard(S,{ValcrestCombatNarration:N},hostile,{chips:[]},{kind,combatFinale:{}});
 A.equal(mech(),before);
 A.equal(S.npcs["Wächter"].rel,5);
 A.equal(S.pending,null);
 A.deepEqual(S.opts,[{t:"Mit dem Wächter sprechen",c:null,lock:null},{t:"Weitergehen",c:null,lock:null}]);
}
{
 const S={day:4,npcs:{},memory:[],present:[],opts:[]};
 guard(S,{ValcrestCombatNarration:N},{narration:"x",options:[{text:"Fragen",check:{skill:"Einblick",dc:12}}],szene:{ort:"Duellsaal",anwesend:[],lage:"ruhig",loc:"hafen"},anwesend:["Ilka",7],npcs:[{name:"Ilka",rel:-90,note:"verlor",erinnerung:"kalt",romanze:true,geheimnis:"g"},{name:"__proto__",rel:5},{name:"Fern",note:"war nicht da"}],memory:"m".repeat(400),kanon:["Fakt",{}]},{chips:[]},{kind:"duel"});
 A.deepEqual(S.scene,{ort:"Duellsaal",anwesend:[],lage:"ruhig"});A.deepEqual(S.present,["Ilka"]);A.deepEqual(S.kanon,["Fakt"]);
 A.deepEqual(S.npcs.Ilka,{role:"",rel:-5,notes:["verlor"],por:1,mem:["kalt"]});A.deepEqual(S.npcs.Fern.notes,[]);A.deepEqual(Object.keys(S.npcs),["Ilka","Fern"]);
 A.equal(S.memory[0].length,"Tag 4: ".length+220);A.equal(S.opts[0].c.skill,"Einblick");A.equal(S.opts[0].c.dc,12);
}
A.throws(()=>guard({}, {ValcrestCombatNarration:N},hostile,{}, {kind:"free"}),/regular effect path/);
console.log("Finale authority guard, malicious effects and enemy mode regression passed");

const packet={id:"test-123",actions:chosen,environment:summary};
const compact=N.promptPacket(packet);
A.equal(compact.actions.length,12);
A.equal(compact.actions[0].length,6);
A.equal(compact.environment.length,summary.length);
A.ok(!JSON.stringify(compact).includes("test-123"));
const fullBytes=Buffer.byteLength(JSON.stringify({actions:packet.actions,environment:packet.environment}));
const compactBytes=Buffer.byteLength(JSON.stringify(compact));
A.ok(compactBytes<fullBytes);
A.equal(N.finaleKey({kind:"combatEnd",combatFinale:packet}),"combat-final:test-123");
A.equal(N.finaleKey({kind:"free",combatFinale:packet}),null);
A.equal(N.finaleKey({kind:"combatEnd",combatFinale:{id:"bad id"}}),null);
A.equal(N.finaleKey({kind:"combatEnd",combatFinale:JSON.parse(JSON.stringify(packet))}),"combat-final:test-123");
A.ok(host.includes("if(ledFind(finaleKey))return;a._eid=finaleKey;"));
A.ok(host.includes("if(finaleKey){e.combatFinaleId=finaleKey;"));
A.ok(host.includes("c.combat2FinaleId||(c.combat2FinaleId=rid())"));
console.log("Finale packet: "+fullBytes+" bytes -> "+compactBytes+" bytes; stable transaction key checks passed");

const pending=N.pendingFinale({kind:"combatEnd",text:"Sieg über Wächter",boss:true,combatFinale:packet});
A.equal(pending.key,"combat-final:test-123");
A.equal(pending.action._eid,pending.key);
A.deepEqual(N.recoverFinale(JSON.parse(JSON.stringify(pending)),[]),pending.action);
A.equal(N.recoverFinale(pending,[{id:pending.key}]),null);
A.equal(N.recoverFinale({...pending,key:"wrong"},[]),null);
A.equal(N.pendingFinale({kind:"free",combatFinale:packet}),null);
A.ok(host.includes("S.combat2PendingFinale=N.pendingFinale(a)"));
A.ok(host.includes("if(finaleKey){save();await flush();}"));
A.ok(host.includes("delete S.combat2PendingFinale"));
A.ok(host.includes("const recoveredFinale=gCombat2RecoverFinale()"));
const recoveryStart=host.indexOf("function gCombat2RecoverFinale(){");
const recoveryEnd=host.indexOf("\nasync function dm(a)",recoveryStart);
A.ok(recoveryStart>=0&&recoveryEnd>recoveryStart);
const recoverHost=new Function("S","U","globalThis","persistInit","save",host.slice(recoveryStart,recoveryEnd)+";return gCombat2RecoverFinale();");
const recoveredState={combat:null,combat2PendingFinale:JSON.parse(JSON.stringify(pending)),log:[],hero:{hp:9,cu:50}};
const recoveredUI={};let saves=0;
A.equal(recoverHost(recoveredState,recoveredUI,{ValcrestCombatNarration:N},()=>({ledger:[]}),()=>saves++),true);
A.equal(recoveredState.log.length,1);
A.equal(recoveredUI.retry.a._eid,pending.key);
A.deepEqual(recoveredState.hero,{hp:9,cu:50});
A.equal(recoverHost(recoveredState,recoveredUI,{ValcrestCombatNarration:N},()=>({ledger:[]}),()=>saves++),true);
A.equal(recoveredState.log.length,1);
A.equal(recoverHost(recoveredState,recoveredUI,{ValcrestCombatNarration:N},()=>({ledger:[{id:pending.key}]}),()=>saves++),false);
A.equal(recoveredState.combat2PendingFinale,undefined);
A.equal(recoveredUI.retry,null);
console.log("Pending finale round-trip, recovery and committed duplicate regression passed");

let bossHighlights=[];
for(const [ability,result] of [["Schattenstich","hit"],["Sturmfrucht","blocked"],["Kanonensalve","hit"],["Kraftangriff","dodge"],["Schattenvorbereitung","ambush"]])bossHighlights=N.actionHighlights(bossHighlights,{kind:"enemy",name:"Boss",target:"Held",element:"blitz",mode:"power",ability,result});
for(let i=0;i<100;i++)bossHighlights=N.actionHighlights(bossHighlights,{kind:"weapon",name:"Waffe "+i,target:"Boss",result:"hit"});
const cinematic=N.selectActions(bossHighlights,4);
A.deepEqual(cinematic.map(e=>e.ability),["Schattenstich","Sturmfrucht","Kanonensalve","Kraftangriff"]);
A.deepEqual(cinematic.map(e=>e.result),["hit","blocked","hit","dodge"]);
A.equal(N.promptPacket({actions:cinematic}).actions[1][6],"Sturmfrucht");
A.ok(host.includes("BOSS-DRAMATURGIE:"));
A.ok(host.includes("Eine bloße Vorbereitung (ambush, chargeAttack) ist keine ausgeführte Attacke."));
A.ok(host.includes("Bei blocked, miss oder dodge keinen erlittenen Treffer"));
for(const name of ["Schattenstich","Sturmfrucht","Kanonensalve","Schleimteilung","Mech-Ausstieg","Raserei"])A.ok(host.includes("'"+name+"'"),name);
console.log("Cinematic boss attack priority and outcome constraints passed");

let legendary=[];
legendary=N.actionHighlights(legendary,{kind:"artifact",name:"Phönixfeder",result:"rescue",target:"Held",element:"feuer"});
legendary=N.actionHighlights(legendary,{kind:"artifact",name:"Magischer Schild",result:"reflect",target:"Boss",element:"blitz"});
legendary=N.actionHighlights(legendary,{kind:"enemy",name:"Eisenbart",result:"hit",target:"Held",mode:"power",ability:"Sturmfrucht"});
legendary=N.actionHighlights(legendary,{kind:"weapon",name:"Langschwert",result:"counter",target:"Boss",ability:"Meisterduellant: Konter"});
for(let i=0;i<100;i++)legendary=N.actionHighlights(legendary,{kind:"weapon",name:"Waffe "+i,target:"Boss",result:"hit"});
A.equal(N.selectActions(legendary,1)[0].result,"rescue");
A.deepEqual(N.selectActions(legendary,4).map(e=>e.result),["rescue","reflect","hit","counter"]);
A.equal(N.promptPacket({actions:N.selectActions(legendary,4)}).actions[3][6],"Meisterduellant: Konter");
A.ok(host.includes("h.hp=1;gCombat2ArtifactHighlight(c,itemName(it),'rescue')"));
A.ok(host.includes("h.hp=1;gCombat2ArtifactHighlight(c,'Phönixfeder','rescue'"));
A.ok(host.includes("if(f.hp<before)gCombat2ArtifactHighlight(c,'Aegis-Nova'"));
A.ok(host.includes("ARTEFAKT-WENDEPUNKTE:"));
console.log("Legendary rescue priority and actual defensive outcome integration passed");
