'use strict';
// Trusted host adapter; pure copy-on-write helpers for the existing creature record.
// No independent NPC registry, RNG state, scheduler or DM state mutation.
const {createHash}=require('node:crypto');
const {ok,id,int}=require('./modular_transaction');
const cl=structuredClone, own=Object.hasOwn;
const dimensions=['curiosity','courage','aggression','sociability','distrust','playfulness','patience','loyalty','territoriality','foodDrive'];
// Fantasy archetypes, NOT zoological claims. Numbers provisional.
const data={
 wolf:[[65,75,60,80,65,35,65,85,80,85],['scent','hearing','sight'],'Rudel und Jagd','direkt, ernst'],
 fox:[[85,45,35,35,80,60,65,35,65,85],['scent','hearing','sight'],'Nahrung und Sicherheit','spitzfindig, vorsichtig'],
 raven:[[90,55,25,70,65,85,40,45,45,75],['sight','hearing'],'Nahrung und interessante Dinge','frech, verspielt'],
 owl:[[55,50,40,25,65,20,90,35,65,80],['sight','hearing'],'Ruhe und Jagd','bedächtig, knapp'],
 cat:[[80,55,40,35,65,75,60,35,75,70],['sight','hearing','scent'],'Komfort und Freiheit','stolz, unabhängig'],
 dog:[[75,65,30,90,30,85,55,90,50,80],['scent','hearing','sight'],'Bezugsperson und Belohnung','freundlich, begeistert'],
 horse:[[55,40,20,85,60,40,60,70,35,70],['sight','hearing','scent'],'Sicherheit und Herde','sensibel, zurückhaltend'],
 rat:[[85,35,30,65,80,55,55,45,50,90],['scent','hearing','touch','sight'],'Nahrung und Verstecke','hastig, neugierig'],
 bear:[[60,85,60,25,65,30,70,30,80,90],['scent','hearing','sight'],'Nahrung und Ruhe','knapp, bestimmt'],
 deer:[[55,25,15,75,80,35,55,55,35,75],['scent','hearing','sight'],'Sicherheit und Herde','vorsichtig, nervös'],
 snake:[[35,45,45,10,75,5,95,10,65,65],['scent','vibration','sight'],'Wärme und Jagd','langsam, knapp'],
 spider:[[35,45,55,10,60,5,95,10,85,75],['vibration','touch'],'Beute und Netz','fremdartig, knapp'],
 boar:[[55,80,75,60,65,25,40,60,75,90],['scent','hearing','sight'],'Nahrung und Schutz','grob, direkt'],
 squirrel:[[85,35,25,40,75,70,30,35,65,90],['sight','hearing','scent'],'Vorräte und Sicherheit','geschäftig, sprunghaft'],
 eagle:[[55,80,55,20,65,25,65,35,80,75],['sight','hearing'],'Jagd und Revier','stolz, knapp'],
 crow:[[90,60,30,80,60,80,45,55,50,80],['sight','hearing'],'Nahrung und interessante Dinge','schalkhaft, einfallsreich']};
const labels={curiosity:['desinteressiert','neugierig'],courage:['scheu','mutig'],aggression:['friedlich','reizbar'],sociability:['einzelgängerisch','gesellig'],distrust:['zutraulich','misstrauisch'],playfulness:['ernst','verspielt'],patience:['ungeduldig','geduldig'],loyalty:['unabhängig','bindungsorientiert'],territoriality:['umherziehend','territorial'],foodDrive:['wenig futterorientiert','futterorientiert']};
const senses=['sight','hearing','scent','touch','vibration','magic'];
const modes=['need','emotion','question','observation','trail','direction','complex'];
const minRank={need:1,emotion:1,question:2,observation:3,trail:3,direction:3,complex:4};
const clamp=n=>Math.min(100,Math.max(0,n));
const text=(v,max=240)=>typeof v==='string'&&v.length>0&&v.length<=max&&!/[\x00-\x1f\x7f]/.test(v);
const map=v=>v&&typeof v==='object'&&!Array.isArray(v);
const validTraits=v=>map(v)&&Object.keys(v).length===dimensions.length&&dimensions.every(k=>own(v,k)&&int(v[k],0,100));
function profile(species){ok(id(species),'INVALID_SPECIES');const p=own(data,species)?data[species]:null;return p?{base:Object.fromEntries(dimensions.map((k,i)=>[k,p[0][i]])),senses:cl(p[1]),motivation:p[2],speechStyle:p[3],known:true}:{base:Object.fromEntries(dimensions.map(k=>[k,50])),senses:[],motivation:'unbekannt',speechStyle:'einfach, vorsichtig',known:false};}
function validate(c){const p=c?.personality;ok(id(c?.id)&&id(c.species)&&p?.version===1&&p.creatureId===c.id&&p.species===c.species&&validTraits(p.traits)&&Array.isArray(p.senses)&&new Set(p.senses).size===p.senses.length&&p.senses.every(x=>senses.includes(x))&&text(p.motivation)&&text(p.speechStyle)&&int(p.cognitiveRank,1,5)&&map(p.condition)&&['hunger','fear','injury'].every(k=>int(p.condition[k],0,100))&&map(p.relationships)&&map(p.memories)&&map(p.appliedInteractions),'INVALID_CREATURE_PERSONALITY');
 for(const [k,v] of Object.entries(p.relationships))ok(id(k)&&int(v,0,100),'INVALID_RELATIONSHIP');
 for(const [k,m] of Object.entries(p.memories))ok(id(k)&&m.id===k&&id(m.eventId)&&int(m.minute)&&p.senses.includes(m.sense)&&own(minRank,m.kind)&&text(m.description)&&int(m.certainty,0,100),'INVALID_MEMORY');
 for(const [k,v] of Object.entries(p.appliedInteractions))ok(id(k)&&id(v.viewerId)&&id(v.kind)&&int(v.delta,-100,100),'INVALID_INTERACTION');return true;}
function initialize(creature,{worldSeed,hostProfile}={}){ok(id(creature?.id)&&id(creature.species)&&text(worldSeed,200),'INVALID_CREATURE_SEED');if(creature.personality){validate(creature);return cl(creature);}const b=profile(creature.species),h=hostProfile??{};ok(map(h)&&(!own(h,'base')||validTraits(h.base))&&(!own(h,'senses')||Array.isArray(h.senses)&&new Set(h.senses).size===h.senses.length&&h.senses.every(x=>senses.includes(x)))&&(!own(h,'cognitiveRank')||int(h.cognitiveRank,1,5))&&(!own(h,'motivation')||text(h.motivation))&&(!own(h,'speechStyle')||text(h.speechStyle)),'INVALID_HOST_PROFILE');const base=h.base??b.base;const traits=Object.fromEntries(dimensions.map(k=>{const n=createHash('sha256').update(JSON.stringify([worldSeed,creature.id,creature.species,k])).digest().readUInt32BE(0);return [k,clamp(base[k]+n%41-20)];}));const out=cl(creature);out.personality={version:1,creatureId:creature.id,species:creature.species,traits,senses:cl(h.senses??b.senses),motivation:h.motivation??b.motivation,speechStyle:h.speechStyle??b.speechStyle,cognitiveRank:h.cognitiveRank??(b.known?4:1),condition:{hunger:0,fear:0,injury:0},relationships:{},memories:{},appliedInteractions:{}};validate(out);return out;}
function setCondition(c,condition,{authorized}={}){validate(c);ok(authorized===true&&map(condition)&&Object.keys(condition).length===3&&['hunger','fear','injury'].every(k=>int(condition[k],0,100)),'INVALID_HOST_CONDITION');const out=cl(c);out.personality.condition=cl(condition);return out;}
// Only host-confirmed perceptions. Store animal-perspective description, not raw world event.
function observe(c,m,{authorized,actuallyPerceived,eventConfirmed}={}){validate(c);ok(authorized===true&&actuallyPerceived===true&&eventConfirmed===true&&map(m)&&id(m.id)&&id(m.eventId)&&int(m.minute)&&c.personality.senses.includes(m.sense)&&own(minRank,m.kind)&&text(m.description)&&int(m.certainty,0,100),'UNCONFIRMED_OBSERVATION');const p={id:m.id,eventId:m.eventId,minute:m.minute,sense:m.sense,kind:m.kind,description:m.description,certainty:m.certainty};const old=c.personality.memories[m.id];if(old){ok(JSON.stringify(old)===JSON.stringify(p),'MEMORY_ID_REUSED');return cl(c);}const out=cl(c);out.personality.memories[m.id]=p;return out;}
const interactions={feed:5,rescue:20,threaten:-12,injure:-25,visit:2,help:8,coerce:-15};
function relate(c,{interactionId,viewerId,kind,delta},{authorized,executed}={}){validate(c);ok(authorized===true&&executed===true&&id(interactionId)&&id(viewerId)&&own(interactions,kind),'UNCONFIRMED_INTERACTION');const d=delta??interactions[kind];ok(int(d,-100,100)&&Math.sign(d)===Math.sign(interactions[kind]),'INVALID_TRUST_DELTA');const p={viewerId,kind,delta:d},old=c.personality.appliedInteractions[interactionId];if(old){ok(JSON.stringify(old)===JSON.stringify(p),'INTERACTION_ID_REUSED');return cl(c);}const out=cl(c);out.personality.relationships[viewerId]=clamp((c.personality.relationships[viewerId]??50)+d);out.personality.appliedInteractions[interactionId]=p;return out;}
// Private DM packet: authenticated host must explicitly release each observation and each action.
function packet(c,{viewerId,rank,minute,authorized,spellActive,inRange,alive,eligibleCreature,magical=false,cooperates,canReveal,options=[]}={}){validate(c);ok(id(viewerId)&&int(rank,1,5)&&int(minute)&&typeof magical==='boolean'&&typeof cooperates==='boolean','INVALID_DIALOGUE_QUERY');if(authorized!==true||spellActive!==true||inRange!==true||alive!==true||eligibleCreature!==true||magical&&rank<5)return null;const p=c.personality, effective=Math.min(rank,p.cognitiveRank);const memories=cooperates&&typeof canReveal==='function'?Object.values(p.memories).filter(m=>m.minute<=minute&&minRank[m.kind]<=effective&&canReveal(cl(m),viewerId,c.id)===true).sort((a,b)=>a.minute-b.minute||a.id.localeCompare(b.id)).slice(-12).map(m=>({description:m.description,ageMinutes:minute-m.minute,sense:m.sense,certainty:m.certainty,kind:m.kind})):[];
 const traits=Object.entries(p.traits).map(([k,v])=>({k,v,d:Math.abs(v-50)})).sort((a,b)=>b.d-a.d||a.k.localeCompare(b.k)).slice(0,4).map(({k,v})=>labels[k][v>=50?1:0]);
 ok(Array.isArray(options)&&options.length<=64&&new Set(options.map(o=>o?.id)).size===options.length&&options.every(o=>id(o?.id)&&typeof o.allowed==='boolean'&&typeof o.available==='boolean'),'INVALID_DIALOGUE_OPTIONS');const allowed=cooperates&&effective>=2?options.filter(o=>o.allowed&&o.available).map(o=>({id:o.id})):[];
 return {version:1,creatureId:c.id,species:c.species,personality:traits,speechStyle:p.speechStyle,motivation:p.motivation,condition:Object.fromEntries(['hunger','fear','injury'].map(k=>[k,p.condition[k]])),trust:p.relationships[viewerId]??50,rank,effectiveRank:effective,senses:cl(p.senses),cooperates,communication:modes.filter(k=>minRank[k]<=effective),memories,allowedActions:allowed,policy:'Animal perspective only. No invented facts, rolls, cooperation or state mutations. Action proposals require host validation.'};}
module.exports={dimensions:cl(dimensions),species:Object.keys(data),profile,initialize,validate,setCondition,observe,relate,packet};
