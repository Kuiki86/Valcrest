/* ============ Spellcraft-Kampfmodul: Grundlagen, Familien 1–9, Signale, Strukturen, Schall ============
   Spellcraft im nativen Kampf: Modul der Kampfengine (data/app/04-kampf.js).
   Verschoben aus 04-kampf.js ohne Änderung (Entscheidung 82). */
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
// Decision 85 (author 17.12., confirmed 21.12.): free-standing stone can be
// disintegrated from rank II (pillar 30, statue 25 structure points); walls and
// rocks stay. Structure fusions (author: objects only): the engine's material
// bonus per rank (heat 2, brittle 3, electrolysis 2, decouple 1, decay 1) on the
// matching materials, which the engine requires; shield and preserve as engine.
const SPELLCRAFT_STONE_HP=Object.freeze({pillar:30,statue:25});
const SPELLCRAFT_STRUCTURE_FUSIONS=Object.freeze({
 'pair:015:funke':{core:'015',effect:'heat',bonus:2,materials:['wood','straw','cloth'],quotes:[10,10,10,10]},
 'pair:015:frostsplitter':{core:'015',effect:'brittle',bonus:3,materials:['glass','crystal','stone'],quotes:[10,10,10,10]},
 'pair:015:hexblitz':{core:'015',effect:'electrolysis',bonus:2,materials:['metal'],quotes:[11,11,11,10]},
 'pair:015:leerenblick':{core:'015',effect:'decouple',bonus:1,materials:['hextech'],quotes:[11,11,11,10]},
 'pair:015:zeitriss':{core:'015',effect:'decay',bonus:1,materials:['wood','straw','cloth'],quotes:[11,11,11,10]},
 'pair:016:arkanschild':{core:'016',effect:'shield',quotes:[4,4,4,4]},
 'pair:016:zeitschleife':{core:'016',effect:'preserve',quotes:[5,5,5,5]},
 // Decision 86: Siegelbrecher only against spell seals, Zerfallsrune releases 015 damage at the end of the round.
 'pair:004:015':{core:'015',effect:'sealBreak',bonus:0,quotes:[14,14,14,14]},
 'pair:009:015':{core:'015',effect:'delayed',bonus:0,quotes:[11,11,11,10]},
 // Decision 91 (author: proposal). Material repair: +2 per rank on its own material, without the material rank
 // (free); resonance: 015 by sound; fields: one budget over up to rank+1 objects; fracture: next attack x1.5.
 'pair:016:funke':{core:'016',effect:'mend',bonus:2,free:true,armour:true,materials:['metal'],story:'nur Metall, geschweißt',quotes:[4,4,4,4]},
 'pair:016:hexblitz:ALT-043':{core:'016',effect:'mend',bonus:2,free:true,armour:true,materials:['metal'],story:'nur Metall, galvanisch',quotes:[5,5,5,4]},
 'pair:016:steinhaut':{core:'016',effect:'mend',bonus:2,free:true,materials:['crystal','glass','stone'],story:'nur Kristall, Glas und Stein',quotes:[4,4,4,4]},
 'pair:016:natur_heilung':{core:'016',effect:'mend',bonus:2,free:true,materials:['wood','straw','cloth'],story:'nur totes organisches Material wie Holz, Stroh und Stoff',quotes:[4,4,4,4]},
 'pair:006:016':{core:'016',effect:'mend',bonus:2,free:true,materials:['metal'],story:'nur mechanische Teile aus Metall',quotes:[6,6,6,6]},
 'pair:016:hexblitz:ALT-047':{core:'016',effect:'mend',bonus:2,free:true,materials:['hextech'],story:'nur Hextech',quotes:[5,5,5,4]},
 'pair:009:016':{core:'016',effect:'rune',bonus:2,free:true,story:'nur Runenträger',quotes:[5,5,5,4]},
 'pair:015:G-034':{core:'015',effect:'resonance',bonus:0,free:true,materials:['glass','crystal','stone'],quotes:[9,9,9,9]},
 'pair:015:ERK-01:ALT-066':{core:'015',effect:'fracture',quotes:[10,10,10,10]},
 'pair:015:ERK-01:ALT-036':{core:'015',effect:'precision',quotes:[10,10,10,10]},
 'form:015:flaeche':{core:'015',effect:'erosion',quotes:[8,8,8,8]},
 'form:016:flaeche':{core:'016',effect:'mendField',quotes:[2,2,2,2]}});
const SPELLCRAFT_STORY_STRUCTURE=['sealBreak','mend','rune','precision'];
function spellcraftStructureSpec(e){if(e?.family==='structure')return {core:e.effectId,effect:e.effectId==='016'?'repair':'disintegrate'};const f=SPELLCRAFT_STRUCTURE_FUSIONS[e?.effectId];return f?{...f}:null}
const spellcraftStructureMax=o=>{const spec=globalThis.ValcrestEnvironment?.objects?.[o.objectId],base=Number.isSafeInteger(spec?.hp)?spec.hp:SPELLCRAFT_STONE_HP[o.objectId]??null,seal=base&&typeof spellcraftSealOf==='function'?spellcraftSealOf(o):null;return seal?Math.floor(base*(100+10*seal.rank)/100):base};// decision 86: a seal adds 10 % per rank
const spellcraftStructureHp=o=>Number.isSafeInteger(o.hp)?o.hp:(o.hp==null&&spellcraftWardIntact(o)&&Object.hasOwn(SPELLCRAFT_STONE_HP,o.objectId)?SPELLCRAFT_STONE_HP[o.objectId]:null);
function spellcraftStructureTargets(e,c=C()){
 const E=globalThis.ValcrestEnvironment,P=globalThis.ValcrestEnvironmentPersistence,a=c?.g?.combat2,sp=spellcraftStructureSpec(e),q=sp&&spellcraftCombatEngines()?.structure?.cores[sp.core]?.rules[e?.rank-1];
 if(!c||!q||!E||!P||!a||!a.tiles?.length||a.persistenceConflict||U.sim||c.duel||c.rc11Vision||c.scNull||c.spellcraftForm||H().hp<=0||sp.effect==='shield'||sp.effect==='precision'||sp.effect==='resonance'&&(!spellcraftSoundMedium(c)||spellcraftFieldActive(c,'silence',...c.g.h)))return [];
 // No direct writes into an experimental arena provenance transaction.
 if(spellcraftArenaInstalled()&&(c.spellcraftArena!==undefined||c.spellcraftArenaGuards!==undefined))return [];
 const place=gCombatPlace();
 if(place&&P.protectedSite(place)||a.locationId&&(!place||a.locationId!==place.id||!Number.isInteger(a.seed)))return [];
 const repair=sp.core==='016';
 return a.objects.filter(o=>{
  const spec=E.objects[o.objectId],mat=SPELLCRAFT_STRUCTURE_MATERIALS[spec?.material],max=spellcraftStructureMax(o),hp=spellcraftStructureHp(o);
  if(!spellcraftWardLive(o)||o.artifact||!Number.isSafeInteger(max)||!Number.isSafeInteger(hp)||hp<=0||hp>max||!mat||mat.rank>e.rank&&sp.effect!=='decouple'&&!sp.free)return false;// Entkopplung exists for Hextech (material rank V): its own target
  if(sp.materials&&!sp.materials.includes(spec.material))return false;
  if(sp.effect==='rune'&&!spellcraftSealOf(o)||sp.effect==='fracture'&&o.scFracture)return false;
  if(sp.effect==='sealBreak'&&!spellcraftSealOf(o)||sp.effect==='delayed'&&o.decayRune)return false;
  if(repair&&(o.missingMatter||hp>=max&&!(sp.effect==='rune'&&spellcraftSealOf(o)?.rank<e.rank)))return false;
  if(a.objects.filter(v=>v.x===o.x&&v.y===o.y&&spellcraftWardIntact(v)&&spellcraftStructureHp(v)>0).length!==1)return false;
  return cheb(...c.g.h,o.x,o.y)<=q.range&&spellcraftStructurePath(c,o);
 });
}
// Decision 85 (author 17.12.): the Desintegration beam also hits enemies: spell
// attack d20 + INT modifier + proficiency against half the armour (50 % armour
// penetration), engine dice, arcane damage. Repair and the fusions stay objects only.
function spellcraftDisEnemyTargets(e,c=C()){const sp=spellcraftStructureSpec(e),q=sp&&spellcraftCombatEngines()?.structure?.cores[sp.core]?.rules[e?.rank-1];if(!c?.g||!q||sp.effect!=='disintegrate'||c.scNull||c.spellcraftForm||H().hp<=0)return [];
 return alive().filter(t=>!t.fled&&!t.yielded&&cheb(...c.g.h,t.x,t.y)<=q.range&&!(c.g.combat2&&gCombat2Line(c.g.h,t,'spell')?.blocked)&&!spellcraftInNullzone(t))}
// Own equipment with durability below full (decision 85: Rekonstruktion repairs it).
const spellcraftRepairItems=()=>(S?.inv?.items??[]).filter(i=>Number.isFinite(i.dur)&&i.dur<100);
function spellcraftStructureCast(e,cost,choice){
 const c=C(),E=globalThis.ValcrestEnvironment,P=globalThis.ValcrestEnvironmentPersistence,sp=spellcraftStructureSpec(e),q=sp&&spellcraftCombatEngines()?.structure?.cores[sp.core]?.rules[e.rank-1];
 if(!q){clog(e.name+': Kein erreichbares, zulässiges Ziel.');return false}
 if(sp.effect==='shield'){const sh=c.spellcraftShield,cap=sh&&spellcraftCombatEngines().shield.make(sh.spellId,sh.rank,'cap').points;if(!sh||sh.points>=cap){clog(e.name+': Kein beschädigter Elementschild.');return false}if(!payCost({mana:cost,hpCost:0},null))return false;const b=sh.points;sh.points=Math.min(cap,sh.points+2*e.rank);clog(`${e.name}: Dein Elementschild erholt sich um ${sh.points-b} Punkte (${sh.points}/${cap}).`);return true}
 if(typeof choice==='string'&&choice.startsWith('item:')&&sp.core==='016'&&(sp.effect==='repair'||sp.armour)){const it=spellcraftRepairItems().find(i=>'item:'+i.uid===choice);if(!it){clog(e.name+': Nichts zu reparieren.');return false}if(!payCost({mana:cost,hpCost:0},null))return false;spellcraftRepairItem(it,q,(sp.bonus||0)*e.rank,e.name);return true}
 if(typeof choice==='string'&&choice.startsWith('enemy:')){const t=spellcraftDisEnemyTargets(e,c).find(x=>'enemy:'+x.id===choice);if(!t){clog(e.name+': Kein Gegner in Reichweite und Sicht.');return false}if(!payCost({mana:cost,hpCost:0},null))return false;spellcraftVeilBreak();
  const h=H(),r=1+rnd(20),bonus=md(rc11EffectiveStat(h,'INT'))+prof(),check=attackTargetCheck(t,r,r+bonus,{divisor:2});if(!check.hit){clog(`${e.name}: Der Strahl verfehlt ${t.name} (${check.total} gegen halbe RK ${check.ac}).`);return true}
  clog(`${e.name}: Der Strahl trifft ${t.name} (${check.total} gegen halbe RK ${check.ac}).`);hitEnemy(t,dice(q.dice,q.sides),'arkan',{src:e.name});return true}
 const o=typeof choice==='string'&&spellcraftStructureTargets(e,c).find(v=>v.instanceId===choice);
 if(!o){clog(e.name+': Kein erreichbares, zulässiges Strukturobjekt.');return false}
 if(H().mana<cost){clog('Nicht genug Mana.');return false}
 const spec=E.objects[o.objectId],max=spellcraftStructureMax(o),before=spellcraftStructureHp(o),repair=sp.core==='016',mat=SPELLCRAFT_STRUCTURE_MATERIALS[spec.material];
 // Native professions are levelled; five ranks of the matching profession at most.
 const bonus=repair&&mat.profession?Math.min(25,Math.max(0,Math.floor(profLv(mat.profession)))*5):0;
 const field=['erosion','mendField'].includes(sp.effect)?spellcraftStructureTargets(e,c).filter(v=>v!==o).sort((a,b)=>cheb(o.x,o.y,a.x,a.y)-cheb(o.x,o.y,b.x,b.y)).slice(0,e.rank):null;
 const rolled=dice(q.dice,q.sides);
 if(!payCost({mana:cost,hpCost:0},null))return false;
 spellcraftVeilBreak();
 if(field)return spellcraftStructureField(e,c,[o,...field],Math.floor(rolled*q.multiplier*(100+bonus)/100),repair);
 if(sp.effect==='fracture'){o.scFracture=true;clog(e.name+': Du erkennst den Bruchpunkt von '+spec.name+'; der nächste Strukturangriff trifft ihn um die Hälfte härter.');return true}
 if(sp.effect==='rune'){const sl=spellcraftSealOf(o);if(sl&&sl.rank<e.rank){sl.rank=e.rank;clog(e.name+': Das Siegel auf '+spec.name+' leuchtet auf (Rang '+e.rank+').')}}
 if(repair){
  o.hp=Math.min(spellcraftStructureMax(o),before+Math.floor(rolled*(100+bonus)/100)+(sp.bonus||0)*e.rank);
  if(o.state==='damaged'&&o.hp===max)o.state='intact';
  if(sp.effect==='preserve')o.preservation={points:e.rank,remaining:e.rank+1};
  clog(e.name+': '+spec.name+' erhält '+(o.hp-before)+' Strukturpunkte zurück ('+o.hp+'/'+max+')'+(sp.effect==='preserve'?'; bewahrt '+(e.rank+1)+' Runden lang je '+e.rank+' Punkte.':'.'));
 }else{
  let amount=spellcraftFracture(o,rolled*q.multiplier+(sp.bonus?e.rank*sp.bonus:0));
  if(sp.effect==='delayed'){o.decayRune={amount,by:e.name};clog(e.name+': Eine Zerfallsrune glimmt auf '+spec.name+'; sie entlädt sich am Ende der Runde.');return true}
  if(sp.effect==='sealBreak'){const sl=spellcraftSealOf(o);if(sl){delete S.spellcraft.seals[sl.id];clog(e.name+': Das Siegel auf '+spec.name+' zerbricht.')}}
  if(o.preservation?.points)amount=Math.max(0,amount-o.preservation.points);
  o.hp=Math.max(0,before-amount);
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
// Decision 91: Bruchpunkt spent by the next structure attack; fields spread one budget, the chosen object first.
function spellcraftFracture(o,n){if(!o.scFracture)return n;delete o.scFracture;return Math.floor(n*1.5)}
function spellcraftStructureField(e,c,objects,budget,repair){const E=globalThis.ValcrestEnvironment,P=globalThis.ValcrestEnvironmentPersistence,a=c.g.combat2;
 for(const o of objects){if(budget<=0)break;const name=E.objects[o.objectId].name,hp=spellcraftStructureHp(o),max=spellcraftStructureMax(o);
  if(repair){const n=Math.min(max-hp,budget);budget-=n;o.hp=hp+n;if(o.state==='damaged'&&o.hp===max)o.state='intact';clog(`${e.name}: ${name} erhält ${n} Strukturpunkte zurück (${o.hp}/${max}).`);continue}
  const absorb=o.preservation?.points||0,n=Math.min(hp,Math.max(0,spellcraftFracture(o,budget)-absorb));budget-=Math.min(budget,n+absorb);o.hp=hp-n;if(!o.hp){o.state='destroyed';o.salvageForbidden=true}else if(o.state==='intact')o.state='damaged';clog(`${e.name}: ${name} verliert ${n} Strukturpunkte${o.hp?'.':' und zerfällt.'}`)}
 a.terrain=E.terrain(a.objects);c.g.t=a.terrain;spellcraftWardReconcile(c);if(a.locationId)S.combatEnvironment=P.store(S.combatEnvironment,a,gCombat2WorldMinute());return true}
/* Decision 85: durability of armour (author 17.12.: the slime's acid is
   Korrosion, Rekonstruktion repairs own equipment). Rule 07: corrosion costs
   2 % of the maximum per stage and round for 3 rounds; at 0 the armour is
   unusable until repaired. Self-decided: maximum 100 for every armour, the
   repair adds the Rekonstruktion roll of the rank. */
function spellcraftRepairItem(it,q,extra=0,name='Rekonstruktion'){const b=it.dur,n=dice(q.dice,q.sides)+extra;it.dur=Math.min(100,b+n);if(it.dur>=100)delete it.dur;const now=it.dur??100;clog(`${name}: ${IT[it.def].n} erhält ${now-b} Haltbarkeit zurück (${now}/100).`)}
function spellcraftHeroCorrosionTick(c){const k=c?.heroCorr;if(!k)return;const loss=Math.ceil(100*k.level*2/100);for(const it of S.inv.items.filter(i=>i.placed&&['ruestung','schild'].includes(IT[i.def]?.k)&&i.dur!==0)){const b=it.dur??100;it.dur=Math.max(0,b-loss);if(!it.dur)clog(`☣ ${IT[it.def].n} ist zerfressen und unbrauchbar, bis ein Schmied oder ein Zauber es ausbessert.`)}if(--k.remaining<=0)delete c.heroCorr}
/* Decision 85: Korrosion (pair:015:giftklinge) against enemies (author: armour
   and weapon damage -1 per stage). Rule 07: stage +1 per cast up to V, 3 rounds,
   range rank + 2, not into a Nullzone. */
const SPELLCRAFT_CORROSION={id:'pair:015:giftklinge',quotes:[9,9,9,9],rounds:3,cap:5};
function spellcraftCorrosionCast(discoveryId,e,cost,choice){const c=C(),t=(typeof choice==='string'&&c.en.find(x=>'enemy:'+x.id===choice))||target();
 if(!t||t.hp<=0||cheb(...c.g.h,t.x,t.y)>e.rank+2||spellcraftInNullzone(t)){clog(`${e.name}: Kein Gegner in Reichweite (${e.rank+2} Felder).`);return false}
 if(!payCost({mana:cost,hpCost:0},null))return false;spellcraftVeilBreak();
 const lvl=spellcraftCorrosionApply(t);
 clog(`${e.name}: ${t.name}s Rüstung und Waffe zersetzen sich (Stufe ${lvl}: RK und Waffenschaden −${lvl}, ${SPELLCRAFT_CORROSION.rounds} Runden).`);return true}
function spellcraftCorrosionApply(t){const old=t.scCorr?.level||0,lvl=Math.min(SPELLCRAFT_CORROSION.cap,old+1);t.ac-=lvl-old;t.db=(t.db||0)-(lvl-old);t.scCorr={level:lvl,remaining:SPELLCRAFT_CORROSION.rounds};return lvl}
function spellcraftCorrosionTick(c){for(const t of c?.en??[]){const k=t.scCorr;if(!k)continue;if(--k.remaining<=0){t.ac+=k.level;t.db=(t.db||0)+k.level;delete t.scCorr;if(t.hp>0)clog(`Die Korrosion an ${t.name} kommt zum Stillstand.`)}}}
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
 if(!R||!c||e.rank<1||e.rank>5||!spellcraftWardSource({sourceId})||!choice||!Number.isSafeInteger(gCombat2WorldMinute()))return false;
 let v;try{v=JSON.parse(choice)}catch{return false}
 if(!v||!['any','friendly','hostile'].includes(v.filter))return false;
 const q=R.rules(e.rank),net=v.networkId;
 const delay=v.delay??0;if(!Number.isSafeInteger(delay)||delay<0||delay>10080||delay&&!q.condition||(v.when||v.creature)&&!q.condition||![undefined,null,'','night','day'].includes(v.when)||![undefined,null,'','undead','construct'].includes(v.creature))return false;// decision 93: rank V arms a rune later (engine: up to 7 days)
 if((!q.filter&&v.filter!=='any')||(net!==null&&(!q.network||!['1','2','3','4'].includes(net))))return false;
 spellcraftWardReconcile(c);
 const o=spellcraftWardTargets(c).find(x=>x.instanceId===v.objectId);if(!o||spellcraftWardRows().length>=q.limit){clog('Keine freie, berührbare Runenbindung (Ranglimit oder Objekt).');return false}
 if(H().mana<cost){clog('Nicht genug Mana.');return false}
 const scope=spellcraftWardScope(c,true);if(!scope||!payCost({mana:cost,hpCost:0},null))return false;
 const sc=S.spellcraft;sc.wardSerial=(sc.wardSerial||0)+1;
 const w={id:'ward-'+sc.wardSerial,sourceId,rank:e.rank,filter:v.filter,networkId:net,objectId:o.instanceId,objectType:o.objectId,...scope,armedAt:gCombat2WorldMinute()+delay,...(v.when?{when:v.when}:{}),...(v.creature?{creature:v.creature}:{})};
 (sc.wardRunes??=[]).push(w);
 clog('Wächterrune '+w.id.slice(5)+' an '+globalThis.ValcrestEnvironment.objects[o.objectId].name+' gebunden'+(delay?'; sie wird in '+spellcraftWardDelayText(delay)+' scharf':'')+'.');return true;
}
const spellcraftWardDelayText=m=>m%1440===0?(m/1440)+(m===1440?' Tag':' Tagen'):(m/60)+(m===60?' Stunde':' Stunden');
// Decision 94 (author 22.12.: „Nur bei Nacht“, „Nur Untote oder Konstrukte“): conditions of a
// rank V rune for its own alarm. The owner's remote and network trigger is not bound to them.
const spellcraftWardNight=()=>{const h=Math.floor(((S.min??420)%1440)/60);return h>=22||h<6};
function spellcraftWardCondition(w,mode,who){if(mode!=='enter')return true;if(w.when&&(w.when==='night')!==spellcraftWardNight())return false;if(!w.creature)return true;if(!who||typeof who!=='object')return false;
 return w.creature==='undead'?!!who.undead||who.kind==='summon'&&C()?.scSummon?.key==='todesgriff':who.kind==='construct'||who.kind!=='summon'&&spellcraftEnemyConstruct(who)}
const spellcraftWardConditionText=w=>[w.when==='night'?'nur nachts':w.when==='day'?'nur tagsüber':'',w.creature==='undead'?'nur Untote':w.creature==='construct'?'nur Konstrukte':'',w.armedAt>(gCombat2WorldMinute()??0)?'noch nicht scharf':''].filter(Boolean).join(' · ');
function spellcraftWardAlarm(c,scope,w,mode){
 const sc=S.spellcraft;
 sc.wardEvent=(sc.wardEvent||0)+1;
 const text='Wächterrune '+w.id.slice(5)+(w.networkId?' (Netz '+w.networkId+')':'')+' · '+scope.label+' · '+(mode==='enter'?'Alarm – Auslöser unbekannt':'manuell ausgelöst');
 (sc.wardAlarms??=[]).push({event:sc.wardEvent,wardId:w.id,networkId:w.networkId??null,site:scope.site??null,minute:gCombat2WorldMinute(),mode,text});
 if(sc.wardAlarms.length>50)sc.wardAlarms.shift();
 if(c)clog(text);else toast(text);
}
// One successful host event can notify a given network only once. No recursive triggering.
function spellcraftWardNotify(c,records,mode,relation,scope=spellcraftWardScope(c),prior=[],who=null){
 const R=spellcraftCombatEngines()?.ward;if(!R||!scope)return false;
 const groups=new Set();let hit=false;
 for(const w of records){
  if(!spellcraftWardSource(w)||!spellcraftWardMatches(w,scope)||w.armedAt>(gCombat2WorldMinute()??0)||!spellcraftWardCondition(w,mode,who))continue;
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
 spellcraftWardNotify(c,spellcraftWardRows().filter(w=>{const o=spellcraftWardObject(w,c,scope);return o&&covers(to,o)&&!covers(from,o)}),'enter',relation,scope,[],who);
}
const spellcraftWardSeenInteractions=new WeakSet();
function spellcraftWardInteract(c,relation,events,prior=[],who=null){
 if(!spellcraftWardRows().length||U.sim||!Array.isArray(events)||spellcraftWardSeenInteractions.has(events))return;
 spellcraftWardSeenInteractions.add(events);
 const ids=new Set(events.map(e=>e.instanceId).filter(Boolean));
 spellcraftWardNotify(c,spellcraftWardRows().filter(w=>ids.has(w.objectId)),'enter',relation,spellcraftWardScope(c),prior,who);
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
const spellcraftSignalGrant=e=>{const x=S.spellcraft?.personal?.[e.discoveryId];return x?.family==='signalFusion'&&x.effectId===e.effectId&&spellcraftPersonalRank(x)>=e.rank;};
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
 for(const a of allyAll(c)){const k=a.kind==='summon'?c.scSummon:c.scConstruct;put(a.kind+':'+(k?.signalInstance??'legacy')+(k?.second?.allyId===a.id?':1':':0'),k?.name||k?.label||'Eigene Beschwörung',a.kind,a.x,a.y)}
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
 if(P.concentration&&(c.scField||c.scAstral||c.scSummon||c.scConstruct||c.scImpulse||spellcraftSignalConcentration(c))){clog('Du hältst bereits eine Konzentrationswirkung.');return false}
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
 if(e.family==='structureFusion')return e.rank<=4&&Object.hasOwn(SPELLCRAFT_STRUCTURE_FUSIONS,e.effectId);
 if(e.family==='corrosion')return e.rank<=4&&e.effectId===SPELLCRAFT_CORROSION.id;
 if(e.family==='aura')return e.rank<=4&&Object.hasOwn(SPELLCRAFT_AURAS,e.effectId);
 if(e.family==='locate')return e.rank<=4&&Object.hasOwn(SPELLCRAFT_LOCATE,e.effectId);
 if(e.family==='curseSight')return e.rank<=4&&e.effectId===SPELLCRAFT_CURSE_SIGHT.id;
 if(e.family==='ritual')return e.rank<=4&&Object.hasOwn(SPELLCRAFT_RITUALS,e.effectId);
 if(e.family==='single')return e.rank<=4&&Object.hasOwn(SPELLCRAFT_SINGLES,e.effectId);
 if(e.family==='speech')return e.rank<=4&&e.effectId===SPELLCRAFT_SPEECH.core&&e.experimental===false&&['lesson','shop'].includes(e.source);
 if(e.family==='fieldFusion')return e.rank<=4&&Object.hasOwn(SPELLCRAFT_FIELDS,e.effectId);
 if(e.family==='corpse')return e.rank<=4&&e.effectId===SPELLCRAFT_CORPSE.core&&e.experimental===false&&['lesson','shop'].includes(e.source);
 if(e.family==='corpseFusion')return e.rank<=4&&Object.hasOwn(SPELLCRAFT_CORPSE.fusions,e.effectId);
 if(e.family==='spatial')return e.rank<=4&&e.effectId==='011'&&e.experimental===false&&['lesson','shop'].includes(e.source);
 if(e.family==='spatialFusion')return e.rank<=4&&(e.effectId===SPELLCRAFT_SPATIAL.jump.id||Object.hasOwn(SPELLCRAFT_SPATIAL.narrative,e.effectId));
 if(e.family==='seal')return e.rank<=4&&e.effectId==='009'&&e.experimental===false&&['lesson','shop'].includes(e.source);
 if(e.family==='sealFusion')return e.rank<=4&&Object.hasOwn(SPELLCRAFT_SEAL_FUSIONS,e.effectId);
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
 return Object.entries(x).filter(([k,e])=>live.has(k)||['analysis','tracking'].includes(e?.family)||e?.family==='insight'&&Object.hasOwn(E.insight?.fusions??{},e.effectId)||spellcraftStoryCommandEligible(e,E)).map(([k,e])=>[k,e,live.has(k)])}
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
 case 'structure':return e.effectId==='015'?'Desintegration: Strahl gegen Gegner und Strukturen':'Rekonstruktion: repariert Strukturen und Ausrüstung';
 case 'structureFusion':{const f=SPELLCRAFT_STRUCTURE_FUSIONS[e.effectId];return f?.effect==='shield'?'stellt deinen Elementschild wieder her':f?.effect==='preserve'?'repariert und bewahrt eine Struktur':f?.effect==='mend'?'repariert: '+f.story+(f.armour?', auch Rüstung und Schild':''):f?.effect==='rune'?'frischt ein eigenes Siegel und seinen Träger auf':f?.effect==='mendField'?'repariert mehrere Objekte zugleich':'zersetzt '+({heat:'Holz, Stroh und Stoff durch Hitze',brittle:'Glas, Kristall und Stein durch Kälte',electrolysis:'Metall',decouple:'Hextech',decay:'Holz, Stroh und Stoff durch Zeit',sealBreak:'Zaubersiegel und das versiegelte Objekt',delayed:'ein Objekt am Ende der Runde',resonance:'Glas, Kristall und Stein durch Schall',erosion:'mehrere Objekte zugleich',fracture:'den Bruchpunkt eines Objekts (nächster Angriff +50 %)',precision:'ein einzelnes Bauteil (erzählt)'})[f?.effect]}
 case 'aura':return SPELLCRAFT_AURAS[e.effectId]?.label??'Aura';
 case 'locate':return SPELLCRAFT_LOCATE[e.effectId]?.label??'Ortung';
 case 'curseSight':return 'zeigt gefahrlos, ob ein Fluch auf deiner Ausrüstung liegt';
 case 'ritual':return SPELLCRAFT_RITUALS[e.effectId]?.label??'Ritual';
 case 'single':return SPELLCRAFT_SINGLES[e.effectId]?.label??'Zauber';
 case 'speech':return 'mit Tieren sprechen';
 case 'fieldFusion':return SPELLCRAFT_FIELDS[e.effectId]?.label??'Kraftfeld';
 case 'corpse':return 'lässt eine Leiche explodieren';
 case 'corpseFusion':return SPELLCRAFT_CORPSE.fusions[e.effectId]?.label??'Leichenzauber';
 case 'spatial':return 'Sphärenwanderung: dein Geist verlässt den Körper';
 case 'spatialFusion':return e.effectId===SPELLCRAFT_SPATIAL.jump.id?'Sphärensprung: Sprung durch einen Riss':SPELLCRAFT_SPATIAL.narrative[e.effectId]?.label??'Wanderung';
 case 'seal':return 'versiegelt einen Gegenstand für dich und Berechtigte';
 case 'sealFusion':return SPELLCRAFT_SEAL_FUSIONS[e.effectId]?.label??'Siegel';
 case 'corrosion':return 'zersetzt Rüstung und Waffe eines Gegners';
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
function spellcraftPersonalSpells(){const x=S?.spellcraft?.personal,E=spellcraftCombatEngines();return x&&E?Object.entries(x).filter(([,e])=>spellcraftPersonalFamilyOk(e,E)&&!paktVersiegelt(e)):[]}
function spellcraftPersonalCost(e){const E=spellcraftCombatEngines();return e.family==='structure'?E.structure.cores[e.effectId].mana:e.family==='structureFusion'?SPELLCRAFT_STRUCTURE_FUSIONS[e.effectId].quotes[e.rank-1]:e.family==='corrosion'?SPELLCRAFT_CORROSION.quotes[e.rank-1]:e.family==='seal'?SPELLCRAFT_SEAL_CORE_MANA:e.family==='fieldFusion'?SPELLCRAFT_FIELDS[e.effectId].quotes[e.rank-1]:e.family==='ritual'?SPELLCRAFT_RITUALS[e.effectId].quotes[e.rank-1]:e.family==='aura'?SPELLCRAFT_AURAS[e.effectId].quotes[e.rank-1]:e.family==='locate'?SPELLCRAFT_LOCATE[e.effectId].quotes[e.rank-1]:e.family==='curseSight'?SPELLCRAFT_CURSE_SIGHT.quotes[e.rank-1]:e.family==='single'?SPELLCRAFT_SINGLES[e.effectId].quotes[e.rank-1]:e.family==='speech'?SPELLCRAFT_SPEECH.mana:e.family==='corpse'?SPELLCRAFT_CORPSE.mana:e.family==='corpseFusion'?SPELLCRAFT_CORPSE.fusions[e.effectId].quotes[e.rank-1]:e.family==='spatial'?SPELLCRAFT_SPATIAL.mana:e.family==='spatialFusion'?(e.effectId===SPELLCRAFT_SPATIAL.jump.id?SPELLCRAFT_SPATIAL.jump.quotes:SPELLCRAFT_SPATIAL.narrative[e.effectId].quotes)[e.rank-1]:e.family==='sealFusion'?SPELLCRAFT_SEAL_FUSIONS[e.effectId].quotes[e.rank-1]:e.family==='acoustic'?E.acoustic.mana:e.family==='impulse'?E.impulse.mana:e.family==='ward'?E.ward.mana:e.family==='strengthening'?E.strengthening.coreMana:e.family==='vitality'?E.vitality.coreMana:e.family==='transformation'?E.transformation.coreMana:e.family==='sensor'||e.family==='analysis'||e.family==='tracking'?E.insight.cores[e.effectId].mana:e.family==='command'?E.imperative.coreMana:e.family==='double'||e.family==='scene'?E.illusion.cores[e.effectId].mana:e.family==='nullzone'?E.control.ranks[e.rank-1].mana:e.family==='infection'?E.infection.mana:e.family==='construct'?E.constructs.cores[e.effectId].mana:e.family==='summon'?E.summon.mana:E.quotes[e.effectId][e.rank-1]}
// Decision 65: learned or bought Spellcraft cores rise like native cores.
// Each successful cast of the core gives one core XP (hero.coreXp, the native
// store read by coreXP/coreLv/coreRank); the rank is the native mastery
// 0-V, at least I (native-mastery-min-1); V by the master examination (decision 93).
const SPELLCRAFT_CORE_FAMILIES=['strengthening','vitality','transformation','analysis','sensor','tracking','command','double','scene','nullzone','infection','construct','summon','impulse','ward','structure','acoustic','seal','spatial','corpse','speech'];
// Decision 92 (author 22.12.: „Durch Benutzung wie Kerne“): discovered fusions and forms rise
// the same way. A shape fusion needs its core one rank higher (engine), so use never lifts it past that.
function spellcraftPersonalRank(e){let used=coreRank(e?.effectId);if(e?.family==='transformationFusion')used=Math.min(used,coreRank(spellcraftCombatEngines()?.transformation?.core)-1);return Math.max(1,e.rank,Math.min(SPELLCRAFT_CORE_FAMILIES.includes(e?.family)?5:4,used))}
function spellcraftCoreUse(e){if(!e?.effectId)return;const h=H(),a=coreRank(e.effectId);h.coreXp??={};h.coreXp[e.effectId]=(h.coreXp[e.effectId]||0)+1;const b=coreRank(e.effectId);
 if(b>a){const t=`${e.name}: Meisterschaft „${SPM[b][1]}“ (Rang ${['I','I','II','III','IV','V'][b]})`;if(S.combat)clog('✦ '+t);toast(t)}}
// Kampfeffekt (08a) eines erforschten Zaubers: Ziele aus Treffern, sonst aus der Auswahl (Gegner, Feld) oder dem Ziel.
const SPELLCRAFT_FX_FOE=['structure','structureFusion','corrosion','analysis','insight','tracking','command','commandFusion','stasis','infection','bann'];
function spellcraftFx(v,e,choice){if(!v)return;fxClose(v);const c=C(),x=typeof choice==='string'?choice:'',m=/(?:^|:)(\d+):(\d+)$/.exec(x);
 if(e.family==='structureFusion')v.fx=spellcraftStructureSpec(e)?.effect==='repair'?'s:016':'s:015';
 if(e.family==='aura'&&c?.scAura){v.holy='a:'+c.scAura.effect;v.r=c.scAura.rank+1;v.self=1;return}
 if(e.family==='vitalityFusion')v.holy='v:'+H().spellcraftVitality?.effect;
 if(e.family==='elementShield')v.el=c?.spellcraftShield?.element||'arkan';
 let oid=x;if(x[0]==='{'){try{oid=JSON.parse(x).objectId}catch(_){}}const ob=oid&&c?.g?.combat2?.objects?.find(q=>q.instanceId===oid)||c?.en.find(q=>q.id===x&&q.hp<=0&&q.x!=null);
 if(ob)v.cell=[ob.x,ob.y];if(m)v.cell=[+m[1],+m[2]];if(/^(pull|push):/.test(x))v.mode=x.slice(0,4);
 if(v.ids.length||v.cell)return;const foe=c?.en.find(q=>q.id===x)||(SPELLCRAFT_FX_FOE.includes(e.family)?target():null);
 if(foe)v.ids=[foe.id];else v.self=1}
function spellcraftPersonalCast(discoveryId,choice){const row=spellcraftPersonalSpells().find(([k])=>k===discoveryId);if(!C()||!row)return false;
 if(!['structure','structureFusion','corrosion','seal','sealFusion','spatial','spatialFusion','corpse','corpseFusion','fieldFusion','single','ritual','speech','aura','locate','curseSight'].includes(row[1].family)&&!(row[1].family==='double'&&choice==='veil'))spellcraftVeilBreak();
 if(C().spellcraftForm){clog('In Tiergestalt kannst du nicht zaubern.');return false}
 if(C().scNull){clog('Solange deine Nullzone besteht, kannst du nicht zaubern.');return false}
 const fxv=fxOpen('s:'+row[1].effectId,{fam:row[1].family,el:'arkan'});const done=spellcraftPersonalCastRun(discoveryId,{...row[1],rank:spellcraftPersonalRank(row[1])},choice);if(done)spellcraftFx(fxv,row[1],choice);else fxDrop(fxv);if(done){spellcraftCoreUse(row[1]);if(row[1].family!=='signalFusion'&&typeof spellcraftSignalPulse==='function')spellcraftSignalPulse(C(),'hero',C()?.g?.h)}return done}
// Actual native arena event. Sound itself does not damage, reveal targets, or impose a status.
function spellcraftSoundAnchor(c,x,y,rank){return !!c?.g&&Number.isInteger(x)&&Number.isInteger(y)&&inG(x,y)&&cheb(...c.g.h,x,y)<=spellcraftCombatEngines().acoustic.geometry.coreRange(rank)}
function spellcraftSoundMedium(c){return c?.g?.medium!==false} // Current Valcrest arenas have air/water; only explicit host absence suppresses sound.
function spellcraftSoundPropagation(c,a,b,strength=100){return spellcraftCombatEngines().acoustic.geometry.propagate(a,b,{medium:spellcraftSoundMedium(c),strength,silence:typeof spellcraftSilenceFields==='function'?spellcraftSilenceFields(c):[],blocked:p=>['deckung','fass'].includes(gTer(p.x,p.y))||c.g.combat2?.tiles?.some(t=>t.x===p.x&&t.y===p.y&&t.blocked===true)===true});}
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
 if(c.scField&&SPELLCRAFT_CONCENTRATION_FAMILIES.includes(e.family)){clog('Du hältst bereits eine Konzentrationswirkung: '+SPELLCRAFT_FIELD_NAMES[c.scField.type]+'.');return false}
 if(e.family==='aura')return spellcraftAuraCast(discoveryId,e,cost);
 if(['ritual','speech','locate','curseSight'].includes(e.family))return false;// only in the adventure (decision 90)
 if(e.family==='single')return spellcraftSingleCast(discoveryId,e,cost);
 if(e.family==='fieldFusion')return spellcraftFieldCast(discoveryId,e,cost,choice);
 if(e.family==='acoustic')return spellcraftSoundCast(discoveryId,e,cost,choice);
 if(e.family==='signalFusion')return spellcraftSignalCast(discoveryId,e,cost,choice);
 if(e.family==='structure'||e.family==='structureFusion')return spellcraftStructureCast(e,cost,choice);
 if(e.family==='corrosion')return spellcraftCorrosionCast(discoveryId,e,cost,choice);
 if(e.family==='seal'||e.family==='sealFusion')return spellcraftSealCast(discoveryId,e,cost,choice);
 if(e.family==='corpse'||e.family==='corpseFusion')return spellcraftCorpseCast(discoveryId,e,cost,choice);
 if(e.family==='spatial')return spellcraftAstralCast(discoveryId,e,cost);
 if(e.family==='spatialFusion')return e.effectId===SPELLCRAFT_SPATIAL.jump.id&&spellcraftJumpCast(discoveryId,e,cost,choice);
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
// Decision 93, engine switchForm: rank V of Gestaltwandlung changes the form once per transformation, for the action.
function spellcraftFormSwitchOptions(){const f=C()?.spellcraftForm;if(!f||f.effect!=='core'||f.rank!==5||f.switched||f.remaining<=0||spellcraftInNullzone('hero'))return[];return Object.entries(spellcraftCombatEngines().transformation.profiles).filter(([k,p])=>k!==f.form&&p.rank<=f.coreLevel).map(([k])=>k)}
function spellcraftFormSwitch(form){const f=C()?.spellcraftForm;if(!spellcraftFormSwitchOptions().includes(form))return false;f.form=form;f.switched=true;clog(`Du wechselst die Gestalt: ${SPELLCRAFT_FORM_NAMES[form]} (noch ${f.remaining} Runden).`);return true}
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
 const check=attackTargetCheck(t,n,tot);if(check.hit){const before=t.hp;hitEnemy(t,dice(p.dice*(n===20?2:1),p.sides),'phys',{src:nm+(n===20?' (kritisch)':'')});clog(`${nm} trifft ${t.name}${n===20?' kritisch':''}: ${before-Math.max(0,t.hp)} Schaden.${t.hp<=0?' '+t.name+' fällt!':''}`);spellcraftLightContact(t)}
 else clog(`${nm}: Angriff verfehlt (${check.total} gegen RK ${check.ac}).`);return true}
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
