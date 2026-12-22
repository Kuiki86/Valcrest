'use strict';
// Decision 93: rank V for cores (level 25 plus master examination); fusions end at IV.
// Usage: node --test rank-v.contract.cjs   (repository root as cwd)
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const root=path.resolve(__dirname,'../../..'),h=require(path.join(root,'tests/helpers/host.cjs'));
const names=['C','H','newGame','startCombat','coreLv','coreRank','coreIsCore','CORES','PROF_SPELLCRAFT','PROF_SCHOOLS','SPM','spellStats','spellMastTxt','spellRank','spellcraftPersonalRank','spellcraftPersonalSpells','spellcraftPersonalCast','spellcraftPersonalCost',
 'examTeacherKey','examTeacherName','examTeacherHere','examTask','examCandidates','examHere','examModal','masterExam','EXAM_TASKS','SUBJ','WSN','spellcraftWorkshopName','allyAll','allyById','allyDown','alliesAct','allyStatus','allyHeldTurn','spellcraftSummonUnit','spellcraftConstructUnit','spellcraftConstructEnd','spellcraftSummonEnd','spellcraftSummonCommand','spellcraftTitan',
 'spellcraftSummonTick','spellcraftImpulseTurn','spellcraftImpulseAdjust','spellcraftFormSwitch','spellcraftFormSwitchOptions','spellcraftStructureSpec','spellcraftAnalysisLines','spellcraftSealRule','spellcraftSingleStory','spellcraftSpatialStory','spellcraftDecoys','spellcraftWardTargets','spellcraftWardRows','spellcraftWardMove','spellcraftWardNotify',
 'spellcraftSignalGrant','spellcraftFormProfile','IT','SPELLCRAFT_CORE_FAMILIES','persistInit','persistValid','gW','gH','allyFigures','btAllyTok','btAllyArt','allyAdd','cSnap'];
const row=(effectId,family,rank=1)=>({schemaVersion:1,source:'lesson',experimental:false,effectId,name:'Test',family,rank});
function hero(xp={},masters=[]){const g=h.load(names);h.combat(g);const H=g.H();H.coreXp={...xp};H.coreMaster=Object.fromEntries(masters.map(k=>[k,{day:1,task:'t-'+k}]));H.mana=99;H.level=10;return {g,H,s:g.S()}}
function fight(effectId,family,{rank5=true,enemies}={}){const g=h.load(names),c=h.combat(g,enemies??[{name:'Wache',level:1,tier:'normal'}]),H=g.H();H.coreXp={[effectId]:255};if(rank5)H.coreMaster={[effectId]:{day:1,task:'t'}};H.mana=99;g.S().spellcraft={revision:0,personal:{D:row(effectId,family)}};for(const e of c.en){e.hp=e.max=999}return {g,c,H,s:g.S()}}
test('level 25 alone stays rank IV; the examination of exactly that core gives rank V',()=>{
 const {g,H}=hero({funke:254});A.equal(g.coreLv('funke'),24);A.equal(g.coreRank('funke'),4);
 H.coreXp.funke=255;A.equal(g.coreLv('funke'),25);A.equal(g.coreRank('funke'),4);
 H.coreMaster={feuerball:{day:1}};A.equal(g.coreRank('funke'),4,'another core');
 H.coreMaster={funke:{day:1}};A.equal(g.coreRank('funke'),5);
 H.coreXp.funke=254;A.equal(g.coreRank('funke'),4,'no rank V below level 25');A.equal(g.SPM.length,6);
});
test('fusions, native ones too, end at level 20 and rank IV even with a forged examination',()=>{
 const fus=Object.keys(hero().g.CORES).filter(k=>hero().g.CORES[k].fus)[0];A.ok(fus);
 for(const id of ['pair:009:011',fus]){const {g}=hero({[id]:9999},[id]);A.equal(g.coreIsCore(id),false);A.equal(g.coreLv(id),20);A.equal(g.coreRank(id),4)}
 const {g}=hero({'pair:009:011':9999,'G-023':9999,'pair:G-023:trugbild':9999},['G-023','pair:009:011']);
 A.equal(g.spellcraftPersonalRank(row('pair:009:011','spatialFusion')),4);A.equal(g.spellcraftPersonalRank(row('pair:G-023:trugbild','transformationFusion')),4,'shape fusion reaches IV under a rank V core');A.equal(g.spellcraftPersonalRank(row('G-023','transformation')),5);
});
test('native core on rank V: +25 % and one more die',()=>{
 const {g,H}=hero({funke:255});const sp={id:'a',core:'funke',form:'geschoss',runes:[],traits:[],amp:0},iv=g.spellStats(sp);H.coreMaster={funke:{}};const v=g.spellStats(sp);
 const D=x=>x.d??x.dice?.[0];A.equal(D(v)-D(iv),1);A.ok(g.spellMastTxt(sp).includes('25/25')&&g.spellMastTxt(sp).includes('Gemeistert'));H.coreMaster={};A.ok(g.spellMastTxt(sp).includes('Meisterprüfung'));
});
test('every core has a teacher who exists, and every live Spellcraft core reaches rank V',()=>{
 const {g}=hero();for(const k of [...Object.keys(g.CORES),...Object.keys(g.PROF_SPELLCRAFT)])A.ok(g.examTeacherName(g.examTeacherKey(k)),k);
 for(const [k,x] of Object.entries(g.PROF_SPELLCRAFT)){A.ok(g.SPELLCRAFT_CORE_FAMILIES.includes(x.family),k);const q=hero({[k]:255},[k]).g;A.equal(q.spellcraftPersonalRank(row(k,x.family)),5,k);const c=q.spellcraftPersonalCost({...row(k,x.family),rank:5});A.ok(Number.isSafeInteger(c)&&c>0,k)}
 A.equal(g.examTeacherKey('funke'),'elementar');A.equal(g.examTeacherKey('015'),'bann');A.equal(g.examTeacherKey('006'),'kraft');A.equal(g.examTeacherKey('zeitriss'),'chrono');A.equal(g.examTeacherKey('leerenblick'),'verboten');
});
function examReady(core='funke',tasks=['ELE-001']){const x=hero({[core]:255});const {g,s,H}=x;H.cores=[core];s.combat=null;s.pending=null;g.U().busy=false;g.U().play=false;const key=g.examTeacherKey(core);s.loc='arkanum';s.scene={loc:'arkanum',ort:'Zauberwerkstatt'};s.present=[g.examTeacherName(key)];s.spellcraft={revision:0,workshop:{attempts:Object.fromEntries(tasks.map((t,i)=>['a'+i,{attemptId:'a'+i,taskId:t,status:'completed'}]))}};s.day=5;return x}
const rolls=(g,...v)=>{const q=[...v];g.math.random=()=>q.length>1?q.shift():q[0]};
test('examination: teacher, workshop, a fitting solved task, then the check',()=>{
 const none=examReady('funke',[]);A.equal(none.g.examHere()[0].block,'task');A.equal(none.g.masterExam('funke'),false);
 A.equal(examReady('funke',['OPT-001']).g.examHere()[0].block,'task','task of another teacher');
 const open=examReady();open.s.spellcraft.workshop.attempts.a0.status='open';A.equal(open.g.examHere()[0].block,'task');
 const away=examReady();away.s.present=[];A.equal(away.g.examHere().length,0);const street=examReady();street.s.scene.ort='Straße';A.equal(street.g.examHere().length,0);
 const low=examReady();low.H.coreXp.funke=254;A.equal(low.g.examHere().length,0);
 const ok=examReady();A.ok(ok.g.examModal().includes('data-a="masterExam"'));rolls(ok.g,.97);A.equal(ok.g.masterExam('funke'),true);A.equal(ok.g.coreRank('funke'),5);A.equal(ok.H.coreMaster.funke.task,'a0');A.equal(ok.g.masterExam('funke'),false,'once');
});
test('a failed examination waits for the next day and keeps its task; a task counts for one core only',()=>{
 const {g,s,H}=examReady();H.cores=['funke','feuerball'];H.coreXp.feuerball=255;rolls(g,0);A.equal(g.masterExam('funke'),true);A.equal(g.coreRank('funke'),4);
 let x=Object.fromEntries(g.examHere().map(v=>[v.core,v.block]));A.deepEqual(x,{funke:'day',feuerball:'task'});A.equal(g.masterExam('funke'),false);
 s.day++;rolls(g,.97);A.equal(g.masterExam('funke'),true);A.equal(g.coreRank('funke'),5);A.equal(g.examHere()[0].block,'task');A.equal(H.coreExam.funke,undefined);
});
test('two animals on rank V: both act, share command and rounds, the second takes over',()=>{
 const {g,c}=fight('G-026','summon');A.equal(g.spellcraftPersonalCast('D','wolf+bear'),true);let k=c.scSummon;A.equal(k.profile,'wolf');A.equal(k.second.profile,'bear');A.equal(k.pct,100);A.equal(g.allyAll(c).length,2);
 A.equal(g.allyStatus(c).length,2);A.equal(g.spellcraftSummonCommand('protect'),true);JSON.parse(JSON.stringify(c.scSummon));
 const e=c.en[0],[a,b]=g.allyAll(c);A.ok(a.x!==b.x||a.y!==b.y);g.spellcraftSummonCommand('attack');for(let i=0;i<4;i++)g.alliesAct(c);A.ok(e.hp<999);A.equal(c.scSummon.profile,'wolf');A.equal(c.scSummon.second.cmd,'attack');
 a.hp=0;g.allyDown(c,a);A.equal(c.scSummon.profile,'bear');A.equal(c.scSummon.second,undefined);A.equal(c.scSummon.remaining,8);g.alliesAct(c);
 b.hp=0;g.allyDown(c,b);A.equal(c.scSummon,undefined);A.equal(g.allyAll(c).length,0);
 const two=fight('G-026','summon');two.g.spellcraftPersonalCast('D','rat+rat');for(let i=0;i<8;i++)two.g.spellcraftSummonTick(two.c);A.equal(two.c.scSummon,undefined);A.equal(two.g.allyAll(two.c).length,0);
 const four=fight('G-026','summon',{rank5:false});four.g.spellcraftPersonalCast('D','wolf+bear');A.equal(four.c.scSummon.second,undefined,'one animal on rank IV');A.equal(four.g.allyAll(four.c).length,1);
});
test('the second falls while acting: the leading animal keeps the concentration',()=>{
 const {g,c}=fight('G-026','summon');g.spellcraftPersonalCast('D','rat+wolf');const b=g.allyAll(c)[1];b.cond={bleeding:3};b.hp=1;g.alliesAct(c);A.equal(c.scSummon.profile,'rat');A.equal(c.scSummon.second,undefined);A.equal(g.allyAll(c).length,1);
});
test('two hands, eyes and blades on rank V; two hands do not grip the same enemy',()=>{
 for(const [id,hp] of [['006',40],['008',null],['010',null]]){const {g,c}=fight(id,'construct');A.equal(g.spellcraftPersonalCast('D'),true);A.equal(g.allyAll(c).length,2,id);A.equal(g.allyAll(c)[1].hp,hp);for(let i=0;i<5;i++)g.alliesAct(c);A.ok(id==='008'||c.en[0].hp<999||c.en[0].heldBy,id);
  if(id==='006'){const [a,b]=g.allyAll(c),e=c.en[0];A.ok(!e.heldBy||[a.id,b.id].includes(e.heldBy));c.scConstruct.titan=3;A.equal(g.spellcraftTitan(c,b),3);e.heldBy=b.id;e.heldKind='grip';g.allyHeldTurn(c,e);A.equal(c.scConstruct.allyId,a.id)}
  g.spellcraftConstructEnd(c);A.equal(g.allyAll(c).length,0)}
 const iv=fight('010','construct',{rank5:false});iv.g.spellcraftPersonalCast('D');A.equal(iv.g.allyAll(iv.c).length,1);
});
test('form switch once per transformation, only on rank V',()=>{
 const {g,c}=fight('G-023','transformation');A.equal(g.spellcraftPersonalCast('D','bear'),true);A.deepEqual(g.spellcraftFormSwitchOptions(),['cat','wolf','raven']);A.equal(g.spellcraftFormSwitch('raven'),true);A.equal(g.spellcraftFormProfile().flight,true);A.equal(g.spellcraftFormSwitch('cat'),false);A.equal(c.spellcraftForm.remaining,8);
 const iv=fight('G-023','transformation',{rank5:false});iv.g.spellcraftPersonalCast('D','bear');A.deepEqual(iv.g.spellcraftFormSwitchOptions(),[]);
});
test('impulse field turns its direction on rank V; one change a round',()=>{
 for(const rank5 of [true,false]){const {g,c}=fight('005','impulse',{rank5});let done=false;for(let x=0;x<g.gW()&&!done;x++)for(let y=0;y<g.gH()&&!done;y++)done=g.spellcraftPersonalCast('D','pull:'+x+':'+y);A.ok(done);A.equal(g.spellcraftImpulseTurn(),rank5);if(rank5){A.equal(c.scImpulse.mode,'push');A.equal(g.spellcraftImpulseTurn(),false);c.round++;A.equal(g.spellcraftImpulseTurn(),true)}}
});
test('rank V values of the engine: structure, decoys, Nullzone cost, analysis, seal, speech, wandering',()=>{
 const {g}=hero(),E=g.window.ValcrestSpellcraftCombat;A.deepEqual({...E.structure.cores['015'].rules[4]},{dice:8,sides:10,range:10,multiplier:2});A.deepEqual({...E.structure.cores['016'].rules[4]},{dice:6,sides:8,range:1,multiplier:1});
 const d=fight('001','double');d.g.spellcraftPersonalCast('D');A.equal(d.g.spellcraftDecoys(d.c),2);A.equal(g.spellcraftPersonalCost({family:'nullzone',effectId:'004',rank:5}),6);
 const it={def:Object.keys(g.IT)[0],curse:{id:1}};A.ok(!g.spellcraftAnalysisLines(it,4).join().includes('Fluch'));A.ok(!it.curse.known);A.ok(g.spellcraftAnalysisLines(it,5).join().includes('Fluch'));A.equal(it.curse.known,1);
 const sl={grants:[{subject:'Mira'}],rank:5};A.ok(g.spellcraftSealRule(sl).includes('weitere Personen zulassen'));A.ok(!g.spellcraftSealRule({...sl,rank:4}).includes('zulassen'));
 const sp=g.spellcraftSingleStory({name:'Tiersprache',family:'speech',effectId:'tiersprache',rank:5},2,'',row('tiersprache','speech')).text;A.ok(sp.includes('60 Minuten')&&sp.includes('magischen Tierwesen')&&!sp.includes('undefined'));
 const w=g.spellcraftSpatialStory({name:'W',family:'spatial',effectId:'011',rank:5},8,'',row('011','spatial')).text;A.ok(w.includes('120 Minuten')&&w.includes('2000 Meter')&&w.includes('willigen Person'));
});
test('a signal station cast on a rank gained by use stays (repair of decision 92)',()=>{
 const {g,s}=hero({'pair:002:ERK-02':75});s.spellcraft={revision:0,personal:{D:row('pair:002:ERK-02','signalFusion')}};A.equal(g.spellcraftSignalGrant({discoveryId:'D',effectId:'pair:002:ERK-02',rank:3}),true);A.equal(g.spellcraftSignalGrant({discoveryId:'D',effectId:'pair:002:ERK-02',rank:4}),false);
});
test('old saves load and the examination record survives the save',()=>{
 const {g,s,H}=hero({funke:255});g.persistInit(s);delete H.coreMaster;delete H.coreExam;A.equal(g.persistValid(s),true);A.equal(g.coreRank('funke'),4);
 H.coreMaster={funke:{day:3,task:'a0'}};H.coreExam={feuerball:{day:3,task:'a1'}};A.equal(g.persistValid(s),true);A.deepEqual(JSON.parse(JSON.stringify(s)).hero.coreMaster,H.coreMaster);
});
test('the field shows every summoning and construct (decision 94), barriers stay a field',()=>{
 const {g,c}=fight('G-026','summon');A.deepEqual(g.allyFigures(c),[]);g.spellcraftPersonalCast('D','wolf+bear');const f=g.allyFigures(c);A.deepEqual(f.map(x=>[x.name,x.art,x.hp]),[['Wolf','wolf',20],['Bär','bear',50]]);
 A.deepEqual(g.cSnap().pos.al,f);for(const x of f){const t=g.btAllyTok(x);A.ok(t.includes('data-ally="'+x.id+'"')&&t.includes('bt-mini')&&!/undefined|NaN/.test(t))}
 g.allyAdd(c,{kind:'barrier',name:'Barriere',x:0,y:0,hp:9,max:9});A.equal(g.allyFigures(c).length,2);
 const b=fight('010','construct');b.g.spellcraftPersonalCast('D');const t=b.g.btAllyTok(b.g.allyFigures(b.c)[0]);A.ok(!t.includes('bt-mini'),'a blade has no LP bar');
 const keys=['rat','wolf','spider','bear','tiergeist','todesgriff','006','008','010',...Object.keys(b.g.window.ValcrestSpellcraftCombat.summon.fusions).map(k=>k.slice(11))];for(const k of keys)A.ok(g.btAllyArt({art:k}),'art '+k);
});
