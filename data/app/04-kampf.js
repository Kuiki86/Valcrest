/* ============ Taktisches 5×5-Raster ============ */
const GN=5,GTER={deckung:['Deckung','Blockiert den Weg · +2 RK gegen Fernangriffe, wenn du daneben stehst'],fass:['Fass','Explodiert bei Feuer oder Beschuss · Feuerschaden ringsum'],wasser:['Wasser','Kostet doppelte Bewegung · wer darin steht, ist nass']};
/* Arena dimensions (Vertical Warfare B): stored per combat as c.g.aw/c.g.ah; missing = 5x5 (old saves). Contract: data/combat-arena-geometry.js */
const gDims=()=>{const g=S?.combat?.g,A=globalThis.ValcrestArenaGeometry;if(!A)return{width:GN,height:GN,id:GN+'x'+GN};try{return A.dims(g&&g.aw?{width:g.aw,height:g.ah}:null)}catch(e){return A.LEGACY}},gW=()=>gDims().width,gH=()=>gDims().height;
/* Format choice: everything stays 5x5 until regression C and approval. Tests may force a format. */
/* Format choice (author decision 08.12.2026): 8x8 only for large outdoor places by location profile, everything else 5x5. Tests may force a format. */
const C2B=()=>globalThis.ValcrestCombatBalance,C2_LARGE_OUTDOOR=new Set(globalThis.ValcrestCombatBalance?.arena.largeOutdoorProfiles||['market','arena','forest','garden','farm','cemetery']);
function gCombatPlace(){const scene=String(S.scene?.ort||'').trim();if(!scene)return null;const known=globalThis.ValcrestLocationContext?.select({district:S.loc,state:S.locationKnowledge,mature:S.mature===true,text:scene,house:H().origin==='novize'&&S.acad?S.acad.house:null})||[];return known.find(p=>!p.blocked&&(p.id===scene||p.n===scene))||null}
const gArenaFormat=(c)=>{const A=globalThis.ValcrestArenaGeometry,f=globalThis.VC_C2_FORCE_ARENA;if(!A)return{width:GN,height:GN};if(f){try{return A.dims(f)}catch(e){}}if(!c||c.duel||c.rc11Vision||U.sim||!C2B()?.arena.largeArenasEnabled)return A.LEGACY;const place=gCombatPlace(),profile=place&&globalThis.ValcrestEnvironment?.overrides?.[place.id];const many=((c.en||[]).filter(e=>e&&e.hp>0).length)>=(C2B()?.arena.largeMinEnemies||3);return C2_LARGE_OUTDOOR.has(profile)&&many?A.dims(C2B()?.arena.largeFormat||{width:7,height:7}):A.LEGACY};
const gk=(x,y)=>x+','+y,inG=(x,y)=>x>=0&&y>=0&&x<gW()&&y<gH();
const eCells=e=>{const z=e.sz||1,o=[];for(let i=0;i<z;i++)for(let j=0;j<z;j++)o.push([e.x+i,e.y+j]);return o};
const cheb=(a,b,x,y)=>Math.max(Math.abs(a-x),Math.abs(b-y));
const gDistP=(x,y,e)=>Math.min(...eCells(e).map(([a,b])=>cheb(a,b,x,y)));
const dHero=e=>{const g=C().g;return g&&e.x!=null?gDistP(g.h[0],g.h[1],e):1};
const gTer=(x,y)=>((C().g||{}).t||{})[gk(x,y)]||null;
function gUnitAt(x,y,skip){const c=C();if(c.g.h[0]===x&&c.g.h[1]===y&&skip!=='hero')return'hero';if(c.g.cp&&c.g.cp[0]===x&&c.g.cp[1]===y&&skip!=='cp')return'cp';{const al=allyAll(c).find(q=>q!==skip&&q.x===x&&q.y===y);if(al)return al}return c.en.find(e=>e.hp>0&&e!==skip&&e.x!=null&&eCells(e).some(([a,b])=>a===x&&b===y))||null}
function gFree(x,y,skip){if(!inG(x,y))return false;const t=gTer(x,y);if(t==='deckung'||t==='fass')return false;return !gUnitAt(x,y,skip)}
function gFreeFor(e,x,y){for(let i=0;i<(e.sz||1);i++)for(let j=0;j<(e.sz||1);j++)if(!gFree(x+i,y+j,e))return false;return true}
/* ============ Andockpunkte der Kampfengine ============
   Zaubermodule (data/app/04a–04c) melden sich hier an; die Engine ruft sie an
   festen Punkten auf, in der Reihenfolge der Andockliste am Ende von 04c:
   combatStart (Kampf beginnt), heroTurnBegin (Heldenzug beginnt), roundStart
   (neue Runde: Wirkungen laufen ab), enemyPhaseStart (Gegnerphase beginnt:
   Verbündete handeln), enemyTurnStart (ein Gegner beginnt seinen Zug; ein
   Handler gibt true zurück, wenn der Zug dort endet). */
const COMBAT_HOOKS={combatStart:[],heroTurnBegin:[],roundStart:[],enemyPhaseStart:[],enemyTurnStart:[]};
function combatOn(point,fn){COMBAT_HOOKS[point].push(fn)}
function combatRun(point,...a){for(const f of COMBAT_HOOKS[point])f(...a)}
function combatEnemyTurnStart(c,e){for(const f of COMBAT_HOOKS.enemyTurnStart)if(f(c,e)||e.hp<=0)return true;return false}
/* ============ Kampfverbündete: ein Akteur-Modell für die Heldenseite ============
   Beschworene Wesen und Konstrukte sind Kampfteilnehmer der Engine wie Gegner
   (c.allies): Position, LP (null = nicht angreifbar), RK, Zustände. Belegung
   (gUnitAt), Zielwahl der Gegner, Treffer, Schaden, Zustände, Kombinationen
   (elementCombo, dieselbe Funktion wie bei Gegnern), Umweltgefahren und der
   Zustandsablauf (wie im Gegnerzug) laufen hier. Zaubermodule melden über
   ALLY_KINDS nur, was ihr Akteur tut und welche Sonderregeln er hat. */
const ALLY_KINDS={};
const allyAlive=a=>!!a&&(a.hp==null||a.hp>0);
function allyMigrate(c){
 // Kämpfe, die vor dem Akteur-Modell gespeichert wurden (Entscheidung 52: alte Stände laden weiter).
 for(const [kind,key] of [['construct','scConstruct'],['summon','scSummon']]){const k=c?.[key];if(!k?.units)continue;
  const u=k.units[0];delete k.units;if(!u||(u.hp!=null&&u.hp<=0))continue;
  c.allySeq=(c.allySeq||0)+1;const a={id:'ally'+c.allySeq,kind,name:k.label??k.name,sz:1,x:u.x,y:u.y,hp:u.hp??null,max:u.max??null,ac:u.ac??10,atk:u.atk??0,movement:u.movement??null,cond:u.cond??{}};(c.allies??=[]).push(a);k.allyId=a.id;
  const flag=kind==='construct'?'scHeld':'scWeb';for(const e of c.en??[]){if(e[flag]&&(kind!=='construct'||u.grip===e.id)){e.heldBy=a.id;e.heldKind=kind==='construct'?'grip':'web'}delete e[flag]}}}
function allyAll(c=C()){if(!c)return [];if(c.scConstruct?.units||c.scSummon?.units)allyMigrate(c);return (c.allies||[]).filter(allyAlive)}
const allyById=(c,id)=>allyAll(c).find(a=>a.id===id)??null;
const allyAt=(c,x,y)=>allyAll(c).find(a=>a.x===x&&a.y===y)??null;
const allyAdj=(a,t)=>Math.max(Math.abs(a.x-t.x),Math.abs(a.y-t.y))<=Math.max(1,t.sz||1);
const allyRule=(a,k)=>ALLY_KINDS[a?.kind]?.[k];
function allyAdd(c,a){c.allies=allyAll(c);c.allySeq=(c.allySeq||0)+1;const x={id:'ally'+c.allySeq,sz:1,cond:{},...a};c.allies.push(x);return x}
function allyRemove(c,a){if(!a)return;c.allies=(c.allies||[]).filter(x=>x!==a);for(const e of c.en??[])if(e.heldBy===a.id){delete e.heldBy;delete e.heldKind}}
// Whom an enemy attacks besides the hero: the ally that holds it, or an ally
// next to it when it cannot reach the hero and finds no way forward.
function allyTargetFor(e,blocked=false){const c=C();if(e.ranged&&!e.heldBy)return null;for(const a of allyAll(c)){if(a.hp==null||!allyAdj(a,e))continue;const ok=allyRule(a,'targetable');if(ok&&!ok(c,a,e))continue;if(e.heldBy===a.id)return a;if(blocked&&!e.ranged&&dHero(e)>1)return a}return null}
function allyCond(c,a,k,n){if(!allyAlive(a)||a.hp==null)return false;if(allyRule(a,'immune')?.(c,a,k)){clog(`${a.name} ist immun gegen ${COND[k]??k}.`);return false}{const p=typeof spellcraftAuraResist==='function'?spellcraftAuraResist(k,a):0;if(p&&Math.random()*100<p){clog(`${a.name} widersteht: ${COND[k]??k}.`);return false}}a.cond??={};spellcraftEnemyWrite(a,k,'max',n);clog(`${a.name}: ${COND[k]??k}.`);return true}
function allyLose(c,a,n,txt){a.hp-=n;clog(`${txt} (${Math.max(0,a.hp)}/${a.max}).`);if(a.hp<=0){allyDown(c,a);return false}return true}
function allyHurt(c,a,n,el,src={}){if(a.hp==null)return true;a.cond??={};const mod=allyRule(a,'hurt');if(mod)n=mod(c,a,n,el,src);
 const r=elementCombo(a,el,n,{wucht:src.wucht,side:()=>allyAll(c).filter(x=>x.hp!=null),burn:f=>allyCond(c,f,'burning',2),stun:()=>allyCond(c,a,'stunned',1)});
 n=Math.max(1,Math.round(r.x));return allyLose(c,a,n,`${src.name??'Schaden'} trifft ${a.name}: ${n} ${EL[el]?.[0]??''}-Schaden${r.notes.length?' – '+r.notes.join(', '):''}`)}
function allyDown(c,a){const msg=allyRule(a,'down')?.(c,a);clog(msg??`${a.name} fällt und vergeht.`);allyRemove(c,a)}
// An enemy's melee or ranged attack on an ally: the same roll, damage and condition chances as against the hero.
function allyAttacked(c,e,a,roll){if(typeof blickFolge==='function')blickBinde(c,e,a);if(roll!==20&&(roll===1||roll+(e.atk||0)-(typeof spellcraftAuraMalus==='function'?spellcraftAuraMalus(e)+spellcraftAuraOn('schild',a.x,a.y):0)<a.ac)){clog(`${e.name} verfehlt ${a.name}.`);return}
 const el=spellcraftEnemyAttackElement(e)||'phys';let n=Math.max(1,(e.dmg?dice(e.dmg[0],e.dmg[1]):3)+(e.db||0)),wucht=false;if(e.tier==='elite'&&Math.random()<.25){n=Math.round(n*1.5);wucht=true}
 if(typeof spellcraftAuraRetaliate==='function')spellcraftAuraRetaliate(e,a);
 if(!allyHurt(c,a,n,el,{name:e.name,wucht,weapon:el==='phys'}))return;if(el==='phys'&&allyRule(a,'noWeaponConditions'))return;
 if(wucht)allyCond(c,a,'stunned',1);if(e.sig==='giftzahn'&&Math.random()<.4)allyCond(c,a,'poisoned',2);
 const ec=ELCOND[el];if(ec&&Math.random()<ec[1]*.6)allyCond(c,a,ec[0],ec[0]==='stunned'?1:2)}
// Hazard fields under an ally (same exposure as hero and enemies).
function allyExposure(c,a){const ar=c?.g?.combat2,b=globalThis.ValcrestCombatHazards;if(a.hp==null||!ar||!b?.exposure)return;
 for(const z of b.exposure(ar,[{x:a.x,y:a.y}])){if(!allyAlive(a))return;if(z.damage&&!allyHurt(c,a,z.damage,z.element||'phys',{name:'Umweltgefahr'}))return;const st=z.status==='shocked'?'stunned':z.status;if(st&&COND[st])allyCond(c,a,st,1)}}
// The condition phase of an ally's turn, in the same order and with the same rules as an enemy's turn.
function allyConditionPhase(c,a){const out={skip:false,blind:false,slow:false};if(a.hp==null)return out;a.cond??={};
 for(const k of(a._dec||[])){if(!(k in a.cond)||k==='frozen'||k==='stunned'||k==='diseased')continue;spellcraftEnemyWrite(a,k,'tick',1)}
 for(const k of['burning','poisoned','bleeding'])if(a.cond[k]&&!allyLose(c,a,dice(1,k==='burning'?6:4),`${a.name} leidet unter ${COND[k]}`))return {skip:true};
 allyExposure(c,a);if(!allyAlive(a))return {skip:true};
 a._dec=Object.keys(a.cond).filter(k=>k!=='frozen'&&k!=='stunned'&&k!=='diseased');
 const prot=!!a.cprot;a.cprot=0;
 if(a.cond.frozen||a.cond.stunned){clog(`${a.name} ist ${a.cond.frozen?'gefroren':'betäubt'} und setzt aus.`);spellcraftEnemyWrite(a,'frozen','clear');spellcraftEnemyWrite(a,'stunned','clear');a.cprot=1;return {skip:true}}
 if(a.cond.feared&&!prot&&Math.random()<.5){clog(`${a.name} weicht verängstigt zurück.`);a.cprot=1;return {skip:true}}
 if(a.cond.madness&&!prot&&Math.random()<.35){a.cprot=1;allyLose(c,a,dice(1,6),`${a.name} verletzt sich im Wahn selbst`);return {skip:true}}
 if(a.cond.bleeding&&!allyLose(c,a,1,`${a.name} blutet bei der Bewegung`))return {skip:true};
 out.blind=!!a.cond.blinded;out.slow=!!(a.cond.slowed||a.cond.chilled);return out}
// Status line of each ally (HP, conditions, the spell's own state).
function allyStatus(c){return allyAll(c).filter(a=>a.kind!=='barrier').map(a=>{if(a.kind==='tier'){const q=Object.keys(a.cond||{}),s=tier();return `${a.name} ${Math.max(0,a.hp)}/${a.max} LP${s?' · '+TIE.BEFEHLE[s.befehl]:''}${q.length?' · '+q.map(x=>COND[x]??x).join(', '):''}`}const k0=a.kind==='summon'?c.scSummon:c.scConstruct,k=k0?.second?.allyId===a.id?{...k0.second,cmd:k0.cmd,remaining:k0.remaining}:k0,q=Object.keys(a.cond||{});return (a.kind==='summon'?a.name:(k?.name??a.name))+(a.hp!=null?' '+Math.max(0,a.hp)+'/'+a.max+' LP':'')+(a.kind==='summon'&&k?' · '+SPELLCRAFT_SUMMON_CMDS[k.cmd]:'')+(k?.decoys?' · '+k.decoys+' Trug':'')+(q.length?' · '+q.map(x=>COND[x]??x).join(', '):'')+(k?' ('+k.remaining+' R.)':'')})}
// What the field shows of each ally (snapshot for the played-back turn). Barriers are drawn as a field.
function allyFigures(c){return allyAll(c).filter(a=>a.kind!=='barrier'&&Number.isInteger(a.x)&&Number.isInteger(a.y)).map(a=>({id:a.id,kind:a.kind,name:a.name,x:a.x,y:a.y,hp:a.hp??null,max:a.max??null,art:a.kind==='tier'?a.art:a.kind==='summon'?(c.scSummon?.second?.allyId===a.id?c.scSummon.second:c.scSummon)?.key??null:c.scConstruct?.base??null}))}
// All allies act at the end of the hero's turn (before the enemies).
function alliesAct(c){for(const a of allyAll(c)){if(!c.g||!allyAlive(a))continue;const st=allyConditionPhase(c,a);if(st.skip||!allyAlive(a))continue;if(a.npcTrapProne&&!a.scRooted){delete a.npcTrapProne;a.npcTrapStoodRound=c.round;}allyRule(a,'act')?.(c,a,st)}}
// An enemy held by an ally: escape attempt at its turn (rule of the holding ally).
function allyHeldTurn(c,e){if(!e.heldBy)return;const a=allyById(c,e.heldBy);if(!a){delete e.heldBy;delete e.heldKind;return}allyRule(a,'heldTurn')?.(c,a,e)}
// Element combinations: one rule set for enemies and allies (formerly inline in hitEnemy).
function elementCombo(t,el,x,o={}){const notes=[],B=o.bonus||(()=>0);
 if(el==='blitz'&&t.cond.wet){x*=1.5*(1+B('nassblitz'));const applied=o.stun?o.stun():true;spellcraftEnemyWrite(t,'wet','clear');notes.push(applied?'Nass + Blitz: betäubt':'Nass + Blitz: Kontrollschutz')}
 if((el==='erde'||o.wucht)&&t.cond.frozen){x*=2*(1+B('shatter'));spellcraftEnemyWrite(t,"frozen",'clear');notes.push('zerschmettert')}
 let spread=0;if(el==='wind'&&t.cond.burning){x*=1+B('windfeuer');const side=o.side();spread=side.filter(f=>f!==t&&!f.cond.burning).length;for(const f of side)o.burn(f);notes.push('Wind facht das Feuer an')}
 if(el==='blut'&&t.cond.cursed){const l=Math.ceil(x*.5*(1+B('blutfluch')));o.heal?.(l);notes.push('Fluch + Blut: +'+l+' LP')}
 if(el==='feuer'&&t.cond.frozen){spellcraftEnemyWrite(t,"frozen",'clear');notes.push('taut auf')}
 return {x,notes,spread}}
function gPlaceEnemy(e,rows){const c=C(),z=e.sz||1;const cand=[];const W=gW(),Hh=gH();/* Multi-field units need even ground (elevation rule). */const EV=globalThis.ValcrestElevation,even=(x,y)=>z===1||!c?.g?.z||!EV||EV.footprint(c.g,x,y,z)!==null;for(const y of rows)for(let x=0;x<=W-z;x++)if(y<=Hh-z&&gFreeFor(e,x,y)&&even(x,y))cand.push([x,y]);if(!cand.length)for(let y=0;y<=Hh-z;y++)for(let x=0;x<=W-z;x++)if(gFreeFor(e,x,y)&&even(x,y))cand.push([x,y]);const pc=cand.sort((a,b)=>Math.abs(a[0]+z/2-2.5)-Math.abs(b[0]+z/2-2.5)+(Math.random()-.5)*1.6)[0]||[0,0];e.x=pc[0];e.y=pc[1]}
function gCombat2WorldMinute(){return Number.isFinite(S.day)&&Number.isFinite(S.min)?Math.max(0,S.day*1440+S.min):undefined;}
function gCombat2EnemyHighlight(c,e,result,mode,element,ability,target='Held'){if(!e)return;if(typeof spellcraftSignalPulse==='function'&&((result==='enemyHeal'&&ability==='Heilzauber')||(result==='reinforce'&&ability==='Beschwörung')))spellcraftSignalPulse(c,'enemy:'+e.id,[e.x,e.y]);gCombat2ActionHighlight(c,{kind:'enemy',name:e.name,element:element||e.el||'phys',target,result,mode:mode||(e.ranged?'ranged':'melee'),ability});}
function gCombat2ArtifactHighlight(c,name,result,target='Held',element='',ability=''){gCombat2ActionHighlight(c,{kind:'artifact',name,result,target,element,ability});}
function gCombat2ActionHighlight(c,event){if(!c||U.sim)return;if(event?.kind==='spell'&&event.result!=='sound'&&typeof spellcraftSignalPulse==='function')spellcraftSignalPulse(c,'hero',c.g?.h);const N=globalThis.ValcrestCombatNarration;if(N?.actionHighlights)c.combat2ActionHighlights=N.actionHighlights(c.combat2ActionHighlights,{...event,round:Number.isInteger(c.round)?c.round:undefined,at:c.combat2Narration?.ledger?.next??1});}
/* DM rule bundle: only glossary lines relevant to this combat (data/combat-dm-rules.js). */
function gCombat2RuleDigestFor(c,actions,environment=[]){const D=globalThis.ValcrestCombatDMRules;if(!D?.keywords)return null;try{const g=c?.g,arena=g?.combat2||null,E=globalThis.ValcrestEnvironment,dark=c?.lighting?.dark===true;
 const atm=globalThis.ValcrestCombatAtmosphere?.select({district:arena?.district||S.loc,locationId:arena?.locationId,dark});const live=(arena?.objects||[]).filter(o=>o&&o.hp!==0&&!['destroyed','ash','broken'].includes(o.state)&&o.hidden!==true);
 const wk=arena?.weather?.weather,weather=wk?(typeof WX!=='undefined'&&WX[wk]?.[0])||wk:null;
 const names={hero:'Held'};for(const e of c?.en||[])if(e?.id&&e.name)names[e.id]=e.name;for(const e of environment||[])if(e?.o&&E?.objects?.[e.o]?.name)names[e.o]=E.objects[e.o].name;
 const sequence=D.sequence?D.sequence({actions,environment,names}):'';
 return 'actions: [Art, Name, Element, Ziel, Ergebnis, Angriffsmodus, optional Spezialfähigkeit]; environment: k=Ereigniscode, o=Objekt, p=Feld, st=Zustand, t=Ziel, s=Status. '+D.keywords({ground:atm?.ground||null,objects:live.map(o=>E?.objects?.[o.objectId]?.name).filter(Boolean),dark,weather,height:g?.z&&Object.keys(g.z).length?(Object.values(globalThis.ValcrestHeightProfiles?.LAYOUTS||{}).flat().find(l=>l.id===g.hp)?.name||true):false,sequence})}catch(e){return null}}
function gCombat2RuleDigest(a){const fallback='actions: [Art, Name, Element, Ziel, Ergebnis, Angriffsmodus, optional Spezialfähigkeit]; environment: k=Ereigniscode, o=Objekt, p=Feld, st=Zustand, t=Ziel, s=Status';const r=a?.combatFinale?.rules;return typeof r==='string'&&r?r.slice(0,1500):fallback}
function gCombat2Finale(c){const N=globalThis.ValcrestCombatNarration;const id=c?(c.combat2FinaleId||(c.combat2FinaleId=rid())):rid();const actions=N?.selectActions?.(c?.combat2ActionHighlights,12)||[];const environment=N?.finale?.(c?.combat2Narration?.ledger)||[];return {id,environment,actions,rules:gCombat2RuleDigestFor(c,actions,environment)||undefined};}
function gCombat2Remember(c){if(!c||U.sim||c.duel||c.rc11Vision||!c.g?.combat2)return;if(typeof spellcraftWardReconcile==='function')spellcraftWardReconcile(c,true);const P=globalThis.ValcrestEnvironmentPersistence;if(!P)return;try{const a=c.g.combat2;if(a.persistenceConflict)return;S.combatEnvironment=P.store(S.combatEnvironment,a,gCombat2WorldMinute());}catch(e){console.warn("Combat2 persistence fallback",e);}}
function gInit(c,near){const t={};const env=c.env||[];const want=[];for(const x of env){const n=(x.n||'').toLowerCase();want.push(/fass|öl|pulver|lampe|fackel/.test(n)?'fass':/wasser|pfütze|brunnen|regen|eis|sumpf/.test(n)?'wasser':'deckung')}
 const byLoc={hafen:['wasser','fass','wasser'],gosse:['fass','deckung','wasser'],tiefe:['wasser','deckung','wasser'],kronhuegel:['deckung','deckung'],arkanum:['deckung','fass'],messing:['fass','deckung','fass'],hain:['deckung','wasser','deckung'],tempel:['deckung','deckung']}[S.loc]||['deckung','fass','wasser'];
 for(const w of byLoc)if(want.length<3)want.push(w);
 const fmt=gArenaFormat(c),AW=fmt.width,AH=fmt.height,HS=globalThis.ValcrestArenaGeometry?globalThis.ValcrestArenaGeometry.heroStart(fmt):[2,4];
 c.g={h:HS.slice(),t:{}};if(AW!==5||AH!==5){c.g.aw=AW;c.g.ah=AH}/* Height profile of the place (author 08.12.2026: Hafen, Hof, Markt, Gosse, Messingviertel; 5x5 only). */const HPM=globalThis.ValcrestHeightProfiles,hPlace=HPM&&AW===5&&AH===5&&!c.rc11Vision?gCombatPlace():null,hProf=HPM&&AW===5&&AH===5&&!c.rc11Vision?HPM.pick({district:S.loc,placeName:hPlace?.n||'',profile:globalThis.ValcrestEnvironment?.overrides?.[hPlace?.id]||null}):null;if(hProf){c.g.z=hProf.z;c.g.links=hProf.links;c.g.hp=hProf.id;c.g.hm=hProf.material;c.g.hl=hProf.ladder}const hEnds=hProf?HPM.endpoints(hProf):new Set();/* Legacy terrain wishes become typed Combat 2 objects in the arena adapter; c.g.t is only a projection of arena.objects. */const legacyT={};for(const w of want.slice(0,4)){for(let k=0;k<20;k++){const x=rnd(AW),y=1+rnd(AH-2);if(!legacyT[gk(x,y)]&&!hEnds.has(gk(x,y))&&!(x===HS[0]&&y===HS[1])&&!(cheb(x,y,HS[0],HS[1])<=1&&w!=='wasser')){legacyT[gk(x,y)]=w;break}}}c.g.t={...legacyT};
 if(COMP()){c.g.cp=[HS[0]-1,HS[1]]}
 const legacy=AW===5&&AH===5,hy=HS[1],ER=C2B()?.arena.enemyRows||{melee:[3,4],meleeFar:[4,5],ranged:[5,6]},rel=r=>r.map(d=>Math.max(0,hy-d)),rowsFar=legacy?[0,1]:rel(ER.meleeFar),rowsNear=legacy?[2,1]:rel(ER.melee),rowsRanged=legacy?[0]:rel(ER.ranged);
 for(const e of c.en){if(e.tier==='boss')e.sz=2;const lurk=hProf&&(e.sz||1)===1&&(e.ranged||/meuchl|assassin/i.test(e.name||''))?hProf.lurk.find(([x,y])=>gFreeFor(e,x,y)):null;if(lurk){e.x=lurk[0];e.y=lurk[1];continue}gPlaceEnemy(e,e.ranged?rowsRanged:(near?rowsNear:rowsFar))}
 try{const adapter=globalThis.ValcrestArenaAdapter;if(adapter){const place=gCombatPlace();let arena=adapter.build({grid:c.g,legacy:legacyT,enemies:c.en,size:gW(),district:S.loc,locationId:place?.id});const P=globalThis.ValcrestEnvironmentPersistence;if(P&&!U.sim&&!c.duel&&!c.rc11Vision&&place?.id&&Object.hasOwn(S.combatEnvironment||{},place.id)&&(S.combatEnvironment[place.id]?.size??5)===gW()){const maintained=P.maintainedSite(place,S.loc);const repaired=P.repair(S.combatEnvironment,place.id,gCombat2WorldMinute(),{maintained});const plan=P.planEncounter(repaired,arena,{hero:c.g.h,companion:c.g.cp,enemies:c.en});if(!plan)arena.persistenceConflict=true;else{S.combatEnvironment=repaired;arena=plan.arena;for(const pos of plan.positions){c.en[pos.index].x=pos.x;c.en[pos.index].y=pos.y;}}}const W=globalThis.ValcrestCombatWeather;if(W){const weather=W.select({district:S.loc,locationId:place?.id,weather:S.wx});arena=W.apply({...arena,weather},weather);}c.g.combat2=arena;c.g.t=arena.terrain;}}catch(e){console.warn("Combat2 arena fallback",e)}
 /* Safety net: if objects cut off a part of the field (e.g. a crate on a staircase), this fight stays flat. */
 /* Bosses (2x2) need even ground; if the layout has none in reach of the enemy rows, the fight stays flat. */
 const uneven=hProf?c.en.filter(e=>(e.sz||1)>1&&globalThis.ValcrestElevation?.footprint(c.g,e.x,e.y,e.sz)===null):[];
 if(hProf&&(uneven.length||!HPM.reachable(c.g,c.g.h,{blocked:(x,y)=>['deckung','fass'].includes(gTer(x,y))}))){delete c.g.z;delete c.g.links;delete c.g.hp;delete c.g.hm;delete c.g.hl;for(const e of uneven)gPlaceEnemy(e,near?rowsNear:rowsFar)}
 /* Gossenhäuser (author 08.12.2026): optional fixed scenery in Gosse arenas, see combat-gosse-houses.js. */
 {const GHS=globalThis.ValcrestGosseHouses,EVh=globalThis.ValcrestElevation,ar=c.g.combat2;if(GHS&&EVh&&HPM&&ar&&S.loc==='gosse'&&AW===5&&AH===5&&!c.rc11Vision&&!c.duel){const taken=new Set(),K=(x,y)=>x+','+y;for(const o of ar.objects||[])taken.add(K(o.x,o.y));if(c.g.z){for(const k of hEnds)taken.add(k);for(const p of hProf?.lurk||[])taken.add(K(p[0],p[1]))}taken.add(K(c.g.h[0],c.g.h[1]));if(c.g.cp)taken.add(K(c.g.cp[0],c.g.cp[1]));for(const e of c.en)for(let dx=0;dx<(e.sz||1);dx++)for(let dy=0;dy<(e.sz||1);dy++)taken.add(K(e.x+dx,e.y+dy));
  const add=GHS.place({taken,level:(x,y)=>EVh.level(c.g,x,y),reachable:extra=>HPM.reachable(c.g,c.g.h,{blocked:(x,y)=>extra.has(K(x,y))||['deckung','fass'].includes(c.g.t?.[K(x,y)])})});
  if(add){ar.objects.push(...add);ar.terrain=globalThis.ValcrestEnvironment.terrain(ar.objects);c.g.t=ar.terrain}}}}
function gMigrateLegacyGrid(c){const A=globalThis.ValcrestArenaAdapter,EN=globalThis.ValcrestEnvironment;if(c?.g?.combat2&&EN&&c.g.combat2.objects?.some(o=>!Object.hasOwn(EN.objects,o.objectId))){c.g.combat2.objects=c.g.combat2.objects.filter(o=>Object.hasOwn(EN.objects,o.objectId));c.g.combat2.terrain=EN.terrain(c.g.combat2.objects);c.g.t=c.g.combat2.terrain}if(!c?.g||c.g.combat2||!A)return;try{const arena=A.build({grid:c.g,legacy:c.g.t||{},enemies:c.en,size:gW(),district:S.loc,limit:0});c.g.combat2=arena;c.g.t=arena.terrain}catch(e){console.warn('Combat2 legacy migration',e)}}
function gEnsure(){const c=C();if(!c)return;if(!c.g)gInit(c,false);else gMigrateLegacyGrid(c);tierKommt(c);for(const e of c.en)if(e.x==null&&e.hp>0){if(e.tier==='boss'&&!e.sz)e.sz=2;gPlaceEnemy(e,gW()===5&&gH()===5?[0,1]:(C2B()?.arena.enemyRows.late||[5,6]).map(d=>Math.max(0,gH()-1-d)))}}
function gNb(x,y){const o=[];for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)if((dx||dy)&&inG(x+dx,y+dy))o.push([x+dx,y+dy]);return o}
function gCombat2MoveCost(x,y,sz=1){const a=C()?.g?.combat2,b=globalThis.ValcrestCombatHazards;let cost=1;for(let dx=0;dx<sz;dx++)for(let dy=0;dy<sz;dy++){const px=x+dx,py=y+dy;cost=Math.max(cost,(gTer(px,py)==='wasser'?2:1)+(a&&b?b.movement(a,px,py):0));}return cost;}
/* Elevation (data/combat-elevation.js): only active when the grid has heights (c.g.z); otherwise identical to before. */
// Decision 65: a flying form ignores terrain costs, heights and obstacles on the
// way; it still cannot pass units and lands only on a free field.
function gReachFlying(fx,fy,mp,skip){const seen={[gk(fx,fy)]:0},best={},q=[[fx,fy]];while(q.length){const[x,y]=q.shift(),d=seen[gk(x,y)];if(d>=mp)continue;for(const[a,b]of gNb(x,y)){if(seen[gk(a,b)]!=null||gUnitAt(a,b,skip))continue;seen[gk(a,b)]=d+1;q.push([a,b]);if(gFree(a,b,skip))best[gk(a,b)]=d+1}}return best}
function gStepCost(from,to,sz=1){const base=gCombat2MoveCost(to[0],to[1],sz),EV=globalThis.ValcrestElevation,g=C()?.g;if(!EV||!g?.z)return{cost:base,ends:false};const st=EV.step(g,from,to,sz);return st?{cost:base+st.extra,ends:st.ends}:null}
/* Large-arena zoom (narrow screens): board scaled inside a scroll viewport. Native touch scrolling never fires a tap, so panning cannot trigger moves. */
function gZoomOn(GD){if(GD.width===5&&GD.height===5)return false;const z=globalThis.ValcrestCombatBalance?.arena.zoom||{scale:1.6,maxViewport:900};if(U.c2Zoom===false)return false;if(U.c2Zoom===true)return true;return (typeof innerWidth==='number'?innerWidth:1280)<=z.maxViewport}
function gZoomSync(){const sc=document.querySelector('.gb-scroll');if(!sc)return;const c=S?.combat;if(!c)return;const id=c.combat2FinaleId||c.round+':'+(c.g?.h||'');const keep=U.c2ZoomPos&&U.c2ZoomPos.c===c;if(keep){sc.scrollLeft=U.c2ZoomPos.x;sc.scrollTop=U.c2ZoomPos.y}const hero=document.getElementById('btHero');if(hero){const r=hero.getBoundingClientRect(),v=sc.getBoundingClientRect(),m=24;if(!keep||r.left<v.left+m||r.right>v.right-m||r.top<v.top+m||r.bottom>v.bottom-m){sc.scrollLeft+=r.left+r.width/2-(v.left+v.width/2);sc.scrollTop+=r.top+r.height/2-(v.top+v.height/2)}}U.c2ZoomPos={c,x:sc.scrollLeft,y:sc.scrollTop};sc.onscroll=()=>{U.c2ZoomPos={c,x:sc.scrollLeft,y:sc.scrollTop}}}
/* AI: a ranged enemy without high ground climbs to a reachable higher field (balance: aiHighGroundSearch movement points) that keeps distance and line of sight to the hero. Only active on grids with heights. */
function gRangedHighGround(e){const c=C(),EV=globalThis.ValcrestElevation;if(!c?.g?.z||!EV||!e.ranged||(e.sz||1)>1)return false;const budget=globalThis.ValcrestCombatBalance?.elevation.aiHighGroundSearch??2,lv0=EV.level(c.g,e.x,e.y),[hx,hy]=c.g.h;
 const paths={[gk(e.x,e.y)]:[]},best={[gk(e.x,e.y)]:0},q=[[e.x,e.y]];while(q.length){const [x,y]=q.shift();for(const [a,b] of gNb(x,y)){if(!gFreeFor(e,a,b))continue;const st=gStepCost([x,y],[a,b]);if(!st)continue;let cost=best[gk(x,y)]+st.cost;if(cost>budget)continue;if(st.ends)cost=budget;if(best[gk(a,b)]==null||cost<best[gk(a,b)]){best[gk(a,b)]=cost;if(paths)paths[gk(a,b)]=[...paths[gk(x,y)],[a,b]];q.push([a,b])}}}
 const cand=Object.keys(best).map(k=>k.split(',').map(Number)).filter(([x,y])=>EV.level(c.g,x,y)>lv0&&cheb(x,y,hx,hy)>1&&!(c.g.combat2&&gCombat2Line([x,y],[hx,hy])?.blocked)).sort((p,q)=>EV.level(c.g,q[0],q[1])-EV.level(c.g,p[0],p[1])||best[gk(...p)]-best[gk(...q)]||p[1]-q[1]||p[0]-q[0]);
 if(!cand.length)return false;for(const [x,y] of paths[gk(...cand[0])]){const from=[e.x,e.y];e.x=x;e.y=y;if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'hostile',from,[x,y],e.sz||1,e)}return true}
function gSpellCritRange(t){const g=C()?.g,EV=globalThis.ValcrestElevation;return g?.z&&EV?EV.spellCritRange(g,[g.h],eCells(t)):0}
function gLv(x,y){const EV=globalThis.ValcrestElevation,g=typeof S!=='undefined'&&S?C()?.g:null;return EV&&g?.z?EV.level(g,x,y):0}
function gHigh(from,to){const EV=globalThis.ValcrestElevation,g=C()?.g;return EV&&g?.z?EV.highGround(g,from,to):0}
function gCombat2Exposure(e=null){const c=C(),a=c?.g?.combat2,b=globalThis.ValcrestCombatHazards;if(!a||!b)return;const unit=e||H(),cells=(e?eCells(e):[c.g.h]).map(([x,y])=>({x,y}));for(const z of b.exposure(a,cells)){if(unit.hp<=0)break;let dealt=0;if(z.damage){if(!e)dealt=hurtHero(z.damage,z.element);else{let n=Math.max(0,Math.round(z.damage*elMult(z.element,e.el)*(1-Math.max(0,Math.min(100,e.res?.[z.element]||0))/100)));const absorbed=Math.min(e.shield||0,n);if(absorbed)e.shield-=absorbed;n-=absorbed;dealt=Math.min(e.hp,n);e.hp-=dealt;}clog((e?e.name:'Du')+' – Umweltgefahr '+({fire:'Feuer',electric:'Elektrizität',arcaneDischarge:'arkane Entladung',shards:'Glasscherben'}[z.type]||z.type)+': '+dealt+' Schaden.');}if(unit.hp<=0)break;const k=z.status==='shocked'?'stunned':z.status;if(!['burning','wet','stunned'].includes(k)||(z.damage&&!dealt))continue;if(e){if(!enemyControlAllowed(e,k))continue;spellcraftEnemyWrite(e,k,'max',1);}else if(!unit.hc?.[k])heroCond(k,1);}}
function gReach(fx,fy,mp,skip,paths){if(skip==='hero'&&C()?.schleich)return schleichWege(fx,fy,paths);if(paths)paths[gk(fx,fy)]=[];if(skip==='hero'&&typeof spellcraftFormFlying==='function'&&spellcraftFormFlying())return gReachFlying(fx,fy,mp,skip);const best={[gk(fx,fy)]:0},q=[[fx,fy]];while(q.length){const[x,y]=q.shift();for(const[a,b]of gNb(x,y)){if(!gFree(a,b,skip))continue;const st=gStepCost([x,y],[a,b]);if(!st)continue;let cost=best[gk(x,y)]+st.cost;if(cost>mp)continue;if(st.ends)cost=Math.max(cost,mp);if(best[gk(a,b)]==null||cost<best[gk(a,b)]){best[gk(a,b)]=cost;if(paths)paths[gk(a,b)]=[...paths[gk(x,y)],[a,b]];q.push([a,b])}}}delete best[gk(fx,fy)];return best}
function gMoveEnemyToward(e,mp){const c=C(),[hx,hy]=c.g.h;let moved=0;if(e.heldBy||e.scRooted)return 0;while(mp>0&&dHero(e)>1){let bestP=null,bc=0;const queue=[{x:e.x,y:e.y,cost:0,first:null}],costs=new Map([[gk(e.x,e.y),0]]);while(queue.length){queue.sort((a,b)=>a.cost-b.cost||a.y-b.y||a.x-b.x);const q=queue.shift();if(q.cost!==costs.get(gk(q.x,q.y)))continue;if(q.first&&gDistP(hx,hy,{x:q.x,y:q.y,sz:e.sz})<=1){bestP=q.first;const fs=gStepCost([e.x,e.y],bestP,e.sz||1);bc=fs?(fs.ends?mp:fs.cost):mp;break}for(const [a,b] of gNb(q.x,q.y)){if(!gFreeFor(e,a,b))continue;if(typeof spellcraftSceneAvoid==='function'&&spellcraftSceneAvoid(e,a,b))continue;const st=gStepCost([q.x,q.y],[a,b],e.sz||1);if(!st)continue;const cost=st.cost;if(!q.first&&cost>mp)continue;const total=q.cost+cost,k=gk(a,b);if(total>=(costs.get(k)??Infinity))continue;costs.set(k,total);queue.push({x:a,y:b,cost:total,first:q.first||[a,b]})}}if(!bestP)break;{const from=[e.x,e.y];e.x=bestP[0];e.y=bestP[1];if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'hostile',from,bestP,e.sz||1,e)}mp-=bc;moved++;if(dHero(e)<=1&&c.rc11SpearGuard){const it=S.inv.items.find(i=>i.uid===c.rc11SpearGuard&&i.placed&&i.def==='IX-F07');delete c.rc11SpearGuard;if(it&&H().hp>0){const m=M(),w=IT[it.def],sm=md(rc11EffectiveStat(H(),w.st)),roll=1+rnd(20);if(roll===20||(roll!==1&&roll+sm+prof()>=e.ac)){e2x(e,Math.max(1,Math.round((dice(...w.dice)+sm+(it.bonus?.dmg||0)+(m.wpn[it.uid]?.dmg||0))*1.1)),'phys','Sperrstellung');if(e.hp>0&&Math.random()<.25)gPush(e,1,'Sperrstellung');}else clog('Sperrstellung: Angriff verfehlt.');}break;}}return moved}
function gCombat2EnemyTactic(e){const c=C(),b=globalThis.ValcrestEnemyTactics;if(!c?.g?.combat2||!b||e.tier==='boss'||e.charging||e.mon||e.krampus||e.sh||c.levR>c.round)return false;const signal=e.scHearing?.round===c.round?e.scHearing:null;delete e.scHearing;const seen=!signal||gCombat2Line(e,c.g.h,'ranged')?.blocked!==true;let p;try{p=b.plan({arena:c.g.combat2,grid:c.g,enemies:c.en,enemy:e,heroHp:H().hp,dark:c.lighting?.dark===true,perception:signal,heroVisible:seen,legalMove:(x,y)=>gFreeFor(e,x,y)&&gCombat2MoveCost(x,y,e.sz||1)<=((e.cond.slowed||e.cond.chilled)?1:2)});}catch(err){console.warn("Combat2 enemy tactics",err);return false;}if(p?.type==='interact'){const prior=c.g.combat2.objects;c.g.combat2=p.state;c.g.t=p.state.terrain;clog(e.name+' nutzt die Umgebung.');gCombat2Log(p.events);if(typeof spellcraftWardInteract==='function')spellcraftWardInteract(c,'hostile',p.events,prior,e);return true;}if(p?.type==='move'){if(!gFreeFor(e,p.x,p.y))return false;{const from=[e.x,e.y];e.x=p.x;e.y=p.y;if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'hostile',from,[e.x,e.y],e.sz||1,e)}e.mvR=c.round;clog(e.name+(p.reason==='sound'?' untersucht ein Geräusch.':p.reason==='lighting'?' sucht eine günstigere Lichtposition.':' sucht eine freie Schusslinie.'));if(p.reason==='sound')gCombat2EnemyHighlight(c,e,'investigate','power',e.el,'Hörbares Schallsignal','Geräusch');return true;}return false;}
function gStepAway(e){const c=C(),[hx,hy]=c.g.h;let bestP=null,bd=dHero(e);for(const[a,b]of gNb(e.x,e.y)){if(!gFreeFor(e,a,b))continue;if(typeof spellcraftSceneAvoid==='function'&&spellcraftSceneAvoid(e,a,b))continue;const d=gDistP(hx,hy,{x:a,y:b,sz:e.sz});if(d>bd){bd=d;bestP=[a,b]}}if(bestP){{const from=[e.x,e.y];e.x=bestP[0];e.y=bestP[1];if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'hostile',from,bestP,e.sz||1,e)}return true}return false}
function gCombat2Reaction(element,cells){const c=C(),b=globalThis.ValcrestReactionBridge;if(!c?.g?.combat2||!b)return;try{const [x,y]=c.g.h,occupied=[{x,y},...(c.g.cp?[{x:c.g.cp[0],y:c.g.cp[1]}]:[]),...c.en.filter(e=>e.hp>0).flatMap(e=>eCells(e).map(([x,y])=>({x,y})))];const action={element,cells,origin:{x,y},occupied},r=b.react(c.g.combat2,action);spellcraftArenaCommit(c,r,action);gCombat2Log(r.events);}catch(e){if(spellcraftArenaInstalled())throw e;console.warn("Combat2 reaction",e)}}
function gCombat2Log(events){const c=C(),N=globalThis.ValcrestCombatNarration;if(!c||!N||!events.length)return;const b=c.combat2Narration||{ledger:N.create(),cursor:0};const ledger=N.append(b.ledger,Number.isInteger(c.round)?events.map(e=>Number.isInteger(e?.round)?e:{...e,round:c.round}):events);const route=N.route(ledger,{after:b.cursor});c.combat2Narration={ledger:{next:ledger.next,entries:ledger.entries.slice(-128)},cursor:route.cursor};for(const l of route.local)clog(l.text);}
function gCombat2Tick(){const c=C(),b=globalThis.ValcrestReactionBridge;if(!c?.g?.combat2||!b)return;spellcraftAdvancePreflight();try{const W=globalThis.ValcrestCombatWeather,a=c.g.combat2;const r=b.tick(W?W.drift(W.apply(a,a.weather),a.weather):a);spellcraftArenaCommit(c,r,null);gCombat2Log(r.events);}catch(e){if(spellcraftArenaInstalled())throw e;console.warn("Combat2 tick",e)}}
function gCombat2Line(from,to,mode='ranged'){const c=C(),a=c?.g?.combat2,T=globalThis.ValcrestTactical;if(!a||!T)return null;const visibility={lighting:globalThis.ValcrestCombatLighting?.calculate(a,{dark:c.lighting?.dark===true}),weather:a.weather,zones:a.zones,darkvision:!Array.isArray(from)&&from?.darkvision===true};const cells=u=>Array.isArray(u)?[u]:eCells(u);let best=null;for(const [x,y] of cells(from))for(const [tx,ty] of cells(to)){if(!inG(x,y)||!inG(tx,ty)||(x===tx&&y===ty))continue;const v=T.preview({attacker:{x,y},target:{x:tx,y:ty},objects:[...a.objects,...(globalThis.ValcrestCombatHazards?.sightObjects(a)||[]),...(typeof spellcraftSightObjects==='function'?spellcraftSightObjects(c):[])],tiles:c.g.z?a.tiles.map(t=>({...t,elevation:globalThis.ValcrestElevation?.level(c.g,t.x,t.y)||0})):a.tiles,mode,visibility});if(!best||(!v.blocked&&best.blocked)||v.blocked===best.blocked&&(v.attackPenalty??99)<(best.attackPenalty??99))best=v;}return best;}
function gCover(){const[hx,hy]=C().g.h;return gNb(hx,hy).some(([a,b])=>gTer(a,b)==='deckung')}
/* One cover rule for enemy ranged attacks: with a Combat 2 arena the line-of-sight preview decides (cover, concealment, height); without an arena the legacy rule applies (cover field next to the hero). Never both. */
function gLegacyCoverActive(){const c=C();return !!(c?.g&&!c.g.combat2&&gCover())}
function gCoverPenalty(e,line){if(line)return line.attackPenalty||0;return e?.ranged&&gLegacyCoverActive()?(globalThis.ValcrestCombatBalance?.legacy?.coverAC??2):0}
function gFlankHero(e){if(dHero(e)>1)return false;return alive().filter(o=>o!==e&&!o.ranged&&dHero(o)<=1).length>0}
function gFlankFoe(t){const c=C();if(!c.g.cp||!COMP())return false;return dHero(t)<=1&&gDistP(c.g.cp[0],c.g.cp[1],t)<=1}
function gWetTick(){const c=C();for(const e of alive())if(eCells(e).some(([a,b])=>gTer(a,b)==='wasser')&&!e.cond.wet&&!e.cond.frozen){spellcraftEnemyWrite(e,"wet",'set',2)}}
function rc11DuelCounter(e,landed=false){const c=C(),h=H(),rc=globalThis.VC_RC11;if(c?.spellcraftForm)return false;if(!c||!e||e.hp<=0||h.hp<=0||U.e2in||U.hexOn||U.inProc||e.ranged||dHero(e)>1||!rc?.activeArmor(S.inv.items,'B14'))return false;const w=weaponsInBag().find(i=>!IT[i.def].tags.some(t=>t==='Fernwaffe'||t==='Feuerwaffe'));if(!w)return false;const counterScale=rc.duelistPlan({active:true,legal:true,hit:!!landed,approvedHit:!!landed},()=>Math.random());if(!counterScale)return false;const d=IT[w.def],m=M(),wc=wclass(w.def),ml=wc?mast(wc):0,sm=d.st==='fin'?Math.max(md(h.st.GES),md(rc11EffectiveStat(h,'STR'))):md(rc11EffectiveStat(h,d.st||'STR')),n=1+rnd(20),crit=Math.max(15,(ml>=5?Math.max(18,m.crit-1):m.crit)-(m.wcCrit[wc]||0)),tot=n+sm+prof()+Math.floor(ml/2)-(h.exh||0)+(e.cond?.slowed?1:0)+(m.wcHit[wc]||0)+(c.g&&gFlankFoe(e)?2:0);if(n>=crit||(n!==1&&tot>=e.ac)){const old=U.e2in,scale=counterScale,wm=m.wpn[w.uid],el=wm?.el||itemEl(w)||'phys';let dmg=dice(d.dice[0]*(n>=crit?2:1),d.dice[1])+sm+Math.ceil(ml/2)+(w.bonus?.dmg||0)+(wm?.dmg||0)+(m.wcDmg[wc]||0)+Math.floor((h.level||0)/3)+m.wdmg+(m.rage?Math.floor((1-h.hp/maxHp())*4):0)+(c.buff&&c.buff.r>0?c.buff.dmg:0);if(h.origin==='gosse'&&d.st==='fin')dmg+=dice(Math.floor((h.level+3)/6),6);dmg*=1+(m.rc11Flags?.d06WeaponPct||0)/100;if(m.rc11C24?.category==='waffe'&&m.rc11C24.uids.includes(w.uid))dmg*=1.1;dmg*=1+rc.legendaryWeaponPct(w.def,{element:el,poisoned:!!e.cond?.poisoned,targetAC:e.ac,ownAC:AC(m),range:dHero(e)})/100;if(m.elDice[el])dmg+=dice(m.elDice[el],6);U.e2in=1;try{const before=e.hp;hitEnemy(e,Math.max(1,Math.floor(dmg*scale)),el,{src:'Meisterduellant: Konter',wucht:d.tags.includes('Wucht')});gCombat2ActionHighlight(c,{kind:'weapon',name:itemName(w),element:el,target:e.name,result:e.hp<=0?'defeated':e.hp<before?'counter':'blocked',ability:'Meisterduellant: Konter'});for(const [ge,gs,gm=1] of wm?.gems||[])if(e.hp>0)hitEnemy(e,Math.max(1,Math.floor(Math.round(dice(1,gs)*gm)*scale)),ge,{src:'Meisterduellant: Juwel'});for(const [ge,gs] of m.wEl||[])if(e.hp>0)hitEnemy(e,Math.max(1,Math.floor(dice(1,gs)*scale)),ge,{src:'Meisterduellant: Echo'});}finally{U.e2in=old;}}else{gCombat2ActionHighlight(c,{kind:'weapon',name:itemName(w),element:'phys',target:e.name,result:'miss',ability:'Meisterduellant: Konter'});clog('Meisterduellant: Konter verfehlt.');}return true;}
/* Ausweichen (decision 163): the last check after an enemy attack roll has already hit. One place for normal
   attacks and the announced boss power attack, so chance, log and dodge effects cannot drift apart. */
function heldWeichtAus(c,e,m,kraft){if(!m.dodge||Math.random()*100>=m.dodge)return false;
 cev({k:'weicht',id:e.id,seite:e.x!=null&&(e.x-e.y)-(c.g?.h?c.g.h[0]-c.g.h[1]:0)>0?-1:1});
 if(kraft){gCombat2EnemyHighlight(c,e,'dodge','power',e.el,kraft);clog(`${e.name} entfesselt den ${kraft} – du weichst im letzten Moment aus!`)}
 else{gCombat2EnemyHighlight(c,e,'dodge');clog(`Du weichst ${e.name} geschickt aus.`)}
 e2('dodge',{e,melee:!e.ranged});if(m.retal&&!c.retU){c.retU=1;c.retB=m.retal}return true}
function gOpp(e){if(npcGearThrowEquipped(e)||npcGearRangedWeapon(e)||e.npcThrowAwaitingWeapon)return;const h=H(),m=M(),c=C();const r=1+rnd(20),tot=r+heldAtk(e),ac=AC(m)+(c.buff&&c.buff.r>0?c.buff.ac:0);if(r!==20&&(r===1||tot<ac)){cev({k:'emiss',id:e.id});e2('acMiss',{e});if(S.inv.items.some(i=>i.placed&&IT[i.def].k==='schild'))wmShieldXP();clog(`Gelegenheitsangriff von ${e.name} – verfehlt (${tot} gegen RK ${ac}).`);rc11DuelCounter(e);return}const got=hurtHero(dice(e.dmg[0],e.dmg[1])+e.db+npcGearRumDamage(e),e.el,e,true);clog(`Gelegenheitsangriff! ${e.name} trifft dich beim Rückzug: ${got} Schaden.`)}
function rc11MoveBudget(){if(C()?.scRooted>0||C()?.npcTrapProne||(C()?.npcTrapStoodRound!=null&&C().npcTrapStoodRound===C().round))return 0;if(C()?.schleich)return 99;const c=C(),rc=globalThis.VC_RC11,b=(c?.rc11MoveBonus||0)+(typeof spellcraftMoveBonus==='function'?spellcraftMoveBonus():0)+(typeof echoMove==='function'?echoMove():0);return rc?.c04MovePlan({active:rc.activeArmor(S.inv.items,'C04'),moved:!!c?.moved,used:!!c?.rc11C04Used,start:!!c?.rc11C04Start,bonus:b,wind:rc.activeArmor(S.inv.items,'B11')&&!c?.rc11B11Move,slowed:!!H().hc?.slowed}).budget??(c?.moved?0:Math.max(1,2+b-(H().hc?.slowed?1:0)));}
function gHeroMove(x,y,quiet){if(C()?.scRooted>0||C()?.npcTrapProne||(C()?.npcTrapStoodRound!=null&&C().npcTrapStoodRound===C().round))return false;if(C()?.schleich)return schleichGeh(x,y);const c=C(),[ox,oy]=c.g.h,rc=globalThis.VC_RC11;const paths={},cost=gReach(ox,oy,rc11MoveBudget(),'hero',paths)[gk(x,y)];if(cost==null||cost<=0)return false;const extra=!!c.moved;if(extra){c.rc11C04Used=true;clog('Sanduhr: zusätzliches Bewegungsfeld.');}const p=rc?.windMovePlan({active:!extra&&rc.activeArmor(S.inv.items,'B11'),used:!!c.rc11B11Move,bonus:(c.rc11MoveBonus||0)+(c.rc11C04Start?1:0)+(typeof spellcraftMoveBonus==='function'?spellcraftMoveBonus():0)+(typeof echoMove==='function'?echoMove():0),base:2-(H().hc?.slowed?1:0),distance:cost,legal:true});if(p?.consume){c.rc11B11Move=true;clog('Schleier der vier Winde: zusätzliches Bewegungsfeld.');}if(!extra){c.rc11MoveBonus=0;c.rc11C04Start=false;}c.moved=1;const adj0=alive().filter(e=>!e.ranged&&dHero(e)<=1&&!e.cond.stunned&&!e.cond.frozen),route=paths[gk(x,y)]??[[x,y]];let walked=route;
 const markMovedTwo=()=>{if(cheb(ox,oy,x,y)>=2){c.rc11MovedTwo=true;if(rc?.activeArmor(S.inv.items,'A07'))c.rc11A07Ready=true;}};
 const face=()=>{if(typeof blickFolge==='function'&&walked.length){const w=[[ox,oy],...walked],v=w.at(-2),z=w.at(-1);blickHeld(c,[2*z[0]-v[0],2*z[1]-v[1]])}};
 // Keep the legacy movement order when no eligible ground trap lies on the route.
 // Contact paths advance cell-by-cell so an iron trap cannot be skipped by a longer move.
 if(npcGearTrapPathActive(c,route)){
  walked=[];let from=[ox,oy];
  for(const dest of route){
   if(npcGearTrapBeforeStep(c,'held',dest))break;
   c.g.h=[...dest];walked.push(dest);
   if(walked.length===1)npcGearBottleOpening(c);
   if(H().hp>0&&typeof spellcraftWardMove==='function')spellcraftWardMove(c,'friendly',from,dest,1,'hero');
   if(H().hp>0)npcGearTrapOnHeroPath(c,[dest]);
   from=dest;if(H().hp<=0||c.scRooted>0||c.npcTrapProne)break;
  }
  [x,y]=c.g.h;markMovedTwo();face();
 }else{
  markMovedTwo();c.g.h=[x,y];
  if(typeof spellcraftWardMove==='function'){let from=[ox,oy];for(const dest of route){spellcraftWardMove(c,'friendly',from,dest,1,'hero');from=dest}}
  face();npcGearBottleOpening(c);
 }for(const e of adj0)if(dHero(e)>1&&H().hp>0)gOpp(e);if(typeof blickFolge==='function')blickFolge(c);
 if(H().hp>0&&walked.length&&c.g.cp){const n=gNb(x,y).filter(([a,b])=>gFree(a,b,'cp')).sort((p,q)=>cheb(p[0],p[1],c.g.cp[0],c.g.cp[1])-cheb(q[0],q[1],c.g.cp[0],c.g.cp[1]))[0];if(n){const from=c.g.cp;c.g.cp=n;if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'friendly',from,n)}}
 if(!quiet&&walked.length)clog(gTer(x,y)==='wasser'?'Du watest ins Wasser – du bist nass.':`Du bewegst dich auf ein neues Feld.${adj0.length?'':''}`)}
function gBlast(x,y,src){const c=C(),L=H().level;if(c.g.combat2&&globalThis.ValcrestEnvironment?.terrain){for(const o of c.g.combat2.objects)if(o.x===x&&o.y===y&&o.objectId==='barrel'){o.state='destroyed';o.hp=0;}c.g.combat2.terrain=globalThis.ValcrestEnvironment.terrain(c.g.combat2.objects);c.g.t=c.g.combat2.terrain;if(typeof spellcraftWardReconcile==='function')spellcraftWardReconcile(c)}else delete c.g.t[gk(x,y)];const n=dice(2,6)+Math.floor(L/2);clog(`${src}: Das Fass explodiert in einem Feuerball!`);for(const e of [...c.en])if(e.hp>0&&gDistP(x,y,e)<=1)hitEnemy(e,n,'feuer',{src:'Explosion',cond:'burning'});if(cheb(c.g.h[0],c.g.h[1],x,y)<=1){const got=hurtHero(Math.ceil(n/2),'feuer');clog(`Die Druckwelle erwischt auch dich: ${got} Schaden.`)}}
function gAoeIds(t){const c=C();if(!t||t.x==null)return null;const cells=eCells(t);return new Set(c.en.filter(e=>e.hp>0&&eCells(e).some(([a,b])=>cells.some(([x,y])=>cheb(a,b,x,y)<=1))).map(e=>e.id))}
function rc11ForcedHeroMove(x,y,magical=false){const c=C(),h=H(),rc=globalThis.VC_RC11;if(!c?.g||!inG(x,y)||!gFree(x,y))return false;const resist=(rc?.movementResistance(S.inv.items,magical===true)||0)+(typeof spellcraftSteadfastPct==='function'?spellcraftSteadfastPct():0);if(resist&&Math.random()*100<resist){clog('Verschiebung widerstanden.');return false;}if(!c.rc11A11&&rc11Special('A11',1,{numeric:false})){c.rc11A11=true;clog('Phasenanker: Verschiebung verhindert.');return false;}const from=c.g.h;c.g.h=[x,y];if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'friendly',from,[x,y],1,'hero');npcGearTrapOnHeroPath(c,[[x,y]]);return true;}
// Existing native force step: shared by classic Stoß and radial impulse.
function gForceStep(t,nx,ny,src,extraObstacles=false){const c=C();if(!inG(nx,ny)||!inG(nx+(t.sz||1)-1,ny+(t.sz||1)-1)){enemyApplyControlAware(t,'stunned',1);const n=dice(1,6);hitEnemy(t,n,'phys',{src:(src||'Stoß')+' gegen die Wand'});return false}const tr=gTer(nx,ny);if(tr==='deckung'){enemyApplyControlAware(t,'stunned',1);hitEnemy(t,dice(1,6),'phys',{src:(src||'Stoß')+' gegen die Deckung'});return false}if(tr==='fass'){gBlast(nx,ny,src||'Stoß');return false}if(!gFreeFor(t,nx,ny)){const n=dice(1,4);hitEnemy(t,n,'phys',{src:(src||'Stoß')+' – Zusammenprall'});return false}let fall=0;{const EV=globalThis.ValcrestElevation;if(c.g.z&&EV){const a=EV.footprint(c.g,t.x,t.y,t.sz||1),b=EV.footprint(c.g,nx,ny,t.sz||1);if(a!==b){if(a===null||b===null||b>a)return false;fall=a-b}}}{const from=[t.x,t.y];t.x=nx;t.y=ny;spellcraftWardMove(c,'hostile',from,[nx,ny],t.sz||1,t)}if(fall){const before=t.hp,fname='Sturz über '+fall+(fall>1?' Ebenen':' Ebene');hitEnemy(t,dice(fall,globalThis.ValcrestElevation?.FALL||6),'phys',{src:(src||'Stoß')+' – '+fname});const sev=globalThis.ValcrestCombatDMRules?.severity(before-Math.max(0,t.hp),t.max||before,t.hp);if(sev){clog(t.name+': '+sev.label+'.');gCombat2ActionHighlight(c,{kind:'fall',name:fname,element:'phys',target:t.name,result:sev.key})}if(t.hp<=0)return false}if(tr==='wasser')spellcraftEnemyWrite(t,"wet",'set',2);return true}
function gPush(t,dist,src){const c=C(),[hx,hy]=c.g.h;if(t?.scStasis){clog(`${t.name} ist in der Zeit erstarrt und rührt sich nicht.`);return}for(let i=0;i<dist;i++){const nx=t.x+Math.sign(t.x-hx),ny=t.y+Math.sign(t.y-hy);if(!gForceStep(t,nx,ny,src))return}}
function gPull(t){const c=C(),[hx,hy]=c.g.h;let n=0;while(dHero(t)>1&&n<4){const dx=Math.sign(hx-t.x),dy=Math.sign(hy-t.y);if(!gFreeFor(t,t.x+dx,t.y+dy))break;{const from=[t.x,t.y];t.x+=dx;t.y+=dy;if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'hostile',from,[t.x,t.y],t.sz||1,t)}n++}}
function freeAct(fn){const c=C();if(!c||U.busy||U.play)return;const s0=cSnap();U.rec=[];let r;try{r=fn()}catch(err){U.rec=null;throw err}const st=U.rec||[];U.rec=null;if(r===false){render();return}
 if(S.combat&&typeof spellcraftSignalObserve==='function')spellcraftSignalObserve(c);
 const over=()=>!S.combat||H().hp<=0||!alive().length;
 if(st.length&&!window.__noPlay&&btSpd()!=='sofort'&&S.combat){U.play={st,i:-1,cur:s0,after:over()?()=>{endCheck();save();render()}:null};save();render();return}
 if(over())endCheck();save();render()}

/* ============ Erzähl-Kontinuität ============ */
function sceneBlock(){const sc=S.scene,K=(S.kanon||[]);let o='';
 if(sc&&sc.loc===S.loc){o+=`AKTUELLE SZENE (verbindlich – widersprich ihr nicht):\nOrt: ${sc.ort||DIST[S.loc].n}\nAnwesend: ${(sc.anw||[]).map(x=>`${x.wer}${x.wo?' – '+x.wo:''}${x.zst?' ('+x.zst+')':''}`).join('; ')||'niemand außer dem Helden'}\nLage: ${sc.lage||'–'}\n`}
 else o+=`AKTUELLE SZENE: neu – lege sie im Feld "szene" an.\n`;
 if(K.length)o+=`KANON (feststehende Fakten – nie umdeuten oder neu erfinden):\n${K.map(k=>'- '+k).join('\n')}\n`;
 return o+'\n'}
function applyScene(j,ch){
 if(j.enthuellt&&j.enthuellt.alt&&j.enthuellt.neu){const a=String(j.enthuellt.alt).slice(0,60),n=String(j.enthuellt.neu).slice(0,60);if(S.scene)for(const x of S.scene.anw||[])if(x.wer===a)x.wer=n;S.kanon=S.kanon||[];S.kanon.push(`${a} ist in Wahrheit ${n}.`);ch.push(['Enthüllt: '+a+' = '+n,1])}
 const sz=j.szene;if(sz&&typeof sz==='object'){const anw=(Array.isArray(sz.anwesend)?sz.anwesend:[]).slice(0,10).map(x=>typeof x==='string'?{wer:x.slice(0,50)}:{wer:String(x.wer||x.name||'?').slice(0,50),wo:String(x.wo||'').slice(0,70),zst:String(x.zustand||'').slice(0,60)}).filter(x=>x.wer&&x.wer!=='?');S.scene={loc:S.loc,ort:String(sz.ort||'').slice(0,90),anw,lage:String(sz.lage||'').slice(0,200),t:Date.now()}}
 if(Array.isArray(j.kanon)){S.kanon=S.kanon||[];for(const k of j.kanon.slice(0,3)){const t=String(k||'').trim().slice(0,140);if(t&&!S.kanon.includes(t))S.kanon.push(t)}if(S.kanon.length>18)S.kanon=S.kanon.slice(-18)}}

/* ============ Vertiefung: Gemeinsames ============ */
function deepFx(m){const h=H();senchFx(m);lanzeFx(m);folFx(m);if(typeof vertragFx==='function')vertragFx(m);hextechFx(m);alchemyFx(m);gasseFx(m);if(S.flags.implantat){m.ac+=1;m.init+=2;m.elPct.blitz=(m.elPct.blitz||0)+10}if(h.fruit&&FRUITS[h.fruit])addFx(m,FRUITS[h.fruit][2],FRUITS[h.fruit][0]);if(S.flags.goettersplitter){m.elPct.leere=(m.elPct.leere||0)+20;m.hp=(m.hp||0)+10}if(meta().tafel&&inPortal()){for(const e of EL11)m.elPct[e]=(m.elPct[e]||0)+10;m.checks['Arkanes Wissen']=(m.checks['Arkanes Wissen']||0)+2}
 for(const x of(h.inj||[]))if(INJ[x.k])addFx(m,INJ[x.k][1]);
 if((h.scars||[]).length)m.checks['Einschüchtern']=(m.checks['Einschüchtern']||0)+Math.min(3,h.scars.length);
 for(const f of FACTIONS){const r=rankOf(f);for(let i=0;i<r;i++)addFx(m,RPERK[f][i][0])}
 for(const e of(h.echoes||[])){const lv=echoLv(e);if(lv<2||!ECHO[e])continue;for(const el of(ECHO[e][3]||[]))if(EL[el])m.elPct[el]=(m.elPct[el]||0)+(lv>=3?30:15);if(lv>=3)m.hp=(m.hp||0)+5}
 const w=wxPct();for(const el in w)m.elPct[el]=(m.elPct[el]||0)+w[el]}
function deepDay(){evDay();courtDay();civilDay();acadDay();lanzeDay();gasseDay();injTick();S.wx=wxRoll();ordersDay();jealDay()}
function deepPrompt(){const h=H();const rk=FACTIONS.filter(f=>rankOf(f)).map(f=>f+': '+RTITLE[f][rankOf(f)-1]);const inj=(h.inj||[]).map(x=>INJ[x.k][0]);
 return`${rk.length?'\nRÄNGE DES HELDEN: '+rk.join(', ')+'. Mitglieder dieser Fraktionen behandeln ihn entsprechend (Grüße, Zugang, Aufträge, Erwartungen).':''}${inj.length?'\nVERLETZUNGEN: '+inj.join(', ')+' – lass sie in Beschreibungen spürbar werden.':''}${(h.scars||[]).length?'\nNARBEN: '+h.scars.join(', ')+' – Fremde bemerken sie manchmal.':''}
BEZIEHUNGEN: Figuren reagieren gemäß ihrem Geschmack. Erlebt der Held mit einer Figur etwas Prägendes, trage in npcs[].erinnerung einen kurzen Satz ein (höchstens einer pro Szene). Greife gemeinsame Erinnerungen ab und zu beiläufig auf. Eifersüchtige Figuren zeigen es subtil.
WETTER: ${wxTxt()}. Lass es in Szenen spürbar werden (Kleidung, Geräusche, Licht, Stimmung).`}
function vcBagPreferredCols(capacity,baseCols=5){return Math.max(baseCols,capacity<=20?5:capacity<=30?6:capacity<=35?7:Math.ceil(Math.sqrt(capacity*1.35)))}
function bagSync(){if(!S||!S.inv||!S.hero)return;const i=S.inv,h=H(),strB=Math.floor(Math.max(0,md(h.st.STR))/2);
 if(!Array.isArray(i.bagSlots)){i.bagSlots=[];const br=clamp(Number(i.br)||0,0,3),bc=clamp(Number(i.bc)||0,0,2);for(const def of [...Array(br).fill('rucksack'),...Array(bc).fill('guerteltasche')]){const it=makeItem(def,0);i.items.push(it);if(i.bagSlots.length<3)i.bagSlots.push(it.uid)}delete i.br;delete i.bc}
 i.bagSlots=[...new Set(i.bagSlots)].filter(u=>i.items.some(it=>it.uid===u&&vcBagBonus(it))).slice(0,3);
 for(const it of i.items)if(vcBagBonus(it))it.placed=false;
 const sb=(M().sBag)||[0,0],baseCols=Math.max(1,5+sb[1]);const base=Math.max(1,Math.min(12,4+strB+Math.floor(Math.max(0,md(h.st.KON))/2)+sb[0]));
 const oldCols=i.cols||baseCols;
 i.capacity=baseCols*base+i.bagSlots.reduce((n,u)=>n+vcBagBonus(i.items.find(it=>it.uid===u)),0);
 COLS=vcBagPreferredCols(i.capacity,baseCols);i.cols=COLS;i.rows=Math.ceil(i.capacity/COLS);
 const displaced=[];
 for(const it of i.items)if(it.placed&&!isClothing(it)&&shapeOf(it).cells.some(([x,y])=>!vcBagCell(it.x+x,it.y+y))){it.placed=false;displaced.push(it)}
 if(oldCols!==COLS)for(const it of displaced){const rot=it.rot; if(!autoPlace(it))it.rot=rot;}

}

/* ============ Kampf ============ */
const UNDEAD_RE=/skelett|untot|ghul|zombie|wiedergänger|mumie/i;const isUndead=e=>!!(e&&e.undead);
const hexMods=()=>S.inv.items.some(i=>i.placed&&(IT[i.def].tags||[]).includes('Hextech'));
// NPC-EQUIPMENT v2: actor-local inventory lifecycle. Call only after native host
// legality/action-budget approval. No RNG, damage, player globals or item minting.
const NPC_GEAR_LEGACY_HANDS=Object.freeze({dolch:1,kurzschwert:1,langschwert:1,streitaxt:1,hammer:2,speer:1,peitsche:1,stab:2,zauberstab:1,kurzbogen:2,armbrust:2,pistole:1,revolver:1,gewehr:2,kanone:2});
const NPC_GEAR_RUNES=Object.freeze(['kugel_feuer','kugel_frost','kugel_blitz','kugel_schatten']);
function npcGearHands(id){const d=IT[id];if(!d)return null;if(d.k==='schild')return 1;if(d.k!=='waffe')return null;const n=d.npcEquipment?.hands??NPC_GEAR_LEGACY_HANDS[id];return n===1||n===2?n:null;}
function npcGearAmmoRule(id){
 const d=IT[id];if(!d||d.k!=='waffe'||!d.ammo)return null;
 if(id==='kurzbogen')return {ids:['pfeile'],reload:false};
 if(id==='armbrust'||id==='handarmbrust')return {ids:['bolzen'],reload:true};
 if(['pistole','revolver','gewehr','kanone'].includes(id))return {ids:NPC_GEAR_RUNES,reload:false};
 return null; // other/legendary weapons need explicit policy, no loose tag match
}
// Counted NPC loot is opt-in by the instance units field. Legacy inventory
// ammunition without a units field remains unchanged.
function npcHeroAmmoStackSupported(a){
 return !!a&&IT[a.def]?.k==='munition'&&Number.isSafeInteger(a.units)&&a.units>0&&a.npcArrow===undefined&&a.npcBolt===undefined&&(a.def==='pfeile'||a.def==='bolzen'||NPC_GEAR_RUNES.includes(a.def));
}
function npcHeroAmmoCompatible(w,a){
 const rule=npcGearAmmoRule(w?.def);return npcHeroAmmoStackSupported(a)&&!!rule&&rule.ids.includes(a.def);
}
function npcHeroAmmoCurrent(w,a){
 const items=S.inv.items;
 return npcHeroAmmoCompatible(w,a)&&items.filter(i=>i.uid===w.uid).length===1&&items.filter(i=>i.uid===a.uid).length===1&&items.includes(w)&&items.includes(a)&&w.placed===true&&a.placed===true&&w.dur!==0&&a.dur!==0&&npcEquipmentAdjacent(w,a);
}
// A load reserves real projectiles; only firing spends them.
function npcGearLoadCount(l){return l.count===undefined?1:Number.isSafeInteger(l.count)&&l.count>0?l.count:0;}
function npcGearReserved(loads,uid){return loads.filter(l=>l.ammo===uid).reduce((n,l)=>n+npcGearLoadCount(l),0);}
function npcGearNpcCapacity(s,w){return s.items.some(i=>i.def==='armbrust_autolader'&&i.npcAttachedTo===w.uid&&i.dur!==0)?3:1;}
function npcHeroMagazineCapacity(w){
 const placed=S.inv.items.filter(i=>i.placed===true&&i.dur!==0);
 if(!npcGearAmmoRule(w?.def)?.reload||!placed.includes(w))return 1;
 return placed.some(i=>i.def==='armbrust_autolader'&&IT[i.def]&&npcEquipmentAdjacent(w,i)&&placed.filter(x=>npcGearAmmoRule(x.def)?.reload&&npcEquipmentAdjacent(x,i)).length===1)?3:1;
}
function npcHeroReloadMode(w,a){return !!npcGearAmmoRule(w?.def)?.reload&&(w.npcReloadMode===true||w.def==='handarmbrust'||npcHeroMagazineCapacity(w)>1||!!a&&Object.hasOwn(a,'units'));}
function npcHeroLoads(c){
 if(!c||!Array.isArray(c.npcHeroLoaded??[]))return null;
 const loads=c.npcHeroLoaded??[],items=S.inv.items,valid=[],seen=new Set();
 for(const l of loads){
  if(!l||typeof l.weapon!=='string'||typeof l.ammo!=='string'||!npcGearLoadCount(l)||seen.has(l.weapon))return null;
  seen.add(l.weapon);const w=items.find(i=>i.uid===l.weapon),a=items.find(i=>i.uid===l.ammo);
  if(!w||!a||!npcHeroAmmoCurrent(w,a)||!npcGearAmmoRule(w.def)?.reload||npcGearLoadCount(l)>npcHeroMagazineCapacity(w))continue;
  valid.push(l);
 }
 for(const l of valid)if(npcGearReserved(valid,l.ammo)>items.find(i=>i.uid===l.ammo).units)return null;
 return valid;
}
function npcHeroAmmoChoose(w,options){
 if(!npcGearAmmoRule(w.def)?.reload)return options[0];
 const l=npcHeroLoads(C())?.find(x=>x.weapon===w.uid);
 const loaded=l&&options.find(x=>x.uid===l.ammo);if(loaded)return loaded;
 const counted=options.find(x=>npcHeroAmmoCompatible(w,x));if(counted)return counted;
 return npcHeroReloadMode(w,null)?undefined:options[0];
}
function npcHeroReloadInfo(w,a){
 if(!npcHeroReloadMode(w,a))return null;
 const loads=npcHeroLoads(C()),l=loads?.find(x=>x.weapon===w.uid&&x.ammo===a?.uid);
 return {count:l?npcGearLoadCount(l):0,capacity:npcHeroMagazineCapacity(w),canReload:!!loads&&!loads.some(x=>x.weapon===w.uid)&&npcHeroAmmoCurrent(w,a)&&a.units>npcGearReserved(loads,a.uid)};
}
function npcHeroReload(w){
 const c=C(),a=M().ammo[w.uid],info=npcHeroReloadInfo(w,a);
 if(!c||!info?.canReload||!npcEquipmentWeaponLegal(w,S.inv.items))return false;
 const loads=npcHeroLoads(c),count=Math.min(info.capacity,a.units-npcGearReserved(loads,a.uid));
 if(count<1)return false;
 c.npcHeroLoaded=[...loads,{weapon:w.uid,ammo:a.uid,count}];w.npcReloadMode=true;U.mc=null;
 clog(itemName(w)+' nachgeladen ('+count+'/'+info.capacity+').');return true;
}
function npcHeroAmmoCommit(w,a,t,o={}){
 if(!npcHeroAmmoCurrent(w,a))return false;
 const c=C();if(!c||!t||t.hp<=0)return false;
 if(npcGearAmmoRule(w.def)?.reload){
  const loads=npcHeroLoads(c),l=loads?.find(x=>x.weapon===w.uid&&x.ammo===a.uid);
  if(!l)return false;const left=npcGearLoadCount(l)-1;
  c.npcHeroLoaded=loads.filter(x=>x!==l);if(left)c.npcHeroLoaded.push({...l,count:left});w.npcReloadMode=true;
 }
 delete c.pfeilFlug;
 // The native Jägerhandwerk quiver is an alternate projectile, not a second
 // surcharge on a counted ordinary arrow. A legal shot consumes exactly one.
 if(w.def==='kurzbogen'&&typeof jagdPfeilAb==='function'){
  jagdPfeilAb(w,t,o);
  if(c.pfeilFlug?.ziel===t.id){U.mc=null;return true;}
 }
 a.units--;if(a.units===0)S.inv.items=S.inv.items.filter(i=>i!==a);U.mc=null;return true;
}
function npcGearClone(x){return JSON.parse(JSON.stringify(x));}
function npcGearValid(state){
 if(!state||state.schema!==1||typeof state.owner!=='string'||!state.owner||!Number.isSafeInteger(state.revision)||state.revision<0||typeof state.claimed!=='boolean'||!Array.isArray(state.items)||!state.slots||!Array.isArray(state.loaded))return false;
 const seen=new Set(),by=new Map();
 for(const x of state.items){
  if(!x||typeof x.uid!=='string'||!x.uid||seen.has(x.uid)||typeof x.def!=='string'||!Object.hasOwn(IT,x.def))return false;
  const d=IT[x.def];seen.add(x.uid);by.set(x.uid,x);
  if(d.k==='munition'){if(!Number.isSafeInteger(x.units)||x.units<1)return false;}
  else if(x.units!==undefined)return false;
  if(x.npcArrow!==undefined&&(x.def!=='pfeile'||!NPC_SPECIAL_ARROW_IDS.includes(x.npcArrow)||x.units>9))return false;
  if(x.npcBolt!==undefined&&(x.def!=='bolzen'||x.npcBolt!=='durchschlagend'))return false;
 }
 const {main,off,armor}=state.slots;
 if(Object.keys(state.slots).sort().join(',')!=='armor,main,off')return false;
 const equipped=[main,off,armor].filter(x=>x!==null);if(new Set(equipped).size!==equipped.length||equipped.some(x=>!by.has(x)||by.get(x).dur===0))return false;
 const m=main===null?null:by.get(main),o=off===null?null:by.get(off),a=armor===null?null:by.get(armor);
 if(m&&(IT[m.def].k!=='waffe'||!npcGearHands(m.def)))return false;
 if(o&&(!['waffe','schild'].includes(IT[o.def].k)||npcGearHands(o.def)!==1))return false;
 if(m&&npcGearHands(m.def)===2&&o)return false;
 if(a&&IT[a.def].k!=='ruestung')return false;
 const attached=new Set();
 for(const x of state.items)if(x.npcAttachedTo!==undefined){
  const w=by.get(x.npcAttachedTo);if(x.def!=='armbrust_autolader'||!w||!npcGearAmmoRule(w.def)?.reload||attached.has(w.uid))return false;attached.add(w.uid);
 }
 const loaded=new Set();
 for(const x of state.loaded){
  if(!x||!by.has(x.weapon)||!by.has(x.ammo)||loaded.has(x.weapon))return false;
  const rule=npcGearAmmoRule(by.get(x.weapon).def);
  if(!rule?.reload||!rule.ids.includes(by.get(x.ammo).def)||!npcGearLoadCount(x)||npcGearLoadCount(x)>npcGearNpcCapacity(state,by.get(x.weapon)))return false;
  loaded.add(x.weapon);
 }
 for(const x of state.items)if(IT[x.def].k==='munition'&&npcGearReserved(state.loaded,x.uid)>x.units)return false;
 return !state.claimed||(!state.items.length&&!state.loaded.length&&!equipped.length);
}
function npcGearInit(actor,items,slots={main:null,off:null,armor:null}){
 if(!actor||typeof actor.id!=='string'||!actor.id||actor.npcGear!==undefined||!Array.isArray(items))return false;
 let state;try{state={schema:1,owner:actor.id,revision:0,claimed:false,items:npcGearClone(items),slots:npcGearClone(slots),loaded:[]};}catch{return false;}
 if(!npcGearValid(state))return false;actor.npcGear=state;if(state.items.some(x=>x.npcArrow||Object.hasOwn(NPC_TRAP_PROFILES,x.def))&&typeof jagdLaden==='function')void jagdLaden();return true;
}
function npcGearApply(actor,intent){
 const old=actor?.npcGear;
 if(!npcGearValid(old)||old.owner!==actor.id||old.claimed||!intent||intent.revision!==old.revision||old.revision===Number.MAX_SAFE_INTEGER)return {ok:false,reason:'state'};
 const s=npcGearClone(old), find=id=>s.items.find(x=>x.uid===id), active=id=>s.slots.main===id||s.slots.off===id;
 const held=id=>npcGearReserved(s.loaded,id);
 const free=x=>x.units-held(x.uid);
 const removeOne=x=>{x.units--;if(x.units===0)s.items=s.items.filter(i=>i.uid!==x.uid);};
 let result={};
 if(intent.kind==='equip'){
  if(!['main','off','armor'].includes(intent.slot)||!(intent.uid===null||find(intent.uid)))return {ok:false,reason:'slot'};
  if(s.slots[intent.slot]===intent.uid)return {ok:false,reason:'no-change'};
  s.slots[intent.slot]=intent.uid;
 }else if(intent.kind==='reload'||intent.kind==='shot'){
  const w=find(intent.weapon),a=find(intent.ammo),rule=w&&npcGearAmmoRule(w.def);
  if(!w||!a||!active(w.uid)||!rule||!rule.ids.includes(a.def)||IT[a.def].k!=='munition')return {ok:false,reason:'ammo-compatible'};
  const l=s.loaded.find(x=>x.weapon===w.uid);
  if(intent.kind==='reload'){
   if(!rule.reload||l||free(a)<1)return {ok:false,reason:'reload'};
   const count=Math.min(npcGearNpcCapacity(s,w),free(a));s.loaded.push({weapon:w.uid,ammo:a.uid,...(count>1?{count}:{})});
  }else{
   if(rule.reload){if(!l||l.ammo!==a.uid)return {ok:false,reason:'not-loaded'};const left=npcGearLoadCount(l)-1;s.loaded=s.loaded.filter(x=>x.weapon!==w.uid);if(left)s.loaded.push({weapon:w.uid,ammo:a.uid,...(left>1?{count:left}:{})});}
   else if(free(a)<1)return {ok:false,reason:'empty'};
   result={ammoDef:a.def,ammoUid:a.uid};removeOne(a);
  }
 }else if(intent.kind==='consume'){
  const x=find(intent.uid);if(!x||IT[x.def].k!=='trank'||s.loaded.some(l=>l.ammo===x.uid||l.weapon===x.uid))return {ok:false,reason:'consumable'};
  s.items=s.items.filter(i=>i.uid!==x.uid);result={item:x};
 }else if(intent.kind==='claim-defeated'){
  // Host must award result.items transactionally; never roll replacement equipment.
  if(!Number.isFinite(actor.hp)||actor.hp>0||intent.outcome!=='defeated')return {ok:false,reason:'not-defeated'};
  result={items:s.items};s.items=[];s.loaded=[];s.slots={main:null,off:null,armor:null};s.claimed=true;
 }else return {ok:false,reason:'unknown-action'};
 s.revision++;
 if(!npcGearValid(s))return {ok:false,reason:'illegal-state'};
 actor.npcGear=s;return {ok:true,revision:s.revision,...result};
}

// NPC-EQUIPMENT v3: throw uses the ordinary enemy attack resolver. Ground state
// is part of the encounter save; no item creation or automatic postcombat grant.
const NPC_THROW_REACH=Object.freeze({wurfmesser:3,wurfspeer:4,wurfaxt:3});
function npcGearThrowEquipped(e){
 const s=e?.npcGear;if(!npcGearValid(s)||s.owner!==e.id||s.claimed)return null;
 const x=s.items.find(i=>i.uid===s.slots.main),d=x&&IT[x.def];
 if(!d||!Object.hasOwn(NPC_THROW_REACH,x.def)||d.k!=='waffe'||npcGearHands(x.def)!==1||x.dur===0||!Array.isArray(d.dice)||d.dice.length!==2||!d.dice.every(n=>Number.isSafeInteger(n)&&n>0))return null;
 return x;
}
function npcGearGroundValid(c){
 const g=c?.npcGround;if(g===undefined)return true;if(!Array.isArray(g))return false;
 const seen=new Set();
 for(const x of g){
  if(!x||!x.item||typeof x.item.uid!=='string'||!x.item.uid||seen.has(x.item.uid)||!Object.hasOwn(IT,x.item.def)||!Object.hasOwn(NPC_THROW_REACH,x.item.def)||typeof x.from!=='string'||!Number.isInteger(x.x)||!Number.isInteger(x.y)||!inG(x.x,x.y))return false;
  seen.add(x.item.uid);
  if(c.en.some(e=>e.npcGear?.items?.some(i=>i.uid===x.item.uid)))return false;
 }
 return true;
}
function npcGearThrowPlan(c,e){
 const x=npcGearThrowEquipped(e);
 if(!x||c!==C()||!c.en.includes(e)||e.tier!=='normal'||!Number.isFinite(e.hp)||e.hp<=0||e.fled||e.summon||e.scStasis||!c.g?.h||!npcGearGroundValid(c))return null;
 const [tx,ty]=c.g.h,dist=dHero(e),reach=NPC_THROW_REACH[x.def],line=gCombat2Line(e,c.g.h);
 if(!Number.isInteger(tx)||!Number.isInteger(ty)||!inG(tx,ty)||!(dist>=1&&dist<=reach)||!line||line.blocked!==false)return null;
 if(c.en.some(other=>other!==e&&other.npcGear?.items?.some(i=>i.uid===x.uid))||c.npcGround?.some(g=>g.item.uid===x.uid))return null;
 return {uid:x.uid,def:x.def,revision:e.npcGear.revision,x:tx,y:ty,line,dice:[...IT[x.def].dice]};
}
function npcGearThrowCommit(c,e,p,landing=null){
 const now=npcGearThrowPlan(c,e);
 if(!now||!p||now.uid!==p.uid||now.revision!==p.revision||now.def!==p.def||now.x!==p.x||now.y!==p.y||now.revision===Number.MAX_SAFE_INTEGER)return false;
 const dest=landing===null?[now.x,now.y]:landing;
 if(!Array.isArray(dest)||dest.length!==2||!dest.every(Number.isInteger)||!inG(...dest))return false;
 // A redirected throw may only land on a current encounter unit, not arbitrary terrain.
 if(landing!==null&&!c.en.some(q=>eCells(q).some(([x,y])=>x===dest[0]&&y===dest[1])))return false;
 const next=npcGearClone(e.npcGear),item=next.items.find(x=>x.uid===now.uid);
 next.items=next.items.filter(x=>x.uid!==now.uid);next.slots.main=null;next.revision++;
 if(!npcGearValid(next))return false;
 const g=[...(c.npcGround||[]),{from:e.id,item,x:dest[0],y:dest[1],round:c.round}];
 e.npcGear=next;c.npcGround=g;e.npcThrowAwaitingWeapon=true;return true;
}
function npcGearRecover(c,e,uid,revision){
 if(c!==C()||!c.en.includes(e)||!Number.isFinite(e.hp)||e.hp<=0||e.fled||e.summon||e.scStasis||!npcGearValid(e.npcGear)||e.npcGear.owner!==e.id||e.npcGear.claimed||e.npcGear.revision!==revision||revision===Number.MAX_SAFE_INTEGER||!npcGearGroundValid(c))return false;
 const o=c.npcGround?.find(x=>x.item.uid===uid&&x.from===e.id);
 if(!o||gDistP(o.x,o.y,e)>1||gUnitAt(o.x,o.y,e))return false;
 const next=npcGearClone(e.npcGear);next.items.push(npcGearClone(o.item));next.revision++;
 if(!npcGearValid(next))return false;
 e.npcGear=next;c.npcGround=c.npcGround.filter(x=>x!==o);return true;
}

// NPC-EQUIPMENT v4: counted ranged attacks use the same enemyTurn hit path.
const NPC_SPECIAL_ARROW_IDS=Object.freeze(['gift','fessel','saeure','bann']);
function npcGearRangedWeapon(e){
 const s=e?.npcGear;if(!npcGearValid(s)||s.owner!==e.id||s.claimed)return null;
 const x=s.items.find(i=>i.uid===s.slots.main),d=x&&IT[x.def];
 return d?.k==='waffe'&&d.ammo&&x.dur!==0?x:null;
}
function npcGearArrowAvailable(id){
 // JAG is the actual asynchronously loaded hunter's craft module.
 return ['gift','fessel','bann'].includes(id)&&typeof JAG!=='undefined'&&typeof JAG?.schuss==='function'&&Object.hasOwn(JAG.PFEILE||{},id);
}
function npcGearRangedPlan(c,e){
 const w=npcGearRangedWeapon(e),s=e?.npcGear,d=w&&IT[w.def],rule=w&&npcGearAmmoRule(w.def);
 if(!w||!rule||c!==C()||!c.en.includes(e)||e.tier!=='normal'||!Number.isFinite(e.hp)||e.hp<=0||e.fled||e.summon||e.scStasis||!Array.isArray(d.dice)||d.dice.length!==2||!d.dice.every(n=>Number.isSafeInteger(n)&&n>0))return null;
 const l=s.loaded.find(x=>x.weapon===w.uid);
 const a=l?s.items.find(x=>x.uid===l.ammo):s.items.find(x=>rule.ids.includes(x.def)&&x.units>npcGearReserved(s.loaded,x.uid));
 if(!a||!rule.ids.includes(a.def))return null;
 if(a.npcArrow&&!npcGearArrowAvailable(a.npcArrow)){if(typeof jagdLaden==='function'&&typeof JAG!=='undefined'&&!JAG)void jagdLaden();return null;}
 const kind=rule.reload&&!l?'reload':'shot';
 const h=c.g?.h,dist=dHero(e),reach=w.def==='handarmbrust'?4:Infinity; // other native ranged weapons retain existing distance semantics
 if(kind==='shot'&&(!h||!Number.isInteger(h[0])||!Number.isInteger(h[1])||!inG(...h)||!(dist>=1&&dist<=reach)))return null;
 const line=kind==='shot'?gCombat2Line(e,h):null;
 if(kind==='shot'&&(!line||line.blocked!==false))return null;
 const element=NPC_GEAR_RUNES.includes(a.def)?IT[a.def].el:'phys';
 if(!element||!EL[element])return null;
 return {kind,weapon:w.uid,ammo:a.uid,def:w.def,ammoDef:a.def,revision:s.revision,line,dice:[...d.dice],element,arrow:a.npcArrow||null,bolt:a.npcBolt||null,target:kind==='shot'?[...h]:null};
}
function npcGearRangedCommit(c,e,p){
 const q=npcGearRangedPlan(c,e);
 if(!q||!p||q.kind!==p.kind||q.weapon!==p.weapon||q.ammo!==p.ammo||q.def!==p.def||q.ammoDef!==p.ammoDef||q.revision!==p.revision||q.element!==p.element||q.arrow!==p.arrow||q.bolt!==p.bolt||JSON.stringify(q.target)!==JSON.stringify(p.target))return false;
 if(c.en.some(other=>other!==e&&other.npcGear?.items?.some(i=>i.uid===q.weapon||i.uid===q.ammo)))return false;
 const r=npcGearApply(e,{kind:q.kind,weapon:q.weapon,ammo:q.ammo,revision:q.revision});return r.ok;
}
function npcGearBoltBleedChance(armor){
 if(armor==null)return 30;
 const d=IT[armor.def];if(!d||d.k!=='ruestung')return 0;
 const t=d.tags||[];if(t.includes('Metall'))return 0;
 // Mixed/unknown protection is fail-closed, not inferred from artwork/name.
 if(t.includes('Stoff')&&t.includes('Leder'))return 0;
 if(t.includes('Stoff'))return 30;
 if(t.includes('Leder')||armor.def==='lederwams')return 20;
 return 0;
}
function npcGearProjectileHit(e,p,got,el){
 if(!p||!(got>0)||H().hp<=0)return;
 if(p.arrow&&npcGearArrowAvailable(p.arrow)){
  // Isolated stock of the one committed projectile. Never read or change the hero's hunting quiver.
  const r=JAG.schuss({[p.arrow]:1},p.arrow,{id:'npc-'+e.id+'-'+p.revision,waffe:p.weapon,munition:p.ammo,ziel:'hero',getroffen:true});
  if(r?.wirkung==='poisoned'||r?.wirkung==='slowed'){const k=r.wirkung;if(heroCond(k,Math.max(3,H().hc?.[k]||0),e))clog(JAG.PFEILE[p.arrow].name+': '+(COND[k]||k)+'.')}
  else if(r?.wirkung==='ban'){if(heroCond('marked',Math.max(2,H().hc?.marked||0),e))clog(JAG.PFEILE[p.arrow].name+': markiert.')}
 }
 if(p.bolt==='durchschlagend'&&el==='phys'&&['armbrust','handarmbrust'].includes(p.def)&&Math.random()*100<npcGearBoltBleedChance(rkTraegt('ruestung'))){
  if(heroCond('bleeding',Math.max(2,H().hc?.bleeding||0),e))clog('Durchschlagender Bolzen: Du blutest.');
 }
}

// NPC-EQUIPMENT v5: one-off opening reaction and actor-owned consumables.
function npcGearBottlePossession(familyId,rng=Math.random){
 if(familyId!=='NPC-001'||typeof rng!=='function')return false;
 const r=rng();return Number.isFinite(r)&&r>=0&&r<0.05;
}
function npcGearConsumable(e,id){
 const s=e?.npcGear;if(!npcGearValid(s)||s.owner!==e.id||s.claimed)return null;
 return s.items.find(i=>i.def===id&&IT[i.def]?.k==='trank'&&i.dur!==0)||null;
}
function npcGearConsumableActor(c,e){
 return c===C()&&c.en.includes(e)&&e.tier==='normal'&&Number.isFinite(e.hp)&&e.hp>0&&!e.fled&&!e.summon&&!e.scStasis&&!e.cond?.stunned&&!e.cond?.frozen&&H().hp>0;
}
function npcGearBottleOpening(c){
 if(c!==C()||c.npcBottleOpeningSeen||!c.en.some(e=>e.familyId==='NPC-001'))return false;
 // Set before any reaction: the first actual player movement cannot be replayed.
 c.npcBottleOpeningSeen=true;
 for(const e of c.en){
  const item=e.familyId==='NPC-001'&&npcGearConsumable(e,'flasche');
  if(!item||!npcGearConsumableActor(c,e)||e.heldBy||!c.g?.h||dHero(e)<1)continue;
  const line=gCombat2Line(e,c.g.h);
  if(!line||line.blocked!==false)continue;
  if(!rbTake(e.id,'npc-first-hero-move','bottle'))continue;
  if(!npcGearApply(e,{kind:'consume',uid:item.uid,revision:e.npcGear.revision}).ok)continue;
  const before=e.ranged;e.ranged=true;
  try{
   if(Math.random()<.5){clog(e.name+' wirft eine Flasche – weit daneben.');continue}
   if(c.decoy>0||(typeof spellcraftDecoys==='function'&&spellcraftDecoys(c)>0)){if(!(typeof spellcraftTakeDecoy==='function'&&spellcraftTakeDecoy(c)))c.decoy--;clog(e.name+' wirft die Flasche auf ein Trugbild.');continue}
   if(c.scVeil&&!spellcraftInNullzone('hero')){clog(e.name+' findet dich nicht hinter dem Schleier.');continue}
   if(c.deflR>c.round){const o=alive().find(x=>x.id!==e.id)||e;hitEnemy(o,dice(1,4),'phys',{src:'Umlenkfeld: Flaschenwurf'});continue}
   const r1=1+rnd(20),r2=1+rnd(20),r=e.cond?.blinded?Math.min(r1,r2):r1,m=M(),ac=AC(m)+(c.buff&&c.buff.r>0?c.buff.ac:0)+gCoverPenalty(e,line)+wmAC(e),tot=r+heldAtk(e);
   if(r!==20&&(r===1||tot<ac)){cev({k:'emiss',id:e.id});e2('acMiss',{e});gCombat2EnemyHighlight(c,e,'miss');clog(e.name+' verfehlt dich mit der Flasche.');continue}
   if(rolleWeicht(c,e)||heldWeichtAus(c,e,m))continue;
   const dmg=dice(1,4);if(typeof spellcraftRedirect==='function'&&spellcraftRedirect(e,dmg,'phys'))continue;if(typeof vermBild==='function'&&vermBild(e))continue;
   const got=hurtHero(dmg,'phys',e,true);gCombat2EnemyHighlight(c,e,got>0?'hit':'blocked',null,'phys');clog(e.name+' trifft dich mit einer Flasche: '+got+' Schaden.');
  }finally{e.ranged=before}
 }
 return true;
}
function npcGearRumExpire(c){
 for(const e of c.en){
  const b=e.npcRum;if(!b||b.active!==true||!Number.isInteger(b.until)||c.round<b.until)continue;
  if(Number.isFinite(e.ac))e.ac+=1; // undo only our delta; do not overwrite other native RK changes
  b.active=false;
 }
}
function npcGearRumDamage(e,projectile=null){
 if(e.npcRum?.active!==true||!(C()?.round<e.npcRum.until))return 0;
 if(projectile&&IT[projectile.def]?.k==='waffe')return 2;
 const s=e.npcGear;if(!npcGearValid(s)||s.owner!==e.id||s.claimed)return 0;
 const w=s.items.find(i=>i.uid===s.slots.main);return w&&IT[w.def]?.k==='waffe'&&w.dur!==0?2:0;
}
function npcGearConsumableTurn(c,e){
 // Deliberate actor-local intent, supplied by a future authorized profile AI.
 // No automatic selection/priority added to existing legacy NPCs.
 const id=e.npcConsumableIntent;if(id===undefined)return false;
 delete e.npcConsumableIntent;
 if(!npcGearConsumableActor(c,e)||!['blendpulver','rumflasche'].includes(id))return false;
 const item=npcGearConsumable(e,id);if(!item)return false;
 if(id==='rumflasche'){
  if(e.familyId!=='NPC-009'||e.npcRum||!Number.isFinite(e.ac)||!Number.isInteger(c.round)||c.round<1)return false;
  if(!npcGearApply(e,{kind:'consume',uid:item.uid,revision:e.npcGear.revision}).ok)return false;
  e.ac-=1;e.npcRum={active:true,until:c.round+3};clog(e.name+' trinkt Rum: +2 Waffenschaden, −1 RK.');return true;
 }
 // Only adjacent, visible targets are supported until range/area is confirmed.
 if(!['NPC-007','NPC-009'].includes(e.familyId)||e.heldBy||!c.g?.h||dHero(e)!==1||gCombat2Line(e,c.g.h)?.blocked!==false)return false;
 if(!npcGearApply(e,{kind:'consume',uid:item.uid,revision:e.npcGear.revision}).ok)return false;
 if(c.decoy>0||(typeof spellcraftDecoys==='function'&&spellcraftDecoys(c)>0)){if(!(typeof spellcraftTakeDecoy==='function'&&spellcraftTakeDecoy(c)))c.decoy--;clog(e.name+' wirft Blendpulver auf ein Trugbild.');return true}
 if(!(c.scVeil&&!spellcraftInNullzone('hero'))&&heroCond('blinded',Math.max(1,H().hc?.blinded||0),e))clog(e.name+' blendet dich mit Pulver.');
 else clog(e.name+' verbraucht sein Blendpulver.');
 return true;
}

// NPC-EQUIPMENT v6/7: ground-only contact traps. Unsupported profiles fail closed.
const NPC_TRAP_PROFILES=Object.freeze({
 giftfalle:Object.freeze({damage:4,cond:'poisoned',rounds:3}),
 blendfalle:Object.freeze({damage:0,cond:'blinded',rounds:1}),
 eisenfalle:Object.freeze({damage:6,root:true}),
 brandfalle:Object.freeze({damage:6,element:'feuer',nativeElementProc:true}),
 schlingenfalle:Object.freeze({damage:0,cond:'slowed',rounds:2,proneSG:12}),
 netzfalle:Object.freeze({damage:0,netRadius:1})
});
function npcGearTrapPlanner(){
 return typeof JAG!=='undefined'&&typeof JAG?.kampfFallenTrigger==='function'?JAG.kampfFallenTrigger:null;
}
function npcGearTrapStateValid(c){
 if(c?.npcTraps===undefined)return c?.npcTrapStock===undefined&&c?.npcTrapRevealed===undefined;
 if(!Array.isArray(c.npcTraps)||!Array.isArray(c.en))return false;
 const seen=new Set(),cells=new Set();
 for(const t of c.npcTraps){
  if(!t||typeof t.uid!=='string'||!/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(t.uid)||seen.has(t.uid)||!Object.hasOwn(NPC_TRAP_PROFILES,t.def)||IT[t.def]?.k!=='werkzeug'||!c.en.some(e=>e.id===t.owner)||!Number.isInteger(t.x)||!Number.isInteger(t.y)||!inG(t.x,t.y)||!['armed','spent','disarmed','recovered','claimed'].includes(t.state))return false;
  seen.add(t.uid);const cell=gk(t.x,t.y);if(t.state==='armed'){if(cells.has(cell))return false;cells.add(cell)}
  if(c.en.some(e=>e.npcGear?.items?.some(i=>i.uid===t.uid))||c.npcGround?.some(g=>g.item?.uid===t.uid))return false;
 }
 if(c.npcTrapRevealed!==undefined&&(!Array.isArray(c.npcTrapRevealed)||new Set(c.npcTrapRevealed).size!==c.npcTrapRevealed.length||c.npcTrapRevealed.some(uid=>!seen.has(uid))))return false;
 if(c.npcTrapChecks!==undefined&&(!Array.isArray(c.npcTrapChecks)||c.npcTrapChecks.some(q=>!q||!seen.has(q.uid)||typeof q.actor!=='string')||new Set(c.npcTrapChecks.map(q=>JSON.stringify([q.uid,q.actor]))).size!==c.npcTrapChecks.length))return false;
 if(c.npcTrapStock!==undefined){
  if(!Array.isArray(c.npcTrapStock))return false;
  const stock=new Set();
  for(const i of c.npcTrapStock){if(!i||stock.has(i.uid)||!c.npcTraps.some(t=>t.uid===i.uid&&t.def===i.def)||i.units!==undefined)return false;stock.add(i.uid);}
 }
 return true;
}
function npcGearTrapPlacement(c,e,q,old,ground,prepared=false){
 if(!q||!Number.isInteger(q.x)||!Number.isInteger(q.y)||(!prepared&&gDistP(q.x,q.y,e)!==1)||!gFree(q.x,q.y))return null;
 if(!npcGearValid(old)||old.owner!==e.id||old.claimed||old.revision!==q.revision||old.revision===Number.MAX_SAFE_INTEGER)return null;
 const item=old.items.find(i=>i.uid===q.uid);
 if(!item||!Object.hasOwn(NPC_TRAP_PROFILES,item.def)||IT[item.def]?.k!=='werkzeug'||item.dur===0||!/^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$/.test(item.uid)||c.en.some(a=>a!==e&&a.npcGear?.items?.some(i=>i.uid===item.uid))||c.npcGround?.some(g=>g.item?.uid===item.uid)||ground.some(t=>t.uid===item.uid||(t.state==='armed'&&t.x===q.x&&t.y===q.y)))return null;
 const next=npcGearClone(old);next.items=next.items.filter(i=>i.uid!==item.uid);next.revision++;
 if(!npcGearValid(next))return null;
 return {next,item:npcGearClone(item),trap:{uid:item.uid,def:item.def,owner:e.id,x:q.x,y:q.y,state:'armed'}};
}
function npcGearTrapReveal(c,t){
 c.npcTrapRevealed=[...new Set([...(c.npcTrapRevealed||[]),t.uid])];
}
function npcGearTrapPlace(c,e,q,quick=false){
 if(!npcGearConsumableActor(c,e)||e.heldBy||!['NPC-015','NPC-017'].includes(e.familyId)||!npcGearTrapStateValid(c))return false;
 if(quick&&(e.familyId!=='NPC-017'||!Number.isSafeInteger(c.round)||c.round<1||(e.npcTrapQuickReady||0)>c.round))return false;
 if(!npcGearTrapPlanner()){if(typeof jagdLaden==='function')void jagdLaden();return false}
 const ground=c.npcTraps||[],p=npcGearTrapPlacement(c,e,q,e.npcGear,ground);if(!p)return false;
 e.npcGear=p.next;c.npcTraps=[...ground,p.trap];c.npcTrapStock=[...(c.npcTrapStock||[]),p.item];
 if(quick)e.npcTrapQuickReady=c.round+4;
 if(gCombat2Line(c.g.h,[e.x,e.y])?.blocked===false&&gCombat2Line(c.g.h,[q.x,q.y])?.blocked===false){npcGearTrapReveal(c,p.trap);clog(e.name+(quick?' platziert blitzschnell eine Falle.':' stellt eine Falle auf.'));}return true;
}
function npcGearTrapPrepare(c,e,requests){
 // The authorized encounter-spawn host opens this gate only before initiative.
 // No production profile is spawned by this helper.
 if(!npcGearConsumableActor(c,e)||e.familyId!=='NPC-017'||c.npcTrapPreparationOpen!==true||c.npcPreparedAmbush!==true||c.round!==1||c.moved||e.npcTrapPrepared||!npcGearTrapStateValid(c)||!npcGearTrapPlanner()||!Array.isArray(requests)||requests.length<1||requests.length>2)return false;
 let next=e.npcGear,ground=[...(c.npcTraps||[])],stock=[...(c.npcTrapStock||[])];
 for(const q of requests){
  if(!q||c.g.h[0]===q.x&&c.g.h[1]===q.y)return false;
  const p=npcGearTrapPlacement(c,e,q,next,ground,true);if(!p)return false;
  next=p.next;ground.push(p.trap);stock.push(p.item);
 }
 e.npcGear=next;c.npcTraps=ground;c.npcTrapStock=stock;e.npcTrapPrepared=true;return true;
}
function npcGearTrapQuickTurn(c,e){
 const q=e.npcTrapIntent;if(q?.kind!=='quick')return false;
 delete e.npcTrapIntent;return npcGearTrapPlace(c,e,q,true);
}
function npcGearTrapTurn(c,e){
 const q=e.npcTrapIntent;if(q===undefined)return false;delete e.npcTrapIntent;
 if(q?.kind==='remote')return npcGearTrapRemote(c,e,q);
 if(q?.kind!==undefined&&q.kind!=='place')return false;
 return npcGearTrapPlace(c,e,q);
}
function npcGearTrapPathActive(c,route){
 return !!(c?.npcTraps?.length&&npcGearTrapStateValid(c)&&npcGearTrapPlanner()&&!(typeof spellcraftFormFlying==='function'&&spellcraftFormFlying())&&route.some(([x,y])=>c.npcTraps.some(t=>t.state==='armed'&&cheb(t.x,t.y,x,y)<=2)));
}
const NPC_TRAP_DC=Object.freeze({eisenfalle:12,schlingenfalle:14,giftfalle:14,blendfalle:13,brandfalle:13,netzfalle:15});
function npcGearTrapBeforeStep(c,actor,to){
 if(c!==C()||!c.npcTraps?.length||!npcGearTrapStateValid(c)||!npcGearTrapPlanner())return false;
 const hero=actor==='held',a=hero?null:actor;
 if(hero?(H().hp<=0||(typeof spellcraftFormFlying==='function'&&spellcraftFormFlying())):(!npcGearTrapNetEligible(c,a)||a.kind==='construct'||a.undead===true||[c.scSummon,c.scSummon?.second].some(q=>q?.allyId===a.id&&(q.raised===true||q.key==='todesgriff'))))return false;
 const id=hero?'held':a.id;
 for(const t of c.npcTraps){
  if(t.state!=='armed')continue;
  const d=gDistP(t.x,t.y,{x:to[0],y:to[1],sz:hero?1:a.sz||1});if(d>2)continue;
  if(c.npcTrapRevealed?.includes(t.uid)){if(d===0){clog((hero?'Du hältst':a.name+' hält')+' vor der Falle an.');return true;}continue;}
  if(c.npcTrapChecks?.some(q=>q.uid===t.uid&&q.actor===id))continue;
  (c.npcTrapChecks??=[]).push({uid:t.uid,actor:id});
  const bonus=hero?chkBonus('Wahrnehmung','WEI',false,'trap').bonus:Number.isFinite(a.perceptionBonus)?a.perceptionBonus:Number.isFinite(a.st?.WEI)?md(a.st.WEI):0;
  const r=1+rnd(20),dc=NPC_TRAP_DC[t.def]+(c.en.find(e=>e.id===t.owner)?.familyId==='NPC-017'?2:0);
  if(r===20||(r!==1&&r+bonus>=dc)){npcGearTrapReveal(c,t);clog(hero?'Du entdeckst eine Falle und hältst an.':a.name+' entdeckt eine Falle und hält an.');return true;}
 }
 return false;
}
function npcGearTrapCanDisarm(c,t){
 return !!c&&c===C()&&!c.schleich&&!c.charging&&H().hp>0&&!H().hc?.stunned&&!H().hc?.frozen&&npcGearTrapStateValid(c)&&t?.state==='armed'&&c.npcTrapRevealed?.includes(t.uid)&&cheb(t.x,t.y,...c.g.h)<=1;
}
function npcGearTrapDisarm(c,uid){
 const t=c?.npcTraps?.find(q=>q.uid===uid);if(!npcGearTrapCanDisarm(c,t))return false;
 const q=check('Fingerfertigkeit','GES',NPC_TRAP_DC[t.def],'trap');clog(q.txt);
 if(q.n===1){const owner=npcGearTrapReceipt(c,t,'held');if(owner){t.state='spent';npcGearTrapApplyHero(c,t,owner);}return true;}
 if(!q.ok)return true;
 // Future: successful check opens the disarm minigame before committing the state.
 t.state=q.n===20&&c.npcTrapStock?.some(i=>i.uid===t.uid)?'recovered':'disarmed';clog(IT[t.def].n+' entschärft.');return true;
}
// Claim only actual, eligible instances. No random equipment replacement or implicit
// conversion of NPC counted ammunition into the legacy reusable hero ammo item.
function npcGearLootProfile(e){return !!e&&e.tier==='normal'&&/^NPC-[0-9]{3}$/.test(e.familyId||'')&&e.npcGear!==undefined;}
function npcGearLootDead(e){return Number.isFinite(e?.hp)&&e.hp<=0&&!e.fled&&!e.yielded&&!e.summon;}
function npcGearVictoryReady(c){
 return c===C()&&!c.duel&&H().hp>0&&Array.isArray(c.en)&&c.en.every(e=>Number.isFinite(e.hp)&&(e.hp<=0||e.fled||e.yielded))&&Array.isArray(S.inv?.items);
}
function npcGearLootOwnership(c){
 if(!npcGearVictoryReady(c)||!npcGearGroundValid(c)||!npcGearTrapStateValid(c))return false;
 const seen=new Set(),actors=new Set(),add=i=>{if(!i||typeof i.uid!=='string'||!i.uid||seen.has(i.uid))return false;seen.add(i.uid);return true;};
 for(const i of S.inv.items)if(!add(i))return false;
 for(const e of c.en){
  if(typeof e.id!=='string'||!e.id||actors.has(e.id))return false;actors.add(e.id);
  if(e.npcGear!==undefined){
   if(!npcGearValid(e.npcGear)||e.npcGear.owner!==e.id)return false;
   for(const i of e.npcGear.items)if(!add(i))return false;
  }
 }
 for(const g of c.npcGround||[])if(!actors.has(g.from)||!add(g.item))return false;
 for(const t of c.npcTraps||[])if(t.state!=='claimed'&&!add(t))return false;
 return true;
}
function npcGearLootItem(i){const o=npcGearClone(i);o.placed=false;delete o.npcAttachedTo;return o;}
function npcGearTrapClaimRecovered(c){
 if(!npcGearLootOwnership(c))return [];
 const entries=(c.npcTraps||[]).filter(t=>t.state==='recovered').map(t=>({t,i:c.npcTrapStock?.find(q=>q.uid===t.uid)}));
 if(entries.some(q=>!q.i))return [];
 const out=entries.map(q=>npcGearLootItem(q.i));S.inv.items.push(...out);for(const q of entries)q.t.state='claimed';return out;
}
function npcGearClaimVictory(c){
 if(!npcGearLootOwnership(c))return {ok:false,items:[],blocked:[],reason:'ownership-or-outcome'};
 const owners=c.en.filter(e=>npcGearLootProfile(e)&&npcGearLootDead(e));
 const out=[],patches=[],ground=new Set(),blocked=[];
 for(const e of owners){
  const s=e.npcGear;
  if(s.claimed)continue;
  // Do not partially claim special stocks before their player lifecycle is ready.
  if(s.items.some(i=>IT[i.def].k==='munition'&&!npcHeroAmmoStackSupported(i))){blocked.push(e.id);continue;}
  const draft={...e,npcGear:npcGearClone(s)};
  const claim=npcGearApply(draft,{kind:'claim-defeated',revision:s.revision,outcome:'defeated'});
  if(!claim.ok)return {ok:false,items:[],blocked:[],reason:'claim-state'};
  patches.push({e,next:draft.npcGear});out.push(...claim.items.map(npcGearLootItem));
  for(const g of c.npcGround||[])if(g.from===e.id){ground.add(g);out.push(npcGearLootItem(g.item));}
 }
 const traps=(c.npcTraps||[]).filter(t=>t.state==='recovered').map(t=>({t,i:c.npcTrapStock?.find(q=>q.uid===t.uid)}));
 if(traps.some(q=>!q.i))return {ok:false,items:[],blocked:[],reason:'trap-stock'};
 out.push(...traps.map(q=>npcGearLootItem(q.i)));
 // All validation and cloning precedes mutation; final native victory save persists both sides.
 S.inv.items.push(...out);for(const p of patches)p.e.npcGear=p.next;
 if(ground.size)c.npcGround=c.npcGround.filter(g=>!ground.has(g));
 for(const q of traps)q.t.state='claimed';
 return {ok:true,items:out,blocked};
}
function npcGearTrapRoot(c){
 // scRooted is already respected by spellcraftJumpTargets; extend its native movement gate.
 // The triggering partial turn and next full hero turn are locked.
 c.scRooted=Math.max(Number.isSafeInteger(c.scRooted)?c.scRooted:0,2);
 clog('Du bist festgesetzt und kannst dich nicht bewegen.');
}
function npcGearTrapRootTick(c){
 if(Number.isSafeInteger(c.scRooted)&&c.scRooted>0&&--c.scRooted===0)delete c.scRooted;
 for(const a of c.allies||[])if(Number.isSafeInteger(a.scRooted)&&a.scRooted>0&&--a.scRooted===0)delete a.scRooted;
 for(const a of c.allies||[])if(a.npcTrapStoodRound!==undefined&&a.npcTrapStoodRound!==c.round)delete a.npcTrapStoodRound;
 if(c.npcTrapStoodRound!==undefined&&c.npcTrapStoodRound!==c.round)delete c.npcTrapStoodRound;
}
function npcGearTrapCanStand(c){
 return !!c&&c===C()&&c.npcTrapProne===true&&!c.moved&&!c.scRooted&&!c.schleich&&!c.charging&&H().hp>0&&!H().hc?.stunned&&!H().hc?.frozen;
}
function npcGearTrapStand(c){
 if(!npcGearTrapCanStand(c))return false;
 delete c.npcTrapProne;c.moved=1;c.npcTrapStoodRound=c.round;c.rc11MoveBonus=0;c.rc11C04Start=false;
 clog('Du stehst auf. Deine Bewegung ist verbraucht.');return true;
}
function npcGearTrapReceipt(c,t,targetId){
 const owner=c.en.find(e=>e.id===t.owner),plan=npcGearTrapPlanner();if(!owner||!plan)return null;
 const siteId='arena:'+owner.id;
 const r=plan({verified:true,consumed:false,eventId:t.uid,siteId,actorId:owner.id,contextConfirmed:true,kind:'trap',trapId:t.uid,targetId,trapProfileId:t.def,triggerConfirmed:true,targetEligible:true,armed:true,nativeTrapConfirmed:true,siteMatchConfirmed:true});
 return r?.kind==='native-trap-trigger'&&r.trapId===t.uid&&r.targetId===targetId&&r.profile===t.def&&r.receipt?.eventId===t.uid&&r.receipt?.siteId===siteId&&r.receipt?.actorId===owner.id?owner:null;
}
function npcGearTrapNetEligible(c,a){
 return !!a&&Number.isFinite(a.hp)&&a.hp>0&&['tier','summon','construct'].includes(a.kind)&&a.art!=='tier:falke'&&Number.isInteger(a.x)&&Number.isInteger(a.y)&&!c.en.includes(a);
}
function npcGearTrapNet(c,t){
 const radius=NPC_TRAP_PROFILES.netzfalle.netRadius;
 if(H().hp>0&&!(typeof spellcraftFormFlying==='function'&&spellcraftFormFlying())&&cheb(t.x,t.y,...c.g.h)<=radius)npcGearTrapRoot(c);
 for(const a of allyAll(c))if(npcGearTrapNetEligible(c,a)&&gDistP(t.x,t.y,a)<=radius){
  a.scRooted=Math.max(Number.isSafeInteger(a.scRooted)?a.scRooted:0,2);clog(a.name+' ist im Netz festgesetzt.');
 }
}
function npcGearTrapOnAllyStep(c,a){
 if(c!==C()||!c.npcTraps?.length||!npcGearTrapStateValid(c)||!npcGearTrapNetEligible(c,a)||!allyAll(c).includes(a))return false;
 const t=c.npcTraps.find(t=>t.state==='armed'&&gDistP(t.x,t.y,a)===0);
 if(!t||!npcGearTrapReceipt(c,t,a.id))return false;
 t.state='spent';npcGearTrapReveal(c,t);clog(IT[t.def].n+' löst aus!');npcGearTrapApplyAlly(c,t,a);return true;
}
function npcGearTrapApplyAlly(c,t,a){
 const p=NPC_TRAP_PROFILES[t.def],element=p.element||'phys';
 if(p.damage&&!allyHurt(c,a,dice(1,p.damage),element,{name:IT[t.def].n}))return;
 if(p.netRadius){npcGearTrapNet(c,t);return;}
 if(p.root)a.scRooted=Math.max(a.scRooted||0,2);
 if(p.cond)allyCond(c,a,p.cond,p.rounds);
 if(p.proneSG){const r=1+rnd(20),b=Number.isFinite(a.st?.GES)?md(a.st.GES):0;if(r===1||(r!==20&&r+b<p.proneSG))a.npcTrapProne=true;}
 if(p.nativeElementProc){const ec=ELCOND[element];if(ec&&Math.random()<ec[1]*.6)allyCond(c,a,ec[0],2);}
}
function npcGearTrapSnare(c,owner,p){
 const old=H().hc?.slowed||0;
 if(heroCond('slowed',Math.max(p.rounds,old),owner)&&(!old||Number.isFinite(c.rc11SlowUntil)))c.rc11SlowUntil=Math.max(c.rc11SlowUntil||0,c.round+(H().hc?.slowed||0));
 const result=check(null,'GES',p.proneSG,'trap');
 if(!result.ok){c.npcTrapProne=true;clog('Du wirst niedergeworfen. '+result.txt);}
 else clog('Du bleibst auf den Beinen. '+result.txt);
}
function npcGearTrapApplyHero(c,t,owner){
 const p=NPC_TRAP_PROFILES[t.def],element=p.element||'phys';
 const got=p.damage?hurtHero(dice(1,p.damage),element,owner):0;
 if(H().hp<=0)return;
 if(p.root)npcGearTrapRoot(c);
 if(p.netRadius){npcGearTrapNet(c,t);return;}
 if(p.proneSG){npcGearTrapSnare(c,owner,p);return;}
 if(p.cond)heroCond(p.cond,Math.max(p.rounds,H().hc?.[p.cond]||0),owner);
 if(p.nativeElementProc&&got>0){const ec=ELCOND[element];if(ec&&Math.random()<ec[1]*.6)heroCond(ec[0],Math.max(2,H().hc?.[ec[0]]||0),owner);}
}
function npcGearTrapRemote(c,e,q){
 if(!npcGearConsumableActor(c,e)||e.heldBy||e.familyId!=='NPC-017'||!Number.isSafeInteger(c.round)||c.round<1||(e.npcTrapRemoteReady||0)>c.round||!npcGearTrapStateValid(c)||!q||typeof q.targetId!=='string')return false;
 const t=c.npcTraps?.find(t=>t.uid===q.uid&&t.owner===e.id&&t.state==='armed'&&['brandfalle','blendfalle','netzfalle'].includes(t.def));
 if(!t||gDistP(t.x,t.y,e)>4||gCombat2Line(e,[t.x,t.y])?.blocked!==false)return false;
 const h=q.targetId==='held',a=h?null:allyAll(c).find(z=>z.id===q.targetId);
 if(h?(H().hp<=0||(typeof spellcraftFormFlying==='function'&&spellcraftFormFlying())||cheb(t.x,t.y,...c.g.h)>1):(!npcGearTrapNetEligible(c,a)||gDistP(t.x,t.y,a)>1))return false;
 const owner=npcGearTrapReceipt(c,t,q.targetId);if(!owner)return false;
 t.state='spent';e.npcTrapRemoteReady=c.round+3;npcGearTrapReveal(c,t);clog(e.name+' löst '+IT[t.def].n+' aus der Ferne aus!');
 if(t.def==='netzfalle')npcGearTrapNet(c,t);
 else if(h)npcGearTrapApplyHero(c,t,owner);
 else if(t.def==='blendfalle')allyCond(c,a,'blinded',1);
 else if(allyHurt(c,a,dice(1,6),'feuer',{name:IT[t.def].n})&&Math.random()<ELCOND.feuer[1]*.6)allyCond(c,a,'burning',2);
 return true;
}
function npcGearTrapOnHeroPath(c,path){
 if(c!==C()||!c.npcTraps?.length||!npcGearTrapStateValid(c)||!Array.isArray(path)||(typeof spellcraftFormFlying==='function'&&spellcraftFormFlying()))return 0;
 if(!npcGearTrapPlanner())return 0;
 let count=0;
 for(const [x,y] of path){
  if(H().hp<=0)break;
  const t=c.npcTraps.find(t=>t.state==='armed'&&t.x===x&&t.y===y);if(!t)continue;
  const owner=npcGearTrapReceipt(c,t,'held');if(!owner)continue;
  t.state='spent';count++;npcGearTrapReveal(c,t);clog(IT[t.def].n+' löst aus!');
  npcGearTrapApplyHero(c,t,owner);
 }
 return count;
}

function mkEnemy(e){const L=clamp(Math.round(num(e.level,H().level)),1,H().level+(e.tier==='boss'?2:1));const tier=['normal','elite','boss'].includes(e.tier)?e.tier:'normal';const mult={normal:1,elite:1.6,boss:2.6}[tier];const hp=Math.round((6+L*3)*mult);
 return{id:uid(),name:String(e.name||'Gegner').slice(0,40),ranged:!!e.fernkampf,darkvision:e.darkvision===true||(e.darkvision!==false&&e.element==='schatten'),tier,el:EL[e.element]?e.element:'phys',L,hp,max:hp,ac:11+Math.floor(L/3)+(tier==='elite'?1:tier==='boss'?2:0),atk:2+Math.floor(L/3)+(tier!=='normal'?1:0),dmg:[1+Math.floor(L/6)+(tier==='boss'?1:0),(tier==='normal'?(L<3?4:6):tier==='boss'&&L<5?6:8)],db:Math.floor(L/3),role:ROLES[e.rolle]?e.rolle:autoRole(e.name,tier),boss:bossKey(e,tier),cond:{},sig:tier!=='normal'?pickSig(EL[e.element]?e.element:'phys',tier):null,phase:1,/*B1*/shield:clamp(Math.round(num(e.schild,0)),0,10+L*3),undead:!!e.untot||UNDEAD_RE.test(String(e.name||'')),construct:spellcraftEnemyConstruct(e),hearing:spellcraftEnemyHears(e),desc:String(e.desc||''),veil:e.veil&&VEILN[e.veil.type]?{type:e.veil.type,level:clamp(Math.round(num(e.veil.level,1)),1,5)}:null}}
function rc11CombatLighting(value){return {dark:value==='dark',spellPenaltyPct:value==='dark'?10:0};}
function startCombat(list,lighting=null,{schleich=false}={}){const still=schleich&&typeof blickFolge==='function'?schleichEintritt():null;if(typeof spellcraftVitalitySettle==='function')spellcraftVitalitySettle();list=list.map(x=>{const k=bossKey(x,x.tier);return k?Object.assign({},x,{tier:'boss',element:x.element||BOSSDEF[k].el}):x});S.talk=null;const m=M(),h=H();const c={en:list.slice(0,5).map(mkEnemy),round:1,log:[],target:null,charging:null,queue:[],traps:[],coat:null,castEls:{},first:true,shield:0,hc:{},sw:!S.flags.secondWind,hourglass:hasRelic('stundenglas'),lastEl:null,persist:[],shieldTr:[],range:'nah'};S.combat=c;if(typeof vertragKampf==='function')vertragKampf(c);combatRun('combatStart',c);delete S.spellcraftStoryVeil;c.rc11C04Start=!!globalThis.VC_RC11?.activeArmor(S.inv.items,'C04')&&Math.random()<.1;c.lighting=rc11CombatLighting(lighting);{const id=m.rc11Flags?.b18Formula;const f=globalThis.VC_RC11?.runeFormulas.find(f=>f.id===id);if(f){if(rc11DiscoverRune(id)){clog('Runenformel entdeckt: '+f.name);}}}c.env=envFor(U.envHint);wardTick();
 for(const e of c.en){if(m.fearStart&&Math.random()<.5)spellcraftEnemyWrite(e,"feared",'set',1);if(m.poisonStart)spellcraftEnemyWrite(e,"poisoned",'set',2);if(e.sig==='seuchenatem')spellcraftHeroStatusWrite('poisoned','set',2)}
 if(m.shieldStart){const sh=rc11ShieldAmount(m.shieldStart,null);spellcraftShieldAdd(c,sh);clog(`Ein Schild von ${sh} umgibt dich.`)}
 {const rc=globalThis.VC_RC11;if(rc){const p=S.inv.items.filter(i=>i.placed&&IT[i.def]).map(i=>({uid:i.uid,def:i.def,x:i.x,y:i.y,cells:shapeOf(i).cells}));const linked=p.some(i=>i.def==='IX-D01'&&p.some(j=>j.def==='IX-B03'&&rc.adjacent(i,j)));const sh=rc.startShield(c.rc11D01,{combat:'current',adjacent:linked,roll:()=>dice(1,6)});if(sh){c.rc11D01=sh;spellcraftShieldAdd(c,sh.shield);clog('Herz der Maschine: Startschild '+sh.shield+'.')}}}
 const ini=1+rnd(20)+md(h.st.GES)+m.init;const foeIni=10+Math.max(...c.en.map(e=>Math.floor(e.L/2)));c.rc11Initiative={own:ini,enemy:foeIni};if(still){c.schleich=still;clog(`Niemand ahnt etwas: Du bist ${SCHLEICH_NAME[still.art]}.`)}else clog(`Kampfbeginn! Initiative ${ini} gegen ${foeIni}.`);
 c.en.forEach(e=>{if(e.sig)clog(`${e.name} trägt die Signatur „${ECHO[e.sig][0]}“.`)});
 {const canFar=weaponsInBag().some(w=>IT[w.def].tags.some(x=>['Fernwaffe','Feuerwaffe','Stange'].includes(x)))||S.spells.some(sp=>CORES[sp.core]&&CORES[sp.core].k==='dmg');const near=!still&&ini>=foeIni&&!canFar;gInit(c,near);if(typeof blickFolge==='function')blickEnsure(c);if(!still&&ini>=foeIni)clog(canFar?'Du siehst sie kommen und hältst Abstand – Fernkampf und Zauber haben freie Bahn.':'Du bist schneller: Sie stehen schon fast vor dir, der erste Schlag gehört dir.')}
 c.e2={};c.hpStart=maxHp();e2('start',{});fireProcs('start');
 if(still&&c.en.some(e=>e.hp<e.max))schleichEnde(c,'angriff');
 if(!still&&ini<foeIni&&!endCheck()){clog('Die Gegner sind schneller.');enemyTurn();if(!endCheck())heroTurnStart()}
 U.view='story'}
const C=()=>S.combat;
const cSnap=()=>{const c=C(),h=H();return{hp:h.hp,mp:h.mana,en:Object.fromEntries(c.en.map(e=>[e.id,e.hp])),pos:c.g?{h:[...c.g.h],cp:c.g.cp?[...c.g.cp]:null,blick:typeof blickFolge==='function'?blickStand(c):null,e:Object.fromEntries(c.en.map(e=>[e.id,[e.x,e.y]])),al:allyFigures(c),fus:(c.fusF||[]).map(z=>({...z})),t:{...c.g.t},combat2:c.g.combat2?{objects:c.g.combat2.objects.map(o=>({...o})),zones:c.g.combat2.zones.map(z=>({...z}))}:null}:null,ec:Object.fromEntries(c.en.map(e=>[e.id,Object.keys(e.cond||{}).filter(k=>e.cond[k]).join(',')])),hc:Object.keys(h.hc||{}).filter(k=>h.hc[k]).join(','),bf:c.buff&&c.buff.r>0?1:0,sh:c.shield||0}};
const cev=o=>{if(U.rec)(U.evq||(U.evq=[])).push(o)};
/* Kampfeffekte (08a-kampfeffekte.js): Vor einer Technik oder einem Zauber wird ein fx-Ereignis aufgezeichnet, danach
   werden Ziele, Fehlschlag und kritischer Treffer aus den tatsächlich gefallenen Treffern ergänzt. Rein darstellend. */
function fxOpen(fx,o){if(!U.rec)return null;const v={k:'fx',fx,...o};(U.evq||(U.evq=[])).push(v);return v}
function fxClose(v,o){if(!v)return null;if(o)Object.assign(v,o);if(!U.rec)return v;const L=[...U.rec.flatMap(x=>x.ev||[]),...(U.evq||[])],i=L.indexOf(v),ids=[],mi=[];
 for(const x of i<0?[]:L.slice(i+1)){if(x.fxd||x.k!=='hit'&&x.k!=='miss'&&x.k!=='crit')continue;x.fxd=1;if(x.k==='crit')v.crit=1;else if(x.k==='hit'){if(!ids.includes(x.id))ids.push(x.id);if(v.tech&&!v.el&&x.el&&x.el!=='phys')v.el=x.el}else mi.push(x.id)}
 if(!v.ids)v.ids=ids.length?ids:mi;if(!ids.length&&mi.length)v.miss=1;return v}
const fxDrop=v=>{if(v)v.k='fxOff'};
// Zauber: was wirklich geschah (res aus cast0), entscheidet über Kern-, Form- oder Rückfalleffekt.
function fxSpell(v,sp,co,res){if(!v)return;fxClose(v);const f=(FORMS[sp.form]||{}).t,hit=v.ids.length;
 if(['backfire','fizzle','enemyHeal','blocked','delayed','corrupt','persist'].includes(res))return fxDrop(v);
 if(res==='miss'){v.ids=[(target()||{}).id].filter(Boolean);v.miss=1;return}
 if(res==='trap'){v.fx='x:falle';return}
 if(hit){if(co.k!=='dmg')v.fx='x:stoss';return}
 if(f==='coat'&&co.k!=='coat'){v.fx='x:waffe';v.self=1;return}
 if(co.k==='dmg')return res==='heal'?void(v.fx='x:heil',v.self=1):fxDrop(v);
 if(co.k==='haste'&&res!=='haste')return fxDrop(v);v.self=1}
const clog=t=>{C().log.push(t);if(C().log.length>60)C().log.shift();if(U.rec){U.rec.push({t,s:cSnap(),ev:U.evq||[]});U.evq=[]}};
const alive=()=>C().en.filter(e=>e.hp>0&&(!C()._aoe||C()._aoe.has(e.id)));
function target(){const c=C();let t=c.en.find(e=>e.id===c.target&&e.hp>0);if(!t){t=alive()[0];c.target=t&&t.id}return t}
function condDur(rune){return(2+M().condDur)*(rune?2:1)}
// D06/C: the code-owned allowlist contains only separately approved profile exceptions.
// No existing ability has been approved to bypass control protection.
// Never populate this from a save, DM result, player draft or arbitrary cast options.
const VC_CONTROL_EXCEPTIONS=Object.freeze({});
function enemyControlAllowed(e,k,profileId=null){
 if(!e?.cprot||!['stunned','frozen'].includes(k))return true;
 return typeof profileId==='string'&&Object.hasOwn(VC_CONTROL_EXCEPTIONS,profileId)&&
  VC_CONTROL_EXCEPTIONS[profileId].includes(k);
}
// Preserve the exact SET/MAX operation and burn attribution at the native boundary.
function enemyApplyControlAware(e,k,n,profileId=null,kind='set',options){
 if(!e||e.hp<=0||!enemyControlAllowed(e,k,profileId))return false;
 if(options===undefined)spellcraftEnemyWrite(e,k,kind,n);
 else spellcraftEnemyWrite(e,k,kind,n,options);
 return true;
}
function hitEnemy(e,dmg,el,o={}){const c=C(),m=M();if(c.schleich)c.schleich.tat=1;if(e.hp<=0)return 0;const pre={...e.cond},SR=U.e2in?null:U.e2src;sfx('hit');let x=dmg;const rc11B08=SR?.manual&&!U.e2in&&!U.hexOn&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B08');const notes=[],rc11ShieldBefore=e.shield||0;
 if(SR?.manual&&SR.kind==='weapon'&&SR.it&&IT[SR.it.def].tags.includes('Feuerwaffe')&&e.shield>0&&!c.rc11A08&&rc11Neighbors('A08').some(i=>i.uid===SR.it.uid)){const p=rc11Special('A08',1);if(p){c.rc11A08=true;const n=Math.min(e.shield,Math.round(6*p.mul));e.shield-=n;notes.push('Belagerungskern: '+n+' Schild abgebaut');}}
 // Element combinations: one rule set with allies (elementCombo).
 {const rc=elementCombo(e,el,x,{wucht:o.wucht,bonus:k=>(((m.combo||{})[k]||0)+(m.rc11Flags?.c21Combo||0))/100,stun:()=>enemyApplyControlAware(e,'stunned',1),side:()=>alive(),burn:f=>spellcraftEnemyWrite(f,'burning','max',2,{burnWrite:!!(SR?.manual&&!U.e2in)}),heal:l=>healHero(l)});x=rc.x;notes.push(...rc.notes);
  /*B6*/if(rc.spread&&SR&&SR.manual&&!U.e2in)e2('spread',{e,n:rc.spread,manual:1});
  if(rc.notes.includes('taut auf')){if(SR?.manual&&!c.rc11A13){const p=rc11Special('A13',1,{legal:rc11Neighbors('A13').some(i=>IT[i.def].k==='foliant'&&['feuer','frost'].includes(itemEl(i)))});if(p){c.rc11A13=true;spellcraftShieldAdd(c,Math.round(4*p.mul));clog('Thermischer Konverter: Schild erzeugt.');}}if(SR?.manual&&!U.e2in&&m.rc11Flags?.b18Formula==='dampf')spellcraftShieldAdd(c,3);}}
 const combo=notes.some(n=>n.startsWith('Nass + Blitz:'))?'nassblitz':notes.includes('zerschmettert')?'shatter':null;if(SR?.manual&&!U.e2in&&(combo||notes.includes('Wind facht das Feuer an')||notes.includes('taut auf')||notes.some(t=>t.startsWith('Fluch + Blut:')))&&globalThis.VC_RC11?.activeArmor(S.inv.items,'A05'))c.rc11A05Ready=true;if(SR&&SR.manual&&!U.e2in&&!U.hexOn&&globalThis.VC_RC11?.activeArmor(S.inv.items,'A01')&&(combo||notes.includes('Wind facht das Feuer an')||notes.includes('taut auf')||notes.some(t=>t.startsWith('Fluch + Blut:')))){c.rc11Charges=VC_RC11.hexCharge(c.rc11Charges,el);}if(combo==='shatter'&&!U.e2in)e2('shatter',{e,src0:SR});x*=elMult(el,e.el);if(el&&m.elPct[el])x*=1+m.elPct[el]/100;if(!U.e2in)x*=1+(globalThis.VC_RC11?.runeDamagePct(m.rc11Flags?.b18Formula,pre)||0)/100;{const pa=e2On()?e2v('pctAdd',{el}):0;if(pa)x*=1+pa/100}if(!U.e2in){let sp=0;if(e.tier!=='normal')sp+=m.pctElite||0;if(pre.slowed)sp+=m.pctSlow||0;if(pre.cursed)sp+=m.pctCursed||0;if(H().hp<maxHp()/2)sp+=m.pctLow||0;if(combo)sp+=m.pctCombo||0;sp=Math.min(20,sp);if(sp)x*=1+sp/100}if(e.cond.marked)x*=1.5;if(m.condDmg&&(Object.keys(e.cond).length||combo==='nassblitz'))x*=1+m.condDmg/100;if(m.lowHpDmg&&H().hp<maxHp()/2)x*=1+m.lowHpDmg/100;if(m.hunter&&e.tier!=='normal')x*=1.1;if(o.forb)x*=1+Math.floor((H().korr||0)/25)*.1;
 if(globalThis.VC_RC11?.armorDamageFactor&&SR&&SR.manual&&!U.e2in)x*=VC_RC11.armorDamageFactor(S.inv.items,{element:el,conditions:pre,spell:SR.kind==='spell',hp:H().hp,maxHp:maxHp()});if(SR?.manual&&!U.e2in&&!U.hexOn){const b17=Math.max(rc11CreatureBonus(e).damagePct,typeof jagdKunde==='function'?jagdKunde(e):0);if(b17)x*=1+b17/100;}if(e.res&&e.res[el])x*=1-e.res[el]*(1-(SR?.rc11ResIgnore||0))/100;x=Math.max(0,Math.round(x));if(e.scStasis&&x>0){notes.push('in der Zeit erstarrt');x=0}if(e.shield>0&&x>0&&!(typeof spellcraftInNullzone==='function'&&spellcraftInNullzone(e))){const ab=Math.min(e.shield,x);e.shield-=ab;x-=ab;notes.push('Schild fängt '+ab);if(e.shield<=0){notes.push('Schild zerbricht');e2('shieldBreak',{e,manual:!!(SR&&SR.manual)&&!U.e2in,el})}}const wasAlive=e.hp>0;e.hp=Math.max(0,e.hp-x);if(x>0&&e.scCommand?.cmd==='schlaf'){delete e.scCommand;clog(`${e.name} wacht auf.`)};if(SR?.manual&&!U.e2in&&!U.inProc&&['weapon','spell'].includes(SR.kind))gCombat2ActionHighlight(c,{kind:SR.kind,name:SR.src,element:el||'phys',target:e.name,result:e.hp<=0?'defeated':x<=0?'blocked':SR.crit?'critical':'hit'});if(wasAlive&&e.hp<=0&&SR?.manual&&!U.e2in&&!e.summon&&!e.rc11SoulCounted){e.rc11SoulCounted=true;const it=S.inv.items.find(i=>i.placed&&i.def==='IX-C20');if(it)it.rc11Souls=globalThis.VC_RC11.soulCharge(it.rc11Souls,{active:true,eligible:true});}if(el==='feuer'&&e.cond.chilled)spellcraftEnemyWrite(e,"chilled",'clear');if(wasAlive&&e.hp<=0){e2('kill',{e,el,pre,manual:!!(SR&&SR.manual),kind:SR&&SR.kind,grip:U.e2grip});if(m.soul)healHero(1+m.soul);if(m.killMana)H().mana=Math.min(maxMana(),H().mana+m.killMana);fireProcs('kill')}
 const tr=o.tr||[];const ec=(tr.includes('splitter')&&el==='frost')?null:ELCOND[el];if(ec&&e.hp>0){let[k,p]=ec;if(k==='wet'&&e.cond.wet&&el==='frost'){k='frozen';p=.5}if(k==='frozen'&&e.cond.chilled)p+=.1;p+=globalThis.VC_RC11?.runeConditionBonus(m.rc11Flags?.b18Formula,k)||0;if(SR?.manual)p+=globalThis.VC_RC11?.conditionChanceBonus(S.inv.items,k,el)||0;if(SR?.manual&&SR.kind==='weapon'&&SR.it?.def==='IX-F11'&&SR.ammoEl===el){p+=globalThis.VC_RC11?.resonanceAmmoBonus?.(el,k)||0;if(SR.rc11ResIgnore>0&&rc11AdjTo(SR.it).some(i=>i.def==='IX-A02'))p+=.1;}if(k==='burning'&&SR?.manual&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B06'))p+=Math.min(.2,.05*rc11Neighbors('B06').filter(i=>itemEl(i)==='feuer'&&['foliant','fokus','runenstein','juwel','waffe','ruestung','schild','schmuck'].includes(IT[i.def].k)).length);if(k==='poisoned'&&SR?.manual&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B05'))p+=Math.min(.2,.05*rc11Neighbors('B05').filter(i=>IT[i.def].use?.throw?.cond==='poisoned').length);if(k==='wet'&&el==='frost'&&!pre.wet&&SR?.manual&&!U.hexOn&&SR.kind==='spell'&&!c.rc11A14&&globalThis.VC_RC11?.activeArmor(S.inv.items,'A14')){c.rc11A14=true;p+=.15;}if(Math.random()<p+(o.condBonus||0)+e2cpp(k,SR)){if(k==='wet'&&e.cond.wet){}else if(!enemyControlAllowed(e,k)){notes.push('Kontrollschutz')}else{spellcraftEnemyWrite(e,k,['frozen','stunned'].includes(k)?'set':'max',['frozen','stunned'].includes(k)?1:Math.min(5,condDur(o.bind)+((m.durPlus||{})[k]||0)),{burnWrite:!!(k==='burning'&&SR?.manual&&!U.e2in)});if(k==='frozen')spellcraftEnemyWrite(e,'wet','clear');notes.push(COND[k]);e2('cond',{e,k,pre,manual:!!(SR&&SR.manual),act:SR});}}}
 if(SR?.manual&&!U.hexOn&&SR.kind==='weapon'&&SR.ammoEl===el&&SR.it&&IT[SR.it.def].tags.includes('Feuerwaffe')&&c.g&&globalThis.VC_RC11?.activeArmor(S.inv.items,'A08')&&!SR.rc11A08Spread){const k=ELCOND[el]?.[0];if(k&&e.cond[k]>0&&notes.includes(COND[k])){SR.rc11A08Spread=true;if(Math.random()<(SR.it.def==='IX-F05'&&rc11AdjTo(SR.it).some(i=>i.def==='IX-A08')?.4:.3)){for(const f of alive().filter(f=>f!==e&&eCells(f).some(([x,y])=>eCells(e).some(([a,b])=>cheb(x,y,a,b)<=1)))){if(!enemyControlAllowed(f,k))continue;spellcraftEnemyWrite(f,k,'max',e.cond[k],{burnWrite:k==='burning'});}notes.push('Belagerungskern: Elementarzustand ausgebreitet');}}}
 if(o.cond&&e.hp>0){const profileId=SR?.kind==='spell'?SR.coreId:null;if(enemyApplyControlAware(e,o.cond,condDur(o.bind),profileId,'set',{burnWrite:!!(o.cond==='burning'&&SR?.manual&&!U.e2in)}))notes.push(COND[o.cond]);else notes.push('Kontrollschutz')}
 if(e.hp>0){if(tr.includes('eisnebel')){spellcraftEnemyWrite(e,"slowed",'set',condDur(o.bind));notes.push('Verlangsamt')}if(tr.includes('blendend')||(tr.includes('rauch')&&Math.random()<.5)){spellcraftEnemyWrite(e,"blinded",'set',condDur(o.bind));notes.push(tr.includes('rauch')?'im Rauch geblendet':'Geblendet')}if(tr.includes('gift')){spellcraftEnemyWrite(e,"poisoned",'set',condDur(o.bind));notes.push('Vergiftet')}if(tr.includes('glut')&&e.cond.burning&&notes.includes('Brennend'))spellcraftEnemyWrite(e,"burning",'extend',2)}
 if(SR?.manual&&!U.e2in&&!U.hexOn&&e.hp>0){const rc=globalThis.VC_RC11,items=S.inv.items;
 if(!pre.poisoned&&e.cond.poisoned&&!c.rc11B10&&rc?.activeArmor(items,'B10')){c.rc11B10=true;healHero(dice(1,4));clog('Naturresonanz: Heilung durch eigene Vergiftung.');}
 if(!pre.blinded&&e.cond.blinded&&!c.rc11B12&&rc?.activeArmor(items,'B12')){c.rc11B12=true;spellcraftShieldAdd(c,5);clog('Morgenröte: Schild 5.');}
 if(el==='schatten'&&pre.poisoned&&x>0&&rc?.activeArmor(items,'B05')&&Math.random()<.2)spellcraftEnemyWrite(e,"blinded",'max',condDur());
 if(el==='frost'&&!pre.wet&&e.cond.wet&&rc?.activeArmor(items,'C08')&&Math.random()<.05)spellcraftEnemyWrite(e,"wet",'extend',1);
 if(!pre.poisoned&&e.cond.poisoned&&SR.kind==='spell'&&el==='natur'&&!c.rc11A18){const p=rc11Special('A18',1);if(p){c.rc11A18=true;healHero(Math.round(3*p.mul));}}
 }
 if(tr.includes('durst')&&x>0)healHero(2);
 if(SR&&SR.p===e.id&&!SR.done){SR.done=1;U.e2h=e2('hit',{...SR,act:SR,e,el:el||'phys',pre,primary:true,combo,n:x})}
 const mul=elMult(el,e.el);const tag=mul>1?' (Schwäche!)':mul<1?' (resistent)':'';cev({k:'hit',id:e.id,n:x,el:el||'phys',mul,ko:e.hp<=0,sp:SR&&SR.kind==='spell'?1:0});
 clog(`${o.src||'Treffer'}: ${e.name} erleidet ${x} ${EL[el||'phys'][0]}-Schaden${tag}${notes.length?' – '+[...new Set(notes)].join(', '):''}.${e.hp<=0?' '+e.name+' fällt!':''}`);
 if(e.tier==='boss'&&e.phase===1&&e.hp>0&&e.hp<e.max/2){e.phase=2;gCombat2EnemyHighlight(c,e,'phase');clog(`${e.name} gerät in Raserei! Zweite Phase.`)}
 if(rc11B08&&x>0){if(!c.rc11B08First){c.rc11B08First=true;if(Math.random()<.1)c.rc11MoveBonus=1;}if(el==='blitz'&&c.rc11MovedTwo&&!c.rc11B08Blitz){c.rc11B08Blitz=true;if(e.hp>0){const old=U.e2in;U.e2in=1;try{hitEnemy(e,dice(1,4),'blitz',{src:'Sturmreiter'});}finally{U.e2in=old;}}}}if(el==='wind'&&SR?.manual&&SR.kind==='spell'&&!U.e2in&&x>0&&e.hp>0&&c.g&&dHero(e)<=1&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B11')&&!SR.rc11B11Checked){SR.rc11B11Checked=true;if(Math.random()<.2){const [hx,hy]=c.g.h,nx=e.x+Math.sign(e.x-hx),ny=e.y+Math.sign(e.y-hy);if(inG(nx,ny)&&gFreeFor(e,nx,ny)){e.x=nx;e.y=ny;if(gTer(nx,ny)==='wasser')spellcraftEnemyWrite(e,"wet",'set',2);clog('Schleier der vier Winde: '+e.name+' zurückgestoßen.');}}}if(SR?.manual&&el==='blitz'&&pre.wet&&!c.rc11A06){const p=rc11Special('A06',1,{legal:e.hp>0});if(p){c.rc11A06=true;const old=U.e2in;U.e2in=1;try{hitEnemy(e,Math.round(dice(1,4)*p.mul),'blitz',{src:'Blitzspulenmodul'});}finally{U.e2in=old;}}}const bp=globalThis.VC_RC11?.shieldBreakPlan(rc11ShieldBefore,e.shield||0,{active:VC_RC11.activeArmor(S.inv.items,'B04'),manual:!!SR?.manual&&!U.e2in,used:!!c.rc11B04Break});if(bp?.mana){c.rc11B04Break=true;H().mana=Math.min(maxMana(),H().mana+bp.mana);clog('Aegis des Arkanums: gegnerischer Schildbruch, bis zu 2 Mana zurück.');}c.lastEl=el;return x}
function rc11Neighbors(id){const rc=globalThis.VC_RC11;if(!rc)return [];const p=S.inv.items.filter(i=>i.placed&&IT[i.def]).map(i=>({...i,cells:shapeOf(i).cells}));return p.filter(j=>p.some(i=>i.def==='IX-'+id&&rc.adjacent(i,j)));}
function rc11EnemySpells(e){if(!e)return [];const out=[];if(e.role==='heiler')out.push({id:'role-heal',name:'Heilzauber',element:'licht'});if(e.role==='beschwoerer')out.push({id:'role-summon',name:'Beschwörung',element:EL[e.el]&&e.el!=='phys'?e.el:'schatten'});return out;}
function rc11SpectrometerSpells(e){const rc=globalThis.VC_RC11;if(!rc||!e)return [];return rc.spectrometer(S.inv.items.filter(i=>i.placed&&IT[i.def]).map(vcRC11InventoryItem),rc11EnemySpells(e));}
function rc11EnemySpellBlocked(e,id){const c=C();if(!c||!rc11EnemySpells(e).some(s=>s.id===id))return false;if(typeof spellcraftInNullzone==='function'&&spellcraftInNullzone(e)){clog(`Nullzone: ${e.name}s Zauber erstickt.`);return true}if(typeof spellcraftFieldSilenced==='function'&&spellcraftFieldSilenced(e)){clog(`Stillefeld: ${e.name}s Zauber bleibt stumm.`);return true}if(typeof spellcraftCounter==='function'&&spellcraftCounter(e,rc11EnemySpells(e).find(s=>s.id===id).name))return true;if(!c.rc11NullWard)return false;c.rc11NullWard=false;clog('Leerenartefakt: gegnerischer Zauber neutralisiert.');return true;}
function rc11ChronometricOptions(){const c=C(),h=H(),rc=globalThis.VC_RC11;if(!c||!rc?.activeArmor(S.inv.items,'A24')||c.rc11SpecialA24)return {positive:[],negative:[]};return {positive:[{key:'buff',turns:c.buff?.r},{key:'halve',turns:c.halve}].filter(p=>rc.chronometricPlan({positive:p,active:true})),negative:['burning','poisoned','bleeding'].map(key=>({key,turns:h.hc?.[key]})).filter(n=>rc.chronometricPlan({negative:n,active:true}))};}
function rc11ChronometricAction(pk,nk){const c=C(),h=H(),rc=globalThis.VC_RC11,o=rc11ChronometricOptions();if(!c||!rc||pk&&!o.positive.some(p=>p.key===pk)||nk&&!o.negative.some(n=>n.key===nk))return false;const plan=rc.chronometricPlan({active:rc.activeArmor(S.inv.items,'A24'),used:!!c.rc11SpecialA24,positive:o.positive.find(p=>p.key===pk),negative:o.negative.find(n=>n.key===nk)});if(!plan||!rc11Special('A24',plan.cost,{numeric:false}))return false;if(plan.extend){if(plan.extend.key==='buff')c.buff.r=plan.extend.turns;else c.halve=plan.extend.turns;}if(plan.shorten){if(plan.shorten.turns)spellcraftHeroStatusWrite(plan.shorten.key,'shorten',plan.shorten.turns);else spellcraftHeroStatusWrite(plan.shorten.key,'clear');}clog('Chronometrischer Kondensator: Zustandsdauer verändert.');return true;}
function rc11DischargeAction(){const c=C(),e=target(),rc=globalThis.VC_RC11;if(!c||!e||!rc?.activeArmor(S.inv.items,'A01'))return false;const p=rc.dischargePlan(c.rc11Charges,{legal:e.hp>0,resistance:0},xs=>pick(xs),()=>1);if(!p)return false;const res=clamp(e.res?.[p.element]||0,0,100);c.rc11Charges=p.remaining;if(Math.random()*100<res||!enemyControlAllowed(e,p.condition)){clog('Akkumulator: '+e.name+' widersteht der Entladung.');return true;}spellcraftEnemyWrite(e,p.condition,'max',['stunned','frozen'].includes(p.condition)?1:condDur(),{burnWrite:p.condition==='burning'});clog('Akkumulator: '+e.name+' – '+COND[p.condition]+'.');return true}
function rc11ShieldAmount(n,el){const rc=globalThis.VC_RC11,items=S.inv.items;let pct=0;if(rc?.activeArmor(items,'B02'))pct+=20+Math.min(20,5*rc11Neighbors('B02').filter(i=>IT[i.def].k==='schild'||(IT[i.def].tags||[]).includes('Defensiv')).length);if(el==='arkan'&&rc?.activeArmor(items,'B04'))pct+=25;if(el==='erde'&&rc?.activeArmor(items,'B09'))pct+=Math.min(20,10*rc11Neighbors('B09').filter(i=>IT[i.def].k==='foliant'&&itemEl(i)==='erde').length);return pct?Math.round(n*(1+pct/100)):n}
function healHero(n){const h=H();if(globalThis.VC_RC11?.armorHealing)n=VC_RC11.armorHealing(S.inv.items,n);const flags=M().rc11Flags||{};const rcHeal=(flags.d02Heal||0)+(flags.b18Formula==='leben'?20:0);if(rcHeal&&n>0)n=Math.round(n*(1+rcHeal/100));if((h.korr||0)>=50)n=Math.ceil(n*.8);const c=C(),mx=maxHp(),over=Math.max(0,h.hp+n-mx);h.hp=Math.min(mx,h.hp+n);if(c&&h.hp>0&&over>=2&&!c.rc11A09){const sh=Math.min(6,Math.floor(over/2)),p=rc11Special('A09',1,{legal:sh>0});if(p){c.rc11A09=true;spellcraftShieldAdd(c,Math.min(6,Math.round(sh*p.mul)));clog('Hextech-Herz: Schild erzeugt.');}}}
function addKorr(n,quiet=false){const h=H(),o=h.korr||0;h.korr=clamp(o+n,0,100);for(const t of[25,50,75,100])if(o<t&&h.korr>=t){const msg={25:'Die verbotene Magie hinterlässt Spuren: Fremde spüren Kälte in deiner Nähe.',50:'Dunkle Adern zeichnen sich unter deiner Haut ab. Heilung wirkt schwächer.',75:'Stimmen flüstern in deinen Träumen. Die Kirche würde dich jagen, wüsste sie davon.',100:'Du bist verderbt. Die Tiefe kennt deinen Namen.'}[t];S.log.push({who:'sys',text:'Korruption '+t+': '+msg,relic:1});if(!quiet)toast('Korruption '+t)}}
function hurtHero(n,el,src,direct=false){sfx('hurt');cev({k:'hurt',el:el||'phys',src:src&&src.id});const h=H(),m=M(),c=C();if(el&&m.resist.includes(el))n=Math.ceil(n/2);{const k=el||'phys',extra=globalThis.VC_RC11?.armorContext(S.inv.items,{hp:h.hp,maxHp:maxHp()}).elRes[k]||0;const memory=c&&k==='phys'&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B22')?3*(c.rc11B22Memory||0):0;const res=(m.elRes[k]||0)+extra+memory;if(res)n=Math.ceil(n*(1-Math.max(0,Math.min(100,res))/100));}if(src&&(!el||el==='phys')){const g=nachSchutz(n,m);if(g<n&&c)clog(`Deine Rüstung fängt ${n-g} Schaden ab.`);n=g}n=e2('hurt',{n,el,phys:!el||el==='phys',src}).n;if(c&&el==='blitz'&&n>0&&!c.rc11A12&&globalThis.VC_RC11?.activeArmor(S.inv.items,'A12')){c.rc11A12=true;n=Math.max(0,n-4);clog('Hextech: Blitzschaden reduziert.')}if(c&&src?.ranged&&direct&&c.en.includes(src)&&!U.e2in&&!U.hexOn&&(!el||el==='phys')&&n>0){const p=rc11SpecialPlan('A10',5,{once:false,numeric:false});if(p&&Math.random()<.02){rc11CommitHexCost(p);clog('Reaktiver Plattenpanzer: Fernkampftreffer negiert.');return 0;}}const _hb=h.hp,rc11BeforeShield=c?.shield||0;if(c&&src&&direct&&c.en.includes(src)&&!U.e2in&&!U.hexOn&&n>0&&!src.ranged&&c.g&&dHero(src)<=1&&globalThis.VC_RC11?.shadowMeleeNegation(S.inv.items,{eligible:true,b21Negate:!!m.rc11Flags?.b21Negate},()=>Math.random())){clog('Schattenrüstung: Nahkampftreffer negiert.');return 0;}if(c&&typeof spellcraftFusionAbsorb==='function')n=spellcraftFusionAbsorb(c,n);if(c&&c.spellcraftShield)n=spellcraftShieldAbsorb(c,n,el,src&&!src.ranged?'melee':'projectile');if(c&&c.spellcraftForm&&typeof spellcraftFormAbsorb==='function')n=spellcraftFormAbsorb(c,n);if(c&&c.shield>0){const tr=c.shieldTr||[],mag=el&&el!=='phys',dbl=mag&&tr.includes('refl_mag');const a=Math.min(c.shield*(dbl?2:1),n);spellcraftShieldConsume(c,dbl?Math.ceil(a/2):a);n-=a;if(a)clog(`Dein Schild fängt ${a} Schaden ab.`);if(src&&src.hp>0){if(a&&((!mag&&tr.includes('refl_phys'))||dbl)){const rf=Math.ceil(a*.5);src.hp=Math.max(0,src.hp-rf);gCombat2ArtifactHighlight(c,'Magischer Schild','reflect',src.name,el||'phys');if(src.hp<=0)gCombat2ArtifactHighlight(c,'Magischer Schild','defeated',src.name,el||'phys','Reflexion');clog(`Reflexion: ${rf} Schaden zurück auf ${src.name}.${src.hp<=0?' '+src.name+' fällt!':''}`)}if(tr.includes('dornen')&&src.hp>0){const d2=dice(1,4);src.hp=Math.max(0,src.hp-d2);gCombat2ArtifactHighlight(c,'Dornenschild',src.hp<=0?'defeated':'counter',src.name,'phys','Dornen');clog(`Dornen: ${src.name} erleidet ${d2}.${src.hp<=0?' '+src.name+' fällt!':''}`)}}}if(c&&src&&direct&&c.en.includes(src)&&EL11.includes(el)&&rc11BeforeShield>(c.shield||0)&&n===0&&!U.e2in&&!U.hexOn&&globalThis.VC_RC11?.activeArmor(S.inv.items,'C05')&&h.mana<maxMana()&&Math.random()<.1){h.mana=Math.min(maxMana(),h.mana+1);clog('Flasche der unendlichen Leere: +1 Mana.');}if(c&&src&&direct&&c.en.includes(src)&&(!el||el==='phys')&&rc11BeforeShield>(c.shield||0)&&n===0&&!U.e2in){const it=S.inv.items.find(i=>i.placed&&i.def==='IX-F09');if(it){const st=rc11WeaponState(it);st.charge=Math.min(Math.min(10,5+(globalThis.VC_RC11?.activeArmor(S.inv.items,'B22')?(c.rc11B22Memory||0):0)),(st.charge||0)+1);}}if(c&&src&&rc11BeforeShield>0&&c.shield===0&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B02')&&Math.random()<.15){for(const e of c.en.filter(e=>e.hp>0&&dHero(e)<=1))e2x(e,dice(1,6),'licht','Bastion');}if(c?.g&&globalThis.VC_RC11?.ownShieldNova({before:rc11BeforeShield,after:c.shield,enemy:!!src&&c.en.includes(src),active:VC_RC11.activeArmor(S.inv.items,'B04'),recursive:!!(U.e2in||U.hexOn),targets:c.en.filter(f=>f.hp>0&&dHero(f)<=1).length},()=>Math.random())){const old=U.e2in;U.e2in=1;try{for(const f of c.en.filter(f=>f.hp>0&&dHero(f)<=1)){const before=f.hp;hitEnemy(f,dice(1,6),'arkan',{src:'Aegis-Nova'});if(f.hp<before)gCombat2ArtifactHighlight(c,'Aegis-Nova',f.hp<=0?'defeated':'nova',f.name,'arkan');if(f.hp>0){const [hx,hy]=c.g.h,nx=f.x+Math.sign(f.x-hx),ny=f.y+Math.sign(f.y-hy);if(inG(nx,ny)&&gFreeFor(f,nx,ny)){f.x=nx;f.y=ny;if(gTer(nx,ny)==='wasser')spellcraftEnemyWrite(f,"wet",'set',2);}}}}finally{U.e2in=old;}}if(c&&src&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B24')&&!c.rc11B24&&h.mana>=3&&n>=maxHp()*.3){c.rc11B24=true;h.mana-=3;n=Math.ceil(n/2);gCombat2ArtifactHighlight(c,'Ungelebter Augenblick','absorb','Held',el||'phys');clog('Ungelebter Augenblick: Schaden halbiert (3 Mana).')}h.hp-=n;if(n>=maxHp()*.35&&h.hp>0)maybeInjure(.35);
 /*B2*/if(c&&n>0&&_hb-h.hp>0)concRoll(c,n,h,m);
 if(c&&src&&c.en.includes(src)&&direct&&!U.e2in&&src.hp>0&&h.hp>0&&c.g&&!src.ranged&&dHero(src)<=1&&n>0){const rc=globalThis.VC_RC11,items=S.inv.items;if(rc?.activeArmor(items,'B06')&&Math.random()<.2)spellcraftEnemyWrite(src,"burning",'max',2);if(rc?.activeArmor(items,'B07')&&Math.random()<.15)spellcraftEnemyWrite(src,"wet",'max',2);if(_hb-h.hp>0&&rc?.activeArmor(items,'B13')&&Math.random()<.2)spellcraftEnemyWrite(src,"bleeding",'max',2);}if(c&&src&&direct&&c.en.includes(src)&&!U.e2in&&!U.hexOn&&_hb-h.hp>0&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B22'))c.rc11B22Memory=Math.min(5,(c.rc11B22Memory||0)+1);if(c&&src&&c.en.includes(src)&&direct&&!U.e2in&&!U.hexOn&&h.hp>0&&_hb-h.hp>0&&(!el||el==='phys')&&!c.rc11A10&&globalThis.VC_RC11?.activeArmor(S.inv.items,'A10')&&rc11Neighbors('A10').some(i=>IT[i.def].k==='ruestung')){c.rc11A10=true;spellcraftShieldAdd(c,4);}if(c&&src&&c.en.includes(src)&&_hb-h.hp>0&&!c.rc11B12Loss&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B12')){c.rc11B12Loss=true;if(h.hp>0&&Math.random()<.15){const k=NEGC.find(k=>h.hc[k]>0);if(k)heroCleanse(k,{src:'Morgenröte'});}}if(c&&src&&c.en.includes(src)&&direct&&!U.e2in&&_hb-h.hp>=8&&h.hp>0&&!c.rc11A19&&globalThis.VC_RC11?.activeArmor(S.inv.items,'A19')){c.rc11A19=true;h.mana=Math.min(maxMana(),h.mana+2);clog('Blutdruckgenerator: bis zu 2 Mana zurück.');}e2('hurtAfter',{n,before:_hb,src,loss:Math.max(0,_hb-h.hp)});if(h.hp<=0)e2('lethal',{});
 const rc11Lethal=h.hp<=0;if(rc11Lethal&&c&&src&&c.en.includes(src)&&!U.e2in){const it=S.inv.items.find(i=>i.placed&&i.def==='IX-C19');const p=globalThis.VC_RC11?.lethalArtifactPlan({active:!!it,charged:!!it&&!it.rc11Spent,used:!!c.rc11C19,lethal:true,enemy:true});if(p){it.rc11Spent=true;c.rc11C19=true;h.hp=1;gCombat2ArtifactHighlight(c,itemName(it),'rescue');clog('Lebensartefakt: tödlichen Treffer überlebt.');}}if(h.hp<=0&&hasRelic('phoenix')&&!S.flags.phoenix){S.flags.phoenix=1;h.hp=1;gCombat2ArtifactHighlight(c,'Phönixfeder','rescue','Held','feuer');clog('Die Phönixfeder glüht auf: Du stehst mit 1 LP wieder auf!')}if(h.hp<=0&&typeof lichtReinkarnation==='function')lichtReinkarnation(c);
 if(!rc11Lethal&&direct&&c?.g&&src&&c.en.includes(src)&&_hb-h.hp>0&&h.hp>0&&!U.e2in&&!U.hexOn&&!U.inProc){rc11DuelCounter(src,true);if(globalThis.VC_RC11?.activeArmor(S.inv.items,'A12')){const targets=c.en.filter(f=>f.hp>0&&dHero(f)<=1);if(targets.length&&Math.random()<.10){const old=U.e2in;U.e2in=1;try{for(const f of targets)hitEnemy(f,dice(1,4),'blitz',{src:'Hextech: Blitzreaktion'});}finally{U.e2in=old;}}}}
 return n}

function weaponsInBag(){return S.inv.items.filter(i=>i.placed&&IT[i.def].k==='waffe'&&npcEquipmentWeaponLegal(i,S.inv.items))}
// RC11 A19: only the explicit regular weapon action can grant the extra attack.
function rc11ManualAttack(it){
 const c=C(),rc=globalThis.VC_RC11;
 const result=attack(it);
 if(result!==true||!c||C()!==c||H().hp<=0||!alive().length||!rc?.activeArmor(S.inv.items,'A19')||!c.rc11Initiative)return result;
 const t=target(),w=IT[it.def];if(!t||!w||!it.placed)return result;
 const rng=w.tags.some(x=>x==='Fernwaffe'||x==='Feuerwaffe'),reach=w.tags.includes('Stange')?2:1;
 if((!rng&&!w.area&&dHero(t)>reach)||(w.ammo&&!M().ammo[it.uid]))return result;
 const root='manual:'+((c.rc11AttackSeq||0)+1);c.rc11AttackSeq=(c.rc11AttackSeq||0)+1;
 const plan=rc.doubleAttack(c.rc11A19Extra,{combat:'current',round:c.round,ownIni:c.rc11Initiative.own,enemyIni:c.rc11Initiative.enemy,root,manual:true,legal:true,committed:true});
 if(!plan)return result;
 // Reserve before resolving, so no nested effect can re-enter this grant.
 c.rc11A19Extra=plan;clog('Blutdruckgenerator: Zusatzangriff!');
 attack(it,{noDouble:true,src:'Blutdruckgenerator'});
 return result;
}
function attack(it,o={}){if(!npcEquipmentWeaponLegal(it,S.inv.items)){clog('Diese Waffe braucht zwei freie Hände (Schild ablegen).');return false}if(typeof spellcraftVeilBreak==='function')spellcraftVeilBreak();const c0=C();if(c0&&c0.g&&!c0._aoe&&(o.all||IT[it.def].area)){c0._aoe=gAoeIds(target());try{return attack0(it,o)}finally{c0._aoe=null}}return attack0(it,o)}
function rc11WeaponState(it){const c=C();if(!c)return {};c.rc11Weapons=c.rc11Weapons||{};return c.rc11Weapons[it.uid]||(c.rc11Weapons[it.uid]={charge:it.def==='IX-F11'&&rc11AdjTo(it).some(i=>i.def==='IX-B03')?1:0});}
function rc11StaffDiscover(el){if(!EL[el]||el==='phys')return;for(const it of S.inv.items.filter(i=>i.placed&&i.def==='IX-F06')){it.rc11Elements=[...new Set([...(it.rc11Elements||[]),el])];}}
function rc11WeaponHit(it,t,pre,loss,crit,manual){const rc=globalThis.VC_RC11,c=C();if(!rc||!c||!manual||!/^IX-F/.test(it.def))return;const state=rc11WeaponState(it),p=rc.legendaryHitPlan(it.def,state,{manual,hit:true,target:t.id,poisoned:!!pre.poisoned,bleeding:!!pre.bleeding,crit,loss,killed:t.hp<=0,eligible:!t.summon&&!t.rc11AxeCounted,approached:t.apR===c.round-1,coil:rc11Neighbors('A06').some(i=>i.uid===it.uid),heart:rc11Neighbors('D01').some(i=>i.uid===it.uid),chrono:rc11Neighbors('B24').some(i=>i.uid===it.uid)});if(!p)return;if(it.def==='IX-F08'&&t.hp<=0)t.rc11AxeCounted=true;Object.assign(state,{charge:p.charge,target:p.target||state.target});if(t.hp>0){if(p.extendPoison&&t.cond.poisoned)spellcraftEnemyWrite(t,"poisoned",'extend',1);if(p.condition&&!t.cprot)spellcraftEnemyWrite(t,p.condition,'set',1);if(p.fear){spellcraftEnemyWrite(t,"feared",'max',2);t.rc11OathFear=1;if(c.g)gPush(t,2,itemName(it));clog(t.name+' weicht vor dem Eidbrecher zurück.');}for(const q of p.extra)if(t.hp>0)e2x(t,dice(...q.dice),q.element,itemName(it));}if(p.splash)for(const e of alive().filter(e=>e!==t&&eCells(e).some(([x,y])=>eCells(t).some(([a,b])=>cheb(x,y,a,b)<=1))))e2x(e,dice(...p.splash.dice),p.splash.element,itemName(it));if(p.echo&&t.hp>0){c.rc11Echoes=c.rc11Echoes||[];c.rc11Echoes.push({id:t.id,n:p.echo});if(it.def==='IX-F10'&&rc11AdjTo(it).some(i=>i.def==='IX-A24')&&Math.random()<.1){const k=['poisoned','bleeding','burning','slowed','chilled','blinded','feared','marked','cursed','wet'].find(k=>t.cond[k]>0);if(k){spellcraftEnemyWrite(t,k,'extend',1);clog('Chronometrischer Kondensator: '+COND[k]+' hält eine Runde länger.');}}}}
function attack0(it,o={}){const c=C(),h=H(),m=M(),w=IT[it.def],t=target();if(!t)return;if(!npcEquipmentWeaponLegal(it,S.inv.items))return false;
 const smod=w.st==='fin'?Math.max(md(h.st.GES),md(rc11EffectiveStat(h,'STR'))):md(rc11EffectiveStat(h,w.st));
 const am=w.ammo?m.ammo[it.uid]:null;if(w.ammo&&!am){clog(`${itemName(it)}: keine Munition daneben im Rucksack!`);return false}
 const rng=IT[it.def].tags.some(x=>x==='Fernwaffe'||x==='Feuerwaffe');const reach=w.npcEquipment?.reach??(IT[it.def].tags.includes('Stange')?2:1);if(!rng&&!o.all&&dHero(t)>reach){clog(`${t.name} ist ${dHero(t)} Felder entfernt – zu weit für ${itemName(it)}. Beweg dich heran (Feld antippen) oder nutze Fernkampf oder Zauber.`);return false}
 const line=rng&&!o.all&&!w.area?gCombat2Line(c.g?.h,t):null;if(line?.blocked){clog('Der Schussweg ist vollständig blockiert.');return false}const counted=!!am&&Object.hasOwn(am,'units');if(npcHeroReloadMode(it,am)&&!counted){clog('Diese Armbrust benötigt passende Bolzen und eine Ladung.');return false}if(counted&&!npcHeroAmmoCommit(it,am,t,o)){clog('Keine passende Munition mit verbleibender Stückzahl.');return false}if(t.veil&&!(typeof spellcraftInNullzone==='function'&&spellcraftInNullzone(t))&&Math.random()<.5){if(counted)delete c.pfeilFlug;c.first=false;cev({k:'miss',id:t.id});clog(`Dein Angriff geht durch ${t.name} hindurch – nur ein Trugbild. (verschleiert)`);return true}
 if(!counted&&typeof jagdPfeilAb==='function')jagdPfeilAb(it,t,o);const rc11Manual=!o.noDouble&&!U.inProc&&!U.e2in,rc11State=rc11Manual&&/^IX-F/.test(it.def)?rc11WeaponState(it):{};const rc11F11Full=rc11Manual&&it.def==='IX-F11'&&(rc11State.charge||0)>=3;if(rc11Manual)c.rc11Attacked=true;const wc=wclass(it.def),ml=wc?mast(wc):0,wasFirst=c.first;const mh=Math.floor(ml/2),mdm=Math.ceil(ml/2),crit=Math.max(15,(o.critAt||(ml>=5?Math.max(18,m.crit-1):m.crit))-(wc?(m.wcCrit[wc]||0):0));
 let adv=o.adv||(c.first&&(h.origin==='gosse'||m.ambush))||t.cond.blinded||!!t.scKneel||!!c.schleich||typeof blickFolge==='function'&&imRuecken(t);if(rc11Manual&&typeof blickFolge==='function'){blickZiel(c);if(imRuecken(t))clog(`Du greifst ${t.name} von hinten an: Vorteil.`)}if(t.scKneel)delete t.scKneel;const X2=e2('pre',{kind:'weapon',it,wc,t,first:wasFirst,manual:!o.noDouble&&!U.inProc,adv:0,pct:0,dmg:0,dmgDice:0,hit:0,crit});if(X2.adv)adv=true;if(c.schleich&&rc11Manual&&imRuecken(t))X2.dmgDice+=1;if(it.def==='IX-F02'&&t.cond.blinded&&rc11AdjTo(it).some(i=>i.def==='IX-B05'))X2.crit--;if(it.def==='IX-F11'&&dHero(t)>=4)X2.crit-=2;const crit2=X2.crit;if(o.hitB)X2.hit+=o.hitB;if(c.wmPS&&c.wmPS.id===t.id&&rng){X2.hit+=c.wmPS.b;c.wmPS=null}const r1=1+rnd(20),r2=1+rnd(20);let n=adv?Math.max(r1,r2):r1;
 const rc11=globalThis.VC_RC11,b15=rng&&rc11?.activeArmor(S.inv.items,'B15'),master=b15&&rc11.masterShot(dHero(t),Math.max(gW(),gH()));const masterPenalty=master?(it.def==='IX-F04'&&S.inv.items.some(i=>i.placed&&i.def==='IX-B15'&&rc11.adjacent({...i,cells:shapeOf(i).cells},{...it,cells:shapeOf(it).cells}))?.15:.30):0;if(b15&&!c.en.some(e=>e.hp>0&&dHero(e)<=1))X2.hit++;if(it.def==='IX-F04'&&!c.moved)X2.hit+=2;if(it.def==='IX-F11')X2.hit+=(rc11State.charge||0);let tot=n+smod+prof()+mh-h.exh+(t.cond.slowed?1:0)+(rng?(dHero(t)>1?1:-2)+gHigh([c.g.h],eCells(t)):0)+(wc?(m.wcHit[wc]||0):0)+(gFlankFoe(t)?2:0)+X2.hit-(line?.attackPenalty||0);c.first=false;
 if(typeof vertragZaehlt==='function'&&rc11Manual&&n<crit2&&(n===1||tot<t.ac)){const a=vertragZaehlt(c,n);if(a){tot+=a-n;n=a}}
 if((n<crit2&&(n===1||tot<(t.ac-(it.def==='IX-F01'&&rc11State.target===t.id?(rc11State.charge||0):0))))||(masterPenalty>0&&Math.random()<masterPenalty)){if(counted)delete c.pfeilFlug;cev({k:'miss',id:t.id});e2('miss',{kind:'weapon',wc,it,t});c.wmLastT=t.id;if(wc&&!o.noDouble&&!U.inProc)mastXP(wc,2*(m.wcXp[wc]||1));gCombat2ActionHighlight(c,{kind:'weapon',name:itemName(it),target:t.name,result:'miss'});clog(`Du greifst ${t.name} mit ${itemName(it)} an: ${n}${sg(smod+prof()+mh-h.exh)} = ${tot} gegen RK ${t.ac} – verfehlt.`);return true}
 const isCrit=n>=crit2;if(isCrit)cev({k:'crit'});cev({k:'swing'});let dmg=dice(w.dice[0]*(isCrit?2:1),w.dice[1])+smod+mdm+it.bonus.dmg+(m.wpn[it.uid]?m.wpn[it.uid].dmg:0);if(wasFirst&&m.ambushDie)dmg+=dice(1,6);if(wc){if(!o.noDouble&&!U.inProc)mastXP(wc,2*(m.wcXp[wc]||1));dmg+=(m.wcDmg[wc]||0);if(wasFirst&&m.wcFirst[wc])dmg+=dice(m.wcFirst[wc],6)}if(h.origin==='gosse'&&(w.st==='fin'||rng))dmg+=dice(Math.floor((h.level+3)/6),6);dmg+=Math.floor(h.level/3)+m.wdmg+(m.rage?Math.floor((1-h.hp/maxHp())*4):0)+(c.buff&&c.buff.r>0?c.buff.dmg:0);if(o.extra)dmg+=dice(o.extra[0],o.extra[1]);dmg+=X2.dmg+(X2.dmgDice?dice(X2.dmgDice,6):0);if(c.retB){dmg+=c.retB;c.retB=0}if(!o.noDouble&&!U.inProc){const hr=talRank('hextechsinn');if(hr&&(it.gems||[]).length)dmg+=hr}if(o.dmgB)dmg=Math.max(1,dmg+o.dmgB);if(!o.noDouble&&!U.inProc&&X2.manual&&!rng&&dHero(t)<=1&&c.rc11A07Ready&&!c.rc11A07&&globalThis.VC_RC11?.activeArmor(S.inv.items,'A07')&&rc11Neighbors('A07').some(i=>i.uid===it.uid)){c.rc11A07=true;c.rc11A07Ready=false;dmg+=3;clog('Hextech: Schwungangriff +3 Schaden.');}if(o.advDie&&adv)dmg+=dice(o.advDie[0],o.advDie[1]);if(c.wmFin&&c.wmFin.id===t.id&&wc==='klinge'){dmg+=c.wmFin.b;c.wmFin=null}if(m.rc11Flags?.d06WeaponPct)dmg*=1+m.rc11Flags.d06WeaponPct/100;if(m.rc11C24?.category==='waffe'&&m.rc11C24.uids.includes(it.uid))dmg*=1.1;if(X2.pct)dmg*=1+X2.pct/100;if(o.multLow&&t.hp<t.max/2)dmg*=o.multLow;else if(o.mult)dmg*=o.mult;
 const el=(m.wpn[it.uid]&&m.wpn[it.uid].el)||(am&&itemEl(am))||itemEl(it)||'phys';if(globalThis.VC_RC11?.legendaryWeaponPct)dmg*=1+VC_RC11.legendaryWeaponPct(it.def,{element:o.el||el,poisoned:!!t.cond.poisoned,targetAC:t.ac,ownAC:AC(m),range:dHero(t)})/100;
 if(rc11Manual)dmg*=1+(rc11?.legendaryChargePct(it.def,rc11State.charge)||0)/100;if(rc11Manual&&am)dmg*=1+rc11AmmoPct(it,am)/100;if(rc11Manual&&it.def==='IX-F11'&&rc11AdjTo(it).some(i=>i.def==='IX-A22')&&rc11SpectrometerSpells(t).length)dmg*=1.15;if(m.elDice[el])dmg+=dice(m.elDice[el],6);if(master)dmg*=1.5;const rc11A05Pending=!rng&&X2.manual&&dHero(t)<=1&&c.rc11A05Ready&&!c.rc11A05&&rc11?.activeArmor(S.inv.items,'A05')&&rc11Neighbors('A05').some(i=>i.uid===it.uid);if(rc11A05Pending)c.rc11A05=true;if(b15&&!c.rc11B15Ammo&&X2.manual){const p={...it,cells:shapeOf(it).cells};const armor=S.inv.items.filter(i=>i.placed&&i.def==='IX-B15').map(i=>({...i,cells:shapeOf(i).cells}));const count=S.inv.items.filter(i=>i.placed&&IT[i.def].k==='munition'&&armor.some(a=>rc11.adjacent(a,{...i,cells:shapeOf(i).cells}))).length;c.rc11B15Ammo=true;dmg+=Math.min(4,count);}if(!rng&&X2.manual&&rc11?.activeArmor(S.inv.items,'B14')&&c.en.filter(e=>e.hp>0&&!e.ranged&&dHero(e)<=1).length===1&&!t.ranged&&dHero(t)<=1)dmg+=2;
 if(c.coat&&c.coat.n>0&&!o.noDouble&&!U.inProc){dmg+=dice(c.coat.d,c.coat.s);c.coat.n--}
 const coatEl=c.coat&&el==='phys'?c.coat.el:null;if(c.coat&&c.coat.n<=0)c.coat=null;
 const src=`${isCrit?'Kritisch! ':''}${itemName(it)} (${n}${sg(smod+prof()+mh-h.exh)})`;
 const area=o.all||w.area,am2=o.all?(o.allMult||.7):.6;const tg=area?alive():[t],rc11Pre={...t.cond},rc11Hp=t.hp;{const _s=U.e2src;U.e2src={kind:'weapon',rc11ResIgnore:rc11F11Full?.25:0,it,wc,crit:isCrit,adv:!!adv,manual:X2.manual,first:wasFirst,ranged:rng,ammoEl:am?itemEl(am):null,p:t.id,src:itemName(it)};U.e2h=null;try{for(const e of tg)hitEnemy(e,area?dmg*am2:dmg,o.el||coatEl||el,{wucht:w.tags.includes('Wucht'),src:(o.src?o.src+': ':'')+src})}finally{U.e2src=_s}}const H2=U.e2h;U.e2h=null;rc11WeaponHit(it,t,rc11Pre,Math.max(0,rc11Hp-t.hp),isCrit,rc11Manual);if(!rng&&!U.inProc&&typeof spellcraftLightContact==='function')spellcraftLightContact(t);if(rc11Manual)rc11LegendaryAfterHit(it,t,Math.max(0,rc11Hp-t.hp),am,rc11F11Full);if(rc11A05Pending&&t.hp>0){const old=U.e2in;U.e2in=1;try{hitEnemy(t,dice(1,6),'arkan',{src:'Arkaner Impulshandschuh'});}finally{U.e2in=old;}}if(!o.noDouble){c.wmLastT=t.id;c.wmHitT={id:t.id,r:c.round}}if(o.onHit){try{o.onHit(t,dmg,isCrit)}catch(err){console.warn('WM',err)}}
 if(t.hp>0&&!area){for(const[ge,gs,gm=1]of(m.wpn[it.uid]&&m.wpn[it.uid].gems)||[])if(t.hp>0)hitEnemy(t,Math.round(dice(1,gs)*gm),ge,{src:'Juwel'});for(const[we,ws]of m.wEl)if(t.hp>0)hitEnemy(t,dice(1,ws),we,{src:'Echo'});const lw=typeof lichtWaffe==='function'?lichtWaffe(it):0;if(lw&&t.hp>0)hitEnemy(t,dice(1,lw),'licht',{src:'Geweihte Waffe'});if(typeof jagdPfeilTrifft==='function')jagdPfeilTrifft(t)}
 if(!U.inProc){fireProcs('hit');if(isCrit)fireProcs('crit')}
 if(wc&&!o.noDouble&&m.wcDouble[wc]&&Math.random()<m.wcDouble[wc]&&alive().length){clog('Echo: ein zweiter Angriff!');attack(it,{...o,noDouble:true,mult:(o.mult||1)*.6})}
 if(H2&&!o.noDouble){if(H2.followOther&&H2.followOther[0].hp>0)e2x(H2.followOther[0],Math.round(dmg*H2.followOther[1]),el,'Folgeschuss');if(H2.follow&&t.hp>0){clog('Echo: Folgeangriff!');attack(it,{...o,noDouble:true,mult:(o.mult||1)*H2.follow})}else if(H2.double&&alive().length)attack(it,{...o,noDouble:true})}if(m.leech){const hb=H().hp;healHero(m.leech);e2('heal',{n:H().hp-hb,leech:1,blood:1})}if(!(e2On()&&H().echoes.includes('giftzahn'))&&m.poison&&Math.random()<.3&&t.hp>0){spellcraftEnemyWrite(t,"poisoned",'set',condDur());clog(t.name+' ist vergiftet.')}
 return true}

function spellStats(sp){const c=CORES[sp.core],f=FORMS[sp.form]||FORMS.geschoss,r=sp.runes||[],m=M();
 let mana=Math.max(1,c.m+f.m+(sp.amp||0)+m.manaCost)+r.reduce((a,id)=>a+RUNES[id][2],0);
 const trs=sp.traits||[];let d=c.dc[0]+(sp.amp||0)+m.spellDice+(['dmg','heal','shield'].includes(c.k)?Math.floor(H().level/5):0)+(trs.includes('splitter')?1:0);let x=f.x;if(trs.includes('rauch'))x*=.9;if(trs.includes('blendend'))x*=.85;if(trs.includes('sanft'))x*=1.25;if(r.includes('siphon'))x*=.85;if(r.includes('stille'))x*=.9;if(sp.el2&&c.k==='dmg'){mana+=1;if(isOpp(c.el,sp.el2))x*=1.7}
 {const sr=spellRank(sp);x*=1+.05*sr;if(sr>=3)d++;if(sr>=5)d++;if(sr>=2)mana=Math.max(1,mana-1-(sr>=4?1:0))}
 let t=f.t;if(r.includes('weite')){if(t==='one'){t='two';x=x/f.x*.8}else if(t==='two'){t='all';x=x/f.x*.6}}
 const lim=1+Math.floor(H().level/3);const risk=Math.max(0,(sp.amp||0)-lim)*10+(r.includes('ueberladung')?10:0);
 let hpCost=r.includes('blutzoll')||wegBlutpreis(c.el)?mana*2:0;if(hasRelic('herz')&&c.el==='leere'){hpCost=mana;x*=2}if(hpCost)mana=0;const rc11RuneCost=globalThis.VC_RC11?.runeManaPlan(S.combat?m.rc11Flags?.b18Formula:null,C()?.rc11Perpetuum,mana,hpCost);if(rc11RuneCost)mana=rc11RuneCost.mana;const rc11VoidDiscount=S.combat&&m.rc11Flags?.d03Full&&!C()?.rc11D03Discount&&!hpCost?Math.min(2,mana):0;mana-=rc11VoidDiscount;const rc11StaffDiscount=S.combat&&!hpCost&&mana>0&&rc11StaffN()>=11&&!C()?.rc11F06Discount?1:0;mana-=rc11StaffDiscount;
 const avg=Math.round((d*(c.dc[1]+1)/2+m.spellDmg+(c.k==='heal'?m.heal:0))*x*(r.includes('spaltung')&&t==='one'?1.8:1));
 return{mana,hpCost,rc11Perpetuum:!!rc11RuneCost?.consume,rc11VoidDiscount,rc11StaffDiscount,d,s:c.dc[1],x,t,risk,maxC:r.includes('ueberladung')?5:3,avg,lim,rounds:f.rounds||0}}
function rc11ChainCost(sps){let used=!!C()?.rc11Perpetuum,voidUsed=!!C()?.rc11D03Discount;let consume=false,consumeVoid=false;const cost=sps.reduce((a,sp)=>{const st=spellStats(sp);let n=st.mana;if(st.rc11Perpetuum){if(used)n++;else{used=true;consume=true;}}if(st.rc11VoidDiscount){if(voidUsed)n+=st.rc11VoidDiscount;else{voidUsed=true;consumeVoid=true;}}return a+n;},0);return {cost,consume,consumeVoid};}
function payCost(st,sp){const h=H();if(st.hpCost){if(h.hp<=st.hpCost)return false;h.hp-=st.hpCost;if(S.combat)S.combat.wegBlut=(S.combat.wegBlut||0)+st.hpCost;if(sp&&S.combat)mgBlood(sp,st.hpCost);return true}if(h.mana<st.mana)return false;h.mana-=st.mana;if(sp&&C()&&st.rc11Perpetuum)C().rc11Perpetuum=true;if(sp&&C()&&st.rc11VoidDiscount)C().rc11D03Discount=true;if(sp&&C()&&st.rc11StaffDiscount)C().rc11F06Discount=true;return true}
function rc11StaffN(){return Math.max(0,...S.inv.items.filter(i=>i.placed&&i.def==='IX-F06').map(i=>new Set((i.rc11Elements||[]).filter(e=>EL11.includes(e))).size));}
function rc11PrismCore(sp){const co=CORES[sp.core]||{};return sp.rc11PrismEl?{...co,el:sp.rc11PrismEl,cond:undefined}:co;}
function rc11KnownElements(){return globalThis.VC_RC11?.prismElements((H().cores||[]).map(k=>CORES[k]))||[];}
function rc11PrismEligibility(sp){return globalThis.VC_RC11?.prismPlan({active:!!globalThis.VC_RC11.activeArmor(S.inv.items,'A16'),used:!!C()?.rc11SpecialA16,manual:true,element:H().rc11PrismEl,known:rc11KnownElements(),core:CORES[sp.core],secondary:!!sp.el2,form:FORMS[sp.form]?.t,traits:sp.traits||[],runes:sp.runes||[]});}
function cast(sp,charged,mult=1,queued=false){if(!queued&&typeof spellcraftVeilBreak==='function')spellcraftVeilBreak();const co=rc11PrismCore(sp),t0=C()?target():null,_s=U.e2src;U.e2src={kind:'spell',coreId:sp.core,el:co.el,manual:!queued&&!U.inProc,p:t0&&t0.id,src:sp.name,cpp:0};const fsrc=U.e2src,fxv=fxOpen('c:'+sp.core,{el:co.el,form:sp.form,ch:charged||0,echo:queued?1:0});let r;try{r=cast_(sp,charged,mult,queued)}finally{U.e2src=_s;fxSpell(fxv,sp,co,fsrc.res);if(fxv&&fsrc.weg)fxv.path=fsrc.weg;if(C()&&!queued&&!U.inProc)C().wmSpellR=C().round;if(C()&&!U.e2core)e2('spell',{el:co.el,sc:co.sc,core:sp.core,manual:!queued&&!U.inProc,ok:true,dmgSpell:co.k==='dmg',e:t0&&t0.hp>0?t0:null,runes:sp.runes||[],cost:(spellStats(sp)||{}).mana||0})}return r}
function cast_(sp,charged,mult=1,queued=false){const c0=C();if(c0&&c0.g&&!c0._aoe&&spellStats(sp).t==='all'){c0._aoe=gAoeIds(target());try{return cast0(sp,charged,mult,queued)}finally{c0._aoe=null}}return cast0(sp,charged,mult,queued)}
// Central combat lighting contract: absent/unvalidated lighting is neutral; B23 removes only darkness penalties.
function rc11SpellLighting(c,items){const l=c?.lighting,immune=!!globalThis.VC_RC11?.activeArmor(items,'B23');let dark=l?.dark===true;const arena=c?.g?.combat2,h=c?.g?.h,L=globalThis.ValcrestCombatLighting;if(arena&&Array.isArray(h)&&L){const field=L.calculate(arena,{dark})[h[0]+','+h[1]];if(field)dark=field.dark;}/* Combat-flagged darkness uses its configured penalty (invalid = none, RC11 contract); darkness only from the arena light map uses the Combat 2 default of 10 %. */const pct=!dark?0:l?.dark===true?(Number.isFinite(l.spellPenaltyPct)?Math.max(0,Math.min(100,l.spellPenaltyPct)):0):10;return {immune,dark,penaltyPct:immune?0:pct,factor:1-(immune?0:pct)/100};}
function cast0(sp,charged,mult=1,queued=false){sfx('spell');if(!queued&&!U.sim)spellUse(sp);const c=C(),h=H(),m=M(),co=rc11PrismCore(sp),st=spellStats(sp),r=sp.runes||[];const mark=(result,target='Held')=>{if(U.e2src?.kind==='spell')U.e2src.res=result;gCombat2ActionHighlight(c,{kind:'spell',name:sp.name,element:co.el,target,result})};
 if(!queued&&Math.random()*100<st.risk+(m.e2risk||0)){const w=rnd(4);if(w===0){const n=dice(2,6);hurtHero(n);mark('backfire');clog(`Magiepatzer! ${sp.name} schlägt zurück: ${n} Schaden.`);return}if(w===1){mark('fizzle');clog(`Magiepatzer! ${sp.name} verpufft in einem Funkenregen.`);return}if(w===2){const e=pick(alive());const n=dice(2,6);const before=e.hp;e.hp=Math.min(e.max,e.hp+n);if(e.hp>before)mark('enemyHeal',e.name);else mark('fizzle',e.name);clog(`Magiepatzer! Wilde Energie heilt ${e.name} um ${n}.`);return}mult*=2;mark('surge');clog('Wilde Magie! Der Zauber entlädt sich doppelt.')}
 if(!queued&&!U.inProc&&m.rc11Flags?.d02Pairs>=2&&Math.random()<.1){h.mana=Math.min(maxMana(),h.mana+1);clog('Waage der Gegensätze: +1 Mana.');}
 let pw=Math.pow(1.5+m.chargeMult,charged)*mult*st.x*rc11SpellLighting(c,S.inv.items).factor;if(!queued&&!U.inProc&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B23')){const p=VC_RC11.starPlan(c.rc11Stars,{element:co.el,offensive:co.k==='dmg',need:S.inv.items.some(i=>i.placed&&i.def==='IX-F06'&&rc11AdjTo(i).some(j=>j.def==='IX-B23'))?2:3});c.rc11Stars=p.state;if(p.bonus){pw*=1+p.bonus/100;clog('Sternenhimmel: +25% Zauberwirkung.');}if(p.mana){h.mana=Math.min(maxMana(),h.mana+p.mana);clog('Sternenhimmel: bis zu 3 Mana zurück.');}}if(co.k==='dmg'||co.chrono)pw*=1+((globalThis.VC_RC11?.spellDamagePct(S.inv.items,co.chrono?'chrono':co.sc,co.el)||0)+(co.chrono?globalThis.VC_RC11?.c04ChronoPct(rc11Neighbors('C04').map(i=>({uid:i.uid,kind:IT[i.def].k,school:IT[i.def].school})))||0:0))/100;if(co.k==='dmg'&&co.el==='schatten'){const soul=S.inv.items.find(i=>i.placed&&i.def==='IX-C20');if(soul)pw*=1+Math.max(0,Math.min(5,Math.trunc(Number(soul.rc11Souls)||0)))*.02;}if(co.k==='dmg'&&co.el==='arkan'&&m.rc11Flags?.b04SpellPct)pw*=1+m.rc11Flags.b04SpellPct/100;if(co.k==='dmg'&&m.rc11Flags?.d06MagicPct)pw*=1+m.rc11Flags.d06MagicPct/100;if(co.fus&&m.fusPct)pw*=1+m.fusPct/100;if(!queued&&!c.fsUsed){c.fsUsed=1;if(m.firstSpell)pw*=1+m.firstSpell/100}/*B4*/const XS=queued&&U.qSnap?Object.assign({},U.qSnap):e2('spellPre',{el:co.el,sc:co.sc,core:sp.core,dmgSpell:co.k==='dmg',t:target(),pct:0,flat:0,dice:0,cpp:0,ch:charged});const snap={pct:XS.pct,flat:XS.flat,dice:XS.dice,cpp:XS.cpp};if(XS.pct)pw*=1+XS.pct/100;if(U.e2src&&U.e2src.kind==='spell')U.e2src.cpp=XS.cpp;if(c.wmSp&&co.k==='dmg'&&!queued&&!U.inProc){XS.flat+=c.wmSp.flat;XS.dice+=c.wmSp.die;c.wmSp=null}
 {const man=!queued&&!U.inProc;const rn=c.resoEl===co.el?(c.resoN||0):0;if(r.includes('resonanz'))pw*=1+.2*Math.min(3,rn);if(man){c.resoN=c.resoEl===co.el?rn+1:1;c.resoEl=co.el}}
 c.castEls[co.el]=(c.castEls[co.el]||0)+1;
 if(!queued&&r.includes('echo'))c.queue.push({sp:clone(sp),mult:.5+m.echoPow,label:'Echo',snap});
 if(!queued&&r.includes('verzoegerung')){c.queue.push({sp:clone(sp),mult:1.3*Math.pow(1.5,charged),label:'Verzögerung',snap});mark('delayed');clog(`${sp.name} wird verzögert und löst nächste Runde aus.`);return}
 const roll=()=>dice(st.d+XS.dice,st.s)+XS.flat+m.spellDmg+Math.floor(h.level/3)+(m.elDice[co.el]?dice(m.elDice[co.el],6):0);
 if(!queued&&(FORB.includes(co.sc)||wegKorr(co)>1)){addKorr(wegKorr(co));if(!U.inProc&&mgCorrupt(sp)){if(U.e2src)U.e2src.res='corrupt';return}}
 let kind=co.k;if(r.includes('umkehr'))kind=kind==='heal'?'dmg':kind==='dmg'?'heal':kind;
 if(kind==='levit'){c.levR=c.round+2+Math.min(2,charged);c.range='fern';mark('levitate');clog(`${sp.name}: Du hebst vom Boden ab und schwebst außer Reichweite (${c.levR-c.round} Runden).`);return}
 if(kind==='deflect'){c.deflR=c.round+3+Math.min(2,charged);mark('deflect');clog(`${sp.name}: Ein flirrendes Kraftfeld umgibt dich und lenkt Angriffe um (${c.deflR-c.round} Runden).`);return}
 if(kind==='haste'){if(c.hasteUsed){clog(`${sp.name}: Die Zeit lässt sich in diesem Kampf kein zweites Mal dehnen.`);return}c.hasteUsed=1;c.haste=1;mark('haste');clog(`${sp.name}: Die Zeit dehnt sich, du handelst sofort noch einmal.`);return}
 if(kind==='heal'){let n=Math.round((roll()+m.heal)*pw);if(co.el==='licht')n=heiligHeilung(n);const hb=H().hp;healHero(n);if(!queued&&!U.inProc&&co.k==='heal'&&H().hp>hb)rc11StaffDiscover(co.el);if(!queued&&!U.inProc&&co.k==='heal'&&H().hp>hb&&H().hp<maxHp()&&globalThis.VC_RC11?.activeArmor(S.inv.items,'C09')&&Math.random()<.1){healHero(dice(1,4));clog('Naturartefakt: zusätzliche Selbstheilung.');}e2('heal',{n:H().hp-hb,over:n-(H().hp-hb),active:1,manual:!queued,el:co.el,blood:co.el==='blut'});if(H().hp>hb)mark('heal');clog(`${sp.name}: Du heilst ${n} LP.`);/*M5D*/if(CLEANSE_PILOT&&!queued&&!U.inProc&&co.k==='heal'&&HEALCL[co.el]){const L=HEALCL[co.el].filter(k=>H().hc&&H().hc[k]);const pref=S.settings&&S.settings.cleanse;const k=L.includes(pref)?pref:L[0];if(k)heroCleanse(k,{manual:true,spell:true,el:co.el,src:sp.name})}return}
 if(kind==='shield'){const n=rc11ShieldAmount(Math.round(roll()*pw),co.el);spellcraftShieldAdd(c,n,sp.traits||[]);if(n>0&&!queued&&!U.inProc)rc11StaffDiscover(co.el);if(n>0)mark('shield');clog(`${sp.name}: Ein Schild von ${n} Punkten umgibt dich.`);return}
 if(kind==='coat'){c.coat={n:1,d:st.d,s:st.s,el:co.el};mark('coat');clog(`${sp.name}: Deine Waffe glüht ${EL[co.el][0].toLowerCase()} – der nächste Treffer +${st.d}W${st.s}.`);return}
 const form=FORMS[sp.form];if(form.t==='trap'){c.traps.push({sp:clone(sp),pw});mark('trap');clog(`${sp.name} liegt als Falle bereit.`);return}
 if(form.t==='coat'){c.coat={n:1,d:st.d,s:st.s,el:co.el};clog(`${sp.name} legt sich um deine Waffe – der nächste Treffer +${st.d}W${st.s} ${EL[co.el][0]}.`);return}
 c.hpb=new Map(c.en.map(e=>[e,Math.max(0,e.hp)]));const opt={forb:FORB.includes(co.sc),cond:co.cond,bind:r.includes('bindung'),src:sp.name,tr:sp.traits||[],condBonus:(sp.traits||[]).includes('furcht')?.3:0};
 if(form.t==='persist'){c.persist=c.persist||[];const pz={sp:clone(sp),pw,left:form.rounds,mode:form.mode};c.persist.push(pz);mark('persist');clog(`${sp.name} nimmt die Gestalt ${form.mode==='all'?'eines Wirbelsturms':form.mode==='hunt'?'einer jagenden Schlange':'eines Drachen'} an und bleibt ${form.rounds} Runden.`);tickPersist(pz);return}
 const t0=target();if(!t0)return;let dealt=0;const direct=st.t==='one'||st.t==='two',reached=new Set(),spellLine=e=>c.g?.combat2?gCombat2Line(c.g.h,e,'spell'):null;const envCells=kind==='dmg'&&!direct?(st.t==='all'?alive().flatMap(e=>eCells(e)):st.t==='two'?[...eCells(t0),...eCells(alive().find(e=>e.id!==t0.id)||t0)]:eCells(t0)).map(([x,y])=>({x,y})):[];
 if(t0.veil&&st.t!=='all'&&Math.random()<.5){mark('miss',t0.name);clog(`${sp.name} trifft nur ein Trugbild von ${t0.name}. (verschleiert)`);return}
 if(st.t==='one'||st.t==='two'){
  let nat=1+rnd(20);const line=spellLine(t0),wert=n=>n+prof()+castMod()+(form.hit||0)-H().exh-(line?.attackPenalty||0);let adjusted=wert(nat);if(line?.blocked){mark('blocked',t0.name);clog(sp.name+' – der Zauberweg ist blockiert.');return;}
  if(typeof vertragZaehlt==='function'&&st.t==='one'&&!queued&&adjusted<t0.ac&&!(sp.form!=='beruehrung'&&nat>=21-gSpellCritRange(t0))){const a=vertragZaehlt(c,nat);if(a){nat=a;adjusted=wert(a)}}
  /* Ranged (non-touch) spell from at least one level above: +5 % crit chance (natural 20 crits, double damage on the primary target). */
  const spCrit=sp.form!=='beruehrung'&&nat>=21-gSpellCritRange(t0);if(spCrit)clog(sp.name+': kritischer Treffer von oben!');
  if(st.t==='one'&&adjusted<t0.ac&&!queued&&!spCrit){mark('miss',t0.name);clog(`${sp.name} verfehlt ${t0.name} (${adjusted} gegen RK ${t0.ac}).`);return}
  const allowed=e=>{const v=spellLine(e);if(v?.blocked)return false;return true;};const impact=(e,amount,options)=>{if(!allowed(e))return 0;reached.add(e);return hitEnemy(e,amount,co.el,options);};
  if(r.includes('spaltung')&&st.t==='one'){/*P2f-2*/const L=[t0,...alive().filter(e=>e!==t0)];const n=L.length>1?3:2;for(let i=0;i<n;i++){const e=L[i%L.length];if(e&&e.hp>0&&allowed(e))dealt+=impact(e,roll()*pw*.6,opt)}}
  else{dealt+=impact(t0,roll()*pw*(spCrit?2:1),opt);if(st.t==='two'){const o=alive().find(e=>e.id!==t0.id);if(o){if(allowed(o))dealt+=impact(o,roll()*pw,opt);else clog(sp.name+' – der zweite Zauberweg ist blockiert.');}}}
  if(r.includes('kette')){let k=.75;for(const e of alive().filter(e=>e.id!==t0.id).slice(0,3)){if(allowed(e))dealt+=impact(e,roll()*pw*k,{...opt,src:'Kette'});k*=.75}}
 }else if(st.t==='self'){dealt+=hitEnemy(t0,roll()*pw,co.el,opt)}else{for(const e of alive())dealt+=hitEnemy(e,roll()*pw,co.el,opt)}
 if(direct&&kind==='dmg')for(const e of reached)for(const [x,y] of eCells(e))envCells.push({x,y});if(envCells.length)gCombat2Reaction(co.el,envCells);if(kind==='dmg'&&dealt>0&&typeof fusForm==='function'){const w=fusForm(sp,co,t0,{pw,roll,opt,reached:direct?reached:new Set(alive())});if(w&&U.e2src?.kind==='spell')U.e2src.weg=w}if(!queued&&!U.inProc&&co.k==='dmg'&&dealt>0)rc11StaffDiscover(co.el);if(!queued&&!U.inProc&&kind==='dmg'&&co.k==='dmg'&&dealt>0){const e=t0.hp>0?t0:alive()[0];if(e){const p=globalThis.VC_RC11?.c02Proc(S.inv.items.filter(i=>i.placed&&IT[i.def]).map(vcRC11InventoryItem));if(p){const old=U.inProc;U.inProc=true;try{hitEnemy(e,dice(...p.dice),p.element,{src:'Prisma der gebrochenen Magie'});}finally{U.inProc=old;}}}}if(!queued&&!U.inProc&&co.k==='dmg'&&dealt>0&&globalThis.VC_RC11?.activeArmor(S.inv.items,'C03')&&Math.random()<.05){const e=t0.hp>0?t0:alive().find(e=>!direct||!spellLine(e)?.blocked);if(e&&(!direct||!spellLine(e)?.blocked)){const old=U.e2in;U.e2in=1;try{hitEnemy(e,dice(1,8),'licht',{src:'Lichtartefakt'});}finally{U.e2in=old;}}}if(r.includes('siphon')&&dealt){const loss=c.en.reduce((a,e)=>a+Math.max(0,(c.hpb.get(e)||0)-Math.max(0,e.hp)),0);const n=Math.round(loss*.3);healHero(n);clog(`Siphon: +${n} LP.`)}
 if(sp.el2&&co.k==='dmg'&&dealt){c.castEls[sp.el2]=(c.castEls[sp.el2]||0)+1;if(isOpp(co.el,sp.el2)){if(Math.random()<.25){const n=Math.max(1,Math.round(dealt*.25));hurtHero(n);clog(`Instabil! ${EL[co.el][0]} und ${EL[sp.el2][0]} reißen aneinander – ${n} Schaden schlägt auf dich zurück.`)}}else{const t1=t0.hp>0?t0:alive().find(e=>!direct||!spellLine(e)?.blocked);if(t1&&(!direct||!spellLine(t1)?.blocked))hitEnemy(t1,roll()*pw*.35,sp.el2,{src:sp.name+' ('+EL[sp.el2][0]+')',tr:sp.traits||[]})}}
 if(co.push){const hit=direct?[...reached]:st.t==='self'?[t0]:alive();for(const e of hit)if(e.hp>0&&e.x!=null)gPush(e,2,sp.name);for(const e of hit){if(e.hp>0&&e.charging&&e.tier!=='boss'){e.charging=0}}clog(`${sp.name} schleudert ${st.t==='one'?t0.name:'die Gegner'} zurück – du hast Abstand.`)}
 if(co.pull&&(!direct||reached.has(t0))){if(t0.hp>0&&t0.x!=null)gPull(t0);if(t0.hp>0){spellcraftEnemyWrite(t0,"marked",'max',2);clog(`${sp.name} reißt ${t0.name} aus dem Gleichgewicht zu dir heran (markiert).`)}}
 if(co.heavy)for(const e of alive())if((!direct||reached.has(e))&&e.cond.slowed&&e.charging&&Math.random()<.5){e.charging=0;clog(`${e.name} wird bleischwer zu Boden gedrückt – der Kraftangriff erstickt.`)}
 if(co.implode)for(const e of alive())if((!direct||reached.has(e))&&e.charging){e.charging=0;clog(`Die Implosion reißt ${e.name} aus dem Aufladen!`)}}

// Gestalten (Wirbelsturm, Schlange, Drache) zeigen ihren Effekt in jeder Runde, in der sie wirken.
function tickPersist(pz){if(pz.mode==='dragon'&&typeof fusOf==='function'&&fusOf(pz.sp))return fusDrache(pz);const v=fxOpen(pz.raw?{Rattenflut:'c:rattenschwarm','Untoter Diener':'c:todesgriff'}[pz.raw.name]||'x:stoss':'x:'+({all:'wirbel',hunt:'schlange'}[pz.mode]||'drache'),{el:pz.raw?pz.raw.el:CORES[pz.sp.core].el,...(pz.sp&&pz.left===(FORMS[pz.sp.form]||{}).rounds?{core:pz.sp.core}:{})});try{tickPersist0(pz)}finally{fxClose(v);if(v&&pz.weg)v.path=pz.weg;delete pz.weg;if(v&&!v.ids.length)fxDrop(v)}}
function tickPersist0(pz){spellcraftDeferredPreflight(pz);spellcraftAdvancePreflight();if(pz.raw){const al=alive();pz.left--;if(!al.length)return;const r=pz.raw;const roll=()=>dice(r.d[0],r.d[1])+(r.b||0);if(pz.mode==='all')for(const e of al)hitEnemy(e,roll(),r.el,{src:r.name,cond:r.cond});else if(pz.mode==='hunt'){const e=al.slice().sort((a,b)=>a.hp-b.hp)[0];hitEnemy(e,roll(),r.el,{src:r.name+' jagt '+e.name})}else{const t=target()||al[0];hitEnemy(t,roll(),r.el,{src:r.name})}return}
 const co=CORES[pz.sp.core],st=spellStats(pz.sp),m=M(),al=alive();pz.left--;if(!al.length)return;const roll=()=>dice(st.d,st.s)+m.spellDmg;const fn=FORMS[pz.sp.form].n.split(' ')[0];const opt={cond:co.cond,src:pz.sp.name+' ('+fn+')',tr:pz.sp.traits||[],bind:(pz.sp.runes||[]).includes('bindung')};
 if(pz.mode==='all'){for(const e of al)hitEnemy(e,roll()*pz.pw,co.el,opt);if(typeof fusSpur==='function')fusSpur(pz,target())}
 else if(pz.mode==='hunt'){const e=al.slice().sort((a,b)=>a.hp-b.hp)[0];hitEnemy(e,roll()*pz.pw,co.el,{...opt,src:opt.src+' jagt '+e.name});if(typeof fusSpur==='function')fusSpur(pz,e)}
 else{const t=target()||al[0];hitEnemy(t,roll()*pz.pw,co.el,opt);const o=alive().find(e=>e.id!==t.id);if(o)hitEnemy(o,roll()*pz.pw*.55,co.el,{...opt,src:pz.sp.name+' (Odem)'})}}
function reveal(id){if(!spellcraftWorldActionAllowed())return;if(!S.combat&&typeof spellcraftStoryForm==='function'&&spellcraftStoryForm()){toast('In Tiergestalt kannst du nicht zaubern.');return}const h=H(),r=h.util[id],[n,type]=UTIL[id];if(h.mana<2){toast('Nicht genug Mana (2 nötig).');return}
 if(S.combat){heroAct(()=>{h.mana-=2;let any=false;for(const e of alive())if(e.veil){if(e.veil.type===type&&r>=e.veil.level){clog(`${n} (Rang ${r}) enthüllt ${e.name}!`);e.veil=null;any=true}else clog(`${n} (Rang ${r}) prallt an ${e.name} ab${e.veil.type===type?' – die Verschleierung ist zu stark':' – falsche Art von Verschleierung'}.`)}if(!any&&!alive().some(e=>e.veil))clog(`${n}: Hier ist nichts verschleiert.`);return true});closeModal();return}
 h.mana-=2;const v=S.veil;let txt;
 if(v&&v.type===type){if(r>=v.level){txt=`${n} (Rang ${r}) durchdringt die Verschleierung der Stufe ${v.level}. Sie ist enthüllt.`;S.veil=null}else txt=`${n} (Rang ${r}) prallt an der Verschleierung ab: Sie ist stärker (Stufe ${v.level}).`}
 else txt=`${n} (Rang ${r}) wird gewirkt. ${v?'Die gespürte Verschleierung ist von anderer Art ('+VEILN[v.type]+') und bleibt.':'Es ist keine Verschleierung bekannt.'}`;
 closeModal();dm({kind:'reveal',text:txt,rank:r,say:'Ich wirke '+n+'.',rollTxt:txt,rollOk:txt.includes('enthüllt')})}
function revealModal(){const h=H();return`<h2>Enthüllungszauber</h2><p class="small mute">Kostet 2 Mana. Gelingt, wenn die Art passt und der Rang mindestens die Stufe der Verschleierung erreicht.${S.veil&&!S.combat?' Gespürt: '+esc(S.veil.hint||'eine Verschleierung')+'.':''}</p><div class="opts">${Object.entries(h.util).map(([k,r])=>`<button class="opt" data-a="reveal" data-v="${k}" ${h.mana<2?'disabled':''}><span>${UTIL[k][0]} · Rang ${r}<br><span class="small mute">${UTIL[k][2]}</span></span><span class="chk">2 Mana</span></button>`).join('')||'<p class="mute">Du kennst noch keinen. Lerne sie im Arkanum.</p>'}<button class="ghost" data-a="close">Abbrechen</button></div>`}
function fireProcs(on){if(U.inProc||!S.combat)return;const m=M();for(const pr of m.procs){if(pr.on!==on||Math.random()>pr.p||!S.combat)continue;const co=CORES[pr.core];if(!co)continue;const pk=pr.src+'|'+pr.core;S.combat.procR=S.combat.procR||{};if(S.combat.procR[pk]===S.combat.round)continue;S.combat.procR[pk]=S.combat.round;if(['dmg'].includes(co.k)&&!alive().length)continue;U.inProc=1;try{clog(`✦ ${pr.src} löst ${co.n} aus!`);cast({id:'proc',name:co.n+' ✦',core:pr.core,form:pr.form||(['heal','shield','haste','levit','deflect'].includes(co.k)?'selbst':co.k==='coat'?'waffe':'geschoss'),runes:[],traits:[],amp:0},0,1,true)}finally{U.inProc=0}}}
/*B3*/const NEGC=['poisoned','burning','bleeding','stunned','slowed','blinded','cursed','feared','frozen','chilled','wet','marked','madness'];
function heroCleanse(k,o={}){const h=H();if(!h.hc||!h.hc[k]||k==='disease'||!NEGC.includes(k))return false;spellcraftHeroStatusWrite(k,'clear');if(S.combat){clog(`${o.src||'Reinigung'}: ${COND[k]||k} entfernt.`);e2('cleanse',{k,manual:!!o.manual,spell:!!o.spell,el:o.el||null})}return true}
const CLEANSE_PILOT=true;const HEALCL={licht:['poisoned','bleeding'],natur:['poisoned','burning']};const RB_PILOT=true;/*M5C*/
function rbTake(owner,root,kind){const c=C();if(!c)return false;c.rb=c.rb||{};const key=owner+'|'+root+'|'+(kind==='hex'?'hex':'fx');if(c.rb[key])return false;if(kind==='hex'){const rk='hexR|'+owner+'|'+c.round;if((c.rb[rk]||0)>=2)return false;c.rb[rk]=(c.rb[rk]||0)+1}c.rb[key]=1;return true}
function heroCond(k,n,source=null){const m=M(),c0=C();if(k==='stunned'&&c0?.rc11B22Memory>=5&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B22')){clog('Eiserne Unsterblichkeit: Betäubung verhindert.');return false;}e2('condHero',{k});if(Math.random()*100<Math.min(100,m.condRes+(typeof spellcraftAuraResist==='function'?spellcraftAuraResist(k):0)+(source==='illusion'&&globalThis.VC_RC11?.activeArmor(S.inv.items,'C18')?15:0)+(globalThis.VC_RC11?.armorConditionResistance(S.inv.items,k)||0)+rc11CreatureBonus(source).conditionResistance+(c0?.rc11B22Memory>=5&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B22')?10:0)+(k==='stunned'&&typeof spellcraftSteadfastPct==='function'?spellcraftSteadfastPct():0)+(k==='stunned'&&typeof vermN==='function'?vermN('stunRes',m):0))){clog('Du widerstehst: '+COND[k]+'.');e2('condResisted',{k,hero:1});return false}{const c=C(),a=globalThis.VC_RC11,items=S.inv.items;if(c&&k==='poisoned'&&n>0&&!c.rc11A20&&a?.activeArmor(items,'A20')){c.rc11A20=true;n--;}if(c&&a?.activeArmor(items,'B24')&&n>0&&Math.random()<.1)n--;if(n<=0)return false;spellcraftHeroStatusWrite(k,'set',n);}return true}
function bestWeapon(ranged){const m=M();const ws=weaponsInBag().filter(w=>!IT[w.def].ammo||m.ammo[w.uid]);if(ranged){const r=ws.find(w=>IT[w.def].tags.includes('Feuerwaffe')||IT[w.def].tags.includes('Fernwaffe'));if(r)return r}return ws[0]||null}
function useAbility(){const c=C(),h=H(),sn=subName();if(!c||!sn||c.used)return;const id=SUBAB[sn][2],nm=SUBAB[sn][3],L=h.level;
 heroAct(()=>{const t=target(),w=bestWeapon(['kugelhagel','zielschuss','doppelschuss'].includes(id));c.used=1;if(id==='banner')fxOpen('f:banner',{self:1,ids:[]});clog(`Fähigkeit: ${nm}!`);if(FORBAB.includes(id))addKorr(1);
  const needW=['hinrichtung','kugelhagel','zielschuss','schattenschritt','blutopfer','gottschlag','klingenwirbel','doppelschuss'];if(needW.includes(id)&&!w){clog('Dafür brauchst du eine Waffe im Rucksack.');c.used=0;return false}
  switch(id){
   case'riposte':c.counter=2;break;
   case'hinrichtung':attack(w,{mult:2,multLow:3,src:nm});break;
   case'kugelhagel':attack(w,{all:true,allMult:.7,src:nm});break;
   case'zielschuss':attack(w,{adv:true,critAt:15,src:nm});break;
   case'taschenspiel':{if(t){enemyApplyControlAware(t,'stunned',1);const cu=dice(2,6)*50;h.cu+=cu;clog(`Du erleichterst ${t.name} um ${fm(cu)}.`);if(Math.random()<.4){const it=rollLoot('beliebig',t.tier);clog('Gestohlen: '+itemName(it))}}break}
   case'doppelganger':c.decoy=(c.decoy||0)+2;break;
   case'spiegelbilder':c.decoy=(c.decoy||0)+3;break;
   case'schattenschritt':attack(w,{adv:true,extra:[2,6],src:nm});if(t&&t.hp>0)spellcraftEnemyWrite(t,"feared",'set',2);break;
   case'blutopfer':c.wegBlut=(c.wegBlut||0)+Math.min(5,h.hp-1);h.hp=Math.max(1,h.hp-5);attack(w,{extra:[3,6],el:'blut',src:nm});break;
   case'puppenfluch':if(t){spellcraftEnemyWrite(t,"cursed",'set',3);spellcraftEnemyWrite(t,"poisoned",'set',3);hitEnemy(t,dice(2,6)+L,'schatten',{src:nm})}break;
   case'rattenflut':c.persist=c.persist||[];const rf={raw:{d:[1,6],b:Math.ceil(L/2),el:'natur',name:'Rattenflut'},left:3,mode:'all'};c.persist.push(rf);tickPersist(rf);break;
   case'gottschlag':{const v=fxOpen('f:gottschlag',{el:'licht'});if(attack(w,{extra:[3,8],el:'licht',src:nm})===false)fxDrop(v);else fxClose(v);break}
   case'banner':c.buff={dmg:2,ac:2,r:3};break;
   case'klingenwirbel':attack(w,{all:true,allMult:.8,src:nm});break;
   case'glutklinge':c.coat={n:4,d:1,s:8,el:'feuer'};break;
   case'schildwall':c.halve=2;break;
   case'runenreflex':spellcraftShieldAdd(c,dice(2,8)+L,['refl_mag','refl_phys']);break;
   case'kampfrausch':c.buff={dmg:4,ac:-2,r:3};break;
   case'baerengeist':spellcraftShieldAdd(c,dice(3,8));c.buff={dmg:2,ac:0,r:2};break;
   case'doppelschuss':attack(w,{src:nm});if(alive().length){attack(w,{src:nm})}break;
   case'schwachstelle':if(t){spellcraftEnemyWrite(t,"marked",'set',3);clog(t.name+' ist markiert: +50 % Schaden.')}break;
   case'inferno':for(const e of alive())hitEnemy(e,dice(4,6)+M().spellDmg,'feuer',{src:nm,cond:'burning'});break;
   case'kettenblitz':if(t){hitEnemy(t,dice(4,6)+M().spellDmg,'blitz',{src:nm});for(const e of alive().filter(e=>e.id!==t.id))hitEnemy(e,(dice(4,6)+M().spellDmg)*.5,'blitz',{src:nm})}break;
   case'beherrschung':if(t){enemyApplyControlAware(t,'stunned',1);spellcraftEnemyWrite(t,"feared",'set',3);clog(t.name+' steht unter deinem Bann.')}break;
   case'diener':c.persist=c.persist||[];const dn={raw:{d:[1,8],b:L,el:'schatten',name:'Untoter Diener'},left:4,mode:'hunt'};c.persist.push(dn);tickPersist(dn);break;
   case'tiefenruf':{const v=typeof vertragRuf==='function'?vertragRuf():{blut:1,schaden:()=>dice(3,10),cond:null},n=dice(v.blut,6);h.hp=Math.max(1,h.hp-n);clog(`Die Tiefe nimmt sich ${n} LP.`);for(const e of alive()){hitEnemy(e,v.schaden(),'leere',{src:nm,cond:'madness'});if(v.cond&&e.hp>0)spellcraftEnemyWrite(e,v.cond,'max',2)}break}
   case'baerengestalt':spellcraftShieldAdd(c,dice(4,8));c.buff={dmg:3,ac:1,r:3};break;
   case'ahnengeister':{const n=dice(3,8)+L;healHero(n);clog(`Die Ahnen heilen dich um ${n}.`);for(const e of alive())spellcraftEnemyWrite(e,"slowed",'set',2);break}
   case'runenfalle':c.traps.push({raw:{d:[3,8],el:'arkan',name:'Runenfalle'}},{raw:{d:[3,8],el:'arkan',name:'Runenfalle'}});break;
   case'geschuetz':c.persist=c.persist||[];const gt={raw:{d:[2,8],b:0,el:'blitz',name:'Geschützturm'},left:3,mode:'target'};c.persist.push(gt);tickPersist(gt);break}
  return true})}
function heroAct(fn){const c=C();if(!c||U.busy||U.play)return;spellcraftTurnPreflight(c);U.cmenu=null;const sim=U.sim;const bridge=globalThis.ValcrestCombatBridge;const cbefore=bridge?.snapshot(c,H());let observed=false;const observeCombat2=()=>{if(observed||!bridge||!cbefore)return;observed=true;try{bridge.observe(c,cbefore,H())}catch(e){console.warn("Combat2 observation",e)}};const s0=sim?null:cSnap();if(!sim)U.rec=[];let r;try{r=fn()}catch(err){U.rec=null;throw err}
 const take=()=>{observeCombat2();const x=U.rec||[];U.rec=null;return x};
 if(r===false){take();render();return}
 if(S.combat&&typeof spellcraftSignalObserve==='function')spellcraftSignalObserve(c);
 if(!S.combat){take();save();render();return}
 c.bonus=false;
 const over=()=>!S.combat||H().hp<=0||!alive().length;
 const play=(after)=>{const st=take();if(btSpd()==='sofort'){let k=0;for(const x of st)for(const v of x.ev||[])if(v.k==='sfx'&&k++<3)setTimeout(()=>{try{SFX[v.s]&&SFX[v.s]()}catch(e){}},k*90)}if(!sim&&!window.__noPlay&&btSpd()!=='sofort'&&st.length&&S.combat){U.play={st,i:-1,cur:s0,after};save();render();return true}return false};
 const finish=()=>{if(!play(()=>{endCheck();save();render()})){endCheck()}};
 if(over()){finish();return}
 if(c.haste){c.haste=0;if(!play(null)){save();render()}return}
 if(c.schleich){if(c.schleich.tat)schleichEnde(c,'angriff');else{schleichRunde(c);if(c.schleich)heroTurnStart();if(over()){finish();return}if(!play(null)){save();render()}return}}
 enemyTurn();if(typeof blickFolge==='function')blickFolge(c);if(over()){finish();return}
 heroTurnStart();if(over()){finish();return}
 if(!play(null)){save();render()}}
function heroTurnStart(){const c=C(),h=H();spellcraftTurnPreflight(c);combatRun('heroTurnBegin',c);c.moved0=!!c.moved;for(const it of S.inv.items.filter(i=>i.placed&&['IX-F04','IX-F11'].includes(i.def))){const st=rc11WeaponState(it);st.charge=globalThis.VC_RC11.legendaryFocus(it.def,st.charge,{attacked:!!c.rc11Attacked,moved:!!c.moved});}c.rc11Attacked=false;c.round++;npcGearRumExpire(c);combatRun('roundStart',c);npcGearTrapRootTick(c);for(const x of c.en)if(x.scRooted&&--x.scRooted<=0)delete x.scRooted;c.moved=0;c.rc11MovedTwo=false;if(c.rc11SlowUntil!=null&&c.round>c.rc11SlowUntil){spellcraftHeroStatusWrite('slowed','clear');delete c.rc11SlowUntil;}if(c.counter>0)c.counter--;if(c.halve>0)c.halve--;if(c.buff&&c.buff.r>0)c.buff.r--;
 for(const k of['burning','poisoned','bleeding'])if(h.hc[k]){const n=dice(1,k==='burning'?6:4);h.hp-=n;clog(`Du leidest unter ${COND[k]}: ${n} Schaden.`);spellcraftHeroStatusWrite(k,'tick',h.hc[k]-1)}
 gCombat2Exposure();gCombat2Tick();if(h.hp<=0)return;
 {const m=M();if(m.regen&&h.hp>0){healHero(m.regen)}if(m.manaRegen)h.mana=Math.min(maxMana(),h.mana+m.manaRegen)}fireProcs('turn');e2('turn',{});
 c.persist=(c.persist||[]);for(const pz of c.persist)tickPersist(pz);c.persist=c.persist.filter(pz=>pz.left>0);
 const q=c.queue;c.queue=[];for(const x of q){clog(`${x.label}: ${x.sp.name} entfaltet sich erneut.`);U.qSnap=x.snap||{pct:0,flat:0,dice:0,cpp:0};try{cast(x.sp,0,x.mult,true)}finally{U.qSnap=null}}
 if(h.hc.stunned&&h.hp>0){spellcraftHeroStatusWrite('stunned','clear');clog('Du bist betäubt und verlierst deinen Zug.');if(!endCheck()){enemyTurn();if(!endCheck())heroTurnStart()}}}
function rc11StormTick(){const c=C();if(!c?.rc11Storm)return false;const z=c.rc11Storm;for(const e of alive().filter(e=>eCells(e).some(([x,y])=>x===z.x&&y===z.y)))e2x(e,dice(1,4),'blitz','Gewitterzone');if(--z.left<=0)delete c.rc11Storm;return true;}
function enemyTurn(){const c=C(),h=H();spellcraftTurnPreflight(c);combatRun('enemyPhaseStart',c);if(typeof blickFolge==='function')blickFolge(c);const m=M();gEnsure();const echoes=c.rc11Echoes||[];c.rc11Echoes=[];for(const q of echoes){const e=c.en.find(e=>e.id===q.id&&e.hp>0);if(e){const n=Math.min(e.hp,q.n);e.hp-=n;clog('Zeitecho: '+n+' Schaden an '+e.name);}}compAct();wardTick();gWetTick();rc11StormTick();if(typeof fusTick==='function')fusTick();
 for(const e of c.en){if(e.hp<=0||h.hp<=0)continue;e._scPos=[e.x,e.y];if(combatEnemyTurnStart(c,e))continue;const rc11Oath=!!e.rc11OathFear;delete e.rc11OathFear;
  /*P2h*/for(const k of(e._dec||[])){if(!(k in e.cond)||k==='frozen'||k==='stunned'||k==='diseased')continue;spellcraftEnemyWrite(e,k,'tick',1);}
  for(const k of['burning','poisoned','bleeding'])if(e.cond[k]){let n=Math.round(dice(1,k==='burning'?6:4)*(1+((m.dot||{})[k]||0)/100))+e2v('dotAdd',{k,e,own:1});if(k==='burning'&&e.rc11OwnBurn&&!c.rc11A15&&globalThis.VC_RC11?.activeArmor(S.inv.items,'A15')){c.rc11A15=true;n+=2;clog('Glutkompressor: +2 Brennend-Schaden.');}e.hp=Math.max(0,e.hp-n);e2('dotTick',{k,e,own:1});clog(`${e.name} leidet unter ${COND[k]}: ${n}.${e.hp<=0?' '+e.name+' fällt!':''}`)}
  if(e.rc11B20Poison){const p=globalThis.VC_RC11?.poisonStackTick(e.rc11B20Poison,{alive:e.hp>0,poisoned:!!e.cond.poisoned},()=>dice(1,4));if(p){spellcraftEnemyWrite(e,'poisoned','aux',p.remaining);if(p.damage){e.hp=Math.max(0,e.hp-p.damage);clog('Zusätzlicher Giftstapel: '+e.name+' erleidet '+p.damage+' Schaden.'+(e.hp<=0?' '+e.name+' fällt!':''));}}}
  gCombat2Exposure(e);
  e._dec=Object.keys(e.cond).filter(k=>k!=='frozen'&&k!=='stunned'&&k!=='diseased');
  if(e.hp<=0)continue;const prot=!!e.cprot;e.cprot=0;
  if(e.cond.frozen||e.cond.stunned){clog(`${e.name} ist ${e.cond.frozen?'gefroren':'betäubt'} und setzt aus.${e.charging?' Sein Kraftangriff ist unterbrochen!':''}`);e.charging=0;spellcraftEnemyWrite(e,"frozen",'clear');spellcraftEnemyWrite(e,"stunned",'clear');e.cprot=1;continue}
  if(e.scCommand&&typeof spellcraftCommandTurn==='function'&&spellcraftCommandTurn(e))continue;
  if(e.cond.feared&&!prot&&Math.random()<.5){clog(`${e.name} weicht verängstigt zurück.`);e.cprot=1;continue}
  if(e.cond.madness&&!prot&&Math.random()<.35){const n=dice(1,6);e.hp=Math.max(0,e.hp-n);clog(`${e.name} verletzt sich im Wahn selbst (${n}).`);e2('madSelf',{e});e.cprot=1;continue}
  if(e.cond.bleeding){e.hp=Math.max(0,e.hp-1);clog(`${e.name} blutet bei der Bewegung (1).`);if(e.hp<=0)continue}
  const scSil=typeof spellcraftSilenced==='function'&&spellcraftSilenced(e);if(!scSil&&e.mon&&monAct(e))continue;if(!scSil&&e.krampus&&krampusAct(e))continue;if(!scSil&&e.sh&&shAct(e))continue;if(!scSil&&bossAct(e))continue;
  npcGearTrapQuickTurn(c,e);
  if(!scSil&&!npcGearThrowEquipped(e)&&!npcGearRangedWeapon(e)&&!e.npcThrowAwaitingWeapon&&e.npcConsumableIntent===undefined&&e.npcTrapIntent===undefined&&roleAct(e))continue;
  if(c.traps.length&&c.traps[0].raw){spellcraftDeferredPreflight(c.traps[0]);const tr=c.traps.shift();clog(`Falle! ${tr.raw.name} schnappt zu.`);hitEnemy(e,dice(tr.raw.d[0],tr.raw.d[1]),tr.raw.el,{src:tr.raw.name});if(e.hp<=0)continue}
  else if(c.traps.length){spellcraftDeferredPreflight(c.traps[0]);const tr=c.traps.shift(),co=CORES[tr.sp.core],fxv=fxOpen('c:'+tr.sp.core,{el:co.el,echo:1});clog(`Falle! ${tr.sp.name} schnappt zu.`);hitEnemy(e,(dice(spellStats(tr.sp).d,co.dc[1])+m.spellDmg)*tr.pw,co.el,{cond:co.cond,src:tr.sp.name});if(typeof fusOf==='function'&&fusOf(tr.sp)&&co.k==='dmg')fusFeld(tr.sp.core,eCells(e),co.el);fxClose(fxv);if(fxv&&co.k!=='dmg')fxv.fx='x:stoss';if(e.hp<=0)continue}
  if(npcGearTrapTurn(c,e))continue;
  if(npcGearConsumableTurn(c,e))continue;
  const throwItem=npcGearThrowEquipped(e),throwPlan=throwItem&&npcGearThrowPlan(c,e);
  const rangedItem=npcGearRangedWeapon(e),rangedPlan=rangedItem&&npcGearRangedPlan(c,e);
  if(rangedItem&&!rangedPlan){clog(e.name+' hat keine verwendbare Munition oder freie Schusslinie.');continue}
  if(rangedPlan?.kind==='reload'){if(npcGearRangedCommit(c,e,rangedPlan))clog(e.name+' lädt '+IT[rangedPlan.def].n+' nach.');continue}
  if(e.npcThrowAwaitingWeapon&&!throwItem&&!rangedItem){
   const spare=e.npcGear?.items?.find(x=>Object.hasOwn(NPC_THROW_REACH,x.def)&&x.dur!==0&&x.uid!==e.npcGear.slots.off);
   if(spare&&npcGearApply(e,{kind:'equip',slot:'main',uid:spare.uid,revision:e.npcGear.revision}).ok){clog(e.name+' zieht eine weitere Wurfwaffe.');continue}
   const ground=c.npcGround?.find(x=>x.from===e.id&&gDistP(x.x,x.y,e)<=1);
   if(ground&&npcGearRecover(c,e,ground.item.uid,e.npcGear.revision)){clog(e.name+' hebt seine Wurfwaffe auf.');continue}
   clog(e.name+' sucht nach einer Waffe.');continue
  }
  if(throwItem&&!throwPlan){
   if(c.g&&dHero(e)>NPC_THROW_REACH[throwItem.def]&&!rc11Oath&&!e.heldBy&&!e.scStasis&&gMoveEnemyToward(e,e.cond.slowed||e.cond.chilled?1:2))clog(e.name+' rückt in Wurfreichweite.');
   else clog(e.name+' hat kein freies Wurfziel in Reichweite.');
   continue
  }
  const beforeThrowRanged=e.ranged,projectilePlan=throwPlan||rangedPlan;if(projectilePlan)e.ranged=true;
  try{
  if(c.levR>c.round&&!e.ranged&&(e.tier==='normal'||Math.random()<.5)){clog(`${e.name} kommt nicht an dich heran – du schwebst außer Reichweite.`);continue}
  if(c.deflR>c.round&&!e.charging&&(e.ranged||Math.random()<.3)){const o=alive().find(x=>x.id!==e.id)||e;if(throwPlan&&!npcGearThrowCommit(c,e,throwPlan,[o.x,o.y]))continue;if(rangedPlan&&!npcGearRangedCommit(c,e,rangedPlan))continue;const dd=projectilePlan?.dice||e.dmg;const n=dice(dd[0],dd[1])+e.db+npcGearRumDamage(e,projectilePlan);clog(`Umlenkfeld: ${e.name}s Angriff wird abgelenkt${o===e?' und prallt zurück':' auf '+o.name}!`);hitEnemy(o,n,rangedPlan?.element||'phys',{src:'Umlenkfeld'});continue}
  if(e.heldBy){const al=allyTargetFor(e);if(al){if(!projectilePlan)allyAttacked(c,e,al,1+rnd(20));else clog(e.name+' kann die Fernwaffe nicht frei einsetzen.');continue}}
  if(!projectilePlan&&gCombat2EnemyTactic(e))continue;
  if(!projectilePlan&&!(c.levR>c.round)&&c.g&&!e.charging){if(e.ranged){if(dHero(e)<=1&&gStepAway(e))clog(`${e.name} springt zurück und legt an.`);else if(gRangedHighGround(e))clog(`${e.name} sucht sich eine erhöhte Schussposition.`)}else if(dHero(e)>1&&!rc11Oath){const d0=dHero(e),sp=(e.cond.slowed||e.cond.chilled)?1:2,mv=gMoveEnemyToward(e,sp);/*P2j*/if(mv>0){e.mvR=c.round;if(dHero(e)<d0)e.apR=c.round;if(e.cond.bleeding&&e2On()&&H().echoes.includes('blut_mal')&&e.mvB!==c.round){e.mvB=c.round;e.hp=Math.max(0,e.hp-1);clog(`Blutmal: ${e.name} blutet bei der Bewegung (1).`)}}if(c.wmGuard&&d0>2&&dHero(e)<=2)wmReact(e);if(e.hp<=0)continue;if(!mv){const al=allyTargetFor(e,true);if(al){allyAttacked(c,e,al,1+rnd(20));continue}}if(dHero(e)>1||mv>1){clog(mv?`${e.name} ${dHero(e)>1?'rückt vor':'stürmt heran'}.`:`${e.name} findet keinen Weg zu dir.`);continue}}}
  if(e.tier==='boss'){e.tc=(e.tc||0)+1;
   if(e.charging){e.charging=0;if(c.decoy>0||(typeof spellcraftDecoys==='function'&&spellcraftDecoys(c)>0)){if(!(typeof spellcraftTakeDecoy==='function'&&spellcraftTakeDecoy(c)))c.decoy--;clog(`${e.name} entlädt seinen Kraftangriff auf ein Trugbild!`);continue}const kr=1+rnd(20),kt=kr+heldAtk(e)+3,kac=AC(M())+(c.buff&&c.buff.r>0?c.buff.ac:0)+wmAC(e);if(kr!==20&&(kr===1||kt<kac)){gCombat2EnemyHighlight(c,e,'miss','power',e.el,'Kraftangriff');clog(`${e.name} entfesselt den Kraftangriff (${kt} gegen RK ${kac}) – verfehlt!`);rc11DuelCounter(e);continue}if(e.ranged&&rolleWeicht(c,e,'Kraftangriff')||heldWeichtAus(c,e,m,'Kraftangriff'))continue;let big=Math.round((dice(e.dmg[0],e.dmg[1])+e.db)*1.7);if(c.halve>0)big=Math.ceil(big/2);if(dHero(e)>1&&!e.ranged)big=Math.ceil(big/2);const got=hurtHero(big,e.el,e,true);gCombat2EnemyHighlight(c,e,got>0?'hit':'blocked','power',e.el,'Kraftangriff');clog(`${e.name} entfesselt den Kraftangriff: ${got} ${EL[e.el][0]}-Schaden!`);continue}
   if(e.tc%3===0){e.charging=1;gCombat2EnemyHighlight(c,e,'chargeAttack','power');clog(`⚠ ${e.name} sammelt Kraft für einen verheerenden Angriff! Betäube oder friere ihn ein, um ihn zu unterbrechen, oder schütze dich.`);continue}
   if(e.phase===2&&!e.summoned){e.summoned=1;c.en.push(mkEnemy({name:'Gefolge von '+e.name,tier:'normal',element:e.el,level:Math.max(1,e.L-1)}));gCombat2EnemyHighlight(c,e,'reinforce');clog(`${e.name} ruft Verstärkung herbei!`)}}
  const line=projectilePlan?projectilePlan.line:e.ranged?gCombat2Line(e,c.g?.h):null;if(line?.blocked){if(gStepAway(e))clog(e.name+' sucht eine freie Schusslinie.');else clog(e.name+' hat keine freie Schusslinie.');continue}const n=e.tier==='boss'&&e.phase===2?2:1;
  for(let i=0;i<n&&h.hp>0&&e.hp>0;i++){
   if(throwPlan){if(!npcGearThrowCommit(c,e,throwPlan))break;clog(e.name+' wirft '+IT[throwPlan.def].n+'.')}
   if(rangedPlan){if(!npcGearRangedCommit(c,e,rangedPlan))break;clog(e.name+' schießt mit '+IT[rangedPlan.def].n+'.')}
   if(c.decoy>0||(typeof spellcraftDecoys==='function'&&spellcraftDecoys(c)>0)){if(!(typeof spellcraftTakeDecoy==='function'&&spellcraftTakeDecoy(c)))c.decoy--;clog(`${e.name} schlägt nach einem Trugbild von dir.`);continue}if(rc11Oath&&Math.random()<.1){clog(`${e.name} patzt vor Angst.`);continue}if(typeof spellcraftCounterAttack==='function'&&spellcraftCounterAttack(e))continue;if(typeof spellcraftWatch==='function'){spellcraftWatch(c,e,!!e._scPos&&(e._scPos[0]!==e.x||e._scPos[1]!==e.y));if(e.hp<=0)break}const r1=1+rnd(20),r2=1+rnd(20);const scVeilOn=c.scVeil&&!spellcraftInNullzone('hero');if(scVeilOn&&e.ranged){clog(`${e.name} findet dich hinter deinem Schleier nicht.`);continue}const scCamo=typeof spellcraftFormCamo==='function'&&spellcraftFormCamo(c);const scDark=typeof spellcraftShadowAura==='function'&&spellcraftShadowAura(e),scGhost=typeof spellcraftGhostDistracts==='function'&&spellcraftGhostDistracts(e);const roll=e.cond.blinded||scCamo||scVeilOn||scGhost||(scDark&&e.ranged)||typeof vertragStille==='function'&&vertragStille(c,e)?Math.min(r1,r2):r1;if(scCamo)clog(`Schattenpelz: ${e.name} sieht dich kaum.`);const tot=roll+heldAtk(e)-(scDark?2:0)-(e.scDisorient?2:0)-(typeof spellcraftAuraMalus==='function'?spellcraftAuraMalus(e)+spellcraftAuraOn('schild'):0)-Math.max(e.cond.slowed?2:0,e.cond.chilled?1:0)+(c.g&&(gFlankHero(e)||typeof blickFolge==='function'&&blickOffen(e))?2:0)+(c.g&&e.ranged?gHigh(eCells(e),[c.g.h]):0);const ac=AC(m)+(c.buff&&c.buff.r>0?c.buff.ac:0)-(c.acid||0)+gCoverPenalty(e,line)+wmAC(e);
   if(roll!==20&&(roll===1||tot<ac)){cev({k:'emiss',id:e.id});e2('acMiss',{e});if(S.inv.items.some(i=>i.placed&&IT[i.def].k==='schild'))wmShieldXP();gCombat2EnemyHighlight(c,e,'miss');clog(`${e.name} greift an (${tot} gegen RK ${ac}) – verfehlt.`);rc11DuelCounter(e);if(c.counter>0&&e.hp>0){const w=weaponsInBag()[0],fp=typeof spellcraftFormProfile==='function'?spellcraftFormProfile():null;const sm=Math.max(md(fp?rc11EffectiveStat(h,'GES'):h.st.GES),md(rc11EffectiveStat(h,'STR')));hitEnemy(e,(fp?dice(fp.dice,fp.sides):w?dice(IT[w.def].dice[0],IT[w.def].dice[1]):dice(1,4))+sm,'phys',{src:'Riposte'})}continue}
   const attackDice=projectilePlan?.dice||e.dmg;let dmg=Math.round((dice(attackDice[0]*(roll===20&&!(c.rc11B22Memory>=4&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B22'))?2:1),attackDice[1])+e.db+npcGearRumDamage(e,projectilePlan)+(e.phase===2?2:0))*(n===2?.7:1));if(c.halve>0)dmg=Math.ceil(dmg/2);let el=rangedPlan?rangedPlan.element:throwPlan?'phys':e.el;if(!projectilePlan&&e.sig==='flammenseele')el='feuer';if(!projectilePlan&&e.sig==='frostherz')el='frost';if(typeof spellcraftInNullzone==='function'&&spellcraftInNullzone(e))el='phys';
   let wucht=0;if(e.tier==='elite'&&Math.random()<.25){dmg=Math.round(dmg*1.5);wucht=1}dmg=Math.round(dmg*elMult(el,null)*wxMul(el));if(e.ranged&&rolleWeicht(c,e)||heldWeichtAus(c,e,m))continue;if(typeof spellcraftRedirect==='function'&&spellcraftRedirect(e,dmg,el))continue;if(typeof vermBild==='function'&&vermBild(e))continue;const hadSh=(c.shield||0)>0;const got=hurtHero(dmg,el,e,true);gCombat2EnemyHighlight(c,e,got<=0?'blocked':roll===20?'critical':'hit',null,el);e2('struck',{e,el,direct:1,melee:!e.ranged,phys:el==='phys',hadShield:hadSh,n:got});if(!e.ranged&&typeof spellcraftLightContact==='function')spellcraftLightContact(e);if(typeof spellcraftAuraRetaliate==='function')spellcraftAuraRetaliate(e);if(got>0){if(m.thorns&&e.hp>0){e.hp=Math.max(0,e.hp-m.thorns);clog(`Dornen: ${e.name} erleidet ${m.thorns}.${e.hp<=0?' '+e.name+' fällt!':''}`)}fireProcs('struck')}const mirror=c.shield>0&&(c.shieldTr||[]).includes('spiegel');if(rangedPlan&&!mirror)npcGearProjectileHit(e,rangedPlan,got,el);if(wucht){clog(`${e.name} landet einen Wuchtschlag!`);if(!mirror&&got>0)heroCond('stunned',1,e)}clog(`${e.name} trifft${roll===20?' kritisch':''}: ${got} ${EL[el][0]}-Schaden.`);
   if(e.hp>0&&e.sig==='blutdurst'){e.hp=Math.min(e.max,e.hp+2)}
   if(e.sig==='giftzahn'&&Math.random()<.4&&!mirror)heroCond('poisoned',2,e);
   const ec=ELCOND[el];if(ec&&!mirror&&['burning','poisoned','bleeding','stunned'].includes(ec[0])&&Math.random()<ec[1]*.6){if(heroCond(ec[0],ec[0]==='stunned'?1:2,e))clog('Du bist '+COND[ec[0]].toLowerCase()+'.')}}}finally{if(projectilePlan)e.ranged=beforeThrowRanged;}}}
function endCheck(){const c=C(),h=H();if(!c)return true;if(h.hp<=0){h.hp=0;if(c.duel){duelEnd(false);return true}deathSaves();return true}if(c.duel&&!alive().length){duelEnd(true);return true}if(!alive().length){victory();return true}return false}
// Only confirmed analysis consequences, never rolls or hidden mechanics, reach the narrator.
function rc11AnalysisNarrative(c){
 const rows=Array.isArray(c?.rc11AnalysisEvents)?c.rc11AnalysisEvents:[];
 const facts=rows.filter(q=>q&&typeof q.success==='boolean'&&Object.prototype.hasOwnProperty.call(MON,q.type)&&c.en.some(e=>e.id===q.target&&e.mon===q.type)).map(q=>MON[q.type].n+': '+(q.success?'Schwachstelle erkannt':'keine verlässliche Schwachstelle erkannt'));
 return facts.length?' Bestätigte Kreaturenanalyse: '+facts.join('; ')+'. Nur diese Entdeckungen erzählen, keine zusätzlichen Schwachstellen oder Boni erfinden.':'';
}
function victory(){if(U.sim){U.simRes='win';S.combat=null;return}const c=C(),h=H(),m=M();if(c&&c.bestId)bestResolve(c.bestId,'kampf');let xp=0,gold=0;const owned=npcGearClaimVictory(c),loot=owned.items,ch=[];if(!owned.ok||owned.blocked.length)console.warn('NPC equipment loot gate',owned.reason||'counted ammunition',owned.blocked);sfx('win');wegSieg(c,ch);tierSieg(c,ch);if(typeof jagdSieg==='function')jagdSieg(c);if(typeof lampeSieg==='function')lampeSieg(c);
 for(const e of c.en.filter(x=>!x.fled&&!x.summon)){codexNote('gegner',e.name,{el:e.el,tier:e.tier,inc:1});if(e.tier==='boss'&&!HOME().troph.includes(e.name))HOME().troph.push(e.name);xp+=Math.round((15+e.L*5)*({normal:1,elite:4,boss:12}[e.tier]));gold+=(dice(1,6)*e.L*({normal:1,elite:3,boss:8}[e.tier]))*50+rnd(50);
  const drops=npcGearLootProfile(e)?0:e.tier==='boss'?2:e.tier==='elite'?1:(Math.random()<.35?1:0);for(let i=0;i<drops;i++)loot.push(rollLoot('beliebig',e.tier));
  if(e.sig&&!h.echoes.includes(e.sig)){const p=(e.tier==='boss'?.12:.03+.01*Math.max(0,md(h.st.WEI)))*m.echo;if(Math.random()<p)offerEcho(e.sig,e.name)}
  if(e.tier!=='normal'&&h.origin!=='knappe'&&!U.echoOffer&&!echoOwned('windross')&&Math.random()<.01*m.echo)offerEcho('windross',e.name);
  if(e.tier==='boss'&&Math.random()<.03)grantRelic();
  if(Math.random()<.35)grantMat(e.tier,ch);
  if(Math.random()<.6)addMat(e.el==='phys'?'staub':'ess_'+e.el,1+(e.tier==='boss'?2:0),ch);if(e.tier==='boss'||(e.tier==='elite'&&Math.random()<.3))addMat('splitter',1,ch)}
 gold=Math.round(gold*(1+m.goldPct/100));h.cu+=gold;ch.unshift(['+'+fm(gold),1]);for(const it of loot)ch.push(['Beute: '+itemName(it),1]);
 const names=c.en.filter(e=>!e.fled&&!e.summon).map(e=>e.name).join(', ')||'die Gegner';const gone=c.en.filter(e=>e.fled).map(e=>e.name),cap=c.en.filter(e=>e.yielded).map(e=>e.name);gCombat2Remember(S.combat);krEnd(S.combat);shEnd(S.combat);S.combat=null;if(Math.random()<.05)rcpFragment(ch);{S.fruitDrop=S.fruitDrop||[];for(const e of c.en){if(e.fled||e.summon||e.tier!=='boss')continue;const B=BOSSDEF[e.boss];let fk=B&&B.fruit&&!S.fruitDrop.includes(B.fruit)?B.fruit:(!B&&Math.random()<.08?pick(['glut','eis']):null);if(fk){S.fruitDrop.push(fk);const it=makeItem('frucht_'+fk,3);S.inv.items.push(it);autoPlace(it);ch.push(['Abgrundfrucht: '+FRUITS[fk][0],1])}if(B&&B.ev&&EVS()[B.ev]&&EVS()[B.ev].st==='aktiv')evApply({id:B.ev,ende:Object.keys(EVQ[B.ev].ends)[0]},ch)}}{const bs=c.en.some(x=>x.tier==='boss'&&!x.fled),el=c.en.some(x=>x.tier==='elite'&&!x.fled);if(Math.random()<(bs?.15:el?.04:0)){const k=senchLearn(null,'verschlüsselte Formel bei '+c.en.find(x=>x.tier!=='normal').name);if(k)ch.push(['Formel: '+SENCH[k][0],1])}}
 S.log.push({who:'sys',text:'Sieg über '+names+'.',chips:ch});{h.echoXp=h.echoXp||{};const boss=c.en.some(x=>x.tier==='boss');for(const e of h.echoes){const b=echoLv(e);h.echoXp[e]=(h.echoXp[e]||0)+(boss?3:1);if(echoLv(e)>b)S.log.push({who:'sys',text:`Echo-Entwicklung: „${ECHO[e][0]}“ erwacht zur Stufe ${['','I','II','III'][echoLv(e)]}.`,relic:1})}if(COMP())memAdd(COMP().n,'Gemeinsam gegen '+names+' gekämpft')}gainXP(xp,S.log[S.log.length-1].chips);
 save();render();dm({kind:'combatEnd',combatFinale:gCombat2Finale(c),vio:c.vio||null,boss:c.en.some(x=>x.tier==='boss'),text:`Sieg über ${names}.${gone.length?' Geflohen (kann zurückkehren): '+gone.join(', ')+'.':''}${cap.length?' Ergeben und gefangen (kann verhört oder laufen gelassen werden): '+cap.join(', ')+'.':''} Beute: ${loot.map(itemName).join(', ')||'nichts Besonderes'}, ${fm(gold)}.${rc11AnalysisNarrative(c)}`})}
function pickSig(el,tier){const all=Object.keys(ECHO).filter(k=>!ECHO_VERBORGEN.includes(k));const leg=all.filter(k=>ECHO[k][4]==='L'),com=all.filter(k=>ECHO[k][4]!=='L');const pool=tier==='boss'&&Math.random()<.35?leg:com;const m=pool.filter(k=>(ECHO[k][3]||[]).includes(el));return pick(m.length&&Math.random()<.6?m:pool)}
function offerEcho(sig,from){const h=H();h.echoBook=h.echoBook||[];if(h.echoes.includes(sig))return;if(!h.echoBook.includes(sig))h.echoBook.push(sig);const slots=echoSlots();if(h.echoes.length<slots){h.echoes.push(sig);S.log.push({who:'sys',text:`Seelenecho! Die Kraft „${ECHO[sig][0]}“ von ${from} bleibt in dir zurück: ${echoD(sig)}.`,relic:1});toast('Seelenecho: '+ECHO[sig][0]);return}
 U.echoOffer={sig,from};setTimeout(()=>modal(echoModal()),50)}
// Atlas-Zellen folgen den einsbasierten RC2-Katalog-IDs, unabhängig vom Echo-Regelsatz des Spielstands.
const echoArtIds=new Map(Object.entries(E2K).map(([id,key])=>[key,Number(id)]));
function echoArt(key){const id=echoArtIds.get(key);if(!id)return'';const index=id-1,sheet=Math.floor(index/25)+1,cell=index%25;return `<span aria-hidden="true" class="echo-icon" style="background-image:url('img/echo/medallions-${sheet}.webp');background-position:${cell%5*25}% ${Math.floor(cell/5)*25}%"></span>`}
function echoModal(){const o=U.echoOffer;return`<h2>Seelenecho</h2><div class="echo-preview">${echoArt(o.sig)}<p>Die Kraft „${esc(ECHO[o.sig][0])}“ von ${esc(o.from)} hallt in dir nach: ${esc(echoD(o.sig))}. Deine Echo-Plätze sind voll. Es landet in jedem Fall in deinem Seelenbuch; tauschen kannst du später an einem Seelenschrein (Kirchenbezirk, Tiefe).</p></div><div class="opts">${H().echoes.map((e,i)=>`<button class="opt" data-a="echoSwap" data-i="${i}">${esc(ECHO[e][0])} ersetzen</button>`).join('')}<button class="ghost" data-a="echoSwap" data-i="-1">Nur ins Seelenbuch legen</button></div>`}
function echoLine(e,m,eq){const E=ECHO[e];if(!E)return'';const at=SHRINE.includes(S.loc)&&!S.combat;const can=eq||H().echoes.length<echoSlots();return`<div class="small echo-entry" style="${E[4]==='L'?'color:#ffd28a':''}">${echoArt(e)}<div class="echo-copy"><b>${E[0]}${eq&&echoLv(e)>1?" "+["","I","II","III"][echoLv(e)]:""}</b>${eq?` <span class="small mute">(${echoProg(e)})</span>`:""}${m.synActive.includes(e)?' <span class="chip good">Synergie aktiv</span>':''}: ${esc(echoD(e))}<br><span class="mute">${(E[5]?E[5].req:(E[3]||[])).map(tagName).join(' · ')}</span>${at?` <button class="sm" style="min-height:30px;padding:2px 8px" data-a="${eq?'echoOff':'echoOn'}" data-v="${e}" ${can?'':'disabled'}>${eq?'Ablegen':'Ausrüsten'}</button>`:''}</div></div>`}
function deathSaves(){if(U.sim){U.simRes='loss';S.combat=null;return}const h=H();bestAbort(S.combat);let s=0,f=0;const rolls=[];while(s<3&&f<3){const n=1+rnd(20);rolls.push(n);if(n===20){s=3;break}if(n===1)f+=2;else if(n>=10)s++;else f++}
 const ok=s>=3;U.death={rolls,ok,combatFinale:gCombat2Finale(S.combat)};gCombat2Remember(S.combat);krEnd(S.combat);shEnd(S.combat);S.combat=null;
 if(ok){h.hp=1;maybeInjure(1);const lost=Math.floor(h.cu*.25);h.cu-=lost;U.death.lost=lost}
 save();render();modal(deathModal())}
function deathModal(){const d=U.death;return`<h2>${d.ok?'Gerade so':'Du bist gestorben'}</h2><p>Todesrettungswürfe: ${d.rolls.map(n=>`<span class="chip ${n>=10?'good':'bad'}">${n}</span>`).join(' ')}</p>${d.ok?`<p>Du kommst wieder zu dir. Jemand hat dir ${fm(d.lost)} abgenommen.</p><button class="pri" data-a="survive">Weiter</button>`:`<p>Die Welt wird dunkel. Doch Valcrest ist eine Stadt der Runen und der Zeit: Du erwachst am Morgen nach deinem letzten Schlaf, mit einem seltsamen Déjà-vu.</p><button class="pri" data-a="respawn">Beim letzten Schlaf erwachen</button>`}`}
function flee(){const c=C();bestAbort(c);if(c.duel){duelEnd(false);return 'fled'}const top=Math.max(...alive().map(e=>({normal:0,elite:3,boss:8}[e.tier])));const edge=c.g&&(c.g.h[1]===gH()-1||c.g.h[0]===0||c.g.h[0]===gW()-1)&&!alive().some(e=>dHero(e)<=1);const r=check('Akrobatik','GES',11+top-(edge?4:0),'rc11-route-flee');clog('Fluchtversuch'+(edge?' (freie Bahn am Rand, leichter)':'')+': '+r.txt);if(r.ok){gCombat2Remember(S.combat);krEnd(S.combat);shEnd(S.combat);S.combat=null;S.log.push({who:'roll',text:'Flucht: '+r.txt,ok:true});save();dm({kind:'fled',combatFinale:gCombat2Finale(c),text:rc11AnalysisNarrative(c)});return 'fled'}return true}

/* ============ Kreative Kampfaktion ============ */
function gCombat2CreativeContext(text,ctx){const c=C(),h=H(),m=M(),b=globalThis.ValcrestCreativeContext;if(!b||!ctx)return null;try{return b.prompt({hero:{lv:h.level,hp:h.hp,mp:h.mana,ac:AC(m),ex:h.exh,st:Object.fromEntries(ST.map(k=>[k,rc11EffectiveStat(h,k)])),sk:h.skills,w:weaponsInBag().map(itemName),sp:S.spells.map(sp=>sp.name+' ('+spellStats(sp).mana+' Mana)'),hc:h.hc},enemies:alive(),targetId:target()?.id||null,location:DIST[S.loc].n,arena:{...ctx.state,round:c.round},actor:ctx.actor,action:text});}catch(err){console.warn("Combat2 creative context",err);return null;}}
async function creative(text){const c=C();if(!text||!c||U.busy||U.play)return;const ctx=gCombat2Context(),intent=globalThis.ValcrestCombatIntent;if(ctx&&intent){const p=intent.interpret(text,ctx.state,ctx.actor);if(p.kind==='local'){heroAct(()=>gCombat2Action(p.action));return;}if(p.kind==='blocked'){clog(gCombat2Reason(p.reason));render();return;}if(p.kind==='clarify'){modal('<h2>Welches Objekt?</h2><div class="bt-list">'+gCombat2Buttons(p.options)+'</div><button class="ghost" data-a="close">Abbrechen</button>');return;}}U.busy=true;render();
 const offered=ctx?globalThis.ValcrestInteractionBridge.options(ctx):[];const p=`Du bist Dungeonmaster eines Fantasy-Spiels (Deutsch). Im Kampf schreibt der Spieler eine kreative Aktion. Bewerte sie und gib NUR JSON zurück.
${gCombat2CreativeContext(text,ctx)||`Held: ${heroSheet()}\nGegner: ${alive().map(e=>`${e.name} (${e.tier}, ${EL[e.el][0]}, LP ${e.hp}/${e.max})`).join('; ')}\nOrt: ${DIST[S.loc].n}\nAktion: "${text}"`}
Format: {"narration":"1–3 Sätze, wie der Held ansetzt (Ausgang offen)","stat":"STR|GES|KON|INT|WEI|CHA","skill":"Fertigkeit oder null","dc":10-25,"damage":"z. B. 2d6 oder 0","element":"phys|feuer|frost|blitz|erde|wind|natur|licht|schatten|blut|leere|arkan","condition":"burning|wet|frozen|stunned|poisoned|cursed|bleeding|slowed|blinded|feared|null","target":"one|all","success":"1 Satz bei Erfolg","fail":"1 Satz bei Misserfolg"}
Schaden höchstens ${2+Math.floor(H().level/2)}d6, "all" nur bei plausibler Flächenwirkung mit höchstens halbem Schaden.${offered.length?'\\nFalls die Eingabe eindeutig eine angebotene Objektaktion meint, antworte stattdessen ausschließlich mit {"objectAction":{"type":"Aktions-ID","targetId":"Instanz-ID"}}. Keine weiteren Felder. Erlaubt: '+JSON.stringify(offered.map(o=>o.action)):''}`;
 const creativeRound=c.round,creativeState=S;let j=null;try{const s=await getSample();if(!s)throw 0;const r=await s(p,{modelTier:'quick',cache:false});j=parseJSON(r&&r.text)}catch(e){}
 U.busy=false;if(S!==creativeState||C()!==c||c.round!==creativeRound){render();return;}if(!j){clog('Der Dungeonmaster konnte die Aktion nicht bewerten. Versuche es erneut.');render();return}
 const obj=globalThis.ValcrestCreativeAction?.validate(j,offered);if(obj?.kind==='local'){heroAct(()=>gCombat2Action(obj.action));return;}if(obj?.kind==='blocked'||Object.hasOwn(j,'objectAction')){clog('Die vorgeschlagene Objektaktion ist nicht zulässig.');render();return;}
 heroAct(()=>{clog('Du: '+text);if(j.narration)clog(String(j.narration));const stat=ST.includes(j.stat)?j.stat:'GES';const sk=SK[j.skill]?j.skill:null;const r=check(sk,sk?SK[sk]:stat,clamp(num(j.dc,15),8,25));clog(r.txt);
  if(r.ok){if(j.success)clog(String(j.success));const mm=String(j.damage||'').match(/(\d+)\s*[dw]\s*(\d+)/i);const nd=mm?clamp(+mm[1],0,2+Math.floor(H().level/2)):0,sd=mm?clamp(+mm[2],2,12):6;const el=EL[j.element]?j.element:'phys';const cond=COND[j.condition]?j.condition:null;const tg=j.target==='all'?alive():[target()].filter(Boolean);
   for(const e of tg){if(nd)hitEnemy(e,dice(nd,sd)*(j.target==='all'?.5:1)*(r.n===20?2:1),el,{src:'Kreative Aktion',cond});else if(cond){if(enemyApplyControlAware(e,cond,condDur()))clog(e.name+': '+COND[cond]);else clog(e.name+': Kontrollschutz')}}}
  else if(j.fail)clog(String(j.fail));return true})}

