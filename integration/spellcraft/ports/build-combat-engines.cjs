'use strict';
// Decision 60: classic browser script with the original Spellcraft combat
// engines that the native combat needs synchronously (damage path). Static,
// deterministic packaging of the unchanged engine modules; mana quotes are
// taken from the original fusion engine at build time. No eval, no network.
// Usage: node build-combat-engines.cjs [output]   (default: data/spellcraft-combat-engines.js)
//        node build-combat-engines.cjs --check    (fails if the committed file is stale)
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),engine=path.resolve(__dirname,'../valcrest_spellcraft_work');
const target=path.join(root,'data/spellcraft-combat-engines.js');
const rel=f=>path.relative(root,f).split(path.sep).join('/');
const modules=new Map();
function collect(file){
 if(modules.has(file))return;
 if(file.endsWith('.json')){modules.set(file,'module.exports='+JSON.stringify(require(file))+';');return;}
 const src=fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n');modules.set(file,src);
 for(const m of src.matchAll(/\brequire\((['"])([^'"]+)\1\)/g)){
  if(!m[2].startsWith('.'))throw Error('COMBAT_ENGINE_DEPENDENCY:'+rel(file)+':'+m[2]);
  collect(require.resolve(path.resolve(path.dirname(file),m[2])));
 }
}
const shieldFile=path.join(engine,'shield_engine.js');
collect(shieldFile);
const impulseGeometryFile=path.join(engine,'impulse_geometry.js');
collect(impulseGeometryFile);
const wardFile=path.join(engine,'rune_rules.js');collect(wardFile);
const signalFile=path.join(engine,'signal_geometry.js');collect(signalFile);
const acousticFile=path.join(engine,'acoustic_geometry.js');collect(acousticFile);
const factories=[...modules].map(([file,source])=>{
 const code=source.replace(/\brequire\((['"])([^'"]+)\1\)/g,(_m,_q,s)=>'load('+JSON.stringify(rel(require.resolve(path.resolve(path.dirname(file),s))))+')');
 if(/\brequire\s*\(/.test(code))throw Error('COMBAT_ENGINE_DYNAMIC_REQUIRE:'+rel(file));
 return JSON.stringify(rel(file))+':(module,load)=>{\n'+code+'\n}';
});
const shield=require(shieldFile),fusion=require(path.join(engine,'fusion_engine'));
// Mana quote per element-shield profile and rank, harmony 50 as for every
// native fusion cast (game.js castKnown), from the original engine.
// Family 2 (decision 61): Arkane Stärkung (core 012) and its attribute
// fusions. Rule table and attributes from the original strengthening engine
// and catalogue; the hand-bound grip fusion needs a construct and stays out.
const strengthening=require(path.join(engine,'strengthening_engine')),sc=require(path.join(engine,'spellcraft')),catalog=require('./catalog');
const boosts=Object.fromEntries(catalog.spellSnapshot().entries.filter(e=>e.kind==='fusion'&&e.draft?.profile.operations[0].capabilityId==='strengthening_engine'&&e.draft.profile.operations[0].operationId!=='grip')
 .map(e=>[e.id,e.draft.profile.operations[0].operationId]).sort());
// Family 3 (decision 63): Segen der Vitalität (core 019) and Lebensbastion.
// Decision 64 adds Standhaftigkeit and Segen des Lichts (host meaning of the
// modifier magnitudes in data/app/04-kampf.js). Gemeinschaft des Lebens needs
// partners the native combat does not have and stays out.
const vitalityEngine=require(path.join(engine,'vitality_engine'));
const vitalityFusions={'pair:019:arkanschild':'bastion','pair:019:heiligeslicht':'light','pair:019:steinhaut':'steadfast'};
for(const [id,effect] of Object.entries(vitalityFusions))if(catalog.operation(id)?.effect!==effect)throw Error('VITALITY_FUSION_DRIFT:'+id);
const vitality={core:vitalityEngine.CORE,coreMana:sc.inspect(vitalityEngine.CORE).mana,
 rules:[1,2,3,4,5].map(r=>{const x=vitalityEngine.rules(r);return {bonus:x.bonus,duration:x.duration};}),fusions:vitalityFusions,bastionDivisor:1/vitalityEngine.bastionBudget(1)};
// Family 4 (decision 65): Gestaltwandlung (core G-023) and its four fusions.
// Profiles, durations, armour budget and form eligibility from the original
// transformation engine; the grid meaning (movement, natural attack, camouflage,
// flight) is host policy in data/app/04-kampf.js.
const transformationEngine=require(path.join(engine,'transformation_engine'));
const transformationFusions={[transformationEngine.SHADOW]:'shadow',[transformationEngine.ARMOR]:'armor',[transformationEngine.WIND]:'wind',[transformationEngine.WILD]:'wild'};
for(const id of Object.keys(transformationFusions))if(catalog.operation(id)?.group!==transformationEngine.CORE)throw Error('TRANSFORMATION_FUSION_DRIFT:'+id);
const forms=['cat','wolf','raven','bear'];
const transformation={core:transformationEngine.CORE,coreMana:sc.inspect(transformationEngine.CORE).mana,requirements:sc.inspect(transformationEngine.CORE).requirements,
 profiles:Object.fromEntries(forms.map(f=>[f,transformationEngine.profile(f)])),rules:[1,2,3,4,5].map(r=>({duration:transformationEngine.rules(r).duration,worldMinutes:transformationEngine.rules(r).worldMinutes})),
 fusions:transformationFusions,armorBudget:[10,14,18,22]};
{const src=fs.readFileSync(require.resolve(path.join(engine,'transformation_engine')),'utf8');if(!src.includes('const armorBudget=rank=>[10,14,18,22][rank-1]'))throw Error('TRANSFORMATION_ARMOR_DRIFT');}
// Family 5 (decisions 66/67): Erkenntnis. Cores ERK-01..03 (perception_engine
// rules), insight fusions with fusion_rules.insightLimits; what a combat insight
// reveals is host policy (decision 66) in data/app/04-kampf.js.
const perception=require(path.join(engine,'perception_engine')),fusionRules=require(path.join(engine,'fusion_rules'));
const insightFusions=Object.fromEntries(catalog.spellSnapshot().entries.filter(e=>e.kind==='fusion'&&catalog.operation(e.id)?.family==='insight').map(e=>{const op=catalog.operation(e.id);
 return [e.id,{effect:op.effect,limits:[1,2,3,4].map(r=>fusionRules.insightLimits({cores:op.cores,effect:op.effect},r))}];}).sort((a,b)=>a[0]<b[0]?-1:1));
if(Object.keys(insightFusions).length!==12)throw Error('INSIGHT_FUSION_DRIFT');
const insight={cores:Object.fromEntries(['ERK-01','ERK-02','ERK-03'].map(k=>[k,{mana:sc.inspect(k).mana,requirements:sc.inspect(k).requirements}])),
 sensor:[1,2,3,4,5].map(r=>{const x=perception.rules(r);return {radius:x.sensorRadius,rounds:x.sensorRounds};}),fusions:insightFusions};
// Family 6 (decision 70): Imperativer Impuls (018) and its command fusions.
// Range, commands per rank and repeat immunity from the imperative engine; the
// command limits of Schreckens-/Instinktbefehl from fusion_rules.channel.
const imperativeEngine=require(path.join(engine,'imperative_engine'));
const imperativeFusions=Object.fromEntries(catalog.spellSnapshot().entries.filter(e=>e.kind==='fusion'&&e.draft?.profile?.operations?.[0]?.capabilityId==='imperative_engine').map(e=>[e.id,e.draft.profile.operations[0].operationId]).sort());
if(Object.keys(imperativeFusions).length!==7)throw Error('IMPERATIVE_FUSION_DRIFT');
{const src=fs.readFileSync(require.resolve(path.join(engine,'fusion_rules')),'utf8');for(const x of ["x.effect==='fear')ok(['flieh','halt','knie'].includes(r.command)","x.effect==='instinct')ok(['flieh','halt','komm'].includes(r.command)"])if(!src.includes(x))throw Error('IMPERATIVE_CHANNEL_DRIFT');
 const imp=fs.readFileSync(require.resolve(path.join(engine,'imperative_engine')),'utf8');if(!imp.includes('immunityRounds:2'))throw Error('IMPERATIVE_IMMUNITY_DRIFT');}
const imperative={core:imperativeEngine.SPELL,coreMana:sc.inspect(imperativeEngine.SPELL).mana,requirements:sc.inspect(imperativeEngine.SPELL).requirements,
 rules:[1,2,3,4,5].map(r=>{const x=imperativeEngine.rules(r);return {range:x.range,commands:x.commands};}),immunityRounds:2,fusions:imperativeFusions,
 limited:{fear:['flieh','halt','knie'],instinct:['flieh','halt','komm']}};
// Family 7 (decision 71): Trugzwilling (001) with the variant Unsichtbarkeit/
// Schleier (V-024, same core, from rank II) and Sphärentrug (007); rules from
// the original illusion engine, grid meaning in data/app/04-kampf.js.
const illusionEngine=require(path.join(engine,'illusion_engine'));
const illusion={cores:Object.fromEntries([illusionEngine.DOUBLE,illusionEngine.SCENE].map(k=>[k,{mana:sc.inspect(k).mana,requirements:sc.inspect(k).requirements}])),veilFrom:2,
 rules:Object.fromEntries([illusionEngine.DOUBLE,illusionEngine.VEIL,illusionEngine.SCENE].map(k=>[k,[1,2,3,4,5].map(r=>{const x=illusionEngine.rules(k,r);return {rounds:x.rounds,worldMinutes:x.worldMinutes,side:x.side,range:x.range,decoys:x.decoys,channels:x.channels,stealth:x.stealth};})]))};
{const src=fs.readFileSync(require.resolve(path.join(engine,'illusion_engine')),'utf8');if(!src.includes("r.variant===VEIL&&r.spellId===DOUBLE&&r.rank>=2"))throw Error('ILLUSION_VEIL_DRIFT');}
// Family 8 (decision 72): Zeitstasis (temporal_engine), fusion of the native
// Chronomantie cores Zeitriss and Zeitschleife. Duration in target turns and
// range from the original engine.
const temporalEngine=require(path.join(engine,'temporal_engine'));
{const src=fs.readFileSync(require.resolve(path.join(engine,'temporal_engine')),'utf8');for(const x of ['const duration=r=>r>=3?2:1;','dist(a.position,t.position)<=r.rank+2','!t.boss&&!t.elite','!s.temporal.used.includes(r.targetId)'])if(!src.includes(x))throw Error('TEMPORAL_DRIFT:'+x);}
const stasis={fusion:temporalEngine.STASIS,ranks:[1,2,3,4].map(r=>({turns:r>=3?2:1,range:r+2}))};
// Family 9 (decision 73): Arkane Nullzone (004) and Gezielter Bann (004+ERK-01),
// rules from the original control and nullzone engines.
const controlEngine=require(path.join(engine,'control_engine'));
{const c=fs.readFileSync(require.resolve(path.join(engine,'control_engine')),'utf8'),n=fs.readFileSync(require.resolve(path.join(engine,'nullzone_engine')),'utf8');
 for(const x of ["mana=r.rank===5?6:8","remaining:r.rank>=2?4:3","(!r.stationary||r.rank>=3)","int(target.mastery,1,r.rank+1)","<=r.rank+2"])if(!c.includes(x))throw Error('CONTROL_DRIFT:'+x);
 if(!n.includes('r=z.rank>=4?2:1'))throw Error('NULLZONE_DRIFT');}
const control={core:'004',requirements:sc.inspect('004').requirements,minCharacterLevel:sc.inspect('004').minCharacterLevel,bann:controlEngine.BAN,
 ranks:[1,2,3,4,5].map(r=>({mana:r===5?6:8,rounds:r>=2?4:3,radius:r>=4?2:1,stationary:r>=3})),bannRanks:[1,2,3,4].map(r=>({range:r+2,maxStrength:r+1}))};
// Family 10 (decision 74): Gegenzauber and Sphärenkonter (reaction_engine).
// Range rank+2, highest target strength rank+1 and the contest from the engine.
const reactionEngine=require(path.join(engine,'reaction_engine'));
{const src=fs.readFileSync(require.resolve(path.join(engine,'reaction_engine')),'utf8');for(const x of ['const difficulty=10+r.mastery+r.sourceInt,total=r.roll+r.skillBonus+p.rank-1','r.roll===20||(r.roll!==1&&total>=difficulty)','dist(a,b)<=p.rank+2','int(mastery,1,p.rank+1)',"r.attack.element!=='phys'"])if(!src.includes(x))throw Error('REACTION_DRIFT:'+x);}
const reaction={fusions:{[reactionEngine.COUNTER]:'counter',[reactionEngine.REDIRECT]:'redirect'},ranks:[1,2,3,4].map(r=>({range:r+2,maxStrength:r+1}))};
// Family 11 (decision 75): Seuchenfluch (003), rules from the infection engine.
const infectionEngine=require(path.join(engine,'infection_engine'));
{const src=fs.readFileSync(require.resolve(path.join(engine,'infection_engine')),'utf8');for(const x of ['dist(a.position,u.get(s,r.targetId).position)<=1',"return meta.secondary?Math.floor(n/2):n","secondary?Math.ceil(q.duration/2):q.duration","v.roll>q.chance","element:'schatten'"])if(!src.includes(x))throw Error('INFECTION_DRIFT:'+x);}
const infection={core:infectionEngine.SPELL,mana:sc.inspect('003').mana,requirements:sc.inspect('003').requirements,rules:[1,2,3,4,5].map(r=>infectionEngine.rules(r))};
// Family 12 (decision 76): Konstrukte (controlled_constructs): Ätherische Hand
// (006), Späherauge (008) with Brennauge and Verschleiertes Auge, Waffenschöpfung
// (010) with its blade fusions. Values from the original engine.
const constructs=require(path.join(engine,'controlled_constructs'));
const constructFusions=Object.fromEntries(catalog.spellSnapshot().entries.filter(e=>e.kind==='fusion'&&e.draft?.profile?.operations?.[0]?.capabilityId==='controlled_constructs').map(e=>{const op=e.draft.profile.operations[0].operationId,base=/^pair:008:/.test(e.id)?'008':'010';
 return [e.id,{base,effect:op,element:catalog.operation(e.id)?.element??(op==='elementalBlade'?null:'arkan')}];}).sort((a,b)=>a[0]<b[0]?-1:1));
if(Object.keys(constructFusions).length!==15)throw Error('CONSTRUCT_FUSION_DRIFT:'+Object.keys(constructFusions).length);
for(const [id,f] of Object.entries(constructFusions))if(f.effect==='elementalBlade'&&!f.element)throw Error('CONSTRUCT_ELEMENT_MISSING:'+id);
const constructData={cores:Object.fromEntries(['006','008','010'].map(k=>[k,{mana:sc.inspect(k).mana,requirements:sc.inspect(k).requirements,rules:[1,2,3,4,5].map(r=>constructs.rules(k,r))}])),fusions:constructFusions};
// Family 13 (decision 77): Wesenbeschwörung G-026 (summon_engine): animal
// profiles, durations, value scale 50+10*rank %. Elemental companions follow.
const summon=require(path.join(engine,'summon_engine')),summonScale=require(path.join(engine,'summon_scaling')),elementalCompanion=require(path.join(engine,'elemental_companion'));
const summonFusions=Object.fromEntries(catalog.spellSnapshot().entries.filter(e=>e.kind==='fusion'&&e.draft?.profile?.operations?.[0]?.capabilityId==='summon_engine').map(e=>[e.id,{name:e.name,element:elementalCompanion.elements[e.id]??null}]).sort((a,b)=>a[0]<b[0]?-1:1));
if(Object.keys(summonFusions).length!==14||Object.values(summonFusions).filter(f=>f.element).length!==11)throw Error('SUMMON_FUSION_DRIFT');
const summonData={core:summon.CORE,mana:sc.inspect(summon.CORE).mana,requirements:sc.inspect(summon.CORE).requirements,
 profiles:Object.fromEntries(Object.entries(summon.profiles).map(([k,v])=>[k,{rank:v.rank,size:v.size}])),
 fusions:summonFusions,duration:[3,4,5,6,8],pct:[1,2,3,4,5].map(r=>summonScale.pct(r)),count:[1,1,1,1,2]};
{const src=fs.readFileSync(path.join(engine,'summon_engine.js'),'utf8');for(const s of ['duration=r=>[3,4,5,6,8][r-1]',"r.units.length<=(r.rank===5?2:1)",'dist(a.position,p.position)<=3',"const commands=['attack','protect','follow','hold']"])if(!src.includes(s))throw Error('SUMMON_DRIFT:'+s);}
if(Object.keys(summonData.profiles).join()!=='rat,wolf,spider,bear')throw Error('SUMMON_PROFILE_DRIFT');
// Family 14 (decision 80): shared original impulse geometry; no host effect is
// exposed until native cast, timing, resistance, teaching and UI are qualified.
const impulse={core:'005',mana:sc.inspect('005').mana,requirements:sc.inspect('005').requirements};
const wardData={core:'002',mana:sc.inspect('002').mana,requirements:sc.inspect('002').requirements};
const signalEngine=require(path.join(engine,'signal_fusion_engine'));
const signalData={profiles:Object.fromEntries([signalEngine.EARLY,signalEngine.NET].map((id,i)=>[id,{kind:i?'network':'warning',concentration:!!i,rules:[1,2,3,4].map(r=>signalEngine.rules(id,r))}]))};
const acousticEngine=require(path.join(engine,'acoustic_engine'));
const acousticData={core:acousticEngine.CORE,mana:sc.inspect(acousticEngine.CORE).mana,requirements:sc.inspect(acousticEngine.CORE).requirements};
// Native structure family: original core costs, requirements and rank I-IV rules.
const structureEngine=require(path.join(engine,'structure_engine'));
const structureData={cores:Object.fromEntries([structureEngine.DIS,structureEngine.REPAIR].map(k=>[k,{mana:sc.inspect(k).mana,requirements:sc.inspect(k).requirements,rules:[1,2,3,4].map(r=>structureEngine.rule(k,r))}]))};
const quotes=Object.fromEntries([...Object.keys(signalData.profiles),...Object.keys(shield.profiles),...Object.keys(constructFusions),...Object.keys(summonFusions),reactionEngine.COUNTER,reactionEngine.REDIRECT,controlEngine.BAN,...[temporalEngine.STASIS],...Object.keys(boosts),...Object.keys(vitalityFusions),...Object.keys(transformationFusions),...Object.keys(insightFusions),...Object.keys(imperativeFusions)].sort().map(id=>[id,[1,2,3,4].map(r=>fusion.quote(id,50,r,{master:false}))]));
const strength={core:strengthening.SPELL,coreMana:sc.inspect(strengthening.SPELL).mana,variants:[...strengthening.variants],
 rules:[1,2,3,4,5].map(r=>{const x=strengthening.rules(r);return {bonus:x.bonus,rounds:x.rounds};}),fusions:boosts,regeneration:['KON']};
const output='/* Generated by integration/spellcraft/ports/build-combat-engines.cjs from the original Spellcraft engines; do not edit. */\n'+
 '(function(root){\'use strict\';\n'+
 'const factories={'+factories.join(',\n')+'};\nconst cache=new Map();\n'+
 "function load(id){if(cache.has(id))return cache.get(id).exports;if(!Object.hasOwn(factories,id))throw Error('COMBAT_ENGINE_DEPENDENCY:'+id);const m={exports:{}};cache.set(id,m);factories[id](m,load);return m.exports;}\n"+
 'const shield=load('+JSON.stringify(rel(shieldFile))+');\n'+
 'const impulseGeometry=load('+JSON.stringify(rel(impulseGeometryFile))+');\n'+
 'const wardRules=load('+JSON.stringify(rel(wardFile))+');\n'+
 'const signalGeometry=load('+JSON.stringify(rel(signalFile))+');\n'+
 'const acousticGeometry=load('+JSON.stringify(rel(acousticFile))+');\n'+
 'root.ValcrestSpellcraftCombat=Object.freeze({shield:Object.freeze({profiles:shield.profiles,make:shield.make,valid:shield.valid,absorb:shield.absorb}),\n'+
 ' quotes:Object.freeze('+JSON.stringify(quotes)+'),strengthening:Object.freeze('+JSON.stringify(strength)+'),vitality:Object.freeze('+JSON.stringify(vitality)+'),transformation:Object.freeze('+JSON.stringify(transformation)+'),insight:Object.freeze('+JSON.stringify(insight)+'),imperative:Object.freeze('+JSON.stringify(imperative)+'),illusion:Object.freeze('+JSON.stringify(illusion)+'),stasis:Object.freeze('+JSON.stringify(stasis)+'),control:Object.freeze('+JSON.stringify(control)+'),reaction:Object.freeze('+JSON.stringify(reaction)+'),infection:Object.freeze('+JSON.stringify(infection)+'),constructs:Object.freeze('+JSON.stringify(constructData)+'),summon:Object.freeze('+JSON.stringify(summonData)+'),impulse:Object.freeze({...'+JSON.stringify(impulse)+',rules:impulseGeometry.rules,net:impulseGeometry.net}),ward:Object.freeze({...'+JSON.stringify(wardData)+',rules:wardRules.rules,modeAllowed:wardRules.modeAllowed,filterAllowed:wardRules.filterAllowed}),signal:Object.freeze({...'+JSON.stringify(signalData)+',geometry:signalGeometry}),acoustic:Object.freeze({...'+JSON.stringify(acousticData)+',geometry:acousticGeometry}),structure:Object.freeze('+JSON.stringify(structureData)+')});\n'+
 '})(typeof globalThis!=="undefined"?globalThis:this);\n';
if(process.argv[2]==='--check'){
 const current=fs.existsSync(target)?fs.readFileSync(target,'utf8'):'';
 if(current!==output)throw Error('COMBAT_ENGINES_STALE: run node integration/spellcraft/ports/build-combat-engines.cjs');
 console.log('PASS combat engines up to date ('+modules.size+' modules, '+Buffer.byteLength(output)+' bytes)');
}else{
 fs.writeFileSync(process.argv[2]??target,output);
 console.log('Combat engines',modules.size,'modules',Buffer.byteLength(output),'bytes');
}

