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
 {k:'BEOBACHTER',n:'Beobachter',g:20,a:['markierte_beute','finte']}]},
'NPC-049':{n:'Grubenkämpfer',rx:/grubenk(?:ä|ae)mpf|ringk(?:ä|ae)mpf/i,st:[17,12,16,8,10,12],hp:18,mana:0,mv:3,min:2,r:[[null,100]],kram:[],flucht:0,orte:['gosse','hafen'],v:[
 {k:'FAUST',n:'Faustboxer',g:35,waffen:[[null,100]],a:['schlagfolge','schleudern']},
 {k:'RINGER',n:'Ringer',g:30,waffen:[[null,100]],a:['schleudern','festhaltegriff']},
 {k:'KETTE',n:'Kettenkämpfer',g:20,waffen:[['streitkolben',100]],a:['kettenzug','schleudern']},
 {k:'STAR',n:'Sandgrubenstar',g:15,jubel:4,waffen:[['kurzschwert',60],['speer',40]],a:['sandwurf','schleudern']}]},
'NPC-050':{n:'Tierbändiger',rx:/tierb(?:ä|ae)ndig|hundef(?:ü|ue)hrer/i,st:[10,14,12,12,16,14],hp:14,mana:0,mv:3,min:2,gew:2,r:[['lederwams',70],[null,30]],waffen:[['speer',50],['dolch',50]],kram:[['heiltrank',10]],flucht:25,echo:['natur'],orte:['hain','gosse','hafen'],v:[
 {k:'HUND',n:'Hundemeister',g:35,tierart:'hund',a:['befehl','gezielter_angriff']},
 {k:'FALKE',n:'Falkner',g:25,tierart:'falke',a:['befehl','gezielter_angriff']},
 {k:'RATTE',n:'Rattenlenker',g:25,tierart:'ratte',a:['befehl','sandwurf']},
 {k:'SCHLANGE',n:'Schlangenführer',g:15,tierart:'schlange',a:['befehl','sandwurf']}]},
'NPC-051':{n:'Brandstifter',rx:/brandstift|feuerteufel/i,st:[10,16,12,12,10,12],hp:13,mana:0,mv:3,min:3,gew:2,r:[[null,50],['lederwams',50]],waffen:[['dolch',100]],kram:[],flucht:25,fest:{feuer:25},echo:['feuer'],orte:['gosse','hafen','messing'],v:[
 {k:'FACKEL',n:'Fackelträger',g:35,waffen:[['holzknueppel',100]],a:['zuenden','oel','brandhieb']},
 {k:'OEL',n:'Ölwerfer',g:30,weit:1,a:['zuenden','oel']},
 {k:'LUNTE',n:'Luntenleger',g:20,a:['lunte','sandwurf']},
 {k:'ASCHE',n:'Ascheläufer',g:15,weich:15,a:['aschewolke','zuenden','oel']}]}
});
/* ============ NPC-042 Schmuggler: Flucht mit der Ware ============
 * Ab der dritten Runde oder unter 60 % LP schultert er die Kiste und läuft zum Rand des Feldes. Steht er dort und du nicht neben ihm, ist er in seinem nächsten Zug weg. Besiegst du ihn oder gibt er auf, gehört dir die Ware. */
const NPC_WARE=[['rumflasche',30],['heiltrank',20],['manatrank',15],['giftphiole',15],['krafttrank',10],['runenstein',10]];
function npcEigenStart(e,v){const id=e.familyId;if(id==='NPC-042'||id==='NPC-045'&&v.ware)e.npcZ.ware=Array.from({length:v.ware||1},()=>npcWahl(NPC_WARE)[0]);if(id==='NPC-066'&&v.ware)e.npcZ.ware=[npcWahl(NPC_WARE)[0]];if(v.kasse)e.npcZ.kasse=30+20*e.L;if(id==='NPC-062'||NPC_FAM[id].tot)e.undead=true;if(NPC_FAM[id].bau)e.construct=true;if(NPC_FAM[id].tot||NPC_FAM[id].bau)e.hearing=false;if(id==='NPC-070')e.demon=true;if(id==='NPC-076'){e.npcZ.phase=rnd(2);e.el='schatten'}if(id==='NPC-067'||id==='NPC-062')e.darkvision=true}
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
const npcFluchtText=c=>{const l=c.en.filter(e=>!e.summon);return l.length&&l.every(e=>e.npcPaktEnde)?'Der Pakt ist erfüllt, der Dämon ist fort.':l.length&&l.every(e=>e.npcBezahlt)?'Du hast bezahlt, und sie ziehen ab.':'Alle Gegner sind entkommen.'};
Object.assign(NPC_K,{steckbrief:{name:'Steckbrief',cd:4,tu:(c,e)=>{if(c.npcSteckbrief||H().hc?.marked||dHero(e)>4||!npcRuhig(c))return;const l=gCombat2Line(e,c.g.h);if(l?.blocked||(l?.attackPenalty||0)>0)return;if(!npcZustand(e,'marked',3))return;c.npcSteckbrief=e.id;clog(`${e.name} hält deinen Steckbrief hoch. Geh in Deckung oder auf Abstand, um ihn abzuschütteln.`);return'frei'}}});
Object.assign(NPC_EIGEN,{'NPC-042':npcSchmugglerZug,'NPC-044':npcWachtZug,'NPC-045':npcPluenderZug,'NPC-047':npcEintreibZug,'NPC-048':npcSpionZug});
/* ============ NPC-049 Grubenkämpfer: Wurf gegen den Rand ============ */
Object.assign(NPC_NACH,{brand:(c,e)=>npcZustand(e,'burning',2)});
Object.assign(NPC_K,{
 schlagfolge:npcS('Schlagfolge',3,{n:2,mul:.75}),
 schleudern:{name:'Schleudern',cd:3,tu:(c,e)=>{if(dHero(e)>1||!npcRuhig(c)||npcProz(30))return;const p=npcProbe('STR',npcSG(e,'STR'));npcSag(c,e,'Schleudern');if(p.ok){clog(`${e.name} will dich werfen, du stemmst dich dagegen (${p.t}).`);return'zug'}
  delete c.scRooted;const g=hurtHero(dice(1,6)+Math.max(0,npcMod(e,'STR')),'phys',e);clog(`${e.name} schleudert dich: ${g} Schaden (${p.t}).`);let n=0;while(n<2&&H().hp>0&&npcStossHeld(e))n++;if(n<2&&H().hp>0){const a=hurtHero(dice(2,6),'phys',e);clog(`Du krachst gegen ein Hindernis: ${a} Schaden.`)}return'zug'}},
 kettenzug:{name:'Kettenzug',cd:3,tu:(c,e)=>{const d=dHero(e);if(d<2||d>3||!npcRuhig(c)||gCombat2Line(e,c.g.h)?.blocked)return;const p=npcProbe('STR',npcSG(e,'STR'));npcSag(c,e,'Kettenzug');if(p.ok){clog(`Du hältst gegen ${e.name}s Kette (${p.t}).`);return'zug'}for(let i=0;i<2&&dHero(e)>1;i++)if(!npcStossHeld(e,true))break;return'frei'}},
/* NPC-050: Der Befehl kostet den Bändiger seinen Zug, dafür ist sein Tier in dieser Runde schneller und beißt härter. */
 befehl:{name:'Befehl',cd:2,tu:(c,e)=>{const s=c.en.find(x=>x.npcTier&&x.npcHerr===e.id&&npcAktiv(x));if(!s)return;s.npcBefehl=c.round;npcSag(c,e,'Befehl','blocked');clog(`${e.name} pfeift. ${s.name} spannt sich an.`);return'zug'}},
/* NPC-051: Erst Öl, einen Zug später das Feuer. */
 brandhieb:npcS('Brandhieb',3,{plus:[1,4],nach:'brand'}),
 oel:{name:'Öl vergießen',cd:3,tu:(c,e)=>{if(dHero(e)>4||gCombat2Line(e,c.g.h)?.blocked||!npcRuhig(c)||npcFelder(c,'oel').some(q=>q.von===e.id))return;const weit=npcV(e).weit,l=[];for(let x=0;x<gW();x++)for(let y=0;y<gH();y++){const dx=Math.abs(x-c.g.h[0]),dy=Math.abs(y-c.g.h[1]);if((weit?Math.max(dx,dy)<=1:dx+dy<=1)&&!['deckung','fass','wasser'].includes(gTer(x,y)))l.push([x,y])}npcFeldLege(c,e,'oel',l,4);npcSag(c,e,'Öl','blocked');clog(`${e.name} schleudert Öl vor deine Füße. Geh herunter, bevor es brennt!`);return'zug'}},
 zuenden:{name:'Anzünden',cd:0,tu:(c,e)=>{const l=npcFelder(c,'oel').filter(q=>q.von===e.id);if(!l.length||l[0].r>=c.round)return;c.npcBoden=c.npcBoden.filter(q=>!l.includes(q));npcFeldLege(c,e,'brand',l.map(q=>[q.x,q.y]),1);npcSag(c,e,'Anzünden','blocked');clog(`${e.name} wirft eine Flamme. Das Öl brennt!`);if(l.some(q=>q.x===c.g.h[0]&&q.y===c.g.h[1])){const g=hurtHero(dice(2,6)+Math.floor(e.L/3),'feuer',e);clog(`Du stehst mitten in den Flammen: ${g} Feuer-Schaden.`);if(H().hp>0)npcZustand(e,'burning',2)}for(const a of [...allyAll(c)])if(a.hp>0&&l.some(q=>q.x===a.x&&q.y===a.y))allyHurt(c,a,dice(2,6),'feuer',{name:'Brennendes Öl'});return'zug'}},
 lunte:{name:'Lunte legen',cd:3,tu:(c,e)=>{if(dHero(e)>4||gCombat2Line(e,c.g.h)?.blocked||!npcRuhig(c)||npcFelder(c,'lunte').some(q=>q.von===e.id))return;npcFeldLege(c,e,'lunte',[[...c.g.h]],3);npcSag(c,e,'Lunte','blocked');clog(`${e.name} rollt ein Pulverfässchen mit brennender Lunte heran. In zwei Runden fliegt es in die Luft.`);return'zug'}},
 aschewolke:{name:'Aschewolke',cd:4,tu:(c,e)=>{if(dHero(e)>2||H().hc?.blinded||!npcRuhig(c))return;const p=npcProbe('KON',npcSG(e,'GES')-1);npcSag(c,e,'Aschewolke');if(p.ok)clog(`Du kneifst in der Asche die Augen zu (${p.t}).`);else npcZustand(e,'blinded',1);npcWeg(e,2);return'zug'}}
});
/* ============ Bodenfelder der Gegner: Öl, Feuer, Lunte, Mine ============ c.npcBoden: {x,y,art,r,bis,von} */
const npcFelder=(c,art)=>(c.npcBoden||[]).filter(q=>q.art===art);
function npcFeldLege(c,e,art,zellen,dauer){c.npcBoden=(c.npcBoden||[]).filter(q=>!zellen.some(([x,y])=>q.x===x&&q.y===y));for(const [x,y] of zellen)c.npcBoden.push({x,y,art,r:c.round,bis:c.round+dauer,von:e.id})}
function npcBodenTakt(c){if(!c.npcBoden?.length)return;
 for(const q of npcFelder(c,'lunte'))if(c.round>=q.r+2){c.npcBoden=c.npcBoden.filter(z=>z!==q);const e=c.en.find(x=>x.id===q.von)||{id:q.von,name:'Pulverfass',L:H().level,cond:{},el:'feuer'},n=dice(4,6)+Math.floor(e.L/2);clog('Das Pulverfässchen fliegt in die Luft!');
  if(cheb(q.x,q.y,...c.g.h)<=1){const p=npcProbe('GES',12+Math.floor(e.L/3)),g=hurtHero(p.ok?Math.ceil(n/2):n,'feuer',e);clog(`Die Explosion trifft dich: ${g} Feuer-Schaden (${p.t}).`);if(H().hp<=0)return}
  for(const a of [...allyAll(c)])if(a.hp>0&&cheb(q.x,q.y,a.x,a.y)<=1)allyHurt(c,a,Math.ceil(n/2),'feuer',{name:'Pulverfass'});for(const t of [...c.en])if(npcAktiv(t)&&gDistP(q.x,q.y,t)<=1)hitEnemy(t,Math.ceil(n/2),'feuer',{src:'Pulverfass'})}
 for(const q of npcFelder(c,'brand')){if(q.r>=c.round)continue;if(q.x===c.g.h[0]&&q.y===c.g.h[1]){const g=hurtHero(dice(1,6),'feuer');clog(`Du stehst im Feuer: ${g} Feuer-Schaden.`);if(H().hp<=0)return}for(const t of [...c.en])if(npcAktiv(t)&&t.familyId!=='NPC-051'&&eCells(t).some(([x,y])=>x===q.x&&y===q.y))hitEnemy(t,dice(1,6),'feuer',{src:'Brennendes Öl'})}
 c.npcBoden=c.npcBoden.filter(q=>q.bis>c.round)}
/* Der Weg des Helden führt nie durch eine Mine, nur ein bewusst gewähltes Ziel kann auf ihr liegen. */
const npcMineAuf=(x,y)=>!!C()?.npcBoden?.some(q=>['mine','draht','netz'].includes(q.art)&&q.x===x&&q.y===y);
/* Wer auf eine Mine tritt, auch im Vorbeigehen, löst sie aus. */
function npcMinenTritt(c,weg){if(!c?.npcBoden?.length)return;const w=[...(weg||[]),c.g.h];for(const q of [...npcFelder(c,'draht'),...npcFelder(c,'netz')])if(w.some(p=>p&&p[0]===q.x&&p[1]===q.y)){c.npcBoden=c.npcBoden.filter(z=>z!==q);clog(q.art==='netz'?'Du klebst in einem Netz fest.':'Du verfängst dich in einem Stolperdraht.');npcGearTrapRoot(c)}
 for(const q of npcFelder(c,'mine'))if(w.some(p=>p&&p[0]===q.x&&p[1]===q.y)){c.npcBoden=c.npcBoden.filter(z=>z!==q);const g=hurtHero(dice(3,6),'feuer',c.en.find(x=>x.id===q.von));clog(`Du trittst auf eine Mine: ${g} Feuer-Schaden!`);if(H().hp<=0)return}}
function npcBodenZeichen(c,x,y){const q=c.npcBoden?.find(q=>q.x===x&&q.y===y);const l=npcFelder(c,'lunte').some(q=>cheb(q.x,q.y,x,y)<=1);if(!q&&!l)return'';const z=(f,s,o)=>`<span class="npc-runenfeld npc-boden" data-art="${s}" aria-hidden="true" style="color:${f};opacity:${o}"></span>`;
 let o=l?z('#e2563a','lunte',.35):'';if(q?.art==='oel')o+=z('#1d1712','oel',.7);if(q?.art==='brand')o+=z('#ff7a2a','brand',.65);
 if(q?.art==='schleim')o+=z('#9be22d','schleim',.42);if(q?.art==='riss')o+='<svg class="npc-rune" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="color:#b48cff"><path d="M52 4 42 22 50 34 34 52 44 64 40 80 50 96 56 80 66 62 58 50 68 36 58 22Z" fill="#120a1f"/><path d="M14 44 26 48M86 56 74 54M20 74 32 70M80 26 72 32"/></svg>';if(q?.art==='loch')o+=z('#07050d','loch',.92);
 if(q?.art==='giftwolke')o+=z('#7fae3a','giftwolke',.45);if(q?.art==='netz')o+='<svg class="npc-rune" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="color:#e9ebee"><path d="M50 8v84M8 50h84M20 20l60 60M80 20 20 80"/><path d="M50 30 64 36 70 50 64 64 50 70 36 64 30 50 36 36ZM50 14 75 25 86 50 75 75 50 86 25 75 14 50 25 25Z"/></svg>';
 if(q?.art==='flut')o+=z('#3f86c9','flut',.32);if(q?.art==='draht')o+='<svg class="npc-rune" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="color:#d8d2b8"><path d="M14 60 86 40M14 48 86 60"/><circle cx="14" cy="54" r="6"/><circle cx="86" cy="50" r="6"/></svg>';
 if(q?.art==='mine'||q?.art==='lunte')o+=`<svg class="npc-rune" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="color:#ff8a3c">${q.art==='mine'?'<circle cx="50" cy="50" r="24"/><circle cx="50" cy="50" r="7"/><path d="M50 12v14M50 74v14M12 50h14M74 50h14"/>':'<rect x="32" y="34" width="36" height="42" rx="8"/><path d="M50 34c0-14 14-8 14-20M32 48h36M32 62h36"/>'}</svg>`;return o}
/* ============ NPC-050 Tierbändiger: Tier und Befehl ============ */
const NPC_TIERART={hund:{n:'Kampfhund',wen:'einen Kampfhund',b:'050/tier_hund.webp',hp:L=>6+2*L,dmg:[1,6],mv:3,nach:'langsam',p:30},falke:{n:'Jagdfalke',wen:'einen Jagdfalken',b:'050/tier_falke.webp',hp:L=>4+L,dmg:[1,4],mv:5,nach:'geblendet',p:25},
 ratte:{n:'Rattenschwarm',wen:'einen Rattenschwarm',b:'078/schwarmratte_m1.webp',hp:L=>5+2*L,dmg:[1,4],mv:3,nach:'gift',p:30},schlange:{n:'Würgeschlange',wen:'eine Würgeschlange',b:'050/tier_schlange.webp',hp:L=>5+2*L,dmg:[1,4],mv:2,nach:'wuergen',p:40}};
Object.assign(NPC_NACH,{geblendet:(c,e)=>npcZustand(e,'blinded',1),gift:(c,e)=>npcZustand(e,'poisoned',2),wuergen:(c,e)=>{if(c.scRooted>0)return;const p=npcProbe('STR',11+combatProficiency(e.L));if(p.ok)clog(`Du streifst ${e.name} ab (${p.t}).`);else npcGearTrapRoot(c)}});
function npcTierDazu(c,e,v){const T=NPC_TIERART[v.tierart];if(!T)return;const s=npcRufe(c,e,{name:T.n,el:'phys',hp:T.hp(e.L),dmg:T.dmg,db:Math.floor(e.L/3)});if(!s)return;Object.assign(s,{npcTier:v.tierart,npcMv:T.mv,npcBildPfad:T.b,npcAbgang:'läuft davon'});clog(`${e.name} hat ${T.wen} dabei.`)}
function npcTierZug(c,s){const T=NPC_TIERART[s.npcTier],bef=s.npcBefehl===c.round;if(!T)return false;let nah=dHero(s)<=1;if(!nah){if(s.scRooted||s.heldBy)return false;const mv=Math.max(1,T.mv+(bef?2:0)-(s.cond.slowed||s.cond.chilled?1:0));if(!gMoveEnemyToward(s,mv,1))return false;nah=dHero(s)<=1;clog(`${s.name} ${nah?'ist bei dir':'kommt näher'}.`);if(!nah||!bef)return true}
 npcSchlag(c,s,{name:s.npcTier==='falke'?'Sturzflug':'Biss',dice:s.dmg,plus:bef?[1,4]:null,nach:npcProz(T.p+(bef?20:0))?T.nach:undefined});return true}
/* Sandgrubenstar: Jeder Treffer lässt die Menge toben. */
function npcEigenNach(c,e,got){const v=npcV(e),z=npcZ(e);if(v?.jubel&&got>0&&(z.jubel||0)<v.jubel){z.jubel=(z.jubel||0)+1;clog(`Die Menge jubelt: ${e.name} hat +${z.jubel} Schaden.`)}}
