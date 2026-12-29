'use strict';
/* Spellcraft module: fields, sound and barrier (decision 89, author 22.12.: „Beide
   wie Engine“, „Alle wie Engine“). Loaded after 04c; registers its hooks below.
   Engine: gravity_engine (square with edge = rank, origin within 5 fields, rank+1
   rounds, one push of up to rank fields per unit and round while inside),
   magnetism_engine (range rank+2, 1/2/2/3 steps, rank+1 rounds), acoustic_engine
   (silence: radius rank, anchor within rank+2, rank+1 rounds; echo: rank+2; boom:
   cone in one of four directions, range rank+1, rank+1 d6, push 1/2/2/3,
   disorientation -2 to attacks for 1/1/2/2 rounds, resisted), cast_engine barrier
   (rank fields in a straight line within 4 fields, stability 12/18/24/30,
   2/3/4/5 rounds). Gravity, polarity, silence and barrier are concentration.
   Author: resistance as with the Ätherischer Impuls, bosses immune; no enemy casts
   or calls in the Stillefeld; the Echolot reports veils; the barrier blocks path
   and sight and can be destroyed.
   Self-decided: large enemies are not moved by the fields; metal wearers are
   recognised by name (guards, knights, soldiers ...) and every construct; the
   Stillefeld does not stop the hero's own spells except sound. */
const SPELLCRAFT_FIELDS=Object.freeze({
 'pair:schwerefeld:umlenkfeld':{type:'gravity',label:'Gravitationsfeld: schiebt Gegner in eine Richtung',quotes:[6,6,6,5]},
 'pair:hexblitz:kraftzug':{type:'polarity',label:'Polaritätsfeld: zieht Metall an oder stößt es ab',quotes:[5,5,5,5]},
 'pair:G-034:arkanschild':{type:'silence',label:'Stillefeld: erstickt Schall und gegnerische Zauber',quotes:[5,5,5,5]},
 'pair:ERK-02:G-034':{type:'echo',label:'Echolot: ortet Gegner und ihre Schleier',quotes:[6,6,6,5]},
 'pair:G-034:kraftstoss':{type:'boom',label:'Sonic Boom: Schallschaden im Kegel, ignoriert magische Schilde, physische Resistenz wirkt',quotes:[5,5,5,5]},
 'pair:arkanschild:runenwall':{type:'barrier',label:'Arkane Barriere: Wand aus Kraft',quotes:[4,4,4,4]}});
const SPELLCRAFT_FIELD_DIRS=Object.freeze({east:[1,0],west:[-1,0],north:[0,-1],south:[0,1]});
const SPELLCRAFT_FIELD_NAMES={gravity:'Gravitationsfeld',polarity:'Polaritätsfeld',silence:'Stillefeld',barrier:'Arkane Barriere'};
const spellcraftFieldType=e=>SPELLCRAFT_FIELDS[e?.effectId]?.type??null;
function spellcraftFieldRules(type,r){return {gravity:{size:r,range:5,rounds:r+1,push:r},polarity:{range:r+2,steps:[1,2,2,3][r-1],rounds:r+1},silence:{radius:r,range:r+2,rounds:r+1},echo:{range:r+2},boom:{range:r+1,dice:r+1,push:[1,2,2,3][r-1],rounds:[1,1,2,2][r-1]},barrier:{cells:r,range:4,stability:[12,18,24,30][r-1],rounds:[2,3,4,5][r-1]}}[type]}
const spellcraftFieldBusy=c=>!!(c.scField||c.scImpulse||c.scSummon||c.scConstruct||c.scAstral||spellcraftSignalConcentration(c));
const SPELLCRAFT_CONCENTRATION_FAMILIES=['summon','summonFusion','construct','constructFusion','impulse','spatial'];
const spellcraftInField=(f,x,y)=>f.type==='gravity'?x>=f.x&&x<f.x+f.rank&&y>=f.y&&y<f.y+f.rank:f.type==='polarity'?cheb(f.x,f.y,x,y)<=f.rank+2:f.type==='silence'?cheb(f.x,f.y,x,y)<=f.rank:false;
function spellcraftFieldActive(c,type,x,y){const f=c?.scField;return !!f&&f.type===type&&H().hp>0&&!spellcraftInNullzone('hero')&&spellcraftInField(f,x,y)&&!spellcraftInNullzone({x,y})}
const spellcraftFieldSilenced=e=>{const c=S?.combat;return !!c?.scField&&eCells(e).some(([x,y])=>spellcraftFieldActive(c,'silence',x,y))};
// For the sound geometry of the engine (damping by the field's mastery).
function spellcraftSilenceFields(c){const f=c?.scField;if(f?.type!=='silence'||spellcraftInNullzone('hero'))return [];const cells=[];for(let y=0;y<gH();y++)for(let x=0;x<gW();x++)if(spellcraftFieldActive(c,'silence',x,y))cells.push({x,y});return [{mastery:f.rank+1,activeCells:cells}]}
const spellcraftBarrierCells=c=>c?.scField?.type==='barrier'?allyAll(c).filter(a=>a.kind==='barrier'):[];
const spellcraftSightObjects=c=>spellcraftBarrierCells(c).map(a=>({x:a.x,y:a.y,objectId:'wall',instanceId:'barrier:'+a.id,state:'intact'}));
const SPELLCRAFT_METAL_RE=/wache|wächter|ritter|soldat|söldner|gardist|paladin|legionär|hauptmann|panzer|rüstung|eisen|stahl|messing|hextech|golem|automat/i;
const spellcraftMetal=t=>spellcraftEnemyConstruct(t)||SPELLCRAFT_METAL_RE.test(String(t.name||''));
const spellcraftFieldMovable=t=>t.hp>0&&t.tier!=='boss'&&(t.sz||1)===1&&!t.cprot&&!t.scStasis&&!spellcraftInNullzone(t);
// One forced step like the impulse: destination first, then the diagonal's sides.
function spellcraftFieldStep(t,dx,dy,src){const nx=t.x+dx,ny=t.y+dy;if(dx&&dy&&gFreeFor(t,nx,ny)){const side=[[nx,t.y],[t.x,ny]].find(([x,y])=>!gFreeFor(t,x,y));if(side){gForceStep(t,...side,src,true);return false}}return gForceStep(t,nx,ny,src,true)!==false}
function spellcraftFieldResolve(c,t){const f=c?.scField;if(!f||!['gravity','polarity'].includes(f.type)||!c.en.includes(t)||!spellcraftFieldMovable(t)||!spellcraftFieldActive(c,f.type,t.x,t.y)||f.type==='polarity'&&!spellcraftMetal(t))return false;
 if(f.type==='polarity'&&(f.mode==='pull'?cheb(f.x,f.y,t.x,t.y)<=1:t.x===f.x&&t.y===f.y))return false;
 if(f.tickRound!==c.round){f.tickRound=c.round;f.ticked=[]}if(f.ticked.includes(t.id))return false;f.ticked.push(t.id);
 const src=SPELLCRAFT_FIELD_NAMES[f.type],res=spellcraftImpulseResists(t,f.rank);if(res.resisted){clog(`${src}: ${t.name} widersteht (${res.txt}).`);return true}
 const q=spellcraftFieldRules(f.type,f.rank),n=f.type==='gravity'?q.push:q.steps,start=[t.x,t.y];
 for(let i=0;i<n&&t.hp>0&&spellcraftFieldActive(c,f.type,t.x,t.y);i++){let dx,dy;
  if(f.type==='gravity')[dx,dy]=SPELLCRAFT_FIELD_DIRS[f.mode];else{const s=f.mode==='pull'?1:-1;dx=s*Math.sign(f.x-t.x);dy=s*Math.sign(f.y-t.y);if(s===1&&cheb(f.x,f.y,t.x,t.y)<=1||!dx&&!dy)break}
  if(!spellcraftFieldStep(t,dx,dy,src))break}
 if(t.x!==start[0]||t.y!==start[1])clog(`${src}: ${t.name} wird ${f.type==='gravity'?'fortgerissen':f.mode==='pull'?'angezogen':'abgestoßen'} (${res.txt}).`);return true}
// Loose metal scenery follows the polarity through free fields.
function spellcraftFieldObjects(c){const f=c?.scField,a=c?.g?.combat2,E=globalThis.ValcrestEnvironment;if(f?.type!=='polarity'||!a||!E)return;const q=spellcraftFieldRules('polarity',f.rank),s=f.mode==='pull'?1:-1;let moved=false;
 for(const o of a.objects){if(E.objects[o.objectId]?.material!=='metal'||!Number.isFinite(o.hp)||o.hp<=0||!spellcraftWardLive(o)||o.artifact||typeof spellcraftSealOf==='function'&&spellcraftSealOf(o,a))continue;let n=0;
  for(;n<q.steps&&spellcraftFieldActive(c,'polarity',o.x,o.y);n++){const dx=s*Math.sign(f.x-o.x),dy=s*Math.sign(f.y-o.y),x=o.x+dx,y=o.y+dy;if(!dx&&!dy||!gFree(x,y)||a.objects.some(v=>v!==o&&v.x===x&&v.y===y&&spellcraftWardIntact(v))||dx&&dy&&(!gFree(x,o.y)||!gFree(o.x,y)))break;o.x=x;o.y=y}
  if(n){moved=true;clog(`Polaritätsfeld: ${E.objects[o.objectId].name} rutscht ${n} ${n===1?'Feld':'Felder'} weit.`)}}
 if(moved){a.terrain=E.terrain(a.objects);c.g.t=a.terrain;spellcraftWardReconcile(c)}}
const spellcraftFieldSight=(c,x,y)=>cheb(...c.g.h,x,y)===0||!gCombat2Line(c.g.h,[x,y],'spell')?.blocked;
function spellcraftFieldAnchor(e,c,mode,x,y){const type=spellcraftFieldType(e),q=spellcraftFieldRules(type,e.rank);if(!c?.g||!Number.isInteger(x)||!Number.isInteger(y)||!inG(x,y)||c.spellcraftForm||spellcraftInNullzone('hero')||spellcraftInNullzone({x,y})||cheb(...c.g.h,x,y)>q.range)return false;
 if(type==='gravity')return !!SPELLCRAFT_FIELD_DIRS[mode]&&inG(x+e.rank-1,y+e.rank-1)&&spellcraftFieldSight(c,x,y);
 if(type==='polarity')return ['pull','push'].includes(mode)&&spellcraftFieldSight(c,x,y);
 if(type==='silence')return spellcraftFieldSight(c,x,y);
 if(type==='barrier')return ['h','v'].includes(mode)&&spellcraftBarrierPlan(e,c,mode,x,y).every(([a,b])=>gFree(a,b)&&cheb(...c.g.h,a,b)<=q.range&&!spellcraftInNullzone({x:a,y:b}));
 return false}
const spellcraftBarrierPlan=(e,c,mode,x,y)=>Array.from({length:e.rank},(_,i)=>mode==='h'?[x+i,y]:[x,y+i]);
const spellcraftBoomCone=(c,mode,range)=>{const d=SPELLCRAFT_FIELD_DIRS[mode],[hx,hy]=c.g.h;return (x,y)=>{const f=(x-hx)*d[0]+(y-hy)*d[1],l=Math.abs((x-hx)*d[1]-(y-hy)*d[0]);return f>0&&l<=f&&cheb(hx,hy,x,y)<=range}};
function spellcraftBoomTargets(e,c,mode){if(!SPELLCRAFT_FIELD_DIRS[mode]||!c?.g)return [];const inside=spellcraftBoomCone(c,mode,e.rank+1),o={x:c.g.h[0],y:c.g.h[1]};return alive().filter(t=>eCells(t).some(([x,y])=>inside(x,y)&&spellcraftSoundPropagation(c,o,{x,y}).reason!=='occluded')&&!spellcraftInNullzone(t))}
function spellcraftFieldCast(discoveryId,e,cost,choice){const c=C(),type=spellcraftFieldType(e),q=spellcraftFieldRules(type,e.rank);if(!c?.g||!q)return false;
 if(spellcraftInNullzone('hero')||c.spellcraftForm){clog(e.name+': Hier gelingt der Zauber nicht.');return false}
 if(type==='boom'||type==='echo'){if(!spellcraftSoundMedium(c)||spellcraftFieldActive(c,'silence',...c.g.h)){clog(e.name+': Hier trägt kein Schall.');return false}
  if(type==='boom'&&!SPELLCRAFT_FIELD_DIRS[choice]){clog(e.name+': Wähle eine Richtung.');return false}if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
  const o={x:c.g.h[0],y:c.g.h[1]};
  if(type==='echo'){const hits=alive().filter(t=>cheb(o.x,o.y,t.x,t.y)<=q.range&&spellcraftSoundPropagation(c,o,{x:t.x,y:t.y}).strength>0);for(const t of hits){t.scInsight??={};t.scInsight.veil=true;clog(`${e.name}: ${t.name} auf Feld ${t.x+1}/${t.y+1} – ${spellcraftVeilText(t)}.`)}if(!hits.length)clog(e.name+': Kein Echo im Umkreis.');return true}
  spellcraftVeilBreak();const hit=spellcraftBoomTargets(e,c,choice),n=dice(q.dice,6);clog(`${e.name}: Eine Druckwelle rast ${({east:'nach rechts',west:'nach links',north:'nach oben',south:'nach unten'})[choice]} (${hit.length} ${hit.length===1?'Ziel':'Ziele'}).`);
  for(const t of hit){const heard=spellcraftSoundPropagation(c,o,{x:t.x,y:t.y}).strength>0;hitEnemy(t,n,'schall',{src:e.name});if(t.hp<=0)continue;if(t.tier!=='boss')gPush(t,q.push,e.name);if(t.hp<=0||!heard||!spellcraftEnemyHears(t))continue;
   const res=spellcraftImpulseResists(t,e.rank);if(res.resisted)clog(`${t.name} bleibt bei Sinnen (${res.txt}).`);else{t.scDisorient=q.rounds;clog(`${t.name} ist desorientiert: −2 auf Angriffe, ${q.rounds} ${q.rounds===1?'Runde':'Runden'} (${res.txt}).`)}}
  return true}
 if(spellcraftFieldBusy(c)){clog('Du hältst bereits eine Konzentrationswirkung.');return false}
 const m=typeof choice==='string'&&/^([a-z]+):(\d+):(\d+)$/.exec(choice),mode=m?.[1],x=m?+m[2]:-1,y=m?+m[3]:-1;if(!m||!spellcraftFieldAnchor(e,c,mode,x,y)){clog(e.name+': Kein gültiger Ort in Reichweite und Sicht.');return false}
 if(!payCost({mana:cost,hpCost:0},null)){clog('Nicht genug Mana.');return false}
 c.scField={type,discoveryId,name:e.name,rank:e.rank,mode,x,y,remaining:q.rounds,ticked:[],tickRound:c.round};
 if(type==='barrier'){for(const [a,b] of spellcraftBarrierPlan(e,c,mode,x,y))allyAdd(c,{kind:'barrier',name:'Arkane Barriere',x:a,y:b,hp:q.stability,max:q.stability,ac:10,atk:0,movement:0});clog(`${e.name}: Eine Wand aus Kraft steht (${q.stability} Stabilität, ${q.rounds} Runden).`);return true}
 clog(`${e.name}: Das Feld steht (${q.rounds} Runden).`);if(type!=='silence')for(const t of [...c.en])spellcraftFieldResolve(c,t);spellcraftFieldObjects(c);return true}
function spellcraftFieldEnd(c,msg){const f=c?.scField;if(!f)return;for(const a of spellcraftBarrierCells(c))allyRemove(c,a);delete c.scField;clog(msg??`${SPELLCRAFT_FIELD_NAMES[f.type]}: Die Wirkung erlischt.`)}
function spellcraftFieldTick(c){for(const t of c?.en??[])if(t.scDisorient&&--t.scDisorient<=0)delete t.scDisorient;const f=c?.scField;if(!f)return;if(--f.remaining<=0||H().hp<=0)return spellcraftFieldEnd(c);spellcraftFieldObjects(c)}
// All segments share one stability.
ALLY_KINDS.barrier={act(){},targetable:()=>true,immune:()=>true,noWeaponConditions:()=>true,
 hurt:(c,a,n)=>{const x=Math.max(1,Math.round(n));for(const o of spellcraftBarrierCells(c))if(o!==a)o.hp-=x;return x},
 down:(c,a)=>{for(const o of spellcraftBarrierCells(c))if(o!==a)allyRemove(c,o);delete c.scField;return 'Die Arkane Barriere zerbricht.'}};
function spellcraftFieldStatus(c){const f=c?.scField;if(!f)return '';const b=spellcraftBarrierCells(c)[0];return SPELLCRAFT_FIELD_NAMES[f.type]+(b?' '+b.hp+'/'+b.max:'')+' ('+f.remaining+' R.)'}
function spellcraftFieldCell(c,x,y){const f=c?.scField;if(!f)return null;if(f.type==='barrier')return spellcraftBarrierCells(c).some(a=>a.x===x&&a.y===y)?{center:true,active:true,color:'#8fd0ff',label:'Arkane Barriere'}:null;
 return spellcraftInField(f,x,y)?{center:f.type!=='gravity'&&f.x===x&&f.y===y,active:spellcraftFieldActive(c,f.type,x,y),color:{gravity:'#d9b36a',polarity:'#a9c4d8',silence:'#c9c2e8'}[f.type],label:SPELLCRAFT_FIELD_NAMES[f.type]}:null}
combatOn('roundStart',spellcraftFieldTick);
combatOn('enemyTurnStart',(c,e)=>{spellcraftFieldResolve(c,e)});
