/* NPC Encounter: actor-local gear, ranged/throwable actions, traps, ownership and loot. */
const NPC_EQUIPMENT_ART=Object.freeze(["holzknueppel", "streitkolben", "hellebarde", "zweihaender", "lanze", "zweihandaxt", "schwerer_knueppel", "entersaebel", "langspeer", "pike", "kriegsgabel", "rapier", "saebel", "schlagring", "buckler","wurfmesser","wurfaxt","wurfspeer","improvisierte_waffe","handarmbrust","parierdolch","krafttrank"]);
const NPC_GEAR_LEGACY_HANDS=Object.freeze({dolch:1,kurzschwert:1,langschwert:1,streitaxt:1,hammer:2,speer:1,peitsche:1,stab:2,zauberstab:1,kurzbogen:2,armbrust:2,pistole:1,revolver:1,gewehr:2,kanone:2,"IX-F01":2,"IX-F02":1,"IX-F03":2,"IX-F04":2,"IX-F05":2,"IX-F06":2,"IX-F07":2,"IX-F08":2,"IX-F10":1,"IX-F11":2});
const NPC_GEAR_RUNES=Object.freeze(['kugel_feuer','kugel_frost','kugel_blitz','kugel_schatten']);
function npcGearHands(id){const d=IT[id];if(!d)return null;if(d.k==='schild')return 1;if(d.k!=='waffe')return null;const n=d.npcEquipment?.hands??NPC_GEAR_LEGACY_HANDS[d.uaBase||id];return n===1||n===2?n:null;}
function npcGearAmmoRule(id){
 const d=IT[id];if(!d||d.k!=='waffe'||!d.ammo)return null;
 if(id==='kurzbogen')return {ids:['pfeile'],reload:false};
 if(id==='armbrust'||id==='handarmbrust')return {ids:['bolzen'],reload:true};
 if(['pistole','revolver','gewehr','kanone'].includes(id))return {ids:NPC_GEAR_RUNES,reload:false};
 return null; // other/legendary weapons need explicit policy, no loose tag match
}
// Ordinary hero ammunition uses the native unlimited inventory item; NPC stock remains counted.
function npcGearOrdinaryAmmo(a){return !!a&&IT[a.def]?.k==='munition'&&a.npcArrow===undefined&&a.npcBolt===undefined;}
function npcGearLoadCount(l){return l.count===undefined?1:Number.isSafeInteger(l.count)&&l.count>0?l.count:0;}
function npcGearReserved(loads,uid){return loads.filter(l=>l.ammo===uid).reduce((n,l)=>n+npcGearLoadCount(l),0);}
function npcGearNpcCapacity(s,w){return s.items.some(i=>i.def==='armbrust_autolader'&&i.npcAttachedTo===w.uid&&i.dur!==0)?3:1;}
function npcGearClone(x){return JSON.parse(JSON.stringify(x));}
/* Ausgerüstet kämpfen gewöhnliche Gegner und Elitegegner, Bosse nicht. */
function npcRang(e){return e?.tier==='normal'||e?.tier==='elite'}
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
 actor.npcGear=s;if(actor.npcProfile?.schema===1){npcProfileRefreshDefense(actor);npcProfileRefreshCombat(actor);}return {ok:true,revision:s.revision,...result};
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
// After throwing the last projectile, a real carried reserve melee weapon is legal.
function npcGearReserveMelee(e){
 const s=e?.npcGear;if(!e?.npcThrowAwaitingWeapon||!npcGearValid(s)||s.owner!==e.id||s.claimed)return null;
 const x=s.items.find(i=>i.uid===s.slots.main),d=IT[x?.def];
 return d?.k==='waffe'&&!d.ammo&&!Object.hasOwn(NPC_THROW_REACH,x.def)&&x.dur!==0?x:null;
}
function npcGearGroundValid(c){
 const g=c?.npcGround;if(g===undefined)return true;if(!Array.isArray(g))return false;
 const seen=new Set();
 for(const x of g){
  if(!x||!x.item||typeof x.item.uid!=='string'||!x.item.uid||seen.has(x.item.uid)||!Object.hasOwn(IT,x.item.def)||!Object.hasOwn(NPC_THROW_REACH,x.item.def)||typeof x.from!=='string'||!Number.isInteger(x.x)||!Number.isInteger(x.y)||!inG(x.x,x.y))return false;
  seen.add(x.item.uid);
  if(c.en.some(e=>e.npcGear?.items?.some(i=>i.uid===x.item.uid))||typeof S!=='undefined'&&S.inv?.items?.some(i=>i.uid===x.item.uid))return false;
 }
 return true;
}
// Wave 15: the hero uses the existing weapon resolver, not a second damage engine.
// A throw is a distinct action; the exact instance lands on the target's nearest cell.
// Duel/training is intentionally excluded until the separate arena rules are approved.
function npcGearHeroThrowPlan(c,it,t){
 if(!c||c!==C()||c.duel||c.schleich||c.charging||!c.g?.h||H().hp<=0||!t||t.hp<=0||!c.en.includes(t)||!npcGearGroundValid(c))return null;
 const d=IT[it?.def],reach=NPC_THROW_REACH[it?.def];
 if(!reach||d?.npcEquipment?.throwReach!==reach||!S.inv.items.includes(it)||!npcEquipmentWeaponLegal(it,S.inv.items)||S.inv.items.filter(i=>i.uid===it.uid).length!==1||c.en.some(e=>e.npcGear?.items?.some(i=>i.uid===it.uid))||c.npcTraps?.some(q=>q.uid===it.uid&&q.state!=='claimed'))return null;
 const dist=dHero(t);if(dist<1||dist>reach)return null;
 const cells=eCells(t).filter(q=>inG(...q)&&cheb(...c.g.h,...q)<=reach).map(q=>({q,line:gCombat2Line(c.g.h,q)})).filter(a=>a.line?.blocked===false).sort((a,b)=>(a.line.attackPenalty||0)-(b.line.attackPenalty||0)||cheb(...c.g.h,...a.q)-cheb(...c.g.h,...b.q));
 if(!cells.length)return null;
 return {uid:it.uid,def:it.def,x:cells[0].q[0],y:cells[0].q[1],line:cells[0].line};
}
function npcGearHeroThrow(it){
 const c=C(),t=c&&target(),p=npcGearHeroThrowPlan(c,it,t);if(!p)return false;
 const result=attack(it,{npcThrow:true});
 if(result!==true)return false;
 // attack0 resolves synchronously; heroAct performs victory/turn/save afterwards.
 const idx=S.inv.items.indexOf(it);if(idx<0)throw Error('Throw item ownership changed during resolver');
 S.inv.items.splice(idx,1);it.placed=false;
 (c.npcGround??=[]).push({from:'hero',item:it,x:p.x,y:p.y,round:c.round});
 clog(itemName(it)+' liegt auf dem Schlachtfeld.');return true;
}
function npcGearHeroCanRecover(c,g){
 return !!c&&c===C()&&!!c.g?.h&&!c.duel&&!c.schleich&&!c.charging&&H().hp>0&&!H().hc?.stunned&&!H().hc?.frozen&&npcGearGroundValid(c)&&c.npcGround?.includes(g)&&(g.from==='hero'||c.en.some(e=>e.id===g.from))&&cheb(g.x,g.y,...c.g.h)<=1&&!gUnitAt(g.x,g.y,'hero')&&!c.npcTraps?.some(t=>t.uid===g.item.uid&&t.state!=='claimed');
}
function npcGearHeroRecover(c,uid){
 const g=c?.npcGround?.find(q=>q.item.uid===uid);if(!npcGearHeroCanRecover(c,g))return false;
 c.npcGround=c.npcGround.filter(q=>q!==g);g.item.placed=false;S.inv.items.push(g.item);
 clog(itemName(g.item)+' geborgen.');return true;
}
function npcGearThrowPlan(c,e){
 const x=npcGearThrowEquipped(e);
 if(!x||c!==C()||!c.en.includes(e)||!npcRang(e)||!Number.isFinite(e.hp)||e.hp<=0||e.fled||e.summon||e.scStasis||!c.g?.h||!npcGearGroundValid(c))return null;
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
 return ['gift','fessel','bann','saeure'].includes(id)&&typeof JAG!=='undefined'&&typeof JAG?.schuss==='function'&&Object.hasOwn(JAG.PFEILE||{},id);
}
function npcGearRangedPlan(c,e){
 const w=npcGearRangedWeapon(e),s=e?.npcGear,d=w&&IT[w.def],rule=w&&npcGearAmmoRule(w.def);
 if(!w||!rule||c!==C()||!c.en.includes(e)||!npcRang(e)||!Number.isFinite(e.hp)||e.hp<=0||e.fled||e.summon||e.scStasis||!Array.isArray(d.dice)||d.dice.length!==2||!d.dice.every(n=>Number.isSafeInteger(n)&&n>0))return null;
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
  else if(r?.wirkung==='corrosion'){const c=C();c.acid=Math.min(3,(c.acid||0)+1);c.heroCorr={level:c.acid,remaining:3};clog(`☣ ${JAG.PFEILE[p.arrow].name}: RK −${c.acid}, drei Runden.`)}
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
 return c===C()&&c.en.includes(e)&&npcRang(e)&&Number.isFinite(e.hp)&&e.hp>0&&!e.fled&&!e.summon&&!e.scStasis&&!e.cond?.stunned&&!e.cond?.frozen&&H().hp>0;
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
// Claim up to one carried equipment instance per normal foe (35%), with separate special stocks and recovered traps.
function npcGearLootProfile(e){return !!e&&npcRang(e)&&/^NPC-[0-9]{3}$/.test(e.familyId||'')&&e.npcGear!==undefined;}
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
 for(const g of c.npcGround||[])if((g.from!=='hero'&&!actors.has(g.from))||!add(g.item))return false;
 for(const t of c.npcTraps||[])if(t.state!=='claimed'&&!add(t))return false;
 return true;
}
function npcGearLootItem(i){const o=npcGearClone(i);o.placed=false;delete o.npcAttachedTo;if(npcGearOrdinaryAmmo(o))delete o.units;return o;}
function npcGearTrapClaimRecovered(c){
 if(!npcGearLootOwnership(c))return [];
 const entries=(c.npcTraps||[]).filter(t=>t.state==='recovered').map(t=>({t,i:c.npcTrapStock?.find(q=>q.uid===t.uid)}));
 if(entries.some(q=>!q.i))return [];
 const out=entries.map(q=>npcGearLootItem(q.i));S.inv.items.push(...out);for(const q of entries)q.t.state='claimed';return out;
}
function npcGearClaimVictory(c){
 if(!npcGearLootOwnership(c))return {ok:false,items:[],blocked:[],reason:'ownership-or-outcome'};
 const owners=c.en.filter(e=>npcGearLootProfile(e)&&npcGearLootDead(e));
 const out=[],patches=[],ground=new Set(),blocked=[],specialReceipts=[];let quiverPlan=null;
 // Winning the battle returns only one's own thrown weapons, not NPC projectiles.
 for(const g of c.npcGround||[])if(g.from==='hero'){out.push(npcGearLootItem(g.item));ground.add(g);}
 for(const e of owners){
  const s=e.npcGear;
  if(s.claimed)continue;
  const draft={...e,npcGear:npcGearClone(s)};
  const claim=npcGearApply(draft,{kind:'claim-defeated',revision:s.revision,outcome:'defeated'});
  if(!claim.ok)return {ok:false,items:[],blocked:[],reason:'claim-state'};
  patches.push({e,next:draft.npcGear});
  const candidates=claim.items.filter(i=>i.npcArrow===undefined&&i.npcBolt===undefined&&i.def!=='stadt_schluessel');
  for(const key of claim.items.filter(i=>i.def==='stadt_schluessel'))out.push(npcGearLootItem(key));
  const special=claim.items.filter(i=>i.npcArrow!==undefined||i.npcBolt!==undefined);
  // Transfer all unspent special stock independently of the equipment lottery. Use the existing
  // Jäger quiver when available; overflow or unsupported special bolts retain their own UID.
  for(const i of special){let remainder=i.units;
   if(i.npcArrow&&typeof jagd==='function'&&typeof JAG!=='undefined'&&JAG&&jagd()){
    const k=i.npcArrow,old=quiverPlan??JAG.koecher(jagd().pfeile),next=JAG.koecher({...old,[k]:(old[k]||0)+remainder});
    const accepted=(next[k]||0)-(old[k]||0);remainder-=accepted;quiverPlan=next;
    if(accepted>0)specialReceipts.push({k,units:accepted});
   }
   if(remainder>0)out.push(npcGearLootItem({...i,units:remainder}));
  }
  const eigen=e.ez&&candidates.find(i=>i.uid===s.slots.main); // Ein Elitegegner lässt seine eigene Waffe sicher zurück.
  if(eigen)out.push(npcGearLootItem(eigen));else if(candidates.length&&Math.random()<.35)out.push(wbeute(npcGearLootItem(candidates[Math.floor(Math.random()*candidates.length)])));
  for(const g of c.npcGround||[])if(g.from===e.id)ground.add(g);
 }
 const traps=(c.npcTraps||[]).filter(t=>t.state==='recovered').map(t=>({t,i:c.npcTrapStock?.find(q=>q.uid===t.uid)}));
 if(traps.some(q=>!q.i))return {ok:false,items:[],blocked:[],reason:'trap-stock'};
 out.push(...traps.map(q=>npcGearLootItem(q.i)));
 // All validation and cloning precedes mutation; final native victory save persists both sides.
 S.inv.items.push(...out);if(quiverPlan)jagd().pfeile=quiverPlan;for(const p of patches)p.e.npcGear=p.next;
 if(ground.size)c.npcGround=c.npcGround.filter(g=>!ground.has(g));
 for(const q of traps)q.t.state='claimed';
 return {ok:true,items:out,blocked,specialReceipts};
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

