'use strict';
const {ref}=require('./combat-reference.cjs');// adopted reference values (decision 84)
// Decision 58 (author, 16.12.2026): the academy lesson of each subject teaches
// its simplest core first: lowest mana in the native game data, ties keep the
// previous order. Real game code; only the novice save is a fixture.
const A=require('node:assert/strict'),test=require('node:test'),path=require('node:path');
const host=require(path.resolve(process.argv[2]??path.join(__dirname,'../../..'),'tests/helpers/host.cjs'));
test('each subject teaches its cores from the simplest upwards',()=>{
 const g=host.load(['newGame','lessonReward','SUBJ','CORES','H'],{storage:{getItem:()=>null,setItem(){},removeItem(){}}});
 for(const [key,subject] of Object.entries(g.SUBJ)){
  const cores=subject[2].cores;if(!cores)continue;
  g.newGame({name:'Test',gender:'m',origin:'novize',st:{STR:12,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[],mature:false,look:1});
  const h=g.H();h.cores=h.cores.filter(c=>!cores.includes(c));
  const taught=[];
  for(let i=0;i<cores.length;i++){const before=[...h.cores];g.lessonReward(key);taught.push(h.cores.find(c=>!before.includes(c)));}
  A.deepEqual(taught,cores,key);
  const mana=taught.map(c=>g.CORES[c].m);
  A.deepEqual(mana,[...mana].sort((a,b)=>a-b),key+' simplest first');
 }
});
// Decision 58 (author, 16.12.2026 09:35): extra lessons with the professors
// from academy reputation 35; schools and teachers from the research design
// (decision 46); cores of a school simplest first. Chronomantie and
// Kraftwirken keep their own access.
const design=require('./research-index').designSnapshot(),c=require('./catalog'),sc=ref('spellcraft');
require('../../../data/spellcraft-combat-engines.js');
const teacherSubject={'npc_magistra-ilvane-sorrel':'elementar','npc_magister-corvin-hale':'bann','npc_meisterin-liora-vane':'geist','npc_alt-druide-hesper-moos':'natur','npc_magister-varek-dunmoor':'verboten'};
function game(){
 const g=host.load(['newGame','PROF_SCHOOLS','PROF_REP','PROF_SPELLCRAFT','spellcraftCoreOffers','spellcraftCoreInfo','spellcraftCorePrice','spellcraftBuyCore','canProfLesson','profLessonReward','kraftLesson','kraftSchallLesson','kraftSchallReady','KRAFTSCHULE','profModal','SUBJ','CORES','H','spellcraftCoreReady'],{storage:{getItem:()=>null,setItem(){},removeItem(){}}});
 g.newGame({name:'Test',gender:'w',origin:'gosse',st:{STR:12,GES:14,KON:12,INT:14,WEI:12,CHA:10},skills:[],mature:false,look:1});
 return g;
}
test('professor table is exactly the research design with native cores simplest first',()=>{
 const g=game(),names=new Map(c.snapshot().schools.map(s=>[s.id,s.name])),expected={};
 for(const s of design.schools){
  const subj=teacherSubject[s.leadMentorId];if(!subj)continue;
  // Decision 61: Spellcraft cores of families that run in the native combat.
  const live=new Set(Object.keys(g.PROF_SPELLCRAFT)),mana=x=>g.CORES[x]?g.CORES[x].m:sc.inspect(x).mana;
  // Decision 65: a live Spellcraft core proposed for the school (G-023: Druidentum) joins too.
  const cores=[...s.sourceBoundEffects,...(s.proposedEffects??[]).filter(x=>live.has(x))].filter(x=>g.CORES[x]&&!g.CORES[x].fus||live.has(x)).map((x,i)=>[x,i]).sort((a,b)=>mana(a[0])-mana(b[0])||a[1]-b[1]).map(x=>x[0]);
  if(cores.length)expected[s.schoolId]=[names.get(s.schoolId),subj,cores];
 }
 A.deepEqual(JSON.parse(JSON.stringify(g.PROF_SCHOOLS)),expected);
 A.equal(g.PROF_SCHOOLS.runen[1],'bann');A.equal(g.SUBJ.bann[1],'Magister Corvin Hale');
 A.equal(Object.hasOwn(g.PROF_SCHOOLS,'chrono')||Object.hasOwn(g.PROF_SCHOOLS,'kraft'),false);
});
test('access from academy reputation 35 at the Arkanum during lesson hours, any origin',()=>{
 const g=game(),s=g.S();s.loc='arkanum';s.min=600;s.combat=null;s.flags.lessons=0;
 A.equal(g.PROF_REP,35);
 s.rep.Akademie=34;A.equal(g.canProfLesson(),false);
 s.rep.Akademie=35;A.equal(g.canProfLesson(),true);
 s.flags.lessons=2;A.equal(g.canProfLesson(),false);s.flags.lessons=0;
 s.loc='hafen';A.equal(g.canProfLesson(),false);s.loc='arkanum';
 s.min=1100;A.equal(g.canProfLesson(),false);
 A.ok(g.profModal().includes('Runenmagie'));
});
test('a breakthrough teaches the simplest unknown core of the school',()=>{
 const g=game(),h=g.H();h.cores=h.cores.filter(x=>!['fluchnadel','loafluch'].includes(x));
 g.profLessonReward('voodoo');A.ok(h.cores.includes('fluchnadel')&&!h.cores.includes('loafluch'));
 g.profLessonReward('voodoo');A.ok(h.cores.includes('loafluch'));
 const xp=h.xp;g.profLessonReward('voodoo');A.ok(h.xp>xp,'fallback when all cores are known');
});

test('decision 61: Spellcraft cores in lessons are exactly the integrated families; learned as personal spells',()=>{
 const g=game(),E=globalThis.ValcrestSpellcraftCombat;
 A.deepEqual(Object.keys(g.PROF_SPELLCRAFT),[...Object.keys(E.structure.cores),E.strengthening.core,E.vitality.core,E.transformation.core,...Object.keys(E.insight.cores),E.imperative.core,...Object.keys(E.illusion.cores),E.control.core,E.infection.core,...Object.keys(E.constructs.cores),E.summon.core,E.impulse.core,E.ward.core,'009','011','leichenexplosion','tiersprache',E.acoustic.core]);A.equal(g.PROF_SPELLCRAFT['G-023'].family,'transformation');A.equal(g.PROF_SPELLCRAFT['019'].family,'vitality');A.deepEqual([...g.PROF_SCHOOLS.licht[2]],['segensklinge','heiligeslicht','019']);
 A.equal(g.PROF_SPELLCRAFT['012'].family,'strengthening');A.deepEqual([...g.PROF_SCHOOLS.verz[2]],['verwirrung','012','018','005']);
 const h=g.H();h.cores=h.cores.filter(x=>x!=='verwirrung');
 g.profLessonReward('verz');A.ok(h.cores.includes('verwirrung'));
 g.profLessonReward('verz');
 const e=g.S().spellcraft.personal['lesson-012'];A.equal(e.effectId,'012');A.equal(e.source,'lesson');A.equal(e.experimental,false);A.equal(e.rank,1);
 A.equal(h.cores.includes('012'),false,'not a native core');
 const xp=h.xp;g.profLessonReward('verz');A.ok(h.xp>xp,'then the usual deeper understanding');
});

test('decision 62: Spellcraft cores are occasionally for sale; fixed per day; bought cores are personal spells',()=>{
 const g=game(),s=g.S(),h=g.H(),E=globalThis.ValcrestSpellcraftCombat;g.persistInit?.();
 s.persist=s.persist??{run_id:'run-test',revision:0,ledger:[]};
 const days=[];for(let d=1;d<=300;d++){s.day=d;const a=g.spellcraftCoreOffers();A.deepEqual(g.spellcraftCoreOffers(),a,'stable within a day');if(a.includes('012'))days.push(d);}
 A.ok(days.length>60&&days.length<140,'about one day in three: '+days.length);
 s.day=days[0];A.equal(g.spellcraftCorePrice('012'),E.strengthening.coreMana*1250*(h.origin==='novize'?1:2));
 h.cu=g.spellcraftCorePrice('012')-1;A.equal(g.spellcraftBuyCore('012'),false);
 h.cu=g.spellcraftCorePrice('012');A.equal(g.spellcraftBuyCore('012'),true);A.equal(h.cu,0);
 const e=s.spellcraft.personal['shop-012'];A.equal(e.source,'shop');A.equal(e.effectId,'012');A.equal(e.experimental,false);
 A.equal(g.spellcraftCoreOffers().includes('012'),false,'not offered once known');
 s.day=days.find(d=>d>days[0])??days[0];A.equal(g.spellcraftBuyCore('012'),false);
});

test('decision 65: Gestaltwandlung is taught by the druid and sold only after Tiergeist III and Steinhaut II',()=>{
 const g=game(),s=g.S(),h=g.H(),E=globalThis.ValcrestSpellcraftCombat;
 A.deepEqual(E.transformation.requirements.map(x=>[...x]),[['tiergeist',3],['steinhaut',2]]);
 A.deepEqual([...g.PROF_SCHOOLS.druide[2]],['natur_heilung','tiersprache','dornen','G-023']);
 for(const x of ['natur_heilung','dornen','tiergeist','steinhaut'])if(!h.cores.includes(x))h.cores.push(x);
 h.coreXp={tiergeist:74,steinhaut:30};A.equal(g.spellcraftCoreReady('G-023'),false,'Tiergeist only II');
 g.profLessonReward('druide');A.equal(s.spellcraft.personal['lesson-tiersprache'].family,'speech','decision 90: Tiersprache from Tiergeist II');A.deepEqual(JSON.parse(JSON.stringify(g.spellcraftCoreInfo('tiersprache'))),{mana:sc.inspect('tiersprache').mana,requirements:sc.inspect('tiersprache').requirements});
 let xp=h.xp;g.profLessonReward('druide');A.ok(h.xp>xp);A.equal(s.spellcraft?.personal?.['lesson-G-023'],undefined);
 s.persist=s.persist??{run_id:'run-test',revision:0,ledger:[]};
 const offered=()=>{for(let d=1;d<=60;d++){s.day=d;if(g.spellcraftCoreOffers().includes('G-023'))return true}return false};
 A.equal(offered(),false,'not for sale before the requirements');
 h.coreXp={tiergeist:75,steinhaut:29};A.equal(g.spellcraftCoreReady('G-023'),false,'Steinhaut only I');
 h.coreXp={tiergeist:75,steinhaut:30};A.equal(g.spellcraftCoreReady('G-023'),true);A.equal(offered(),true);
 g.profLessonReward('druide');const e=s.spellcraft.personal['lesson-G-023'];
 A.equal(e.family,'transformation');A.equal(e.effectId,'G-023');A.equal(e.rank,1);A.equal(h.cores.includes('G-023'),false);
});

test('decision 67: Erkenntnis teaches Arkane Analyse, Sphärensensorik and Sphärenortung in the engine order',()=>{
 const g=game(),s=g.S(),h=g.H();
 A.deepEqual([...g.PROF_SCHOOLS.erk[2]],['jaegermal','ERK-01','008','ERK-02','ERK-03']);
 if(!h.cores.includes('jaegermal'))h.cores.push('jaegermal');h.coreXp={};
 g.profLessonReward('erk');A.equal(s.spellcraft.personal['lesson-ERK-01'].family,'analysis');
 g.profLessonReward('erk');A.equal(s.spellcraft.personal['lesson-ERK-02'].family,'sensor');
 const xp=h.xp;g.profLessonReward('erk');A.ok(h.xp>xp);A.equal(s.spellcraft.personal['lesson-ERK-03'],undefined,'Sphärenortung needs Sphärensensorik II');
 h.coreXp['ERK-02']=30;A.equal(g.spellcraftCoreReady('ERK-03'),true);
 g.profLessonReward('erk');A.equal(s.spellcraft.personal['lesson-ERK-03'].family,'tracking');
});

test('decision 70: Imperativer Impuls is taught by Liora Vane after Verwirrung II',()=>{
 const g=game(),s=g.S(),h=g.H();for(const x of ['verwirrung'])if(!h.cores.includes(x))h.cores.push(x);
 s.spellcraft={revision:0,personal:{'lesson-012':{schemaVersion:1,source:'lesson',experimental:false,effectId:'012',name:'Arkane Stärkung',family:'strengthening',rank:1}}};
 h.coreXp={verwirrung:29};A.equal(g.spellcraftCoreReady('018'),false);const xp=h.xp;g.profLessonReward('verz');A.ok(h.xp>xp);A.equal(s.spellcraft.personal['lesson-018'],undefined);
 h.coreXp={verwirrung:30};A.equal(g.spellcraftCoreReady('018'),true);g.profLessonReward('verz');
 const e=s.spellcraft.personal['lesson-018'];A.equal(e.family,'command');A.equal(e.effectId,'018');
});

test('decision 71: Trugzwilling and Sphärentrug in the Illusion lessons after Trugbild III / IV',()=>{
 const g=game(),s=g.S(),h=g.H();A.deepEqual([...g.PROF_SCHOOLS.illu[2]],['trugbild','001','007']);if(!h.cores.includes('trugbild'))h.cores.push('trugbild');
 h.coreXp={trugbild:30};const xp=h.xp;g.profLessonReward('illu');A.ok(h.xp>xp,'Trugbild II is not enough');
 h.coreXp={trugbild:75};g.profLessonReward('illu');A.equal(s.spellcraft.personal['lesson-001'].family,'double');
 g.profLessonReward('illu');A.equal(s.spellcraft.personal['lesson-007'],undefined,'Sphärentrug needs Trugbild IV');
 h.coreXp={trugbild:150};g.profLessonReward('illu');A.equal(s.spellcraft.personal['lesson-007'].family,'scene');
});

test('decision 73: Arkane Nullzone in Bannmagie after Arkanschild IV (engine V, capped) and character level 10',()=>{
 const g=game(),s=g.S(),h=g.H();A.deepEqual([...g.PROF_SCHOOLS.bann[2]],['arkanschild','004']);if(!h.cores.includes('arkanschild'))h.cores.push('arkanschild');
 h.coreXp={arkanschild:150};h.level=9;const xp=h.xp;g.profLessonReward('bann');A.ok(h.xp>xp,'level 9 is not enough');A.equal(s.spellcraft?.personal?.['lesson-004'],undefined);
 h.level=10;h.coreXp={arkanschild:149};A.equal(g.spellcraftCoreReady('004'),false,'Arkanschild III');
 h.coreXp={arkanschild:150};A.equal(g.spellcraftCoreReady('004'),true);g.profLessonReward('bann');A.equal(s.spellcraft.personal['lesson-004'].family,'nullzone');
});

test('decision 75: Seuchenfluch in Nekromantie after Todesgriff III',()=>{
 const g=game(),s=g.S(),h=g.H();A.deepEqual([...g.PROF_SCHOOLS.nekro[2]],['todesgriff','leichenexplosion','003']);if(!h.cores.includes('todesgriff'))h.cores.push('todesgriff');
 h.coreXp={todesgriff:74};const xp=h.xp;g.profLessonReward('nekro');A.ok(h.xp>xp);
 h.coreXp={todesgriff:75};g.profLessonReward('nekro');A.equal(s.spellcraft.personal['lesson-leichenexplosion'].family,'corpse','decision 88: cheaper core first, same requirement');A.deepEqual(JSON.parse(JSON.stringify(g.spellcraftCoreInfo('leichenexplosion'))),{mana:sc.inspect('leichenexplosion').mana,requirements:sc.inspect('leichenexplosion').requirements});
 g.profLessonReward('nekro');A.equal(s.spellcraft.personal['lesson-003'].family,'infection');
});

test('decision 76: Späherauge in Erkenntnis after Jägermal II, Waffenschöpfung in Beschwörung, Ätherische Hand only at Mutter Wispel after Kraftstoß III and Kraftzug III',()=>{
 const g=game(),s=g.S(),h=g.H();A.deepEqual([...g.PROF_SCHOOLS.beschw[2]],['rattenschwarm','010','G-026']);if(!h.cores.includes('rattenschwarm'))h.cores.push('rattenschwarm');
 g.profLessonReward('beschw');A.equal(s.spellcraft.personal['lesson-010'].family,'construct');
 for(const x of ['jaegermal'])if(!h.cores.includes(x))h.cores.push(x);s.spellcraft.personal['lesson-ERK-01']={effectId:'ERK-01',family:'analysis',rank:1};s.spellcraft.personal['lesson-ERK-02']={effectId:'ERK-02',family:'sensor',rank:1};
 h.coreXp={};const xp=h.xp;g.profLessonReward('erk');A.ok(h.xp>xp,'Jägermal I is not enough');A.equal(s.spellcraft.personal['lesson-008'],undefined);
 h.coreXp={jaegermal:30};g.profLessonReward('erk');A.equal(s.spellcraft.personal['lesson-008'].family,'construct');
 A.equal(Object.values(g.PROF_SCHOOLS).some(x=>x[2].includes('006')),false,'Kraftwirken is never taught at the academy');
 A.equal(g.PROF_SPELLCRAFT['006'].secret,true);
 // Mutter Wispel: after the native Kraftwirken cores.
 h.cores.push(...g.KRAFTSCHULE[2].cores.filter(x=>!h.cores.includes(x)));h.cu=10000;s.rep.Schattenhand=40;s.loc='gosse';s.min=1300;
 h.coreXp={kraftstoss:75,kraftzug:74};s.study={kraft:3};g.kraftLesson();A.equal(s.spellcraft.personal['lesson-006'],undefined,'Kraftzug II is not enough');
 s.flags.kraftL=0;h.coreXp={kraftstoss:75,kraftzug:75};s.study={kraft:3};g.kraftLesson();A.equal(s.spellcraft.personal['lesson-006'].family,'construct');A.ok(s.study.kraft<3,'three progress points spent');
});

test('decision 77: Wesenbeschwörung in Beschwörung after Waffenschöpfung, needs Rattenschwarm III',()=>{
 const g=game(),s=g.S(),h=g.H();if(!h.cores.includes('rattenschwarm'))h.cores.push('rattenschwarm');s.spellcraft??={revision:0,personal:{}};s.spellcraft.personal??={};s.spellcraft.personal['lesson-010']={effectId:'010',family:'construct',rank:1};
 h.coreXp={};const xp=h.xp;g.profLessonReward('beschw');A.ok(h.xp>xp,'Rattenschwarm I is not enough');A.equal(s.spellcraft.personal['lesson-G-026'],undefined);
 h.coreXp={rattenschwarm:75};g.profLessonReward('beschw');A.equal(s.spellcraft.personal['lesson-G-026'].family,'summon');
});


test('decision 80: Impuls is taught by Liora Vane only after Verwirrung III',()=>{
 const g=game(),s=g.S(),h=g.H();if(!h.cores.includes('verwirrung'))h.cores.push('verwirrung');
 s.spellcraft={revision:0,personal:{'lesson-012':{effectId:'012'},'lesson-018':{effectId:'018'}}};
 h.coreXp={verwirrung:74};A.equal(g.spellcraftCoreReady('005'),false);
 g.profLessonReward('verz');A.equal(s.spellcraft.personal['lesson-005'],undefined);
 h.coreXp.verwirrung=75;A.equal(g.spellcraftCoreReady('005'),true);
 g.profLessonReward('verz');const e=s.spellcraft.personal['lesson-005'];A.equal(e.effectId,'005');A.equal(e.family,'impulse');A.equal(e.rank,1);A.equal(e.experimental,false);
});

test('002 is learned after Runenwall and remains an official core',()=>{
 const g=game(),h=g.H();h.cores=h.cores.filter(x=>x!=='runenwall');
 g.profLessonReward('runen');A.ok(h.cores.includes('runenwall'));g.profLessonReward('runen');
 const e=g.S().spellcraft.personal['lesson-002'];A.equal(e.effectId,'002');A.equal(e.family,'ward');A.equal(e.experimental,false);
});

test('decision 86: Arkane Siegelrune 009 follows 002 in Runenmagie once Runenwall reaches II (registry requirement)',()=>{
 const g=game(),h=g.H();if(!h.cores.includes('runenwall'))h.cores.push('runenwall');g.profLessonReward('runen');
 A.equal(g.S().spellcraft.personal['lesson-002'].family,'ward');h.coreXp={...(h.coreXp||{}),runenwall:29};
 A.equal(g.spellcraftCoreReady('009'),false,'Runenwall only I');g.profLessonReward('runen');A.equal(g.S().spellcraft.personal['lesson-009'],undefined);
 h.coreXp.runenwall=30;A.equal(g.spellcraftCoreReady('009'),true);g.profLessonReward('runen');
 const e=g.S().spellcraft.personal['lesson-009'];A.equal(e.family,'seal');A.equal(e.source,'lesson');A.equal(e.experimental,false);
 A.deepEqual(JSON.parse(JSON.stringify(g.spellcraftCoreInfo('009'))),{mana:sc.inspect('009').mana,requirements:sc.inspect('009').requirements});
});

test('decision 87: Sphärenwanderung 011 in Eldritch after Leerenblick, at native rank IV (registry V) and character level 10',()=>{
 const g=game(),h=g.H();if(!h.cores.includes('leerenblick'))h.cores.push('leerenblick');h.coreXp={...(h.coreXp||{}),leerenblick:150};
 const info=g.spellcraftCoreInfo('011');A.equal(info.mana,sc.inspect('011').mana);A.equal(info.minLevel,sc.inspect('011').minCharacterLevel);A.deepEqual(JSON.parse(JSON.stringify(sc.inspect('011').requirements)),[['leerenblick',5]]);A.deepEqual(JSON.parse(JSON.stringify(info.requirements)),[['leerenblick',4]]);
 h.level=9;A.equal(g.spellcraftCoreReady('011'),false,'level 10');h.level=10;A.equal(g.spellcraftCoreReady('011'),true);
 h.coreXp.leerenblick=74;A.equal(g.spellcraftCoreReady('011'),false,'Leerenblick III');h.coreXp.leerenblick=150;
 g.profLessonReward('eldritch');A.equal(g.S().spellcraft.personal['lesson-011'].family,'spatial');
});

test('Schallweben is a separate secret Wispel lesson from Kraftstoß II only',()=>{
 const g=game(),s=g.S(),h=g.H();h.cu=10000;s.rep.Schattenhand=40;s.loc='gosse';s.min=1300;
 h.cores=h.cores.filter(k=>!g.KRAFTSCHULE[2].cores.includes(k));h.cores.push('kraftstoss');h.coreXp={kraftstoss:29};s.study={kraft:2,kraftSchall:3};
 A.equal(g.kraftSchallReady(),false);A.equal(g.kraftSchallLesson(),false);A.equal(h.cu,10000);
 h.coreXp.kraftstoss=30;A.equal(g.kraftSchallReady(),true);A.equal(g.kraftSchallLesson(),true);A.equal(h.cu,9750);A.equal(s.study.kraft,2);
 A.equal(s.spellcraft.personal['lesson-G-034'].family,'acoustic');A.equal(s.flags.kraftL,1);A.equal(g.kraftSchallLesson(),false);A.equal(h.cu,9750);
 A.equal(Object.values(g.PROF_SCHOOLS).some(x=>x[2].includes('G-034')),false);
});
test('native structures: professor Verwandlung teaches after Steinhaut, originals and ordinary offer rules remain',()=>{
 const g=game(),h=g.H();h.cores=h.cores.filter(x=>x!=='steinhaut');A.equal(g.spellcraftCoreReady('016'),false);
 g.profLessonReward('verw');A.ok(h.cores.includes('steinhaut'));A.equal(g.spellcraftCoreReady('016'),true);
 g.profLessonReward('verw');A.equal(g.S().spellcraft.personal['lesson-016'].family,'structure');
 g.profLessonReward('verw');A.equal(g.S().spellcraft.personal['lesson-015'].family,'structure');
 A.equal(g.S().spellcraft.personal['lesson-016'].rank,1);A.equal(g.S().spellcraft.personal['lesson-016'].experimental,false);
});
