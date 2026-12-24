'use strict';
// Exercise the real mastery curve and native combat rule tables. No alternate
// progression or synthetic rank data is introduced in the UI.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const root=__dirname+'/..',read=p=>fs.readFileSync(root+'/'+p,'utf8');
const book=read('data/app/08-oberflaeche.js'),basis=read('data/app/01-basis.js'),world=read('data/app/03-fortschritt-welt.js'),combat=require('./helpers/game-source.cjs').appFiles().filter(f=>/\/04/.test(f)).map(read).join('\n');// engine and its Spellcraft modules (04-kampf, 04a–04c)

const slice=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)));
const rows=[];
const c=vm.createContext({console,structuredClone,window:{},S:{hero:{coreXp:{}},spells:[{id:'one',core:'funke',uses:0},{id:'two',core:'funke',uses:0}]},rows,esc:s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x])),CORES:{funke:{n:'Funke'},abgrundruf:{n:'Ruf des Abgrunds',pakt:1},namenlos:{n:'Die namenlose Hand',pakt:1}},H:()=>c.S.hero,maxHp:()=>40});
vm.runInContext(read('data/spellcraft-combat-engines.js'),c);
vm.runInContext(read('data/rc11-assets.js'),c);
vm.runInContext(slice(basis,'const MGCURVE=','// B02/B04'),c);
vm.runInContext(slice(world,'const SPM=','function spellUse'),c);
vm.runInContext(slice(combat,'const SPELLCRAFT_CORE_FAMILIES=','function spellcraftCoreUse'),c);
vm.runInContext(slice(combat,'const SPELLCRAFT_STONE_HP=','function spellcraftStructureSpec')+slice(combat,'const SPELLCRAFT_CORROSION=','function spellcraftCorrosionCast')+slice(combat,'const SPELLCRAFT_SEAL_FUSIONS=','const SPELLCRAFT_SEAL_TEXT=')+slice(combat,'const SPELLCRAFT_SPATIAL=','const spellcraftAstral=')+slice(combat,'const SPELLCRAFT_CORPSE=','const spellcraftCorpseEffect=')+slice(combat,'const SPELLCRAFT_FIELDS=','const spellcraftFieldBusy=')+slice(combat,'const SPELLCRAFT_RITUALS=','const spellcraftSingleType=')+slice(combat,'const SPELLCRAFT_AURAS=','const spellcraftAuraOn=')+slice(combat,'const SPELLCRAFT_LOCATE=','function spellcraftTags'),c);// decision 85 rule tables
vm.runInContext('const SPELLCRAFT_STEADFAST_PCT=10;const SPELLCRAFT_FORM_NAMES={cat:"Katze",wolf:"Wolf",raven:"Rabe",bear:"Bär"};const spellcraftCombatEngines=()=>ValcrestSpellcraftCombat;const spellcraftFamilyLabel=e=>e.name;const spellcraftPersonalKnown=()=>rows;const spellcraftStoryLimit=()=> "Bekanntes Ziel";',c);
vm.runInContext(slice(book,'const SB_ROMAN=','function spellView()'),c);
const run=x=>vm.runInContext(x,c);
for(const [xp,level,rank] of [[0,1,0],[10,5,1],[30,10,2],[75,15,3],[150,20,4],[254,24,4],[255,25,4],[10000,25,4]]){
 c.S.hero.coreXp.funke=xp;
 A.equal(run('coreLv("funke")'),level);A.equal(run('spellRank(S.spells[0])'),rank);
 const html=run('sbMastery("funke",spellRank(S.spells[0]))');
 A.ok(html.includes('Kernlevel '+level+'/25'));A.ok(!html.includes('NaN'));A.equal(html.includes('Rang V'),xp>=255,'rank V only named once the master examination is open');
 const bonuses=run('sbClassicEffects(S.spells[0])').join(' ');A.equal(bonuses.includes('+1 Wirkungswürfel'),rank>=3);
}
// Decision 93: the examination of the core gives rank V; a fusion stays at level 20, rank IV.
c.S.hero.coreXp.funke=255;c.S.hero.coreMaster={funke:{day:1}};A.equal(run('spellRank(S.spells[0])'),5);A.ok(run('sbMastery("funke",5)').includes('Meisterschaft vollendet'));A.ok(run('sbClassicEffects(S.spells[0])').join(' ').includes('+2 Wirkungswürfel'));c.S.hero.coreMaster={};
c.S.hero.coreXp['pair:009:011']=9999;A.ok(run('sbMastery("pair:009:011",4)').includes('Kernlevel 20/20'));A.ok(run('sbMastery("pair:009:011",4)').includes('Meisterschaft vollendet'));
c.S.hero.coreXp.funke=0;c.S.spells[0].uses=15;c.S.spells[1].uses=15;
A.equal(run('coreXP("funke")'),30);A.equal(run('spellRank(S.spells[0])'),2);
A.equal(run('sbArtCatalogue().length'),45);// decision 141: pictures of the pact appear only with the core
c.S.hero.cores=['abgrundruf'];A.equal(run('sbArtCatalogue().length'),46);delete c.S.hero.cores;
A.equal(run('sbArtSet("woven:one",{type:"catalog",id:"frostsplitter"})'),true);
A.ok(run('sbArtSrc("woven:one","funke")').endsWith('zauber_frostsplitter.webp'));
A.ok(run('sbArtSrc("woven:two","funke")').endsWith('zauber_funke.webp'));
A.equal(run('sbArtSet("woven:one",{type:"local",data:"data:image/svg+xml,<svg/>"})'),false);
A.equal(run('sbArtSet("woven:one",{type:"catalog",id:"https://example.test/a.webp"})'),false);
A.equal(run('sbArtSet("woven:unknown",{type:"catalog",id:"funke"})'),false);
const jpeg='data:image/jpeg;base64,/9j/2Q==';c.jpeg=jpeg;
A.equal(run('sbArtSet("woven:one",{type:"local",data:jpeg})'),true);
c.S=JSON.parse(JSON.stringify(c.S));A.equal(run('sbArtSrc("woven:one","funke")'),jpeg);
c.S.combat={};A.equal(run('sbArtSet("woven:one",null)'),false);delete c.S.combat;
A.equal(run('sbArtSet("woven:one",null)'),true);
const E=c.ValcrestSpellcraftCombat;
let checked=0;
function profile(family,effectId){for(let rank=1;rank<=(run("SPELLCRAFT_CORE_FAMILIES").includes(family)?5:4);rank++){c.entry={family,effectId,rank,name:family};const effects=run('sbNativeEffects(entry)');A.ok(effects.length>0, family+':'+effectId);A.ok(!effects.some(s=>/undefined|NaN/.test(s)),family+':'+effectId+':'+rank+' '+effects.join(';'));checked++}}
for(const [family,ids] of Object.entries({
 elementShield:Object.keys(E.shield.profiles),strengthening:[E.strengthening.core],boost:Object.keys(E.strengthening.fusions),vitality:[E.vitality.core],vitalityFusion:Object.keys(E.vitality.fusions),
 transformation:[E.transformation.core],transformationFusion:Object.keys(E.transformation.fusions),sensor:['ERK-02'],analysis:['ERK-01'],tracking:['ERK-03'],insight:Object.keys(E.insight.fusions),command:[E.imperative.core],commandFusion:Object.keys(E.imperative.fusions),double:['001'],scene:['007'],stasis:[E.stasis.fusion],nullzone:[E.control.core],bann:[E.control.bann],reaction:Object.keys(E.reaction.fusions),infection:[E.infection.core],construct:Object.keys(E.constructs.cores),constructFusion:Object.keys(E.constructs.fusions),summon:[E.summon.core],summonFusion:Object.keys(E.summon.fusions),impulse:[E.impulse.core],ward:[E.ward.core],signalFusion:Object.keys(E.signal.profiles),structure:Object.keys(E.structure.cores),structureFusion:['pair:015:funke','pair:015:frostsplitter','pair:015:hexblitz','pair:015:leerenblick','pair:015:zeitriss','pair:016:arkanschild','pair:016:zeitschleife','pair:004:015','pair:009:015','pair:016:funke','pair:016:hexblitz:ALT-043','pair:016:steinhaut','pair:016:natur_heilung','pair:006:016','pair:016:hexblitz:ALT-047','pair:009:016','pair:015:G-034','pair:015:ERK-01:ALT-066','pair:015:ERK-01:ALT-036','form:015:flaeche','form:016:flaeche'],corrosion:['pair:015:giftklinge'],seal:['009'],spatial:['011'],corpse:['leichenexplosion'],speech:['tiersprache'],aura:['pair:012:018:ALT-029','pair:arkanschild:segensklinge','pair:004:019','pair:019:natur_heilung','pair:019:verwirrung'],locate:['pair:ERK-02:jaegermal','pair:ERK-02:ERK-03','pair:ERK-03:jaegermal','pair:008:ERK-03','pair:011:ERK-03','pair:ERK-01:ERK-03','pair:009:ERK-03'],curseSight:['pair:004:ERK-01:ALT-071'],ritual:['pair:004:heiligeslicht','pair:heiligeslicht:natur_heilung'],single:['pair:006:012','pair:019:lebensband','pair:heiligeslicht:umlenkfeld'],fieldFusion:['pair:schwerefeld:umlenkfeld','pair:hexblitz:kraftzug','pair:G-034:arkanschild','pair:ERK-02:G-034','pair:G-034:kraftstoss','pair:arkanschild:runenwall'],corpseFusion:['pair:feuerball:leichenexplosion','pair:giftklinge:leichenexplosion','pair:009:heiligeslicht','pair:009:todesgriff'],spatialFusion:['pair:011:schwebefeld','pair:011:trugbild','pair:011:tiergeist','pair:009:011','pair:002:011','pair:011:zeitriss'],sealFusion:['pair:002:009','pair:009:trugbild','pair:009:zeitriss','pair:004:009','pair:009:ERK-02'],acoustic:[E.acoustic.core]
}))for(const id of ids)profile(family,id);
console.log('PASS mastery curve, native effect rows ('+checked+' rank cases), catalogue, save roundtrip and input guards');
