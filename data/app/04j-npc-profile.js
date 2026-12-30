/* Rüstungsklasse, Schutz und Waffenwerte der Normalgegner. Dieselbe Regel wie beim Helden: RK aus Geschick, Schild und Stufe, Rüstung mindert nur körperlichen Schaden.
 * Die Angriffswerte des Helden stammen noch von der alten Skala mit RK 11; den Ausgleich von −11 rechnet nur attackTargetCheck, sonst niemand. */
function npcProfileDefense(e){
 const p=e?.npcProfile,s=e?.npcGear;
 if(p?.schema!==1||e.tier!=='normal'||!Number.isInteger(e.L)||e.L<1||!Number.isInteger(p.attributes?.GES)||s?.owner!==e.id||!npcGearValid(s))return null;
 const active=slot=>s.items.find(i=>i.uid===s.slots[slot]&&i.dur!==0);
 const armor=active('armor'),off=active('off'),shield=off&&IT[off.def]?.k==='schild'?off:null;
 const armorPoints=armor?rkVon(armor):0,shieldPoints=shield?rkVon(shield):0;
 if(!Number.isFinite(armorPoints)||!Number.isFinite(shieldPoints))return null;
 const raw=defenseRaw(p.attributes.GES,e.L,shieldPoints),cap=defenseCap(e.L);
 const protection=armorPoints+Math.max(0,raw-cap);
 return {raw,cap,ac:Math.min(raw,cap),armorPoints,shieldPoints,protection,percent:schutzProzent(protection)};
}
function npcProfileRefreshDefense(e){
 const q=npcProfileDefense(e);if(!q)return false;
 const prior=e.npcProfile.baseAC;
 if(Number.isFinite(prior)&&Number.isFinite(e.ac)){const delta=q.ac-prior;e.ac+=delta;if(Number.isFinite(e.ac0))e.ac0+=delta;}
 else e.ac=q.ac;
 e.npcProfile.baseAC=q.ac;return true;
}
// Author-approved compatibility with legacy attack scale. This never changes the displayed RK.
// Raw total retains all existing attack modifiers; critical/natural-one policies are caller options.
function attackTargetCheck(target,roll,rawTotal,{divisor=1,criticalAt=20,naturalOne=true,acReduction=0}={}){
 const rawAC=target.ac,ac=divisor===2?Math.ceil(rawAC/2):rawAC;
 const offset=npcProfileDefense(target)&&Number.isFinite(rawAC)?(divisor===2?ac-Math.ceil((rawAC+11)/2):-11):0;
 const extra=target.npcZ&&typeof npcRk==='function'?npcRk(target):0,total=rawTotal+offset,threshold=ac+extra-acReduction;
 return {hit:roll>=criticalAt||(!(naturalOne&&roll===1)&&total>=threshold),total,ac:ac+extra,threshold,offset};
}
function npcProfilePhysicalDamage(e,n){
 const q=npcProfileDefense(e);return q?defenseDamage(n,q.protection):n;
}
// Use the same proficiency, attribute and native weapon definitions as the hero.
function npcProfileCombatStats(e){
 const p=e?.npcProfile,s=e?.npcGear;
 if(!npcProfileDefense(e)||s.claimed)return null;
 const main=s.items.find(x=>x.uid===s.slots.main);
 if(!main&&(e.npcThrowAwaitingWeapon||!(p.unarmed===true||/(?:FAUST|UNBEWAFFNET)$/.test(p.variantId))))return null;
 const d=main?IT[main.def]:{k:'waffe',st:'STR',dice:[1,4],tags:[]};
 if(!d||d.k!=='waffe'||!Array.isArray(d.dice)||d.dice.length!==2||!d.dice.every(n=>Number.isSafeInteger(n)&&n>0)||main?.dur===0)return null;
 const a=p.attributes,stat=d.st;
 if(!['STR','GES','INT','WEI','fin'].includes(stat)||!Number.isFinite(a[stat==='fin'?'GES':stat])||!Number.isFinite(a.STR))return null;
 const mod=stat==='fin'?Math.max(md(a.STR),md(a.GES)):md(a[stat]);
 const proficiency=combatProficiency(e.L),bonus=main?.bonus?.dmg??0,atk=proficiency+mod;
 if(![mod,bonus,atk].every(Number.isFinite))return null;
 return {itemId:main?.def??null,uid:main?.uid??null,attribute:stat,modifier:mod,proficiency,atk,db:mod+bonus,dice:[...d.dice],reach:d.ammo?null:(d.npcEquipment?.reach??(d.tags?.includes('Stange')?2:1)),ranged:!!d.ammo,throwReach:d.npcEquipment?.throwReach??null,element:main&&EL[itemEl(main)]?itemEl(main):'phys'};
}
function npcProfileRefreshCombat(e){
 const w=npcProfileCombatStats(e);if(!w)return false;
 const p=e.npcProfile;
 e.atk=Number.isFinite(p.baseAtk)?e.atk+w.atk-p.baseAtk:w.atk;
 e.db=Number.isFinite(p.baseDb)?e.db+w.db-p.baseDb:w.db;
 p.baseAtk=w.atk;p.baseDb=w.db;e.dmg=[...w.dice];e.ranged=w.ranged;e.el=w.element;return true;
}
function npcProfileMeleeItem(e){
 const w=npcProfileCombatStats(e);return w&&!w.ranged&&w.uid?e.npcGear.items.find(x=>x.uid===w.uid):null;
}
function npcProfileMeleeReach(e){return npcProfileCombatStats(e)?.reach??1;}
/* Trusted detached candidate only; the verified data adapter, not the DM, calls this.
 * Family/variant validation and all inventory choices belong to the group gate.
 * No actor insertion, no RNG for stats, no change to legacy enemies or hero resources. */
function npcProfileInit(e,p,gear){
 if(!e||e.tier!=='normal'||!Number.isSafeInteger(e.L)||e.L<1||e.npcProfile!==undefined||e.npcGear!==undefined||C()?.en?.includes(e))return false;
 if(!p||!/^NPC-0(?:0[1-9]|[1-7]\d|80)$/.test(p.familyId)||typeof NPC_FAM!=='undefined'&&!Object.hasOwn(NPC_FAM,p.familyId)||typeof p.variantId!=='string'||!p.variantId.startsWith(p.familyId+'-')||typeof p.name!=='string'||!p.name||p.level!==e.L)return false;
 if(!p.attributes||!['STR','GES','KON','INT','WEI','CHA'].every(k=>Number.isInteger(p.attributes[k])&&p.attributes[k]>=1)||!Number.isInteger(p.hp)||p.hp<=0||!Number.isInteger(p.mana)||p.mana<0||!Number.isInteger(p.move)||p.move<0)return false;
 if(gear?.owner!==e.id||gear.revision!==0||gear.claimed||!npcGearValid(gear))return false;
 const snapshot={schema:1,familyId:p.familyId,variantId:p.variantId,attributes:{...p.attributes},mana:p.mana,move:p.move,...(p.unarmed?{unarmed:true}:{})};
 const proposed={...e,npcProfile:snapshot,npcGear:npcGearClone(gear)};
 const defense=npcProfileDefense(proposed),attack=npcProfileCombatStats(proposed);if(!defense||!attack)return false;snapshot.baseAC=defense.ac;
 Object.assign(e,{name:p.name,familyId:p.familyId,variantId:p.variantId,npcProfile:snapshot,npcGear:proposed.npcGear,hp:p.hp,max:p.hp,ac:defense.ac});
 return npcProfileRefreshCombat(e);
}
