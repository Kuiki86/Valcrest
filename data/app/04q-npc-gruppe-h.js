/* ============ NPC Encounter 2.0, Gruppe H: Stadt, Hafen und Unterwelt (ab NPC-042) ============
 * Aufbau wie 04p. Werte wie in integration/npc-encounter/group-h/variants.json; tests/npc-gruppe-h.cjs vergleicht beide. */
Object.assign(NPC_FAM,{
'NPC-042':{n:'Schmuggler',rx:/schmuggler/i,st:[10,14,12,12,12,12],hp:14,mana:0,mv:3,min:1,r:[['lederwams',60],[null,40]],waffen:[['dolch',50],['kurzschwert',50]],kram:[],flucht:0,echo:['wind'],orte:['hafen','gosse'],v:[
 {k:'KANAL',n:'Kanalschleuser',g:35,extra:[['rauchbombe',100]],a:['rauchbombe','hinterhaeltiger_stich']},
 {k:'KAI',n:'Kaihändler',g:25,ware:2,a:['sandwurf','finte']},
 {k:'VERSTECK',n:'Versteckläufer',g:20,a:['tarnung','hinterhaeltiger_stich']},
 {k:'GRENZ',n:'Grenzgänger',g:20,waffen:[['kurzbogen',100]],extra:[['dolch',100]],a:['beinschuss','gezielter_schuss']}]},
'NPC-043':{n:'Matrose',rx:/matrose|matrosin|seemann|seefrau|harpunier/i,st:[14,14,14,8,10,10],hp:13,mana:0,mv:3,min:1,r:[[null,60],['lederwams',40]],kram:[['rumflasche',30]],flucht:20,orte:['hafen'],v:[
 {k:'TAKLER',n:'Takler',g:35,waffen:[['dolch',100]],a:['seilwurf','dreckiger_tritt']},
 {k:'DECK',n:'Decksmann',g:30,waffen:[['holzknueppel',100]],a:['niederringen','schubser']},
 {k:'HARPUNE',n:'Harpunier',g:20,waffen:[['speer',100]],a:['harpune','gezielter_stoss']},
 {k:'LOTSE',n:'Lotse',g:15,waffen:[['entersaebel',60],['kurzschwert',40]],a:['kurs','saebelhieb']}]},
'NPC-044':{n:'Leibwächter',rx:/leibw(?:ä|ae)cht|leibgard/i,st:[15,12,16,10,14,10],hp:20,mana:0,mv:3,min:2,r:[['lederwams',50],['kettenhemd',50]],waffen:[['langschwert',50],['kurzschwert',30],['streitkolben',20]],kram:[],flucht:0,echo:['licht'],orte:['kronhuegel','gildenring'],v:[
 {k:'SCHILD',n:'Schildbegleiter',g:35,schild:100,halb:1,waffen:[['kurzschwert',60],['streitkolben',40]],a:['schildstoss','defensive_haltung']},
 {k:'ABFANG',n:'Abfänger',g:25,fang:2,a:['schubser','gezielter_angriff']},
 {k:'GEGEN',n:'Gegenschläger',g:25,zorn:3,a:['gezielter_angriff','wuchtangriff']},
 {k:'EVAK',n:'Evakuierer',g:15,evak:1,a:['schubser','defensive_haltung']}]},
'NPC-045':{n:'Plünderer',rx:/plünder|leichenfledder/i,st:[12,14,12,10,10,8],hp:13,mana:0,mv:3,min:1,r:[[null,30],['flickenwams',30],['lederwams',40]],waffen:[['dolch',50],['holzknueppel',50]],kram:[],flucht:30,orte:['gosse','hafen','tiefe'],v:[
 {k:'FLEDDER',n:'Leichenfledderer',g:35,zehrt:8,a:['hinterhaeltiger_stich','sandwurf']},
 {k:'BRAND',n:'Brandräumer',g:25,extra:[['feuerbombe',60]],a:['alchemistischer_wurf','schubser']},
 {k:'SACK',n:'Sackträger',g:20,ware:1,a:['wuchtschlag','schubser']},
 {k:'RUINEN',n:'Ruinensucher',g:20,a:['gezielter_hieb','sandwurf']}]},
'NPC-046':{n:'Kopfgeldjäger',rx:/kopfgeld/i,st:[14,16,14,12,16,10],hp:15,mana:0,mv:3,min:4,gew:2,r:[['lederwams',60],['kettenhemd',40]],res:[['dolch',50],[null,50]],kram:[['heiltrank',15]],flucht:10,echo:['wind'],orte:['steinbezirk','gildenring'],v:[
 {k:'FAEHRTE',n:'Fährtenleser',g:35,tier:35,waffen:[['kurzschwert',60],['streitaxt',40]],a:['steckbrief','beinschnitt']},
 {k:'NETZ',n:'Netzfänger',g:25,waffen:[['speer',60],['kurzschwert',40]],a:['steckbrief','netzwurf']},
 {k:'SCHUETZE',n:'Kopfgeldschütze',g:25,waffen:[['armbrust',100]],a:['steckbrief','praezisionsschuss']},
 {k:'FESSEL',n:'Fesselmeister',g:15,waffen:[['streitkolben',100]],a:['steckbrief','festhaltegriff']}]},
'NPC-047':{n:'Geldeintreiber',rx:/geldeintreib|schuldeneintreib/i,st:[16,10,14,12,12,14],hp:16,mana:0,mv:2,min:2,r:[['lederwams',60],[null,40]],waffen:[['holzknueppel',50],['streitkolben',30],['hammer',20]],kram:[],flucht:15,orte:['gosse','hafen','gildenring'],v:[
 {k:'PFAND',n:'Pfänder',g:35,a:['entwaffnen','schubser']},
 {k:'ZINS',n:'Zinsbrecher',g:30,zins:4,a:['wuchtschlag','entwaffnen']},
 {k:'KNECHT',n:'Schuldknecht',g:20,kusch:60,a:['entwaffnen']},
 {k:'KASSE',n:'Kassenwart',g:15,kasse:1,waffen:[['dolch',60],['streitkolben',40]],a:['entwaffnen','finte']}]},
'NPC-048':{n:'Spion',rx:/\bspion|spitzel/i,st:[10,16,10,14,14,14],hp:12,mana:0,mv:4,min:3,r:[[null,60],['lederwams',40]],waffen:[['dolch',70],['rapier',30]],kram:[['blendpulver',10]],flucht:0,weich:10,orte:['kronhuegel','gildenring','steinbezirk'],v:[
 {k:'HOF',n:'Hofspitzel',g:35,a:['finte','sandwurf']},
 {k:'KURIER',n:'Kurier',g:25,eilig:1,a:['schmutziger_trick']},
 {k:'DOPPEL',n:'Doppelagent',g:20,a:['tarnung','hinterhaeltiger_stich']},
 {k:'BEOBACHTER',n:'Beobachter',g:20,a:['markierte_beute','finte']}]}
});
/* ============ NPC-042 Schmuggler: Flucht mit der Ware ============
 * Ab der dritten Runde oder unter 60 % LP schultert er die Kiste und läuft zum Rand des Feldes. Steht er dort und du nicht neben ihm, ist er in seinem nächsten Zug weg. Besiegst du ihn oder gibt er auf, gehört dir die Ware. */
const NPC_WARE=[['rumflasche',30],['heiltrank',20],['manatrank',15],['giftphiole',15],['krafttrank',10],['runenstein',10]];
function npcEigenStart(e,v){const id=e.familyId;if(id==='NPC-042'||id==='NPC-045'&&v.ware)e.npcZ.ware=Array.from({length:v.ware||1},()=>npcWahl(NPC_WARE)[0]);if(v.kasse)e.npcZ.kasse=30+20*e.L}
function npcWareAb(c,e){const w=e.npcZ?.ware;if(!w?.length)return;delete e.npcZ.ware;if(e.fled||U.sim)return;for(const k of w){const it=makeItem(k);S.inv.items.push(it);autoPlace(it)}U.mc=null;const t=w.map(k=>IT[k].n).join(' und ');clog(`In der Kiste: ${t}. Sie gehört dir.`);toast('Schmuggelware: '+t)}
const npcAmRand=e=>e.x===0||e.y===0||e.x===gW()-1||e.y===gH()-1;
/* Lauf zum Rand, gemeinsam für Schmuggler und Spion. los: Beginnt er zu laufen? T: Meldungen. */
function npcLaufZug(c,e,los,T){const z=npcZ(e);if(!z.lauf){if(!los)return false;z.lauf=c.round;clog(T.los)}
 if(e.scRooted||e.heldBy)return false;const nah=dHero(e)<=1;
 if(npcAmRand(e)&&!nah&&z.rand){e.fled=1;e.hp=0;gCombat2EnemyHighlight(c,e,'escape',null,e.el,'Flucht',e.name);clog('💨 '+T.weg);return true}
 if(nah&&npcProz(50))return false;
 const wert=(x,y)=>Math.min(x,y,gW()-1-x,gH()-1-y)*2-cheb(x,y,...c.g.h);let ging=0;for(let i=Math.max(1,npcSchritt(e)-1);i>0;i--){const p=gNb(e.x,e.y).filter(q=>gFree(...q)&&wert(...q)<wert(e.x,e.y)).sort((a,b)=>wert(...a)-wert(...b))[0];if(!p)break;[e.x,e.y]=p;ging++}
 z.rand=npcAmRand(e)&&dHero(e)>1?1:0;if(!ging&&!z.rand)return false;clog(z.rand?`${e.name} hat den Rand erreicht. Gleich ist er weg!`:T.lauf);return true}
function npcSchmugglerZug(c,e){if(!npcZ(e).ware?.length)return false;return npcLaufZug(c,e,c.round>=3||e.hp<e.max*.6,{los:`${e.name} schultert die Kiste und will sich davonmachen. Stell dich ihm in den Weg!`,lauf:`${e.name} läuft mit der Kiste davon.`,weg:`${e.name} ist mit der Ware entkommen.`})}
/* ============ NPC-043 Matrose: Seil, Harpune, Kurs ============ */
function npcSchlinge(name,was){return{name,cd:4,tu:(c,e)=>{const d=dHero(e);if(d<2||d>3||c.scRooted>0||!npcRuhig(c)||gCombat2Line(e,c.g.h)?.blocked)return;const p=npcProbe('GES',npcSG(e,'GES'));npcSag(c,e,name);if(p.ok)clog(`Du duckst dich weg, ${was==='Netz'?'das Netz':'die Schlinge'} geht ins Leere (${p.t}).`);else{clog(was==='Netz'?`${e.name}s Netz fällt über dich (${p.t}).`:`${e.name} wirft dir eine Schlinge um die Beine (${p.t}).`);npcGearTrapRoot(c)}return'zug'}}}
NPC_NACH.harpune=(c,e)=>{for(let i=0;i<2&&dHero(e)>1;i++)if(!npcStossHeld(e,true))break};
Object.assign(NPC_K,{
 seilwurf:npcSchlinge('Seilwurf','Schlinge'),netzwurf:npcSchlinge('Netzwurf','Netz'),
 harpune:{name:'Harpune',cd:3,tu:(c,e)=>{const d=dHero(e);if(d<2||d>4||!npcRuhig(c)||gCombat2Line(e,c.g.h)?.blocked)return;npcSchlag(c,e,{name:'Harpune',fern:1,dice:[1,8],nach:'harpune'});return'zug'}},
 kurs:{name:'Kurs ansagen',cd:4,tu:(c,e)=>{const l=npcFreunde(e).filter(x=>!x.summon&&gDistP(x.x,x.y,e)<=4&&!(x.marschBis>=c.round));if(!l.length)return;for(const x of l)x.marschBis=c.round+1;npcSag(c,e,'Kurs','blocked');clog(`${e.name} brüllt den Kurs: +2 auf Angriffe für ${l.map(x=>x.name).join(', ')}, zwei Runden lang.`);return'zug'}}
});
/* ============ NPC-044 Leibwächter: der Schützling ============
 * Er wählt einen Gefährten, am liebsten einen Zauberkundigen, und bleibt neben ihm. Solange er dort steht, trifft ihn der erste Schaden jeder Runde statt des Schützlings, den Abfänger zweimal. */
const npcSchuetzling=(c,e)=>c.en.find(x=>x.id===npcZ(e).schuetzling&&npcAktiv(x));
function npcWachtTakt(c){let da=0;for(const e of c.en){if(e.familyId!=='NPC-044'||!npcAktiv(e))continue;da=1;if(npcSchuetzling(c,e))continue;const t=npcFreunde(e).filter(x=>!x.summon&&x.familyId!=='NPC-044').sort((a,b)=>(npcF(a)?.zauber?0:1)-(npcF(b)?.zauber?0:1)||a.max-b.max)[0];const z=npcZ(e);z.schuetzling=t?.id||null;if(t)clog(`${e.name} stellt sich schützend zu ${t.name}.`)}if(da)c.npcWacht=1;else delete c.npcWacht}
function npcAbgefangen(t,n){const c=C(),w=c.en.find(e=>{if(e.familyId!=='NPC-044'||e===t||!npcAktiv(e)||npcStarr(e)||npcZ(e).schuetzling!==t.id||gDistP(e.x,e.y,t)>1)return false;const z=npcZ(e);return z.fangR!==c.round||z.fangN<(npcV(e).fang||1)});if(!w)return n;
 const z=npcZ(w),v=npcV(w);if(z.fangR!==c.round){z.fangR=c.round;z.fangN=0}z.fangN++;const g=Math.min(w.hp,v.halb&&npcSchildAn(w)?Math.ceil(n/2):n);w.hp-=g;if(v.zorn)z.zorn=c.round+1;gCombat2EnemyHighlight(c,w,'blocked',null,w.el,'Abgefangen');clog(`${w.name} wirft sich vor ${t.name} und nimmt ${g} Schaden.${w.hp<=0?' '+w.name+' fällt!':''}`);return 0}
function npcWachtZug(c,e){const z=npcZ(e),v=npcV(e),t=npcSchuetzling(c,e);if(!t)return false;
 if(v.evak&&t.hp<t.max*.4&&dHero(t)<=2&&!(z.cd.evak>c.round)&&!t.scRooted&&!t.heldBy){let k=0;while(k<2&&gStepAway(t))k++;if(k){z.cd.evak=c.round+3;clog(`${e.name} bringt ${t.name} aus der Gefahr.`);npcZuFreund(e,t,npcSchritt(e));return true}}
 if(gDistP(t.x,t.y,e)>1){npcZuFreund(e,t,npcSchritt(e));if(gDistP(t.x,t.y,e)>1){clog(`${e.name} eilt zu ${t.name}.`);return true}}
 if(dHero(e)>npcReach(e)){clog(`${e.name} hält vor ${t.name} Wache.`);return true}return false}
/* ============ NPC-045 Plünderer: Waffen der Gefallenen ============
 * Fällt ein ausgerüsteter Gefährte, holt er sich dessen Nahkampfwaffe, wenn sie besser ist als seine. Wer ihn danach besiegt, bekommt sie sicher. */
const npcWucht=d=>IT[d]?.dice?IT[d].dice[0]*(IT[d].dice[1]+1)/2:0;
function npcBeuteBei(c,e){const s=e.npcGear,m=s.items.find(i=>i.uid===s.slots.main);return c.en.filter(x=>x!==e&&x.hp<=0&&!x.fled&&!x.yielded&&!x.summon&&x.x!=null&&x.npcGear&&!x.npcGear.claimed&&gDistP(x.x,x.y,e)<=4).map(x=>[x,x.npcGear.items.find(i=>i.uid===x.npcGear.slots.main)]).filter(([,w])=>w&&IT[w.def].k==='waffe'&&!IT[w.def].ammo&&w.dur!==0&&npcWucht(w.def)>npcWucht(m?.def)).sort((a,b)=>gDistP(a[0].x,a[0].y,e)-gDistP(b[0].x,b[0].y,e))[0]}
function npcPluenderZug(c,e){const z=npcZ(e);if(z.raub)return false;const q=npcBeuteBei(c,e);if(!q)return false;const [x,w]=q;
 if(gDistP(x.x,x.y,e)>1){if(!npcZuFreund(e,x,npcSchritt(e)))return false;if(gDistP(x.x,x.y,e)>1){clog(`${e.name} läuft zu ${x.name}s Leiche.`);return true}}
 const mein=npcGearClone(e.npcGear),sein=npcGearClone(x.npcGear);sein.items=sein.items.filter(i=>i.uid!==w.uid);sein.slots.main=null;sein.loaded=sein.loaded.filter(l=>l.weapon!==w.uid);sein.revision++;
 mein.items.push({...w});mein.slots.main=w.uid;if(npcGearHands(w.def)===2)mein.slots.off=null;mein.revision++;if(!npcGearValid(mein)||!npcGearValid(sein))return false;
 e.npcGear=mein;x.npcGear=sein;x.npcProfile.unarmed=true;delete e.npcProfile.unarmed;npcProfileRefreshCombat(e);z.raub=w.uid;z.raubStueck={...w};clog(`${e.name} nimmt ${x.name} die Waffe ab: ${IT[w.def].n}.`);
 if(npcV(e).zehrt)npcHeile(e,e,dice(1,npcV(e).zehrt),'Vorräte des Toten');return true}
function npcRaubAb(c,e){const u=e.npcZ?.raub;if(!u)return;const w=e.npcGear?.items.find(i=>i.uid===u)||e.npcZ.raubStueck;delete e.npcZ.raub;delete e.npcZ.raubStueck;if(e.fled||U.sim||!w||S.inv.items.some(i=>i.uid===u))return;
 if(!e.npcGear.claimed){const s=npcGearClone(e.npcGear);s.items=s.items.filter(i=>i.uid!==u);if(s.slots.main===u)s.slots.main=null;s.loaded=s.loaded.filter(l=>l.weapon!==u);s.revision++;e.npcGear=s;e.npcProfile.unarmed=true}
 const it=npcGearLootItem(w);S.inv.items.push(it);autoPlace(it);U.mc=null;clog(`Die geplünderte Waffe gehört dir: ${itemName(it)}.`);toast('Beute: '+itemName(it))}
/* ============ NPC-046 Kopfgeldjäger: der Steckbrief ============
 * Er markiert den Helden und trifft ihn dann mit +1W6. Die Markierung bleibt, solange er ihn frei sieht. Deckung, fünf Felder Abstand oder sein Tod lösen sie. */
function npcSteckbriefTakt(c){const e=c.npcSteckbrief&&c.en.find(x=>x.id===c.npcSteckbrief);if(!c.npcSteckbrief)return;const l=e&&npcAktiv(e)?gCombat2Line(e,c.g.h):null,weg=!e||!npcAktiv(e)||l?.blocked||(l?.attackPenalty||0)>0||dHero(e)>=5;
 if(!weg){spellcraftHeroStatusWrite('marked','set',2);return}delete c.npcSteckbrief;spellcraftHeroStatusWrite('marked','clear');if(e&&npcAktiv(e)){npcZ(e).cd.steckbrief=c.round+3;clog(`${e.name} verliert dich aus den Augen. Du bist nicht mehr markiert.`)}}
/* ============ NPC-047 Geldeintreiber: erst zahlen, dann schlagen ============
 * Zwei Runden lang wartet er auf sein Geld (Taktik, „Zahlen“). Wer zahlt, wird ihn los. Wer ihn angreift oder die Frist verstreichen lässt, bekommt es mit ihm zu tun. */
const npcFordernde=c=>c?.g?c.en.filter(e=>e.familyId==='NPC-047'&&npcAktiv(e)&&e.npcZ?.fordert>0):[];
const npcForderung=c=>npcFordernde(c).reduce((a,e)=>a+e.npcZ.fordert,0);
function npcZahlen(){const c=C(),l=npcFordernde(c),n=npcForderung(c);if(!n||H().cu<n)return false;H().cu-=n;for(const e of l){e.fled=1;e.hp=0;e.npcBezahlt=1;delete e.npcZ.fordert}clog(`Du zahlst ${fm(n)}. ${l.map(e=>e.name).join(', ')} ${l.length>1?'zählen nach und gehen':'zählt nach und geht'}.`);return true}
function npcEintreibTakt(c){for(const e of c.en)if(e.familyId==='NPC-047'){const n=npcVerlust(e),z=npcZ(e);if(z.fordert&&npcAktiv(e)&&(n>0||npcStarr(e))){delete z.fordert;z.wut=c.round;clog(`${e.name}: „Dann eben so.“`)}}}
function npcEintreibZug(c,e){const z=npcZ(e),v=npcV(e);if(z.fordert){if(c.round<=z.frist){clog(`${e.name} hält die Hand auf.`);return true}delete z.fordert;z.wut=c.round;clog(`${e.name}: „Die Frist ist um.“`);return false}
 if(!z.wut){const geld=H().cu;if(geld<20){z.wut=c.round;return false}z.fordert=Math.min(geld,Math.max(20,Math.min(60*e.L,Math.round(geld*.15))));z.frist=c.round+1;z.lpAlt=e.hp;npcSag(c,e,'Forderung','blocked');clog(`${e.name} fordert ${fm(z.fordert)}. Unter Taktik kannst du zahlen.`);return true}
 if(v.kusch&&e.hp<e.max*v.kusch/100&&!npcFreunde(e).some(x=>x.familyId==='NPC-047'&&npcV(x).k!=='KNECHT')){e.yielded=1;e.hp=0;gCombat2EnemyHighlight(c,e,'surrender',null,e.el,'Kapitulation',e.name);clog(`🏳 ${e.name} lässt die Waffe fallen. Es waren nie seine Schulden.`);return true}return false}
function npcKasseAb(c,e){const n=e.npcZ?.kasse;if(!n)return;delete e.npcZ.kasse;if(e.fled||U.sim)return;H().cu+=n;clog(`In seiner Kasse: ${fm(n)}.`)}
/* ============ NPC-048 Spion: der Alarm ============
 * Ab der dritten Runde, der Kurier ab der zweiten, oder unter 60 % LP läuft er zum Rand. Entkommt er, ist der nächste gewöhnliche Kampf in diesem Bezirk binnen drei Tagen um einen Gegner größer. */
function npcSpionZug(c,e){const v=npcV(e),war=e.fled,r=npcLaufZug(c,e,c.round>=(v.eilig?2:3)||e.hp<e.max*.6,{los:`${e.name} hat genug gesehen und will Alarm schlagen. Halte ihn auf!`,lauf:`${e.name} läuft davon.`,weg:`${e.name} ist entkommen und schlägt Alarm.`});if(e.fled&&!war&&!U.sim)S.flags.npcAlarm={loc:S.loc,day:S.day};return r}
function npcAlarmDazu(c,liste){const a=S.flags?.npcAlarm;if(!a)return;if(S.day-a.day>3){delete S.flags.npcAlarm;return}if(a.loc!==S.loc||!c.en.length||c.en.length>=4||c.en.some(e=>e.tier!=='normal'||e.boss||e.mon||e.sh||e.krampus))return;delete S.flags.npcAlarm;const e=c.en[0];c.en.push(mkEnemy({...liste[0],name:e.name,tier:'normal',element:e.el,level:Math.max(1,e.L-1)}));c.npcGewarnt=1}
/* Wie ein Kampf ausging, in dem niemand besiegt wurde. */
const npcFluchtText=c=>{const l=c.en.filter(e=>!e.summon);return l.length&&l.every(e=>e.npcBezahlt)?'Du hast bezahlt, und sie ziehen ab.':'Alle Gegner sind entkommen.'};
Object.assign(NPC_K,{steckbrief:{name:'Steckbrief',cd:4,tu:(c,e)=>{if(c.npcSteckbrief||H().hc?.marked||dHero(e)>4||!npcRuhig(c))return;const l=gCombat2Line(e,c.g.h);if(l?.blocked||(l?.attackPenalty||0)>0)return;if(!npcZustand(e,'marked',3))return;c.npcSteckbrief=e.id;clog(`${e.name} hält deinen Steckbrief hoch. Geh in Deckung oder auf Abstand, um ihn abzuschütteln.`);return'frei'}}});
Object.assign(NPC_EIGEN,{'NPC-042':npcSchmugglerZug,'NPC-044':npcWachtZug,'NPC-045':npcPluenderZug,'NPC-047':npcEintreibZug,'NPC-048':npcSpionZug});
