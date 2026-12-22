'use strict';
const test=require('node:test'),A=require('node:assert/strict');
const {project}=require('./nexus-profile-index.cjs'),{build,load,seeds,familySignature,fingerprint}=require('./nexus-profile-progress.cjs'),Approved=require('./nexus-approved-catalog.cjs');
test('203 canonical profiles: complete parameterized baseline, candidate and placement qualification at 0/7/23; no review promotion',()=>{
 const index=project(),actual=build({previous:null}),saved=load();
 A.deepEqual(seeds,[0,7,23]);A.equal(actual.counts.profiles,203);A.equal(actual.counts.taskPositions,858);A.equal(actual.counts.baselinePassed,858);
 A.equal(actual.counts.semanticApproved,Approved.profiles.length);A.equal(actual.counts.unapproved,203-Approved.profiles.length);
 for(const row of actual.profiles){
  const source=index.rows.find(r=>r.id===row.id);A.equal(row.tasks.length,source.tieredTasks.length,row.id);
  A.equal(row.drawAllowed,false);A.equal(row.approvedPoolMember,Approved.profiles.some(p=>p.id===row.id));
  for(const [i,t] of row.tasks.entries()){
   A.equal(t.type,source.tieredTasks[i].type);A.equal(t.tier,source.tieredTasks[i].tier);A.equal(t.baseline,'PASS_0_7_23');
   if(t.proposal)A.equal(t.proposal.spec.tier,t.tier);
   for(const q of [t.qualification,t.diagnostic?.qualification].filter(Boolean))if(q.samples)A.deepEqual(q.samples.map(x=>x.seed),seeds);
  }
  if(!row.approvedPoolMember)A.throws(()=>Approved.puzzle(row.id,'not-approved',0,0),/NEXUS_APPROVED_PROFILE/,row.id);
  if(row.semantic==='USER_APPROVED')A.ok(row.allTasksQualified,row.id);
 }
 const {run,...checkpoint}=actual;A.deepEqual(checkpoint,saved,'generated checkpoint stale: run --write');
 const incremental=build({previous:saved});A.equal(incremental.run.processed,0);A.equal(incremental.run.reused,203);
 const stale=structuredClone(saved);stale.profiles.find(r=>r.id==='feuerball').fingerprint='old';
 const next=build({previous:stale,onlyId:'feuerball'});A.equal(next.run.processed,1);A.equal(next.run.reused,202);
 console.log('Nexus profiles: '+JSON.stringify(actual.counts));
});
test('actual native registry values, mechanics families and missing routes are preserved, not inferred from names',()=>{
 const {rows}=project(),get=id=>rows.find(r=>r.id===id);
 A.deepEqual(get('funke').mechanics[0].definition.dc,[2,6]);A.equal(get('funke').family,get('feuerball').family);
 A.notEqual(get('kraftstoss').family,get('kraftzug').family);
 A.deepEqual(get('005').canonical.requirements,[['verwirrung',3]]);A.equal(get('005').mechanics[0].family,'impulse');
 A.ok(get('pair:002:ERK-02').mechanics.some(x=>x.family==='signal'));A.ok(get('pair:002:ERK-02').nativeQuote);
 A.equal(get('G-034').nativeStatus,'SECRET_NATIVE_TEACHER_RESTRICTED');
 for(const id of ['015','016'])A.equal(get(id).nativeStatus,'TEACHER_AND_BUNDLE_PRESENT_EXECUTION_UNPROVEN');
 A.ok(!get('pair:018:G-034').blockers.includes('NATIVE_SIGNAL_CHANNEL_UNPROVEN'));
});

test('airflow derives investigation from original wind-damage mechanics; other profiles unaffected',()=>{
 const rows=project().rows,get=id=>rows.find(r=>r.id===id),saved=load();
 for(const [id,count,tiers] of [['klingensturm',3,[1,2,2]],['sturmruf',4,[2,3,3,3]]]){
  const row=get(id),actual=saved.profiles.find(r=>r.id===id);
  A.equal(row.mechanics[0].definition.el,'wind');A.equal(row.mechanics[0].definition.k,'dmg');
  A.equal(actual.theme,'mechanica-airflow');A.equal(actual.taskCount,count);A.deepEqual(actual.tasks.map(t=>t.tier),tiers);
  A.ok(actual.allTasksQualified);A.equal(actual.approvedPoolMember,Approved.profiles.some(x=>x.id===id));A.equal(actual.drawAllowed,false);
  A.ok(actual.lessons.includes('THE-007'));if(!actual.approvedPoolMember)A.equal(actual.tasks.every(t=>t.proposal.scope==='FOUNDATION_OR_ANALOGY'),true);
  A.ok(actual.tasks.every(t=>t.proposal.spec.chain.every(x=>x.startsWith('MEC'))));
  A.equal(familySignature(row)[0],'mechanica-airflow');
  // Same effect data but different display name does not select a different family.
  const alias=structuredClone(row);alias.mechanics[0].definition.n='renamed';
  A.deepEqual(familySignature(alias),familySignature(row));
  const other=structuredClone(row);other.mechanics[0].definition.el='frost';
  A.equal(familySignature(other)[0],null);A.notEqual(fingerprint(other),fingerprint(row));
 }
 A.equal(familySignature(get('dampfstoss'))[0],'thermal-phase-cycle');
 A.equal(familySignature(get('kraftstoss'))[0],'mechanica-dynamics');
});

test('approved Electrica context retains exactly nine conditional links, old contexts unchanged, and lightning profiles retain the approved context and catalogue gate',()=>{
 const C=require('../nexus2/catalog'),N=require('../nexus2/model'),ctx=C.electricaContext,saved=load();
 A.deepEqual(C.aspectsFor(ctx).slice(64).map(a=>[a.id,a.name]),[['ELE9','Feldmarke'],['ELE10','Fasssiegel'],['ELE11','Abklingmaß']]);
 A.equal(C.aspectsFor(C.loadContext).length,72);A.equal(C.aspectsFor(C.dynamicsContext).length,69);
 const links=[['ELE1','ELE9',true],['ELE9','MEC3',true],['ELE10','ELE1',false],['ELE3','ELE1',true],['ELE10','ELE11',false],['ELE4','ELE11',false],['ELE11','ELE3',true],['ELE3','ELE2',true],['ELE2','ELE1',true]];
 A.equal(C.relationsFor(ctx).length,9);
 for(const [a,b,causal] of links){A.equal(N.link(a,b,false,ctx),true);A.equal(N.link(a,b,true,ctx),causal);if([a,b].some(x=>['ELE9','ELE10','ELE11'].includes(x)))A.equal(N.link(a,b,false),false);}
 for(const [id,count,tiers] of [['funkenkugel',3,[1,2,2]],['hexblitz',4,[2,3,3,3]]]){
  const row=saved.profiles.find(r=>r.id===id);A.ok(row.allTasksQualified);A.equal(row.approvedPoolMember,Approved.profiles.some(x=>x.id===id));A.equal(row.taskCount,count);A.deepEqual(row.tasks.map(t=>t.tier),tiers);
  for(const t of row.tasks)for(const seed of seeds){const b=require('./nexus-profile-puzzle.cjs').instantiate(t.proposal.spec,seed);A.equal(b.context,ctx);A.ok(N.solve(b).solutions.length);}
 }
});

test('thermal and electrical family templates extend to matching classic fusion effects without changing the source registry',()=>{
 const {rows}=project(),saved=load();
 for(const [id,roles,theme,tiers] of [['feuersturm',['feuer','wind'],'thermal-heat',[2,3,3,3]],['gewitter',['blitz','wind'],'electrica-field-discharge',[2,3,3,3]]]){
  const source=rows.find(r=>r.id===id),p=saved.profiles.find(r=>r.id===id);
  A.equal(source.kind,'classic');A.deepEqual(source.roles,roles);A.equal(p.theme,theme);
  A.equal(p.taskCount,4);A.deepEqual(p.tasks.map(t=>t.tier),tiers);A.ok(p.allTasksQualified);A.equal(p.approvedPoolMember,Approved.profiles.some(x=>x.id===id));
  A.deepEqual(p.lessons,[...source.directLessons,...source.proposedLessons].map(x=>x.id));A.ok(p.lessons.includes('ARC-012'));
  A.equal(p.tasks.every(t=>t.qualification.status==='MODEL_AND_PLANNER_PASS'),true);
 }
});

test('material and mixture families use only original native components and existing curricula',()=>{
 const rows=project().rows,saved=load();
 for(const [id,kind,theme,tiers,lesson] of [['lavastrom','classic','thermica-material-phase',[2,3,3,3],'THE-002'],['giftnebel','classic','alchemica-mixture-dispersion',[1,2,2],'ALC-006'],['steinhaut','core','materia-structure-shield',[1,2,2],'MAT-003'],['dornen','core','vitalis-plant-transport',[2,3,3,3],'VIT-003'],['blutdornen','classic','vitalis-plant-transport',[1,2,2],'VIT-003']]){
  const source=rows.find(r=>r.id===id),p=saved.profiles.find(r=>r.id===id);
  A.equal(source.kind,kind);A.equal(p.theme,theme);A.deepEqual(p.tasks.map(t=>t.tier),tiers);
  A.ok(p.allTasksQualified);A.equal(p.approvedPoolMember,Approved.profiles.some(x=>x.id===id));A.deepEqual(p.lessons,[...source.directLessons,...source.proposedLessons].map(x=>x.id));A.ok(p.lessons.includes(lesson));
 }
});
test('recognition and observation families use the original public core routes and retain every task tier',()=>{
 const rows=project().rows,saved=load();
 for(const [id,theme,tiers,lesson] of [['ERK-01','insight-spectrum-analysis',[1,2,2],'ALC-016'],['ERK-02','insight-field-sensor',[2,3,3,3],'ELE-010'],['ERK-03','insight-tracking',[2,3,3,3],'OPT-009'],['jaegermal','optica-observation',[1,2,2],'OPT-002'],['008','optica-observation',[2,3,3,3],'OPT-008']]){
  const source=rows.find(x=>x.id===id),p=saved.profiles.find(x=>x.id===id);
  A.equal(source.kind,'core');A.equal(p.theme,theme);A.deepEqual(p.tasks.map(t=>t.tier),tiers);
  A.ok(p.allTasksQualified);A.equal(p.approvedPoolMember,Approved.profiles.some(x=>x.id===id));A.equal(p.drawAllowed,false);
  A.deepEqual(p.lessons,[...source.directLessons,...source.proposedLessons].map(x=>x.id));A.ok(p.lessons.includes(lesson));
 }
 const illusion=saved.profiles.find(x=>x.id==='trugbild');A.ok(illusion.allTasksQualified);A.deepEqual(illusion.tasks[1].proposal.spec.chain,['OPT5','OPT6','OPT7','OPT8']);
 A.equal(saved.profiles.find(x=>x.id==='006').nativeStatus,'SECRET_NATIVE_TEACHER_RESTRICTED');
});
test('signal recognition context constrains detection, signature comparison and permission; three related profiles meet all seed and tier gates',()=>{
 const C=require('../nexus2/catalog'),N=require('../nexus2/model'),ctx=C.signalContext,saved=load();
 A.deepEqual(C.aspectsFor(ctx).slice(64).map(a=>[a.id,a.name]),[['ARC9','Signatur'],['ARC10','Empfangssignal'],['ARC11','Schwellensiegel'],['ARC12','Auslösebedingung']]);
 A.equal(C.aspectsFor(C.electricaContext).length,67);A.equal(C.aspectsFor(C.loadContext).length,72);A.equal(C.aspectsFor(C.dynamicsContext).length,69);
 const links=[['ARC1','ARC10',true],['ARC6','ARC10',true],['ARC10','ARC9',false],['ARC10','ARC12',false],['ARC11','ARC12',false],['ARC9','ARC12',false]];
 for(const [a,b,causal] of links){A.equal(N.link(a,b,false,ctx),true);A.equal(N.link(a,b,true,ctx),causal);A.equal(N.link(a,b),false);}
 A.equal(C.relationsFor(ctx).length,8);
 A.equal(N.link('ARC4','ARC5',true,ctx),true);A.equal(N.link('ARC5','ARC6',true,ctx),true);
 A.equal(N.link('ARC11','ARC10',false,ctx),false);A.equal(N.link('ARC9','ARC1',false,ctx),false);
 for(const [id,theme,tiers] of [['002','arcana-ward-recognition',[1,2,2]],['pair:002:ERK-02','arcana-warning-recognition',[2,3,3,3]],['pair:002:ERK-03','arcana-tracking-recognition',[2,3,3,3]]]){
  const p=saved.profiles.find(r=>r.id===id);A.equal(p.theme,theme);A.deepEqual(p.tasks.map(t=>t.tier),tiers);
  A.ok(p.allTasksQualified);A.equal(p.approvedPoolMember,Approved.profiles.some(x=>x.id===id));A.equal(p.drawAllowed,false);
  for(const t of p.tasks){A.equal(t.qualification.status,'MODEL_AND_PLANNER_PASS');A.deepEqual(t.qualification.samples.map(x=>x.seed),seeds);for(const seed of seeds){const board=require('./nexus-profile-puzzle.cjs').instantiate(t.proposal.spec,seed);A.equal(board.context,ctx);A.ok(N.solve(board).solutions.length);}}
 }
});
test('new signal context preserves previously valid generic board identities and repairs formerly invalid branch seeds',()=>{
 const N=require('../nexus2/model'),hash=require('node:crypto').createHash;
 const fixtures=[
  [1,2,4,'f295ee72714fe6333254788a6a081eb69aeaa4f3e4828a0684b1ca7b45207a2c'],
  [1,2,9,'4f4008cecc462e714566887de86f03417845d0db85980a3c905ddf6ec786905c'],
  [1,2,12,'37a34413b40596111be55407bc68de58da53e73ada028fbce9797be0946fc7f1'],
  [1,2,14,'9901785f5326109320643209a319ad4a069649c9acaf4f697918bf35743c5c74'],
  [1,2,31,'f989a61032c5dc07cd3f81214db2ca3b520e2eb3a0a3d5b6ec413ad87e629e24'],
  [1,3,7,'9e79e67f686b1100e3ffb6d536adc0ad0431c96eea6843cd3f5daebb411c9227'],
  [9,3,23,'a01776c5bf3cf0e7c1ff2efc53f52c1e8b374ca917b4cb9e5d27d1ce9bd6cf57']
 ];
 for(const [t,k,seed,digest] of fixtures)A.equal(hash('sha256').update(JSON.stringify(N.generate(t,k,seed))).digest('hex'),digest);
 for(const [t,k,seed] of [[1,2,8],[1,2,13],[1,2,23],[1,2,40],[1,2,49],[1,2,57],[1,3,3],[1,3,8],[1,3,9],[1,3,12],[1,3,32],[1,3,57],[9,3,3],[9,3,8],[9,3,9],[9,3,12],[9,3,32],[9,3,57]]){
  const board=N.generate(t,k,seed);A.equal(board.context,undefined);A.ok(N.solve(board).solutions.length);
 }
});

test('canonical insight fusion effects drive the next three profile templates without automatic draw approval',()=>{
 const rows=project().rows,saved=load(),N=require('../nexus2/model'),{instantiate}=require('./nexus-profile-puzzle.cjs'),{generateThemedReview}=require('./nexus-themed-review.cjs');
 for(const [id,effect,theme] of [['pair:ERK-01:heiligeslicht','spectrum','insight-fusion-spectrum'],['pair:ERK-01:steinhaut','fatigue','insight-fusion-material-fatigue'],['pair:ERK-01:ERK-02','outline','insight-fusion-outline']]){
  const source=rows.find(x=>x.id===id),p=saved.profiles.find(x=>x.id===id);
  A.equal(source.kind,'fusion');A.equal(source.mechanics[0].definition.effect,effect);A.ok(source.nativeQuote);A.equal(p.theme,theme);
  A.deepEqual(p.tasks.map(t=>[t.type,t.tier]),source.tieredTasks.map(t=>[t.type,t.tier]));A.ok(p.allTasksQualified);A.equal(p.drawAllowed,false);
  A.equal(p.approvedPoolMember,Approved.profiles.some(x=>x.id===id));A.deepEqual(p.lessons,[...source.directLessons,...source.proposedLessons].map(x=>x.id));
  for(const t of p.tasks){A.equal(t.qualification.status,'MODEL_AND_PLANNER_PASS');A.deepEqual(t.qualification.samples.map(x=>x.seed),seeds);
   for(const seed of seeds){const spec=t.proposal.spec,b=instantiate(spec,seed),s=N.solve(b);A.ok(s.solutions.length);
    if(spec.type===4){const old=N.solve(generateThemedReview({...structuredClone(spec),seed})),key=a=>JSON.stringify(Object.entries(a).sort());A.equal(s.minimum,old.minimum);A.deepEqual(s.solutions.map(key).sort(),old.solutions.map(key).sort());A.ok(b.optimal);}
   }
  }
 }
});

test('illusion and veil trace research preserves native effect distinction and canonical difficulty',()=>{
 const rows=project().rows,saved=load();
 for(const [id,effect,theme] of [['pair:ERK-01:trugbild','illusion','insight-fusion-optical-illusion'],['pair:ERK-02:trugbild','veilTrace','insight-fusion-veil-trace']]){
  const source=rows.find(x=>x.id===id),p=saved.profiles.find(x=>x.id===id);
  A.equal(source.mechanics[0].definition.effect,effect);A.equal(p.theme,theme);
  A.deepEqual(p.lessons,[...source.directLessons,...source.proposedLessons].map(x=>x.id));
  A.deepEqual(p.tasks.map(t=>[t.type,t.tier]),source.tieredTasks.map(t=>[t.type,t.tier]));
  A.ok(p.allTasksQualified);A.equal(p.approvedPoolMember,Approved.profiles.some(x=>x.id===id));A.equal(p.drawAllowed,false);
  for(const t of p.tasks){A.equal(t.qualification.status,'MODEL_AND_PLANNER_PASS');A.deepEqual(t.qualification.samples.map(x=>x.seed),seeds);A.ok(t.proposal.spec.chain.every(x=>x.startsWith('OPT')));}
 }
});

test('story-only microscope and hextech insight keep actual registry effects and original research tiers',()=>{
 const rows=project().rows,saved=load();
 for(const [id,effect,theme] of [['pair:008:ERK-01','microstructure','insight-fusion-microstructure'],['pair:ERK-02:hexblitz','hextech','insight-fusion-hextech-sensor']]){
  const source=rows.find(x=>x.id===id),p=saved.profiles.find(x=>x.id===id);
  A.equal(source.mechanics[0].definition.effect,effect);A.equal(p.theme,theme);
  A.deepEqual(p.lessons,[...source.directLessons,...source.proposedLessons].map(x=>x.id));
  A.deepEqual(p.tasks.map(t=>[t.type,t.tier]),source.tieredTasks.map(t=>[t.type,t.tier]));
  A.ok(p.allTasksQualified);A.equal(p.approvedPoolMember,Approved.profiles.some(x=>x.id===id));A.equal(p.drawAllowed,false);
  for(const t of p.tasks){A.equal(t.qualification.status,'MODEL_AND_PLANNER_PASS');A.deepEqual(t.qualification.samples.map(x=>x.seed),seeds);}
 }
});

test('optical constructs and camouflage preserve the distinct native effects and original lesson links',()=>{
 const rows=project().rows,saved=load();
 for(const [id,effect,theme] of [['pair:008:heiligeslicht','luminousEye','construct-optical-light'],['pair:008:trugbild','veiledEye','construct-optical-veil'],['pair:010:trugbild','decoy','construct-optical-decoy'],['pair:G-023:trugbild','shadow','transformation-optical-camouflage']]){
  const source=rows.find(x=>x.id===id),p=saved.profiles.find(x=>x.id===id);
  A.equal(source.mechanics[0].definition.effect??source.mechanics[0].definition,effect);A.equal(p.theme,theme);
  A.deepEqual(p.lessons,[...source.directLessons,...source.proposedLessons].map(x=>x.id));
  A.deepEqual(p.tasks.map(t=>[t.type,t.tier]),source.tieredTasks.map(t=>[t.type,t.tier]));
  A.ok(p.allTasksQualified);A.equal(p.approvedPoolMember,Approved.profiles.some(x=>x.id===id));A.equal(p.drawAllowed,false);
  for(const t of p.tasks){A.equal(t.qualification.status,'MODEL_AND_PLANNER_PASS');A.deepEqual(t.qualification.samples.map(x=>x.seed),seeds);}
 }
});

test('classic elemental components and strengthening profiles use canonical mechanics and retain research difficulty',()=>{
 const rows=project().rows,saved=load();
 for(const [id,kind,theme] of [['seelenfrost','classic','classic-thermal-frost-component'],['heiligfeuer','classic','classic-optical-thermal-fire-component'],['leerenblitz','classic','classic-electrical-field-component'],['pair:012:steinhaut','fusion','strengthening-material-muscle'],['pair:012:sturmruf','fusion','strengthening-directed-motion']]){
  const source=rows.find(x=>x.id===id),p=saved.profiles.find(x=>x.id===id);
  A.equal(source.kind,kind);A.equal(p.theme,theme);
  A.deepEqual(p.lessons,[...source.directLessons,...source.proposedLessons].map(x=>x.id));
  A.deepEqual(p.tasks.map(t=>[t.type,t.tier]),source.tieredTasks.map(t=>[t.type,t.tier]));
  A.ok(p.allTasksQualified);A.equal(p.approvedPoolMember,Approved.profiles.some(x=>x.id===id));A.equal(p.drawAllowed,false);
  for(const t of p.tasks){A.equal(t.qualification.status,'MODEL_AND_PLANNER_PASS');A.deepEqual(t.qualification.samples.map(x=>x.seed),seeds);}
 }
 const frost=saved.profiles.find(x=>x.id==='seelenfrost').tasks[1];
 A.equal(frost.type,'Kausalkette');A.equal(frost.proposal.spec.type,5);A.equal(frost.proposal.spec.tier,3);
 A.ok(frost.qualification.samples.every(x=>x.notes.includes('CHANGED_CAUSAL_GOAL')));
});

test('perception, neural and acoustic foundations preserve native mechanics without claiming mind control from scientific relations',()=>{
 const rows=project().rows,saved=load();
 for(const [id,kind,theme] of [['trugbild','core','optica-illusion-foundation'],['verwirrung','core','neural-perception-confusion'],['018','core','imperative-signal-foundation'],['pair:012:ERK-01','fusion','strengthening-neural-signal'],['pair:012:018:ALT-051','fusion','imperative-acoustic-foundation']]){
  const source=rows.find(x=>x.id===id),p=saved.profiles.find(x=>x.id===id);
  A.equal(source.kind,kind);A.equal(p.theme,theme);
  A.deepEqual(p.lessons,[...source.directLessons,...source.proposedLessons].map(x=>x.id));
  A.deepEqual(p.tasks.map(t=>[t.type,t.tier]),source.tieredTasks.map(t=>[t.type,t.tier]));
  A.ok(p.allTasksQualified);A.equal(p.approvedPoolMember,Approved.profiles.some(x=>x.id===id));A.equal(p.drawAllowed,false);
  for(const t of p.tasks){A.equal(t.qualification.status,'MODEL_AND_PLANNER_PASS');A.deepEqual(t.qualification.samples.map(x=>x.seed),seeds);}
 }
 const illusion=saved.profiles.find(x=>x.id==='trugbild');
 A.equal(illusion.tasks[0].proposal.reviewSource??illusion.tasks[0].proposal.source,'PREVIOUS_SEMANTIC_REVIEW');
 A.equal(illusion.tasks[2].proposal.reviewSource??illusion.tasks[2].proposal.source,'PREVIOUS_REPLACEMENT_REVIEW');
 A.equal(illusion.tasks[1].proposal.reviewSource??illusion.tasks[1].proposal.source,'FAMILY:optica-illusion-foundation');
});

test('seven elemental shield profiles use native element definitions, canonical lessons and original task tiers',()=>{
 const rows=project().rows,saved=load();
 for(const [suffix,element,theme] of [['funke','feuer','thermal-fire'],['frostsplitter','frost','thermal-frost'],['funkenkugel','blitz','electrical-field'],['steinhaut','erde','material-structure'],['klingensturm','wind','directed-motion'],['dornen','natur','plant-material'],['heiligeslicht','licht','optical-light']]){
  const id='pair:arkanschild:'+suffix,source=rows.find(x=>x.id===id),p=saved.profiles.find(x=>x.id===id);
  A.equal(source.mechanics[0].family,'elementShield');A.equal(source.mechanics[0].definition.element,element);A.equal(p.theme,'shield-'+theme+'-foundation');
  A.deepEqual(p.lessons,[...source.directLessons,...source.proposedLessons].map(x=>x.id));
  A.deepEqual(p.tasks.map(t=>[t.type,t.tier]),source.tieredTasks.map(t=>[t.type,t.tier]));
  A.ok(p.allTasksQualified);A.equal(p.approvedPoolMember,Approved.profiles.some(x=>x.id===id));A.equal(p.drawAllowed,false);
  for(const t of p.tasks){A.equal(t.qualification.status,'MODEL_AND_PLANNER_PASS');A.deepEqual(t.qualification.samples.map(x=>x.seed),seeds);A.match(t.proposal.limitation,/Schildengine/);}
 }
 const frost=saved.profiles.find(x=>x.id==='pair:arkanschild:frostsplitter').tasks[1];
 A.equal(frost.proposal.spec.type,5);A.equal(frost.proposal.spec.tier,3);A.ok(frost.qualification.samples.every(x=>x.notes.includes('CHANGED_CAUSAL_GOAL')));
});

test('runic wall and imperative ward use existing load and recognition relations without granting new effects',()=>{
 const rows=project().rows,saved=load(),N=require('../nexus2/model'),C=require('../nexus2/catalog'),{instantiate}=require('./nexus-profile-puzzle.cjs');
 for(const [id,theme] of [['runenwall','runic-material-load-foundation'],['pair:002:018','imperative-ward-recognition']]){
  const source=rows.find(x=>x.id===id),p=saved.profiles.find(x=>x.id===id);A.equal(p.theme,theme);
  A.deepEqual(p.lessons,[...source.directLessons,...source.proposedLessons].map(x=>x.id));A.deepEqual(p.tasks.map(t=>[t.type,t.tier]),source.tieredTasks.map(t=>[t.type,t.tier]));
  A.ok(p.allTasksQualified);A.equal(p.approvedPoolMember,Approved.profiles.some(x=>x.id===id));A.equal(p.drawAllowed,false);
  for(const t of p.tasks){A.equal(t.qualification.status,'MODEL_AND_PLANNER_PASS');A.deepEqual(t.qualification.samples.map(x=>x.seed),seeds);}
 }
 const spec=saved.profiles.find(x=>x.id==='runenwall').tasks[2].proposal.spec;
 A.deepEqual(spec,{type:3,tier:2,aspects:['MEC15','MEC16','MEC10']});
 for(const seed of seeds){const b=instantiate(spec,seed);A.equal(b.context,C.loadContext);A.equal(N.solve(b).minimum,1);A.ok(N.solve(b).solutions.every(x=>N.evaluate(b,x).ok));}
 A.throws(()=>instantiate({type:3,tier:2,aspects:['VIT5','VIT6','VIT7']},0),/NEXUS_STABILIZER_REVIEW/);
});

test('tier IV independent networks require five paid tiles; research V is independent of spell rank',()=>{
 const N=require('../nexus2/model'),P=require('../nexus2/placement'),{instantiate}=require('./nexus-profile-puzzle.cjs'),{assess}=require('./nexus-profile-progress.cjs');
 const networks=[{chain:['MAT3','MAT4','MAT5','MAT6','MAT7']},{chain:['MEC15','MEC16','MEC10','MEC9']}];
 for(const type of [0,1,4,9])for(const seed of seeds){
  const spec={type,tier:4,networks},p=instantiate(spec,seed),s=N.solve(p);
  A.equal(s.minimum,5);A.ok(new Set(s.solutions.map(x=>Object.keys(x).sort().join(';'))).size>=4);
  const a=s.solutions[0];A.equal(N.evaluate(p,a).ok,true);
  for(const c of p.components){
   const part=Object.fromEntries(Object.entries(a).filter(([k])=>c.cells.includes(k)));
   A.equal(N.evaluate(p,part).ok,false);
  }
  A.ok(N.evaluate(p,a).arrows.every(([x,y])=>p.components.some(c=>c.cells.includes(x)&&c.cells.includes(y))));
  let m={staub:10,tinte:2,ess_bindung:2,arkankristall:2},state={answer:p.initial,history:[],extraPaid:false};
  for(const [i,[key,aspect]] of Object.entries(a).entries()){
   const r=P.plan(p,state,m,{kind:'place',key,aspect});A.equal(r.status,'ok');A.deepEqual(r.cost,i===0?{staub:1,tinte:1}:{staub:1});
   state=JSON.parse(JSON.stringify(r.state));m=JSON.parse(JSON.stringify(r.materials));
   A.equal(P.plan(p,state,m,{kind:'place',key,aspect}).status,'unchanged');
  }
  A.equal(m.staub,5);A.equal(m.tinte,1);A.equal(m.ess_bindung,2);A.equal(m.arkankristall,2);
  A.equal(N.evaluate(p,state.answer).ok,true);
  A.deepEqual(P.plan(p,state,m,{kind:'reset'}).materials,m);
  A.equal(assess(spec,type,4).status,'MODEL_AND_PLANNER_PASS');
 }
 A.throws(()=>instantiate({type:0,tier:5,networks},0),/NEXUS_COMPOSITE_CHAIN/);
 A.throws(()=>instantiate({type:0,tier:4,networks:[networks[0],{chain:['MEC15','MEC10','MEC16','MEC9']}]},0),/NEXUS_COMPOSITE_RELATION/);
 const saved=load();A.equal(Approved.maxPlayableTier,5);A.equal(saved.counts.tierVRequired,74);A.equal(saved.counts.tierVLocked,0);
 A.ok(saved.counts.tierIVQualified>=15);A.ok(saved.profiles.filter(p=>p.requiresTierV).every(p=>!p.drawAllowed));
 A.ok(Approved.profiles.every(p=>p.specs.every(s=>s.tier<=5)));
});
test('Chronomantie, muscle work, Vitalis and life observation preserve original source tasks and replace the unsupported cycle at equal difficulty',()=>{
 const rows=project().rows,saved=load();
 const complete=['zeitriss','zeitschleife','hast','012','natur_heilung','019','pair:012:natur_heilung','pair:019:steinhaut','pair:019:heiligeslicht','pair:019:arkanschild','pair:ERK-01:natur_heilung','pair:ERK-02:natur_heilung'];
 const open='pair:ERK-03:natur_heilung';
 for(const id of [...complete,open]){
  const source=rows.find(x=>x.id===id),p=saved.profiles.find(x=>x.id===id);A.ok(source&&p,id);
  A.deepEqual(p.lessons,[...source.directLessons,...source.proposedLessons].map(x=>x.id),id);
  A.deepEqual(p.tasks.map(t=>[t.type,t.tier]),source.tieredTasks.map(t=>[t.type,t.tier]),id);
  A.equal(p.allTasksQualified,true,id);A.equal(p.drawAllowed,false);A.equal(p.approvedPoolMember,true);
  for(const t of p.tasks.filter(t=>t.proposal?.spec)){
   A.equal(t.qualification.status,'MODEL_AND_PLANNER_PASS');A.deepEqual(t.qualification.samples.map(x=>x.seed),seeds);
   if(t.proposal.spec.type===8){A.deepEqual(t.proposal.spec.aspects,['VIT2','VIT5','VIT6']);A.match(t.proposal.learningGoal,/Sphärenbindung ersetzt/);}
  }
 }
 const {instantiate}=require('./nexus-profile-puzzle.cjs'),{assess}=require('./nexus-profile-progress.cjs'),N=require('../nexus2/model');
 for(const id of [open,'pair:018:tiergeist']){
  const p=saved.profiles.find(x=>x.id===id);A.ok(p.allTasksQualified);A.equal(p.drawAllowed,false);
  const t=p.tasks[1];A.equal(t.tier,3);A.equal(t.proposal.spec.type,9);A.equal(t.proposal.spec.doubleAnchor,true);
  for(const seed of seeds){const b=instantiate(t.proposal.spec,seed),s=N.solve(b);
   A.equal(b.requireSlots.length,2);A.equal(b.targets.length,2);A.ok(s.minimum>=2);
   A.ok(s.solutions.every(x=>b.requireSlots.every(k=>Object.hasOwn(x,k))&&N.evaluate(b,x).ok));
  }
  A.equal(assess(t.proposal.spec,7,3).status,'MODEL_AND_PLANNER_PASS');
 }
 const fear=saved.profiles.find(x=>x.id==='pair:018:loafluch');A.ok(fear.allTasksQualified&&!fear.drawAllowed);
 const blood=saved.profiles.find(x=>x.id==='lebensband');A.ok(blood.allTasksQualified&&!blood.drawAllowed);A.equal(blood.tasks[2].proposal.spec.expandedDistractors,true);A.equal(assess(blood.tasks[2].proposal.spec,4,2).status,'MODEL_AND_PLANNER_PASS');
 A.equal(saved.profiles.find(x=>x.id==='hast').tasks[0].proposal.reviewSource??saved.profiles.find(x=>x.id==='hast').tasks[0].proposal.source,'FAMILY:chrono-motion-and-work');
 const chrono=rows.filter(x=>['zeitriss','zeitschleife','hast'].includes(x.id));A.ok(chrono.every(x=>x.mechanics[0].definition.chrono===1));
});
test('prepared acoustic, seal and reconstruction profiles retain canonical tasks, are bound natively and never enter draw without approval',()=>{
 const saved=load(),rows=project().rows;
 const prepared=['016','G-034','pair:G-034:arkanschild','pair:ERK-02:G-034','pair:002:009','pair:009:trugbild','pair:009:ERK-02','pair:018:G-034','pair:009:ERK-01'];
 for(const id of prepared){
  const row=rows.find(x=>x.id===id),p=saved.profiles.find(x=>x.id===id);
  A.ok(row&&p,id);A.ok(p.allTasksQualified,id);
  A.ok(!row.blockers.includes('MISSING_NATIVE_EVIDENCE'),id);// all bound by the game (decisions 85-91)
  A.equal(p.drawAllowed,false);A.equal(p.approvedPoolMember,Approved.profiles.some(x=>x.id===id));
  A.deepEqual(p.lessons,[...row.directLessons,...row.proposedLessons].map(x=>x.id));
  A.deepEqual(p.tasks.map(t=>[t.type,t.tier]),row.tieredTasks.map(t=>[t.type,t.tier]));
  for(const t of p.tasks){
   A.match(t.proposal.reviewSource??t.proposal.source,/^FAMILY:planned-/);A.match(t.proposal.limitation,/unabhängig von der nativen Anbindung/);
   A.equal(t.qualification.status,'MODEL_AND_PLANNER_PASS');A.deepEqual(t.qualification.samples.map(x=>x.seed),seeds);
  }
  A.throws(()=>Approved.puzzle(id,'not-approved',0,0),/NEXUS_APPROVED_PROFILE/);
 }
 const repair=saved.profiles.find(x=>x.id==='016').tasks[1];
 A.deepEqual(repair.proposal.spec,{type:8,tier:2,aspects:['MAT1','MAT7','MAT8']});
 A.match(repair.proposal.learningGoal,/Materie und Rissbefund/);
 A.match(repair.proposal.limitation,/fehlende Materie verlangt einen Materialadapter/);
 const echo=saved.profiles.find(x=>x.id==='pair:ERK-02:G-034');
 A.ok(echo.tasks.every(t=>t.proposal.limitation.includes('keine Laufzeit-Distanzbeziehung')));
 const light=saved.profiles.find(x=>x.id==='heiligeslicht');
 A.ok(light.allTasksQualified&&light.approvedPoolMember&&!light.drawAllowed);A.deepEqual(light.tasks.map(t=>t.tier),[1,2,2]);
 A.deepEqual(light.tasks[0].proposal.spec,{type:0,tier:1,chain:['VIT1','VIT2','VIT6']});
 A.deepEqual(light.tasks[1].proposal.spec,{type:8,tier:2,aspects:['VIT2','VIT5','VIT6']});
 A.deepEqual(light.tasks[2].proposal.spec,{type:2,tier:2,chain:['VIT5','VIT6','VIT7']});
});
test('contract-backed preparation for fields, optical routes, signals and seals is qualified, bound and drawn only in its approved revision',()=>{
 const saved=load(),rows=project().rows;
 const contracts={
  '009':'rune_rules.js',
  'pair:schwerefeld:umlenkfeld':'FORCE_GRAVITY_CONTRACT_1.6.11',
  'pair:heiligeslicht:umlenkfeld':'OPTICS_PROJECTILE_CONTRACT_1.6.18',
  'pair:hexblitz:kraftzug':'MAGNETISM_CONTRACT_1.6.12',
  'pair:G-034:kraftstoss':'ACOUSTIC_CONTRACT_1.6.13',
  'pair:ERK-02:jaegermal':'PERCEPTION_FUSIONS_CONTRACT_1.7.7',
  'pair:ERK-03:jaegermal':'PERCEPTION_FUSIONS_CONTRACT_1.7.7'
 };
 for(const [id,contract] of Object.entries(contracts)){
  const row=rows.find(x=>x.id===id),p=saved.profiles.find(x=>x.id===id);
  A.ok(row&&p,id);A.equal(p.allTasksQualified,true,id);
  A.ok(!row.blockers.includes('MISSING_NATIVE_EVIDENCE'),id);A.notEqual(p.native,'BLOCKED_MISSING_NATIVE_BINDING',id);
  A.equal(p.approvedPoolMember,true,id);A.equal(p.drawAllowed,false,id);// owner approval 22.12.2026
  A.deepEqual(p.lessons,[...row.directLessons,...row.proposedLessons].map(x=>x.id),id);
  A.deepEqual(p.tasks.map(t=>[t.type,t.tier]),row.tieredTasks.map(t=>[t.type,t.tier]),id);
  for(const t of p.tasks){
   A.ok(t.proposal.limitation.includes(contract),id);A.equal(t.proposal.source,'EXPLICIT_APPROVAL',id);
   A.equal(t.qualification.status,'MODEL_AND_PLANNER_PASS',id);
   A.deepEqual(t.qualification.samples.map(x=>x.seed),seeds,id);
   A.equal(t.proposal.spec.tier,t.tier,id);
  }
  A.match(Approved.profiles.find(x=>x.id===id).qualification.approval,/explicit owner approval/,id);
  A.throws(()=>Approved.puzzle(id,'not-approved',0,0),/NEXUS_APPROVED_PROFILE/);
 }
});
test('fictional curse lessons use registered native combat conditions; historical inspiration never asserts supernatural evidence',()=>{
 const C=require('../nexus2/catalog'),N=require('../nexus2/model'),ctx=C.curseContext,saved=load(),rows=project().rows;
 const lore=require('../NEXUS_ESOTERICA_RESEARCH.json');
 A.equal(lore.status,'HISTORICAL_INSPIRATION_AND_FICTIONAL_CURRICULUM');
 A.equal(lore.sources.length,7);A.ok(lore.sources.every(s=>s.url.startsWith('https://')&&s.finding&&s.use));
 A.deepEqual(C.aspectsFor(ctx).slice(64).map(a=>[a.id,a.name]),[['ARC12','Auslösebedingung'],['ARC13','Fluchsiegel'],['ARC14','Wirkpotenz'],['ARC15','Rückfluss']]);
 A.equal(C.aspectsFor(C.signalContext).length,68);A.equal(C.legacyAspects.length,64);
 A.equal(C.relationsFor(ctx).length,5);
 for(const [a,b,causal] of [['ARC12','ARC13',false],['ARC12','ARC14',false],['ARC14','ARC13',false],['ARC13','ARC15',false],['ARC14','ARC15',true]]){
  A.equal(N.link(a,b,false,ctx),true);A.equal(N.link(a,b,true,ctx),causal);
  A.equal(N.link(a,b,false,C.signalContext),false);A.equal(N.link(a,b,false),false);
 }
 A.equal(N.link('ARC13','ARC15',true,ctx),false);
 A.equal(N.link('ARC13','ARC14',false,ctx),false);
 for(const id of ['fluchnadel','loafluch','blutpakt']){
  const row=rows.find(x=>x.id===id),p=saved.profiles.find(x=>x.id===id);
  A.equal(row.mechanics[0].definition.k,'dmg');
  if(id==='blutpakt')A.equal(row.mechanics[0].definition.el,'blut');else A.equal(row.mechanics[0].definition.cond,'cursed');
  A.equal(p.allTasksQualified,true,id);A.equal(p.approvedPoolMember,true,id);A.equal(p.drawAllowed,false,id);
  A.deepEqual(p.lessons,[...row.directLessons,...row.proposedLessons].map(x=>x.id),id);
  A.deepEqual(p.tasks.map(t=>[t.type,t.tier]),row.tieredTasks.map(t=>[t.type,t.tier]),id);
  for(const t of p.tasks){
   A.equal(t.qualification.status,'MODEL_AND_PLANNER_PASS');A.deepEqual(t.qualification.samples.map(x=>x.seed),seeds);
   for(const seed of seeds){const b=require('./nexus-profile-puzzle.cjs').instantiate(t.proposal.spec,seed);A.equal(b.context,ctx);A.ok(N.solve(b).solutions.length);}
  }
  A.throws(()=>Approved.puzzle(id,'not-approved',0,0),/NEXUS_APPROVED_PROFILE/);
 }
 const joint=saved.profiles.find(x=>x.id==='blutpakt').tasks[1];
 A.deepEqual(joint.proposal.spec,{type:8,tier:2,aspects:['ARC13','ARC14','ARC15']});
 A.match(joint.proposal.limitation,/vor Resistenz und Schild/);
 A.match(joint.proposal.learningGoal,/Sphärenbindung ersetzt/);
});
test('native damage, weapon binding and shield contexts qualify all ten profiles without granting or altering combat',()=>{
 const C=require('../nexus2/catalog'),N=require('../nexus2/model'),{instantiate}=require('./nexus-profile-puzzle.cjs'),{assess}=require('./nexus-profile-progress.cjs'),saved=load(),rows=project().rows;
 const groups=[
  [C.damageContext,['rattenschwarm','tiergeist','todesgriff','leerenblick']],
  [C.coatContext,['segensklinge','giftklinge']],
  [C.shieldContext,['arkanschild','pair:arkanschild:loafluch','pair:arkanschild:blutpakt','pair:arkanschild:leerenblick']]
 ];
 A.equal(C.aspects.length,110);A.equal(C.aspectsFor(C.curseContext).length,68);A.equal(C.aspectsFor(C.signalContext).length,68);
 A.deepEqual(C.aspects.filter(a=>/^ARC(1[6-9]|2[0-5])$/.test(a.id)).map(a=>a.name),['Elementprägung','Widerstandssiegel','Trefferlast','Restlast','Zustandsspur','Waffenbindung','Bindungsrest','Schildreserve','Abfangwirkung','Elementkopplung']);
 A.equal(N.link('ARC16','ARC20',true,C.damageContext),false);
 A.equal(N.link('ARC19','ARC20',true,C.damageContext),false);
 A.equal(N.link('ARC21','ARC16',false,C.coatContext),true);A.equal(N.link('ARC21','ARC16',false,C.damageContext),false);
 A.equal(N.link('ARC23','ARC24',false,C.shieldContext),true);A.equal(N.link('ARC23','ARC24',false,C.coatContext),false);
 A.equal(N.link('ARC25','ARC24',true,C.shieldContext),true);
 A.equal(N.link('ARC24','ARC19',true,C.shieldContext),true);
 for(const [ctx,ids] of groups)for(const id of ids){
  const row=rows.find(x=>x.id===id),p=saved.profiles.find(x=>x.id===id);
  A.ok(row&&p,id);A.ok(p.allTasksQualified,id);A.ok(!p.drawAllowed,id);A.equal(p.approvedPoolMember,Approved.profiles.some(x=>x.id===id));
  A.deepEqual(p.lessons,[...row.directLessons,...row.proposedLessons].map(x=>x.id),id);
  A.deepEqual(p.tasks.map(t=>[t.type,t.tier]),row.tieredTasks.map(t=>[t.type,t.tier]),id);
  for(const [i,t] of p.tasks.entries()){
   A.equal(t.qualification.status,'MODEL_AND_PLANNER_PASS',id);A.deepEqual(t.qualification.samples.map(x=>x.seed),seeds);
   for(const seed of seeds){const b=instantiate(t.proposal.spec,seed);A.equal(b.context,ctx===C.coatContext&&i===0?undefined:ctx,id);A.ok(N.solve(b).solutions.length);}
  }
  A.throws(()=>Approved.puzzle(id,'not-approved',0,0),/NEXUS_APPROVED_PROFILE/);
 }
 for(const id of ['rattenschwarm','tiergeist']){
  const t=saved.profiles.find(x=>x.id===id).tasks[1];
  A.equal(t.type,'Kreislauf');A.equal(t.proposal.spec.dualRequired,true);
  for(const seed of seeds){const b=instantiate(t.proposal.spec,seed),s=N.solve(b);A.equal(b.requireSlots.length,2);A.equal(b.targets.length,2);A.equal(s.minimum,2);A.equal(b.cycle,false);for(const k of b.requireSlots){const a={...s.solutions[0]};delete a[k];A.equal(N.evaluate(b,a).ok,false);}}
  A.equal(assess(t.proposal.spec,7,2).status,'MODEL_AND_PLANNER_PASS');
 }
 A.throws(()=>instantiate({type:1,tier:3,chain:['ARC16','ARC17','ARC18','ARC19'],branch:'ARC20',dualRequired:true},0),/NEXUS_REVIEW_FIELDS/);
});

test('owner-approved impulse/energy link is isolated from previously saved dynamics puzzles; open thematic groups retain task difficulty',()=>{
 const C=require('../nexus2/catalog'),N=require('../nexus2/model'),{instantiate}=require('./nexus-profile-puzzle.cjs'),rows=project().rows,saved=load();
 const ctx=C.dynamicsEnergyContext,chain=['MEC1','MEC11','MEC10','MEC9','MEC12','MEC7'];
 A.equal(C.aspectsFor(ctx).length,C.aspectsFor(C.dynamicsContext).length);
 A.equal(C.relationsFor(ctx).length,C.relationsFor(C.dynamicsContext).length+1);
 A.equal(C.contextFor(chain),ctx);A.equal(N.link('MEC12','MEC7',false,ctx),true);
 A.equal(N.link('MEC12','MEC7',true,ctx),false);A.equal(N.link('MEC12','MEC7',false,C.dynamicsContext),false);A.equal(N.link('MEC12','MEC7',false),false);
 A.equal(C.contextFor(chain.slice(0,5)),C.dynamicsContext);
 for(const id of ['006','pair:G-026:kraftstoss','sternenfall','001','007','G-023','pair:G-023:natur_heilung','pair:G-026:blutpakt','pair:G-026:natur_heilung','pair:G-026:tiergeist']){
  const p=saved.profiles.find(r=>r.id===id),source=rows.find(r=>r.id===id);
  A.ok(p.allTasksQualified,id);A.deepEqual(p.tasks.map(t=>t.tier),source.tieredTasks.map(t=>t.tier));A.equal(p.taskCount,source.tieredTasks.length);
  for(const t of p.tasks){A.equal(t.qualification.status,'MODEL_AND_PLANNER_PASS');A.deepEqual(t.qualification.samples.map(x=>x.seed),seeds);}
  if(['006','pair:G-026:kraftstoss'].includes(id))for(const t of p.tasks.filter(x=>x.tier===5&&x.proposal.spec.networks))for(const seed of seeds){const b=instantiate(t.proposal.spec,seed);A.ok(b.components.some(c=>c.context===ctx));}
 }
});

test('control and time studies use only approved native conditions; both independent networks and all six open profiles retain full original difficulty',()=>{
 const C=require('../nexus2/catalog'),N=require('../nexus2/model'),{instantiate}=require('./nexus-profile-puzzle.cjs'),rows=project().rows,saved=load();
 A.deepEqual(C.aspects.slice(-10).map(a=>a.name),['Bannraum','Unterdrückung','Effektstärke','Bannprüfung','Reaktionsbindung','Effektauflösung','Zugfenster','Restzüge','Zugbindung','Zugauflösung']);
 A.equal(C.relationsFor(C.controlContext).length,14);A.equal(C.relationsFor(C.turnContext).length,9);
 A.equal(N.link('ARC34','ARC35',true,C.controlContext),true);A.equal(N.link('ARC34','ARC35',true,C.manifestationContext),false);
 A.equal(N.link('ARC43','ARC41',true,C.turnContext),true);A.equal(N.link('ARC43','ARC41',true,C.controlContext),false);
 for(const id of ['004','pair:004:ERK-01','pair:004:ERK-02','pair:zeitriss:zeitschleife','pair:018:hast','pair:G-026:leerenblick']){
  const p=saved.profiles.find(r=>r.id===id),source=rows.find(r=>r.id===id);A.ok(p.allTasksQualified,id);
  A.equal(p.taskCount,source.tieredTasks.length);A.deepEqual(p.tasks.map(t=>t.tier),source.tieredTasks.map(t=>t.tier));A.equal(p.drawAllowed,false);
  for(const t of p.tasks){A.equal(t.qualification.status,'MODEL_AND_PLANNER_PASS');A.deepEqual(t.qualification.samples.map(x=>x.seed),seeds);
   if(t.proposal.spec.networks)for(const seed of seeds){const b=instantiate(t.proposal.spec,seed),s=N.solve(b);A.equal(b.components.length,2);A.notEqual(b.components[0].context,b.components[1].context);A.equal(s.minimum,t.tier===5?7:5);A.ok(s.solutions.length>0);}
  }
 }
});
test('structure research is data-driven from the original registry, fully model-qualified, bound natively, never drawn before approval',()=>{
 const rows=project().rows,progress=load(),{assess}=require('./nexus-profile-progress.cjs'),C=require('../nexus2/catalog');
 const ids=progress.profiles.filter(r=>r.tasks.some(t=>(t.proposal?.reviewSource??t.proposal?.source)?.startsWith('FAMILY:planned-structural-')));
 A.equal(ids.length,10);
 for(const r of ids){
  const source=rows.find(x=>x.id===r.id);A.ok(source.id==='015'||source.canonical.family==='structure'||source.roles.includes('015')&&source.roles.includes('G-034'));
  A.equal(r.nativeStatus,r.id==='015'?'TEACHER_AND_BUNDLE_PRESENT_EXECUTION_UNPROVEN':'QUOTE_AND_ROLES_PRESENT_EXECUTION_UNPROVEN');
  A.ok(r.allTasksQualified);A.equal(r.drawAllowed,false);
  A.equal(r.tasks.length,5);A.equal(new Set(r.tasks.map(t=>t.proposal.spec.type)).size,5);
  for(const t of r.tasks){const q=assess(t.proposal.spec,C.types.indexOf(t.type),t.tier);A.equal(q.status,'MODEL_AND_PLANNER_PASS',r.id+':'+t.position);A.deepEqual(q.samples.map(x=>x.seed),[0,7,23]);}
 }
});
