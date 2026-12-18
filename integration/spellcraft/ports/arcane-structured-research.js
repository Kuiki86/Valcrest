'use strict';
// A single structured-answer adapter for the 120 non-reference experiments.
// Original #163 models own generation and evaluation. No launch, grant,
// UI, solver or store here. Host must supply its persisted attempt and
// independently rechecked binding, never a descriptor from the client.
const scalar=new Set(['MEC-001','OPT-001','ELE-006']);
const qualifiedPromptIds=Object.freeze(['ARC-004']);
// Approved 18.12.2026: only new crystallization and total-reflection
// assignments must include both a legal success and a legal failure.
const discriminatingTasks=new Set(['ALC-007','OPT-011']);
const policy=require('./practical-research-policy');
const practicalStamps=policy.engineStamps;
const fields=['actorId','runId','epoch','discoveryId','discoveryRevision','catalogRevision','researchCatalogRevision','planId','assignmentId','taskId','learningGoal','effectId','researchRevision'];
const validId=x=>typeof x==='string'&&/^[A-Za-z0-9][A-Za-z0-9:_.-]{0,127}$/.test(x);
const rev=x=>Number.isSafeInteger(x)&&x>=0;
const uint=x=>rev(x)&&x<=0xffffffff;
const ok=(v,c)=>{if(!v)throw Error('STRUCTURED_RESEARCH:'+c);};
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const copy=x=>structuredClone(x);
const primitive=v=>v===null||typeof v==='string'||typeof v==='boolean'||typeof v==='number'&&Number.isFinite(v);
// Arcana predates fields(). These are its original evaluator keys and
// generated domains. No answer domain is derived from solve().
const arcana=Object.freeze({
 'ARC-001':[['frequency','frequencies'],['wavelength','wavelengths']],
 'ARC-002':[['amplitude','amplitudes']],
 'ARC-003':[['tiles','pool']],
 'ARC-004':[['angle','angles']],
 'ARC-005':[['amplitude','amplitudes'],['angle','angles']],
 'ARC-006':[['amplitude','amplitudes'],['angle','angles']],
 'ARC-007':[['f1','frequencies'],['a1','amplitudes'],['f2','frequencies'],['a2','amplitudes']],
 'ARC-008':[['frequency','frequencies'],['z','damping']],
 'ARC-009':[['position','positions'],['depth','depths']],
 'ARC-010':[['out','branches'],['back','branches']],
 'ARC-011':[['rule','triggers'],['filter','filters']],
 'ARC-012':[['mass','masses'],['heat','heatSteps']],
 'ARC-013':[['first','plates'],['second','plates']],
 'ARC-014':[['frequency','frequencies'],['amplitude','amplitudes'],['angle','angles']],
 'ARC-015':[['center','centers'],['tier','tiers']],
 'ARC-016':[['harmony','harmonies'],['cost','costs']],
 'ARC-017':[['resistance','resistances'],['tickets','tickets'],['immunity','bounds'],['mastery','bounds']],
 'ARC-018':[['target','choices'],['total','totals']]
});
function createStructuredResearch({sourceCommit,design,catalogRevision,models,practical=[],teachingPractical=[],lessons=null}){
 // Optional pinned #163 lesson rows (see arcane-lesson-projection readLesson).
 // Only with them can the remaining virtual teaching models get a prompt.
 ok(lessons===null||typeof lessons==='function','LESSONS');
 ok(typeof sourceCommit==='string'&&/^[a-f0-9]{40}$/.test(sourceCommit)&&validId(catalogRevision)&&validId(design?.revision),'SOURCE');
 ok(Array.isArray(design.tasks)&&design.tasks.length===123&&Array.isArray(models)&&models.length===3,'COVERAGE');
 const designRevision=design.revision,tasks=new Map(),byId=new Map(),practicalById=new Map();
 ok(Array.isArray(practical)&&practical.length<=Object.keys(practicalStamps).length,'PRACTICAL_ADAPTERS');
 for(const p of practical){
  ok(Object.hasOwn(practicalStamps,p?.taskId)&&p.revision===practicalStamps[p.taskId]&&typeof p.execute==='function'&&!practicalById.has(p.taskId),'PRACTICAL_ADAPTER');
  practicalById.set(p.taskId,Object.freeze({revision:p.revision,execute:p.execute}));
 }
 ok(Array.isArray(teachingPractical)&&teachingPractical.length<=policy.teachingIds.length,'TEACHING_PRACTICAL_ADAPTERS');
 for(const taskId of teachingPractical){
  ok(policy.category(taskId)==='teaching'&&!practicalById.has(taskId),'TEACHING_PRACTICAL_ADAPTER');
  practicalById.set(taskId,Object.freeze({revision:policy.teachingRevision,teaching:true}));
 }
 for(const t of design.tasks){
  ok(validId(t.id)&&!tasks.has(t.id)&&Array.isArray(t.relatedEffectIds)&&t.relatedEffectIds.every(validId),'DESIGN');
  tasks.set(t.id,freeze(copy({taskId:t.id,learningGoal:t.id+'-goal',disciplineId:t.disciplineId,effectIds:t.relatedEffectIds})));
 }
 for(const m of models){
  ok(validId(m?.revision)&&Array.isArray(m.ids)&&typeof m.generate==='function'&&typeof m.check==='function','MODEL');
  for(const id of m.ids){
   ok(tasks.has(id)&&!byId.has(id)&&(Object.hasOwn(arcana,id)||typeof m.fields==='function'),'MODEL_TASK');
   byId.set(id,Object.freeze({revision:m.revision,generate:m.generate,check:m.check,fields:m.fields,goal:m.goal,candidates:m.candidates}));
  }
 }
 ok(byId.size===123&&[...tasks.keys()].every(id=>byId.has(id)),'COVERAGE');
 const lessonFor=new Map();
 if(lessons)for(const id of tasks.keys()){
  if(scalar.has(id)||policy.category(id)!==null)continue;
  const l=lessons(id);
  ok(l?.taskId===id&&typeof l.name==='string'&&l.name.trim()&&typeof l.exercise==='string'&&l.exercise.trim(),'LESSON_ROW:'+id);
  lessonFor.set(id,Object.freeze({name:l.name,exercise:l.exercise}));
 }
 const virtualIds=Object.freeze([...new Set([...qualifiedPromptIds,...lessonFor.keys()])]);
 function task(id){const t=tasks.get(id);ok(t&&!scalar.has(id),'TASK_UNAVAILABLE');return t;}
 function scope(b){
  ok(b&&fields.every(k=>Object.hasOwn(b,k))&&fields.filter(k=>!['epoch','discoveryRevision','researchRevision','effectId'].includes(k)).every(k=>validId(b[k]))&&
   ['epoch','discoveryRevision','researchRevision'].every(k=>rev(b[k]))&&b.catalogRevision===catalogRevision,'BINDING');
  const t=task(b.taskId);
  ok(b.learningGoal===t.learningGoal&&(t.effectIds.length?t.effectIds.includes(b.effectId):b.effectId===null),'GOAL_EFFECT');
  return Object.fromEntries(fields.map(k=>[k,b[k]]));
 }
 function modelFor(t){return byId.get(t.taskId);}
 function specFor(t,seed){
  ok(uint(seed),'SEED');const m=modelFor(t),p=m.generate(t.taskId,seed,false);
  ok(p?.taskId===t.taskId&&p.seed===seed&&p.practice===false&&p.revision===m.revision,'MODEL_SPEC');
  return p;
 }
 // Selection applies only before the host persists a new attempt. The
 // pinned generator, evaluator, model revision and old seed interpretation
 // stay byte-for-byte unchanged, including already saved all-pass attempts.
 function selectNewSeed(taskId,seed){
  const t=task(taskId);ok(uint(seed),'SEED');
  if(!discriminatingTasks.has(taskId))return seed;
  const m=modelFor(t);ok(typeof m.candidates==='function','VARIATION_MODEL');
  function discriminates(candidate){
   const p=specFor(t,candidate);let success=false,failure=false;
   for(const a of m.candidates(p)){
    const r=m.check(p,a);
    ok(typeof r?.valid==='boolean'&&typeof r.ok==='boolean'&&(!r.ok||r.valid),'MODEL_RESULT');
    if(r.valid){if(r.ok)success=true;else failure=true;}
    if(success&&failure)return true;
   }
   return false;
  }
  // Keep the original random seed when it qualifies. Try a bounded sequence
  // otherwise, with uint32 wraparound. Zero is a verified mixed fallback,
  // but check it again rather than ever allocate an all-pass task.
  for(let offset=0;offset<64;offset++){
   const candidate=(seed+offset)>>>0;
   if(discriminates(candidate))return candidate;
  }
  ok(discriminates(0),'VARIATION_UNAVAILABLE');return 0;
 }
 function schema(t,p){
  const m=modelFor(t),a=arcana[t.taskId];
  const rows=a?a.map(([k,d])=>[k,k,p[d]]):m.fields(p);
  ok(Array.isArray(rows)&&rows.length>0&&rows.length<=64,'SCHEMA');
  const seen=new Set(),out=[];
  for(const row of rows){
   ok(Array.isArray(row)&&row.length===3,'FIELD');
   const [key,label,values]=row;
   ok(validId(key)&&!['__proto__','constructor','prototype'].includes(key)&&!seen.has(key)&&typeof label==='string'&&Array.isArray(values)&&values.length>0&&values.length<=2048&&values.every(primitive),'FIELD');
   seen.add(key);
   const sequence=t.taskId==='ARC-003'&&key==='tiles';
   out.push({key,label,kind:sequence?'sequence':'choice',values:sequence?['',...values]:[...values],...(sequence?{length:p.slots}: {})});
  }
  return out;
 }
 function descriptor(binding,seed){
  const b=scope(binding),t=task(b.taskId),m=modelFor(t),p=specFor(t,seed);
  const practical=practicalById.get(t.taskId);
  return freeze({kind:'arcane-structured-v1',sourceCommit,designRevision,modelRevision:m.revision,seed,binding:copy(b),controls:schema(t,p),authorizing:false,
   ...(practical?{executionMode:'practical',practicalRevision:practical.revision}: {})});
 }
 function recheck(saved,binding){
  ok(saved?.kind==='arcane-structured-v1'&&saved.sourceCommit===sourceCommit&&saved.designRevision===designRevision&&uint(saved.seed),'ATTEMPT');
  const b=scope(binding),t=task(b.taskId),m=modelFor(t);
  ok(saved.modelRevision===m.revision&&saved.binding&&fields.every(k=>Object.hasOwn(saved.binding,k)&&saved.binding[k]===b[k]),'ATTEMPT_STALE');
  const p=specFor(t,saved.seed),practical=practicalById.get(t.taskId);
  ok(practical?saved.executionMode==='practical'&&saved.practicalRevision===practical.revision:
   !Object.hasOwn(saved,'executionMode')&&!Object.hasOwn(saved,'practicalRevision'),'PRACTICAL_ATTEMPT');
  return {m,p,controls:schema(t,p),practical};
 }
 function check(saved,binding,answer){
  const {m,p,controls,practical}=recheck(saved,binding);
  // Exact declared controls only; no client success, practice switch,
  // measurement, help level, seed or completion ID.
  const plain=answer&&typeof answer==='object'&&!Array.isArray(answer)&&[Object.prototype,null].includes(Object.getPrototypeOf(answer));
  if(!plain||Reflect.ownKeys(answer).length!==controls.length||!controls.every(f=>{
   if(!Object.hasOwn(answer,f.key))return false;
   const v=answer[f.key];
   return f.kind==='sequence'?Array.isArray(v)&&v.length===f.length&&Array.from(v).every(x=>f.values.includes(x)):f.values.includes(v);
  }))return Object.freeze({valid:false,success:false});
  const result=m.check(p,copy(answer));
  ok(typeof result?.valid==='boolean'&&typeof result.ok==='boolean'&&(!result.ok||result.valid),'MODEL_RESULT');
  const execution=result.valid&&practical&&!practical.teaching?practical.execute(copy(p),copy(answer)):null;
  if(execution)ok(typeof execution.passed==='boolean'&&execution.revision===practical.revision,'PRACTICAL_RESULT');
  return Object.freeze({valid:result.valid,success:result.valid&&result.ok&&(!practical||practical.teaching===true||execution?.passed===true)});
 }
 const list=()=>freeze([...tasks.values()].filter(t=>!scalar.has(t.taskId)).map(t=>({...copy(t),modelRevision:byId.get(t.taskId).revision,sourceCommit,status:'model-bound',authorizing:false,...(practicalById.has(t.taskId)?{executionMode:'practical',practicalRevision:practicalById.get(t.taskId).revision,recipeDecision:54}:{})})));
 // The first native structured prompt is a pure virtual phase experiment.
 // Whitelist only the public target and legal controls, never the seed,
 // private spec or solver result. Text and label follow #163 presenter.js.
 function publicPrompt(saved,binding){
  const {m,p,controls,practical}=recheck(saved,binding);
  if(practical){
   if(practical.teaching){
    ok(policy.category(p.taskId)==='teaching'&&typeof m.goal==='function','TEACHING_PRACTICAL_PROMPT');
    return freeze({taskId:p.taskId,title:'Praktischer Lehrversuch',description:m.goal(p),controls:copy(controls),assessmentKind:'teaching',notice:'Materialverbrauch gemäß Werkstattregel. Kein Gegenstand, keine Zauberwirkung und keine Herstellung durch diesen Lehrversuch.'});
   }
   ok(Object.hasOwn(practicalStamps,p.taskId),'PRACTICAL_PROMPT');
   if(p.taskId==='ARC-011')return freeze({taskId:p.taskId,title:'Praktischer Runenprüfstand',description:'Programmiere die Lehrlaterne: Alle acht Fälle müssen mit der Sollspalte übereinstimmen.',cases:p.cases.map(c=>({touch:c.touch,signal:c.signal,authorized:c.authorized,expected:c.expected})),controls:controls.map(f=>({...f,label:f.key==='rule'?'Sensorregel':'Personfilter'}))});
   if(p.taskId==='ARC-009')return freeze({taskId:p.taskId,title:'Praktischer Trugbildprüfstand',description:'Stabilisiere das Trugbild: linke Zielmarke '+p.left+', rechte Zielmarke '+p.right+'. Beide müssen zugleich passen.',controls:controls.map(f=>({...f,label:f.key==='position'?'Seitliche Position':'Tiefe'})),notice:'Sichtmarken im Lehrmodell; getrennte native Illusionsprojektion und Nullzonenprüfung.'});
   if(p.taskId==='ARC-014')return freeze({taskId:p.taskId,title:'Praktischer Gegenwellenprüfstand',description:'Störung: '+p.disturbance+' Hz, Potenz '+p.disturbanceAmp+'. Nutzsignal: '+p.signal+' Hz, Potenz '+p.signalAmp+'. Unterdrücke nur die Störung.',controls:controls.map(f=>({...f,label:({frequency:'Frequenz',amplitude:'Potenz',angle:'Phase (°)'})[f.key]})),notice:'Lehrwellen und getrennte native Gegenzauberprüfung.'});
   if(p.taskId==='ARC-016')return freeze({taskId:p.taskId,title:'Prüftafel der Sphärischen Verbindung',description:'Kernkosten '+p.first+' und '+p.second+'; Fusionsstufe '+p.tier+'; Mindestharmonie '+p.minimum+' %. Minimiere die Endkosten.',controls:controls.map(f=>({...f,label:f.key==='harmony'?'Harmonie (%)':'Berechnete Endkosten'})),notice:'Kanonische Kostenprüfung; keine permanente Meisterrune und kein tatsächlicher Zauber.'});
   if(p.taskId==='ARC-015')return freeze({taskId:p.taskId,title:'Praktische Nullzonenkammer',description:'Siegel bei Marke '+p.seal.position+' (Rang '+p.seal.rank+'), Falle bei Marke '+p.trap.position+' (Rang '+p.trap.rank+'), Lehrlaterne bei Marke '+p.lamp+'. Erfasse beide Störungen, lasse die Laterne außerhalb und erfülle die Meisterschaftsbedingung.',controls:controls.map(f=>({...f,label:f.key==='center'?'Zentrum':'Lehrstufe'})),notice:'Lehrfeld 3×3; getrennte native Nullzone mit festem Prüfgerät-Rang III, keine Spielermeisterschaft.'});
   if(p.taskId==='ARC-017')return freeze({taskId:p.taskId,title:'Brillanz-Prüftafel',description:'Gewöhnliche Resistenz des Ziels: '+p.resistance+' %. Berechne die verbleibende Resistenz, wähle die günstigen Lose (je 25 %) und bestätige beide Grenzen.',controls:controls.map(f=>({...f,label:({resistance:'Restresistenz (%)',tickets:'Günstige Lose',immunity:'Immunität',mastery:'Meisterschaftsgrenze'})[f.key]})),notice:'Getrennte native Gegenzauberprüfung; keine Meisterrune, keine Inschrift.'});
   if(p.taskId==='ARC-018')return freeze({taskId:p.taskId,title:'Cataclym-Prüftafel',description:p.targets.map((t,i)=>'Tafel '+(i+1)+': Schaden '+t.damage+', LP '+t.hp+'; '+t.enemies.map(e=>e.id+' (Abstand '+e.distance+', Resistenz '+e.resistance+' %'+(e.ally?', verbündet':'')+')').join(', ')).join(' · ')+'. Wähle die Primärtafel mit der größten zulässigen Überschusssumme.',controls:controls.map(f=>({...f,label:f.key==='target'?'Primärtafel':'Überschusssumme'})),notice:'Getrennte native Schadensquittungen; keine Meisterrune, kein Kampfeingriff.'});
   ok(typeof m.goal==='function','PRACTICAL_PROMPT');
   const title=({'OPT-007':'Praktischer Fokussierungsprüfstand','OPT-014':'Praktische Lichtkammer','ELE-007':'Hextech-Versorgungsprüfstand','ELE-009':'Hextech-Diagnoseprüfstand','ELE-016':'Hextech-Kernprüfstand','MAT-009':'Praktischer Rekonstruktionsprüfstand','ALC-017':'Bilanzprüfstand für Form und Stoff','THE-010':'Feuer-Frost-Prüfgefäß'})[p.taskId];
   return freeze({taskId:p.taskId,title,description:m.goal(p)+(p.taskId.startsWith('OPT-')?' Prüfe die Strahlpfade im instrumentierten Prüfstand.':p.taskId==='MAT-009'?' Prüfe Ersatz, Bindung und Originalsiegel am kontrollierten Prüfstück.':p.taskId==='ALC-017'?' Die Reparaturprüfung erfolgt getrennt am kontrollierten Prüfstück.':p.taskId==='THE-010'?' Jede Wärmemarke wird im instrumentierten Prüfgefäß ausgeführt.':' Prüfe den Aufbau am instrumentierten Hextech-Prüfstand.'),controls:copy(controls)});
  }
  ok(virtualIds.includes(p.taskId),'PROMPT_UNQUALIFIED');
  if(p.taskId!=='ARC-004'){
   // Original task statement: spec-specific goal of the lab model where the
   // model has one, otherwise the lesson's exercise text. No worked demo.
   const l=lessonFor.get(p.taskId);ok(l,'PROMPT_UNQUALIFIED');
   return freeze({taskId:p.taskId,title:l.name,description:typeof m.goal==='function'?m.goal(p):l.exercise,controls:copy(controls),assessmentKind:'model',
    notice:'Original-Lehrmodell der Akademie. Keine Material- oder Manakosten, nur Forschungszeit.'});
  }
  ok(p.taskId==='ARC-004'&&rev(p.targetEighth)&&p.targetEighth<8,'PROMPT_SPEC');
  return freeze({taskId:p.taskId,title:'Sphärenverschiebung',description:'Verschiebe die zweite Welle: Ihr erster Berg in [0,T) soll bei '+p.targetEighth+'/8 der Periode liegen.',
   controls:controls.map(f=>({...f,label:'Versatzsiegel φ · Verzögerungswinkel (°)'}))});
 }
 return Object.freeze({list,descriptor,selectNewSeed,check,publicPrompt,promptTaskIds:()=>[...virtualIds,...practicalById.keys()],virtualTaskIds:()=>[...virtualIds]});
}
module.exports={createStructuredResearch};
