/* Engine-first narration bridge. Consumes authoritative, already resolved events. */
(function(root,factory){if(typeof module==="object"&&module.exports)module.exports=factory();else root.ValcrestCombatNarration=factory();})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const rules=Object.freeze({
move:["mov",0],attack:["atk",0],miss:["mis",0],damage:["dmg",1],heal:["hel",1],status:["sts",1],ignite:["ign",1],spread:["spr",1],burnTick:["brn",1],destroyed:["dst",1],struck:["str",1],overturned:["ovt",1],pushed:["psh",0],rotated:["rot",0],operated:["opr",1],extinguished:["ext",1],flare:["flr",1],conduct:["con",1],freeze:["frz",1],steam:["stm",1],overload:["ovl",1],fallingObject:["fal",1],windIgnite:["win",1],earthWall:["ert",1],machineDisabled:["sab",1],oilSpilled:["oil",1],lanternBroken:["lan",1],runeActivated:["run",1],charge:["chg",0],reflect:["ref",0],refract:["rfr",0],absorb:["abs",1],amplify:["amp",0],melt:["mlt",1],dry:["dry",1],extinguish:["ext",1],heat:["hot",0],thermalReaction:["thr",1],disperse:["dsp",0],bossPhase:["bph",2],storyChoice:["cho",2],surrender:["sur",2],storyCombatEnd:["end",2],combatEnd:["fin",1],freeAction:["fre",2]
});
const text={
dmg:["Schaden wird verursacht.","Der Treffer zeigt Wirkung."],hel:["Lebenskraft kehrt zurück."],mis:["Der Angriff verfehlt sein Ziel."],ign:["Flammen erfassen das Objekt.","Das Material fängt Feuer."],spr:["Das Feuer greift auf die Umgebung über."],brn:["Die Flammen zehren am Material."],dst:["Das Objekt zerbricht."],str:["Der Schlag trifft das Objekt."],ovt:["Der Tisch kippt um und bietet Deckung."],opr:["Der Mechanismus setzt sich in Bewegung."],ext:["Die Flammen erlöschen."],flr:["Eine Stichflamme lodert auf."],con:["Elektrische Energie breitet sich aus."],frz:["Frost überzieht die Oberfläche."],stm:["Dampf steigt auf."],ovl:["Arkane Energie entlädt sich."],fal:["Die Last stürzt herab."],win:["Der Wind treibt die Flammen weiter."],ert:["Gestein erhebt sich als Deckung."],sab:["Die Maschine verstummt."],oil:["Öl breitet sich aus."],lan:["Die Laterne zerbricht und Feuer entsteht."],run:["Die Rune leuchtet auf."],abs:["Der Kristall verschluckt das Licht."],mlt:["Das Eis schmilzt."],dry:["Die Hitze trocknet das Material."],thr:["Die Elemente reagieren miteinander."],fin:["Der Kampf endet."]
};
const safeId=x=>typeof x==="string"&&/^[A-Za-z0-9:_-]{1,80}$/.test(x)?x:null;
function normalize(e,seq){if(!e||!Object.hasOwn(rules,e.type))throw Error("Unknown combat event");const [code,level]=rules[e.type];const out={q:seq,k:code,l:level};for(const [src,dst] of [["actorId","a"],["targetId","t"],["instanceId","i"],["objectId","o"],["status","s"],["state","st"]]){const v=safeId(e[src]);if(v!==null)out[dst]=v;}if(Number.isInteger(e.x)&&Number.isInteger(e.y)&&e.x>=0&&e.y>=0)out.p=[e.x,e.y];for(const [src,dst] of [["damage","d"],["hp","h"],["amount","n"],["round","r"]])if(Number.isFinite(e[src]))out[dst]=e[src];return out;}
function append(ledger,events){if(!ledger||!Number.isSafeInteger(ledger.next)||ledger.next<1||!Array.isArray(ledger.entries)||!Array.isArray(events))throw Error("Invalid ledger");const incoming=events.filter(e=>e&&e.hidden!==true&&e.discovered!==false).map((e,i)=>normalize(e,ledger.next+i));return {next:ledger.next+incoming.length,entries:[...ledger.entries,...incoming]};}
function create(){return {next:1,entries:[]};}
function route(ledger,{after=0,allowAI=true,maxEvents=24}={}){if(!Number.isSafeInteger(after)||after<0||!Number.isInteger(maxEvents)||maxEvents<1||maxEvents>100)throw Error("Invalid narrative options");const fresh=ledger.entries.filter(e=>e.q>after);const story=fresh.some(e=>e.l===2);const local=fresh.filter(e=>e.l===1).map(e=>{const variants=text[e.k]||["Die Umgebung verändert sich."];return {q:e.q,text:variants[e.q%variants.length]};});const relevant=fresh.filter(e=>e.l>0);const selected=relevant.filter(e=>e.l===2).concat(relevant.filter(e=>e.l===1).slice().reverse()).slice(0,maxEvents).sort((a,b)=>a.q-b.q);return {level:story&&allowAI?2:local.length||story?1:0,requestAI:story&&allowAI,local,delta:story&&allowAI?{v:1,e:selected.map(({l,...e})=>e),omitted:relevant.length-selected.length}:null,cursor:fresh.length?fresh[fresh.length-1].q:after,requiresStoryFallback:story&&!allowAI};}
// Compact, authoritative highlights for a single post-combat narrative request.
// Resolved action highlights are kept apart from repetitive environment logs.
function priority(e){if(e.result==="rescue")return 5;if(e.kind==="fall")return e.result==="fatal"?3:e.result==="severe"?2:1;if(e.kind==="enemy"&&e.mode==="power"&&e.ability&&["hit","blocked","miss","critical","dodge"].includes(e.result))return 4;return ["defeated","phase","backfire","enemyHeal","reflect","counter","nova","reinforce","split","eject","surrender","escape"].includes(e.result)?3:["critical","heal","shield","haste","surge","persist","deflect","levitate","chargeAttack","dodge","rage","corrode","poison","ambush"].includes(e.result)?2:1;}
function selectActions(entries,max=12){
 const list=Array.isArray(entries)?entries:[];
 return list.map((e,i)=>({e,i})).sort((a,b)=>priority(b.e)-priority(a.e)||b.i-a.i).slice(0,max).sort((a,b)=>a.i-b.i).map(v=>v.e);
}
function actionHighlights(previous,event){
 const list=Array.isArray(previous)?previous:[];
 if(event?.kind==="fall"){if(!["scratch","light","moderate","severe","fatal"].includes(event.result))return list;}else if(!event||!["weapon","spell","enemy","artifact"].includes(event.kind)||!["hit","miss","critical","defeated","blocked","heal","shield","levitate","deflect","haste","coat","trap","persist","delayed","backfire","fizzle","enemyHeal","surge","phase","reinforce","chargeAttack","dodge","split","eject","surrender","escape","rage","corrode","poison","ambush","rescue","reflect","counter","nova","absorb","sound","investigate"].includes(event.result))return list;
 const clean=v=>typeof v==="string"?v.replace(/[\u0000-\u001f\u007f]/g," ").slice(0,100):"";
 const e={kind:event.kind,name:clean(event.name),element:clean(event.element),target:clean(event.target),result:event.result};if(event.kind==="enemy"&&["melee","ranged","power"].includes(event.mode))e.mode=event.mode;
 if(!e.name)return list;
 if(["enemy","artifact","weapon"].includes(event.kind)&&typeof event.ability==="string"&&event.ability)e.ability=clean(event.ability);
 // Order matters for the story: a repeat of the immediately preceding action is counted (x), any other action is
 // appended in sequence. r = combat round, at = ledger position when it happened (to interleave environment events).
 if(Number.isInteger(event.round)&&event.round>=0)e.r=event.round;if(Number.isInteger(event.at)&&event.at>=0)e.at=event.at;
 const id=v=>JSON.stringify([v.kind,v.name,v.element,v.target,v.result,v.mode,v.ability,v.r]);
 const next=list.slice();const last=next[next.length-1];
 if(last&&id(last)===id(e)){next[next.length-1]={...last,x:(last.x||1)+1};return next;}
 next.push(e);
 // Reserve the most significant outcomes, then recent distinct actions.
 if(next.length>24){let i=0;for(let j=1;j<next.length;j++)if(priority(next[j])<priority(next[i]))i=j;next.splice(i,1);}
 return next;
}
function finale(ledger,{maxEvents=12}={}){
 if(!ledger||!Array.isArray(ledger.entries))return [];
 const candidates=ledger.entries.filter(e=>e.l>0&&e.k!=="brn");
 const unique=new Map();
 for(const e of candidates){const id=[e.k,e.a,e.t,e.o,e.st].join(":");unique.set(id,e);}
 return [...unique.values()].sort((a,b)=>a.q-b.q).slice(-maxEvents).map(({l,...e})=>e);
}
// Combat closure may only narrate and present future choices, never apply effects.
function isFinaleAction(a){return !!a&&(["combatEnd","fled","duel","parley","surrender","survived"].includes(a.kind)||(a.kind==="wake"&&!!a.combatFinale));}
function narrativeOnly(j){
 const out={narration:typeof j?.narration==="string"?j.narration:"",options:[]};
 if(Array.isArray(j?.options))out.options=j.options.slice(0,5).map(o=>typeof o==="string"?o:typeof o?.text==="string"?o.text:"").filter(Boolean);
 return out;
}
// Story facts that outlast the fight (place, people, memory). Everything mechanical stays with the engine.
function closureStory(j){
 const o=j&&typeof j==="object"?j:{},t=(v,n)=>typeof v==="string"?v.trim().slice(0,n):"";
 const out={anwesend:(Array.isArray(o.anwesend)?o.anwesend:[]).filter(x=>typeof x==="string"&&x.trim()).map(x=>x.slice(0,40)).slice(0,8),npcs:[],kanon:(Array.isArray(o.kanon)?o.kanon:[]).filter(x=>typeof x==="string").slice(0,3),memory:t(o.memory,220)};
 if(o.szene&&typeof o.szene==="object"&&!Array.isArray(o.szene)&&t(o.szene.ort,90))out.szene={ort:o.szene.ort,anwesend:o.szene.anwesend,lage:o.szene.lage};
 for(const n of (Array.isArray(o.npcs)?o.npcs:[]).slice(0,4)){
  const name=t(n?.name,40);if(!name||Object.hasOwn(Object.prototype,name))continue;
  const rel=Number(n.rel);
  out.npcs.push({name,role:t(n.role,60),g:n.g==="w"||n.g==="m"?n.g:"",rel:Number.isFinite(rel)?Math.max(-5,Math.min(5,Math.round(rel))):0,note:t(n.note,140),erinnerung:t(n.erinnerung,100)});
 }
 return out;
}
// Internal closure identity never needs to be sent to the storyteller.
function finaleKey(a){const id=a?.combatFinale?.id;return isFinaleAction(a)&&typeof id==="string"&&/^[a-z0-9:-]{1,80}$/.test(id)?"combat-final:"+id:null;}
function promptPacket(packet){
 const p=packet||{};
 return {actions:(Array.isArray(p.actions)?p.actions:[]).slice(0,12).map(e=>[e.kind,e.name,e.element,e.target,e.result,e.mode||"",...(e.ability?[e.ability]:[]) ]),environment:(Array.isArray(p.environment)?p.environment:[]).slice(0,12).map(e=>({k:e.k,...(e.o?{o:e.o}:{}),...(e.p?{p:e.p}:{}),...(e.st?{st:e.st}:{}),...(e.t?{t:e.t}:{}),...(e.s?{s:e.s}:{})}))};
}
// Persist only the closure action; no API responses or credentials.
function pendingFinale(a){
 const key=finaleKey(a);if(!key)return null;
 return {key,action:{kind:a.kind,text:typeof a.text==="string"?a.text.slice(0,2000):"",boss:!!a.boss,vio:typeof a.vio==="string"?a.vio.slice(0,100):null,combatFinale:JSON.parse(JSON.stringify(a.combatFinale)),_eid:key}};
}
function recoverFinale(p,ledger){
 if(!p||!p.action||p.key!==finaleKey(p.action)||!p.key)return null;
 if(Array.isArray(ledger)&&ledger.some(e=>e.id===p.key))return null;
 return p.action;
}
return Object.freeze({version:"2.0-engine-first-alpha",create,append,route,finale,actionHighlights,selectActions,isFinaleAction,narrativeOnly,closureStory,finaleKey,promptPacket,pendingFinale,recoverFinale});
});
