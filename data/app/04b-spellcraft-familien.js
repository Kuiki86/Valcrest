/* ============ Spellcraft-Kampfmodul: Familien 10–14 (Befehl bis Impuls) ============
   Spellcraft im nativen Kampf: Modul der Kampfengine (data/app/04-kampf.js).
   Verschoben aus 04-kampf.js ohne Änderung (Entscheidung 82). */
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
const spellcraftSilenced=e=>e?.scSilent!=null&&e.scSilent===C()?.round||(typeof spellcraftInNullzone==='function'&&spellcraftInNullzone(e))||spellcraftFieldSilenced(e);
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
function spellcraftVeilBreak(){const c=S?.combat;if(c?.schleich)c.schleich.tat=1;if(c?.scVeil){delete c.scVeil;clog('Dein Schleier zerreißt, als du handelst.')}}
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
   Engine values per rank (count 1, from rank V 2, decision 93): hand HP 15-40,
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
/* Decision 93: rank V holds two constructs or two animals in one concentration.
   c.scConstruct / c.scSummon stays the leading unit; its `second` is a full record of
   the other one. Each acts with its own record; command, rounds and Titanenhand are
   shared. If the leading one falls, the second takes its place. */
let spellcraftPairFocus=null;
function spellcraftPairSettle(c,slot){const k=c?.[slot];if(!k||spellcraftPairFocus===slot)return;if(k.second&&!allyById(c,k.second.allyId))delete k.second;
 if(allyById(c,k.allyId))return;if(k.second)c[slot]=spellcraftPairShare(k,k.second);else delete c[slot]}
const spellcraftPairShare=(k,s)=>{for(const x of ['cmd','remaining','titan'])if(k[x]!==undefined)s[x]=k[x];return s};
function spellcraftPairRun(c,slot,a,fn){const k=c?.[slot],s=k?.second;if(!s||a?.id!==s.allyId)return fn();
 spellcraftPairFocus=slot;c[slot]=spellcraftPairShare(k,s);try{return fn()}finally{c[slot]=k;spellcraftPairFocus=null;spellcraftPairSettle(c,slot)}}
function spellcraftConstructSpec(e){const K=spellcraftCombatEngines().constructs;if(e.family==='construct')return {base:e.effectId,effect:'core',element:'arkan'};const f=K.fusions[e.effectId];return {base:f.base,effect:f.effect,element:f.element??'arkan'}}
function spellcraftConstructRules(c){const k=c.scConstruct;return spellcraftCombatEngines().constructs.cores[k.base].rules[k.rank-1]}
function spellcraftConstructCell(c,near){const [hx,hy]=c.g.h,to=near??target();const cells=gNb(hx,hy).filter(([x,y])=>gFree(x,y));if(!cells.length)return null;if(!to)return cells[0];return cells.sort((a,b)=>Math.max(Math.abs(a[0]-to.x),Math.abs(a[1]-to.y))-Math.max(Math.abs(b[0]-to.x),Math.abs(b[1]-to.y)))[0]}
const spellcraftConstructUnit=c=>allyById(c,c?.scConstruct?.allyId);
function spellcraftConstructCast(discoveryId,e,cost){const c=C();if(c.scImpulse){clog('Du konzentrierst dich bereits auf ein Impulsfeld.');return false}if(spellcraftSignalConcentration(c)){clog('Du hältst bereits ein Sphärenpeilnetz.');return false}if(c.scConstruct||c.scSummon){clog(c.scSummon?'Du hältst bereits eine Beschwörung (Konzentration).':'Du lenkst bereits ein Konstrukt.');return false}if(spellcraftInNullzone('hero')){clog('In der Nullzone entsteht kein Konstrukt.');return false}
 const sp=spellcraftConstructSpec(e),cell=spellcraftConstructCell(c);if(!cell){clog('Kein freies Feld neben dir.');return false}
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 const q=spellcraftCombatEngines().constructs.cores[sp.base].rules[e.rank-1];
 const make=at=>({allyId:allyAdd(c,{kind:'construct',name:sp.base==='006'?'Ätherische Hand':sp.base==='008'?'Späherauge':'Schwebende Klinge',x:at[0],y:at[1],hp:sp.base==='006'?q.hp:null,max:sp.base==='006'?q.hp:null,ac:10}).id,discoveryId,name:e.name,base:sp.base,effect:sp.effect,element:sp.element,rank:e.rank,remaining:q.duration});
 c.scConstruct={...make(cell),signalInstance:(c.scSignalSourceSerial=(c.scSignalSourceSerial||0)+1)};
 const cell2=q.count===2&&e.family==='construct'?spellcraftConstructCell(c):null;if(cell2)c.scConstruct.second={...make(cell2),signalInstance:c.scConstruct.signalInstance};
 if(sp.effect==='decoy')c.scConstruct.decoys=1;
 clog(`${e.name}: ${cell2?(sp.base==='006'?'Zwei ätherische Hände':sp.base==='008'?'Zwei Späheraugen':'Zwei schwebende Klingen')+' erscheinen':(sp.base==='006'?'Eine ätherische Hand':sp.base==='008'?'Ein Späherauge':'Eine schwebende Klinge')+' erscheint'} neben dir (${q.duration} Runden).`);if(sp.base==='008'){spellcraftEyeSee(c);if(cell2)spellcraftPairRun(c,'scConstruct',{id:c.scConstruct.second.allyId},()=>spellcraftEyeSee(c))}return true}
function spellcraftConstructActive(c){const k=c?.scConstruct,u=spellcraftConstructUnit(c);return !!k&&!!u&&!spellcraftInNullzone('hero')&&!spellcraftInNullzone({x:u.x,y:u.y})}
function spellcraftConstructStep(c,u,t,steps){for(let i=0;i<steps;i++){if(u.scRooted>0||u.npcTrapProne||u.npcTrapStoodRound===c.round||(u.hp!=null&&u.hp<=0))return;if(Math.max(Math.abs(u.x-t.x),Math.abs(u.y-t.y))<=Math.max(1,t.sz||1))return;const [hx,hy]=c.g.h,range=spellcraftConstructRules(c).range??99;
 const nb=gNb(u.x,u.y).filter(([x,y])=>gFree(x,y)&&Math.max(Math.abs(x-hx),Math.abs(y-hy))<=range).sort((a,b)=>Math.max(Math.abs(a[0]-t.x),Math.abs(a[1]-t.y))-Math.max(Math.abs(b[0]-t.x),Math.abs(b[1]-t.y)));
 if(!nb.length)return;const d0=Math.max(Math.abs(u.x-t.x),Math.abs(u.y-t.y)),[nx,ny]=nb[0];if(Math.max(Math.abs(nx-t.x),Math.abs(ny-t.y))>=d0)return;{if(npcGearTrapBeforeStep(c,u,[nx,ny]))return;const from=[u.x,u.y];u.x=nx;u.y=ny;if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'friendly',from,[nx,ny],u.sz||1,u);npcGearTrapOnAllyStep(c,u)}}}
const spellcraftAdj=(u,t)=>Math.max(Math.abs(u.x-t.x),Math.abs(u.y-t.y))<=Math.max(1,t.sz||1);
function spellcraftEyeSee(c){const k=c.scConstruct,u=spellcraftConstructUnit(c),r=spellcraftConstructRules(c).radius;for(const t of alive().filter(x=>Math.max(Math.abs(x.x-u.x),Math.abs(x.y-u.y))<=r)){if(!t.scInsight?.veil){t.scInsight??={};t.scInsight.veil=true;clog(`${k.name} – ${t.name}: ${spellcraftVeilText(t)}.`)}}
 if(k.effect==='luminousEye'&&k.blindRound!==c.round){const t=target();if(t&&t.hp>0&&Math.max(Math.abs(t.x-u.x),Math.abs(t.y-u.y))<=r&&t.tier!=='boss'){k.blindRound=c.round;const res=spellcraftPlagueResists(t,k.rank);if(res.resisted)clog(`${k.name}: ${t.name} widersteht dem Licht (${res.txt}).`);else{spellcraftEnemyWrite(t,'blinded','set',1);clog(`${k.name}: ${t.name} ist geblendet (${res.txt}).`)}}}}
function spellcraftConstructStrike(c,u,t){const k=c.scConstruct,q=spellcraftConstructRules(c);hitEnemy(t,dice(q.dice,q.sides)+(k.titan||0),k.element,{src:k.name});
 if(t.hp>0&&k.effect==='slow'){spellcraftEnemyWrite(t,'slowed','set',2);clog(`${t.name} ist verlangsamt.`)}
 if(t.hp>0&&k.effect==='dispel'&&(t.veil||t.shield>0)){const lim=k.rank+1,res=spellcraftPlagueResists(t,k.rank);if(!res.resisted){if(t.veil&&t.veil.level<=lim){delete t.veil;clog(`Die Bannklinge zerreißt den Schleier von ${t.name}.`)}else if(t.shield>0&&(SPELLCRAFT_TIER_STRENGTH[t.tier]??1)<=lim){t.shield=0;clog(`Die Bannklinge löscht den Schild von ${t.name}.`)}}}}
// Automatic action at the end of the hero's turn.
function spellcraftConstructAct(c){const k=c?.scConstruct;if(!k||!spellcraftConstructActive(c)||!c.g)return;const u=spellcraftConstructUnit(c),q=spellcraftConstructRules(c);
 if(k.base==='008'){const t=target();if(t)spellcraftConstructStep(c,u,t,q.movement);spellcraftEyeSee(c);return}
 if(k.base==='006'){const g=c.en.find(x=>x.heldBy===u.id);if(g&&g.hp>0&&spellcraftAdj(u,g)){spellcraftConstructStrike(c,u,g);return}if(g){delete g.heldBy;delete g.heldKind}}
 const t=target()&&target().hp>0?target():alive()[0];if(!t)return;spellcraftConstructStep(c,u,t,q.movement);if(!spellcraftAdj(u,t))return;
 if(k.base==='006'){if(t.tier==='boss'||t.heldBy||c.en.some(x=>x.heldBy===u.id)){spellcraftConstructStrike(c,u,t);return}const res=spellcraftPlagueResists(t,k.rank+(k.titan||0));if(res.resisted){clog(`${k.name}: ${t.name} entwindet sich dem Griff (${res.txt}).`);return}t.heldBy=u.id;t.heldKind='grip';clog(`${k.name} packt ${t.name} (${res.txt}). Gehaltene Gegner bewegen sich nicht.`);return}
 spellcraftConstructStrike(c,u,t)}
// Held enemy: escape attempt at its turn (engine: failed check costs d4-1 damage).
// Held enemy: escape attempt at its turn (engine: failed check costs d4-1 damage).
function spellcraftHeldTurn(e){const c=C(),k=c?.scConstruct,u=spellcraftConstructUnit(c);if(!u||e.heldBy!==u.id||!spellcraftConstructActive(c)){delete e.heldBy;delete e.heldKind;return}
 const res=spellcraftPlagueResists(e,k.rank+(k.titan||0));if(res.resisted){delete e.heldBy;delete e.heldKind;clog(`${e.name} reißt sich aus dem Griff los (${res.txt}).`);return}
 const d=1+rnd(4);if(d>1){clog(`${e.name} zerrt am Griff.`);hitEnemy(e,d-1,'arkan',{src:k.name})}else clog(`${e.name} zerrt vergeblich am Griff.`)}
function spellcraftConstructEnd(c,msg){const k=c?.scConstruct;if(!k)return;if(k.second)allyRemove(c,allyById(c,k.second.allyId));allyRemove(c,spellcraftConstructUnit(c));delete c.scConstruct;clog(msg??`${k.name} vergeht.`)}
ALLY_KINDS.construct={act:(c,a)=>spellcraftPairRun(c,'scConstruct',a,()=>spellcraftConstructAct(c)),heldTurn:(c,a,e)=>spellcraftPairRun(c,'scConstruct',a,()=>spellcraftHeldTurn(e)),targetable:(c,a)=>spellcraftPairRun(c,'scConstruct',a,()=>spellcraftConstructActive(c)),
 down:c=>{const hand=c.scConstruct?.base==='006';spellcraftPairSettle(c,'scConstruct');return hand?'Die Hand zerfließt.':null}};
function spellcraftConstructTick(c){const k=c?.scConstruct;if(!k)return;if(--k.remaining<=0)spellcraftConstructEnd(c)}
// Wächterklinge: strikes an enemy that steps next to the hero, once per round.
function spellcraftWatch(c,e,moved){const k=c?.scConstruct;if(!k||k.effect!=='watch'||!moved||e.ranged||dHero(e)>1||k.watchRound===c.round||!spellcraftConstructActive(c))return;k.watchRound=c.round;clog(`${k.name} fährt dazwischen!`);spellcraftConstructStrike(c,spellcraftConstructUnit(c),e)}
/* ============ Decision 77/78: Wesenbeschwörung (summon_engine, G-026) ============
   Engine: rat from rank I, wolf II, spider III, bear IV; one creature (rank V:
   two, decision 93); 3/4/5/6/8 rounds; placed next to the hero;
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
function spellcraftSummonCast(discoveryId,e,cost,choice){if(e.effectId===SPELLCRAFT_CORPSE.raise&&typeof choice==='string'&&choice.startsWith('corpse:'))return spellcraftCorpseRaise(discoveryId,e,cost,choice);const c=C(),S2=spellcraftCombatEngines().summon;if(c.scAstral){clog('Dein Geist wandert; mehr Konzentration bleibt dir nicht.');return false}if(c.scImpulse){clog('Du konzentrierst dich bereits auf ein Impulsfeld.');return false}if(spellcraftSignalConcentration(c)){clog('Du hältst bereits ein Sphärenpeilnetz.');return false}if(c.scSummon||c.scConstruct){clog('Du hältst bereits eine Beschwörung oder ein Konstrukt (Konzentration).');return false}if(spellcraftInNullzone('hero')){clog('In der Nullzone gelingt keine Beschwörung.');return false}
 const fusion=e.family==='summonFusion',opts=fusion?[e.effectId]:spellcraftSummonOptions(e),want=!fusion&&typeof choice==='string'?choice.split('+'):[choice],profile=opts.includes(want[0])?want[0]:opts[opts.length-1],profile2=!fusion&&e.rank>=5?(opts.includes(want[1])?want[1]:profile):null;if(!profile)return false;const cell=spellcraftConstructCell(c);if(!cell){clog('Kein freies Feld neben dir.');return false}
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 // A wolf howls for every summoned wolf, itself included; two howls do not add up.
 const make=(profile,cell)=>{const key=spellcraftSummonKey(profile),o=spellcraftSummonOriginal(profile),pct=S2.pct[e.rank-1],sc=v=>Math.round(v*pct/100),hp=Math.max(1,sc(o.hp)),label=spellcraftSummonLabel(profile),howl=key==='wolf'&&e.rank>=3;
  const al=allyAdd(c,{kind:'summon',name:label,x:cell[0],y:cell[1],hp,max:hp,ac:sc(o.ac),atk:sc(o.atk)+(howl?2:0),movement:sc(o.movement)});
  return {allyId:al.id,discoveryId,signalInstance:c.scSignalSourceSerial,name:e.name,profile,key,label,fusion,rank:e.rank,pct,cmd:'attack',remaining:S2.duration[e.rank-1],original:o}};
 c.scSignalSourceSerial=(c.scSignalSourceSerial||0)+1;c.scSummon=make(profile,cell);const {key,label}=c.scSummon,hp=spellcraftSummonUnit(c).hp,howl=key==='wolf'&&e.rank>=3;
 if(key==='steinhaut')c.scSummon.guards=3;
 clog(`${e.name}: ${label} erscheint neben dir (${hp} LP, ${c.scSummon.remaining} Runden).${howl?' Der Wolf heult: +2 Angriff.':''}`);
 if(profile2){const cell2=spellcraftConstructCell(c);if(cell2){const s=c.scSummon.second=make(profile2,cell2);clog(`${e.name}: ${s.label} kommt dazu (${allyById(c,s.allyId).hp} LP).${s.key==='wolf'&&!howl?' Der Wolf heult: +2 Angriff.':''}`)}else clog(`${e.name}: Für ein zweites Tier ist kein Platz.`)}
 if(key==='tiergeist')spellcraftGhostSee(c);return true}
const spellcraftSummonUnit=c=>allyById(c,c?.scSummon?.allyId);
const spellcraftSummonActive=c=>!!c?.scSummon&&!spellcraftInNullzone('hero')&&!(spellcraftSummonUnit(c)&&spellcraftInNullzone({x:spellcraftSummonUnit(c).x,y:spellcraftSummonUnit(c).y}));
const spellcraftSummonDamage=k=>Math.max(1,Math.round((dice(k.original.dice[0],k.original.dice[1])+k.original.db)*k.pct/100));
function spellcraftSummonResist(t,k){return spellcraftPlagueResists(t,k.rank)}
function spellcraftSummonBite(c,u,t){const k=c.scSummon,r0=1+rnd(20),r=k.blind?Math.min(r0,1+rnd(20)):r0;if(k.key==='tiergeist')k.revealed=c.round;const check=attackTargetCheck(t,r,r+u.atk);if(!check.hit){clog(`${k.label} verfehlt ${t.name} (${check.total} gegen RK ${check.ac}).`);return}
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
function spellcraftSummonPush(c,u,t,dist){for(let i=0;i<dist;i++){const dx=Math.sign(t.x-u.x),dy=Math.sign(t.y-u.y),nx=t.x+dx,ny=t.y+dy;if(!inG(nx,ny)||!gFree(nx,ny)){clog(`${t.name} prallt auf.`);hitEnemy(t,dice(1,6),'phys',{src:'Aufprall'});return}{const from=[t.x,t.y];t.x=nx;t.y=ny;if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'hostile',from,[nx,ny],t.sz||1,t)}}}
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
function spellcraftSummonStep(c,u,t,steps){const k=c.scSummon;for(let i=0;i<steps;i++){if(u.scRooted>0||u.npcTrapProne||u.npcTrapStoodRound===c.round||(u.hp!=null&&u.hp<=0))return;if(spellcraftAdj(u,t))return;const nb=gNb(u.x,u.y).filter(([x,y])=>gFree(x,y)).sort((a,b)=>Math.max(Math.abs(a[0]-t.x),Math.abs(a[1]-t.y))-Math.max(Math.abs(b[0]-t.x),Math.abs(b[1]-t.y)));const d0=Math.max(Math.abs(u.x-t.x),Math.abs(u.y-t.y));
 if(!nb.length||Math.max(Math.abs(nb[0][0]-t.x),Math.abs(nb[0][1]-t.y))>=d0){if(k.key==='tiergeist'&&k.rank>=4){const left=steps-i,land=gNb(t.x,t.y).filter(([x,y])=>gFree(x,y)&&Math.max(Math.abs(x-u.x),Math.abs(y-u.y))<=left)[0];if(land){{const from=[u.x,u.y];u.x=land[0];u.y=land[1];if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'friendly',from,land,u.sz||1,u)}clog(`${k.label} gleitet durch das Hindernis.`)}}return}
 {if(npcGearTrapBeforeStep(c,u,nb[0]))return;const from=[u.x,u.y];u.x=nb[0][0];u.y=nb[0][1];if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'friendly',from,nb[0],u.sz||1,u);npcGearTrapOnAllyStep(c,u)}}}
function spellcraftSummonCommand(cmd){const c=C(),k=c?.scSummon;if(!k||!SPELLCRAFT_SUMMON_CMDS[cmd]||k.cmd===cmd||!spellcraftSummonActive(c))return false;k.cmd=cmd;clog(`Befehl an ${spellcraftSummonLabels(k)}: ${SPELLCRAFT_SUMMON_CMDS[cmd]}.`);return true}
const spellcraftSummonLabels=k=>k.label+(k.second?' und '+k.second.label:'');
function spellcraftSummonEnd(c,msg){const k=c?.scSummon;if(!k)return;if(k.second)allyRemove(c,allyById(c,k.second.allyId));allyRemove(c,spellcraftSummonUnit(c));delete c.scSummon;clog(msg??`${spellcraftSummonLabels(k)} ${k.second?'verblassen':'verblasst'}.`)}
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
ALLY_KINDS.summon={act:(c,a,st)=>spellcraftPairRun(c,'scSummon',a,()=>spellcraftSummonAct(c,st)),heldTurn:spellcraftWebTurn,
 targetable:(c,a)=>spellcraftPairRun(c,'scSummon',a,()=>spellcraftSummonActive(c))&&!(c.scSummon?.key==='tiergeist'&&c.scSummon.revealed!==c.round),
 immune:(c,a,cond)=>!!c.scSummon&&spellcraftSummonCondImmune(c.scSummon,cond),
 noWeaponConditions:(c)=>c.scSummon?.key==='tiergeist',
 hurt:(c,a,n,el)=>{const K=c.scSummon?.key;if(K==='tiergeist'&&el==='phys')return Math.max(1,Math.floor(n/2));if(K==='todesgriff'&&el==='licht')return n*2;return n},
 down:c=>{spellcraftPairSettle(c,'scSummon')}};
// The ranger's companion (decision 147): no summoning, no concentration, nobody reaches the falcon.
ALLY_KINDS.tier={act:(c,a,st)=>tierHandelt(c,a,st),targetable:(c,a)=>a.art!=='tier:falke',down:(c,a)=>{S.flags.tierWund=1;U.mc=null;return `${a.name} bricht verletzt aus dem Kampf aus. Bis zum nächsten Schlaf braucht ${a.name} Ruhe.`}};
// Hazard fields under the creature (same exposure as hero and enemies).
// Start of the creature's action: damage over time, then whether it may act.
/* Decision 80: Ätherischer Impuls (005). Original geometry/ranks, native collisions.
   One field in shared summon/construct concentration. Other concurrent effects
   keep their own rules; nullzone suppresses (duration continues). A moving
   enemy is tested at creation and at the start of its turns, at most once
   per round. From rank IV the centre moves as a free action, not in animal form;
   rank V may also turn the direction, one change a round (decision 93). */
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
 if(!c||!c.g||!match||e.rank<1||e.rank>5||!Number.isInteger(e.rank))return false;
 if(c.scImpulse||c.scSummon||c.scConstruct||spellcraftSignalConcentration(c)){clog('Du hältst bereits eine Konzentrationswirkung.');return false}
 const [,mode,a,b]=match,x=Number(a),y=Number(b);
 if(!spellcraftImpulseAnchor(c,x,y,e.rank)||spellcraftInNullzone('hero')){clog('Ätherischer Impuls: Das Zentrum muss in Reichweite, Sicht und auf freiem Gelände liegen.');return false}
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 const q=I.rules(e.rank);c.scImpulse={discoveryId,effectId:e.effectId,rank:e.rank,mode,center:{x,y},remaining:q.duration,tickRound:c.round,ticked:[],lastShift:null};
 clog(`Ätherischer Impuls: ${mode==='pull'?'Anziehendes':'Abstoßendes'} Feld, Radius ${q.radius}, ${q.duration} Runden.`);
 for(const t of [...c.en])spellcraftImpulseResolve(c,t);
 return true
}
function spellcraftImpulseTurn(){const c=C(),f=c?.scImpulse;if(!f||f.rank<5||c.spellcraftForm||!spellcraftImpulseActive(c)||f.lastShift===c.round)return false;
 f.mode=f.mode==='pull'?'push':'pull';f.lastShift=c.round;clog(`Ätherischer Impuls: Das Feld ${f.mode==='pull'?'zieht jetzt an':'stößt jetzt ab'}.`);return true}
function spellcraftImpulseAdjust(x,y){
 const c=C(),f=c?.scImpulse;if(!f||f.rank<4||c.spellcraftForm||!spellcraftImpulseActive(c)||f.lastShift===c.round||cheb(f.center.x,f.center.y,x,y)!==1||!spellcraftImpulseAnchor(c,x,y,f.rank))return false;
 f.center={x,y};f.lastShift=c.round;clog('Ätherischer Impuls: Das Zentrum wandert um ein Feld.');return true
}
function spellcraftImpulseTick(c){if(c?.scImpulse&&(--c.scImpulse.remaining<=0||H().hp<=0)){delete c.scImpulse;clog('Das Impulsfeld erlischt.')}}

/* Decision 86 (author 21.12.): Arkane Siegelrune 009 in combat and adventure,
   seal variants as in the engine (rune_permission, fusion_rules.seal/observeSeal).
   Engine rules: touch, one seal per object, structure +10 % per rank, grants for
   persons from rank II and groups from rank III, the owner may always open.
   Variants: alarm (the owner notices tampering), veil (invisible unless found by
   magic), timer (nobody but the owner before the set time, up to rank days),
   banWard (dispelling is harder by the rank), signature (the owner learns who
   opened it). Self-decided: at most 32 seals; seals on arena objects without a
   lasting location end with the combat; grants are names the player writes. */
const SPELLCRAFT_SEAL_FUSIONS=Object.freeze({
 'pair:002:009':{effect:'alarm',label:'Wächtersiegel: meldet dir jeden Öffnungsversuch',quotes:[5,5,5,5]},
 'pair:009:trugbild':{effect:'veil',label:'Verborgenes Siegel: für andere unsichtbar',quotes:[4,4,4,4]},
 'pair:009:zeitriss':{effect:'timer',label:'Zeitschloss: bleibt bis zur gesetzten Zeit zu',quotes:[6,6,6,5]},
 'pair:004:009':{effect:'banWard',label:'Bannsiegel: schwer zu bannen',quotes:[9,9,9,9]},
 'pair:009:ERK-02':{effect:'signature',label:'Erkennungssiegel: verrät dir, wer es öffnet',quotes:[6,6,6,5]}});
const SPELLCRAFT_SEAL_MAX=32,SPELLCRAFT_SEAL_CORE_MANA=3;
const SPELLCRAFT_SEAL_TEXT={alarm:'Wächtersiegel: Wird das Siegel angetastet, spürt der Held es sofort, wo immer er ist.',veil:'Verborgenes Siegel: Für andere unsichtbar, bis jemand es mit Magie aufspürt.',timer:'Zeitschloss',banWard:'Bannsiegel: Bannversuche dagegen sind um den Rang erschwert.',signature:'Erkennungssiegel: Wer es öffnet, ist dem Helden danach bekannt.'};
const spellcraftSeals=()=>S?.spellcraft?.seals&&typeof S.spellcraft.seals==='object'?S.spellcraft.seals:{};
const spellcraftSealSite=a=>a?.locationId?'loc:'+a.locationId:'arena:'+(a?.seed??'x');
function spellcraftSealOf(o,a=S?.combat?.g?.combat2){if(!o||!a)return null;const site=spellcraftSealSite(a);return Object.values(spellcraftSeals()).find(x=>x.target?.kind==='object'&&x.target.site===site&&x.target.instanceId===o.instanceId)??null}
function spellcraftSealEffect(e){return e?.family==='sealFusion'?SPELLCRAFT_SEAL_FUSIONS[e.effectId]?.effect??null:null}
function spellcraftSealTargets(e,c=C()){const a=c?.g?.combat2;if(!a||c.scNull&&spellcraftInNullzone('hero')||c.spellcraftForm||H().hp<=0)return [];
 return a.objects.filter(o=>spellcraftWardLive(o)&&!o.artifact&&Number.isSafeInteger(spellcraftStructureHp(o))&&spellcraftStructureHp(o)>0&&cheb(...c.g.h,o.x,o.y)<=1&&!spellcraftSealOf(o,a)&&!spellcraftSignalNull(c,{x:o.x,y:o.y}))}
function spellcraftSealNew(e,target,extra={}){const id='seal-'+uid(),now=gCombat2WorldMinute()??0,effect=spellcraftSealEffect(e);
 S.spellcraft.seals??={};S.spellcraft.seals[id]={id,spell:e.effectId,name:e.name,effect,rank:e.rank,target,at:now,grants:extra.grants??[],...(effect==='timer'?{opensAt:now+extra.lockMinutes}:{})};return S.spellcraft.seals[id]}
function spellcraftSealGrants(text,rank){if(rank<2||typeof text!=='string')return [];return text.split(',').map(x=>x.trim().slice(0,40)).filter(Boolean).slice(0,8).map(subject=>({kind:rank>=3?'personOrGroup':'person',subject}))}
function spellcraftSealLockOk(e,minutes){return spellcraftSealEffect(e)!=='timer'||Number.isSafeInteger(minutes)&&minutes>=1&&minutes<=1440*e.rank}
function spellcraftSealCast(discoveryId,e,cost,choice){const c=C(),a=c?.g?.combat2;let x={};try{x=typeof choice==='string'?JSON.parse(choice):{}}catch{x={}}
 const o=a&&spellcraftSealTargets(e,c).find(v=>v.instanceId===x.objectId);
 if(!o){clog(e.name+': Berühre ein unversehrtes Objekt neben dir, das noch kein Siegel trägt.');return false}
 if(Object.keys(spellcraftSeals()).length>=SPELLCRAFT_SEAL_MAX){clog(e.name+': Du hältst bereits '+SPELLCRAFT_SEAL_MAX+' Siegel.');return false}
 const minutes=x.minutes??60;if(!spellcraftSealLockOk(e,minutes)){clog(e.name+': Ungültige Sperrzeit.');return false}
 if(!payCost({mana:cost,hpCost:0},null))return false;spellcraftVeilBreak();
 const spec=globalThis.ValcrestEnvironment.objects[o.objectId];spellcraftSealNew(e,{kind:'object',site:spellcraftSealSite(a),instanceId:o.instanceId,name:spec.name},{lockMinutes:minutes});
 clog(`${e.name}: ${spec.name} ist versiegelt (Struktur ${spellcraftStructureMax(o)}).`);return true}
// Story seals: a thing in the current scene, named by the player.
function spellcraftSealStoryCast(e,cost,choice){const h=H();let x={};try{x=typeof choice==='string'?JSON.parse(choice):{}}catch{return null}
 if(x.remove){const sl=spellcraftSeals()[x.remove];if(!sl)return null;delete S.spellcraft.seals[x.remove];return {kind:'free',say:`Ich hebe mein Siegel auf ${sl.target.name} auf.`,text:`Ich hebe mein Siegel auf ${sl.target.name} auf. [Vom Spiel bestätigt: Der Held löst sein eigenes Siegel auf „${sl.target.name}“. Kein Mana. Erfinde keine weiteren Folgen.]`}}
 const name=typeof x.name==='string'?x.name.trim().slice(0,60):'';if(!name||!spellcraftSealLockOk(e,x.minutes??60)||h.mana<cost)return null;
 if(Object.keys(spellcraftSeals()).length>=SPELLCRAFT_SEAL_MAX){toast('Du hältst bereits '+SPELLCRAFT_SEAL_MAX+' Siegel.');return null}
 if(Object.values(spellcraftSeals()).some(v=>v.target.kind==='story'&&v.target.district===S.loc&&v.target.name.toLowerCase()===name.toLowerCase())){toast('Darauf liegt schon dein Siegel.');return null}
 h.mana-=cost;const sl=spellcraftSealNew(e,{kind:'story',district:S.loc,scene:String(S.scene?.ort??'').slice(0,80),name},{grants:spellcraftSealGrants(x.grants,e.rank),lockMinutes:x.minutes??60});
 return {kind:'free',_sbr:{kind:'cast',resource:'mana',cost},say:`Ich versiegele ${name}.`,text:`Ich versiegele ${name}. [Vom Spiel bestätigt: Der Held legt „${e.name}“ (Rang ${['I','II','III','IV','V'][e.rank-1]}) durch Berührung auf „${name}“. Kosten bereits bezahlt: ${cost} Mana. ${spellcraftSealRule(sl)} Gilt nur für einen Gegenstand, den der Held hier wirklich berühren kann (Tür, Truhe, Kiste, Buch, Behälter); sonst misslingt das Wirken ohne Folgen. Ziehe kein weiteres Mana ab.]`}}
function spellcraftSealRule(sl){const now=gCombat2WorldMinute()??0,who=sl.grants.length?' Berechtigt: '+sl.grants.map(g=>g.subject).join(', ')+'.'+(sl.rank>=5?' Berechtigte dürfen weitere Personen zulassen.':''):'';
 const timer=sl.effect==='timer'?(sl.opensAt>now?` Zeitschloss: niemand außer dem Helden öffnet es vor Ablauf (noch etwa ${Math.ceil((sl.opensAt-now)/60)} Stunden).`:' Das Zeitschloss ist abgelaufen.'):'';
 return `VERBINDLICH: Das Siegel hält das Objekt geschlossen; nur der Held${sl.grants.length?' und Berechtigte':''} öffnen es, andere scheitern ohne Gewalt oder Bannmagie.${who}${timer}${sl.effect&&sl.effect!=='timer'?' '+SPELLCRAFT_SEAL_TEXT[sl.effect]:''}`}
function spellcraftSealDM(){const here=Object.values(spellcraftSeals()).filter(v=>v.target.kind==='story'&&v.target.district===S.loc);if(!here.length)return '';
 return '\nSIEGEL DES HELDEN AN DIESEM ORT (vom Spiel verwaltet; nur anwenden, wenn die Szene den Gegenstand betrifft): '+here.map(v=>`„${v.target.name}“${v.target.scene?' ('+v.target.scene+')':''} – ${spellcraftSealRule(v)}`).join(' | ');}
function spellcraftSealCombatStart(){for(const [k,v] of Object.entries(spellcraftSeals()))if(v.target.kind==='object'&&v.target.site.startsWith('arena:'))delete S.spellcraft.seals[k]}
// Zerfallsrune: the bound damage hits at the end of the round (next round start).
function spellcraftDecayTick(c){const a=c?.g?.combat2,E=globalThis.ValcrestEnvironment,P=globalThis.ValcrestEnvironmentPersistence;if(!a||!E)return;let changed=false;
 for(const o of a.objects){const r=o.decayRune;if(!r)continue;delete o.decayRune;const hp=spellcraftStructureHp(o);
  if(!spellcraftWardLive(o)||!Number.isSafeInteger(hp)||hp<=0||spellcraftSignalNull(c,{x:o.x,y:o.y}))continue;
  const amount=Math.max(0,spellcraftFracture(o,r.amount)-(o.preservation?.points||0));o.hp=Math.max(0,hp-amount);changed=true;
  if(!o.hp){o.state='destroyed';o.salvageForbidden=true;const sl=spellcraftSealOf(o,a);if(sl)delete S.spellcraft.seals[sl.id]}else if(o.state==='intact')o.state='damaged';
  clog(`Die Zerfallsrune entlädt sich: ${E.objects[o.objectId].name} verliert ${hp-o.hp} Strukturpunkte${o.hp?'.':' und zerfällt.'}`)}
 if(changed){a.terrain=E.terrain(a.objects);c.g.t=a.terrain;spellcraftWardReconcile(c);if(a.locationId&&P)S.combatEnvironment=P.store(S.combatEnvironment,a,gCombat2WorldMinute())}}

/* Decision 87 (author 21.12.): Sphärenwanderung 011 in adventure and combat,
   Sphärensprung in combat (told in the adventure), the other wandering fusions
   narrative. Engine spatial_engine: 5 rounds in combat, 30 world minutes (rank V
   120), range 100/200/500/1000/2000 m; rank II through metal and to spirits,
   III casting from the projection, IV traces and rifts; the body stays targetable
   and cannot act physically; ends on defeat, in a Nullzone or after its time.
   Jump: 2/3/4/5 fields, sight line, free field, not through a Nullzone.
   Self-decided: in combat the spirit's view is narrated (no hidden enemies exist
   in the arena), spells from rank III are cast from the body's field, returning
   is free. */
const SPELLCRAFT_SPATIAL=Object.freeze({core:'011',mana:8,rangeMeters:[100,200,500,1000,2000],worldMinutes:[30,30,30,30,120],rounds:5,
 jump:{id:'pair:011:schwebefeld',quotes:[11,11,11,11]},
 narrative:{'pair:011:trugbild':{label:'Schleierwanderung: verborgene Astralgestalt',text:'Die Astralgestalt ist für gewöhnliche und magische Sinne verschleiert; nur mächtige Geisterseher können sie bemerken.',quotes:[9,9,9,9]},
  'pair:011:tiergeist':{label:'Seelenwanderung: Wanderung mit dem Tiergeist',text:'Der Geist wandert im Einklang mit Tiergeistern und kann deren Spuren und Stimmungen wahrnehmen; keine Wiederbelebung, keine Kontrolle über Tiere.',quotes:[10,10,10,10]},
  'pair:009:011':{label:'Sphärenanker: Rückkehr zu deinem Siegel',text:'Der Geist ist an ein eigenes Siegel des Helden gebunden und kehrt jederzeit sicher dorthin zurück; der Körper bleibt, wo er ist.',quotes:[11,11,11,10]},
  'pair:002:011':{label:'Wächterwanderung: der Geist hält Wache',text:'Der Geist bleibt an einem Ort und hält Wache; er meldet dem Helden, wer kommt und geht, greift aber nicht ein.',quotes:[10,10,10,10]},
  'pair:011:zeitriss':{label:'Zeitwanderung: Spuren der Vergangenheit',text:'Der Geist sieht schwache Nachbilder dessen, was an diesem Ort kürzlich geschah (Stunden, nicht Jahre); Bilder ohne Ton, ohne Gedanken und ohne Namen.',quotes:[11,11,11,10]}}});
const spellcraftAstral=(c=S?.combat)=>c?.scAstral??null;
const SPELLCRAFT_ASTRAL_BODY=new Set(['atk','fist','wmT','gmove','useC','use','gbarrel','parley','rc11Discharge','rc11Artifact','rc11ChronometricUse','ability','charge','unleash']);
const SPELLCRAFT_ASTRAL_CAST=new Set(['corpsePick','jumpPick','fieldPick','cmdPick','castPick','castNow','castCharge','rc11PrismCast','chainCast','soundPick','personalPick','formPick','illuPick','bannPick','nullPick','revealPick','reveal','sealPick','structurePick','summonPick','wardPick','impulsePick','signalPick']);
function spellcraftAstralBlocks(a){const x=spellcraftAstral();if(!x)return false;if(SPELLCRAFT_ASTRAL_BODY.has(a))return true;return x.rank<3&&(SPELLCRAFT_ASTRAL_CAST.has(a)||a==='personalCast')}
function spellcraftAstralCast(discoveryId,e,cost){const c=C();if(!c?.g)return false;
 if(c.scAstral){clog('Dein Geist wandert bereits.');return false}if(spellcraftInNullzone('hero')){clog(e.name+': In einer Nullzone löst sich kein Geist.');return false}
 if(c.scImpulse||c.scSummon||c.scConstruct||spellcraftSignalConcentration(c)){clog('Du hältst bereits eine Konzentrationswirkung.');return false}
 if(!payCost({mana:cost,hpCost:0},null))return false;
 c.scAstral={discoveryId,rank:e.rank,remaining:SPELLCRAFT_SPATIAL.rounds,round:c.round};
 clog(`${e.name}: Dein Geist löst sich (${SPELLCRAFT_SPATIAL.rounds} Runden). Dein Körper bleibt reglos und angreifbar${e.rank>=3?'; zaubern kannst du weiter':''}.`);return true}
function spellcraftAstralEnd(c,why){if(!c?.scAstral)return;delete c.scAstral;clog('Dein Geist kehrt in den Körper zurück'+(why?' ('+why+')':'')+'.')}
function spellcraftAstralTick(c){const x=c?.scAstral;if(!x)return;if(H().hp<=0)return spellcraftAstralEnd(c,'besiegt');if(spellcraftInNullzone('hero'))return spellcraftAstralEnd(c,'Nullzone');if(--x.remaining<=0)spellcraftAstralEnd(c,'Zeit abgelaufen')}
function spellcraftJumpTargets(e,c=C()){if(!c?.g||c.spellcraftForm||spellcraftAstral(c)||H().hp<=0)return [];const hc=H().hc||{};if(hc.stunned||hc.frozen||hc.rooted||c.scRooted||c.npcTrapProne)return [];const [hx,hy]=c.g.h,r=e.rank+1,out=[];
 if(spellcraftInNullzone('hero'))return [];
 for(let x=hx-r;x<=hx+r;x++)for(let y=hy-r;y<=hy+r;y++){if(x===hx&&y===hy||!inG(x,y)||!gFree(x,y)||cheb(hx,hy,x,y)>r||spellcraftSignalNull(c,{x,y}))continue;
  if(c.g.combat2){const l=gCombat2Line(c.g.h,[x,y],'spell');if(!l||l.blocked)continue}out.push([x,y])}
 return out}
function spellcraftJumpCast(discoveryId,e,cost,choice){const c=C(),m=typeof choice==='string'&&/^(\d+),(\d+)$/.exec(choice);const to=m&&spellcraftJumpTargets(e,c).find(([x,y])=>x===+m[1]&&y===+m[2]);
 if(!to){clog(e.name+': Ziel außer Reichweite, ohne Sicht oder besetzt.');return false}if(!payCost({mana:cost,hpCost:0},null))return false;spellcraftVeilBreak();
 const from=c.g.h;c.g.h=[to[0],to[1]];if(typeof spellcraftWardMove==='function')spellcraftWardMove(c,'friendly',from,c.g.h,1,'hero');clog(`${e.name}: Du trittst durch einen Riss und erscheinst ${cheb(from[0],from[1],to[0],to[1])} Felder weiter.`);return true}
function spellcraftSpatialStory(e,cost,how,x){const h=H();if(h.mana<cost){toast(`Nicht genug Mana für ${e.name}: braucht ${cost}, du hast ${h.mana}.`);return null}
 const say=how||`Ich wirke ${e.name}.`,R=['I','II','III','IV','V'][e.rank-1];
 if(e.family==='spatial'){h.mana-=cost;spellcraftCoreUse(x);const i=e.rank-1;
  return {kind:'spellcraftStory',say,text:`${say} [Vom Spiel bestätigt: Der Held wirkt „${e.name}“ (Rang ${R}). Sein Geist löst sich etwa ${SPELLCRAFT_SPATIAL.worldMinutes[i]} Minuten lang vom Körper und reist bis zu ${SPELLCRAFT_SPATIAL.rangeMeters[i]} Meter weit; er sieht und hört, kann aber nichts berühren oder bewegen. Der Körper bleibt reglos und schutzlos zurück. ${e.rank>=2?'Der Geist durchdringt auch Metall und nimmt Geister wahr. ':'Metall und Geister bleiben ihm verschlossen. '}${e.rank>=4?'Er erkennt magische Spuren und Risse. ':''}${e.rank>=5?'Er kann den Geist einer willigen Person mitnehmen, die bei ihm ist; auch deren Körper bleibt schutzlos zurück. ':''}Nullzonen und Bannkreise kann er nicht betreten. Kosten bereits bezahlt: ${cost} Mana. SPOILER-GRENZE (verbindlich): Beschreibe nur, was an den erreichbaren Orten tatsächlich zu sehen ist. ${SPELLCRAFT_STORY_GUARD}]`}}
 if(e.effectId===SPELLCRAFT_SPATIAL.jump.id){h.mana-=cost;return {kind:'free',_sbr:{kind:'cast',resource:'mana',cost},say,text:`${say} [Vom Spiel bestätigt: Der Held springt durch einen Sphärenriss bis zu ${2*(e.rank+1)} Meter weit an eine Stelle, die er sieht und frei erreichen könnte (keine Wände, keine geschlossenen Türen, keine Fernportale). Kosten bereits bezahlt: ${cost} Mana. Ziehe kein weiteres Mana ab.]`}}
 const n=SPELLCRAFT_SPATIAL.narrative[e.effectId];if(!n)return null;
 if(e.effectId==='pair:009:011'&&!Object.keys(spellcraftSeals()).length){toast('Der Sphärenanker braucht eines deiner Siegel.');return null}
 h.mana-=cost;return {kind:'spellcraftStory',say,text:`${say} [Vom Spiel bestätigt: Der Held wirkt „${e.name}“ (Rang ${R}), eine Sphärenwanderung: Sein Geist löst sich etwa ${SPELLCRAFT_SPATIAL.worldMinutes[e.rank-1]} Minuten lang vom schutzlosen Körper, Reichweite bis ${SPELLCRAFT_SPATIAL.rangeMeters[e.rank-1]} Meter. ${n.text} Kosten bereits bezahlt: ${cost} Mana. Keine Spielwerte erfinden. SPOILER-GRENZE (verbindlich): Beschreibe nur, was tatsächlich zu sehen ist. ${SPELLCRAFT_STORY_GUARD}]`}}

/* Decision 88 (author 21.12.): corpse spells. A defeated enemy leaves a corpse
   on its field until the end of the combat (no obstacle); bosses, elite and quest
   creatures never do. The defeated enemy itself (c.en, hp 0) is the record;
   scCorpse holds only what spells did to it (spent, consecrated, claimed).
   Leichenexplosion as corpse_burst: range rank+3, radius ceil(rank/2),
   ceil(rank/2) d8 + rank shadow, poison and disease for 2 rounds, everyone in the
   radius including the hero. Author for the variants: Methan fire damage and
   burning 2 rounds, Korrosion nature damage and one stage of corrosion.
   Totenhebung V-027: a corpse within 3 fields rises as the Knochenwächter's
   variant with its own values, at most 20/35/50/70 HP by rank.
   Totenweihe and Totenbann: touch; a consecrated corpse is closed to every
   corpse spell, a claimed one to everybody but the hero.
   Self-decided: disease is slowed (as decision 78), enemies resist the
   conditions as with Seuchenfluch, undead and constructs are immune to poison and
   disease; constructs, spirits, elementals and creatures called by a boss leave no
   corpse; corrosion on the hero is one stage of the slime's acid (at most III). */
const SPELLCRAFT_CORPSE=Object.freeze({core:'leichenexplosion',mana:3,requirements:[['todesgriff',3]],raise:'pair:G-026:todesgriff',raiseHp:[20,35,50,70],raiseRange:3,
 fusions:{'pair:feuerball:leichenexplosion':{effect:'methane',label:'Methanexplosion: Feuer und Brennen',quotes:[6,6,6,6]},'pair:giftklinge:leichenexplosion':{effect:'corrosive',label:'Korrosionsexplosion: zersetzt Rüstung und Waffen',quotes:[4,4,4,4]},
  'pair:009:heiligeslicht':{effect:'consecrate',label:'Totenweihe: schützt eine Leiche vor Leichenzaubern',quotes:[5,5,5,5]},'pair:009:todesgriff':{effect:'claim',label:'Totenbann: beansprucht eine Leiche für dich',quotes:[6,6,6,5]}}});
const spellcraftCorpseEffect=e=>e?.family==='corpse'?'burst':SPELLCRAFT_CORPSE.fusions[e?.effectId]?.effect??null;
const spellcraftCorpseRules=rank=>({count:Math.ceil(rank/2),bonus:rank,radius:Math.ceil(rank/2),range:rank+3});
const spellcraftIsCorpse=e=>!!e&&e.hp<=0&&Number.isInteger(e.x)&&Number.isInteger(e.y)&&e.tier==='normal'&&!e.boss&&!e.summon&&!e.quest&&!e.fled&&!e.yielded&&!spellcraftEnemyConstruct(e)&&!e.construct&&!/geist|gespenst|phantom|elementar/i.test(e.name)&&e.scCorpse!=='spent';
const spellcraftCorpses=c=>(c?.en??[]).filter(spellcraftIsCorpse);
function spellcraftCorpseTargets(e,c=C(),raise=false){if(!c?.g||c.spellcraftForm||H().hp<=0||spellcraftInNullzone('hero'))return [];const fx=raise?'raise':spellcraftCorpseEffect(e);if(!fx)return [];
 const touch=fx==='consecrate'||fx==='claim',range=touch?1:raise?SPELLCRAFT_CORPSE.raiseRange:spellcraftCorpseRules(e.rank).range;
 return spellcraftCorpses(c).filter(t=>t.scCorpse!=='consecrated'&&!(fx==='claim'&&t.scCorpse==='claimed')&&cheb(...c.g.h,t.x,t.y)<=range&&!spellcraftInNullzone(t)&&(cheb(...c.g.h,t.x,t.y)===0||!gCombat2Line(c.g.h,[t.x,t.y],'spell')?.blocked)&&(!raise||t.max<=SPELLCRAFT_CORPSE.raiseHp[e.rank-1]&&!!spellcraftCorpseCell(c,t)))}
// The risen stands on the corpse's field or a free one next to it, at most 3 fields from the hero.
function spellcraftCorpseCell(c,t){return [[t.x,t.y],...gNb(t.x,t.y)].find(([x,y])=>gFree(x,y)&&cheb(...c.g.h,x,y)<=SPELLCRAFT_CORPSE.raiseRange&&!spellcraftInNullzone({x,y}))??null}
const spellcraftCorpseChoice=(e,c,choice,raise)=>typeof choice==='string'&&choice.startsWith('corpse:')?spellcraftCorpseTargets(e,c,raise).find(t=>'corpse:'+t.id===choice):null;
function spellcraftCorpseCast(discoveryId,e,cost,choice){const c=C(),t=spellcraftCorpseChoice(e,c,choice),fx=spellcraftCorpseEffect(e);
 if(!t){clog(e.name+': Keine geeignete Leiche in Reichweite und Sicht.');return false}if(!payCost({mana:cost,hpCost:0},null))return false;spellcraftVeilBreak();
 if(fx==='consecrate'){t.scCorpse='consecrated';clog(`${e.name}: ${t.name} ruht unter deinem Siegel; kein Leichenzauber erreicht den Leichnam.`);return true}
 if(fx==='claim'){t.scCorpse='claimed';clog(`${e.name}: Der Leichnam von ${t.name} gehört deinem Bann.`);return true}
 t.scCorpse='spent';const q=spellcraftCorpseRules(e.rank),amount=dice(q.count,8)+q.bonus,el=fx==='methane'?'feuer':fx==='corrosive'?'natur':'schatten',src=e.name,at=p=>cheb(p.x,p.y,t.x,t.y)<=q.radius&&!spellcraftInNullzone(p);
 clog(`${src}: Der Leichnam von ${t.name} birst (${amount} ${EL[el][0]}-Schaden, Radius ${q.radius}).`);
 for(const u of c.en.filter(x=>x.hp>0&&eCells(x).some(([x1,y1])=>at({x:x1,y:y1})))){hitEnemy(u,amount,el,{src});if(u.hp<=0)continue;
  if(fx==='corrosive'){spellcraftCorrosionApply(u);continue}if(fx==='burst'&&(u.undead||u.construct))continue;const r=spellcraftPlagueResists(u,e.rank);if(r.resisted){clog(`${u.name} widersteht den Folgen (${r.txt}).`);continue}
  if(fx==='methane'){spellcraftEnemyWrite(u,'burning','max',2);clog(`${u.name} brennt.`)}else{spellcraftEnemyWrite(u,'poisoned','max',2);spellcraftEnemyWrite(u,'slowed','max',2);clog(`${u.name} ist vergiftet und krank (verlangsamt).`)}}
 for(const a of [...allyAll(c)].filter(a=>a.hp!=null&&at(a))){if(!allyHurt(c,a,amount,el,{name:src}))continue;if(fx==='methane')allyCond(c,a,'burning',2);else if(fx==='burst'){allyCond(c,a,'poisoned',2);allyCond(c,a,'slowed',2)}}
 const [hx,hy]=c.g.h;if(at({x:hx,y:hy})){hurtHero(amount,el,null);clog(`Die Explosion trifft auch dich.`);
  if(H().hp>0){if(fx==='methane')heroCond('burning',2);else if(fx==='burst'){heroCond('poisoned',2);heroCond('slowed',2)}else{c.acid=Math.min(3,(c.acid||0)+1);c.heroCorr={level:c.acid,remaining:3};clog(`☣ Deine Rüstung zersetzt sich: RK −${c.acid}.`)}}}
 return true}
// V-027: own values of the dead creature, scaled like every summoning, undead like the Knochenwächter.
function spellcraftCorpseRaise(discoveryId,e,cost,choice){const c=C(),S2=spellcraftCombatEngines().summon,t=spellcraftCorpseChoice(e,c,choice,true);
 if(c.scImpulse||c.scSummon||c.scConstruct||c.scAstral||spellcraftSignalConcentration(c)){clog('Du hältst bereits eine Konzentrationswirkung.');return false}
 if(!t){clog(e.name+': Keine geeignete Leiche in Reichweite.');return false}const cell=spellcraftCorpseCell(c,t);if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 const back=t.scCorr?.level||0,o={hp:t.max,ac:t.ac+back,atk:t.atk,dice:[...(t.dmg??[1,4])],db:(t.db||0)+back,movement:3,element:'schatten'},pct=S2.pct[e.rank-1],sc=v=>Math.round(v*pct/100),hp=Math.max(1,sc(o.hp)),label='Untoter: '+t.name;t.scCorpse='spent';
 const al=allyAdd(c,{kind:'summon',name:label,x:cell[0],y:cell[1],hp,max:hp,ac:sc(o.ac),atk:sc(o.atk),movement:Math.max(1,sc(o.movement))});
 c.scSummon={allyId:al.id,discoveryId,signalInstance:(c.scSignalSourceSerial=(c.scSignalSourceSerial||0)+1),name:e.name,profile:SPELLCRAFT_CORPSE.raise,key:'todesgriff',label,fusion:true,raised:true,rank:e.rank,pct,cmd:'attack',remaining:S2.duration[e.rank-1],original:o};
 clog(`${e.name}: ${t.name} erhebt sich als Untoter an deiner Seite (${hp} LP, ${c.scSummon.remaining} Runden).`);return true}
