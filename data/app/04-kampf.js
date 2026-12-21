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
function allyCond(c,a,k,n){if(!allyAlive(a)||a.hp==null)return false;if(allyRule(a,'immune')?.(c,a,k)){clog(`${a.name} ist immun gegen ${COND[k]??k}.`);return false}a.cond??={};spellcraftEnemyWrite(a,k,'max',n);clog(`${a.name}: ${COND[k]??k}.`);return true}
function allyLose(c,a,n,txt){a.hp-=n;clog(`${txt} (${Math.max(0,a.hp)}/${a.max}).`);if(a.hp<=0){allyDown(c,a);return false}return true}
function allyHurt(c,a,n,el,src={}){if(a.hp==null)return true;a.cond??={};const mod=allyRule(a,'hurt');if(mod)n=mod(c,a,n,el,src);
 const r=elementCombo(a,el,n,{wucht:src.wucht,side:()=>allyAll(c).filter(x=>x.hp!=null),burn:f=>allyCond(c,f,'burning',2),stun:()=>allyCond(c,a,'stunned',1)});
 n=Math.max(1,Math.round(r.x));return allyLose(c,a,n,`${src.name??'Schaden'} trifft ${a.name}: ${n} ${EL[el]?.[0]??''}-Schaden${r.notes.length?' – '+r.notes.join(', '):''}`)}
function allyDown(c,a){const msg=allyRule(a,'down')?.(c,a);clog(msg??`${a.name} fällt und vergeht.`);allyRemove(c,a)}
// An enemy's melee or ranged attack on an ally: the same roll, damage and condition chances as against the hero.
function allyAttacked(c,e,a,roll){if(roll!==20&&(roll===1||roll+(e.atk||0)<a.ac)){clog(`${e.name} verfehlt ${a.name}.`);return}
 const el=spellcraftEnemyAttackElement(e)||'phys';let n=Math.max(1,(e.dmg?dice(e.dmg[0],e.dmg[1]):3)+(e.db||0)),wucht=false;if(e.tier==='elite'&&Math.random()<.25){n=Math.round(n*1.5);wucht=true}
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
function allyStatus(c){return allyAll(c).map(a=>{const k=a.kind==='summon'?c.scSummon:c.scConstruct,q=Object.keys(a.cond||{});return (a.kind==='summon'?a.name:(k?.name??a.name))+(a.hp!=null?' '+Math.max(0,a.hp)+'/'+a.max+' LP':'')+(a.kind==='summon'&&k?' · '+SPELLCRAFT_SUMMON_CMDS[k.cmd]:'')+(k?.decoys?' · '+k.decoys+' Trug':'')+(q.length?' · '+q.map(x=>COND[x]??x).join(', '):'')+(k?' ('+k.remaining+' R.)':'')})}
// All allies act at the end of the hero's turn (before the enemies).
function alliesAct(c){for(const a of allyAll(c)){if(!c.g||!allyAlive(a))continue;const st=allyConditionPhase(c,a);if(st.skip||!allyAlive(a))continue;allyRule(a,'act')?.(c,a,st)}}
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
function gEnsure(){const c=C();if(!c)return;if(!c.g)gInit(c,false);else gMigrateLegacyGrid(c);for(const e of c.en)if(e.x==null&&e.hp>0){if(e.tier==='boss'&&!e.sz)e.sz=2;gPlaceEnemy(e,gW()===5&&gH()===5?[0,1]:(C2B()?.arena.enemyRows.late||[5,6]).map(d=>Math.max(0,gH()-1-d)))}}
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
 if(!cand.length)return false;for(const [x,y] of paths[gk(...cand[0])]){const from=[e.x,e.y];e.x=x;e.y=y;if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'hostile',from,[x,y],e.sz||1)}return true}
function gSpellCritRange(t){const g=C()?.g,EV=globalThis.ValcrestElevation;return g?.z&&EV?EV.spellCritRange(g,[g.h],eCells(t)):0}
function gLv(x,y){const EV=globalThis.ValcrestElevation,g=typeof S!=='undefined'&&S?C()?.g:null;return EV&&g?.z?EV.level(g,x,y):0}
function gHigh(from,to){const EV=globalThis.ValcrestElevation,g=C()?.g;return EV&&g?.z?EV.highGround(g,from,to):0}
function gCombat2Exposure(e=null){const c=C(),a=c?.g?.combat2,b=globalThis.ValcrestCombatHazards;if(!a||!b)return;const unit=e||H(),cells=(e?eCells(e):[c.g.h]).map(([x,y])=>({x,y}));for(const z of b.exposure(a,cells)){if(unit.hp<=0)break;let dealt=0;if(z.damage){if(!e)dealt=hurtHero(z.damage,z.element);else{let n=Math.max(0,Math.round(z.damage*elMult(z.element,e.el)*(1-Math.max(0,Math.min(100,e.res?.[z.element]||0))/100)));const absorbed=Math.min(e.shield||0,n);if(absorbed)e.shield-=absorbed;n-=absorbed;dealt=Math.min(e.hp,n);e.hp-=dealt;}clog((e?e.name:'Du')+' – Umweltgefahr '+({fire:'Feuer',electric:'Elektrizität',arcaneDischarge:'arkane Entladung',shards:'Glasscherben'}[z.type]||z.type)+': '+dealt+' Schaden.');}if(unit.hp<=0)break;const k=z.status==='shocked'?'stunned':z.status;if(!['burning','wet','stunned'].includes(k)||(z.damage&&!dealt))continue;if(e){if(!enemyControlAllowed(e,k))continue;spellcraftEnemyWrite(e,k,'max',1);}else if(!unit.hc?.[k])heroCond(k,1);}}
function gReach(fx,fy,mp,skip,paths){if(paths)paths[gk(fx,fy)]=[];if(skip==='hero'&&typeof spellcraftFormFlying==='function'&&spellcraftFormFlying())return gReachFlying(fx,fy,mp,skip);const best={[gk(fx,fy)]:0},q=[[fx,fy]];while(q.length){const[x,y]=q.shift();for(const[a,b]of gNb(x,y)){if(!gFree(a,b,skip))continue;const st=gStepCost([x,y],[a,b]);if(!st)continue;let cost=best[gk(x,y)]+st.cost;if(cost>mp)continue;if(st.ends)cost=Math.max(cost,mp);if(best[gk(a,b)]==null||cost<best[gk(a,b)]){best[gk(a,b)]=cost;if(paths)paths[gk(a,b)]=[...paths[gk(x,y)],[a,b]];q.push([a,b])}}}delete best[gk(fx,fy)];return best}
function gMoveEnemyToward(e,mp){const c=C(),[hx,hy]=c.g.h;let moved=0;if(e.heldBy||e.scRooted)return 0;while(mp>0&&dHero(e)>1){let bestP=null,bc=0;const queue=[{x:e.x,y:e.y,cost:0,first:null}],costs=new Map([[gk(e.x,e.y),0]]);while(queue.length){queue.sort((a,b)=>a.cost-b.cost||a.y-b.y||a.x-b.x);const q=queue.shift();if(q.cost!==costs.get(gk(q.x,q.y)))continue;if(q.first&&gDistP(hx,hy,{x:q.x,y:q.y,sz:e.sz})<=1){bestP=q.first;const fs=gStepCost([e.x,e.y],bestP,e.sz||1);bc=fs?(fs.ends?mp:fs.cost):mp;break}for(const [a,b] of gNb(q.x,q.y)){if(!gFreeFor(e,a,b))continue;if(typeof spellcraftSceneAvoid==='function'&&spellcraftSceneAvoid(e,a,b))continue;const st=gStepCost([q.x,q.y],[a,b],e.sz||1);if(!st)continue;const cost=st.cost;if(!q.first&&cost>mp)continue;const total=q.cost+cost,k=gk(a,b);if(total>=(costs.get(k)??Infinity))continue;costs.set(k,total);queue.push({x:a,y:b,cost:total,first:q.first||[a,b]})}}if(!bestP)break;{const from=[e.x,e.y];e.x=bestP[0];e.y=bestP[1];if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'hostile',from,bestP,e.sz||1)}mp-=bc;moved++;if(dHero(e)<=1&&c.rc11SpearGuard){const it=S.inv.items.find(i=>i.uid===c.rc11SpearGuard&&i.placed&&i.def==='IX-F07');delete c.rc11SpearGuard;if(it&&H().hp>0){const m=M(),w=IT[it.def],sm=md(rc11EffectiveStat(H(),w.st)),roll=1+rnd(20);if(roll===20||(roll!==1&&roll+sm+prof()>=e.ac)){e2x(e,Math.max(1,Math.round((dice(...w.dice)+sm+(it.bonus?.dmg||0)+(m.wpn[it.uid]?.dmg||0))*1.1)),'phys','Sperrstellung');if(e.hp>0&&Math.random()<.25)gPush(e,1,'Sperrstellung');}else clog('Sperrstellung: Angriff verfehlt.');}break;}}return moved}
function gCombat2EnemyTactic(e){const c=C(),b=globalThis.ValcrestEnemyTactics;if(!c?.g?.combat2||!b||e.tier==='boss'||e.charging||e.mon||e.krampus||e.sh||c.levR>c.round)return false;const signal=e.scHearing?.round===c.round?e.scHearing:null;delete e.scHearing;const seen=!signal||gCombat2Line(e,c.g.h,'ranged')?.blocked!==true;let p;try{p=b.plan({arena:c.g.combat2,grid:c.g,enemies:c.en,enemy:e,heroHp:H().hp,dark:c.lighting?.dark===true,perception:signal,heroVisible:seen,legalMove:(x,y)=>gFreeFor(e,x,y)&&gCombat2MoveCost(x,y,e.sz||1)<=((e.cond.slowed||e.cond.chilled)?1:2)});}catch(err){console.warn("Combat2 enemy tactics",err);return false;}if(p?.type==='interact'){const prior=c.g.combat2.objects;c.g.combat2=p.state;c.g.t=p.state.terrain;clog(e.name+' nutzt die Umgebung.');gCombat2Log(p.events);if(typeof spellcraftWardInteract==='function')spellcraftWardInteract(c,'hostile',p.events,prior);return true;}if(p?.type==='move'){if(!gFreeFor(e,p.x,p.y))return false;{const from=[e.x,e.y];e.x=p.x;e.y=p.y;if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'hostile',from,[e.x,e.y],e.sz||1)}e.mvR=c.round;clog(e.name+(p.reason==='sound'?' untersucht ein Geräusch.':p.reason==='lighting'?' sucht eine günstigere Lichtposition.':' sucht eine freie Schusslinie.'));if(p.reason==='sound')gCombat2EnemyHighlight(c,e,'investigate','power',e.el,'Hörbares Schallsignal','Geräusch');return true;}return false;}
function gStepAway(e){const c=C(),[hx,hy]=c.g.h;let bestP=null,bd=dHero(e);for(const[a,b]of gNb(e.x,e.y)){if(!gFreeFor(e,a,b))continue;if(typeof spellcraftSceneAvoid==='function'&&spellcraftSceneAvoid(e,a,b))continue;const d=gDistP(hx,hy,{x:a,y:b,sz:e.sz});if(d>bd){bd=d;bestP=[a,b]}}if(bestP){{const from=[e.x,e.y];e.x=bestP[0];e.y=bestP[1];if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'hostile',from,bestP,e.sz||1)}return true}return false}
// The arena-only host is opt-in while the rest of the personal-cast host
// is not qualified. This marker is not a spell grant or coverage attestation.
// Existing untagged games keep the exact original path and incur no clones.
function spellcraftArenaInstalled(){return S?.spellcraft?.nativeArenaHostVersion===1;}
// Native host observers run only on the opt-in partial host and on an
// already tracked save. Ordinary writes keep the original behavior.
function spellcraftEffectPort(){
 const p=globalThis.ValcrestSpellcraftNativeEffects;
 if(!p)throw Error("NATIVE_EFFECT_HOST_REQUIRED");return p;
}
// Exact native write boundaries. Equal SET/MAX writes still count; do not
// derive provenance from end-of-turn differences or change pool priority.
function spellcraftSharedTracked(c,l){
 if(!spellcraftArenaInstalled()||c!==S.combat)return false;
 const matches=r=>{const x=r.location||r.tag;return x?.store===l.store&&(l.store==='shield'||x.targetId===l.targetId&&x.conditionId===l.conditionId);};
 for(const key of ['spellcraftShared','spellcraftExclusive'])
  if(c[key]!==undefined&&!Array.isArray(c[key]))throw Error('NATIVE_SHARED_SHAPE');
 return (c.spellcraftShared||[]).some(matches)||(c.spellcraftExclusive||[]).some(matches);
}
function spellcraftSharedCommit(c,l,op,apply){
 if(!spellcraftSharedTracked(c,l)){apply(c);return;}
 const before=structuredClone(S),next=structuredClone(before);apply(next.combat);
 spellcraftEffectPort().sharedWrite(before,next,l,op);
 apply(c);c.spellcraftShared=next.combat.spellcraftShared;c.spellcraftExclusive=next.combat.spellcraftExclusive;
}
function spellcraftEnemyWrite(e,k,kind,amount,options={}){
 const c=C(),l={store:'condition',targetId:e.id,conditionId:k};
 const apply=target=>{
  if(kind==='set')target.cond[k]=amount;
  else if(kind==='max')target.cond[k]=Math.max(target.cond[k]||0,amount);
  else if(kind==='extend')target.cond[k]+=amount;
  else if(kind==='clear')delete target.cond[k];
  else if(kind==='tick'){target.cond[k]-=amount;if(target.cond[k]<=0){delete target.cond[k];if(k==='burning')delete target.rc11OwnBurn;}}
  else if(kind==='aux')target.rc11B20Poison=amount;
  else throw Error('NATIVE_SHARED_WRITE');
  if(options.burnWrite)target.rc11OwnBurn=true;
 };
 if(!c||!c.en.includes(e)||!spellcraftSharedTracked(c,l)){apply(e);return;}
 spellcraftSharedCommit(c,l,{kind,amount,burnWrite:!!options.burnWrite},target=>apply(target.en.find(x=>x.id===e.id)));
}
/* Decision 60: personal Spellcraft spells in the native combat. Family 1:
   element shields (shield_engine, unchanged; data/spellcraft-combat-engines.js).
   Granted only through a Discovery rediscovery (S.spellcraft.personal),
   experimental and revocable outside combat. The element shield absorbs
   before the native shield; it lasts rank+1 hero turns. */
const spellcraftCombatEngines=()=>globalThis.ValcrestSpellcraftCombat;
// Family 15, 002. Native, owner-only bindings; object identity is never a copy of the object.
const spellcraftWardRows=()=>Array.isArray(S?.spellcraft?.wardRunes)?S.spellcraft.wardRunes:[];
// 015/016: native structure adapter. Only existing, positive-HP objects, not a second structure store.
// Material groups follow the approved original tiers; no invented material or rank V unlock.
const SPELLCRAFT_STRUCTURE_MATERIALS=Object.freeze({
 wood:{rank:1},straw:{rank:1},cloth:{rank:1,profession:'Schneider'},
 glass:{rank:1,profession:'Juwelier'},stone:{rank:2},crystal:{rank:2,profession:'Juwelier'},
 metal:{rank:3,profession:'Schmied'},hextech:{rank:5,profession:'Hextech-Feinmechaniker'}
});
function spellcraftStructurePath(c,o){
 const a=c.g.combat2,[hx,hy]=c.g.h;
 const occupied=(x,y)=>!!gUnitAt(x,y);
 const protectedCell=(x,y)=>a.tiles.some(t=>t.x===x&&t.y===y&&(t.protected||t.quest||t.artifact));
 const nullCell=(x,y)=>spellcraftSignalNull(c,{x,y});
 const forbidden=(x,y)=>!inG(x,y)||occupied(x,y)||protectedCell(x,y)||nullCell(x,y);
 const blocked=(x,y)=>forbidden(x,y)||['deckung','fass'].includes(gTer(x,y))||
  a.tiles.some(t=>t.x===x&&t.y===y&&(t.blocksSight||t.blocksMove))||
  a.objects.some(v=>v.x===x&&v.y===y&&spellcraftWardIntact(v)&&(Number.isFinite(v.hp)&&v.hp>0||v.protected||v.quest||v.artifact));
 if(forbidden(o.x,o.y)||nullCell(hx,hy))return false;
 // Original engine's conservative ray including both adjacent cells on a diagonal step.
 let x=hx,y=hy,dx=Math.abs(o.x-x),dy=-Math.abs(o.y-y),sx=Math.sign(o.x-x),sy=Math.sign(o.y-y),err=dx+dy;
 if(x===o.x&&y===o.y)return false;
 while(x!==o.x||y!==o.y){
  const ox=x,oy=y,q=2*err;if(q>=dy){err+=dy;x+=sx;}if(q<=dx){err+=dx;y+=sy;}
  if(x!==ox&&y!==oy&&(blocked(x,oy)||blocked(ox,y)))return false;
  if(x===o.x&&y===o.y)break;
  if(blocked(x,y))return false;
 }
 const line=gCombat2Line(c.g.h,[o.x,o.y],'spell');
 return !!line&&!line.blocked&&!line.concealment;
}
function spellcraftStructureTargets(e,c=C()){
 const E=globalThis.ValcrestEnvironment,P=globalThis.ValcrestEnvironmentPersistence,a=c?.g?.combat2,q=spellcraftCombatEngines()?.structure?.cores[e?.effectId]?.rules[e?.rank-1];
 if(!c||!q||!E||!P||!a||!a.tiles?.length||a.persistenceConflict||U.sim||c.duel||c.rc11Vision||c.scNull||c.spellcraftForm||H().hp<=0)return [];
 // No direct writes into an experimental arena provenance transaction.
 if(spellcraftArenaInstalled()&&(c.spellcraftArena!==undefined||c.spellcraftArenaGuards!==undefined))return [];
 const place=gCombatPlace();
 if(place&&P.protectedSite(place)||a.locationId&&(!place||a.locationId!==place.id||!Number.isInteger(a.seed)))return [];
 return a.objects.filter(o=>{
  const spec=E.objects[o.objectId],mat=SPELLCRAFT_STRUCTURE_MATERIALS[spec?.material];
  if(!spellcraftWardLive(o)||o.artifact||!Number.isSafeInteger(spec?.hp)||!Number.isSafeInteger(o.hp)||o.hp<=0||o.hp>spec.hp||!mat||mat.rank>e.rank)return false;
  if(e.effectId==='016'&&(o.missingMatter||o.hp>=spec.hp))return false;
  if(a.objects.filter(v=>v.x===o.x&&v.y===o.y&&spellcraftWardIntact(v)&&Number.isFinite(v.hp)&&v.hp>0).length!==1)return false;
  return cheb(...c.g.h,o.x,o.y)<=q.range&&spellcraftStructurePath(c,o);
 });
}
function spellcraftStructureCast(e,cost,choice){
 const c=C(),E=globalThis.ValcrestEnvironment,P=globalThis.ValcrestEnvironmentPersistence,q=spellcraftCombatEngines()?.structure?.cores[e.effectId]?.rules[e.rank-1];
 const o=typeof choice==='string'&&spellcraftStructureTargets(e,c).find(v=>v.instanceId===choice);
 if(!q||!o){clog(e.name+': Kein erreichbares, zulässiges Strukturobjekt.');return false}
 if(H().mana<cost){clog('Nicht genug Mana.');return false}
 const spec=E.objects[o.objectId],before=o.hp,repair=e.effectId==='016',mat=SPELLCRAFT_STRUCTURE_MATERIALS[spec.material];
 // Native professions are levelled; five ranks of the matching profession at most.
 const bonus=repair&&mat.profession?Math.min(25,Math.max(0,Math.floor(profLv(mat.profession)))*5):0;
 const rolled=dice(q.dice,q.sides);
 if(!payCost({mana:cost,hpCost:0},null))return false;
 spellcraftVeilBreak();
 if(repair){
  o.hp=Math.min(spec.hp,before+Math.floor(rolled*(100+bonus)/100));
  if(o.state==='damaged'&&o.hp===spec.hp)o.state='intact';
  clog(e.name+': '+spec.name+' erhält '+(o.hp-before)+' Strukturpunkte zurück ('+o.hp+'/'+spec.hp+').');
 }else{
  o.hp=Math.max(0,before-rolled*q.multiplier);
  if(!o.hp){o.state='destroyed';o.salvageForbidden=true;}
  else if(o.state==='intact')o.state='damaged';
  clog(e.name+': '+spec.name+' verliert '+(before-o.hp)+' Strukturpunkte'+(o.hp?'.':' und zerfällt.'));
 }
 c.g.combat2.terrain=E.terrain(c.g.combat2.objects);c.g.t=c.g.combat2.terrain;
 spellcraftWardReconcile(c);
 // The existing environment persistence owns the authoritative location snapshots.
 if(c.g.combat2.locationId)S.combatEnvironment=P.store(S.combatEnvironment,c.g.combat2,gCombat2WorldMinute());
 return true;
}
const spellcraftWardIntact=o=>!!o&&o.hp!==0&&!['ash','destroyed','broken'].includes(o.state)&&Object.hasOwn(globalThis.ValcrestEnvironment?.objects??{},o.objectId);
const spellcraftWardLive=o=>spellcraftWardIntact(o)&&!o.scenery&&!o.protected&&!o.quest&&o.hidden!==true&&o.discovered!==false;
function spellcraftWardScope(c,create=false){
 if(U.sim||c?.duel||c?.rc11Vision)return null;
 const a=c?.g?.combat2;if(c&&(!a||a.persistenceConflict))return null;
 const place=gCombatPlace(),P=globalThis.ValcrestEnvironmentPersistence;
 if(!P)return null;
 if(a?.locationId){if(!place||a.locationId!==place.id||P.protectedSite(place)||!Number.isInteger(a.seed)||!a.tiles?.length)return null;const size=Math.max(...a.tiles.map(t=>Math.max(t.x,t.y)))+1;return {site:place.id,seed:a.seed,size,label:place.n};}
 if(c){if(place&&P.protectedSite(place))return null;if(create&&!c.spellcraftRun)spellcraftVitalityRun();return c.spellcraftRun?{run:c.spellcraftRun,label:place?.n||S.scene?.ort||'Kampfplatz'}:null;}
 if(!place||P.protectedSite(place))return null;const snap=S.combatEnvironment?.[place.id];return snap?.version===1&&Number.isInteger(snap.seed)?{site:place.id,seed:snap.seed,size:snap.size,label:place.n}:null;
}
function spellcraftWardMatches(w,scope){return !!scope&&(scope.site?w.site===scope.site&&w.seed===scope.seed&&w.size===scope.size:!w.site&&w.run===scope.run);}
function spellcraftWardObjects(c,scope){return c?.g?.combat2?.objects??(scope?.site?S.combatEnvironment?.[scope.site]?.objects:[])??[]}
function spellcraftWardObject(w,c,scope=spellcraftWardScope(c)){return spellcraftWardMatches(w,scope)?spellcraftWardObjects(c,scope).find(o=>o.instanceId===w.objectId&&o.objectId===w.objectType):null}
function spellcraftWardSuppressed(c,o){return !!c&&!!spellcraftNullCells(c)?.has(gk(o.x,o.y))}
function spellcraftWardSource(w){const e=S.spellcraft?.personal?.[w.sourceId];return e?.family==='ward'&&e.effectId==='002'&&e.experimental===false&&['lesson','shop'].includes(e.source);}
function spellcraftWardReconcile(c,ending=false){
 if(U.sim||!S.spellcraft?.wardRunes)return;
 const scope=spellcraftWardScope(c);
 S.spellcraft.wardRunes=spellcraftWardRows().filter(w=>{
  if(!spellcraftWardSource(w))return false;
  if(w.run&&(!c||w.run!==c.spellcraftRun||ending))return false;
  if(!spellcraftWardMatches(w,scope)){const saved=w.site&&S.combatEnvironment?.[w.site];return !saved||saved.seed===w.seed&&saved.size===w.size&&spellcraftWardIntact(saved.objects?.find(o=>o.instanceId===w.objectId&&o.objectId===w.objectType));}
  return spellcraftWardIntact(spellcraftWardObject(w,c,scope));
 });
}
function spellcraftWardTargets(c=C()){
 if(!c||U.sim||c.duel||c.rc11Vision||c.scNull||c.spellcraftForm)return [];
 // An unregistered arena may still support a binding until the actual battle ends.
 const a=c.g?.combat2,place=gCombatPlace(),P=globalThis.ValcrestEnvironmentPersistence;
 if(!a||!a.tiles?.length||a.persistenceConflict||!P||place&&P.protectedSite(place)||a.locationId&&(!place||place.id!==a.locationId||!Number.isInteger(a.seed)))return [];
 const scope=spellcraftWardScope(c),[hx,hy]=c.g.h;
 return a.objects.filter(o=>spellcraftWardLive(o)&&cheb(hx,hy,o.x,o.y)<=1&&!spellcraftWardSuppressed(c,o)&&!spellcraftWardRows().some(w=>spellcraftWardMatches(w,scope)&&w.objectId===o.instanceId));
}
function spellcraftWardCast(sourceId,e,cost,choice){
 const c=C(),R=spellcraftCombatEngines()?.ward;
 if(!R||!c||e.rank<1||e.rank>4||!spellcraftWardSource({sourceId})||!choice||!Number.isSafeInteger(gCombat2WorldMinute()))return false;
 let v;try{v=JSON.parse(choice)}catch{return false}
 if(!v||!['any','friendly','hostile'].includes(v.filter))return false;
 const q=R.rules(e.rank),net=v.networkId;
 if((!q.filter&&v.filter!=='any')||(net!==null&&(!q.network||!['1','2','3','4'].includes(net))))return false;
 spellcraftWardReconcile(c);
 const o=spellcraftWardTargets(c).find(x=>x.instanceId===v.objectId);if(!o||spellcraftWardRows().length>=q.limit){clog('Keine freie, berührbare Runenbindung (Ranglimit oder Objekt).');return false}
 if(H().mana<cost){clog('Nicht genug Mana.');return false}
 const scope=spellcraftWardScope(c,true);if(!scope||!payCost({mana:cost,hpCost:0},null))return false;
 const sc=S.spellcraft;sc.wardSerial=(sc.wardSerial||0)+1;
 const w={id:'ward-'+sc.wardSerial,sourceId,rank:e.rank,filter:v.filter,networkId:net,objectId:o.instanceId,objectType:o.objectId,...scope,armedAt:gCombat2WorldMinute()};
 (sc.wardRunes??=[]).push(w);
 clog('Wächterrune '+w.id.slice(5)+' an '+globalThis.ValcrestEnvironment.objects[o.objectId].name+' gebunden.');return true;
}
function spellcraftWardAlarm(c,scope,w,mode){
 const sc=S.spellcraft;
 sc.wardEvent=(sc.wardEvent||0)+1;
 const text='Wächterrune '+w.id.slice(5)+(w.networkId?' (Netz '+w.networkId+')':'')+' · '+scope.label+' · '+(mode==='enter'?'Alarm – Auslöser unbekannt':'manuell ausgelöst');
 (sc.wardAlarms??=[]).push({event:sc.wardEvent,wardId:w.id,networkId:w.networkId??null,site:scope.site??null,minute:gCombat2WorldMinute(),mode,text});
 if(sc.wardAlarms.length>50)sc.wardAlarms.shift();
 if(c)clog(text);else toast(text);
}
// One successful host event can notify a given network only once. No recursive triggering.
function spellcraftWardNotify(c,records,mode,relation,scope=spellcraftWardScope(c),prior=[]){
 const R=spellcraftCombatEngines()?.ward;if(!R||!scope)return false;
 const groups=new Set();let hit=false;
 for(const w of records){
  if(!spellcraftWardSource(w)||!spellcraftWardMatches(w,scope))continue;
  const current=spellcraftWardObject(w,c,scope),o=current&&!spellcraftWardIntact(current)?prior.find(p=>p.instanceId===w.objectId&&p.objectId===w.objectType):current;
  if(!spellcraftWardLive(o)||spellcraftWardSuppressed(c,o))continue;
  if(!R.modeAllowed(w.rank,mode,{entered:mode==='enter',owner:true,networkId:w.networkId,networkConfirmed:mode==='network'})||!R.filterAllowed(w.filter,relation))continue;
  const k=w.networkId!=null?'network:'+w.networkId:w.id;if(groups.has(k))continue;groups.add(k);
  spellcraftWardAlarm(c,scope,w,mode);hit=true;
 }
 return hit;
}
function spellcraftWardMove(c,relation,from,to,size=1,who=null){
 if(typeof spellcraftSignalObserve==='function')spellcraftSignalObserve(c,who==='hero'?to:undefined);
 if(!spellcraftWardRows().length||U.sim||!from||!to)return;
 const scope=spellcraftWardScope(c);if(!scope)return;
 const covers=(p,o)=>o.x>=p[0]&&o.x<p[0]+size&&o.y>=p[1]&&o.y<p[1]+size;
 spellcraftWardNotify(c,spellcraftWardRows().filter(w=>{const o=spellcraftWardObject(w,c,scope);return o&&covers(to,o)&&!covers(from,o)}),'enter',relation,scope);
}
const spellcraftWardSeenInteractions=new WeakSet();
function spellcraftWardInteract(c,relation,events,prior=[]){
 if(!spellcraftWardRows().length||U.sim||!Array.isArray(events)||spellcraftWardSeenInteractions.has(events))return;
 spellcraftWardSeenInteractions.add(events);
 const ids=new Set(events.map(e=>e.instanceId).filter(Boolean));
 spellcraftWardNotify(c,spellcraftWardRows().filter(w=>ids.has(w.objectId)),'enter',relation,spellcraftWardScope(c),prior);
 spellcraftWardReconcile(c);
}
function spellcraftWardRemote(id,group=false){
 const c=C(),scope=spellcraftWardScope(c),w=spellcraftWardRows().find(w=>w.id===id);
 if(U.busy||U.play||c?.spellcraftForm||!scope||!w||!spellcraftWardMatches(w,scope)||w.rank<(group?4:2)||group&&!w.networkId||!spellcraftWardLive(spellcraftWardObject(w,c,scope))||!spellcraftWorldActionAllowed())return false;
 const hit=spellcraftWardNotify(c,group?spellcraftWardRows().filter(a=>a.networkId===w.networkId):[w],group?'network':'remote','friendly',scope);if(!hit){if(c)clog('Fernauslösung unterdrückt oder vom Filter blockiert.');else toast('Fernauslösung vom Filter blockiert.');}return hit;
}
function spellcraftWardRelease(id){
 if(U.sim||U.busy||U.play||!spellcraftWorldActionAllowed()||!spellcraftWardRows().some(w=>w.id===id))return false;
 S.spellcraft.wardRunes=spellcraftWardRows().filter(w=>w.id!==id);
 if(C())clog('Wächterrune gelöst.');else toast('Wächterrune gelöst.');return true;
}

// Family 15 — the signal fusions operate only on confirmed native magical state/events.
// No imaginary NPC movement or name-based identity. The owner sees warnings/regions, not hidden positions.
const spellcraftSignalEffects=c=>Array.isArray(c?.scSignals)?c.scSignals:[];
const spellcraftSignalGrant=e=>{const x=S.spellcraft?.personal?.[e.discoveryId];return x?.family==='signalFusion'&&x.effectId===e.effectId&&x.rank===e.rank;};
function spellcraftSignalReconcile(c){if(!c||U.sim||!c.scSignals)return;c.scSignals=spellcraftSignalEffects(c).filter(spellcraftSignalGrant);}
function spellcraftSignalConcentration(c){spellcraftSignalReconcile(c);return spellcraftSignalEffects(c).some(e=>e.kind==='network'&&spellcraftSignalGrant(e));}
function spellcraftSignalItemMagic(it,rank=4){const d=IT[it.def];if(!d)return false;const el=it.el||d.el;return rank>=2&&((el&&el!=='phys'&&EL[el])||(it.aff||[]).length)||rank>=4&&(it.ench!=null&&ENCH[it.ench]||it.prop&&PROPS[it.prop]);}
function spellcraftSignalLearnItem(it,rank){if(U.sim||!it?.uid||!spellcraftSignalItemMagic(it,rank))return;(S.spellcraft.signalKnownItems??={})[it.uid]={id:'item:'+it.uid,label:IT[it.def].n};}
function spellcraftSignalKnown(c){
 const liveItems=(S.inv?.items??[]).filter(i=>spellcraftSignalItemMagic(i)).map(i=>S.spellcraft?.signalKnownItems?.[i.uid]).filter(Boolean);
 return [...Object.values(c?.scSignalKnown??{}),...liveItems].filter((v,i,a)=>a.findIndex(x=>x.id===v.id)===i);
}
function spellcraftSignalSources(c,heroPos){
 if(!c?.g)return [];
 const rows=[],put=(anchor,label,type,x,y)=>{if(Number.isInteger(x)&&Number.isInteger(y)&&inG(x,y))rows.push({id:anchor+':'+type,anchor,label,pos:{x,y}})};
 for(const t of c.en??[]){if(t.hp<=0||t.fled||t.yielded)continue;const a='enemy:'+t.id,label=t.name;
  if(t.veil)put(a,label,'veil',t.x,t.y);if(t.shield>0)put(a,label,'shield',t.x,t.y);if(t.summon)put(a,label,'summoned',t.x,t.y);
 }
 const [hx,hy]=heroPos??c.g.h;
 for(const [type,active] of [['shield',c.shield>0||c.spellcraftShield?.points>0],['veil',c.scVeil],['double',c.scDouble||c.decoy>0],['form',c.spellcraftForm],['levitate',c.levR>c.round],['deflect',c.deflR>c.round]])if(active)put('hero','Eigene Signatur',type,hx,hy);
 for(const a of allyAll(c)){const k=a.kind==='summon'?c.scSummon:c.scConstruct;put(a.kind+':'+(k?.signalInstance??'legacy')+':0',k?.name||k?.label||'Eigene Beschwörung',a.kind,a.x,a.y)}
 if(c.scScene?.center){const p=c.scScene.center;put('scene:'+(c.scScene.signalInstance??'legacy'),'Eigene Trugszene','scene',p.x??p[0],p.y??p[1]);}
 if(c.scImpulse?.center){const p=c.scImpulse.center;put('impulse:'+c.scImpulse.discoveryId,'Eigenes Impulsfeld','impulse',p.x??p[0],p.y??p[1]);}
 for(const it of S.inv?.items??[])if(it.placed&&spellcraftSignalItemMagic(it))put('item:'+it.uid,IT[it.def].n,'item',hx,hy);
 return rows;
}
function spellcraftSignalNull(c,p){return !!spellcraftNullCells(c)?.has(gk(p.x,p.y))}
function spellcraftSignalAvailable(c,e){const [x,y]=c.g.h;return H().hp>0&&!spellcraftSignalNull(c,{x,y})&&e.stations.every(p=>!spellcraftSignalNull(c,p));}
function spellcraftSignalLearn(c,radius,rank){
 if(U.sim||!c?.g||spellcraftInNullzone('hero')||rank<4)return;
 const [x,y]=c.g.h,G=spellcraftCombatEngines()?.signal?.geometry;if(!G)return;
 for(const s of spellcraftSignalSources(c)){if(spellcraftSignalNull(c,s.pos)||G.distance({x,y},s.pos)>radius)continue;
  if(s.anchor.startsWith('item:')){const it=(S.inv?.items??[]).find(i=>'item:'+i.uid===s.anchor);if(it&&spellcraftSignalItemMagic(it)){const k=S.spellcraft.signalKnownItems??={};if(!k[it.uid]){k[it.uid]={id:s.anchor,label:s.label};clog('Sphärensensorik: Signatur erkannt – '+s.label+'.')}}continue;}
  const k=c.scSignalKnown??={};if(!Object.hasOwn(k,s.anchor)){k[s.anchor]={id:s.anchor,label:s.label};clog('Sphärensensorik: Signatur erkannt – '+s.label+'.')}
 }
}
function spellcraftSignalStations(c,radius){
 if(!c?.g||U.sim||c.duel||c.rc11Vision||c.scNull||c.spellcraftForm)return [];
 const place=gCombatPlace(),P=globalThis.ValcrestEnvironmentPersistence;if(place&&P?.protectedSite(place))return [];
 const [hx,hy]=c.g.h,out=[];
 for(let y=0;y<gH();y++)for(let x=0;x<gW();x++){const t=c.g.combat2?.tiles?.find(p=>p.x===x&&p.y===y);if(cheb(hx,hy,x,y)<=radius&&inG(x,y)&&!['deckung','fass'].includes(gTer(x,y))&&!t?.protected&&!t?.blocked&&!spellcraftSignalNull(c,{x,y}))out.push({x,y});}
 return out;
}
function spellcraftSignalCast(discoveryId,e,cost,choice){
 const c=C(),P=spellcraftCombatEngines().signal?.profiles[e.effectId],q=P?.rules[e.rank-1];if(!c||!q||U.sim||!choice)return false;
 spellcraftSignalReconcile(c);
 if(P.concentration&&(c.scSummon||c.scConstruct||c.scImpulse||spellcraftSignalConcentration(c))){clog('Du hältst bereits eine Konzentrationswirkung.');return false}
 let v;try{v=JSON.parse(choice)}catch{return false}
 const n=P.kind==='network'?2:1,available=spellcraftSignalStations(c,q.radius),known=spellcraftSignalKnown(c),ids=new Set(known.map(x=>x.id));
 if(!v||!Array.isArray(v.stations)||v.stations.length!==n||new Set(v.stations.map(p=>p?.x+','+p?.y)).size!==n||!v.stations.every(p=>available.some(a=>a.x===p?.x&&a.y===p?.y)))return false;
 const excluded=v.excluded??[];if(!Array.isArray(excluded)||excluded.length>32||new Set(excluded).size!==excluded.length||!excluded.every(id=>ids.has(id)))return false;
 if(P.kind==='network'?!ids.has(v.anchorId)||excluded.length:v.anchorId!=null)return false;
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 const f={discoveryId,effectId:e.effectId,rank:e.rank,kind:P.kind,remaining:q.duration,radius:q.radius,angle:q.angle,stations:v.stations,excluded,anchorId:v.anchorId??null,inside:[],pending:[],rows:[],lastRound:-1};
 // Already-present signals at the casting moment are baseline, not false entry alarms.
 if(P.kind==='warning')f.inside=spellcraftSignalSources(c).filter(s=>spellcraftCombatEngines().signal.geometry.distance(f.stations[0],s.pos)<=f.radius).map(s=>s.id);
 c.scSignals=[...spellcraftSignalEffects(c).filter(x=>x.effectId!==e.effectId),f];
 clog(e.name+': '+n+' gebundene Messstation'+(n>1?'en':'')+' für '+q.duration+' Runden.');return true;
}
function spellcraftSignalQueue(c,f,s){
 const G=spellcraftCombatEngines().signal.geometry;
 if(f.kind!=='warning'||!spellcraftSignalAvailable(c,f)||spellcraftSignalNull(c,s.pos)||f.excluded.includes(s.anchor)||G.distance(f.stations[0],s.pos)>f.radius||f.pending.length>=32||f.pending.some(x=>x.anchor===s.anchor))return;
 f.pending.push({id:s.id,anchor:s.anchor,row:{kind:'warning',...(f.rank>=4?{bearing:G.direction(f.stations[0],s.pos)}:{})}});
}
function spellcraftSignalObserve(c,heroPos){
 if(U.sim||!spellcraftSignalEffects(c).length)return;
 spellcraftSignalReconcile(c);const G=spellcraftCombatEngines()?.signal?.geometry;if(!G)return;
 const signals=spellcraftSignalSources(c,heroPos);
 for(const f of spellcraftSignalEffects(c).filter(x=>x.kind==='warning')){
  const inside=signals.filter(s=>G.distance(f.stations[0],s.pos)<=f.radius),before=new Set(f.inside);
  if(!spellcraftSignalAvailable(c,f))f.pending=[];
  else for(const s of inside)if(!before.has(s.id))spellcraftSignalQueue(c,f,s);
  f.inside=inside.map(s=>s.id);
 }
}
function spellcraftSignalPulse(c,anchor,pos){
 if(U.sim||!spellcraftSignalEffects(c).length||!pos||!inG(pos[0],pos[1]))return;
 spellcraftSignalObserve(c);
 for(const f of spellcraftSignalEffects(c))spellcraftSignalQueue(c,f,{id:'pulse:'+anchor,anchor,pos:{x:pos[0],y:pos[1]}});
}
function spellcraftSignalTick(c){
 if(U.sim||!spellcraftSignalEffects(c).length)return;
 spellcraftSignalReconcile(c);spellcraftSignalObserve(c);const G=spellcraftCombatEngines().signal.geometry;
 for(const f of spellcraftSignalEffects(c)){
  if(f.lastRound===c.round)continue;f.lastRound=c.round;f.rows=[];
  if(spellcraftSignalAvailable(c,f)){
   if(f.kind==='warning'){
    f.rows=f.pending.map(x=>x.row);
    for(const row of f.rows){const directions=['Norden','Nordosten','Osten','Südosten','Süden','Südwesten','Westen','Nordwesten'];clog('Ätherisches Frühwarnsystem: magisches Signal'+(Number.isFinite(row.bearing)?' aus '+directions[Math.round(row.bearing/45)%8]:'')+'.');}
   }else{
    // Match only the actual acquired anchor, not names or an arbitrary nearest target.
    const candidates=spellcraftSignalSources(c).filter(s=>s.anchor===f.anchorId&&!spellcraftSignalNull(c,s.pos));
    const s=candidates[0];
    if(s&&candidates.every(t=>t.pos.x===s.pos.x&&t.pos.y===s.pos.y)&&f.stations.every(p=>G.distance(p,s.pos)<=f.radius&&(p.x!==s.pos.x||p.y!==s.pos.y))){
     const ms=f.stations.map(p=>({bearing:G.direction(p,s.pos),uncertainty:f.angle}));
     const region=G.region({width:gW(),height:gH(),suppressed:p=>spellcraftSignalNull(c,p)},f.stations,ms,f.radius);
     if(region&&s.pos.x>=region[0].x&&s.pos.x<=region[1].x&&s.pos.y>=region[0].y&&s.pos.y<=region[1].y){f.rows=[{region}];clog('Sphärenpeilnetz: unsicherer Bereich '+(region[0].x+1)+'/'+(region[0].y+1)+' bis '+(region[1].x+1)+'/'+(region[1].y+1)+'.');}
    }
   }
  }
  f.pending=[];f.remaining--;
  if(f.remaining<=0)clog((f.kind==='warning'?'Ätherisches Frühwarnsystem':'Sphärenpeilnetz')+' erlischt.');
 }
 c.scSignals=spellcraftSignalEffects(c).filter(f=>f.remaining>0);
}

// Decision 61: family 2, Arkane Stärkung (core) and its attribute fusions.
function spellcraftPersonalFamilyOk(e,E){if(!e||!E||!Number.isSafeInteger(e.rank)||e.rank<1)return false;
 if(e.family==='elementShield')return e.rank<=4&&Object.hasOwn(E.shield.profiles,e.effectId);
 if(e.family==='boost')return e.rank<=4&&Object.hasOwn(E.strengthening?.fusions??{},e.effectId);
 if(e.family==='strengthening')return e.rank<=5&&e.effectId===E.strengthening?.core;
 if(e.family==='vitality')return e.rank<=5&&e.effectId===E.vitality?.core;
 if(e.family==='vitalityFusion')return e.rank<=4&&Object.hasOwn(E.vitality?.fusions??{},e.effectId);
 if(e.family==='transformation')return e.rank<=5&&e.effectId===E.transformation?.core;
 if(e.family==='transformationFusion')return e.rank<=4&&Object.hasOwn(E.transformation?.fusions??{},e.effectId);
 if(e.family==='insight')return e.rank<=4&&SPELLCRAFT_INSIGHT_COMBAT.includes(E.insight?.fusions?.[e.effectId]?.effect);
 if(e.family==='sensor')return e.rank<=5&&e.effectId==='ERK-02'&&!!E.insight;
 if(e.family==='command')return e.rank<=5&&e.effectId===E.imperative?.core;
 if(e.family==='acoustic')return e.rank<=4&&e.effectId===E.acoustic?.core&&e.experimental===false&&e.source==='lesson';
 if(e.family==='signalFusion')return e.rank<=4&&Object.hasOwn(E.signal?.profiles??{},e.effectId);
 if(e.family==='structure')return e.rank<=4&&Object.hasOwn(E.structure?.cores??{},e.effectId)&&e.experimental===false&&['lesson','shop'].includes(e.source);
 if(e.family==='ward')return e.rank<=4&&e.effectId===E.ward?.core&&e.experimental===false&&['lesson','shop'].includes(e.source);
 if(e.family==='double')return e.rank<=5&&e.effectId==='001'&&!!E.illusion;
 if(e.family==='stasis')return e.rank<=4&&e.effectId===E.stasis?.fusion;
 if(e.family==='nullzone')return e.rank<=5&&e.effectId==='004'&&!!E.control;
 if(e.family==='bann')return e.rank<=4&&e.effectId===E.control?.bann;
 if(e.family==='reaction')return e.rank<=4&&Object.hasOwn(E.reaction?.fusions??{},e.effectId);
 if(e.family==='infection')return e.rank<=5&&e.effectId===E.infection?.core;
 if(e.family==='construct')return e.rank<=5&&Object.hasOwn(E.constructs?.cores??{},e.effectId);
 if(e.family==='summon')return e.rank<=5&&e.effectId===E.summon?.core;
 if(e.family==='impulse')return e.rank<=4&&e.effectId===E.impulse?.core;
 if(e.family==='summonFusion')return e.rank<=4&&Object.hasOwn(E.summon?.fusions??{},e.effectId);
 if(e.family==='constructFusion')return e.rank<=4&&Object.hasOwn(E.constructs?.fusions??{},e.effectId);
 if(e.family==='scene')return e.rank<=5&&e.effectId==='007'&&!!E.illusion;
 if(e.family==='commandFusion')return e.rank<=4&&SPELLCRAFT_COMMAND_COMBAT.includes(E.imperative?.fusions?.[e.effectId]);
 return false}
// Spellbook: every personal Spellcraft spell; combat=false for those that only
// work outside combat (decision 67: Arkane Analyse, Sphärenortung, story insights).
function spellcraftPersonalKnown(){const x=S?.spellcraft?.personal,E=spellcraftCombatEngines();if(!x||!E)return[];const live=new Set(spellcraftPersonalSpells().map(([k])=>k));
 return Object.entries(x).filter(([k,e])=>live.has(k)||['analysis','tracking'].includes(e?.family)||e?.family==='insight'&&Object.hasOwn(E.insight?.fusions??{},e.effectId)).map(([k,e])=>[k,e,live.has(k)])}
function spellcraftFamilyLabel(e){const E=spellcraftCombatEngines();switch(e.family){
 case 'elementShield':return 'Elementschild ('+(EL[E.shield.profiles[e.effectId]]?.[0]??'')+')';
 case 'boost':return 'Verstärkung '+(STL[E.strengthening.fusions[e.effectId]]??'');
 case 'strengthening':return 'Verstärkung nach Wahl';
 case 'vitality':return 'Segen: mehr Lebenspunkte';
 case 'vitalityFusion':return {bastion:'Segen mit Bastion',steadfast:'Segen: Widerstand gegen Betäuben und Verschieben',light:'Segen: Licht gegen Untote'}[E.vitality.fusions[e.effectId]]??'Segen';
 case 'transformation':return 'Verwandlung in ein Tier';
 case 'transformationFusion':return {shadow:'Tiergestalt mit Tarnung',armor:'Tiergestalt mit Panzer',wind:'fliegende Tiergestalt',wild:'Tiergestalt mit Regeneration'}[E.transformation.fusions[e.effectId]]??'Tiergestalt';
 case 'insight':return 'Erkenntnis';
 case 'command':return 'Befehl an einen Gegner';
 case 'acoustic':return 'Schallweben: hörbares Signal ohne Schaden oder Zwang';
 case 'signalFusion':return E.signal.profiles[e.effectId]?.kind==='network'?'Peilnetz: unsicherer Bereich einer bekannten Signatur':'Frühwarnsystem: magischer Eintritt';
 case 'structure':return e.effectId==='015'?'Desintegration: zerstört leblose Strukturen':'Rekonstruktion: repariert beschädigte Strukturen';
 case 'ward':return 'Wächterrune: Alarm am gebundenen Objekt';
 case 'double':return 'Doppelgänger oder Schleier';
 case 'stasis':return 'Zeitstasis: ein Gegner setzt aus';
 case 'nullzone':return 'Zone ohne Magie';
 case 'bann':return 'Bann eines magischen Effekts';
 case 'infection':return 'Seuche durch Berührung, springt auf Gegner über';
 case 'summon':return 'Beschwört ein Tier, das mitkämpft';
 case 'impulse':return 'Anziehendes oder abstoßendes Impulsfeld';
 case 'summonFusion':return E.summon.fusions[e.effectId]?.name+': beschworener Gefährte';
 case 'construct':return {'006':'Ätherische Hand: greift und schlägt','008':'Späherauge: deckt Schleier auf','010':'Schwebende Klinge, die mitkämpft'}[e.effectId]??'Konstrukt';
 case 'constructFusion':{const f=E.constructs.fusions[e.effectId];return {luminousEye:'Späherauge, das blendet',veiledEye:'verborgenes Späherauge',elementalBlade:(EL[f.element]?.[0]??'')+'-Klinge',invisible:'unsichtbare Klinge',watch:'Wächterklinge: schlägt Herantretende',slow:'Zeitklinge: verlangsamt',dispel:'Bannklinge: löst Schleier und Schilde',decoy:'Trugklingen: fangen einen Angriff ab'}[f.effect]??'Konstrukt'}
 case 'reaction':return {counter:'Gegenzauber: unterbricht einen Gegnerzauber',redirect:'Sphärenkonter: lenkt einen Element-Fernangriff zurück'}[E.reaction.fusions[e.effectId]]??'Reaktion';
 case 'scene':return 'Trugszene, die Gegner meiden';
 case 'commandFusion':return {voice:'Befehl mit Stimme der Autorität',signal:'lautloser Befehl',fear:'Schreckensbefehl',timed:'Befehl für den nächsten Zug',instinct:'Befehl an den Instinkt',alarm:'Befehl als Wächterrune',astral:'Befehl aus der Ferne'}[E.imperative.fusions[e.effectId]]??'Befehl';
 case 'sensor':return 'Sensorradius: Gegner und Schleier';
 case 'analysis':return 'Analyse von Gegenständen';
 case 'tracking':return 'Ortung bekannter Ziele';
 }return ''}
function spellcraftPersonalSpells(){const x=S?.spellcraft?.personal,E=spellcraftCombatEngines();return x&&E?Object.entries(x).filter(([,e])=>spellcraftPersonalFamilyOk(e,E)):[]}
function spellcraftPersonalCost(e){const E=spellcraftCombatEngines();return e.family==='structure'?E.structure.cores[e.effectId].mana:e.family==='acoustic'?E.acoustic.mana:e.family==='impulse'?E.impulse.mana:e.family==='ward'?E.ward.mana:e.family==='strengthening'?E.strengthening.coreMana:e.family==='vitality'?E.vitality.coreMana:e.family==='transformation'?E.transformation.coreMana:e.family==='sensor'||e.family==='analysis'||e.family==='tracking'?E.insight.cores[e.effectId].mana:e.family==='command'?E.imperative.coreMana:e.family==='double'||e.family==='scene'?E.illusion.cores[e.effectId].mana:e.family==='nullzone'?E.control.ranks[e.rank-1].mana:e.family==='infection'?E.infection.mana:e.family==='construct'?E.constructs.cores[e.effectId].mana:e.family==='summon'?E.summon.mana:E.quotes[e.effectId][e.rank-1]}
// Decision 65: learned or bought Spellcraft cores rise like native cores.
// Each successful cast of the core gives one core XP (hero.coreXp, the native
// store read by coreXP/coreLv/coreRank); the rank is the native mastery
// 0-IV, at least I (native-mastery-min-1). Rank V stays out for now.
const SPELLCRAFT_CORE_FAMILIES=['strengthening','vitality','transformation','analysis','sensor','tracking','command','double','scene','nullzone','infection','construct','summon','impulse','ward','structure','acoustic'];
function spellcraftPersonalRank(e){return SPELLCRAFT_CORE_FAMILIES.includes(e?.family)?Math.max(1,e.rank,coreRank(e.effectId)):e.rank}
function spellcraftCoreUse(e){if(!SPELLCRAFT_CORE_FAMILIES.includes(e?.family))return;const h=H(),a=coreRank(e.effectId);h.coreXp??={};h.coreXp[e.effectId]=(h.coreXp[e.effectId]||0)+1;const b=coreRank(e.effectId);
 if(b>a){const t=`${e.name}: Meisterschaft „${SPM[b][1]}“ (Rang ${['I','I','II','III','IV'][b]})`;if(S.combat)clog('✦ '+t);toast(t)}}
function spellcraftPersonalCast(discoveryId,choice){const row=spellcraftPersonalSpells().find(([k])=>k===discoveryId);if(!C()||!row)return false;
 if(row[1].family!=='structure'&&!(row[1].family==='double'&&choice==='veil'))spellcraftVeilBreak();
 if(C().spellcraftForm){clog('In Tiergestalt kannst du nicht zaubern.');return false}
 if(C().scNull){clog('Solange deine Nullzone besteht, kannst du nicht zaubern.');return false}
 const done=spellcraftPersonalCastRun(discoveryId,{...row[1],rank:spellcraftPersonalRank(row[1])},choice);if(done){spellcraftCoreUse(row[1]);if(row[1].family!=='signalFusion'&&typeof spellcraftSignalPulse==='function')spellcraftSignalPulse(C(),'hero',C()?.g?.h)}return done}
// Actual native arena event. Sound itself does not damage, reveal targets, or impose a status.
function spellcraftSoundAnchor(c,x,y,rank){return !!c?.g&&Number.isInteger(x)&&Number.isInteger(y)&&inG(x,y)&&cheb(...c.g.h,x,y)<=spellcraftCombatEngines().acoustic.geometry.coreRange(rank)}
function spellcraftSoundMedium(c){return c?.g?.medium!==false} // Current Valcrest arenas have air/water; only explicit host absence suppresses sound.
function spellcraftSoundPropagation(c,a,b,strength=100){return spellcraftCombatEngines().acoustic.geometry.propagate(a,b,{medium:spellcraftSoundMedium(c),strength,blocked:p=>['deckung','fass'].includes(gTer(p.x,p.y))||c.g.combat2?.tiles?.some(t=>t.x===p.x&&t.y===p.y&&t.blocked===true)===true});}
// Native enemy profiles carry the explicit capability. The legacy type classifier handles old saves without inferring from elements.
function spellcraftEnemyConstruct(e){return e.construct===true||e.konstrukt===true||GTYPES.find(([k])=>k==='typ_konstrukt')?.[1].test(String(e.name||''))===true}
function spellcraftEnemyHears(e){if(typeof e.hearing==='boolean')return e.hearing;return !(e.undead||e.untot||UNDEAD_RE.test(String(e.name||''))||spellcraftEnemyConstruct(e));}
function spellcraftSoundCast(id,e,cost,choice){const c=C(),m=typeof choice==='string'&&/^(\d+):(\d+)$/.exec(choice),x=m?Number(m[1]):-1,y=m?Number(m[2]):-1;
 if(!spellcraftSoundAnchor(c,x,y,e.rank)||!spellcraftSoundMedium(c)){clog('Kein gültiger Schallpunkt oder kein Schallmedium.');return false}
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 const origin={x:c.g.h[0],y:c.g.h[1]},at={x,y},p=spellcraftSoundPropagation(c,origin,at);
 if(p.strength>0){for(const t of c.en){if(t.hp<=0||!spellcraftEnemyHears(t)||!Number.isInteger(t.x)||!Number.isInteger(t.y))continue;const received=Math.max(...eCells(t).map(([x,y])=>spellcraftSoundPropagation(c,at,{x,y},p.strength).strength));if(received>0)t.scHearing={kind:'sound',x,y,strength:received,round:c.round};}}
 clog(p.strength>0?e.name+': Ein Schallsignal ertönt auf Feld '+(x+1)+'/'+(y+1)+'.':e.name+': Die Schallausbreitung wird blockiert.');
 gCombat2ActionHighlight(c,{kind:'spell',name:e.name,element:'arkan',target:p.strength>0?'Schallpunkt '+(x+1)+'/'+(y+1):'Schallausbreitung blockiert',result:'sound'});
 return true}
function spellcraftPersonalCastRun(discoveryId,e,choice){const c=C(),E=spellcraftCombatEngines(),cost=spellcraftPersonalCost(e);
 if(e.family==='acoustic')return spellcraftSoundCast(discoveryId,e,cost,choice);
 if(e.family==='signalFusion')return spellcraftSignalCast(discoveryId,e,cost,choice);
 if(e.family==='structure')return spellcraftStructureCast(e,cost,choice);
 if(e.family==='ward')return spellcraftWardCast(discoveryId,e,cost,choice);
 if(e.family==='vitality'||e.family==='vitalityFusion')return spellcraftVitalityCast(discoveryId,e,cost);
 if(e.family==='transformation'||e.family==='transformationFusion')return spellcraftFormCast(discoveryId,e,cost,choice);
 if(e.family==='insight')return spellcraftInsightCast(discoveryId,e,cost);
 if(e.family==='sensor')return spellcraftSensorCast(discoveryId,e,cost);
 if(e.family==='command'||e.family==='commandFusion')return spellcraftCommandCast(discoveryId,e,cost,choice);
 if(e.family==='double')return spellcraftDoubleCast(discoveryId,e,cost,choice);
 if(e.family==='scene')return spellcraftSceneCast(discoveryId,e,cost);
 if(e.family==='stasis')return spellcraftStasisCast(discoveryId,e,cost);
 if(e.family==='nullzone')return spellcraftNullCast(discoveryId,e,cost,choice);
 if(e.family==='bann')return spellcraftBannCast(discoveryId,e,cost,choice);
 if(e.family==='reaction')return spellcraftReactionPrepare(discoveryId,e,cost);
 if(e.family==='infection')return spellcraftPlagueCast(discoveryId,e,cost);
 if(e.family==='construct'||e.family==='constructFusion')return spellcraftConstructCast(discoveryId,e,cost);
 if(e.family==='summon'||e.family==='summonFusion')return spellcraftSummonCast(discoveryId,e,cost,choice);
 if(e.family==='impulse')return spellcraftImpulseCast(discoveryId,e,cost,choice);
 const attribute=e.family==='boost'?E.strengthening.fusions[e.effectId]:e.family==='strengthening'?choice:null;
 if(e.family!=='elementShield'&&!E.strengthening.variants.includes(attribute))return false;
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 if(e.family==='elementShield'){
  c.spellcraftShield={...E.shield.make(e.effectId,e.rank,'sc-'+discoveryId+'-'+c.round),discoveryId};
  clog(`${e.name} (experimentell): Elementschild ${EL[c.spellcraftShield.element]?.[0]??c.spellcraftShield.element}, ${c.spellcraftShield.points} Punkte, ${c.spellcraftShield.remaining} Runden.`);return true}
 // strengthening_engine.cast: a stronger effect replaces, an equal one
 // refreshes (the caster's own new choice counts as the requested switch),
 // a weaker one leaves the active effect unchanged; mana is spent either way.
 const q=E.strengthening.rules[e.rank-1],old=c.spellcraftBoost,oldBonus=old?E.strengthening.rules[old.rank-1].bonus:-1;
 if(!old||q.bonus>=oldBonus){
  c.spellcraftBoost={id:'sb-'+discoveryId+'-'+c.round,discoveryId,effectId:e.effectId,attribute,rank:e.rank,bonus:q.bonus,remaining:q.rounds,regen:e.family==='boost'&&E.strengthening.regeneration.includes(attribute),effect:e.family==='boost'?attribute:null};
  clog(`${e.name} (experimentell): ${STN?.[attribute]??attribute} +${q.bonus} für ${q.rounds} Runden${c.spellcraftBoost.regen?', Regeneration '+e.rank+' LP je Runde':''}.`);
 }else clog(`${e.name}: Eine stärkere Verstärkung wirkt bereits.`);
 return true}
// Decision 63: Segen der Vitalität / Lebensbastion (vitality_engine). The
// blessing raises maximum and current LP for the combat; it ends after its
// duration or with the combat (temporary LP vanish, at least 1 LP remains).
function spellcraftVitalityCast(discoveryId,e,cost){const c=C(),h=H(),E=spellcraftCombatEngines(),q=E.vitality.rules[e.rank-1],effect=e.family==='vitalityFusion'?E.vitality.fusions[e.effectId]:null,old=h.spellcraftVitality;
 if(h.hp<1)return false;
 if(old&&old.combatRun===spellcraftVitalityRun()&&(old.effect??null)!==effect){clog('Ein anderer Segen wirkt bereits.');return false}
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 if(old&&old.combatRun===spellcraftVitalityRun()){if(q.bonus>old.bonus){old.rank=e.rank;old.bonus=q.bonus}old.remaining=Math.max(old.remaining,q.duration);clog(`${e.name}: Segen erneuert (${old.remaining} Runden).`);return true}
 h.spellcraftVitality={id:'sv-'+discoveryId+'-'+c.round,discoveryId,effectId:e.effectId,effect,rank:e.rank,bonus:q.bonus,remaining:q.duration,combatRun:spellcraftVitalityRun()};
 h.hp+=q.bonus;if(effect==='bastion')h.spellcraftVitality.pool=Math.floor(maxHp()/E.vitality.bastionDivisor);
 clog(`${e.name} (Spellcraft): +${q.bonus} LP und Maximum für ${q.duration} Runden${effect==='bastion'?', Bastion '+h.spellcraftVitality.pool+' Punkte':effect==='steadfast'?', +'+SPELLCRAFT_STEADFAST_PCT*e.rank+' % Widerstand gegen Betäuben und Verschieben':effect==='light'?', '+e.rank+' Lichtschaden bei Nahkampfberührung mit Untoten':''}.`);return true}
// The blessing belongs to one combat object.
function spellcraftVitalityRun(){const c=S?.combat;return c?(c.spellcraftRun??=Math.random().toString(36).slice(2,10)):null}
function spellcraftVitalityBonus(){const v=S?.hero?.spellcraftVitality;return v&&S.combat&&v.combatRun===S.combat.spellcraftRun?v.bonus:0}
function spellcraftVitalityEnd(reason){const h=S?.hero,v=h?.spellcraftVitality;if(!v)return;delete h.spellcraftVitality;if(h.hp>0)h.hp=Math.min(maxHp(),Math.max(1,h.hp-v.bonus));if(reason==='duration')clog('Der Segen klingt ab.')}
// Ends a blessing whose combat is over (any end path) before the next render.
function spellcraftVitalitySettle(){const v=S?.hero?.spellcraftVitality;if(v&&!(S.combat&&v.combatRun===S.combat.spellcraftRun))spellcraftVitalityEnd('combat')}
// Decision 64: host meaning of the fusion_rules.modifiers magnitudes (rank).
// Standhaftigkeit: +10 % stun and push resistance per rank. Segen des Lichts:
// rank light damage to an undead on melee contact in either direction.
// Schnelligkeit des Sturms: +1 movement field, +2 from rank 3.
const SPELLCRAFT_STEADFAST_PCT=10;
function spellcraftVitalityRank(effect){const v=S?.hero?.spellcraftVitality;return v&&v.effect===effect&&v.remaining>0&&S.combat&&v.combatRun===S.combat.spellcraftRun&&Number.isSafeInteger(v.rank)?v.rank:0}
function spellcraftSteadfastPct(){return SPELLCRAFT_STEADFAST_PCT*spellcraftVitalityRank('steadfast')}
function spellcraftLightContact(e){const r=spellcraftVitalityRank('light');if(!r||!e?.undead||e.hp<=0)return;const before=e.hp;hitEnemy(e,r,'licht',{src:'Segen des Lichts'});clog(`Segen des Lichts: ${e.name} erleidet ${before-Math.max(0,e.hp)} Lichtschaden.${e.hp<=0?' '+e.name+' fällt!':''}`)}
function spellcraftStormMove(){const b=S?.combat?.spellcraftBoost;return b&&b.effect==='GES'&&b.remaining>0&&Number.isSafeInteger(b.rank)?(b.rank>=3?2:1):0}
// Decision 65: Gestaltwandlung (transformation_engine) in the native grid
// combat. One shared actor (no second LP bar); in animal form no weapons,
// spells, items or speech, worn equipment keeps working. Forms by core level
// (profile rank <= level; fusions need core level >= rank+1; Sturmflügel only
// flying forms). Author's grid policy: movement = ceil(engine movement / 2)
// fields, natural attack like a melee weapon (d20 + better STR/GES modifier of
// the form + proficiency against AC, damage only the form's dice, doubled on a
// natural 20), Schattenpelz: first enemy attack each enemy turn with
// disadvantage, flight ignores terrain costs, heights and obstacles in between.
const SPELLCRAFT_FORM_NAMES={cat:'Katze',wolf:'Wolf',raven:'Rabe',bear:'Bär'};
const spellcraftForm=()=>{const f=S?.combat?.spellcraftForm;return f&&f.remaining>0?f:null};
function spellcraftFormLevel(e){const E=spellcraftCombatEngines();return e.family==='transformation'?e.rank:Math.max(1,coreRank(E.transformation.core))}
function spellcraftFormOptions(e){const E=spellcraftCombatEngines(),T=E?.transformation;if(!T)return[];const effect=e.family==='transformationFusion'?T.fusions[e.effectId]:null,level=spellcraftFormLevel(e);
 if(effect&&level<e.rank+1)return[];return Object.entries(T.profiles).filter(([,p])=>p.rank<=level&&(effect!=='wind'||p.flight)).map(([k])=>k)}
function spellcraftFormCast(discoveryId,e,cost,form){const c=C(),T=spellcraftCombatEngines().transformation,effect=e.family==='transformationFusion'?T.fusions[e.effectId]:'core';
 if(c.spellcraftForm){clog('Du bist bereits verwandelt.');return false}
 if(!spellcraftFormOptions(e).includes(form)){clog(e.family==='transformationFusion'&&spellcraftFormLevel(e)<e.rank+1?`${e.name}: Dafür muss deine Gestaltwandlung mindestens Rang ${['I','II','III','IV','V'][e.rank]} erreichen.`:'Diese Gestalt steht dir noch nicht offen.');return false}
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 const q=T.rules[e.rank-1];c.spellcraftForm={id:'sf-'+discoveryId+'-'+c.round,discoveryId,effectId:e.effectId,effect,rank:e.rank,coreLevel:spellcraftFormLevel(e),form,remaining:q.duration,armorPoints:effect==='armor'?T.armorBudget[e.rank-1]:0};
 clog(`${e.name}: Du wirst zum ${SPELLCRAFT_FORM_NAMES[form]} (${q.duration} Runden${effect==='armor'?', Panzer '+c.spellcraftForm.armorPoints+' Punkte':effect==='wild'?', Regeneration '+e.rank+' LP je Runde':effect==='shadow'?', getarnt':effect==='wind'?', vom Wind getragen':''}).`);return true}
function spellcraftFormProfile(){const f=spellcraftForm()??(S?.combat?null:spellcraftStoryForm());return f?spellcraftCombatEngines()?.transformation?.profiles[f.form]??null:null}
function spellcraftFormStat(h,k){const p=h===S?.hero?spellcraftFormProfile():null;return p&&(k==='STR'||k==='GES')?p[k]:0}
function spellcraftFormFlying(){return !!spellcraftFormProfile()?.flight}
function spellcraftMoveBonus(){const p=spellcraftFormProfile();return spellcraftStormMove()+(p?Math.ceil(p.movement/2)-2:0)}
function spellcraftFormEnd(c,reason){if(!c?.spellcraftForm)return;delete c.spellcraftForm;if(reason==='duration')clog('Du nimmst wieder deine eigene Gestalt an.')}
function spellcraftFormTick(c){const f=c?.spellcraftForm;if(!f)return;const h=H();if(h.hp<=0){spellcraftFormEnd(c,'owner-defeated');return}
 if(f.effect==='wild'&&h.hp<maxHp()){const n=Math.min(f.rank,maxHp()-h.hp);h.hp+=n;clog(`Wildnisgestalt: +${n} LP.`)}
 if(--f.remaining<=0)spellcraftFormEnd(c,'duration')}
// transformation_engine.absorb: after the element shield, before the native shield.
function spellcraftFormAbsorb(c,n){const f=c?.spellcraftForm;if(!f||f.effect!=='armor'||!f.armorPoints||!Number.isSafeInteger(n)||n<=0)return n;const k=Math.min(f.armorPoints,n);f.armorPoints-=k;clog(`Gepanzerte Tiergestalt fängt ${k} ab.`);return n-k}
function spellcraftFormCamo(c){const f=c?.spellcraftForm;if(!f||f.effect!=='shadow'||c.spellcraftCamoUsed)return false;c.spellcraftCamoUsed=true;return true}
function spellcraftFormAttack(){const c=C(),h=H(),t=target(),p=spellcraftFormProfile();if(!c||!t||!p)return false;spellcraftVeilBreak();
 if(dHero(t)>1){clog(`${t.name} ist ${dHero(t)} Felder entfernt – als ${SPELLCRAFT_FORM_NAMES[c.spellcraftForm.form]} musst du direkt heran.`);return false}
 const n=1+rnd(20),tot=n+Math.max(md(rc11EffectiveStat(h,'STR')),md(rc11EffectiveStat(h,'GES')))+prof(),nm=SPELLCRAFT_FORM_NAMES[c.spellcraftForm.form];
 if(n===20||(n!==1&&tot>=t.ac)){const before=t.hp;hitEnemy(t,dice(p.dice*(n===20?2:1),p.sides),'phys',{src:nm+(n===20?' (kritisch)':'')});clog(`${nm} trifft ${t.name}${n===20?' kritisch':''}: ${before-Math.max(0,t.hp)} Schaden.${t.hp<=0?' '+t.name+' fällt!':''}`);spellcraftLightContact(t)}
 else clog(`${nm}: Angriff verfehlt (${tot} gegen RK ${t.ac}).`);return true}
// Actions an animal form cannot take (transformation_engine.policy).
const SPELLCRAFT_FORM_BLOCKED=new Set(['cmdPick','atk','fist','wmT','castPick','castNow','castCharge','charge','unleash','rc11PrismCast','chainCast','soundPick','personalCast','personalPick','formPick','useC','rc11Discharge','rc11Artifact','rc11ChronometricUse','gbarrel','parley','rc39Pause','ability']);
// Decision 66 (author): pure stances stay usable in animal form.
const SPELLCRAFT_FORM_STANCES=new Set(['schildwall','kampfrausch','baerengeist','banner','riposte']);
const spellcraftFormStance=()=>{const sn=typeof subName==='function'?subName():null;return !!sn&&SPELLCRAFT_FORM_STANCES.has(SUBAB[sn]?.[2])};
// Decision 66/67: Erkenntnis in the native combat. The engine limits range and
// subjects (insightLimits: ERK-01 fusions one adjacent subject, ERK-02 fusions
// rank+1 subjects within 2+rank fields, line of sight); what is revealed is the
// author's mapping onto the game's real values. Story-only insights are not
// castable in combat.
const SPELLCRAFT_INSIGHT_COMBAT=['spectrum','fatigue','vitals','illusion','veilTrace','life','outline'];
function spellcraftInsightSees(t){const c=C();if(!t||t.hp<=0)return false;if(!c?.g)return true;return !gCombat2Line(c.g.h,t)?.blocked}
function spellcraftVeilText(e){return e.veil?`Schleier: ${VEILN[e.veil.type]??e.veil.type} Stufe ${e.veil.level}`:'kein Schleier'}
function spellcraftInsightFinding(effect,e){const ratio=e.max>0?e.hp/e.max:0;
 switch(effect){
  case 'spectrum':{const res=[...(e.el&&e.el!=='phys'?[`${EL[e.el][0]} (eigenes Element, halber Schaden)`]:[]),...Object.entries(e.res||{}).filter(([,v])=>v).map(([k,v])=>`${EL[k]?.[0]??k} ${v} %`)],weak=Object.keys(EL).filter(a=>elMult(a,e.el)>1).map(a=>EL[a][0]);
   return `Element ${EL[e.el]?.[0]??e.el} · Resistenzen: ${res.join(', ')||'keine'} · Schwächen: ${weak.join(', ')||'keine'}`}
  case 'fatigue':return `Rüstungsklasse ${e.ac} · Schild ${e.shield||0}`;
  case 'vitals':{const k=Object.entries(e.cond||{}).filter(([,v])=>v).map(([k])=>COND[k]??k);return `${Math.max(0,e.hp)} von ${e.max} LP · Zustände: ${k.join(', ')||'keine'}`}
  case 'illusion':case 'veilTrace':return spellcraftVeilText(e);
  case 'life':return `${e.undead?'untot':'lebend'} · ${ratio>=1?'unverletzt':ratio>=.5?'angeschlagen':'schwer verwundet'}`;
  case 'outline':return `${{normal:'gewöhnlich',elite:'Elite',boss:'Boss'}[e.tier]??e.tier} · Rolle: ${ROLES[e.role]?.[0]??'Kämpfer'}`;
 }return ''}
function spellcraftInsightTargets(e){const c=C(),op=spellcraftCombatEngines().insight.fusions[e.effectId],lim=op.limits[e.rank-1];
 if(lim.subjects===1&&lim.range===1){const t=target();return t&&dHero(t)<=1&&spellcraftInsightSees(t)?[t]:[]}
 return alive().filter(x=>dHero(x)<=lim.range&&spellcraftInsightSees(x)).map((x,i)=>[x,i]).sort((a,b)=>dHero(a[0])-dHero(b[0])||a[1]-b[1]).slice(0,lim.subjects).map(x=>x[0])}
function spellcraftInsightCast(discoveryId,e,cost){const c=C(),op=spellcraftCombatEngines().insight.fusions[e.effectId],lim=op.limits[e.rank-1],ts=spellcraftInsightTargets(e);
 if(!ts.length){clog(lim.range===1?`${e.name}: Du musst direkt neben dem Ziel stehen und es sehen.`:`${e.name}: Kein Gegner in ${lim.range} Feldern Reichweite und Sicht.`);return false}
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 for(const t of ts){t.scInsight??={};t.scInsight[op.effect]=c.round;if(op.effect==='illusion'||op.effect==='veilTrace')t.scInsight.veil=true;clog(`${e.name} – ${t.name}: ${spellcraftInsightFinding(op.effect,t)}.`)}
 return true}
// Sphärensensorik (ERK-02): every enemy within the sensor radius, veils included,
// sampled once per hero turn for the engine's rounds.
function spellcraftSensorSample(c){const s=c?.spellcraftSensor;if(!s)return;if(typeof spellcraftSignalLearn==='function')spellcraftSignalLearn(c,s.radius,s.rank??1);for(const t of alive().filter(x=>dHero(x)<=s.radius)){if(t.scInsight?.veil)continue;t.scInsight??={};t.scInsight.veil=true;clog(`Sphärensensorik – ${t.name}: ${spellcraftVeilText(t)}.`)}}
function spellcraftSensorCast(discoveryId,e,cost){const c=C(),q=spellcraftCombatEngines().insight.sensor[e.rank-1];
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 c.spellcraftSensor={discoveryId,rank:e.rank,radius:q.radius,remaining:q.rounds};clog(`${e.name}: Sensorradius ${q.radius} Felder für ${q.rounds} Runden.`);spellcraftSensorSample(c);return true}
function spellcraftSensorTick(c){const s=c?.spellcraftSensor;if(!s)return;if(--s.remaining<=0){delete c.spellcraftSensor;clog('Die Sphärensensorik erlischt.');return}spellcraftSensorSample(c)}
/* ============ Decision 70: Imperativer Impuls (imperative_engine) ============
   A command decides the target's next regular turn (engine), range rank+2,
   commands per rank, the same command not again on the same target for 2
   rounds, one command per target. Author: resistance d20 + enemy level (+2 elite)
   against 10 + rank + the hero's CHA modifier (Stimme der Autorität: + rank
   again, the engine's commandBonus); bosses and undead are immune. In the grid:
   halt = stays, no attack; komm = comes to the hero, no attack; flieh = moves
   away as far as it can; knie = loses the turn, the next attack against it has
   advantage; lass-fallen = no attack this turn; schweig = no special ability,
   normal attack allowed; schlaf = loses the turn, wakes on damage. oeffne,
   schliesse and sieh-weg only work in the story. */
const SPELLCRAFT_COMMAND_COMBAT=['voice','signal','fear','timed','instinct'];
const SPELLCRAFT_STORY_COMMANDS=['oeffne','schliesse','sieh-weg'];
const SPELLCRAFT_COMMAND_NAMES={halt:'Halt',komm:'Komm','flieh':'Flieh',knie:'Knie','lass-fallen':'Lass fallen',schweig:'Schweig',oeffne:'Öffne',schliesse:'Schließe','sieh-weg':'Sieh weg',schlaf:'Schlaf'};
function spellcraftCommandEffect(e){return e.family==='commandFusion'?spellcraftCombatEngines().imperative.fusions[e.effectId]:'core'}
function spellcraftCommandList(e,story=false){const I=spellcraftCombatEngines()?.imperative;if(!I)return[];const effect=spellcraftCommandEffect(e);let l=I.rules[e.rank-1].commands;if(I.limited[effect])l=l.filter(x=>I.limited[effect].includes(x));return story?l:l.filter(x=>!SPELLCRAFT_STORY_COMMANDS.includes(x))}
function spellcraftCommandDC(e){return 10+e.rank+md(rc11EffectiveStat(H(),'CHA'))+(spellcraftCommandEffect(e)==='voice'?e.rank:0)}
function spellcraftCommandCast(discoveryId,e,cost,cmd){const c=C(),t=target(),I=spellcraftCombatEngines().imperative,range=I.rules[e.rank-1].range;
 if(!spellcraftCommandList(e).includes(cmd)){clog('Diesen Befehl beherrschst du noch nicht.');return false}
 if(!t||t.hp<=0||dHero(t)>range||!spellcraftInsightSees(t)){clog(`${e.name}: Das Ziel muss in ${range} Feldern sein und dich hören und sehen können.`);return false}
 if(t.scCommand){clog(`${t.name} folgt bereits einem Befehl.`);return false}
 if((c.scCommandImmune?.[t.id]?.[cmd]??0)>c.round){clog(`${t.name} ist gegen „${SPELLCRAFT_COMMAND_NAMES[cmd]}“ noch gefeit.`);return false}
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 ((c.scCommandImmune??={})[t.id]??={})[cmd]=c.round+I.immunityRounds;
 if(t.tier==='boss'||t.undead){clog(`${e.name}: „${SPELLCRAFT_COMMAND_NAMES[cmd]}!“ – ${t.name} ${t.undead?'hat keinen eigenen Willen':'lässt sich nicht befehlen'}.`);return true}
 const roll=1+rnd(20),tot=roll+(t.L||1)+(t.tier==='elite'?2:0),dc=spellcraftCommandDC(e);
 if(tot>=dc){clog(`${e.name}: „${SPELLCRAFT_COMMAND_NAMES[cmd]}!“ – ${t.name} widersteht (${tot} gegen SG ${dc}).`);return true}
 t.scCommand={cmd,round:c.round,discoveryId};clog(`${e.name}: „${SPELLCRAFT_COMMAND_NAMES[cmd]}!“ – ${t.name} gehorcht (${tot} gegen SG ${dc}).`);return true}
// The commanded turn. Returns true when the enemy's regular turn is used up.
function spellcraftCommandTurn(e){const x=e.scCommand;if(!x)return false;delete e.scCommand;const sp=(e.cond.slowed||e.cond.chilled)?1:2;
 switch(x.cmd){
  case 'halt':clog(`${e.name} bleibt auf Befehl stehen.`);return true;
  case 'komm':{const mv=C().g&&dHero(e)>1?gMoveEnemyToward(e,sp):0;clog(`${e.name} kommt auf Befehl zu dir${mv?'':', findet aber keinen Weg'} und greift nicht an.`);return true}
  case 'flieh':{let n=0;if(C().g)for(let i=0;i<sp;i++)if(gStepAway(e))n++;clog(`${e.name} flieht auf Befehl${n?'':', kann aber nicht ausweichen'}.`);return true}
  case 'knie':e.scKneel=true;clog(`${e.name} geht auf die Knie. Dein nächster Angriff gegen ${e.name} hat Vorteil.`);return true;
  case 'lass-fallen':{if(C().g&&!e.ranged&&dHero(e)>1)gMoveEnemyToward(e,sp);clog(`${e.name} lässt die Waffe fallen und greift in diesem Zug nicht an.`);return true}
  case 'schweig':e.scSilent=C().round;clog(`${e.name} verstummt: keine Spezialfähigkeit in diesem Zug.`);return false;
  case 'schlaf':clog(`${e.name} schläft.`);return true;
 }return false}
const spellcraftSilenced=e=>e?.scSilent!=null&&e.scSilent===C()?.round||(typeof spellcraftInNullzone==='function'&&spellcraftInNullzone(e));
/* ============ Decision 71: Illusionen (illusion_engine) ============
   Trugzwilling: engine decoys (1, rank V 2) for 3 rounds; each decoy takes one
   enemy attack like the game's own decoys (author). Schleier (variant V-024,
   from rank II, 3 rounds): melee attacks against the hero with disadvantage,
   ranged enemies cannot target the hero (author); the hero's own attack or
   spell ends it (engine beforeAction). Sphärentrug: square of the engine side
   (3/3/5/5/7) centred up to 6 fields away, 5 rounds, no material effect;
   enemies do not enter it voluntarily, those inside when it appears are not
   affected (author). */
function spellcraftDoubleCast(discoveryId,e,cost,variant){const c=C(),I=spellcraftCombatEngines().illusion;
 if(variant==='veil'){if(e.rank<I.veilFrom){clog('Den Schleier beherrschst du erst ab Rang II.');return false}if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
  const q=I.rules['V-024'][e.rank-1];c.scVeil={discoveryId,rank:e.rank,remaining:q.rounds};clog(`${e.name}: Ein Schleier verbirgt dich (${q.rounds} Runden). Fernkämpfer finden dich nicht, Nahkämpfer schlagen schlechter zu.`);return true}
 if(variant&&variant!=='double')return false;
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 const q=I.rules['001'][e.rank-1];c.scDouble={discoveryId,n:q.decoys,remaining:q.rounds};clog(`${e.name}: ${q.decoys>1?q.decoys+' Doppelgänger erscheinen':'Ein Doppelgänger erscheint'} neben dir (${q.rounds} Runden).`);return true}
// Own decoys are used before the game's decoys and vanish after their rounds.
function spellcraftTakeDecoy(c){if(c?.scConstruct?.decoys>0&&spellcraftConstructActive(c)){c.scConstruct.decoys--;return true}const d=c?.scDouble;if(!d||d.n<=0||spellcraftInNullzone('hero'))return false;d.n--;if(d.n<=0)delete c.scDouble;return true}
const spellcraftDecoys=c=>spellcraftInNullzone('hero')?0:(c?.scDouble?.n||0)+(c?.scConstruct?.decoys||0);
function spellcraftVeilBreak(){const c=S?.combat;if(c?.scVeil){delete c.scVeil;clog('Dein Schleier zerreißt, als du handelst.')}}
function spellcraftSceneArea(e){const c=C(),t=target(),I=spellcraftCombatEngines().illusion,q=I.rules['007'][e.rank-1],r=(q.side-1)/2;if(!c?.g||!t)return null;
 const [hx,hy]=c.g.h,dx=Math.sign(t.x-hx),dy=Math.sign(t.y-hy),k=Math.min(q.range,Math.max(0,dHero(t)-1-r));let cx=hx+dx*k,cy=hy+dy*k;
 cx=Math.min(Math.max(cx,r),gW()-1-r);cy=Math.min(Math.max(cy,r),gH()-1-r);if(Math.max(Math.abs(cx-hx),Math.abs(cy-hy))>q.range)return null;
 const cells=[];for(let x=cx-r;x<=cx+r;x++)for(let y=cy-r;y<=cy+r;y++)if(inG(x,y))cells.push(gk(x,y));return cells.length===q.side*q.side?{center:[cx,cy],cells}:null}
function spellcraftSceneCast(discoveryId,e,cost){const c=C(),a=spellcraftSceneArea(e);if(!a){clog(`${e.name}: Wähle ein Ziel; die Fläche braucht Platz auf dem Kampffeld.`);return false}
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}const q=spellcraftCombatEngines().illusion.rules['007'][e.rank-1],cells=new Set(a.cells);
 c.scScene={discoveryId,signalInstance:(c.scSignalSourceSerial=(c.scSignalSourceSerial||0)+1),cells:a.cells,center:a.center,remaining:q.rounds,inside:alive().filter(x=>spellcraftInArea(cells,x,x.x,x.y)).map(x=>x.id)};
 clog(`${e.name}: Eine Trugszene von ${q.side}×${q.side} Feldern erscheint (${q.rounds} Runden). Gegner meiden sie.`);return true}
function spellcraftInArea(cells,e,x,y){const sz=e?.sz||1;for(let i=0;i<sz;i++)for(let j=0;j<sz;j++)if(cells.has(gk(x+i,y+j)))return true;return false}
function spellcraftSceneAvoid(e,x,y){const s=C()?.scScene;return !!s&&!s.inside.includes(e.id)&&spellcraftInArea(new Set(s.cells),e,x,y)}
function spellcraftIllusionTick(c){if(c?.scDouble&&--c.scDouble.remaining<=0){delete c.scDouble;clog('Dein Doppelgänger verblasst.')}
 if(c?.scVeil&&--c.scVeil.remaining<=0){delete c.scVeil;clog('Dein Schleier löst sich auf.')}
 if(c?.scScene&&--c.scScene.remaining<=0){delete c.scScene;clog('Die Trugszene verblasst.')}}
/* ============ Decision 72: Zeitstasis (temporal_engine) ============
   Engine: range rank+2, line of sight, not elite, boss or protected (the game's
   control protection), each enemy at most once per combat, one stasis of the
   hero at a time; the target skips 1 turn (rank III+: 2). While in stasis it
   cannot act, move or take damage; physical conditions pause, magical ones run
   on. Author: resistance d20 + level against 10 + rank + the hero's INT modifier. */
const SPELLCRAFT_MAGICAL_CONDITIONS=['cursed','marked','feared','madness'];
function spellcraftStasisCast(discoveryId,e,cost){const c=C(),t=target(),q=spellcraftCombatEngines().stasis.ranks[e.rank-1];
 if(!t||t.hp<=0||dHero(t)>q.range||!spellcraftInsightSees(t)){clog(`${e.name}: Das Ziel muss in ${q.range} Feldern Sicht sein.`);return false}
 if(t.tier!=='normal'||t.cprot){clog(`${e.name}: ${t.name} ${t.tier!=='normal'?'ist zu mächtig für die Stase':'ist gerade geschützt'}.`);return false}
 if((c.scStasisUsed||[]).includes(t.id)){clog(`${e.name}: ${t.name} war in diesem Kampf schon in Stase.`);return false}
 if(c.en.some(x=>x.scStasis)){clog(`${e.name}: Du hältst bereits eine Stase.`);return false}
 if(spellcraftInNullzone(t)){clog(`${e.name}: In der Nullzone hält keine Stase.`);return false}
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 const roll=1+rnd(20),tot=roll+(t.L||1),dc=10+e.rank+md(rc11EffectiveStat(H(),'INT'));
 if(tot>=dc){clog(`${e.name}: ${t.name} widersteht (${tot} gegen SG ${dc}).`);return true}
 (c.scStasisUsed??=[]).push(t.id);t.scStasis={remaining:q.turns,discoveryId};clog(`${e.name}: ${t.name} erstarrt in der Zeit (${tot} gegen SG ${dc}, ${q.turns} ${q.turns>1?'Züge':'Zug'}).`);return true}
// The enemy's turn while in stasis: skipped, magical conditions tick on.
function spellcraftStasisTurn(e){const s=e.scStasis;if(!s)return false;for(const k of SPELLCRAFT_MAGICAL_CONDITIONS)if(e.cond[k])spellcraftEnemyWrite(e,k,'tick',1);
 if(--s.remaining<=0){delete e.scStasis;clog(`${e.name} löst sich aus der Zeitstasis.`)}else clog(`${e.name} ist in der Zeit erstarrt.`);return true}
/* ============ Decision 73: Arkane Nullzone and Gezielter Bann (control_engine) ============
   Nullzone (engine): square of radius 1 (rank IV: 2) around the hero, or fixed
   where cast from rank III; 3 rounds (rank II+: 4); while it exists the hero
   cannot cast at all; illusions in it rest; a stasis in it ends. Author: enemies
   in the zone cast no spells, use no special abilities, attack physically, and
   their veils and shields rest there.
   Gezielter Bann (engine): ends one magical effect within rank+2 fields whose
   strength is at most rank+1. Author: enemy veils (strength = veil level),
   enemy shields, enemy enhancements, the hero's own magical conditions (no
   roll); resistance d20 + level against 10 + rank + INT modifier. Self-decided:
   a shield's strength is the enemy tier (normal 1, elite 3, boss 5); the game
   has no enemy enhancements yet. */
const SPELLCRAFT_TIER_STRENGTH={normal:1,elite:3,boss:5};
function spellcraftNullCells(c){const z=c?.scNull;if(!z||!c.g)return null;const [px,py]=z.stationary?z.center:c.g.h,r=z.radius,out=new Set();for(let x=px-r;x<=px+r;x++)for(let y=py-r;y<=py+r;y++)if(inG(x,y))out.add(gk(x,y));return out}
function spellcraftInNullzone(e){const c=S?.combat,cells=spellcraftNullCells(c);if(!cells)return false;if(e==='hero')return cells.has(gk(c.g.h[0],c.g.h[1]));return spellcraftInArea(cells,e,e.x,e.y)}
const spellcraftNullBlocksHero=()=>!!S?.combat?.scNull;
function spellcraftNullCast(discoveryId,e,cost,mode){const c=C(),q=spellcraftCombatEngines().control.ranks[e.rank-1];if(c.scNull){clog('Es besteht bereits eine Nullzone.');return false}
 const stationary=mode==='fixed';if(stationary&&!q.stationary){clog('Eine ortsfeste Nullzone gelingt erst ab Rang III.');return false}
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 c.scNull={discoveryId,rank:e.rank,radius:q.radius,stationary,center:[...c.g.h],remaining:q.rounds};const side=q.radius*2+1;
 clog(`${e.name}: Eine Nullzone von ${side}×${side} Feldern ${stationary?'liegt fest':'umgibt dich'} (${q.rounds} Runden). Darin wirkt keine Magie – auch deine nicht.`);spellcraftNullReconcile(c);return true}
function spellcraftNullReconcile(c){if(!c?.scNull)return;for(const x of c.en)if(x.scStasis&&spellcraftInNullzone(x)){delete x.scStasis;clog(`Die Nullzone löst ${x.name} aus der Zeitstasis.`)}}
function spellcraftNullTick(c){if(!c?.scNull)return;if(--c.scNull.remaining<=0){delete c.scNull;clog('Die Nullzone fällt in sich zusammen.');return}spellcraftNullReconcile(c)}
function spellcraftBannOptions(e){const c=C(),h=H(),q=spellcraftCombatEngines().control.bannRanks[e.rank-1],out=[],t=target();
 if(t&&t.hp>0&&dHero(t)<=q.range&&spellcraftInsightSees(t)){if(t.veil)out.push({id:'veil',label:`Schleier von ${t.name}`,strength:t.veil.level,t});if(t.shield>0)out.push({id:'shield',label:`Schild von ${t.name} (${t.shield})`,strength:SPELLCRAFT_TIER_STRENGTH[t.tier]??1,t})}
 for(const k of SPELLCRAFT_MAGICAL_CONDITIONS)if(h.hc?.[k])out.push({id:'self:'+k,label:`${COND[k]} (auf dir)`,strength:0,self:true});
 return out.map(o=>({...o,ok:o.strength<=q.maxStrength}))}
function spellcraftBannCast(discoveryId,e,cost,pick){const c=C(),h=H(),o=spellcraftBannOptions(e).find(x=>x.id===pick),q=spellcraftCombatEngines().control.bannRanks[e.rank-1];
 if(!o){clog(`${e.name}: Kein bannbarer Effekt in ${q.range} Feldern.`);return false}
 if(!o.ok){clog(`${e.name}: ${o.label} ist zu stark für Rang ${['I','II','III','IV'][e.rank-1]}.`);return false}
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 if(o.self){const k=o.id.slice(5);delete h.hc[k];clog(`${e.name}: ${COND[k]} löst sich von dir.`);return true}
 const t=o.t,roll=1+rnd(20),tot=roll+(t.L||1),dc=10+e.rank+md(rc11EffectiveStat(h,'INT'));
 if(tot>=dc){clog(`${e.name}: ${t.name} hält den Effekt (${tot} gegen SG ${dc}).`);return true}
 if(o.id==='veil'){delete t.veil;clog(`${e.name}: Der Schleier von ${t.name} zerfällt (${tot} gegen SG ${dc}).`)}else{t.shield=0;clog(`${e.name}: Der Schild von ${t.name} erlischt (${tot} gegen SG ${dc}).`)}return true}
/* ============ Decision 74: Gegenzauber and Sphärenkonter (reaction_engine) ============
   Engine: preparing costs the turn and reserves the fusion price until the
   hero's next turn (unused: refunded); one attempt, success or failure spends
   it; range rank+2, line of sight, neither side in a Nullzone, target strength
   at most rank+1; contest d20 + bonus + rank-1 against 10 + strength + INT
   modifier of the source (natural 20 succeeds, natural 1 fails).
   Author: strength by enemy tier (normal 1, elite 3, boss 5), the enemy's INT
   modifier = level / 4 (rounded down), the hero's bonus = Arkanes Wissen.
   Gegenzauber interrupts enemy spells (healing, summoning) and element attacks;
   Sphärenkonter turns an element ranged attack back on the attacker.
   Self-decided: no enemy spell counts as brilliant (the game has none). */
function spellcraftReactionPrepare(discoveryId,e,cost){const c=C();if(c.scReaction){clog('Du hältst bereits eine Reaktion bereit.');return false}
 if(spellcraftInNullzone('hero')){clog('In der Nullzone kannst du keine Reaktion vorbereiten.');return false}
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 const effect=spellcraftCombatEngines().reaction.fusions[e.effectId];c.scReaction={discoveryId,effect,rank:e.rank,reserved:cost,name:e.name};
 clog(`${e.name}: Du hältst dich bereit (${cost} Mana gebunden bis zu deinem nächsten Zug).`);return true}
function spellcraftReactionExpire(c){const r=c?.scReaction;if(!r)return;delete c.scReaction;H().mana=Math.min(maxMana(),H().mana+r.reserved);clog(`${r.name} verfällt ungenutzt – ${r.reserved} Mana kehren zurück.`)}
function spellcraftReactionContest(src,effect){const c=C(),r=c?.scReaction;if(!r||r.effect!==effect||src.hp<=0)return null;
 const q=spellcraftCombatEngines().reaction.ranks[r.rank-1],strength=SPELLCRAFT_TIER_STRENGTH[src.tier]??1;
 if(strength>q.maxStrength||dHero(src)>q.range||!spellcraftInsightSees(src)||spellcraftInNullzone('hero')||spellcraftInNullzone(src))return null;
 delete c.scReaction;const roll=1+rnd(20),bonus=chkBonus('Arkanes Wissen','INT',false).bonus,total=roll+bonus+r.rank-1,dc=10+strength+Math.floor((src.L||1)/4),ok=roll===20||(roll!==1&&total>=dc);
 return {ok,txt:`${r.name}: ${total} gegen SG ${dc}`}}
// Gegenzauber against an enemy spell (rc11EnemySpellBlocked) or an element attack.
function spellcraftCounter(src,what){const res=spellcraftReactionContest(src,'counter');if(!res)return false;clog(`${res.txt} – ${res.ok?'du unterbrichst '+src.name+'s '+what+'!':src.name+' setzt sich durch.'}`);return res.ok}
function spellcraftEnemyAttackElement(e){return e.sig==='flammenseele'?'feuer':e.sig==='frostherz'?'frost':e.el}
function spellcraftCounterAttack(e){const el=spellcraftEnemyAttackElement(e);if(!el||el==='phys'||spellcraftInNullzone(e))return false;return spellcraftCounter(e,`${EL[el]?.[0]??el}-Angriff`)}
// Sphärenkonter: an element ranged attack that would hit is turned back.
function spellcraftRedirect(e,dmg,el){if(!e.ranged||el==='phys'||dmg<=0)return false;const res=spellcraftReactionContest(e,'redirect');if(!res)return false;
 if(!res.ok){clog(`${res.txt} – der Angriff kommt durch.`);return false}clog(`${res.txt} – du lenkst ${e.name}s Angriff zurück!`);hitEnemy(e,dmg,el,{src:'Sphärenkonter'});return true}
/* ============ Decision 75: Seuchenfluch (infection_engine) ============
   Engine: touch (adjacent), initial shadow damage, periodic damage at the
   carrier's turn for 5-8 rounds (a freshly spread infection starts next round); each round the carrier infects touching
   neighbours with 20-40 % (secondary: half damage, half duration); undead are
   immune; no infection into a Nullzone; no damage while in Zeitstasis (the
   curse's duration runs on). Author: resistance d20 + level + constitution bonus
   by tier (normal 0, elite +2, boss +4) against 10 + rank + the hero's INT
   modifier; the plague spreads only to enemies. */
const SPELLCRAFT_KON_BY_TIER={normal:0,elite:2,boss:4};
function spellcraftPlagueResists(t,rank){const roll=1+rnd(20),tot=roll+(t.L||1)+(SPELLCRAFT_KON_BY_TIER[t.tier]??0),dc=10+rank+md(rc11EffectiveStat(H(),'INT'));return {resisted:tot>=dc,txt:`${tot} gegen SG ${dc}`}}
function spellcraftPlagueApply(t,rank,secondary){const q=spellcraftCombatEngines().infection.rules[rank-1];t.scPlague={rank,secondary,remaining:secondary?Math.ceil(q.duration/2):q.duration,round:C().round};
 const n=dice(...q.initial),dmg=secondary?Math.floor(n/2):n;if(dmg>0)hitEnemy(t,dmg,'schatten',{src:'Seuchenfluch'});return dmg}
function spellcraftPlagueCast(discoveryId,e,cost){const c=C(),t=target();
 if(!t||t.hp<=0||dHero(t)>1){clog(`${e.name}: Du musst ein Ziel direkt berühren.`);return false}
 if(t.scPlague){clog(`${t.name} trägt die Seuche bereits.`);return false}
 if(spellcraftInNullzone(t)||t.scStasis){clog(`${e.name}: ${t.name} ist gerade nicht erreichbar.`);return false}
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 if(t.undead){clog(`${e.name}: ${t.name} ist untot – die Seuche findet nichts zu verderben.`);return true}
 const r=spellcraftPlagueResists(t,e.rank);if(r.resisted){clog(`${e.name}: ${t.name} widersteht (${r.txt}).`);return true}
 const n=spellcraftPlagueApply(t,e.rank,false);clog(`${e.name}: ${t.name} ist infiziert (${r.txt}, ${n} Schattenschaden).`);return true}
// At the carrier's turn: periodic damage, then one spread attempt per round.
function spellcraftPlagueTurn(e){const p=e.scPlague;if(!p||e.hp<=0)return;const c=C(),q=spellcraftCombatEngines().infection.rules[p.rank-1];
 if(p.fresh){delete p.fresh;return}
 if(!e.scStasis&&!spellcraftInNullzone(e)){const n=dice(...q.periodic),dmg=p.secondary?Math.floor(n/2):n;if(dmg>0){const b=e.hp;hitEnemy(e,dmg,'schatten',{src:'Seuchenfluch'});clog(`Seuchenfluch: ${e.name} erleidet ${b-Math.max(0,e.hp)} Schattenschaden.${e.hp<=0?' '+e.name+' fällt!':''}`)}}
 if(e.hp>0&&p.round<c.round&&p.spreadRound!==c.round&&!e.scStasis&&!spellcraftInNullzone(e)){p.spreadRound=c.round;
  for(const x of alive().filter(x=>x!==e&&!x.scPlague&&!x.undead&&!x.scStasis&&!spellcraftInNullzone(x)&&Math.max(Math.abs(x.x-e.x),Math.abs(x.y-e.y))<=Math.max(e.sz||1,x.sz||1))){
   if(1+rnd(100)>q.chance)continue;const r=spellcraftPlagueResists(x,p.rank);if(r.resisted){clog(`Seuchenfluch: ${x.name} wehrt die Ansteckung ab.`);continue}
   const n=spellcraftPlagueApply(x,p.rank,true);x.scPlague.fresh=true;clog(`Seuchenfluch springt auf ${x.name} über (${n} Schattenschaden).`)}}
 if(--p.remaining<=0){delete e.scPlague;clog(`Der Seuchenfluch auf ${e.name} erlischt.`)}}
/* ============ Decision 76: Konstrukte (controlled_constructs) ============
   Engine values per rank (count 1, rank V 2 stays locked): hand HP 15-40,
   strike 3-5 d8, movement 3-6, control range 5-10, 4-6 rounds; eye movement 4,
   sight radius 5, 5 rounds; blade 2d8 ... 4d8, movement 3-5, range rank+5,
   3-5 rounds. One construct effect per hero; inactive in a Nullzone and while
   the hero is in Zeitstasis. Author: constructs act automatically at the end of
   the hero's turn (advance on the target, then act); the hand grips first, then
   strikes the held enemy, and enemies may attack the hand; the eye reveals veils
   in its radius each round, Brennauge also blinds; blade fusions as agreed.
   Self-decided: grip resistance like Seuchenfluch, bosses cannot be gripped,
   escape attempt at the held enemy's turn (engine: failed check costs d4-1),
   the hand has AC 10; an enemy attacks the hand when the hand holds it, or when it
   stands next to the hand, cannot reach the hero and finds no way forward. */
function spellcraftConstructSpec(e){const K=spellcraftCombatEngines().constructs;if(e.family==='construct')return {base:e.effectId,effect:'core',element:'arkan'};const f=K.fusions[e.effectId];return {base:f.base,effect:f.effect,element:f.element??'arkan'}}
function spellcraftConstructRules(c){const k=c.scConstruct;return spellcraftCombatEngines().constructs.cores[k.base].rules[k.rank-1]}
function spellcraftConstructCell(c,near){const [hx,hy]=c.g.h,to=near??target();const cells=gNb(hx,hy).filter(([x,y])=>gFree(x,y));if(!cells.length)return null;if(!to)return cells[0];return cells.sort((a,b)=>Math.max(Math.abs(a[0]-to.x),Math.abs(a[1]-to.y))-Math.max(Math.abs(b[0]-to.x),Math.abs(b[1]-to.y)))[0]}
const spellcraftConstructUnit=c=>allyById(c,c?.scConstruct?.allyId);
function spellcraftConstructCast(discoveryId,e,cost){const c=C();if(c.scImpulse){clog('Du konzentrierst dich bereits auf ein Impulsfeld.');return false}if(spellcraftSignalConcentration(c)){clog('Du hältst bereits ein Sphärenpeilnetz.');return false}if(c.scConstruct||c.scSummon){clog(c.scSummon?'Du hältst bereits eine Beschwörung (Konzentration).':'Du lenkst bereits ein Konstrukt.');return false}if(spellcraftInNullzone('hero')){clog('In der Nullzone entsteht kein Konstrukt.');return false}
 const sp=spellcraftConstructSpec(e),cell=spellcraftConstructCell(c);if(!cell){clog('Kein freies Feld neben dir.');return false}
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 const q=spellcraftCombatEngines().constructs.cores[sp.base].rules[e.rank-1];
 const al=allyAdd(c,{kind:'construct',name:sp.base==='006'?'Ätherische Hand':sp.base==='008'?'Späherauge':'Schwebende Klinge',x:cell[0],y:cell[1],hp:sp.base==='006'?q.hp:null,max:sp.base==='006'?q.hp:null,ac:10});
 c.scConstruct={allyId:al.id,discoveryId,signalInstance:(c.scSignalSourceSerial=(c.scSignalSourceSerial||0)+1),name:e.name,base:sp.base,effect:sp.effect,element:sp.element,rank:e.rank,remaining:q.duration};
 if(sp.effect==='decoy')c.scConstruct.decoys=1;
 clog(`${e.name}: ${sp.base==='006'?'Eine ätherische Hand':sp.base==='008'?'Ein Späherauge':'Eine schwebende Klinge'} erscheint neben dir (${q.duration} Runden).`);if(sp.base==='008')spellcraftEyeSee(c);return true}
function spellcraftConstructActive(c){const k=c?.scConstruct,u=spellcraftConstructUnit(c);return !!k&&!!u&&!spellcraftInNullzone('hero')&&!spellcraftInNullzone({x:u.x,y:u.y})}
function spellcraftConstructStep(c,u,t,steps){for(let i=0;i<steps;i++){if(Math.max(Math.abs(u.x-t.x),Math.abs(u.y-t.y))<=Math.max(1,t.sz||1))return;const [hx,hy]=c.g.h,range=spellcraftConstructRules(c).range??99;
 const nb=gNb(u.x,u.y).filter(([x,y])=>gFree(x,y)&&Math.max(Math.abs(x-hx),Math.abs(y-hy))<=range).sort((a,b)=>Math.max(Math.abs(a[0]-t.x),Math.abs(a[1]-t.y))-Math.max(Math.abs(b[0]-t.x),Math.abs(b[1]-t.y)));
 if(!nb.length)return;const d0=Math.max(Math.abs(u.x-t.x),Math.abs(u.y-t.y)),[nx,ny]=nb[0];if(Math.max(Math.abs(nx-t.x),Math.abs(ny-t.y))>=d0)return;{const from=[u.x,u.y];u.x=nx;u.y=ny;if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'friendly',from,[nx,ny],u.sz||1)}}}
const spellcraftAdj=(u,t)=>Math.max(Math.abs(u.x-t.x),Math.abs(u.y-t.y))<=Math.max(1,t.sz||1);
function spellcraftEyeSee(c){const k=c.scConstruct,u=spellcraftConstructUnit(c),r=spellcraftConstructRules(c).radius;for(const t of alive().filter(x=>Math.max(Math.abs(x.x-u.x),Math.abs(x.y-u.y))<=r)){if(!t.scInsight?.veil){t.scInsight??={};t.scInsight.veil=true;clog(`${k.name} – ${t.name}: ${spellcraftVeilText(t)}.`)}}
 if(k.effect==='luminousEye'&&k.blindRound!==c.round){const t=target();if(t&&t.hp>0&&Math.max(Math.abs(t.x-u.x),Math.abs(t.y-u.y))<=r&&t.tier!=='boss'){k.blindRound=c.round;const res=spellcraftPlagueResists(t,k.rank);if(res.resisted)clog(`${k.name}: ${t.name} widersteht dem Licht (${res.txt}).`);else{spellcraftEnemyWrite(t,'blinded','set',1);clog(`${k.name}: ${t.name} ist geblendet (${res.txt}).`)}}}}
function spellcraftConstructStrike(c,u,t){const k=c.scConstruct,q=spellcraftConstructRules(c);hitEnemy(t,dice(q.dice,q.sides),k.element,{src:k.name});
 if(t.hp>0&&k.effect==='slow'){spellcraftEnemyWrite(t,'slowed','set',2);clog(`${t.name} ist verlangsamt.`)}
 if(t.hp>0&&k.effect==='dispel'&&(t.veil||t.shield>0)){const lim=k.rank+1,res=spellcraftPlagueResists(t,k.rank);if(!res.resisted){if(t.veil&&t.veil.level<=lim){delete t.veil;clog(`Die Bannklinge zerreißt den Schleier von ${t.name}.`)}else if(t.shield>0&&(SPELLCRAFT_TIER_STRENGTH[t.tier]??1)<=lim){t.shield=0;clog(`Die Bannklinge löscht den Schild von ${t.name}.`)}}}}
// Automatic action at the end of the hero's turn.
function spellcraftConstructAct(c){const k=c?.scConstruct;if(!k||!spellcraftConstructActive(c)||!c.g)return;const u=spellcraftConstructUnit(c),q=spellcraftConstructRules(c);
 if(k.base==='008'){const t=target();if(t)spellcraftConstructStep(c,u,t,q.movement);spellcraftEyeSee(c);return}
 if(k.base==='006'){const g=c.en.find(x=>x.heldBy===u.id);if(g&&g.hp>0&&spellcraftAdj(u,g)){spellcraftConstructStrike(c,u,g);return}if(g){delete g.heldBy;delete g.heldKind}}
 const t=target()&&target().hp>0?target():alive()[0];if(!t)return;spellcraftConstructStep(c,u,t,q.movement);if(!spellcraftAdj(u,t))return;
 if(k.base==='006'){if(t.tier==='boss'||c.en.some(x=>x.heldBy===u.id)){spellcraftConstructStrike(c,u,t);return}const res=spellcraftPlagueResists(t,k.rank);if(res.resisted){clog(`${k.name}: ${t.name} entwindet sich dem Griff (${res.txt}).`);return}t.heldBy=u.id;t.heldKind='grip';clog(`${k.name} packt ${t.name} (${res.txt}). Gehaltene Gegner bewegen sich nicht.`);return}
 spellcraftConstructStrike(c,u,t)}
// Held enemy: escape attempt at its turn (engine: failed check costs d4-1 damage).
// Held enemy: escape attempt at its turn (engine: failed check costs d4-1 damage).
function spellcraftHeldTurn(e){const c=C(),k=c?.scConstruct,u=spellcraftConstructUnit(c);if(!u||e.heldBy!==u.id||!spellcraftConstructActive(c)){delete e.heldBy;delete e.heldKind;return}
 const res=spellcraftPlagueResists(e,k.rank);if(res.resisted){delete e.heldBy;delete e.heldKind;clog(`${e.name} reißt sich aus dem Griff los (${res.txt}).`);return}
 const d=1+rnd(4);if(d>1){clog(`${e.name} zerrt am Griff.`);hitEnemy(e,d-1,'arkan',{src:k.name})}else clog(`${e.name} zerrt vergeblich am Griff.`)}
const spellcraftHeld=e=>!!e?.heldBy;
function spellcraftConstructEnd(c,msg){const k=c?.scConstruct;if(!k)return;allyRemove(c,spellcraftConstructUnit(c));delete c.scConstruct;clog(msg??`${k.name} vergeht.`)}
ALLY_KINDS.construct={act:c=>spellcraftConstructAct(c),heldTurn:(c,a,e)=>spellcraftHeldTurn(e),targetable:c=>spellcraftConstructActive(c),
 down:c=>{const k=c.scConstruct;delete c.scConstruct;return k?.base==='006'?'Die Hand zerfließt.':null}};
function spellcraftConstructTick(c){const k=c?.scConstruct;if(!k)return;if(--k.remaining<=0)spellcraftConstructEnd(c)}
// Wächterklinge: strikes an enemy that steps next to the hero, once per round.
function spellcraftWatch(c,e,moved){const k=c?.scConstruct;if(!k||k.effect!=='watch'||!moved||e.ranged||dHero(e)>1||k.watchRound===c.round||!spellcraftConstructActive(c))return;k.watchRound=c.round;clog(`${k.name} fährt dazwischen!`);spellcraftConstructStrike(c,spellcraftConstructUnit(c),e)}
/* ============ Decision 77/78: Wesenbeschwörung (summon_engine, G-026) ============
   Engine: rat from rank I, wolf II, spider III, bear IV; one creature (rank V:
   two, not reached with native ranks); 3/4/5/6/8 rounds; placed next to the hero;
   values = original x (50 + 10 x rank) %, damage roll scaled once; commands
   attack/protect/follow/hold, a change costs the action; concentration, so no
   construct at the same time; inactive in a Nullzone. Fusions (decision 78):
   eleven elementals, Geistergefährte, Knochenwächter, Lebenshüter, ranks I-IV.
   Author (77): automatic action at the end of the hero's turn plus commands;
   enemies attack a creature like the Ätherische Hand; animal abilities from
   rank III / IV: rat poison / disease (slows), wolf howl (+2 attack) / rabies
   (bleeding + slowed), spider poison / web (held like the hand's grip), bear
   knock-down (stunned 1 round, resisted) / frenzy (2 attacks a round).
   Author (78): animal values from the approved concept (rat 10 HP 1d4 move 4,
   wolf 20 2d6 5, spider 35 2d6 4, bear 50 3d6 3); elementals 20 HP 2d6 in their
   element move 5, earth like the bear, wind move 6; Knochenwächter like the
   bear with shadow damage, immune to poison, fear and plague, light hurts
   double; Geistergefährte 2d6 nature, weapons hit it for half, hidden from
   enemies except for the round after it attacks, enemies next to it attack
   with disadvantage, it reveals veils like the Späherauge, from IV it glides
   past obstacles; Lebenshüter heals the hero 1d8 a round instead of
   attacking. Elemental abilities: fire burns 2 rounds (IV); blood bleeding
   (III) and life steal of half the damage (IV); frost and nature hold the
   enemy in place 1 round, resisted, once a round (IV), nature regenerates
   3 HP a round (IV); chain lightning instead of a bite, 2 targets, 3 from
   rank III, each jump halves the damage; earth shields the hero for 5,
   three times a combat (IV); wind and arcane push 2 fields instead of a bite,
   resisted (IV); light aura radius = rank, 20/30/40/50 % to blind for
   2 rounds, one try per enemy and round (III); shadow aura radius = rank,
   enemies inside attack at -2 and shoot with disadvantage (III); void
   dissolves one enemy shield or veil instead of a bite, resisted, each round
   (IV).
   Self-decided: attack bonus and armour of every creature from the enemy
   formula at the hero's level (scaled); every creature takes one field;
   status bites need a hit, knock-down, web, hold and push are resisted like
   Seuchenfluch; web and frenzy once per summoning, frenzy 2 rounds; follow =
   no attack, protect = attacks only enemies next to the hero, hold = stays
   and attacks adjacent enemies; chain jumps reach 3 fields; the earth shield
   is given when the hero has no shield; the Lebenshüter heals from rank I
   and only a wounded hero; the ghost's glide is a jump to a free field next
   to its target within its movement; fusion abilities use the fusion rank. */
const SPELLCRAFT_SUMMON_NAMES={rat:'Riesenratte',wolf:'Wolf',spider:'Riesenspinne',bear:'Bär'},SPELLCRAFT_SUMMON_CMDS={attack:'Angreifen',protect:'Schützen',follow:'Folgen',hold:'Halten'};
const SPELLCRAFT_SUMMON_BASE={rat:{hp:10,dice:[1,4],movement:4},wolf:{hp:20,dice:[2,6],movement:5},spider:{hp:35,dice:[2,6],movement:4},bear:{hp:50,dice:[3,6],movement:3,elite:true},
 elemental:{hp:20,dice:[2,6],movement:5},steinhaut:{hp:50,dice:[3,6],movement:3,elite:true},sturmruf:{hp:20,dice:[2,6],movement:6},
 todesgriff:{hp:50,dice:[3,6],movement:3,elite:true,element:'schatten'},tiergeist:{hp:20,dice:[2,6],movement:5,element:'natur'},natur_heilung:{hp:20,dice:null,movement:5}};
const spellcraftSummonOptions=e=>Object.entries(spellcraftCombatEngines().summon.profiles).filter(([,p])=>p.rank<=e.rank).map(([k])=>k);
const spellcraftSummonKey=profile=>profile.startsWith('pair:G-026:')?profile.slice(11):profile;
function spellcraftSummonOriginal(profile){const L=H().level,key=spellcraftSummonKey(profile),b=SPELLCRAFT_SUMMON_BASE[key]??SPELLCRAFT_SUMMON_BASE.elemental,fu=spellcraftCombatEngines().summon.fusions?.[profile];
 return {hp:b.hp,ac:11+Math.floor(L/3)+(b.elite?1:0),atk:2+Math.floor(L/3)+(b.elite?1:0),dice:b.dice,db:0,movement:b.movement,element:b.element??fu?.element??'phys'}}
const spellcraftSummonLabel=profile=>SPELLCRAFT_SUMMON_NAMES[profile]??spellcraftCombatEngines().summon.fusions?.[profile]?.name??'Beschwörung';
function spellcraftSummonCast(discoveryId,e,cost,choice){const c=C(),S2=spellcraftCombatEngines().summon;if(c.scImpulse){clog('Du konzentrierst dich bereits auf ein Impulsfeld.');return false}if(spellcraftSignalConcentration(c)){clog('Du hältst bereits ein Sphärenpeilnetz.');return false}if(c.scSummon||c.scConstruct){clog('Du hältst bereits eine Beschwörung oder ein Konstrukt (Konzentration).');return false}if(spellcraftInNullzone('hero')){clog('In der Nullzone gelingt keine Beschwörung.');return false}
 const fusion=e.family==='summonFusion',opts=fusion?[e.effectId]:spellcraftSummonOptions(e),profile=opts.includes(choice)?choice:opts[opts.length-1];if(!profile)return false;const cell=spellcraftConstructCell(c);if(!cell){clog('Kein freies Feld neben dir.');return false}
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 const key=spellcraftSummonKey(profile),o=spellcraftSummonOriginal(profile),pct=S2.pct[e.rank-1],sc=v=>Math.round(v*pct/100),hp=Math.max(1,sc(o.hp)),label=spellcraftSummonLabel(profile),howl=key==='wolf'&&e.rank>=3;
 const al=allyAdd(c,{kind:'summon',name:label,x:cell[0],y:cell[1],hp,max:hp,ac:sc(o.ac),atk:sc(o.atk)+(howl?2:0),movement:sc(o.movement)});
 c.scSummon={allyId:al.id,discoveryId,signalInstance:(c.scSignalSourceSerial=(c.scSignalSourceSerial||0)+1),name:e.name,profile,key,label,fusion,rank:e.rank,pct,cmd:'attack',remaining:S2.duration[e.rank-1],original:o};
 if(key==='steinhaut')c.scSummon.guards=3;
 clog(`${e.name}: ${label} erscheint neben dir (${hp} LP, ${c.scSummon.remaining} Runden).${howl?' Der Wolf heult: +2 Angriff.':''}`);if(key==='tiergeist')spellcraftGhostSee(c);return true}
const spellcraftSummonUnit=c=>allyById(c,c?.scSummon?.allyId);
const spellcraftSummonActive=c=>!!c?.scSummon&&!spellcraftInNullzone('hero')&&!(spellcraftSummonUnit(c)&&spellcraftInNullzone({x:spellcraftSummonUnit(c).x,y:spellcraftSummonUnit(c).y}));
const spellcraftSummonDamage=k=>Math.max(1,Math.round((dice(k.original.dice[0],k.original.dice[1])+k.original.db)*k.pct/100));
function spellcraftSummonResist(t,k){return spellcraftPlagueResists(t,k.rank)}
function spellcraftSummonBite(c,u,t){const k=c.scSummon,r0=1+rnd(20),r=k.blind?Math.min(r0,1+rnd(20)):r0;if(k.key==='tiergeist')k.revealed=c.round;if(r===1||(r!==20&&r+u.atk<t.ac)){clog(`${k.label} verfehlt ${t.name} (${r}+${u.atk} gegen RK ${t.ac}).`);return}
 const hp0=t.hp;hitEnemy(t,spellcraftSummonDamage(k),k.original.element,{src:k.label});const dealt=Math.max(0,hp0-Math.max(0,t.hp));
 if(k.key==='blutpakt'&&k.rank>=4&&dealt>1){const n=Math.floor(dealt/2);healHero(n);clog(`Lebensraub: Du erhältst ${n} LP.`)}
 if(t.hp<=0)return;const K=k.key;
 if(k.rank>=3){if(K==='rat'||K==='spider'){spellcraftEnemyWrite(t,'poisoned','max',condDur(false));clog(`${t.name} ist vergiftet.`)}
  if(K==='blutpakt'){spellcraftEnemyWrite(t,'bleeding','max',condDur(false));clog(`${t.name} blutet.`)}
  if(K==='bear'){const res=spellcraftSummonResist(t,k);if(res.resisted)clog(`${t.name} hält dem Prankenhieb stand (${res.txt}).`);else if(enemyApplyControlAware(t,'stunned',1,null,'set'))clog(`Der Bär wirft ${t.name} um: 1 Runde betäubt (${res.txt}).`);else clog(`${t.name}: Kontrollschutz.`)}}
 if(k.rank>=4){if(K==='rat'){spellcraftEnemyWrite(t,'slowed','max',condDur(false));clog(`${t.name} erkrankt und ist verlangsamt.`)}
  if(K==='wolf'){spellcraftEnemyWrite(t,'bleeding','max',condDur(false));spellcraftEnemyWrite(t,'slowed','max',condDur(false));clog(`Tollwut: ${t.name} blutet und ist verlangsamt.`)}
  if(K==='funke'){spellcraftEnemyWrite(t,'burning','max',2);clog(`${t.name} brennt.`)}
  if((K==='frostsplitter'||K==='dornen')&&k.holdRound!==c.round&&t.tier!=='boss'){k.holdRound=c.round;const res=spellcraftSummonResist(t,k);if(res.resisted)clog(`${t.name} reißt sich los (${res.txt}).`);else{t.scRooted=1;clog(`${t.name} ist ${K==='frostsplitter'?'festgefroren':'verwurzelt'} und kann sich 1 Runde nicht bewegen (${res.txt}).`)}}
  if(K==='spider'&&!k.webUsed&&t.tier!=='boss'){k.webUsed=true;const res=spellcraftSummonResist(t,k);if(res.resisted)clog(`${t.name} zerreißt das Netz (${res.txt}).`);else{t.heldBy=u.id;t.heldKind='web';clog(`Die Spinne fesselt ${t.name} in ihrem Netz (${res.txt}).`)}}}}
// Specials that replace the bite. Return true when the action is used.
function spellcraftSummonSpecial(c,u,t){const k=c.scSummon,K=k.key;
 if(K==='hexblitz'){const n=k.rank>=5?5:k.rank>=3?3:2,hit=[t];while(hit.length<n){const last=hit[hit.length-1],nx=alive().filter(e=>!hit.includes(e)&&Math.max(Math.abs(e.x-last.x),Math.abs(e.y-last.y))<=3).sort((a,b)=>Math.max(Math.abs(a.x-last.x),Math.abs(a.y-last.y))-Math.max(Math.abs(b.x-last.x),Math.abs(b.y-last.y)))[0];if(!nx)break;hit.push(nx)}
  let dmg=spellcraftSummonDamage(k);clog(`${k.label} entlädt einen Kettenblitz (${hit.length} ${hit.length===1?'Ziel':'Ziele'}).`);for(const e of hit){if(dmg<1)break;hitEnemy(e,dmg,'blitz',{src:k.label});dmg=Math.floor(dmg/2)}return true}
 if(k.rank<4)return false;
 if((K==='sturmruf'||K==='kraftstoss')&&k.pushRound!==c.round&&t.tier!=='boss'){k.pushRound=c.round;const res=spellcraftSummonResist(t,k);if(res.resisted){clog(`${t.name} hält dem ${K==='sturmruf'?'Windstoß':'Kraftstoß'} stand (${res.txt}).`);return true}clog(`${k.label} stößt ${t.name} zurück (${res.txt}).`);spellcraftSummonPush(c,u,t,2);return true}
 if(K==='leerenblick'&&(t.veil||t.shield>0)){const res=spellcraftSummonResist(t,k);if(res.resisted){clog(`${t.name} hält die Feldstörung ab (${res.txt}).`);return true}if(t.veil){delete t.veil;clog(`${k.label} zerreißt den Schleier von ${t.name}.`)}else{t.shield=0;clog(`${k.label} löscht den Schild von ${t.name}.`)}return true}
 return false}
function spellcraftSummonPush(c,u,t,dist){for(let i=0;i<dist;i++){const dx=Math.sign(t.x-u.x),dy=Math.sign(t.y-u.y),nx=t.x+dx,ny=t.y+dy;if(!inG(nx,ny)||!gFree(nx,ny)){clog(`${t.name} prallt auf.`);hitEnemy(t,dice(1,6),'phys',{src:'Aufprall'});return}{const from=[t.x,t.y];t.x=nx;t.y=ny;if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'hostile',from,[nx,ny],t.sz||1)}}}
function spellcraftGhostSee(c){const k=c.scSummon,u=spellcraftSummonUnit(c),r=spellcraftCombatEngines().constructs.cores['008'].rules[0].radius;for(const t of alive().filter(x=>Math.max(Math.abs(x.x-u.x),Math.abs(x.y-u.y))<=r)){if(!t.scInsight?.veil){t.scInsight??={};t.scInsight.veil=true;clog(`${k.label} – ${t.name}: ${spellcraftVeilText(t)}.`)}}}
// Auras of the light and shadow elementals (radius = rank).
function spellcraftSummonAura(e,key){const c=C(),k=c?.scSummon,u=spellcraftSummonUnit(c);if(!k||k.key!==key||k.rank<3||!spellcraftSummonActive(c))return false;return Math.max(Math.abs(e.x-u.x),Math.abs(e.y-u.y))<=k.rank}
const spellcraftShadowAura=e=>spellcraftSummonAura(e,'loafluch');
function spellcraftLightAura(c){const k=c.scSummon;if(!k||k.key!=='heiligeslicht'||k.rank<3)return;const chance=[20,30,40,50][k.rank-1]??50;for(const e of alive().filter(x=>spellcraftSummonAura(x,'heiligeslicht'))){if(e.scLightTry===c.round)continue;e.scLightTry=c.round;if(rnd(100)<chance){spellcraftEnemyWrite(e,'blinded','max',2);clog(`Das Licht des Elementars blendet ${e.name} (2 Runden).`)}}}
function spellcraftSummonAct(c,cs={}){const k=c?.scSummon;if(!k||!spellcraftSummonActive(c)||!c.g)return;const u=spellcraftSummonUnit(c),[hx,hy]=c.g.h,hero={x:hx,y:hy},h=H(),mv=cs.slow?Math.max(1,Math.floor(u.movement/2)):u.movement;k.blind=cs.blind;
 if(k.key==='dornen'&&k.rank>=4&&u.hp<u.max){const n=Math.min(u.max-u.hp,Math.max(1,Math.round(3*k.pct/100)));u.hp+=n;clog(`${k.label} regeneriert ${n} LP.`)}
 if(k.key==='natur_heilung'){if(Math.max(Math.abs(u.x-hx),Math.abs(u.y-hy))>1)spellcraftSummonStep(c,u,hero,mv);if(h.hp<maxHp()){const n=Math.max(1,Math.round(dice(1,8)*k.pct/100));healHero(n);clog(`${k.label} heilt dich um ${n} LP.`)}return}
 if(k.key==='steinhaut'&&k.rank>=4&&k.guards>0&&!(c.shield>0)){k.guards--;spellcraftShieldAdd(c,Math.max(1,Math.round(5*k.pct/100)));clog(`${k.label} umgibt dich mit Stein: Schild ${Math.max(1,Math.round(5*k.pct/100))} (noch ${k.guards}).`);spellcraftLightAura(c);return}
 if(k.cmd==='follow'||k.cmd==='protect'){if(Math.max(Math.abs(u.x-hx),Math.abs(u.y-hy))>1)spellcraftSummonStep(c,u,hero,mv)}
 let t=null;if(k.cmd==='attack'){t=target()&&target().hp>0?target():alive()[0];if(t)spellcraftSummonStep(c,u,t,mv)}
 else if(k.cmd==='protect')t=alive().find(e=>dHero(e)<=1&&spellcraftAdj(u,e));
 else if(k.cmd==='hold')t=alive().find(e=>spellcraftAdj(u,e));
 if(k.key==='tiergeist')spellcraftGhostSee(c);spellcraftLightAura(c);
 if(!t||!spellcraftAdj(u,t))return;
 if(spellcraftSummonSpecial(c,u,t))return;
 if(k.key==='bear'&&k.rank>=4&&k.frenzy==null){k.frenzy=2;clog('Der Bär gerät in Raserei: 2 Angriffe pro Runde.')}
 spellcraftSummonBite(c,u,t);if(k.frenzy>0){if(t.hp>0)spellcraftSummonBite(c,u,t);k.frenzy--}}
function spellcraftSummonStep(c,u,t,steps){const k=c.scSummon;for(let i=0;i<steps;i++){if(spellcraftAdj(u,t))return;const nb=gNb(u.x,u.y).filter(([x,y])=>gFree(x,y)).sort((a,b)=>Math.max(Math.abs(a[0]-t.x),Math.abs(a[1]-t.y))-Math.max(Math.abs(b[0]-t.x),Math.abs(b[1]-t.y)));const d0=Math.max(Math.abs(u.x-t.x),Math.abs(u.y-t.y));
 if(!nb.length||Math.max(Math.abs(nb[0][0]-t.x),Math.abs(nb[0][1]-t.y))>=d0){if(k.key==='tiergeist'&&k.rank>=4){const left=steps-i,land=gNb(t.x,t.y).filter(([x,y])=>gFree(x,y)&&Math.max(Math.abs(x-u.x),Math.abs(y-u.y))<=left)[0];if(land){{const from=[u.x,u.y];u.x=land[0];u.y=land[1];if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'friendly',from,land,u.sz||1)}clog(`${k.label} gleitet durch das Hindernis.`)}}return}
 {const from=[u.x,u.y];u.x=nb[0][0];u.y=nb[0][1];if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'friendly',from,nb[0],u.sz||1)}}}
function spellcraftSummonCommand(cmd){const c=C(),k=c?.scSummon;if(!k||!SPELLCRAFT_SUMMON_CMDS[cmd]||k.cmd===cmd||!spellcraftSummonActive(c))return false;k.cmd=cmd;clog(`Befehl an ${k.label}: ${SPELLCRAFT_SUMMON_CMDS[cmd]}.`);return true}
function spellcraftSummonEnd(c,msg){const k=c?.scSummon;if(!k)return;allyRemove(c,spellcraftSummonUnit(c));delete c.scSummon;clog(msg??`${k.label} verblasst.`)}
function spellcraftSummonTick(c){const k=c?.scSummon;if(k&&--k.remaining<=0)spellcraftSummonEnd(c)}
// Webbed enemy: escape attempt at its turn (resistance like Seuchenfluch).
function spellcraftWebTurn(c,a,e){const k=c?.scSummon;if(!k){delete e.heldBy;delete e.heldKind;return}const res=spellcraftPlagueResists(e,k.rank);if(res.resisted){delete e.heldBy;delete e.heldKind;clog(`${e.name} befreit sich aus dem Netz (${res.txt}).`)}else clog(`${e.name} zappelt im Netz.`)}
// Geistergefährte: enemies next to it attack with disadvantage.
const spellcraftGhostDistracts=e=>{const c=C(),k=c?.scSummon,u=spellcraftSummonUnit(c);return !!k&&k.key==='tiergeist'&&spellcraftSummonActive(c)&&spellcraftAdj(u,e)};
/* Decision 79 (author: creatures burn too, conditions combine): summoned
   creatures take conditions like the hero from enemy hits (elite heavy blow
   stuns, Giftzahn poisons, element conditions with the hero's chances) and
   from hazard fields; burning 1d6, poison and bleeding 1d4 at their action;
   stunned or frozen lose the action, feared do not attack, blinded bite with
   disadvantage, slowed move half. Combinations as on enemies: lightning on
   wet x1.5 and stuns, earth or a heavy blow on frozen x2 and shatters, fire
   thaws frozen, wind fans the fire (+2 rounds burning).
   Self-decided: an elemental is immune to its own element's condition and the
   fire elemental to burning, the frost elemental to frozen; the
   Knochenwächter to poison, fear and plague (decision 78); the ghost takes no
   conditions from weapons; the duration counts down at the creature's action. */
const SPELLCRAFT_SUMMON_IMMUNE={todesgriff:['poisoned','feared','diseased'],funke:['burning'],frostsplitter:['frozen','wet']};
function spellcraftSummonCondImmune(k,cond){if((SPELLCRAFT_SUMMON_IMMUNE[k.key]??[]).includes(cond))return true;const el=k.original?.element;return !!el&&el!=='phys'&&ELCOND[el]?.[0]===cond}
ALLY_KINDS.summon={act:(c,a,st)=>spellcraftSummonAct(c,st),heldTurn:spellcraftWebTurn,
 targetable:(c,a)=>spellcraftSummonActive(c)&&!(c.scSummon?.key==='tiergeist'&&c.scSummon.revealed!==c.round),
 immune:(c,a,cond)=>!!c.scSummon&&spellcraftSummonCondImmune(c.scSummon,cond),
 noWeaponConditions:(c)=>c.scSummon?.key==='tiergeist',
 hurt:(c,a,n,el)=>{const K=c.scSummon?.key;if(K==='tiergeist'&&el==='phys')return Math.max(1,Math.floor(n/2));if(K==='todesgriff'&&el==='licht')return n*2;return n},
 down:c=>{delete c.scSummon}};
// Hazard fields under the creature (same exposure as hero and enemies).
// Start of the creature's action: damage over time, then whether it may act.
/* ============ Decision 68: Spellcraft outside combat (castModal) ============
   Story insights (decision 66): the DM narrates within a fixed spoiler limit.
   Arkane Analyse is resolved by the game itself (no DM, curses never shown).
   Gestaltwandlung in the story: engine world minutes, stealth and perception of
   the form as check bonuses, STR/GES as in combat; no speech, items or spells.
   A story form that is still active when a combat starts continues there with
   the combat duration of its rank (one effect, engine durations). */
const SPELLCRAFT_STORY_FAMILIES=['insight','analysis','tracking','transformation','transformationFusion','command','commandFusion','double','scene','bann'];
const SPELLCRAFT_STORY_GUARD='Enthülle nur, was in der aktuellen Szene bereits angelegt ist (anwesende Personen, Wesen, Gegenstände, Spuren, Schriften). Nie künftige Ereignisse, Pläne, Absichten, Geheimnisse der Handlung oder Wendungen, nie verdeckte Flüche. Ist das Ziel dem Helden unbekannt, gibt die Szene nichts Passendes her oder würde das Ergebnis eine noch nicht enthüllte Wendung verraten, bleibt der Zauber ohne klares Ergebnis; sag das in einem Satz. Erfinde keine Spielwerte, Beute oder Folgen.';
const SPELLCRAFT_STORY_EFFECTS={spectrum:'zeigt magische Elemente und Auren an einem Ziel direkt vor dem Helden',fatigue:'zeigt Struktur, Abnutzung und Schwachstellen eines Gegenstands, Bauwerks oder Wesens direkt vor dem Helden',vitals:'zeigt Gesundheit und Zustand eines Wesens direkt vor dem Helden',illusion:'zeigt, ob etwas direkt vor dem Helden eine Illusion oder verschleiert ist, und welcher Art',script:'entschlüsselt eine Schrift, Chiffre oder Rune, die der Held vor sich hat',microstructure:'zeigt die Feinstruktur eines Gegenstands vor dem Helden (Material, Bearbeitung, Spuren der Herstellung)',veilTrace:'zeigt Spuren von Verschleierung im Umkreis',life:'zeigt Lebewesen im Umkreis (wie viele, lebend oder untot), nicht wer sie sind',outline:'zeigt Umrisse von Wesen und Dingen im Umkreis, auch hinter Wänden',hextech:'zeigt Hextech-Geräte und Hextech-Energie im Umkreis',rift:'zeigt Sphärenrisse und Übergänge zu anderen Ebenen im Umkreis',knownLife:'ruft das Lebenszeichen einer dem Helden bekannten Person aus der Ferne: ob sie lebt und wie es ihr ungefähr geht, kein Ort',tracking:'zeigt die grobe Richtung zu einem dem Helden bekannten Ort oder einer bekannten Person, keine Entfernung und kein Weg'};
const spellcraftNow=()=>(S?.day??0)*1440+(S?.min??0);
function spellcraftStoryForm(){const f=S?.spellcraftStoryForm;return f&&spellcraftNow()<f.until?f:null}
// Decision 69 (author 19:58): combat families are castable narratively outside
// combat like a native spell (castOutside): cost paid, the DM narrates, no game values.
const SPELLCRAFT_NARRATIVE_FAMILIES=['elementShield','boost','strengthening','vitality','vitalityFusion','sensor','stasis','nullzone','reaction','infection','construct','constructFusion','summon','summonFusion','acoustic'];
function spellcraftStorySpells(){const x=S?.spellcraft?.personal,E=spellcraftCombatEngines();if(!x||!E)return[];const combat=new Set(spellcraftPersonalSpells().filter(([,e])=>SPELLCRAFT_NARRATIVE_FAMILIES.includes(e.family)).map(([k])=>k));
 return Object.entries(x).filter(([k])=>combat.has(k)).concat(Object.entries(x).filter(([,e])=>SPELLCRAFT_STORY_FAMILIES.includes(e?.family)&&(e.family!=='insight'||Object.hasOwn(E.insight?.fusions??{},e.effectId))&&(e.family!=='transformation'||e.effectId===E.transformation?.core)&&(e.family!=='transformationFusion'||Object.hasOwn(E.transformation?.fusions??{},e.effectId))&&(!['analysis','tracking'].includes(e.family)||Object.hasOwn(E.insight?.cores??{},e.effectId))&&(e.family!=='command'||e.effectId===E.imperative?.core)&&(e.family!=='commandFusion'||Object.hasOwn(E.imperative?.fusions??{},e.effectId))&&(!['double','scene'].includes(e.family)||Object.hasOwn(E.illusion?.cores??{},e.effectId))&&(e.family!=='bann'||e.effectId===E.control?.bann)))}
function spellcraftStoryLimit(e){const op=spellcraftCombatEngines().insight.fusions[e.effectId],l=op.limits[e.rank-1];return l.remote?'aus der Ferne, genau eine dem Helden bekannte Person':l.range===1?'genau ein Ziel direkt vor dem Helden':`im näheren Umkreis, höchstens ${l.subjects} Wesen oder Dinge`}
function spellcraftStoryText(e,how){const E=spellcraftCombatEngines(),effect=e.family==='tracking'?'tracking':E.insight.fusions[e.effectId].effect;
 return `${how||'Ich wirke '+e.name+'.'} [Vom Spiel bestätigt: Der Held wirkt den Spellcraft-Zauber „${e.name}“ (Rang ${['I','II','III','IV','V'][e.rank-1]}). Er ${SPELLCRAFT_STORY_EFFECTS[effect]}${e.family==='tracking'?'':'; Reichweite: '+spellcraftStoryLimit(e)}. Kosten bereits bezahlt: ${spellcraftPersonalCost(e)} Mana. SPOILER-GRENZE (verbindlich): ${SPELLCRAFT_STORY_GUARD}]`}
function spellcraftAnalysisLines(it,rank){const d=IT[it.def],out=[];
 out.push(`Material und Grundwirkung: ${d.n} (${d.k}${d.tags?.length?', '+d.tags.join(', '):''}), Qualität ${it.q??'–'}${d.desc?' – '+d.desc:''}`);
 if(rank>=2){const el=it.el||d.el;out.push(`Elemente und Affinitäten: ${el&&EL[el]?EL[el][0]:'keine Elementbindung'}${(it.aff||[]).length?' · '+it.aff.map(a=>a.k+(a.v!=null?' '+a.v:'')).join(', '):''}`)}
 if(rank>=3)out.push(`Struktur: ${d.sockN?(it.gems||[]).length+' von '+d.sockN+' Fassungen besetzt':'keine Fassungen'}${it.bonus&&(it.bonus.dmg||it.bonus.ac)?` · Verstärkung ${it.bonus.dmg?'Schaden +'+it.bonus.dmg:''}${it.bonus.dmg&&it.bonus.ac?', ':''}${it.bonus.ac?'RK +'+it.bonus.ac:''}`:''}`);
 if(rank>=4)out.push(`Verzauberungen: ${it.ench!=null&&ENCH[it.ench]?ENCH[it.ench][0]+' – '+ENCH[it.ench][2]:it.prop&&PROPS[it.prop]?PROPS[it.prop][0]:'keine'}`);
 return out}
function spellcraftStoryCast(k,how='',choice=null){if(S?.combat||U.busy||!spellcraftWorldActionAllowed())return null;if(S.spellcraftStoryVeil&&!(S.spellcraft?.personal?.[k]?.family==='double'&&choice==='veil'))delete S.spellcraftStoryVeil;const x=S?.spellcraft?.personal?.[k];if(!x||!spellcraftStorySpells().some(([id])=>id===k))return null;
 if(spellcraftStoryForm()){toast('In Tiergestalt kannst du nicht zaubern.');return null}
 const e={...x,rank:spellcraftPersonalRank(x)},cost=spellcraftPersonalCost(e),h=H();
 if(e.family==='analysis'&&!S.inv.items.some(i=>i.uid===choice))return null;
 // Decision 76 (author: eye in combat and story): the Späherauge scouts the
 // scene for the engine's minutes and range; the DM keeps the spoiler limit.
 if((e.family==='construct'||e.family==='constructFusion')&&spellcraftConstructSpec(e).base==='008'){if(h.mana<cost){toast(`Nicht genug Mana für ${e.name}: braucht ${cost}, du hast ${h.mana}.`);return null}h.mana-=cost;spellcraftCoreUse(x);
  const q=spellcraftCombatEngines().constructs.cores['008'].rules[e.rank-1],sp=spellcraftConstructSpec(e);
  return {kind:'spellcraftStory',say:how||`Ich wirke ${e.name}.`,text:`${how||'Ich wirke '+e.name+'.'} [Vom Spiel bestätigt: Der Held wirkt „${e.name}“ (Rang ${['I','II','III','IV','V'][e.rank-1]}). Ein unsichtbares ätherisches Auge löst sich von ihm, schwebt bis zu ${q.rangeMeters} Meter weit und überträgt etwa ${q.minutes} Minuten lang, was es sieht und hört; es durchdringt keine Wände und keine magischen Schleier${sp.effect==='veiledEye'?', ist selbst durch Magie verborgen':''}. Kosten bereits bezahlt: ${cost} Mana. SPOILER-GRENZE (verbindlich): Beschreibe nur, was an den erreichbaren Orten tatsächlich zu sehen ist. ${SPELLCRAFT_STORY_GUARD}]`}}
 if(e.family==='acoustic'){if(h.mana<cost)return null;h.mana-=cost;spellcraftCoreUse(x);return {kind:'free',_sbr:{kind:'cast',resource:'mana',cost},say:how||'Ich wirke '+e.name+'.',text:(how||'Ich wirke '+e.name+'.')+' [Vom Spiel bestätigt: Schallweben erzeugt ein Geräusch an einem erreichbaren Punkt, soweit Medium und Hindernisse die Ausbreitung erlauben. Nur tatsächlich hörfähige Wesen nehmen es wahr; ihre Reaktion entscheidet der DM anhand der Szene. Kein Schaden, keine Kontrolle, keine automatische Ablenkung, keine Enthüllung verborgener Personen. Mana bereits bezahlt: '+cost+'.]'}}
 if(SPELLCRAFT_NARRATIVE_FAMILIES.includes(e.family)){if(h.mana<cost){toast(`Nicht genug Mana für ${e.name}: braucht ${cost}, du hast ${h.mana}.`);return null}h.mana-=cost;
  return {kind:'free',_sbr:{kind:'cast',resource:'mana',cost},say:how||`Ich wirke ${e.name}.`,text:`${how||'Ich wirke '+e.name+'.'} [Vom Spiel bestätigt: Der Held wirkt den Spellcraft-Zauber „${e.name}“ (${spellcraftFamilyLabel(e)}, Rang ${['I','II','III','IV','V'][e.rank-1]}). Kosten bereits bezahlt: ${cost} Mana. Außerhalb des Kampfes wirkt er nur erzählerisch; erfinde keine Spielwerte oder dauerhaften Folgen. Ziehe kein weiteres Mana ab.]`}}
 if((e.family==='command'||e.family==='commandFusion')&&!spellcraftCommandList(e,true).includes(choice))return null;
 if(e.family==='double'&&!(choice==='double'||choice==='veil'&&e.rank>=spellcraftCombatEngines().illusion.veilFrom))return null;
 if((e.family==='transformation'||e.family==='transformationFusion')&&!spellcraftFormOptions(e).includes(choice)){toast('Diese Gestalt steht dir noch nicht offen.');return null}
 if(h.mana<cost){toast(`Nicht genug Mana für ${e.name}: braucht ${cost}, du hast ${h.mana}.`);return null}
 h.mana-=cost;spellcraftCoreUse(x);
 if(e.family==='command'||e.family==='commandFusion')return spellcraftStoryCommand(e,how,choice,cost);
 if(e.family==='double'||e.family==='scene')return spellcraftStoryIllusion(e,how,choice,cost);
 if(e.family==='bann'){const roll=1+rnd(20),tot=roll+H().level,dc=10+e.rank+md(rc11EffectiveStat(H(),'INT')),ok=tot<dc;
  return {kind:'spellcraftStory',say:how||`Ich wirke ${e.name}.`,text:`${how||'Ich wirke '+e.name+'.'} [Vom Spiel bestätigt: Der Held wirkt den Gezielten Bann (Rang ${['I','II','III','IV'][e.rank-1]}) gegen ein Siegel, eine Rune oder eine magische Falle in der Szene. Widerstandsprobe des Zaubers: ${tot} gegen SG ${dc} – ${ok?'der Bann gelingt':'der Zauber hält stand'}. Kosten bereits bezahlt: ${cost} Mana. VERBINDLICH: Nur gewöhnliche Schutz-, Schließ- und Fallenzauber bis zur Stärke Rang+1 (${e.rank+1} von 5) lassen sich bannen; alte, mächtige Siegel sind zu stark. Siegel, Bannkreise und Prüfungen der Haupthandlung sind immun, der Bann scheitert dort unabhängig vom Wurf. Ist nichts Passendes in der Szene, verpufft der Zauber. ${SPELLCRAFT_STORY_GUARD}]`}}
 if(e.family==='analysis'){const it=S.inv.items.find(i=>i.uid===choice);advMin(10);if(typeof spellcraftSignalLearnItem==='function')spellcraftSignalLearnItem(it,e.rank);return {kind:'analysis',item:it.uid,lines:spellcraftAnalysisLines(it,e.rank)}}
 if(e.family==='transformation'||e.family==='transformationFusion'){const T=spellcraftCombatEngines().transformation,q=T.rules[e.rank-1],effect=e.family==='transformationFusion'?T.fusions[e.effectId]:'core',p=T.profiles[choice];
  S.spellcraftStoryForm={discoveryId:k,effectId:e.effectId,effect,rank:e.rank,coreLevel:spellcraftFormLevel(e),form:choice,until:spellcraftNow()+q.worldMinutes};
  return {kind:'spellcraftStory',say:how||`Ich verwandle mich in ${SPELLCRAFT_FORM_NAMES[choice]==='Bär'?'einen Bären':SPELLCRAFT_FORM_NAMES[choice]==='Katze'?'eine Katze':'einen '+SPELLCRAFT_FORM_NAMES[choice]}.`,text:`${how||'Ich wirke '+e.name+'.'} [Vom Spiel bestätigt: Der Held wirkt „${e.name}“ und wird für etwa ${q.worldMinutes} Minuten zum ${SPELLCRAFT_FORM_NAMES[choice]}${p.flight?' (kann fliegen)':''}. Kosten bereits bezahlt: ${cost} Mana. Erzähle die Verwandlung. Erfinde keine Spielwerte oder Folgen.]`}}
 return {kind:'spellcraftStory',say:how||`Ich wirke ${e.name}.`,text:spellcraftStoryText(e,how)}}
// Decision 70, story: the game rolls the resistance like in combat (target level
// = hero level, as for enemies without a level); the DM narrates within limits.
function spellcraftStoryCommand(e,how,cmd,cost){const effect=spellcraftCommandEffect(e),roll=1+rnd(20),tot=roll+H().level,dc=spellcraftCommandDC(e),ok=tot<dc,nm=SPELLCRAFT_COMMAND_NAMES[cmd];
 const kind={alarm:` Als Wächterrune: Der Befehl liegt auf einer Rune an diesem Ort und trifft die nächste Person, die sie auslöst.`,astral:` Als Sphärenflüstern: Der Befehl erreicht eine dem Helden bekannte Person aus der Ferne.`,signal:' Als Flüsterbefehl: Umstehende bemerken das Zaubern nicht.',voice:' Mit der Stimme der Autorität gesprochen.',fear:' Als Schreckensbefehl.',instinct:' Als Instinktbefehl, auch an Tiere.',timed:''}[effect]??'';
 return {kind:'spellcraftStory',say:how||`Ich befehle: „${nm}!“`,text:`${how||'Ich wirke '+e.name+'.'} [Vom Spiel bestätigt: Der Held wirkt „${e.name}“ mit dem Befehl „${nm}“.${kind} Widerstandsprobe des Ziels: ${tot} gegen SG ${dc} – ${ok?'das Ziel gehorcht':'das Ziel widersteht'}. Kosten bereits bezahlt: ${cost} Mana. VERBINDLICH: Hauptfiguren der Handlung, Untote und willenlose Wesen sind immun; dann scheitert der Befehl unabhängig vom Wurf. Der Befehl bestimmt nur die nächste Handlung des Ziels (einen kurzen Moment), nie etwas Selbstgefährdendes oder Verbotenes. Ist kein passendes Ziel in der Szene, verpufft der Befehl. ${SPELLCRAFT_STORY_GUARD}]`}}
// Decision 71, story: the veil is a stealth check bonus of +rank for the
// engine's world minutes and ends with the hero's next spell or a combat;
// Trugzwilling and Sphärentrug are narrated with the engine's sense channels.
const SPELLCRAFT_CHANNELS={visual:'Bild',sound:'Klang',smell:'Geruch',temperature:'Temperatur',touch:'Berührung',speech:'Sprache'};
function spellcraftStoryVeil(){const v=S?.spellcraftStoryVeil;return v&&!S.combat&&spellcraftNow()<v.until?v:null}
function spellcraftStoryIllusion(e,how,choice,cost){const I=spellcraftCombatEngines().illusion,id=e.family==='double'&&choice==='veil'?'V-024':e.effectId,q=I.rules[id][e.rank-1];
 if(id==='V-024'){S.spellcraftStoryVeil={rank:e.rank,until:spellcraftNow()+q.worldMinutes};
  return {kind:'spellcraftStory',say:how||'Ich verhülle mich mit einem Schleier.',text:`${how||'Ich wirke '+e.name+'.'} [Vom Spiel bestätigt: Der Held ist für etwa ${q.worldMinutes} Minuten optisch verschleiert (Heimlichkeit +${e.rank}, in Proben bereits eingerechnet); Geräusche, Geruch und Berührung verraten ihn weiterhin. Sein nächster Zauber oder Angriff beendet den Schleier. Kosten bereits bezahlt: ${cost} Mana. Erfinde keine Spielwerte.]`}}
 const ch=q.channels.map(x=>SPELLCRAFT_CHANNELS[x]??x).join(', ');
 return {kind:'spellcraftStory',say:how||`Ich wirke ${e.name}.`,text:`${how||'Ich wirke '+e.name+'.'} [Vom Spiel bestätigt: ${id==='001'?`Ein Doppelgänger des Helden${q.decoys>1?' (zwei)':''} erscheint für etwa ${q.worldMinutes} Minuten`:`Eine Trugszene von etwa ${q.side*1.5} Metern Seitenlänge erscheint bis zu ${q.range*1.5} Meter entfernt für etwa ${q.worldMinutes>=1440?'einen Tag':q.worldMinutes+' Minuten'}`}. Sinne der Illusion: ${ch}; andere Sinne entlarven sie. Ohne materielle Wirkung: Sie kann nichts bewegen, tragen oder verletzen. Kosten bereits bezahlt: ${cost} Mana. Wer genau prüft oder sie berührt, kann sie durchschauen. ${SPELLCRAFT_STORY_GUARD}]`}}
// DM context while the hero is in animal form outside combat.
function spellcraftStoryFormDM(){const f=spellcraftStoryForm();if(!f)return'';const p=spellcraftCombatEngines()?.transformation?.profiles[f.form];if(!p)return'';const end=f.until-(S.day*1440);
 return `\n\nTIERGESTALT (vom Spiel bestätigt, verbindlich): Der Held ist als ${SPELLCRAFT_FORM_NAMES[f.form]} verwandelt, bis etwa ${String(Math.floor(end/60)%24).padStart(2,'0')}:${String(end%60).padStart(2,'0')} Uhr. Er kann nicht sprechen, keine Gegenstände benutzen und nicht zaubern${p.flight?'; er kann fliegen':''}. Heimlichkeit ${p.stealth>=0?'+':''}${p.stealth} und Wahrnehmung ${p.perception>=0?'+':''}${p.perception} sind in den Proben bereits eingerechnet; fordere passende Proben wie sonst an. Erzähle aus der Sicht des Tieres.`}
function spellcraftStoryFormBonus(skill){if(skill==='Heimlichkeit'&&spellcraftStoryVeil()&&!spellcraftStoryForm())return {k:'Schleier',v:S.spellcraftStoryVeil.rank};const p=S?.combat?null:spellcraftStoryForm()&&spellcraftFormProfile();if(!p)return null;if(skill==='Heimlichkeit')return {k:'Tiergestalt',v:p.stealth};if(skill==='Wahrnehmung')return {k:'Tiergestalt',v:p.perception};return null}
function spellcraftStorySettle(){const f=S?.spellcraftStoryForm;if(f&&spellcraftNow()>=f.until){delete S.spellcraftStoryForm;if(!S.combat)toast('Du nimmst wieder deine eigene Gestalt an.')}}
function spellcraftStoryFormToCombat(c){const f=spellcraftStoryForm();if(!f||!c)return;delete S.spellcraftStoryForm;const T=spellcraftCombatEngines().transformation;
 c.spellcraftForm={id:'sf-'+f.discoveryId+'-story',discoveryId:f.discoveryId,effectId:f.effectId,effect:f.effect,rank:f.rank,coreLevel:f.coreLevel,form:f.form,remaining:T.rules[f.rank-1].duration,armorPoints:f.effect==='armor'?T.armorBudget[f.rank-1]:0};
 clog(`Du gehst als ${SPELLCRAFT_FORM_NAMES[f.form]} in den Kampf (${c.spellcraftForm.remaining} Runden).`)}
const SPELLCRAFT_STORY_FORM_BLOCKED=new Set(['castOut','scOut','scOutPick','use','useC']);
const SPELLCRAFT_NULL_BLOCKED=new Set(['castPick','castNow','castCharge','charge','unleash','rc11PrismCast','chainCast','soundPick','personalCast','personalPick','formPick','cmdPick','illuPick','bannPick','nullPick','revealPick','reveal']);
const spellcraftFormBlocks=a=>(!!S?.combat?.scNull&&SPELLCRAFT_NULL_BLOCKED.has(a))||(!S?.combat&&!!spellcraftStoryForm()&&SPELLCRAFT_STORY_FORM_BLOCKED.has(a))||!!spellcraftForm()&&SPELLCRAFT_FORM_BLOCKED.has(a)&&!(a==='ability'&&spellcraftFormStance());
// fusion_rules.absorb: Titanengestalt (STR) absorbs up to its rank, then the
// Lebensbastion pool; applied before the element shield (damage_engine order).
function spellcraftFusionAbsorb(c,n){if(!Number.isSafeInteger(n)||n<=0)return n;let rest=n;const b=c?.spellcraftBoost,v=S.hero?.spellcraftVitality;
 if(b?.effect==='STR'&&b.remaining>0){const k=Math.min(rest,b.rank);rest-=k;if(k)clog(`Titanengestalt fängt ${k} ab.`)}
 if(v?.effect==='bastion'&&v.combatRun===c?.spellcraftRun&&v.pool>0&&rest>0){const k=Math.min(rest,v.pool);v.pool-=k;rest-=k;clog(`Lebensbastion fängt ${k} ab.`)}
 return rest}
// Bonus of an active combat strengthening on an effective attribute.
function spellcraftBoostBonus(h,k){const b=S?.combat?.spellcraftBoost;return b&&h===S.hero&&b.attribute===k&&b.remaining>0&&Number.isSafeInteger(b.bonus)?b.bonus:0}
function spellcraftBoostTick(c){const b=c?.spellcraftBoost;if(!b)return;const h=H();
 if(b.regen&&h.hp>0&&h.hp<maxHp()){const n=Math.min(b.rank,maxHp()-h.hp);h.hp+=n;clog(`Lebenskraft: +${n} LP.`)}
 if(--b.remaining<=0){delete c.spellcraftBoost;clog('Die Verstärkung klingt ab.')}}
function spellcraftShieldAbsorb(c,n,el,delivery){const s=c?.spellcraftShield,E=spellcraftCombatEngines();if(!s||!E||!Number.isSafeInteger(n)||n<=0)return n;const {discoveryId,...core}=s;
 if(!E.shield.valid(core)){delete c.spellcraftShield;return n}
 const r=E.shield.absorb(core,n,el||'phys',delivery);if(r.absorbed>0)clog(`Elementschild fängt ${r.absorbed} Schaden ab.`);
 if(r.points>0)s.points=r.points;else{delete c.spellcraftShield;clog('Der Elementschild bricht.')}return r.remaining}
function spellcraftShieldAdd(c,amount,traits){
 const traitsWritten=traits!==undefined;
 if(!amount&&!traitsWritten)return;
 spellcraftSharedCommit(c,{store:'shield'},{kind:'add',amount,traitsWritten},target=>{
  target.shield=(target.shield||0)+amount;if(traitsWritten)target.shieldTr=traits;
 });
}
function spellcraftShieldConsume(c,amount){
 if(!amount)return;
 spellcraftSharedCommit(c,{store:'shield'},{kind:'consume',amount},target=>{target.shield=Math.max(0,target.shield-amount);});
}
function spellcraftHeroStatusWrite(k,kind,value){
 const h=H(),rows=spellcraftArenaInstalled()?S.spellcraft.heroConditions:undefined;
 let meta;
 const apply=target=>{if(kind==='clear'||kind!=='set'&&value<=0)delete target.hc[k];else target.hc[k]=value;};
 if(rows!==undefined){
  if(!Array.isArray(rows))throw Error("NATIVE_HERO_CONDITION_SHAPE");
  if(rows.some(r=>r.tag?.field===k)){
   const before=structuredClone(S),next=structuredClone(before);apply(next.hero);
   spellcraftEffectPort().observeHeroCondition(before,next,k,{kind,amount:kind==='set'?value:kind==='clear'?undefined:(h.hc[k]||0)-value});
   meta=next.spellcraft.heroConditions;
  }
 }
 apply(h);if(meta!==undefined)S.spellcraft.heroConditions=meta;
}
function spellcraftHeroClearStage(){
 const rows=spellcraftArenaInstalled()?S.spellcraft.heroConditions:undefined;
 if(rows===undefined)return undefined;
 if(!Array.isArray(rows))throw Error("NATIVE_HERO_CONDITION_SHAPE");
 let next=structuredClone(S);
 for(const r of rows){
  const before=structuredClone(next);delete next.hero.hc[r.tag.field];
  spellcraftEffectPort().observeHeroCondition(before,next,r.tag.field,{kind:'clear'});
 }
 return next.spellcraft.heroConditions;
}
function spellcraftHeroClearCommit(meta){H().hc={};if(meta!==undefined)S.spellcraft.heroConditions=meta;}
function spellcraftWorldHealthStage(kind,fields,options={}){
 if(!spellcraftArenaInstalled()||S.spellcraft.worldHealth===undefined)return undefined;
 const before=structuredClone(S),next=structuredClone(before);Object.assign(next.hero,structuredClone(fields));
 spellcraftEffectPort().observeWorldHealth(before,next,{kind,...options});
 return next.spellcraft.worldHealth;
}
function spellcraftWorldHealthCommit(meta){if(meta!==undefined)S.spellcraft.worldHealth=meta;}
function spellcraftDiseaseAdd(){
 const h=H(),fields={...(!h.disease?{disCase:(h.disCase||0)+1}:{}),disease:Math.min(5,(h.disease||0)+1)};
 const meta=spellcraftWorldHealthStage('disease-add',fields);Object.assign(h,fields);spellcraftWorldHealthCommit(meta);
}
function spellcraftInjuryAdd(entry){
 const h=H(),meta=spellcraftWorldHealthStage('injury-add',{inj:[...h.inj,entry]});
 h.inj.push(entry);spellcraftWorldHealthCommit(meta);
}
// Refuse a denied delayed action while its native source is still present,
// before any cost, damage, queue shift or round counter is changed.
function spellcraftDeferredPreflight(row){
 if(!spellcraftArenaInstalled()||!row?.spellcraftOrigin)return;
 const port=globalThis.ValcrestSpellcraftNativeEffects;
 if(!port)throw Error("NATIVE_EFFECT_HOST_REQUIRED");
 port.assertDeferredContinuationAllowed(S,row.spellcraftOrigin.instanceId);
}
// Match the existing host assertCanAdvance rule: an unresolved D04 review
// must not advance native effects or time. Normal bounded revocation may tick.
function spellcraftReviewPaused(){
 return spellcraftArenaInstalled()&&Object.values(S.spellcraft.experimental??{}).some(e=>e.revocation?.paused===true);
}
function spellcraftAdvancePreflight(){
 if(spellcraftReviewPaused())throw Error('REVOCATION_PENDING');
}
// UI paths must stop before their first mutation, not at a later advMin().
function spellcraftWorldActionAllowed(){
 if(!spellcraftReviewPaused())return true;
 toast('Eine magische Wirkung wird noch geprüft. Bitte zuerst den Widerruf klären.');
 return false;
}
function spellcraftTurnPreflight(c){
 if(c&&typeof spellcraftWardRows==='function'&&spellcraftWardRows().length)spellcraftWardReconcile(c);
 if(c&&typeof spellcraftSignalReconcile==='function')spellcraftSignalReconcile(c);
 if(!spellcraftArenaInstalled()||!c)return;
 for(const store of ['persist','queue','traps'])for(const row of c[store]||[])
  if(store!=='persist'||row.left>0)spellcraftDeferredPreflight(row);
 spellcraftAdvancePreflight();
}
function spellcraftArenaCommit(c,r,action){
 if(spellcraftArenaInstalled()&&(c.spellcraftArena!==undefined||c.spellcraftArenaGuards!==undefined)){
  const port=globalThis.ValcrestSpellcraftNativeEffects;
  if(!port||c!==S.combat)throw Error("NATIVE_ARENA_HOST_REQUIRED");
  const before=structuredClone(S),candidate=structuredClone(before);
  candidate.combat.g.combat2=structuredClone(r.arena);candidate.combat.g.t=structuredClone(r.arena.terrain);
  if(action)port.observeArenaReaction(before,candidate,action);else port.observeArenaRound(before,candidate);
  // The actual native result is committed only after complete validation.
  c.spellcraftArena=candidate.combat.spellcraftArena;c.spellcraftArenaGuards=candidate.combat.spellcraftArenaGuards;
 }
 c.g.combat2=r.arena;c.g.t=r.arena.terrain;
}
function gCombat2Reaction(element,cells){const c=C(),b=globalThis.ValcrestReactionBridge;if(!c?.g?.combat2||!b)return;try{const [x,y]=c.g.h,occupied=[{x,y},...(c.g.cp?[{x:c.g.cp[0],y:c.g.cp[1]}]:[]),...c.en.filter(e=>e.hp>0).flatMap(e=>eCells(e).map(([x,y])=>({x,y})))];const action={element,cells,origin:{x,y},occupied},r=b.react(c.g.combat2,action);spellcraftArenaCommit(c,r,action);gCombat2Log(r.events);}catch(e){if(spellcraftArenaInstalled())throw e;console.warn("Combat2 reaction",e)}}
function gCombat2Log(events){const c=C(),N=globalThis.ValcrestCombatNarration;if(!c||!N||!events.length)return;const b=c.combat2Narration||{ledger:N.create(),cursor:0};const ledger=N.append(b.ledger,Number.isInteger(c.round)?events.map(e=>Number.isInteger(e?.round)?e:{...e,round:c.round}):events);const route=N.route(ledger,{after:b.cursor});c.combat2Narration={ledger:{next:ledger.next,entries:ledger.entries.slice(-128)},cursor:route.cursor};for(const l of route.local)clog(l.text);}
function gCombat2Tick(){const c=C(),b=globalThis.ValcrestReactionBridge;if(!c?.g?.combat2||!b)return;spellcraftAdvancePreflight();try{const W=globalThis.ValcrestCombatWeather,a=c.g.combat2;const r=b.tick(W?W.drift(W.apply(a,a.weather),a.weather):a);spellcraftArenaCommit(c,r,null);gCombat2Log(r.events);}catch(e){if(spellcraftArenaInstalled())throw e;console.warn("Combat2 tick",e)}}
function gCombat2Line(from,to,mode='ranged'){const c=C(),a=c?.g?.combat2,T=globalThis.ValcrestTactical;if(!a||!T)return null;const visibility={lighting:globalThis.ValcrestCombatLighting?.calculate(a,{dark:c.lighting?.dark===true}),weather:a.weather,zones:a.zones,darkvision:!Array.isArray(from)&&from?.darkvision===true};const cells=u=>Array.isArray(u)?[u]:eCells(u);let best=null;for(const [x,y] of cells(from))for(const [tx,ty] of cells(to)){if(!inG(x,y)||!inG(tx,ty)||(x===tx&&y===ty))continue;const v=T.preview({attacker:{x,y},target:{x:tx,y:ty},objects:[...a.objects,...(globalThis.ValcrestCombatHazards?.sightObjects(a)||[])],tiles:c.g.z?a.tiles.map(t=>({...t,elevation:globalThis.ValcrestElevation?.level(c.g,t.x,t.y)||0})):a.tiles,mode,visibility});if(!best||(!v.blocked&&best.blocked)||v.blocked===best.blocked&&(v.attackPenalty??99)<(best.attackPenalty??99))best=v;}return best;}
function gCover(){const[hx,hy]=C().g.h;return gNb(hx,hy).some(([a,b])=>gTer(a,b)==='deckung')}
/* One cover rule for enemy ranged attacks: with a Combat 2 arena the line-of-sight preview decides (cover, concealment, height); without an arena the legacy rule applies (cover field next to the hero). Never both. */
function gLegacyCoverActive(){const c=C();return !!(c?.g&&!c.g.combat2&&gCover())}
function gCoverPenalty(e,line){if(line)return line.attackPenalty||0;return e?.ranged&&gLegacyCoverActive()?(globalThis.ValcrestCombatBalance?.legacy?.coverAC??2):0}
function gFlankHero(e){if(dHero(e)>1)return false;return alive().filter(o=>o!==e&&!o.ranged&&dHero(o)<=1).length>0}
function gFlankFoe(t){const c=C();if(!c.g.cp||!COMP())return false;return dHero(t)<=1&&gDistP(c.g.cp[0],c.g.cp[1],t)<=1}
function gWetTick(){const c=C();for(const e of alive())if(eCells(e).some(([a,b])=>gTer(a,b)==='wasser')&&!e.cond.wet&&!e.cond.frozen){spellcraftEnemyWrite(e,"wet",'set',2)}}
function rc11DuelCounter(e,landed=false){const c=C(),h=H(),rc=globalThis.VC_RC11;if(c?.spellcraftForm)return false;if(!c||!e||e.hp<=0||h.hp<=0||U.e2in||U.hexOn||U.inProc||e.ranged||dHero(e)>1||!rc?.activeArmor(S.inv.items,'B14'))return false;const w=weaponsInBag().find(i=>!IT[i.def].tags.some(t=>t==='Fernwaffe'||t==='Feuerwaffe'));if(!w)return false;const counterScale=rc.duelistPlan({active:true,legal:true,hit:!!landed,approvedHit:!!landed},()=>Math.random());if(!counterScale)return false;const d=IT[w.def],m=M(),wc=wclass(w.def),ml=wc?mast(wc):0,sm=d.st==='fin'?Math.max(md(h.st.GES),md(rc11EffectiveStat(h,'STR'))):md(rc11EffectiveStat(h,d.st||'STR')),n=1+rnd(20),crit=Math.max(15,(ml>=5?Math.max(18,m.crit-1):m.crit)-(m.wcCrit[wc]||0)),tot=n+sm+prof()+Math.floor(ml/2)-(h.exh||0)+(e.cond?.slowed?1:0)+(m.wcHit[wc]||0)+(c.g&&gFlankFoe(e)?2:0);if(n>=crit||(n!==1&&tot>=e.ac)){const old=U.e2in,scale=counterScale,wm=m.wpn[w.uid],el=wm?.el||itemEl(w)||'phys';let dmg=dice(d.dice[0]*(n>=crit?2:1),d.dice[1])+sm+Math.ceil(ml/2)+(w.bonus?.dmg||0)+(wm?.dmg||0)+(m.wcDmg[wc]||0)+Math.floor((h.level||0)/3)+m.wdmg+(m.rage?Math.floor((1-h.hp/maxHp())*4):0)+(c.buff&&c.buff.r>0?c.buff.dmg:0);if(h.origin==='gosse'&&d.st==='fin')dmg+=dice(Math.floor((h.level+3)/6),6);dmg*=1+(m.rc11Flags?.d06WeaponPct||0)/100;if(m.rc11C24?.category==='waffe'&&m.rc11C24.uids.includes(w.uid))dmg*=1.1;dmg*=1+rc.legendaryWeaponPct(w.def,{element:el,poisoned:!!e.cond?.poisoned,targetAC:e.ac,ownAC:AC(m),range:dHero(e)})/100;if(m.elDice[el])dmg+=dice(m.elDice[el],6);U.e2in=1;try{const before=e.hp;hitEnemy(e,Math.max(1,Math.floor(dmg*scale)),el,{src:'Meisterduellant: Konter',wucht:d.tags.includes('Wucht')});gCombat2ActionHighlight(c,{kind:'weapon',name:itemName(w),element:el,target:e.name,result:e.hp<=0?'defeated':e.hp<before?'counter':'blocked',ability:'Meisterduellant: Konter'});for(const [ge,gs,gm=1] of wm?.gems||[])if(e.hp>0)hitEnemy(e,Math.max(1,Math.floor(Math.round(dice(1,gs)*gm)*scale)),ge,{src:'Meisterduellant: Juwel'});for(const [ge,gs] of m.wEl||[])if(e.hp>0)hitEnemy(e,Math.max(1,Math.floor(dice(1,gs)*scale)),ge,{src:'Meisterduellant: Echo'});}finally{U.e2in=old;}}else{gCombat2ActionHighlight(c,{kind:'weapon',name:itemName(w),element:'phys',target:e.name,result:'miss',ability:'Meisterduellant: Konter'});clog('Meisterduellant: Konter verfehlt.');}return true;}
function gOpp(e){const h=H(),m=M(),c=C();const r=1+rnd(20),tot=r+e.atk,ac=AC(m)+(c.buff&&c.buff.r>0?c.buff.ac:0);if(r!==20&&(r===1||tot<ac)){cev({k:'emiss',id:e.id});e2('acMiss',{e});if(S.inv.items.some(i=>i.placed&&IT[i.def].k==='schild'))wmShieldXP();clog(`Gelegenheitsangriff von ${e.name} – verfehlt (${tot} gegen RK ${ac}).`);rc11DuelCounter(e);return}const got=hurtHero(dice(e.dmg[0],e.dmg[1])+e.db,e.el,e,true);clog(`Gelegenheitsangriff! ${e.name} trifft dich beim Rückzug: ${got} Schaden.`)}
function rc11MoveBudget(){const c=C(),rc=globalThis.VC_RC11,b=(c?.rc11MoveBonus||0)+(typeof spellcraftMoveBonus==='function'?spellcraftMoveBonus():0);return rc?.c04MovePlan({active:rc.activeArmor(S.inv.items,'C04'),moved:!!c?.moved,used:!!c?.rc11C04Used,start:!!c?.rc11C04Start,bonus:b,wind:rc.activeArmor(S.inv.items,'B11')&&!c?.rc11B11Move,slowed:!!H().hc?.slowed}).budget??(c?.moved?0:Math.max(1,2+b-(H().hc?.slowed?1:0)));}
function gHeroMove(x,y,quiet){const c=C(),[ox,oy]=c.g.h,rc=globalThis.VC_RC11;const paths={},cost=gReach(ox,oy,rc11MoveBudget(),'hero',paths)[gk(x,y)];if(cost==null||cost<=0)return false;const extra=!!c.moved;if(extra){c.rc11C04Used=true;clog('Sanduhr: zusätzliches Bewegungsfeld.');}const p=rc?.windMovePlan({active:!extra&&rc.activeArmor(S.inv.items,'B11'),used:!!c.rc11B11Move,bonus:(c.rc11MoveBonus||0)+(c.rc11C04Start?1:0)+(typeof spellcraftMoveBonus==='function'?spellcraftMoveBonus():0),base:2-(H().hc?.slowed?1:0),distance:cost,legal:true});if(p?.consume){c.rc11B11Move=true;clog('Schleier der vier Winde: zusätzliches Bewegungsfeld.');}if(!extra){c.rc11MoveBonus=0;c.rc11C04Start=false;}c.moved=1;if(cost!=null&&cheb(ox,oy,x,y)>=2){c.rc11MovedTwo=true;if(rc?.activeArmor(S.inv.items,'A07'))c.rc11A07Ready=true;}const adj0=alive().filter(e=>!e.ranged&&dHero(e)<=1&&!e.cond.stunned&&!e.cond.frozen);c.g.h=[x,y];if(typeof spellcraftWardMove==='function'){let from=[ox,oy];for(const dest of paths[gk(x,y)]??[[x,y]]){spellcraftWardMove(c,'friendly',from,dest,1,'hero');from=dest}}for(const e of adj0)if(dHero(e)>1&&H().hp>0)gOpp(e);
 if(c.g.cp){const n=gNb(x,y).filter(([a,b])=>gFree(a,b,'cp')).sort((p,q)=>cheb(p[0],p[1],c.g.cp[0],c.g.cp[1])-cheb(q[0],q[1],c.g.cp[0],c.g.cp[1]))[0];if(n){const from=c.g.cp;c.g.cp=n;if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'friendly',from,n)}}
 if(!quiet)clog(gTer(x,y)==='wasser'?'Du watest ins Wasser – du bist nass.':`Du bewegst dich auf ein neues Feld.${adj0.length?'':''}`)}
function gBlast(x,y,src){const c=C(),L=H().level;if(c.g.combat2&&globalThis.ValcrestEnvironment?.terrain){for(const o of c.g.combat2.objects)if(o.x===x&&o.y===y&&o.objectId==='barrel'){o.state='destroyed';o.hp=0;}c.g.combat2.terrain=globalThis.ValcrestEnvironment.terrain(c.g.combat2.objects);c.g.t=c.g.combat2.terrain;if(typeof spellcraftWardReconcile==='function')spellcraftWardReconcile(c)}else delete c.g.t[gk(x,y)];const n=dice(2,6)+Math.floor(L/2);clog(`${src}: Das Fass explodiert in einem Feuerball!`);for(const e of [...c.en])if(e.hp>0&&gDistP(x,y,e)<=1)hitEnemy(e,n,'feuer',{src:'Explosion',cond:'burning'});if(cheb(c.g.h[0],c.g.h[1],x,y)<=1){const got=hurtHero(Math.ceil(n/2),'feuer');clog(`Die Druckwelle erwischt auch dich: ${got} Schaden.`)}}
function gAoeIds(t){const c=C();if(!t||t.x==null)return null;const cells=eCells(t);return new Set(c.en.filter(e=>e.hp>0&&eCells(e).some(([a,b])=>cells.some(([x,y])=>cheb(a,b,x,y)<=1))).map(e=>e.id))}
function rc11ForcedHeroMove(x,y,magical=false){const c=C(),h=H(),rc=globalThis.VC_RC11;if(!c?.g||!inG(x,y)||!gFree(x,y))return false;const resist=(rc?.movementResistance(S.inv.items,magical===true)||0)+(typeof spellcraftSteadfastPct==='function'?spellcraftSteadfastPct():0);if(resist&&Math.random()*100<resist){clog('Verschiebung widerstanden.');return false;}if(!c.rc11A11&&rc11Special('A11',1,{numeric:false})){c.rc11A11=true;clog('Phasenanker: Verschiebung verhindert.');return false;}const from=c.g.h;c.g.h=[x,y];if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'friendly',from,[x,y],1,'hero');return true;}
// Existing native force step: shared by classic Stoß and radial impulse.
function gForceStep(t,nx,ny,src,extraObstacles=false){const c=C();if(!inG(nx,ny)||!inG(nx+(t.sz||1)-1,ny+(t.sz||1)-1)){enemyApplyControlAware(t,'stunned',1);const n=dice(1,6);hitEnemy(t,n,'phys',{src:(src||'Stoß')+' gegen die Wand'});return false}const tr=gTer(nx,ny);if(tr==='deckung'){enemyApplyControlAware(t,'stunned',1);hitEnemy(t,dice(1,6),'phys',{src:(src||'Stoß')+' gegen die Deckung'});return false}if(tr==='fass'){gBlast(nx,ny,src||'Stoß');return false}if(!gFreeFor(t,nx,ny)){const n=dice(1,4);hitEnemy(t,n,'phys',{src:(src||'Stoß')+' – Zusammenprall'});return false}let fall=0;{const EV=globalThis.ValcrestElevation;if(c.g.z&&EV){const a=EV.footprint(c.g,t.x,t.y,t.sz||1),b=EV.footprint(c.g,nx,ny,t.sz||1);if(a!==b){if(a===null||b===null||b>a)return false;fall=a-b}}}{const from=[t.x,t.y];t.x=nx;t.y=ny;spellcraftWardMove(c,'hostile',from,[nx,ny],t.sz||1)}if(fall){const before=t.hp,fname='Sturz über '+fall+(fall>1?' Ebenen':' Ebene');hitEnemy(t,dice(fall,globalThis.ValcrestElevation?.FALL||6),'phys',{src:(src||'Stoß')+' – '+fname});const sev=globalThis.ValcrestCombatDMRules?.severity(before-Math.max(0,t.hp),t.max||before,t.hp);if(sev){clog(t.name+': '+sev.label+'.');gCombat2ActionHighlight(c,{kind:'fall',name:fname,element:'phys',target:t.name,result:sev.key})}if(t.hp<=0)return false}if(tr==='wasser')spellcraftEnemyWrite(t,"wet",'set',2);return true}
function gPush(t,dist,src){const c=C(),[hx,hy]=c.g.h;if(t?.scStasis){clog(`${t.name} ist in der Zeit erstarrt und rührt sich nicht.`);return}for(let i=0;i<dist;i++){const nx=t.x+Math.sign(t.x-hx),ny=t.y+Math.sign(t.y-hy);if(!gForceStep(t,nx,ny,src))return}}
/* Decision 80: Ätherischer Impuls (005). Original geometry/ranks, native collisions.
   One field in shared summon/construct concentration. Other concurrent effects
   keep their own rules; nullzone suppresses (duration continues). A moving
   enemy is tested at creation and at the start of its turns, at most once
   per round. Rang IV may move the centre as a free action, not in animal form. */
function spellcraftImpulseAnchor(c,x,y,rank,visible=true){
 if(!c?.g||!Number.isInteger(x)||!Number.isInteger(y)||!inG(x,y)||['deckung','fass'].includes(gTer(x,y))||spellcraftInNullzone({x,y}))return false;
 return !visible||(cheb(...c.g.h,x,y)<=spellcraftCombatEngines().impulse.rules(rank).range&&!gCombat2Line(c.g.h,[x,y])?.blocked);
}
function spellcraftImpulseActive(c){const f=c?.scImpulse;return !!f&&f.remaining>0&&H().hp>0&&!spellcraftInNullzone('hero')&&spellcraftImpulseAnchor(c,f.center.x,f.center.y,f.rank,false)}
function spellcraftImpulseCell(c,x,y){const f=c?.scImpulse;if(!f||cheb(f.center.x,f.center.y,x,y)>spellcraftCombatEngines().impulse.rules(f.rank).radius)return null;
 const center=f.center.x===x&&f.center.y===y,active=spellcraftImpulseActive(c)&&!spellcraftInNullzone({x,y})&&!['deckung','fass'].includes(gTer(x,y)),mode=f.mode==='pull'?'Anziehung':'Abstoßung';
 return {center,active,color:f.mode==='pull'?'#9eb8ff':'#e4b7f5',label:'Impulsfeld: '+mode+(center?' · Zentrum':'')+(active?'':' · unterdrückt')}}
function spellcraftImpulseResists(e,rank){const total=1+rnd(20)+(e.L||1)+(e.tier==='elite'?2:0),dc=10+rank+md(rc11EffectiveStat(H(),'INT'));return {resisted:total>=dc,txt:`${total} gegen SG ${dc}`}}
function spellcraftImpulseResolve(c,t){
 if(!spellcraftImpulseActive(c)||!c.en.includes(t)||t.hp<=0||t.tier==='boss'||(t.sz||1)!==1||t.cprot||t.scStasis||spellcraftInNullzone(t))return false;
 const f=c.scImpulse,E=spellcraftCombatEngines().impulse,v=E.net([f],t),budget=Math.max(Math.abs(v.x),Math.abs(v.y));
 if(!budget)return false;
 if(f.tickRound!==c.round){f.tickRound=c.round;f.ticked=[]}
 if(f.ticked.includes(t.id))return false;f.ticked.push(t.id);
 const check=spellcraftImpulseResists(t,f.rank);
 if(check.resisted){clog(`Ätherischer Impuls: ${t.name} widersteht (${check.txt}).`);return true}
 const start=[t.x,t.y];
 for(let i=0;i<budget&&t.hp>0;i++){
  if(!spellcraftImpulseActive(c)||spellcraftInNullzone(t))break;
  const n=E.net([f],t),dx=Math.sign(n.x),dy=Math.sign(n.y);if(!dx&&!dy)break;
  const nx=t.x+dx,ny=t.y+dy,blocked=(x,y)=>!gFreeFor(t,x,y);
  // Match force_engine: destination first, then diagonal side obstacles.
  if(dx&&dy&&!blocked(nx,ny)){
   const side=[[nx,t.y],[t.x,ny]].find(([x,y])=>blocked(x,y));
   if(side){gForceStep(t,...side,'Ätherischer Impuls',true);break}
  }
  if(!gForceStep(t,nx,ny,'Ätherischer Impuls',true))break;
 }
 if(t.x!==start[0]||t.y!==start[1])clog(`Ätherischer Impuls: ${t.name} wird ${f.mode==='pull'?'angezogen':'abgestoßen'} (${check.txt}).`);
 return true
}
function spellcraftImpulseCast(discoveryId,e,cost,choice){
 const c=C(),I=spellcraftCombatEngines().impulse,match=typeof choice==='string'&&/^(pull|push):(0|[1-9]\d*):(0|[1-9]\d*)$/.exec(choice);
 if(!c||!c.g||!match||e.rank<1||e.rank>4||!Number.isInteger(e.rank))return false;
 if(c.scImpulse||c.scSummon||c.scConstruct||spellcraftSignalConcentration(c)){clog('Du hältst bereits eine Konzentrationswirkung.');return false}
 const [,mode,a,b]=match,x=Number(a),y=Number(b);
 if(!spellcraftImpulseAnchor(c,x,y,e.rank)||spellcraftInNullzone('hero')){clog('Ätherischer Impuls: Das Zentrum muss in Reichweite, Sicht und auf freiem Gelände liegen.');return false}
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 const q=I.rules(e.rank);c.scImpulse={discoveryId,effectId:e.effectId,rank:e.rank,mode,center:{x,y},remaining:q.duration,tickRound:c.round,ticked:[],lastShift:null};
 clog(`Ätherischer Impuls: ${mode==='pull'?'Anziehendes':'Abstoßendes'} Feld, Radius ${q.radius}, ${q.duration} Runden.`);
 for(const t of [...c.en])spellcraftImpulseResolve(c,t);
 return true
}
function spellcraftImpulseAdjust(x,y){
 const c=C(),f=c?.scImpulse;if(!f||f.rank!==4||c.spellcraftForm||!spellcraftImpulseActive(c)||f.lastShift===c.round||cheb(f.center.x,f.center.y,x,y)!==1||!spellcraftImpulseAnchor(c,x,y,f.rank))return false;
 f.center={x,y};f.lastShift=c.round;clog('Ätherischer Impuls: Das Zentrum wandert um ein Feld.');return true
}
function spellcraftImpulseTick(c){if(c?.scImpulse&&(--c.scImpulse.remaining<=0||H().hp<=0)){delete c.scImpulse;clog('Das Impulsfeld erlischt.')}}
function gPull(t){const c=C(),[hx,hy]=c.g.h;let n=0;while(dHero(t)>1&&n<4){const dx=Math.sign(hx-t.x),dy=Math.sign(hy-t.y);if(!gFreeFor(t,t.x+dx,t.y+dy))break;{const from=[t.x,t.y];t.x+=dx;t.y+=dy;if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'hostile',from,[t.x,t.y],t.sz||1)}n++}}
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
function deepFx(m){const h=H();senchFx(m);lanzeFx(m);gasseFx(m);if(S.flags.implantat){m.ac+=1;m.init+=2;m.elPct.blitz=(m.elPct.blitz||0)+10}if(h.fruit&&FRUITS[h.fruit])addFx(m,FRUITS[h.fruit][2],FRUITS[h.fruit][0]);if(S.flags.goettersplitter){m.elPct.leere=(m.elPct.leere||0)+20;m.hp=(m.hp||0)+10}if(meta().tafel&&inPortal()){for(const e of EL11)m.elPct[e]=(m.elPct[e]||0)+10;m.checks['Arkanes Wissen']=(m.checks['Arkanes Wissen']||0)+2}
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
function mkEnemy(e){const L=clamp(Math.round(num(e.level,H().level)),1,H().level+(e.tier==='boss'?2:1));const tier=['normal','elite','boss'].includes(e.tier)?e.tier:'normal';const mult={normal:1,elite:1.6,boss:2.6}[tier];const hp=Math.round((6+L*3)*mult);
 return{id:uid(),name:String(e.name||'Gegner').slice(0,40),ranged:!!e.fernkampf,darkvision:e.darkvision===true||(e.darkvision!==false&&e.element==='schatten'),tier,el:EL[e.element]?e.element:'phys',L,hp,max:hp,ac:11+Math.floor(L/3)+(tier==='elite'?1:tier==='boss'?2:0),atk:2+Math.floor(L/3)+(tier!=='normal'?1:0),dmg:[1+Math.floor(L/6)+(tier==='boss'?1:0),(tier==='normal'?(L<3?4:6):tier==='boss'&&L<5?6:8)],db:Math.floor(L/3),role:ROLES[e.rolle]?e.rolle:autoRole(e.name,tier),boss:bossKey(e,tier),cond:{},sig:tier!=='normal'?pickSig(EL[e.element]?e.element:'phys',tier):null,phase:1,/*B1*/shield:clamp(Math.round(num(e.schild,0)),0,10+L*3),undead:!!e.untot||UNDEAD_RE.test(String(e.name||'')),construct:spellcraftEnemyConstruct(e),hearing:spellcraftEnemyHears(e),desc:String(e.desc||''),veil:e.veil&&VEILN[e.veil.type]?{type:e.veil.type,level:clamp(Math.round(num(e.veil.level,1)),1,5)}:null}}
function rc11CombatLighting(value){return {dark:value==='dark',spellPenaltyPct:value==='dark'?10:0};}
function startCombat(list,lighting=null){if(typeof spellcraftVitalitySettle==='function')spellcraftVitalitySettle();list=list.map(x=>{const k=bossKey(x,x.tier);return k?Object.assign({},x,{tier:'boss',element:x.element||BOSSDEF[k].el}):x});S.talk=null;const m=M(),h=H();const c={en:list.slice(0,5).map(mkEnemy),round:1,log:[],target:null,charging:null,queue:[],traps:[],coat:null,castEls:{},first:true,shield:0,hc:{},sw:!S.flags.secondWind,hourglass:hasRelic('stundenglas'),lastEl:null,persist:[],shieldTr:[],range:'nah'};S.combat=c;if(typeof spellcraftStoryFormToCombat==='function')spellcraftStoryFormToCombat(c);delete S.spellcraftStoryVeil;c.rc11C04Start=!!globalThis.VC_RC11?.activeArmor(S.inv.items,'C04')&&Math.random()<.1;c.lighting=rc11CombatLighting(lighting);{const id=m.rc11Flags?.b18Formula;const f=globalThis.VC_RC11?.runeFormulas.find(f=>f.id===id);if(f){if(rc11DiscoverRune(id)){clog('Runenformel entdeckt: '+f.name);}}}c.env=envFor(U.envHint);wardTick();
 for(const e of c.en){if(m.fearStart&&Math.random()<.5)spellcraftEnemyWrite(e,"feared",'set',1);if(m.poisonStart)spellcraftEnemyWrite(e,"poisoned",'set',2);if(e.sig==='seuchenatem')spellcraftHeroStatusWrite('poisoned','set',2)}
 if(m.shieldStart){const sh=rc11ShieldAmount(m.shieldStart,null);spellcraftShieldAdd(c,sh);clog(`Ein Schild von ${sh} umgibt dich.`)}
 {const rc=globalThis.VC_RC11;if(rc){const p=S.inv.items.filter(i=>i.placed&&IT[i.def]).map(i=>({uid:i.uid,def:i.def,x:i.x,y:i.y,cells:shapeOf(i).cells}));const linked=p.some(i=>i.def==='IX-D01'&&p.some(j=>j.def==='IX-B03'&&rc.adjacent(i,j)));const sh=rc.startShield(c.rc11D01,{combat:'current',adjacent:linked,roll:()=>dice(1,6)});if(sh){c.rc11D01=sh;spellcraftShieldAdd(c,sh.shield);clog('Herz der Maschine: Startschild '+sh.shield+'.')}}}
 const ini=1+rnd(20)+md(h.st.GES)+m.init;const foeIni=10+Math.max(...c.en.map(e=>Math.floor(e.L/2)));c.rc11Initiative={own:ini,enemy:foeIni};clog(`Kampfbeginn! Initiative ${ini} gegen ${foeIni}.`);
 c.en.forEach(e=>{if(e.sig)clog(`${e.name} trägt die Signatur „${ECHO[e.sig][0]}“.`)});
 {const canFar=weaponsInBag().some(w=>IT[w.def].tags.some(x=>['Fernwaffe','Feuerwaffe','Stange'].includes(x)))||S.spells.some(sp=>CORES[sp.core]&&CORES[sp.core].k==='dmg');const near=ini>=foeIni&&!canFar;gInit(c,near);if(ini>=foeIni)clog(canFar?'Du siehst sie kommen und hältst Abstand – Fernkampf und Zauber haben freie Bahn.':'Du bist schneller: Sie stehen schon fast vor dir, der erste Schlag gehört dir.')}
 c.e2={};c.hpStart=maxHp();e2('start',{});fireProcs('start');
 if(ini<foeIni&&!endCheck()){clog('Die Gegner sind schneller.');enemyTurn();if(!endCheck())heroTurnStart()}
 U.view='story'}
const C=()=>S.combat;
const cSnap=()=>{const c=C(),h=H();return{hp:h.hp,mp:h.mana,en:Object.fromEntries(c.en.map(e=>[e.id,e.hp])),pos:c.g?{h:[...c.g.h],cp:c.g.cp?[...c.g.cp]:null,e:Object.fromEntries(c.en.map(e=>[e.id,[e.x,e.y]])),t:{...c.g.t},combat2:c.g.combat2?{objects:c.g.combat2.objects.map(o=>({...o})),zones:c.g.combat2.zones.map(z=>({...z}))}:null}:null,ec:Object.fromEntries(c.en.map(e=>[e.id,Object.keys(e.cond||{}).filter(k=>e.cond[k]).join(',')])),hc:Object.keys(h.hc||{}).filter(k=>h.hc[k]).join(','),bf:c.buff&&c.buff.r>0?1:0,sh:c.shield||0}};
const cev=o=>{if(U.rec)(U.evq||(U.evq=[])).push(o)};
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
function hitEnemy(e,dmg,el,o={}){const c=C(),m=M();if(e.hp<=0)return 0;const pre={...e.cond},SR=U.e2in?null:U.e2src;sfx('hit');let x=dmg;const rc11B08=SR?.manual&&!U.e2in&&!U.hexOn&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B08');const notes=[],rc11ShieldBefore=e.shield||0;
 if(SR?.manual&&SR.kind==='weapon'&&SR.it&&IT[SR.it.def].tags.includes('Feuerwaffe')&&e.shield>0&&!c.rc11A08&&rc11Neighbors('A08').some(i=>i.uid===SR.it.uid)){const p=rc11Special('A08',1);if(p){c.rc11A08=true;const n=Math.min(e.shield,Math.round(6*p.mul));e.shield-=n;notes.push('Belagerungskern: '+n+' Schild abgebaut');}}
 // Element combinations: one rule set with allies (elementCombo).
 {const rc=elementCombo(e,el,x,{wucht:o.wucht,bonus:k=>(((m.combo||{})[k]||0)+(m.rc11Flags?.c21Combo||0))/100,stun:()=>enemyApplyControlAware(e,'stunned',1),side:()=>alive(),burn:f=>spellcraftEnemyWrite(f,'burning','max',2,{burnWrite:!!(SR?.manual&&!U.e2in)}),heal:l=>healHero(l)});x=rc.x;notes.push(...rc.notes);
  /*B6*/if(rc.spread&&SR&&SR.manual&&!U.e2in)e2('spread',{e,n:rc.spread,manual:1});
  if(rc.notes.includes('taut auf')){if(SR?.manual&&!c.rc11A13){const p=rc11Special('A13',1,{legal:rc11Neighbors('A13').some(i=>IT[i.def].k==='foliant'&&['feuer','frost'].includes(itemEl(i)))});if(p){c.rc11A13=true;spellcraftShieldAdd(c,Math.round(4*p.mul));clog('Thermischer Konverter: Schild erzeugt.');}}if(SR?.manual&&!U.e2in&&m.rc11Flags?.b18Formula==='dampf')spellcraftShieldAdd(c,3);}}
 const combo=notes.some(n=>n.startsWith('Nass + Blitz:'))?'nassblitz':notes.includes('zerschmettert')?'shatter':null;if(SR?.manual&&!U.e2in&&(combo||notes.includes('Wind facht das Feuer an')||notes.includes('taut auf')||notes.some(t=>t.startsWith('Fluch + Blut:')))&&globalThis.VC_RC11?.activeArmor(S.inv.items,'A05'))c.rc11A05Ready=true;if(SR&&SR.manual&&!U.e2in&&!U.hexOn&&globalThis.VC_RC11?.activeArmor(S.inv.items,'A01')&&(combo||notes.includes('Wind facht das Feuer an')||notes.includes('taut auf')||notes.some(t=>t.startsWith('Fluch + Blut:')))){c.rc11Charges=VC_RC11.hexCharge(c.rc11Charges,el);}if(combo==='shatter'&&!U.e2in)e2('shatter',{e,src0:SR});x*=elMult(el,e.el);if(el&&m.elPct[el])x*=1+m.elPct[el]/100;if(!U.e2in)x*=1+(globalThis.VC_RC11?.runeDamagePct(m.rc11Flags?.b18Formula,pre)||0)/100;{const pa=e2On()?e2v('pctAdd',{el}):0;if(pa)x*=1+pa/100}if(!U.e2in){let sp=0;if(e.tier!=='normal')sp+=m.pctElite||0;if(pre.slowed)sp+=m.pctSlow||0;if(pre.cursed)sp+=m.pctCursed||0;if(H().hp<maxHp()/2)sp+=m.pctLow||0;if(combo)sp+=m.pctCombo||0;sp=Math.min(20,sp);if(sp)x*=1+sp/100}if(e.cond.marked)x*=1.5;if(m.condDmg&&(Object.keys(e.cond).length||combo==='nassblitz'))x*=1+m.condDmg/100;if(m.lowHpDmg&&H().hp<maxHp()/2)x*=1+m.lowHpDmg/100;if(m.hunter&&e.tier!=='normal')x*=1.1;if(o.forb)x*=1+Math.floor((H().korr||0)/25)*.1;
 if(globalThis.VC_RC11?.armorDamageFactor&&SR&&SR.manual&&!U.e2in)x*=VC_RC11.armorDamageFactor(S.inv.items,{element:el,conditions:pre,spell:SR.kind==='spell',hp:H().hp,maxHp:maxHp()});if(SR?.manual&&!U.e2in&&!U.hexOn){const b17=rc11CreatureBonus(e).damagePct;if(b17)x*=1+b17/100;}if(e.res&&e.res[el])x*=1-e.res[el]*(1-(SR?.rc11ResIgnore||0))/100;x=Math.max(0,Math.round(x));if(e.scStasis&&x>0){notes.push('in der Zeit erstarrt');x=0}if(e.shield>0&&x>0&&!(typeof spellcraftInNullzone==='function'&&spellcraftInNullzone(e))){const ab=Math.min(e.shield,x);e.shield-=ab;x-=ab;notes.push('Schild fängt '+ab);if(e.shield<=0){notes.push('Schild zerbricht');e2('shieldBreak',{e,manual:!!(SR&&SR.manual)&&!U.e2in,el})}}const wasAlive=e.hp>0;e.hp=Math.max(0,e.hp-x);if(x>0&&e.scCommand?.cmd==='schlaf'){delete e.scCommand;clog(`${e.name} wacht auf.`)};if(SR?.manual&&!U.e2in&&!U.inProc&&['weapon','spell'].includes(SR.kind))gCombat2ActionHighlight(c,{kind:SR.kind,name:SR.src,element:el||'phys',target:e.name,result:e.hp<=0?'defeated':x<=0?'blocked':SR.crit?'critical':'hit'});if(wasAlive&&e.hp<=0&&SR?.manual&&!U.e2in&&!e.summon&&!e.rc11SoulCounted){e.rc11SoulCounted=true;const it=S.inv.items.find(i=>i.placed&&i.def==='IX-C20');if(it)it.rc11Souls=globalThis.VC_RC11.soulCharge(it.rc11Souls,{active:true,eligible:true});}if(el==='feuer'&&e.cond.chilled)spellcraftEnemyWrite(e,"chilled",'clear');if(wasAlive&&e.hp<=0){e2('kill',{e,el,pre,manual:!!(SR&&SR.manual),kind:SR&&SR.kind,grip:U.e2grip});if(m.soul)healHero(1+m.soul);if(m.killMana)H().mana=Math.min(maxMana(),H().mana+m.killMana);fireProcs('kill')}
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
function rc11EnemySpellBlocked(e,id){const c=C();if(!c||!rc11EnemySpells(e).some(s=>s.id===id))return false;if(typeof spellcraftInNullzone==='function'&&spellcraftInNullzone(e)){clog(`Nullzone: ${e.name}s Zauber erstickt.`);return true}if(typeof spellcraftCounter==='function'&&spellcraftCounter(e,rc11EnemySpells(e).find(s=>s.id===id).name))return true;if(!c.rc11NullWard)return false;c.rc11NullWard=false;clog('Leerenartefakt: gegnerischer Zauber neutralisiert.');return true;}
function rc11ChronometricOptions(){const c=C(),h=H(),rc=globalThis.VC_RC11;if(!c||!rc?.activeArmor(S.inv.items,'A24')||c.rc11SpecialA24)return {positive:[],negative:[]};return {positive:[{key:'buff',turns:c.buff?.r},{key:'halve',turns:c.halve}].filter(p=>rc.chronometricPlan({positive:p,active:true})),negative:['burning','poisoned','bleeding'].map(key=>({key,turns:h.hc?.[key]})).filter(n=>rc.chronometricPlan({negative:n,active:true}))};}
function rc11ChronometricAction(pk,nk){const c=C(),h=H(),rc=globalThis.VC_RC11,o=rc11ChronometricOptions();if(!c||!rc||pk&&!o.positive.some(p=>p.key===pk)||nk&&!o.negative.some(n=>n.key===nk))return false;const plan=rc.chronometricPlan({active:rc.activeArmor(S.inv.items,'A24'),used:!!c.rc11SpecialA24,positive:o.positive.find(p=>p.key===pk),negative:o.negative.find(n=>n.key===nk)});if(!plan||!rc11Special('A24',plan.cost,{numeric:false}))return false;if(plan.extend){if(plan.extend.key==='buff')c.buff.r=plan.extend.turns;else c.halve=plan.extend.turns;}if(plan.shorten){if(plan.shorten.turns)spellcraftHeroStatusWrite(plan.shorten.key,'shorten',plan.shorten.turns);else spellcraftHeroStatusWrite(plan.shorten.key,'clear');}clog('Chronometrischer Kondensator: Zustandsdauer verändert.');return true;}
function rc11DischargeAction(){const c=C(),e=target(),rc=globalThis.VC_RC11;if(!c||!e||!rc?.activeArmor(S.inv.items,'A01'))return false;const p=rc.dischargePlan(c.rc11Charges,{legal:e.hp>0,resistance:0},xs=>pick(xs),()=>1);if(!p)return false;const res=clamp(e.res?.[p.element]||0,0,100);c.rc11Charges=p.remaining;if(Math.random()*100<res||!enemyControlAllowed(e,p.condition)){clog('Akkumulator: '+e.name+' widersteht der Entladung.');return true;}spellcraftEnemyWrite(e,p.condition,'max',['stunned','frozen'].includes(p.condition)?1:condDur(),{burnWrite:p.condition==='burning'});clog('Akkumulator: '+e.name+' – '+COND[p.condition]+'.');return true}
function rc11ShieldAmount(n,el){const rc=globalThis.VC_RC11,items=S.inv.items;let pct=0;if(rc?.activeArmor(items,'B02'))pct+=20+Math.min(20,5*rc11Neighbors('B02').filter(i=>IT[i.def].k==='schild'||(IT[i.def].tags||[]).includes('Defensiv')).length);if(el==='arkan'&&rc?.activeArmor(items,'B04'))pct+=25;if(el==='erde'&&rc?.activeArmor(items,'B09'))pct+=Math.min(20,10*rc11Neighbors('B09').filter(i=>IT[i.def].k==='foliant'&&itemEl(i)==='erde').length);return pct?Math.round(n*(1+pct/100)):n}
function healHero(n){const h=H();if(globalThis.VC_RC11?.armorHealing)n=VC_RC11.armorHealing(S.inv.items,n);const flags=M().rc11Flags||{};const rcHeal=(flags.d02Heal||0)+(flags.b18Formula==='leben'?20:0);if(rcHeal&&n>0)n=Math.round(n*(1+rcHeal/100));if((h.korr||0)>=50)n=Math.ceil(n*.8);const c=C(),mx=maxHp(),over=Math.max(0,h.hp+n-mx);h.hp=Math.min(mx,h.hp+n);if(c&&h.hp>0&&over>=2&&!c.rc11A09){const sh=Math.min(6,Math.floor(over/2)),p=rc11Special('A09',1,{legal:sh>0});if(p){c.rc11A09=true;spellcraftShieldAdd(c,Math.min(6,Math.round(sh*p.mul)));clog('Hextech-Herz: Schild erzeugt.');}}}
function addKorr(n){const h=H(),o=h.korr||0;h.korr=clamp(o+n,0,100);for(const t of[25,50,75,100])if(o<t&&h.korr>=t){const msg={25:'Die verbotene Magie hinterlässt Spuren: Fremde spüren Kälte in deiner Nähe.',50:'Dunkle Adern zeichnen sich unter deiner Haut ab. Heilung wirkt schwächer.',75:'Stimmen flüstern in deinen Träumen. Die Kirche würde dich jagen, wüsste sie davon.',100:'Du bist verderbt. Die Tiefe kennt deinen Namen.'}[t];S.log.push({who:'sys',text:'Korruption '+t+': '+msg,relic:1});toast('Korruption '+t)}}
function hurtHero(n,el,src,direct=false){sfx('hurt');cev({k:'hurt',el:el||'phys',src:src&&src.id});const h=H(),m=M(),c=C();if(el&&m.resist.includes(el))n=Math.ceil(n/2);{const k=el||'phys',extra=globalThis.VC_RC11?.armorContext(S.inv.items,{hp:h.hp,maxHp:maxHp()}).elRes[k]||0;const memory=c&&k==='phys'&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B22')?3*(c.rc11B22Memory||0):0;const res=(m.elRes[k]||0)+extra+memory;if(res)n=Math.ceil(n*(1-Math.max(0,Math.min(100,res))/100));}n=e2('hurt',{n,el,phys:!el||el==='phys',src}).n;if(c&&el==='blitz'&&n>0&&!c.rc11A12&&globalThis.VC_RC11?.activeArmor(S.inv.items,'A12')){c.rc11A12=true;n=Math.max(0,n-4);clog('Hextech: Blitzschaden reduziert.')}if(c&&src?.ranged&&direct&&c.en.includes(src)&&!U.e2in&&!U.hexOn&&(!el||el==='phys')&&n>0){const p=rc11SpecialPlan('A10',5,{once:false,numeric:false});if(p&&Math.random()<.02){rc11CommitHexCost(p);clog('Reaktiver Plattenpanzer: Fernkampftreffer negiert.');return 0;}}const _hb=h.hp,rc11BeforeShield=c?.shield||0;if(c&&src&&direct&&c.en.includes(src)&&!U.e2in&&!U.hexOn&&n>0&&!src.ranged&&c.g&&dHero(src)<=1&&globalThis.VC_RC11?.shadowMeleeNegation(S.inv.items,{eligible:true,b21Negate:!!m.rc11Flags?.b21Negate},()=>Math.random())){clog('Schattenrüstung: Nahkampftreffer negiert.');return 0;}if(c&&typeof spellcraftFusionAbsorb==='function')n=spellcraftFusionAbsorb(c,n);if(c&&c.spellcraftShield)n=spellcraftShieldAbsorb(c,n,el,src&&!src.ranged?'melee':'projectile');if(c&&c.spellcraftForm&&typeof spellcraftFormAbsorb==='function')n=spellcraftFormAbsorb(c,n);if(c&&c.shield>0){const tr=c.shieldTr||[],mag=el&&el!=='phys',dbl=mag&&tr.includes('refl_mag');const a=Math.min(c.shield*(dbl?2:1),n);spellcraftShieldConsume(c,dbl?Math.ceil(a/2):a);n-=a;if(a)clog(`Dein Schild fängt ${a} Schaden ab.`);if(src&&src.hp>0){if(a&&((!mag&&tr.includes('refl_phys'))||dbl)){const rf=Math.ceil(a*.5);src.hp=Math.max(0,src.hp-rf);gCombat2ArtifactHighlight(c,'Magischer Schild','reflect',src.name,el||'phys');if(src.hp<=0)gCombat2ArtifactHighlight(c,'Magischer Schild','defeated',src.name,el||'phys','Reflexion');clog(`Reflexion: ${rf} Schaden zurück auf ${src.name}.${src.hp<=0?' '+src.name+' fällt!':''}`)}if(tr.includes('dornen')&&src.hp>0){const d2=dice(1,4);src.hp=Math.max(0,src.hp-d2);gCombat2ArtifactHighlight(c,'Dornenschild',src.hp<=0?'defeated':'counter',src.name,'phys','Dornen');clog(`Dornen: ${src.name} erleidet ${d2}.${src.hp<=0?' '+src.name+' fällt!':''}`)}}}if(c&&src&&direct&&c.en.includes(src)&&EL11.includes(el)&&rc11BeforeShield>(c.shield||0)&&n===0&&!U.e2in&&!U.hexOn&&globalThis.VC_RC11?.activeArmor(S.inv.items,'C05')&&h.mana<maxMana()&&Math.random()<.1){h.mana=Math.min(maxMana(),h.mana+1);clog('Flasche der unendlichen Leere: +1 Mana.');}if(c&&src&&direct&&c.en.includes(src)&&(!el||el==='phys')&&rc11BeforeShield>(c.shield||0)&&n===0&&!U.e2in){const it=S.inv.items.find(i=>i.placed&&i.def==='IX-F09');if(it){const st=rc11WeaponState(it);st.charge=Math.min(Math.min(10,5+(globalThis.VC_RC11?.activeArmor(S.inv.items,'B22')?(c.rc11B22Memory||0):0)),(st.charge||0)+1);}}if(c&&src&&rc11BeforeShield>0&&c.shield===0&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B02')&&Math.random()<.15){for(const e of c.en.filter(e=>e.hp>0&&dHero(e)<=1))e2x(e,dice(1,6),'licht','Bastion');}if(c?.g&&globalThis.VC_RC11?.ownShieldNova({before:rc11BeforeShield,after:c.shield,enemy:!!src&&c.en.includes(src),active:VC_RC11.activeArmor(S.inv.items,'B04'),recursive:!!(U.e2in||U.hexOn),targets:c.en.filter(f=>f.hp>0&&dHero(f)<=1).length},()=>Math.random())){const old=U.e2in;U.e2in=1;try{for(const f of c.en.filter(f=>f.hp>0&&dHero(f)<=1)){const before=f.hp;hitEnemy(f,dice(1,6),'arkan',{src:'Aegis-Nova'});if(f.hp<before)gCombat2ArtifactHighlight(c,'Aegis-Nova',f.hp<=0?'defeated':'nova',f.name,'arkan');if(f.hp>0){const [hx,hy]=c.g.h,nx=f.x+Math.sign(f.x-hx),ny=f.y+Math.sign(f.y-hy);if(inG(nx,ny)&&gFreeFor(f,nx,ny)){f.x=nx;f.y=ny;if(gTer(nx,ny)==='wasser')spellcraftEnemyWrite(f,"wet",'set',2);}}}}finally{U.e2in=old;}}if(c&&src&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B24')&&!c.rc11B24&&h.mana>=3&&n>=maxHp()*.3){c.rc11B24=true;h.mana-=3;n=Math.ceil(n/2);gCombat2ArtifactHighlight(c,'Ungelebter Augenblick','absorb','Held',el||'phys');clog('Ungelebter Augenblick: Schaden halbiert (3 Mana).')}h.hp-=n;if(n>=maxHp()*.35&&h.hp>0)maybeInjure(.35);
 /*B2*/if(c&&n>0&&_hb-h.hp>0)concRoll(c,n,h,m);
 if(c&&src&&c.en.includes(src)&&direct&&!U.e2in&&src.hp>0&&h.hp>0&&c.g&&!src.ranged&&dHero(src)<=1&&n>0){const rc=globalThis.VC_RC11,items=S.inv.items;if(rc?.activeArmor(items,'B06')&&Math.random()<.2)spellcraftEnemyWrite(src,"burning",'max',2);if(rc?.activeArmor(items,'B07')&&Math.random()<.15)spellcraftEnemyWrite(src,"wet",'max',2);if(_hb-h.hp>0&&rc?.activeArmor(items,'B13')&&Math.random()<.2)spellcraftEnemyWrite(src,"bleeding",'max',2);}if(c&&src&&direct&&c.en.includes(src)&&!U.e2in&&!U.hexOn&&_hb-h.hp>0&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B22'))c.rc11B22Memory=Math.min(5,(c.rc11B22Memory||0)+1);if(c&&src&&c.en.includes(src)&&direct&&!U.e2in&&!U.hexOn&&h.hp>0&&_hb-h.hp>0&&(!el||el==='phys')&&!c.rc11A10&&globalThis.VC_RC11?.activeArmor(S.inv.items,'A10')&&rc11Neighbors('A10').some(i=>IT[i.def].k==='ruestung')){c.rc11A10=true;spellcraftShieldAdd(c,4);}if(c&&src&&c.en.includes(src)&&_hb-h.hp>0&&!c.rc11B12Loss&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B12')){c.rc11B12Loss=true;if(h.hp>0&&Math.random()<.15){const k=NEGC.find(k=>h.hc[k]>0);if(k)heroCleanse(k,{src:'Morgenröte'});}}if(c&&src&&c.en.includes(src)&&direct&&!U.e2in&&_hb-h.hp>=8&&h.hp>0&&!c.rc11A19&&globalThis.VC_RC11?.activeArmor(S.inv.items,'A19')){c.rc11A19=true;h.mana=Math.min(maxMana(),h.mana+2);clog('Blutdruckgenerator: bis zu 2 Mana zurück.');}e2('hurtAfter',{n,before:_hb,src,loss:Math.max(0,_hb-h.hp)});if(h.hp<=0)e2('lethal',{});
 const rc11Lethal=h.hp<=0;if(rc11Lethal&&c&&src&&c.en.includes(src)&&!U.e2in){const it=S.inv.items.find(i=>i.placed&&i.def==='IX-C19');const p=globalThis.VC_RC11?.lethalArtifactPlan({active:!!it,charged:!!it&&!it.rc11Spent,used:!!c.rc11C19,lethal:true,enemy:true});if(p){it.rc11Spent=true;c.rc11C19=true;h.hp=1;gCombat2ArtifactHighlight(c,itemName(it),'rescue');clog('Lebensartefakt: tödlichen Treffer überlebt.');}}if(h.hp<=0&&hasRelic('phoenix')&&!S.flags.phoenix){S.flags.phoenix=1;h.hp=1;gCombat2ArtifactHighlight(c,'Phönixfeder','rescue','Held','feuer');clog('Die Phönixfeder glüht auf: Du stehst mit 1 LP wieder auf!')}
 if(!rc11Lethal&&direct&&c?.g&&src&&c.en.includes(src)&&_hb-h.hp>0&&h.hp>0&&!U.e2in&&!U.hexOn&&!U.inProc){rc11DuelCounter(src,true);if(globalThis.VC_RC11?.activeArmor(S.inv.items,'A12')){const targets=c.en.filter(f=>f.hp>0&&dHero(f)<=1);if(targets.length&&Math.random()<.10){const old=U.e2in;U.e2in=1;try{for(const f of targets)hitEnemy(f,dice(1,4),'blitz',{src:'Hextech: Blitzreaktion'});}finally{U.e2in=old;}}}}
 return n}

function weaponsInBag(){return S.inv.items.filter(i=>i.placed&&IT[i.def].k==='waffe')}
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
function attack(it,o={}){if(typeof spellcraftVeilBreak==='function')spellcraftVeilBreak();const c0=C();if(c0&&c0.g&&!c0._aoe&&(o.all||IT[it.def].area)){c0._aoe=gAoeIds(target());try{return attack0(it,o)}finally{c0._aoe=null}}return attack0(it,o)}
function rc11WeaponState(it){const c=C();if(!c)return {};c.rc11Weapons=c.rc11Weapons||{};return c.rc11Weapons[it.uid]||(c.rc11Weapons[it.uid]={charge:it.def==='IX-F11'&&rc11AdjTo(it).some(i=>i.def==='IX-B03')?1:0});}
function rc11StaffDiscover(el){if(!EL[el]||el==='phys')return;for(const it of S.inv.items.filter(i=>i.placed&&i.def==='IX-F06')){it.rc11Elements=[...new Set([...(it.rc11Elements||[]),el])];}}
function rc11WeaponHit(it,t,pre,loss,crit,manual){const rc=globalThis.VC_RC11,c=C();if(!rc||!c||!manual||!/^IX-F/.test(it.def))return;const state=rc11WeaponState(it),p=rc.legendaryHitPlan(it.def,state,{manual,hit:true,target:t.id,poisoned:!!pre.poisoned,bleeding:!!pre.bleeding,crit,loss,killed:t.hp<=0,eligible:!t.summon&&!t.rc11AxeCounted,approached:t.apR===c.round-1,coil:rc11Neighbors('A06').some(i=>i.uid===it.uid),heart:rc11Neighbors('D01').some(i=>i.uid===it.uid),chrono:rc11Neighbors('B24').some(i=>i.uid===it.uid)});if(!p)return;if(it.def==='IX-F08'&&t.hp<=0)t.rc11AxeCounted=true;Object.assign(state,{charge:p.charge,target:p.target||state.target});if(t.hp>0){if(p.extendPoison&&t.cond.poisoned)spellcraftEnemyWrite(t,"poisoned",'extend',1);if(p.condition&&!t.cprot)spellcraftEnemyWrite(t,p.condition,'set',1);if(p.fear){spellcraftEnemyWrite(t,"feared",'max',2);t.rc11OathFear=1;if(c.g)gPush(t,2,itemName(it));clog(t.name+' weicht vor dem Eidbrecher zurück.');}for(const q of p.extra)if(t.hp>0)e2x(t,dice(...q.dice),q.element,itemName(it));}if(p.splash)for(const e of alive().filter(e=>e!==t&&eCells(e).some(([x,y])=>eCells(t).some(([a,b])=>cheb(x,y,a,b)<=1))))e2x(e,dice(...p.splash.dice),p.splash.element,itemName(it));if(p.echo&&t.hp>0){c.rc11Echoes=c.rc11Echoes||[];c.rc11Echoes.push({id:t.id,n:p.echo});if(it.def==='IX-F10'&&rc11AdjTo(it).some(i=>i.def==='IX-A24')&&Math.random()<.1){const k=['poisoned','bleeding','burning','slowed','chilled','blinded','feared','marked','cursed','wet'].find(k=>t.cond[k]>0);if(k){spellcraftEnemyWrite(t,k,'extend',1);clog('Chronometrischer Kondensator: '+COND[k]+' hält eine Runde länger.');}}}}
function attack0(it,o={}){const c=C(),h=H(),m=M(),w=IT[it.def],t=target();if(!t)return;
 const smod=w.st==='fin'?Math.max(md(h.st.GES),md(rc11EffectiveStat(h,'STR'))):md(rc11EffectiveStat(h,w.st));
 const am=w.ammo?m.ammo[it.uid]:null;if(w.ammo&&!am){clog(`${itemName(it)}: keine Munition daneben im Rucksack!`);return false}
 const rng=IT[it.def].tags.some(x=>x==='Fernwaffe'||x==='Feuerwaffe');const reach=IT[it.def].tags.includes('Stange')?2:1;if(!rng&&!o.all&&dHero(t)>reach){clog(`${t.name} ist ${dHero(t)} Felder entfernt – zu weit für ${itemName(it)}. Beweg dich heran (Feld antippen) oder nutze Fernkampf oder Zauber.`);return false}
 const line=rng&&!o.all&&!w.area?gCombat2Line(c.g?.h,t):null;if(line?.blocked){clog('Der Schussweg ist vollständig blockiert.');return false}if(t.veil&&!(typeof spellcraftInNullzone==='function'&&spellcraftInNullzone(t))&&Math.random()<.5){c.first=false;cev({k:'miss',id:t.id});clog(`Dein Angriff geht durch ${t.name} hindurch – nur ein Trugbild. (verschleiert)`);return true}
 const rc11Manual=!o.noDouble&&!U.inProc&&!U.e2in,rc11State=rc11Manual&&/^IX-F/.test(it.def)?rc11WeaponState(it):{};const rc11F11Full=rc11Manual&&it.def==='IX-F11'&&(rc11State.charge||0)>=3;if(rc11Manual)c.rc11Attacked=true;const wc=wclass(it.def),ml=wc?mast(wc):0,wasFirst=c.first;const mh=Math.floor(ml/2),mdm=Math.ceil(ml/2),crit=Math.max(15,(o.critAt||(ml>=5?Math.max(18,m.crit-1):m.crit))-(wc?(m.wcCrit[wc]||0):0));
 let adv=o.adv||(c.first&&(h.origin==='gosse'||m.ambush))||t.cond.blinded||!!t.scKneel;if(t.scKneel)delete t.scKneel;const X2=e2('pre',{kind:'weapon',it,wc,t,first:wasFirst,manual:!o.noDouble&&!U.inProc,adv:0,pct:0,dmg:0,dmgDice:0,hit:0,crit});if(X2.adv)adv=true;if(it.def==='IX-F02'&&t.cond.blinded&&rc11AdjTo(it).some(i=>i.def==='IX-B05'))X2.crit--;if(it.def==='IX-F11'&&dHero(t)>=4)X2.crit-=2;const crit2=X2.crit;if(o.hitB)X2.hit+=o.hitB;if(c.wmPS&&c.wmPS.id===t.id&&rng){X2.hit+=c.wmPS.b;c.wmPS=null}const r1=1+rnd(20),r2=1+rnd(20),n=adv?Math.max(r1,r2):r1;
 const rc11=globalThis.VC_RC11,b15=rng&&rc11?.activeArmor(S.inv.items,'B15'),master=b15&&rc11.masterShot(dHero(t),Math.max(gW(),gH()));const masterPenalty=master?(it.def==='IX-F04'&&S.inv.items.some(i=>i.placed&&i.def==='IX-B15'&&rc11.adjacent({...i,cells:shapeOf(i).cells},{...it,cells:shapeOf(it).cells}))?.15:.30):0;if(b15&&!c.en.some(e=>e.hp>0&&dHero(e)<=1))X2.hit++;if(it.def==='IX-F04'&&!c.moved)X2.hit+=2;if(it.def==='IX-F11')X2.hit+=(rc11State.charge||0);const tot=n+smod+prof()+mh-h.exh+(t.cond.slowed?1:0)+(rng?(dHero(t)>1?1:-2)+gHigh([c.g.h],eCells(t)):0)+(wc?(m.wcHit[wc]||0):0)+(gFlankFoe(t)?2:0)+X2.hit-(line?.attackPenalty||0);c.first=false;
 if((n<crit2&&(n===1||tot<(t.ac-(it.def==='IX-F01'&&rc11State.target===t.id?(rc11State.charge||0):0))))||(masterPenalty>0&&Math.random()<masterPenalty)){cev({k:'miss',id:t.id});e2('miss',{kind:'weapon',wc,it,t});c.wmLastT=t.id;if(wc&&!o.noDouble&&!U.inProc)mastXP(wc,2*(m.wcXp[wc]||1));gCombat2ActionHighlight(c,{kind:'weapon',name:itemName(it),target:t.name,result:'miss'});clog(`Du greifst ${t.name} mit ${itemName(it)} an: ${n}${sg(smod+prof()+mh-h.exh)} = ${tot} gegen RK ${t.ac} – verfehlt.`);return true}
 const isCrit=n>=crit2;if(isCrit)cev({k:'crit'});cev({k:'swing'});let dmg=dice(w.dice[0]*(isCrit?2:1),w.dice[1])+smod+mdm+it.bonus.dmg+(m.wpn[it.uid]?m.wpn[it.uid].dmg:0);if(wasFirst&&m.ambushDie)dmg+=dice(1,6);if(wc){if(!o.noDouble&&!U.inProc)mastXP(wc,2*(m.wcXp[wc]||1));dmg+=(m.wcDmg[wc]||0);if(wasFirst&&m.wcFirst[wc])dmg+=dice(m.wcFirst[wc],6)}if(h.origin==='gosse'&&(w.st==='fin'||rng))dmg+=dice(Math.floor((h.level+3)/6),6);dmg+=Math.floor(h.level/3)+m.wdmg+(m.rage?Math.floor((1-h.hp/maxHp())*4):0)+(c.buff&&c.buff.r>0?c.buff.dmg:0);if(o.extra)dmg+=dice(o.extra[0],o.extra[1]);dmg+=X2.dmg+(X2.dmgDice?dice(X2.dmgDice,6):0);if(c.retB){dmg+=c.retB;c.retB=0}if(!o.noDouble&&!U.inProc){const hr=talRank('hextechsinn');if(hr&&(it.gems||[]).length)dmg+=hr}if(o.dmgB)dmg=Math.max(1,dmg+o.dmgB);if(!o.noDouble&&!U.inProc&&X2.manual&&!rng&&dHero(t)<=1&&c.rc11A07Ready&&!c.rc11A07&&globalThis.VC_RC11?.activeArmor(S.inv.items,'A07')&&rc11Neighbors('A07').some(i=>i.uid===it.uid)){c.rc11A07=true;c.rc11A07Ready=false;dmg+=3;clog('Hextech: Schwungangriff +3 Schaden.');}if(o.advDie&&adv)dmg+=dice(o.advDie[0],o.advDie[1]);if(c.wmFin&&c.wmFin.id===t.id&&wc==='klinge'){dmg+=c.wmFin.b;c.wmFin=null}if(m.rc11Flags?.d06WeaponPct)dmg*=1+m.rc11Flags.d06WeaponPct/100;if(m.rc11C24?.category==='waffe'&&m.rc11C24.uids.includes(it.uid))dmg*=1.1;if(X2.pct)dmg*=1+X2.pct/100;if(o.multLow&&t.hp<t.max/2)dmg*=o.multLow;else if(o.mult)dmg*=o.mult;
 const el=(m.wpn[it.uid]&&m.wpn[it.uid].el)||(am&&itemEl(am))||itemEl(it)||'phys';if(globalThis.VC_RC11?.legendaryWeaponPct)dmg*=1+VC_RC11.legendaryWeaponPct(it.def,{element:o.el||el,poisoned:!!t.cond.poisoned,targetAC:t.ac,ownAC:AC(m),range:dHero(t)})/100;
 if(rc11Manual)dmg*=1+(rc11?.legendaryChargePct(it.def,rc11State.charge)||0)/100;if(rc11Manual&&am)dmg*=1+rc11AmmoPct(it,am)/100;if(rc11Manual&&it.def==='IX-F11'&&rc11AdjTo(it).some(i=>i.def==='IX-A22')&&rc11SpectrometerSpells(t).length)dmg*=1.15;if(m.elDice[el])dmg+=dice(m.elDice[el],6);if(master)dmg*=1.5;const rc11A05Pending=!rng&&X2.manual&&dHero(t)<=1&&c.rc11A05Ready&&!c.rc11A05&&rc11?.activeArmor(S.inv.items,'A05')&&rc11Neighbors('A05').some(i=>i.uid===it.uid);if(rc11A05Pending)c.rc11A05=true;if(b15&&!c.rc11B15Ammo&&X2.manual){const p={...it,cells:shapeOf(it).cells};const armor=S.inv.items.filter(i=>i.placed&&i.def==='IX-B15').map(i=>({...i,cells:shapeOf(i).cells}));const count=S.inv.items.filter(i=>i.placed&&IT[i.def].k==='munition'&&armor.some(a=>rc11.adjacent(a,{...i,cells:shapeOf(i).cells}))).length;c.rc11B15Ammo=true;dmg+=Math.min(4,count);}if(!rng&&X2.manual&&rc11?.activeArmor(S.inv.items,'B14')&&c.en.filter(e=>e.hp>0&&!e.ranged&&dHero(e)<=1).length===1&&!t.ranged&&dHero(t)<=1)dmg+=2;
 if(c.coat&&c.coat.n>0&&!o.noDouble&&!U.inProc){dmg+=dice(c.coat.d,c.coat.s);c.coat.n--}
 const coatEl=c.coat&&el==='phys'?c.coat.el:null;if(c.coat&&c.coat.n<=0)c.coat=null;
 const src=`${isCrit?'Kritisch! ':''}${itemName(it)} (${n}${sg(smod+prof()+mh-h.exh)})`;
 const area=o.all||w.area,am2=o.all?(o.allMult||.7):.6;const tg=area?alive():[t],rc11Pre={...t.cond},rc11Hp=t.hp;{const _s=U.e2src;U.e2src={kind:'weapon',rc11ResIgnore:rc11F11Full?.25:0,it,wc,crit:isCrit,adv:!!adv,manual:X2.manual,first:wasFirst,ranged:rng,ammoEl:am?itemEl(am):null,p:t.id,src:itemName(it)};U.e2h=null;try{for(const e of tg)hitEnemy(e,area?dmg*am2:dmg,o.el||coatEl||el,{wucht:w.tags.includes('Wucht'),src:(o.src?o.src+': ':'')+src})}finally{U.e2src=_s}}const H2=U.e2h;U.e2h=null;rc11WeaponHit(it,t,rc11Pre,Math.max(0,rc11Hp-t.hp),isCrit,rc11Manual);if(!rng&&!U.inProc&&typeof spellcraftLightContact==='function')spellcraftLightContact(t);if(rc11Manual)rc11LegendaryAfterHit(it,t,Math.max(0,rc11Hp-t.hp),am,rc11F11Full);if(rc11A05Pending&&t.hp>0){const old=U.e2in;U.e2in=1;try{hitEnemy(t,dice(1,6),'arkan',{src:'Arkaner Impulshandschuh'});}finally{U.e2in=old;}}if(!o.noDouble){c.wmLastT=t.id;c.wmHitT={id:t.id,r:c.round}}if(o.onHit){try{o.onHit(t,dmg,isCrit)}catch(err){console.warn('WM',err)}}
 if(t.hp>0&&!area){for(const[ge,gs,gm=1]of(m.wpn[it.uid]&&m.wpn[it.uid].gems)||[])if(t.hp>0)hitEnemy(t,Math.round(dice(1,gs)*gm),ge,{src:'Juwel'});for(const[we,ws]of m.wEl)if(t.hp>0)hitEnemy(t,dice(1,ws),we,{src:'Echo'})}
 if(!U.inProc){fireProcs('hit');if(isCrit)fireProcs('crit')}
 if(wc&&!o.noDouble&&m.wcDouble[wc]&&Math.random()<m.wcDouble[wc]&&alive().length){clog('Echo: ein zweiter Angriff!');attack(it,{...o,noDouble:true,mult:(o.mult||1)*.6})}
 if(H2&&!o.noDouble){if(H2.followOther&&H2.followOther[0].hp>0)e2x(H2.followOther[0],Math.round(dmg*H2.followOther[1]),el,'Folgeschuss');if(H2.follow&&t.hp>0){clog('Echo: Folgeangriff!');attack(it,{...o,noDouble:true,mult:(o.mult||1)*H2.follow})}else if(H2.double&&alive().length)attack(it,{...o,noDouble:true})}if(m.leech){const hb=H().hp;healHero(m.leech);e2('heal',{n:H().hp-hb,leech:1,blood:1})}if(!(e2On()&&H().echoes.includes('giftzahn'))&&m.poison&&Math.random()<.3&&t.hp>0){spellcraftEnemyWrite(t,"poisoned",'set',condDur());clog(t.name+' ist vergiftet.')}
 return true}

function spellStats(sp){const c=CORES[sp.core],f=FORMS[sp.form]||FORMS.geschoss,r=sp.runes||[],m=M();
 let mana=Math.max(1,c.m+f.m+(sp.amp||0)+m.manaCost)+r.reduce((a,id)=>a+RUNES[id][2],0);
 const trs=sp.traits||[];let d=c.dc[0]+(sp.amp||0)+m.spellDice+(['dmg','heal','shield'].includes(c.k)?Math.floor(H().level/5):0)+(trs.includes('splitter')?1:0);let x=f.x;if(trs.includes('rauch'))x*=.9;if(trs.includes('blendend'))x*=.85;if(trs.includes('sanft'))x*=1.25;if(r.includes('siphon'))x*=.85;if(r.includes('stille'))x*=.9;if(sp.el2&&c.k==='dmg'){mana+=1;if(isOpp(c.el,sp.el2))x*=1.7}
 {const sr=spellRank(sp);x*=1+.05*sr;if(sr>=3)d++;if(sr>=2)mana=Math.max(1,mana-1-(sr>=4?1:0))}
 let t=f.t;if(r.includes('weite')){if(t==='one'){t='two';x=x/f.x*.8}else if(t==='two'){t='all';x=x/f.x*.6}}
 const lim=1+Math.floor(H().level/3);const risk=Math.max(0,(sp.amp||0)-lim)*10+(r.includes('ueberladung')?10:0);
 let hpCost=r.includes('blutzoll')?mana*2:0;if(hasRelic('herz')&&c.el==='leere'){hpCost=mana;x*=2}if(hpCost)mana=0;const rc11RuneCost=globalThis.VC_RC11?.runeManaPlan(S.combat?m.rc11Flags?.b18Formula:null,C()?.rc11Perpetuum,mana,hpCost);if(rc11RuneCost)mana=rc11RuneCost.mana;const rc11VoidDiscount=S.combat&&m.rc11Flags?.d03Full&&!C()?.rc11D03Discount&&!hpCost?Math.min(2,mana):0;mana-=rc11VoidDiscount;const rc11StaffDiscount=S.combat&&!hpCost&&mana>0&&rc11StaffN()>=11&&!C()?.rc11F06Discount?1:0;mana-=rc11StaffDiscount;
 const avg=Math.round((d*(c.dc[1]+1)/2+m.spellDmg+(c.k==='heal'?m.heal:0))*x*(r.includes('spaltung')&&t==='one'?1.8:1));
 return{mana,hpCost,rc11Perpetuum:!!rc11RuneCost?.consume,rc11VoidDiscount,rc11StaffDiscount,d,s:c.dc[1],x,t,risk,maxC:r.includes('ueberladung')?5:3,avg,lim,rounds:f.rounds||0}}
function rc11ChainCost(sps){let used=!!C()?.rc11Perpetuum,voidUsed=!!C()?.rc11D03Discount;let consume=false,consumeVoid=false;const cost=sps.reduce((a,sp)=>{const st=spellStats(sp);let n=st.mana;if(st.rc11Perpetuum){if(used)n++;else{used=true;consume=true;}}if(st.rc11VoidDiscount){if(voidUsed)n+=st.rc11VoidDiscount;else{voidUsed=true;consumeVoid=true;}}return a+n;},0);return {cost,consume,consumeVoid};}
function payCost(st,sp){const h=H();if(st.hpCost){if(h.hp<=st.hpCost)return false;h.hp-=st.hpCost;if(sp&&S.combat)mgBlood(sp,st.hpCost);return true}if(h.mana<st.mana)return false;h.mana-=st.mana;if(sp&&C()&&st.rc11Perpetuum)C().rc11Perpetuum=true;if(sp&&C()&&st.rc11VoidDiscount)C().rc11D03Discount=true;if(sp&&C()&&st.rc11StaffDiscount)C().rc11F06Discount=true;return true}
function rc11StaffN(){return Math.max(0,...S.inv.items.filter(i=>i.placed&&i.def==='IX-F06').map(i=>new Set((i.rc11Elements||[]).filter(e=>EL11.includes(e))).size));}
function rc11PrismCore(sp){const co=CORES[sp.core]||{};return sp.rc11PrismEl?{...co,el:sp.rc11PrismEl,cond:undefined}:co;}
function rc11KnownElements(){return globalThis.VC_RC11?.prismElements((H().cores||[]).map(k=>CORES[k]))||[];}
function rc11PrismEligibility(sp){return globalThis.VC_RC11?.prismPlan({active:!!globalThis.VC_RC11.activeArmor(S.inv.items,'A16'),used:!!C()?.rc11SpecialA16,manual:true,element:H().rc11PrismEl,known:rc11KnownElements(),core:CORES[sp.core],secondary:!!sp.el2,form:FORMS[sp.form]?.t,traits:sp.traits||[],runes:sp.runes||[]});}
function cast(sp,charged,mult=1,queued=false){if(!queued&&typeof spellcraftVeilBreak==='function')spellcraftVeilBreak();const co=rc11PrismCore(sp),t0=C()?target():null,_s=U.e2src;U.e2src={kind:'spell',coreId:sp.core,el:co.el,manual:!queued&&!U.inProc,p:t0&&t0.id,src:sp.name,cpp:0};let r;try{r=cast_(sp,charged,mult,queued)}finally{U.e2src=_s;if(C()&&!queued&&!U.inProc)C().wmSpellR=C().round;if(C()&&!U.e2core)e2('spell',{el:co.el,sc:co.sc,core:sp.core,manual:!queued&&!U.inProc,ok:true,dmgSpell:co.k==='dmg',e:t0&&t0.hp>0?t0:null,runes:sp.runes||[],cost:(spellStats(sp)||{}).mana||0})}return r}
function cast_(sp,charged,mult=1,queued=false){const c0=C();if(c0&&c0.g&&!c0._aoe&&spellStats(sp).t==='all'){c0._aoe=gAoeIds(target());try{return cast0(sp,charged,mult,queued)}finally{c0._aoe=null}}return cast0(sp,charged,mult,queued)}
// Central combat lighting contract: absent/unvalidated lighting is neutral; B23 removes only darkness penalties.
function rc11SpellLighting(c,items){const l=c?.lighting,immune=!!globalThis.VC_RC11?.activeArmor(items,'B23');let dark=l?.dark===true;const arena=c?.g?.combat2,h=c?.g?.h,L=globalThis.ValcrestCombatLighting;if(arena&&Array.isArray(h)&&L){const field=L.calculate(arena,{dark})[h[0]+','+h[1]];if(field)dark=field.dark;}/* Combat-flagged darkness uses its configured penalty (invalid = none, RC11 contract); darkness only from the arena light map uses the Combat 2 default of 10 %. */const pct=!dark?0:l?.dark===true?(Number.isFinite(l.spellPenaltyPct)?Math.max(0,Math.min(100,l.spellPenaltyPct)):0):10;return {immune,dark,penaltyPct:immune?0:pct,factor:1-(immune?0:pct)/100};}
function cast0(sp,charged,mult=1,queued=false){sfx('spell');if(!queued&&!U.sim)spellUse(sp);const c=C(),h=H(),m=M(),co=rc11PrismCore(sp),st=spellStats(sp),r=sp.runes||[];const mark=(result,target='Held')=>gCombat2ActionHighlight(c,{kind:'spell',name:sp.name,element:co.el,target,result});
 if(!queued&&Math.random()*100<st.risk+(m.e2risk||0)){const w=rnd(4);if(w===0){const n=dice(2,6);hurtHero(n);mark('backfire');clog(`Magiepatzer! ${sp.name} schlägt zurück: ${n} Schaden.`);return}if(w===1){mark('fizzle');clog(`Magiepatzer! ${sp.name} verpufft in einem Funkenregen.`);return}if(w===2){const e=pick(alive());const n=dice(2,6);const before=e.hp;e.hp=Math.min(e.max,e.hp+n);if(e.hp>before)mark('enemyHeal',e.name);else mark('fizzle',e.name);clog(`Magiepatzer! Wilde Energie heilt ${e.name} um ${n}.`);return}mult*=2;mark('surge');clog('Wilde Magie! Der Zauber entlädt sich doppelt.')}
 if(!queued&&!U.inProc&&m.rc11Flags?.d02Pairs>=2&&Math.random()<.1){h.mana=Math.min(maxMana(),h.mana+1);clog('Waage der Gegensätze: +1 Mana.');}
 let pw=Math.pow(1.5+m.chargeMult,charged)*mult*st.x*rc11SpellLighting(c,S.inv.items).factor;if(!queued&&!U.inProc&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B23')){const p=VC_RC11.starPlan(c.rc11Stars,{element:co.el,offensive:co.k==='dmg',need:S.inv.items.some(i=>i.placed&&i.def==='IX-F06'&&rc11AdjTo(i).some(j=>j.def==='IX-B23'))?2:3});c.rc11Stars=p.state;if(p.bonus){pw*=1+p.bonus/100;clog('Sternenhimmel: +25% Zauberwirkung.');}if(p.mana){h.mana=Math.min(maxMana(),h.mana+p.mana);clog('Sternenhimmel: bis zu 3 Mana zurück.');}}if(co.k==='dmg'||co.chrono)pw*=1+((globalThis.VC_RC11?.spellDamagePct(S.inv.items,co.chrono?'chrono':co.sc,co.el)||0)+(co.chrono?globalThis.VC_RC11?.c04ChronoPct(rc11Neighbors('C04').map(i=>({uid:i.uid,kind:IT[i.def].k,school:IT[i.def].school})))||0:0))/100;if(co.k==='dmg'&&co.el==='schatten'){const soul=S.inv.items.find(i=>i.placed&&i.def==='IX-C20');if(soul)pw*=1+Math.max(0,Math.min(5,Math.trunc(Number(soul.rc11Souls)||0)))*.02;}if(co.k==='dmg'&&co.el==='arkan'&&m.rc11Flags?.b04SpellPct)pw*=1+m.rc11Flags.b04SpellPct/100;if(co.k==='dmg'&&m.rc11Flags?.d06MagicPct)pw*=1+m.rc11Flags.d06MagicPct/100;if(co.fus&&m.fusPct)pw*=1+m.fusPct/100;if(!queued&&!c.fsUsed){c.fsUsed=1;if(m.firstSpell)pw*=1+m.firstSpell/100}/*B4*/const XS=queued&&U.qSnap?Object.assign({},U.qSnap):e2('spellPre',{el:co.el,sc:co.sc,core:sp.core,dmgSpell:co.k==='dmg',t:target(),pct:0,flat:0,dice:0,cpp:0,ch:charged});const snap={pct:XS.pct,flat:XS.flat,dice:XS.dice,cpp:XS.cpp};if(XS.pct)pw*=1+XS.pct/100;if(U.e2src&&U.e2src.kind==='spell')U.e2src.cpp=XS.cpp;if(c.wmSp&&co.k==='dmg'&&!queued&&!U.inProc){XS.flat+=c.wmSp.flat;XS.dice+=c.wmSp.die;c.wmSp=null}
 {const man=!queued&&!U.inProc;const rn=c.resoEl===co.el?(c.resoN||0):0;if(r.includes('resonanz'))pw*=1+.2*Math.min(3,rn);if(man){c.resoN=c.resoEl===co.el?rn+1:1;c.resoEl=co.el}}
 c.castEls[co.el]=(c.castEls[co.el]||0)+1;
 if(!queued&&r.includes('echo'))c.queue.push({sp:clone(sp),mult:.5+m.echoPow,label:'Echo',snap});
 if(!queued&&r.includes('verzoegerung')){c.queue.push({sp:clone(sp),mult:1.3*Math.pow(1.5,charged),label:'Verzögerung',snap});mark('delayed');clog(`${sp.name} wird verzögert und löst nächste Runde aus.`);return}
 const roll=()=>dice(st.d+XS.dice,st.s)+XS.flat+m.spellDmg+Math.floor(h.level/3)+(m.elDice[co.el]?dice(m.elDice[co.el],6):0);
 if(!queued&&FORB.includes(co.sc)){addKorr(1);if(!U.inProc&&mgCorrupt(sp))return}
 let kind=co.k;if(r.includes('umkehr'))kind=kind==='heal'?'dmg':kind==='dmg'?'heal':kind;
 if(kind==='levit'){c.levR=c.round+2+Math.min(2,charged);c.range='fern';mark('levitate');clog(`${sp.name}: Du hebst vom Boden ab und schwebst außer Reichweite (${c.levR-c.round} Runden).`);return}
 if(kind==='deflect'){c.deflR=c.round+3+Math.min(2,charged);mark('deflect');clog(`${sp.name}: Ein flirrendes Kraftfeld umgibt dich und lenkt Angriffe um (${c.deflR-c.round} Runden).`);return}
 if(kind==='haste'){if(c.hasteUsed){clog(`${sp.name}: Die Zeit lässt sich in diesem Kampf kein zweites Mal dehnen.`);return}c.hasteUsed=1;c.haste=1;mark('haste');clog(`${sp.name}: Die Zeit dehnt sich, du handelst sofort noch einmal.`);return}
 if(kind==='heal'){const n=Math.round((roll()+m.heal)*pw);const hb=H().hp;healHero(n);if(!queued&&!U.inProc&&co.k==='heal'&&H().hp>hb)rc11StaffDiscover(co.el);if(!queued&&!U.inProc&&co.k==='heal'&&H().hp>hb&&H().hp<maxHp()&&globalThis.VC_RC11?.activeArmor(S.inv.items,'C09')&&Math.random()<.1){healHero(dice(1,4));clog('Naturartefakt: zusätzliche Selbstheilung.');}e2('heal',{n:H().hp-hb,over:n-(H().hp-hb),active:1,manual:!queued,el:co.el,blood:co.el==='blut'});if(H().hp>hb)mark('heal');clog(`${sp.name}: Du heilst ${n} LP.`);/*M5D*/if(CLEANSE_PILOT&&!queued&&!U.inProc&&co.k==='heal'&&HEALCL[co.el]){const L=HEALCL[co.el].filter(k=>H().hc&&H().hc[k]);const pref=S.settings&&S.settings.cleanse;const k=L.includes(pref)?pref:L[0];if(k)heroCleanse(k,{manual:true,spell:true,el:co.el,src:sp.name})}return}
 if(kind==='shield'){const n=rc11ShieldAmount(Math.round(roll()*pw),co.el);spellcraftShieldAdd(c,n,sp.traits||[]);if(n>0&&!queued&&!U.inProc)rc11StaffDiscover(co.el);if(n>0)mark('shield');clog(`${sp.name}: Ein Schild von ${n} Punkten umgibt dich.`);return}
 if(kind==='coat'){c.coat={n:1,d:st.d,s:st.s,el:co.el};mark('coat');clog(`${sp.name}: Deine Waffe glüht ${EL[co.el][0].toLowerCase()} – der nächste Treffer +${st.d}W${st.s}.`);return}
 const form=FORMS[sp.form];if(form.t==='trap'){c.traps.push({sp:clone(sp),pw});mark('trap');clog(`${sp.name} liegt als Falle bereit.`);return}
 if(form.t==='coat'){c.coat={n:1,d:st.d,s:st.s,el:co.el};clog(`${sp.name} legt sich um deine Waffe – der nächste Treffer +${st.d}W${st.s} ${EL[co.el][0]}.`);return}
 c.hpb=new Map(c.en.map(e=>[e,Math.max(0,e.hp)]));const opt={forb:FORB.includes(co.sc),cond:co.cond,bind:r.includes('bindung'),src:sp.name,tr:sp.traits||[],condBonus:(sp.traits||[]).includes('furcht')?.3:0};
 if(form.t==='persist'){c.persist=c.persist||[];const pz={sp:clone(sp),pw,left:form.rounds,mode:form.mode};c.persist.push(pz);mark('persist');clog(`${sp.name} nimmt die Gestalt ${form.mode==='all'?'eines Wirbelsturms':form.mode==='hunt'?'einer jagenden Schlange':'eines Drachen'} an und bleibt ${form.rounds} Runden.`);tickPersist(pz);return}
 const t0=target();if(!t0)return;let dealt=0;const direct=st.t==='one'||st.t==='two',reached=new Set(),spellLine=e=>c.g?.combat2?gCombat2Line(c.g.h,e,'spell'):null;const envCells=kind==='dmg'&&!direct?(st.t==='all'?alive().flatMap(e=>eCells(e)):st.t==='two'?[...eCells(t0),...eCells(alive().find(e=>e.id!==t0.id)||t0)]:eCells(t0)).map(([x,y])=>({x,y})):[];
 if(t0.veil&&st.t!=='all'&&Math.random()<.5){mark('miss',t0.name);clog(`${sp.name} trifft nur ein Trugbild von ${t0.name}. (verschleiert)`);return}
 if(st.t==='one'||st.t==='two'){
  const nat=1+rnd(20),tohit=nat+prof()+castMod()+(form.hit||0)-H().exh;const line=spellLine(t0);const adjusted=tohit-(line?.attackPenalty||0);if(line?.blocked){mark('blocked',t0.name);clog(sp.name+' – der Zauberweg ist blockiert.');return;}
  /* Ranged (non-touch) spell from at least one level above: +5 % crit chance (natural 20 crits, double damage on the primary target). */
  const spCrit=sp.form!=='beruehrung'&&nat>=21-gSpellCritRange(t0);if(spCrit)clog(sp.name+': kritischer Treffer von oben!');
  if(st.t==='one'&&adjusted<t0.ac&&!queued&&!spCrit){mark('miss',t0.name);clog(`${sp.name} verfehlt ${t0.name} (${adjusted} gegen RK ${t0.ac}).`);return}
  const allowed=e=>{const v=spellLine(e);if(v?.blocked)return false;return true;};const impact=(e,amount,options)=>{if(!allowed(e))return 0;reached.add(e);return hitEnemy(e,amount,co.el,options);};
  if(r.includes('spaltung')&&st.t==='one'){/*P2f-2*/const L=[t0,...alive().filter(e=>e!==t0)];const n=L.length>1?3:2;for(let i=0;i<n;i++){const e=L[i%L.length];if(e&&e.hp>0&&allowed(e))dealt+=impact(e,roll()*pw*.6,opt)}}
  else{dealt+=impact(t0,roll()*pw*(spCrit?2:1),opt);if(st.t==='two'){const o=alive().find(e=>e.id!==t0.id);if(o){if(allowed(o))dealt+=impact(o,roll()*pw,opt);else clog(sp.name+' – der zweite Zauberweg ist blockiert.');}}}
  if(r.includes('kette')){let k=.75;for(const e of alive().filter(e=>e.id!==t0.id).slice(0,3)){if(allowed(e))dealt+=impact(e,roll()*pw*k,{...opt,src:'Kette'});k*=.75}}
 }else if(st.t==='self'){dealt+=hitEnemy(t0,roll()*pw,co.el,opt)}else{for(const e of alive())dealt+=hitEnemy(e,roll()*pw,co.el,opt)}
 if(direct&&kind==='dmg')for(const e of reached)for(const [x,y] of eCells(e))envCells.push({x,y});if(envCells.length)gCombat2Reaction(co.el,envCells);if(!queued&&!U.inProc&&co.k==='dmg'&&dealt>0)rc11StaffDiscover(co.el);if(!queued&&!U.inProc&&kind==='dmg'&&co.k==='dmg'&&dealt>0){const e=t0.hp>0?t0:alive()[0];if(e){const p=globalThis.VC_RC11?.c02Proc(S.inv.items.filter(i=>i.placed&&IT[i.def]).map(vcRC11InventoryItem));if(p){const old=U.inProc;U.inProc=true;try{hitEnemy(e,dice(...p.dice),p.element,{src:'Prisma der gebrochenen Magie'});}finally{U.inProc=old;}}}}if(!queued&&!U.inProc&&co.k==='dmg'&&dealt>0&&globalThis.VC_RC11?.activeArmor(S.inv.items,'C03')&&Math.random()<.05){const e=t0.hp>0?t0:alive().find(e=>!direct||!spellLine(e)?.blocked);if(e&&(!direct||!spellLine(e)?.blocked)){const old=U.e2in;U.e2in=1;try{hitEnemy(e,dice(1,8),'licht',{src:'Lichtartefakt'});}finally{U.e2in=old;}}}if(r.includes('siphon')&&dealt){const loss=c.en.reduce((a,e)=>a+Math.max(0,(c.hpb.get(e)||0)-Math.max(0,e.hp)),0);const n=Math.round(loss*.3);healHero(n);clog(`Siphon: +${n} LP.`)}
 if(sp.el2&&co.k==='dmg'&&dealt){c.castEls[sp.el2]=(c.castEls[sp.el2]||0)+1;if(isOpp(co.el,sp.el2)){if(Math.random()<.25){const n=Math.max(1,Math.round(dealt*.25));hurtHero(n);clog(`Instabil! ${EL[co.el][0]} und ${EL[sp.el2][0]} reißen aneinander – ${n} Schaden schlägt auf dich zurück.`)}}else{const t1=t0.hp>0?t0:alive().find(e=>!direct||!spellLine(e)?.blocked);if(t1&&(!direct||!spellLine(t1)?.blocked))hitEnemy(t1,roll()*pw*.35,sp.el2,{src:sp.name+' ('+EL[sp.el2][0]+')',tr:sp.traits||[]})}}
 if(co.push){const hit=direct?[...reached]:st.t==='self'?[t0]:alive();for(const e of hit)if(e.hp>0&&e.x!=null)gPush(e,2,sp.name);for(const e of hit){if(e.hp>0&&e.charging&&e.tier!=='boss'){e.charging=0}}clog(`${sp.name} schleudert ${st.t==='one'?t0.name:'die Gegner'} zurück – du hast Abstand.`)}
 if(co.pull&&(!direct||reached.has(t0))){if(t0.hp>0&&t0.x!=null)gPull(t0);if(t0.hp>0){spellcraftEnemyWrite(t0,"marked",'max',2);clog(`${sp.name} reißt ${t0.name} aus dem Gleichgewicht zu dir heran (markiert).`)}}
 if(co.heavy)for(const e of alive())if((!direct||reached.has(e))&&e.cond.slowed&&e.charging&&Math.random()<.5){e.charging=0;clog(`${e.name} wird bleischwer zu Boden gedrückt – der Kraftangriff erstickt.`)}
 if(co.implode)for(const e of alive())if((!direct||reached.has(e))&&e.charging){e.charging=0;clog(`Die Implosion reißt ${e.name} aus dem Aufladen!`)}}

function tickPersist(pz){spellcraftDeferredPreflight(pz);spellcraftAdvancePreflight();if(pz.raw){const al=alive();pz.left--;if(!al.length)return;const r=pz.raw;const roll=()=>dice(r.d[0],r.d[1])+(r.b||0);if(pz.mode==='all')for(const e of al)hitEnemy(e,roll(),r.el,{src:r.name,cond:r.cond});else if(pz.mode==='hunt'){const e=al.slice().sort((a,b)=>a.hp-b.hp)[0];hitEnemy(e,roll(),r.el,{src:r.name+' jagt '+e.name})}else{const t=target()||al[0];hitEnemy(t,roll(),r.el,{src:r.name})}return}
 const co=CORES[pz.sp.core],st=spellStats(pz.sp),m=M(),al=alive();pz.left--;if(!al.length)return;const roll=()=>dice(st.d,st.s)+m.spellDmg;const fn=FORMS[pz.sp.form].n.split(' ')[0];const opt={cond:co.cond,src:pz.sp.name+' ('+fn+')',tr:pz.sp.traits||[],bind:(pz.sp.runes||[]).includes('bindung')};
 if(pz.mode==='all')for(const e of al)hitEnemy(e,roll()*pz.pw,co.el,opt);
 else if(pz.mode==='hunt'){const e=al.slice().sort((a,b)=>a.hp-b.hp)[0];hitEnemy(e,roll()*pz.pw,co.el,{...opt,src:opt.src+' jagt '+e.name})}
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
function heroCond(k,n,source=null){const m=M(),c0=C();if(k==='stunned'&&c0?.rc11B22Memory>=5&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B22')){clog('Eiserne Unsterblichkeit: Betäubung verhindert.');return false;}e2('condHero',{k});if(Math.random()*100<Math.min(100,m.condRes+(source==='illusion'&&globalThis.VC_RC11?.activeArmor(S.inv.items,'C18')?15:0)+(globalThis.VC_RC11?.armorConditionResistance(S.inv.items,k)||0)+rc11CreatureBonus(source).conditionResistance+(c0?.rc11B22Memory>=5&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B22')?10:0)+(k==='stunned'&&typeof spellcraftSteadfastPct==='function'?spellcraftSteadfastPct():0))){clog('Du widerstehst: '+COND[k]+'.');e2('condResisted',{k,hero:1});return false}{const c=C(),a=globalThis.VC_RC11,items=S.inv.items;if(c&&k==='poisoned'&&n>0&&!c.rc11A20&&a?.activeArmor(items,'A20')){c.rc11A20=true;n--;}if(c&&a?.activeArmor(items,'B24')&&n>0&&Math.random()<.1)n--;if(n<=0)return false;spellcraftHeroStatusWrite(k,'set',n);}return true}
function bestWeapon(ranged){const m=M();const ws=weaponsInBag().filter(w=>!IT[w.def].ammo||m.ammo[w.uid]);if(ranged){const r=ws.find(w=>IT[w.def].tags.includes('Feuerwaffe')||IT[w.def].tags.includes('Fernwaffe'));if(r)return r}return ws[0]||null}
function useAbility(){const c=C(),h=H(),sn=subName();if(!c||!sn||c.used)return;const id=SUBAB[sn][2],nm=SUBAB[sn][3],L=h.level;
 heroAct(()=>{const t=target(),w=bestWeapon(['kugelhagel','zielschuss','doppelschuss'].includes(id));c.used=1;clog(`Fähigkeit: ${nm}!`);if(FORBAB.includes(id))addKorr(1);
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
   case'blutopfer':h.hp=Math.max(1,h.hp-5);attack(w,{extra:[3,6],el:'blut',src:nm});break;
   case'puppenfluch':if(t){spellcraftEnemyWrite(t,"cursed",'set',3);spellcraftEnemyWrite(t,"poisoned",'set',3);hitEnemy(t,dice(2,6)+L,'schatten',{src:nm})}break;
   case'rattenflut':c.persist=c.persist||[];const rf={raw:{d:[1,6],b:Math.ceil(L/2),el:'natur',name:'Rattenflut'},left:3,mode:'all'};c.persist.push(rf);tickPersist(rf);break;
   case'gottschlag':attack(w,{extra:[3,8],el:'licht',src:nm});break;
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
   case'tiefenruf':{const n=dice(1,6);h.hp=Math.max(1,h.hp-n);clog(`Die Tiefe nimmt sich ${n} LP.`);for(const e of alive())hitEnemy(e,dice(3,10),'leere',{src:nm,cond:'madness'});break}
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
 enemyTurn();if(over()){finish();return}
 heroTurnStart();if(over()){finish();return}
 if(!play(null)){save();render()}}
function heroTurnStart(){const c=C(),h=H();spellcraftTurnPreflight(c);if(typeof spellcraftSignalTick==='function')spellcraftSignalTick(c);c.moved0=!!c.moved;for(const it of S.inv.items.filter(i=>i.placed&&['IX-F04','IX-F11'].includes(i.def))){const st=rc11WeaponState(it);st.charge=globalThis.VC_RC11.legendaryFocus(it.def,st.charge,{attacked:!!c.rc11Attacked,moved:!!c.moved});}c.rc11Attacked=false;c.round++;if(c.spellcraftShield&&--c.spellcraftShield.remaining<=0){delete c.spellcraftShield;clog('Der Elementschild erlischt.')}spellcraftBoostTick(c);if(typeof spellcraftFormTick==='function')spellcraftFormTick(c);if(typeof spellcraftSensorTick==='function')spellcraftSensorTick(c);if(typeof spellcraftIllusionTick==='function')spellcraftIllusionTick(c);if(typeof spellcraftNullTick==='function')spellcraftNullTick(c);if(typeof spellcraftReactionExpire==='function')spellcraftReactionExpire(c);spellcraftConstructTick(c);spellcraftSummonTick(c);for(const x of c.en)if(x.scRooted&&--x.scRooted<=0)delete x.scRooted;spellcraftImpulseTick(c);{const v=H().spellcraftVitality;if(v&&v.combatRun===c.spellcraftRun&&--v.remaining<=0)spellcraftVitalityEnd('duration')}c.moved=0;c.rc11MovedTwo=false;if(c.rc11SlowUntil!=null&&c.round>c.rc11SlowUntil){spellcraftHeroStatusWrite('slowed','clear');delete c.rc11SlowUntil;}if(c.counter>0)c.counter--;if(c.halve>0)c.halve--;if(c.buff&&c.buff.r>0)c.buff.r--;
 for(const k of['burning','poisoned','bleeding'])if(h.hc[k]){const n=dice(1,k==='burning'?6:4);h.hp-=n;clog(`Du leidest unter ${COND[k]}: ${n} Schaden.`);spellcraftHeroStatusWrite(k,'tick',h.hc[k]-1)}
 gCombat2Exposure();gCombat2Tick();if(h.hp<=0)return;
 {const m=M();if(m.regen&&h.hp>0){healHero(m.regen)}if(m.manaRegen)h.mana=Math.min(maxMana(),h.mana+m.manaRegen)}fireProcs('turn');e2('turn',{});
 c.persist=(c.persist||[]);for(const pz of c.persist)tickPersist(pz);c.persist=c.persist.filter(pz=>pz.left>0);
 const q=c.queue;c.queue=[];for(const x of q){clog(`${x.label}: ${x.sp.name} entfaltet sich erneut.`);U.qSnap=x.snap||{pct:0,flat:0,dice:0,cpp:0};try{cast(x.sp,0,x.mult,true)}finally{U.qSnap=null}}
 if(h.hc.stunned&&h.hp>0){spellcraftHeroStatusWrite('stunned','clear');clog('Du bist betäubt und verlierst deinen Zug.');if(!endCheck()){enemyTurn();if(!endCheck())heroTurnStart()}}}
function rc11StormTick(){const c=C();if(!c?.rc11Storm)return false;const z=c.rc11Storm;for(const e of alive().filter(e=>eCells(e).some(([x,y])=>x===z.x&&y===z.y)))e2x(e,dice(1,4),'blitz','Gewitterzone');if(--z.left<=0)delete c.rc11Storm;return true;}
function enemyTurn(){const c=C(),h=H();spellcraftTurnPreflight(c);c.spellcraftCamoUsed=false;alliesAct(c);const m=M();gEnsure();const echoes=c.rc11Echoes||[];c.rc11Echoes=[];for(const q of echoes){const e=c.en.find(e=>e.id===q.id&&e.hp>0);if(e){const n=Math.min(e.hp,q.n);e.hp-=n;clog('Zeitecho: '+n+' Schaden an '+e.name);}}compAct();wardTick();gWetTick();rc11StormTick();
 for(const e of c.en){if(e.hp<=0||h.hp<=0)continue;e._scPos=[e.x,e.y];spellcraftImpulseResolve(c,e);if(e.hp<=0)continue;if(e.scPlague&&typeof spellcraftPlagueTurn==='function'){spellcraftPlagueTurn(e);if(e.hp<=0)continue}if(e.heldBy){allyHeldTurn(c,e);if(e.hp<=0)continue};if(e.scStasis&&typeof spellcraftStasisTurn==='function'&&spellcraftStasisTurn(e))continue;const rc11Oath=!!e.rc11OathFear;delete e.rc11OathFear;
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
  if(!scSil&&roleAct(e))continue;
  if(c.traps.length&&c.traps[0].raw){spellcraftDeferredPreflight(c.traps[0]);const tr=c.traps.shift();clog(`Falle! ${tr.raw.name} schnappt zu.`);hitEnemy(e,dice(tr.raw.d[0],tr.raw.d[1]),tr.raw.el,{src:tr.raw.name});if(e.hp<=0)continue}
  if(c.traps.length){spellcraftDeferredPreflight(c.traps[0]);const tr=c.traps.shift();clog(`Falle! ${tr.sp.name} schnappt zu.`);const co=CORES[tr.sp.core];hitEnemy(e,(dice(spellStats(tr.sp).d,co.dc[1])+m.spellDmg)*tr.pw,co.el,{cond:co.cond,src:tr.sp.name});if(e.hp<=0)continue}
  if(c.levR>c.round&&!e.ranged&&(e.tier==='normal'||Math.random()<.5)){clog(`${e.name} kommt nicht an dich heran – du schwebst außer Reichweite.`);continue}
  if(c.deflR>c.round&&!e.charging&&(e.ranged||Math.random()<.3)){const o=alive().find(x=>x.id!==e.id)||e;const n=dice(e.dmg[0],e.dmg[1])+e.db;clog(`Umlenkfeld: ${e.name}s Angriff wird abgelenkt${o===e?' und prallt zurück':' auf '+o.name}!`);hitEnemy(o,n,'phys',{src:'Umlenkfeld'});continue}
  if(e.heldBy){const al=allyTargetFor(e);if(al){allyAttacked(c,e,al,1+rnd(20));continue}}
  if(gCombat2EnemyTactic(e))continue;
  if(!(c.levR>c.round)&&c.g&&!e.charging){if(e.ranged){if(dHero(e)<=1&&gStepAway(e))clog(`${e.name} springt zurück und legt an.`);else if(gRangedHighGround(e))clog(`${e.name} sucht sich eine erhöhte Schussposition.`)}else if(dHero(e)>1&&!rc11Oath){const d0=dHero(e),sp=(e.cond.slowed||e.cond.chilled)?1:2,mv=gMoveEnemyToward(e,sp);/*P2j*/if(mv>0){e.mvR=c.round;if(dHero(e)<d0)e.apR=c.round;if(e.cond.bleeding&&e2On()&&H().echoes.includes('blut_mal')&&e.mvB!==c.round){e.mvB=c.round;e.hp=Math.max(0,e.hp-1);clog(`Blutmal: ${e.name} blutet bei der Bewegung (1).`)}}if(c.wmGuard&&d0>2&&dHero(e)<=2)wmReact(e);if(e.hp<=0)continue;if(!mv){const al=allyTargetFor(e,true);if(al){allyAttacked(c,e,al,1+rnd(20));continue}}if(dHero(e)>1||mv>1){clog(mv?`${e.name} ${dHero(e)>1?'rückt vor':'stürmt heran'}.`:`${e.name} findet keinen Weg zu dir.`);continue}}}
  if(e.tier==='boss'){e.tc=(e.tc||0)+1;
   if(e.charging){e.charging=0;if(c.decoy>0||(typeof spellcraftDecoys==='function'&&spellcraftDecoys(c)>0)){if(!(typeof spellcraftTakeDecoy==='function'&&spellcraftTakeDecoy(c)))c.decoy--;clog(`${e.name} entlädt seinen Kraftangriff auf ein Trugbild!`);continue}const kr=1+rnd(20),kt=kr+e.atk+3,kac=AC(M())+(c.buff&&c.buff.r>0?c.buff.ac:0)+wmAC(e);if(kr!==20&&(kr===1||kt<kac)){gCombat2EnemyHighlight(c,e,'dodge','power',e.el,'Kraftangriff');clog(`${e.name} entfesselt den Kraftangriff – du weichst knapp aus! (${kt} gegen RK ${kac})`);rc11DuelCounter(e);continue}let big=Math.round((dice(e.dmg[0],e.dmg[1])+e.db)*1.7);if(c.halve>0)big=Math.ceil(big/2);if(dHero(e)>1&&!e.ranged)big=Math.ceil(big/2);const got=hurtHero(big,e.el,e,true);gCombat2EnemyHighlight(c,e,got>0?'hit':'blocked','power',e.el,'Kraftangriff');clog(`${e.name} entfesselt den Kraftangriff: ${got} ${EL[e.el][0]}-Schaden!`);continue}
   if(e.tc%3===0){e.charging=1;gCombat2EnemyHighlight(c,e,'chargeAttack','power');clog(`⚠ ${e.name} sammelt Kraft für einen verheerenden Angriff! Betäube oder friere ihn ein, um ihn zu unterbrechen, oder schütze dich.`);continue}
   if(e.phase===2&&!e.summoned){e.summoned=1;c.en.push(mkEnemy({name:'Gefolge von '+e.name,tier:'normal',element:e.el,level:Math.max(1,e.L-1)}));gCombat2EnemyHighlight(c,e,'reinforce');clog(`${e.name} ruft Verstärkung herbei!`)}}
  const line=e.ranged?gCombat2Line(e,c.g?.h):null;if(line?.blocked){if(gStepAway(e))clog(e.name+' sucht eine freie Schusslinie.');else clog(e.name+' hat keine freie Schusslinie.');continue}const n=e.tier==='boss'&&e.phase===2?2:1;
  for(let i=0;i<n&&h.hp>0&&e.hp>0;i++){if(c.decoy>0||(typeof spellcraftDecoys==='function'&&spellcraftDecoys(c)>0)){if(!(typeof spellcraftTakeDecoy==='function'&&spellcraftTakeDecoy(c)))c.decoy--;clog(`${e.name} schlägt nach einem Trugbild von dir.`);continue}if(rc11Oath&&Math.random()<.1){clog(`${e.name} patzt vor Angst.`);continue}if(typeof spellcraftCounterAttack==='function'&&spellcraftCounterAttack(e))continue;if(typeof spellcraftWatch==='function'){spellcraftWatch(c,e,!!e._scPos&&(e._scPos[0]!==e.x||e._scPos[1]!==e.y));if(e.hp<=0)break}const r1=1+rnd(20),r2=1+rnd(20);const scVeilOn=c.scVeil&&!spellcraftInNullzone('hero');if(scVeilOn&&e.ranged){clog(`${e.name} findet dich hinter deinem Schleier nicht.`);continue}const scCamo=typeof spellcraftFormCamo==='function'&&spellcraftFormCamo(c);const scDark=typeof spellcraftShadowAura==='function'&&spellcraftShadowAura(e),scGhost=typeof spellcraftGhostDistracts==='function'&&spellcraftGhostDistracts(e);const roll=e.cond.blinded||scCamo||scVeilOn||scGhost||(scDark&&e.ranged)?Math.min(r1,r2):r1;if(scCamo)clog(`Schattenpelz: ${e.name} sieht dich kaum.`);const tot=roll+e.atk-(scDark?2:0)-Math.max(e.cond.slowed?2:0,e.cond.chilled?1:0)+(c.g&&gFlankHero(e)?2:0)+(c.g&&e.ranged?gHigh(eCells(e),[c.g.h]):0);const ac=AC(m)+(c.buff&&c.buff.r>0?c.buff.ac:0)-(c.acid||0)+gCoverPenalty(e,line)+wmAC(e);
   if(roll!==20&&(roll===1||tot<ac)){cev({k:'emiss',id:e.id});e2('acMiss',{e});if(S.inv.items.some(i=>i.placed&&IT[i.def].k==='schild'))wmShieldXP();gCombat2EnemyHighlight(c,e,'miss');clog(`${e.name} greift an (${tot} gegen RK ${ac}) – verfehlt.`);rc11DuelCounter(e);if(c.counter>0&&e.hp>0){const w=weaponsInBag()[0],fp=typeof spellcraftFormProfile==='function'?spellcraftFormProfile():null;const sm=Math.max(md(fp?rc11EffectiveStat(h,'GES'):h.st.GES),md(rc11EffectiveStat(h,'STR')));hitEnemy(e,(fp?dice(fp.dice,fp.sides):w?dice(IT[w.def].dice[0],IT[w.def].dice[1]):dice(1,4))+sm,'phys',{src:'Riposte'})}continue}
   let dmg=Math.round((dice(e.dmg[0]*(roll===20&&!(c.rc11B22Memory>=4&&globalThis.VC_RC11?.activeArmor(S.inv.items,'B22'))?2:1),e.dmg[1])+e.db+(e.phase===2?2:0))*(n===2?.7:1));if(c.halve>0)dmg=Math.ceil(dmg/2);let el=e.el;if(e.sig==='flammenseele')el='feuer';if(e.sig==='frostherz')el='frost';if(typeof spellcraftInNullzone==='function'&&spellcraftInNullzone(e))el='phys';
   let wucht=0;if(e.tier==='elite'&&Math.random()<.25){dmg=Math.round(dmg*1.5);wucht=1}dmg=Math.round(dmg*elMult(el,null)*wxMul(el));if(m.dodge&&Math.random()*100<m.dodge){gCombat2EnemyHighlight(c,e,'dodge');clog(`Du weichst ${e.name} geschickt aus.`);e2('dodge',{e,melee:!e.ranged});if(m.retal&&!c.retU){c.retU=1;c.retB=m.retal}continue}if(typeof spellcraftRedirect==='function'&&spellcraftRedirect(e,dmg,el))continue;const hadSh=(c.shield||0)>0;const got=hurtHero(dmg,el,e,true);gCombat2EnemyHighlight(c,e,got<=0?'blocked':roll===20?'critical':'hit',null,el);e2('struck',{e,el,direct:1,melee:!e.ranged,phys:el==='phys',hadShield:hadSh,n:got});if(!e.ranged&&typeof spellcraftLightContact==='function')spellcraftLightContact(e);if(got>0){if(m.thorns&&e.hp>0){e.hp=Math.max(0,e.hp-m.thorns);clog(`Dornen: ${e.name} erleidet ${m.thorns}.${e.hp<=0?' '+e.name+' fällt!':''}`)}fireProcs('struck')}const mirror=c.shield>0&&(c.shieldTr||[]).includes('spiegel');if(wucht){clog(`${e.name} landet einen Wuchtschlag!`);if(!mirror&&got>0)heroCond('stunned',1,e)}clog(`${e.name} trifft${roll===20?' kritisch':''}: ${got} ${EL[el][0]}-Schaden.`);
   if(e.hp>0&&e.sig==='blutdurst'){e.hp=Math.min(e.max,e.hp+2)}
   if(e.sig==='giftzahn'&&Math.random()<.4&&!mirror)heroCond('poisoned',2,e);
   const ec=ELCOND[el];if(ec&&!mirror&&['burning','poisoned','bleeding','stunned'].includes(ec[0])&&Math.random()<ec[1]*.6){if(heroCond(ec[0],ec[0]==='stunned'?1:2,e))clog('Du bist '+COND[ec[0]].toLowerCase()+'.')}}}}
function endCheck(){const c=C(),h=H();if(!c)return true;if(h.hp<=0){h.hp=0;if(c.duel){duelEnd(false);return true}deathSaves();return true}if(c.duel&&!alive().length){duelEnd(true);return true}if(!alive().length){victory();return true}return false}
// Only confirmed analysis consequences, never rolls or hidden mechanics, reach the narrator.
function rc11AnalysisNarrative(c){
 const rows=Array.isArray(c?.rc11AnalysisEvents)?c.rc11AnalysisEvents:[];
 const facts=rows.filter(q=>q&&typeof q.success==='boolean'&&Object.prototype.hasOwnProperty.call(MON,q.type)&&c.en.some(e=>e.id===q.target&&e.mon===q.type)).map(q=>MON[q.type].n+': '+(q.success?'Schwachstelle erkannt':'keine verlässliche Schwachstelle erkannt'));
 return facts.length?' Bestätigte Kreaturenanalyse: '+facts.join('; ')+'. Nur diese Entdeckungen erzählen, keine zusätzlichen Schwachstellen oder Boni erfinden.':'';
}
function victory(){if(U.sim){U.simRes='win';S.combat=null;return}const c=C(),h=H(),m=M();if(c&&c.bestId)bestResolve(c.bestId,'kampf');let xp=0,gold=0;const loot=[],ch=[];sfx('win');
 for(const e of c.en.filter(x=>!x.fled&&!x.summon)){codexNote('gegner',e.name,{el:e.el,tier:e.tier,inc:1});if(e.tier==='boss'&&!HOME().troph.includes(e.name))HOME().troph.push(e.name);xp+=Math.round((15+e.L*5)*({normal:1,elite:4,boss:12}[e.tier]));gold+=(dice(1,6)*e.L*({normal:1,elite:3,boss:8}[e.tier]))*50+rnd(50);
  const drops=e.tier==='boss'?2:e.tier==='elite'?1:(Math.random()<.35?1:0);for(let i=0;i<drops;i++)loot.push(rollLoot('beliebig',e.tier));
  if(e.sig&&!h.echoes.includes(e.sig)){const p=(e.tier==='boss'?.12:.03+.01*Math.max(0,md(h.st.WEI)))*m.echo;if(Math.random()<p)offerEcho(e.sig,e.name)}
  if(e.tier==='boss'&&Math.random()<.03)grantRelic();
  if(Math.random()<.35)grantMat(e.tier,ch);
  if(Math.random()<.6)addMat(e.el==='phys'?'staub':'ess_'+e.el,1+(e.tier==='boss'?2:0),ch);if(e.tier==='boss'||(e.tier==='elite'&&Math.random()<.3))addMat('splitter',1,ch)}
 gold=Math.round(gold*(1+m.goldPct/100));h.cu+=gold;ch.unshift(['+'+fm(gold),1]);for(const it of loot)ch.push(['Beute: '+itemName(it),1]);
 const names=c.en.filter(e=>!e.fled&&!e.summon).map(e=>e.name).join(', ')||'die Gegner';const gone=c.en.filter(e=>e.fled).map(e=>e.name),cap=c.en.filter(e=>e.yielded).map(e=>e.name);gCombat2Remember(S.combat);krEnd(S.combat);shEnd(S.combat);S.combat=null;if(Math.random()<.05)rcpFragment(ch);{S.fruitDrop=S.fruitDrop||[];for(const e of c.en){if(e.fled||e.summon||e.tier!=='boss')continue;const B=BOSSDEF[e.boss];let fk=B&&B.fruit&&!S.fruitDrop.includes(B.fruit)?B.fruit:(!B&&Math.random()<.08?pick(['glut','eis']):null);if(fk){S.fruitDrop.push(fk);const it=makeItem('frucht_'+fk,3);S.inv.items.push(it);autoPlace(it);ch.push(['Abgrundfrucht: '+FRUITS[fk][0],1])}if(B&&B.ev&&EVS()[B.ev]&&EVS()[B.ev].st==='aktiv')evApply({id:B.ev,ende:Object.keys(EVQ[B.ev].ends)[0]},ch)}}{const bs=c.en.some(x=>x.tier==='boss'&&!x.fled),el=c.en.some(x=>x.tier==='elite'&&!x.fled);if(Math.random()<(bs?.15:el?.04:0)){const k=senchLearn(null,'verschlüsselte Formel bei '+c.en.find(x=>x.tier!=='normal').name);if(k)ch.push(['Formel: '+SENCH[k][0],1])}}
 S.log.push({who:'sys',text:'Sieg über '+names+'.',chips:ch});{h.echoXp=h.echoXp||{};const boss=c.en.some(x=>x.tier==='boss');for(const e of h.echoes){const b=echoLv(e);h.echoXp[e]=(h.echoXp[e]||0)+(boss?3:1);if(echoLv(e)>b)S.log.push({who:'sys',text:`Echo-Entwicklung: „${ECHO[e][0]}“ erwacht zur Stufe ${['','I','II','III'][echoLv(e)]}.`,relic:1})}if(COMP())memAdd(COMP().n,'Gemeinsam gegen '+names+' gekämpft')}gainXP(xp,S.log[S.log.length-1].chips);
 save();render();dm({kind:'combatEnd',combatFinale:gCombat2Finale(c),vio:c.vio||null,boss:c.en.some(x=>x.tier==='boss'),text:`Sieg über ${names}.${gone.length?' Geflohen (kann zurückkehren): '+gone.join(', ')+'.':''}${cap.length?' Ergeben und gefangen (kann verhört oder laufen gelassen werden): '+cap.join(', ')+'.':''} Beute: ${loot.map(itemName).join(', ')||'nichts Besonderes'}, ${fm(gold)}.${rc11AnalysisNarrative(c)}`})}
function pickSig(el,tier){const all=Object.keys(ECHO);const leg=all.filter(k=>ECHO[k][4]==='L'),com=all.filter(k=>ECHO[k][4]!=='L');const pool=tier==='boss'&&Math.random()<.35?leg:com;const m=pool.filter(k=>(ECHO[k][3]||[]).includes(el));return pick(m.length&&Math.random()<.6?m:pool)}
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

